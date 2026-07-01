import { type Request, type Response, type NextFunction } from "express";
import { db, orders } from "@workspace/db";
import { and, eq, gt } from "drizzle-orm";
import { type JwtPayload } from "./auth.js";

type AuthRequest = Request & { user: JwtPayload };

const PASS_PRODUCTS = new Set(["day_pass", "month_pass", "year_pass"]);

export async function requireSubscription(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  const user = (req as AuthRequest).user;
  if (!user) {
    res.status(401).json({ error: "Unauthorised" });
    return;
  }

  const now = new Date();
  const active = await db
    .select({ id: orders.id })
    .from(orders)
    .where(
      and(
        eq(orders.userId, user.userId),
        eq(orders.status, "paid"),
        gt(orders.expiresAt, now)
      )
    )
    .limit(1)
    .then(r => r[0] ?? null);

  if (!active) {
    res.status(402).json({
      error: "Subscription required",
      code: "SUBSCRIPTION_REQUIRED",
      message: "यह सुविधा Premium सदस्यों के लिए है। कृपया Plan लें।",
      plansUrl: "/plans",
    });
    return;
  }

  next();
}

export { PASS_PRODUCTS };
