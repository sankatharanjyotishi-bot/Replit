import { Router, type Request } from "express";
import { db, users } from "@workspace/db";
import { eq, count } from "drizzle-orm";
import { requireAuth, type JwtPayload } from "../../middleware/auth.js";

const router = Router();
type AuthRequest = Request & { user: JwtPayload };

// GET /api/referral  — return my code, referral count, and tier
router.get("/", requireAuth, async (req, res) => {
  const { userId } = (req as AuthRequest).user;

  const [me] = await db.select({ referralCode: users.referralCode }).from(users).where(eq(users.id, userId)).limit(1);
  if (!me) { res.status(404).json({ error: "User not found" }); return; }

  const code = me.referralCode ?? "";

  let referralCount = 0;
  if (code) {
    const [row] = await db.select({ n: count() }).from(users).where(eq(users.referredBy, code));
    referralCount = Number(row?.n ?? 0);
  }

  const tier = referralCount >= 100 ? 3 : referralCount >= 25 ? 2 : referralCount >= 5 ? 1 : 0;

  res.json({ code, referralCount, tier });
});

export default router;
