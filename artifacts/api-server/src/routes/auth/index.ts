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

/** Upsert user by phone and return a signed JWT payload */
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

// ── MSG91 widget flow ──────────────────────────────────────────────────────────

/**
 * POST /api/auth/verify-msg91-token
 * Receives the short-lived access-token returned by the MSG91 OTP widget,
 * verifies it against MSG91's API, extracts the mobile number, then upserts
 * the user and returns our own signed JWT.
 */
router.post("/verify-msg91-token", async (req, res) => {
  const { accessToken, referredBy } = req.body as {
    accessToken?: string;
    referredBy?: string;
  };

  if (!accessToken) {
    res.status(400).json({ error: "accessToken required" });
    return;
  }

  const authKey = process.env.MSG91_AUTH_KEY;
  if (!authKey) {
    req.log.error("MSG91_AUTH_KEY not configured");
    res.status(500).json({ error: "Server misconfiguration" });
    return;
  }

  // Verify the token with MSG91 and get the mobile number
  let phone: string;
  try {
    const verifyRes = await fetch(
      `https://api.msg91.com/api/v5/widget/verifyAccessToken?access-token=${encodeURIComponent(accessToken)}`,
      { headers: { authkey: authKey } }
    );
    const verifyData = await verifyRes.json() as { type?: string; message?: { mobile?: string } };

    if (verifyData.type !== "success" || !verifyData.message?.mobile) {
      req.log.warn({ verifyData }, "MSG91 token verification failed");
      res.status(401).json({ error: "OTP verification failed" });
      return;
    }

    // MSG91 returns mobile with country code, e.g. "919876543210"
    const raw = String(verifyData.message.mobile);
    phone = raw.startsWith("91") && raw.length === 12 ? raw.slice(2) : raw;

    if (!/^[6-9]\d{9}$/.test(phone)) {
      req.log.warn({ phone }, "Unexpected phone format from MSG91");
      res.status(400).json({ error: "Invalid phone number from provider" });
      return;
    }
  } catch (err) {
    req.log.error({ err }, "MSG91 verify request failed");
    res.status(502).json({ error: "Could not verify OTP, please try again" });
    return;
  }

  const user = await upsertUser(phone, referredBy);
  req.log.info({ userId: user.id }, "MSG91 login success");

  const token = signToken({ userId: user.id, phone: user.phone });
  res.json({ success: true, token, user: { id: user.id, phone: user.phone, name: user.name } });
});

// ── Legacy / dev fallback flow ─────────────────────────────────────────────────
// Kept for local development (NODE_ENV !== "production") and as a fallback.

// POST /api/auth/send-otp
router.post("/send-otp", async (req, res) => {
  const { phone } = req.body as { phone?: string };
  if (!phone || !/^[6-9]\d{9}$/.test(phone)) {
    res.status(400).json({ error: "Valid 10-digit Indian mobile number required" });
    return;
  }

  const otp = genOtp();
  const expiresAt = new Date(Date.now() + 10 * 60 * 1000);

  await db.delete(otpSessions).where(eq(otpSessions.phone, phone));
  await db.insert(otpSessions).values({ phone, otp, expiresAt });

  req.log.info({ phone }, "OTP generated (fallback flow)");

  const isProduction = process.env.NODE_ENV === "production";
  res.json({
    success: true,
    ...(isProduction ? {} : { devOtp: otp }),
  });
});

const MAX_OTP_ATTEMPTS = 5;

// POST /api/auth/verify-otp
router.post("/verify-otp", async (req, res) => {
  const { phone, otp } = req.body as { phone?: string; otp?: string };
  if (!phone || !otp) {
    res.status(400).json({ error: "phone and otp required" });
    return;
  }

  const now = new Date();
  const [activeSession] = await db
    .select()
    .from(otpSessions)
    .where(and(eq(otpSessions.phone, phone), gt(otpSessions.expiresAt, now)))
    .limit(1);

  if (!activeSession) {
    res.status(401).json({ error: "Invalid or expired OTP" });
    return;
  }

  if (activeSession.attempts >= MAX_OTP_ATTEMPTS) {
    await db.delete(otpSessions).where(eq(otpSessions.phone, phone));
    res.status(429).json({ error: "Too many failed attempts. Please request a new OTP." });
    return;
  }

  if (activeSession.otp !== otp) {
    await db
      .update(otpSessions)
      .set({ attempts: sql`${otpSessions.attempts} + 1` })
      .where(eq(otpSessions.phone, phone));
    res.status(401).json({ error: "Invalid or expired OTP" });
    return;
  }

  await db.delete(otpSessions).where(eq(otpSessions.phone, phone));

  const { referredBy } = req.body as { referredBy?: string };
  const user = await upsertUser(phone, referredBy);

  const token = signToken({ userId: user.id, phone: user.phone });
  res.json({ success: true, token, user: { id: user.id, phone: user.phone, name: user.name } });
});

// GET /api/auth/me
router.get("/me", async (req, res) => {
  const header = req.headers.authorization;
  if (!header?.startsWith("Bearer ")) {
    res.status(401).json({ error: "Unauthorised" });
    return;
  }
  try {
    const { verifyToken } = await import("../../middleware/auth.js");
    const payload = verifyToken(header.slice(7));
    const [user] = await db.select().from(users).where(eq(users.id, payload.userId)).limit(1);
    if (!user) { res.status(404).json({ error: "User not found" }); return; }
    res.json({ user: { id: user.id, phone: user.phone, name: user.name } });
  } catch {
    res.status(401).json({ error: "Invalid token" });
  }
});

export default router;
