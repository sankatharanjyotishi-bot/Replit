import { Router } from "express";
import { randomInt } from "crypto";
import { db, users, otpSessions } from "@workspace/db";
import { eq, and, gt, sql } from "drizzle-orm";
import { signToken } from "../../middleware/auth.js";

const router = Router();

// Use crypto.randomInt — cryptographically secure, unlike Math.random()
function genOtp(): string {
  return String(randomInt(100000, 1000000));
}

// POST /api/auth/send-otp
router.post("/send-otp", async (req, res) => {
  const { phone } = req.body as { phone?: string };
  if (!phone || !/^[6-9]\d{9}$/.test(phone)) {
    res.status(400).json({ error: "Valid 10-digit Indian mobile number required" });
    return;
  }

  const otp = genOtp();
  const expiresAt = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes

  // Delete any old OTPs for this phone
  await db.delete(otpSessions).where(eq(otpSessions.phone, phone));
  await db.insert(otpSessions).values({ phone, otp, expiresAt });

  req.log.info({ phone }, "OTP generated");

  // TODO: integrate MSG91 / Twilio for real SMS delivery
  // devOtp is only returned in non-production environments for testing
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

  // Look up the active session for this phone (regardless of OTP value)
  const [activeSession] = await db
    .select()
    .from(otpSessions)
    .where(and(eq(otpSessions.phone, phone), gt(otpSessions.expiresAt, now)))
    .limit(1);

  if (!activeSession) {
    res.status(401).json({ error: "Invalid or expired OTP" });
    return;
  }

  // Enforce per-session attempt ceiling before checking the OTP value
  if (activeSession.attempts >= MAX_OTP_ATTEMPTS) {
    await db.delete(otpSessions).where(eq(otpSessions.phone, phone));
    res.status(429).json({ error: "Too many failed attempts. Please request a new OTP." });
    return;
  }

  if (activeSession.otp !== otp) {
    // Increment failed attempt counter
    await db
      .update(otpSessions)
      .set({ attempts: sql`${otpSessions.attempts} + 1` })
      .where(eq(otpSessions.phone, phone));
    res.status(401).json({ error: "Invalid or expired OTP" });
    return;
  }

  // Clean up used OTP
  await db.delete(otpSessions).where(eq(otpSessions.phone, phone));

  // Parse optional referral code
  const { referredBy } = req.body as { referredBy?: string };

  // Upsert user — generate a referral code and record referredBy on first sign-up
  let [user] = await db.select().from(users).where(eq(users.phone, phone)).limit(1);
  if (!user) {
    const referralCode = "SK" + phone.replace(/\D/g, "").slice(-6).toUpperCase();
    const cleanRef = referredBy?.trim().toUpperCase() || null;
    // Don't let someone refer themselves
    const finalRef = cleanRef && cleanRef !== referralCode ? cleanRef : null;
    [user] = await db.insert(users).values({ phone, referralCode, referredBy: finalRef }).returning();
    req.log.info({ referralCode, referredBy: finalRef }, "New user created");
  }

  const token = signToken({ userId: user.id, phone: user.phone });
  res.json({ success: true, token, user: { id: user.id, phone: user.phone, name: user.name } });
});

// GET /api/auth/me  (requires auth header)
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
