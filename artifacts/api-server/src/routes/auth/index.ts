import { Router } from "express";
import { randomInt } from "crypto";
import { db, users, otpSessions } from "@workspace/db";
import { eq, and, gt, sql } from "drizzle-orm";
import { signToken } from "../../middleware/auth.js";

const router = Router();

// ── helpers ────────────────────────────────────────────────────────────────────

function genOtp(): string {
  return String(randomInt(100000, 1000000));
}

async function upsertUser(phone: string, referredBy?: string) {
  let [user] = await db.select().from(users).where(eq(users.phone, phone)).limit(1);
  if (!user) {
    const referralCode = "SK" + phone.replace(/\D/g, "").slice(-6).toUpperCase();
    const cleanRef = referredBy?.trim().toUpperCase() || null;
    const finalRef = cleanRef && cleanRef !== referralCode ? cleanRef : null;
    [user] = await db.insert(users).values({ phone, referralCode, referredBy: finalRef }).returning();
  }
  return user;
}

// ── MSG91 widget API helpers ───────────────────────────────────────────────────

const MSG91_BASE  = "https://control.msg91.com/api/v5/widget";

function msg91Headers(): Record<string, string> {
  return {
    "Content-Type": "application/json",
    Accept:         "application/json",
    tokenAuth:      process.env.MSG91_AUTH_KEY ?? "",
  };
}

// ── POST /api/auth/send-otp-msg91 ─────────────────────────────────────────────
// Calls MSG91 widget/sendOtp and returns the reqId to the client.
// The client sends the reqId back with the OTP for verification.
router.post("/send-otp-msg91", async (req, res) => {
  const { phone } = req.body as { phone?: string };
  if (!phone || !/^[6-9]\d{9}$/.test(phone)) {
    res.status(400).json({ error: "Valid 10-digit Indian mobile number required" });
    return;
  }

  const authKey  = process.env.MSG91_AUTH_KEY;
  const widgetId = process.env.MSG91_WIDGET_ID;
  if (!authKey || !widgetId) {
    req.log.error("MSG91 env vars not configured");
    res.status(500).json({ error: "Server misconfiguration" });
    return;
  }

  try {
    const r = await fetch(`${MSG91_BASE}/sendOtp`, {
      method: "POST",
      headers: msg91Headers(),
      body: JSON.stringify({ tokenAuth: authKey, widgetId, identifier: "91" + phone }),
    });
    const data = await r.json() as { type?: string; message?: string; reqId?: string };
    req.log.info({ phone, type: data.type }, "MSG91 sendOtp");

    if (data.type === "success" && data.reqId) {
      res.json({ success: true, reqId: data.reqId });
    } else {
      res.status(400).json({ error: data.message ?? "OTP भेजने में त्रुटि, दोबारा प्रयास करें" });
    }
  } catch (err) {
    req.log.error({ err }, "MSG91 sendOtp network error");
    res.status(502).json({ error: "OTP सेवा से संपर्क नहीं हुआ, दोबारा प्रयास करें" });
  }
});

// ── POST /api/auth/verify-otp-msg91 ───────────────────────────────────────────
// Calls MSG91 widget/verifyOtp.  On success MSG91 returns an access-token;
// we then verify that token to extract the confirmed mobile number,
// upsert the user, and issue our own JWT.
router.post("/verify-otp-msg91", async (req, res) => {
  const { otp, reqId, referredBy } = req.body as {
    otp?: string;
    reqId?: string;
    referredBy?: string;
  };
  if (!otp || !reqId) {
    res.status(400).json({ error: "otp and reqId required" });
    return;
  }

  const authKey  = process.env.MSG91_AUTH_KEY;
  const widgetId = process.env.MSG91_WIDGET_ID;
  if (!authKey || !widgetId) {
    req.log.error("MSG91 env vars not configured");
    res.status(500).json({ error: "Server misconfiguration" });
    return;
  }

  try {
    // Step 1: verify the OTP
    const vr = await fetch(`${MSG91_BASE}/verifyOtp`, {
      method: "POST",
      headers: msg91Headers(),
      body: JSON.stringify({ tokenAuth: authKey, widgetId, otp, reqId }),
    });
    const vdata = await vr.json() as { type?: string; message?: string };
    req.log.info({ type: vdata.type }, "MSG91 verifyOtp");

    if (vdata.type !== "success") {
      res.status(401).json({ error: vdata.message ?? "OTP गलत है, दोबारा जाँचें" });
      return;
    }

    // Step 2: the verify response carries an access-token in message;
    //         exchange it for the confirmed mobile number.
    const accessToken = vdata.message ?? "";
    const tr = await fetch(
      `https://api.msg91.com/api/v5/widget/verifyAccessToken?access-token=${encodeURIComponent(accessToken)}`,
      { headers: { authkey: authKey } },
    );
    const tdata = await tr.json() as { type?: string; message?: { mobile?: string } };
    req.log.info({ type: tdata.type }, "MSG91 verifyAccessToken");

    if (tdata.type !== "success" || !tdata.message?.mobile) {
      req.log.warn({ tdata }, "Access-token verify failed");
      res.status(401).json({ error: "OTP सत्यापन विफल, दोबारा प्रयास करें" });
      return;
    }

    // Strip country code prefix "91" → 10-digit phone
    const raw   = String(tdata.message.mobile);
    const phone = raw.startsWith("91") && raw.length === 12 ? raw.slice(2) : raw;
    if (!/^[6-9]\d{9}$/.test(phone)) {
      req.log.warn({ phone }, "Unexpected phone format from MSG91");
      res.status(400).json({ error: "Invalid phone from provider" });
      return;
    }

    const user  = await upsertUser(phone, referredBy);
    const token = signToken({ userId: user.id, phone: user.phone });
    req.log.info({ userId: user.id }, "MSG91 login success");
    res.json({ success: true, token, user: { id: user.id, phone: user.phone, name: user.name } });
  } catch (err) {
    req.log.error({ err }, "MSG91 verify error");
    res.status(502).json({ error: "OTP सत्यापन में त्रुटि, दोबारा प्रयास करें" });
  }
});

// ── POST /api/auth/verify-msg91-token (widget JS flow — kept for compat) ───────
router.post("/verify-msg91-token", async (req, res) => {
  const { accessToken, referredBy } = req.body as { accessToken?: string; referredBy?: string };
  if (!accessToken) { res.status(400).json({ error: "accessToken required" }); return; }

  const authKey = process.env.MSG91_AUTH_KEY;
  if (!authKey) { res.status(500).json({ error: "Server misconfiguration" }); return; }

  try {
    const tr = await fetch(
      `https://api.msg91.com/api/v5/widget/verifyAccessToken?access-token=${encodeURIComponent(accessToken)}`,
      { headers: { authkey: authKey } },
    );
    const tdata = await tr.json() as { type?: string; message?: { mobile?: string } };
    if (tdata.type !== "success" || !tdata.message?.mobile) {
      res.status(401).json({ error: "OTP verification failed" });
      return;
    }
    const raw   = String(tdata.message.mobile);
    const phone = raw.startsWith("91") && raw.length === 12 ? raw.slice(2) : raw;
    if (!/^[6-9]\d{9}$/.test(phone)) { res.status(400).json({ error: "Invalid phone" }); return; }

    const user  = await upsertUser(phone, referredBy);
    const token = signToken({ userId: user.id, phone: user.phone });
    res.json({ success: true, token, user: { id: user.id, phone: user.phone, name: user.name } });
  } catch (err) {
    req.log.error({ err }, "verify-msg91-token error");
    res.status(502).json({ error: "Could not verify OTP, please try again" });
  }
});

// ── Legacy / dev fallback ──────────────────────────────────────────────────────

router.post("/send-otp", async (req, res) => {
  const { phone } = req.body as { phone?: string };
  if (!phone || !/^[6-9]\d{9}$/.test(phone)) {
    res.status(400).json({ error: "Valid 10-digit Indian mobile number required" });
    return;
  }
  const otp       = genOtp();
  const expiresAt = new Date(Date.now() + 10 * 60 * 1000);
  await db.delete(otpSessions).where(eq(otpSessions.phone, phone));
  await db.insert(otpSessions).values({ phone, otp, expiresAt });
  req.log.info({ phone }, "OTP generated (fallback flow)");
  const isProduction = process.env.NODE_ENV === "production";
  res.json({ success: true, ...(isProduction ? {} : { devOtp: otp }) });
});

const MAX_OTP_ATTEMPTS = 5;

router.post("/verify-otp", async (req, res) => {
  const { phone, otp } = req.body as { phone?: string; otp?: string };
  if (!phone || !otp) { res.status(400).json({ error: "phone and otp required" }); return; }

  const now = new Date();
  const [activeSession] = await db
    .select().from(otpSessions)
    .where(and(eq(otpSessions.phone, phone), gt(otpSessions.expiresAt, now)))
    .limit(1);
  if (!activeSession) { res.status(401).json({ error: "Invalid or expired OTP" }); return; }

  if (activeSession.attempts >= MAX_OTP_ATTEMPTS) {
    await db.delete(otpSessions).where(eq(otpSessions.phone, phone));
    res.status(429).json({ error: "Too many failed attempts. Please request a new OTP." });
    return;
  }
  if (activeSession.otp !== otp) {
    await db.update(otpSessions).set({ attempts: sql`${otpSessions.attempts} + 1` }).where(eq(otpSessions.phone, phone));
    res.status(401).json({ error: "Invalid or expired OTP" });
    return;
  }
  await db.delete(otpSessions).where(eq(otpSessions.phone, phone));
  const { referredBy } = req.body as { referredBy?: string };
  const user  = await upsertUser(phone, referredBy);
  const token = signToken({ userId: user.id, phone: user.phone });
  res.json({ success: true, token, user: { id: user.id, phone: user.phone, name: user.name } });
});

router.get("/me", async (req, res) => {
  const header = req.headers.authorization;
  if (!header?.startsWith("Bearer ")) { res.status(401).json({ error: "Unauthorised" }); return; }
  try {
    const { verifyToken } = await import("../../middleware/auth.js");
    const payload = verifyToken(header.slice(7));
    const [user]  = await db.select().from(users).where(eq(users.id, payload.userId)).limit(1);
    if (!user) { res.status(404).json({ error: "User not found" }); return; }
    res.json({ user: { id: user.id, phone: user.phone, name: user.name } });
  } catch {
    res.status(401).json({ error: "Invalid token" });
  }
});

export default router;
