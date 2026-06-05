import { Router, type Request } from "express";
import webpush from "web-push";
import { db, pushSubscriptions } from "@workspace/db";
import { eq } from "drizzle-orm";
import { requireAuth, type JwtPayload } from "../../middleware/auth.js";

const router = Router();
type AuthRequest = Request & { user: JwtPayload };

// GET /api/notifications/vapid-public-key — no auth required
router.get("/vapid-public-key", (_req, res) => {
  res.json({ publicKey: process.env["VAPID_PUBLIC_KEY"] ?? "" });
});

// POST /api/notifications/subscribe — save push subscription
router.post("/subscribe", async (req, res) => {
  const { endpoint, keys } = req.body as {
    endpoint?: string;
    keys?: { p256dh?: string; auth?: string };
  };
  if (!endpoint || !keys?.p256dh || !keys?.auth) {
    res.status(400).json({ error: "endpoint and keys required" });
    return;
  }

  // Optional: attach userId if logged in
  let userId: number | null = null;
  const authHeader = req.headers.authorization;
  if (authHeader?.startsWith("Bearer ")) {
    try {
      const { verifyToken } = await import("../../middleware/auth.js");
      const payload = verifyToken(authHeader.slice(7));
      userId = payload.userId;
    } catch { /* anonymous subscription is fine */ }
  }

  await db
    .insert(pushSubscriptions)
    .values({ endpoint, p256dh: keys.p256dh, auth: keys.auth, userId })
    .onConflictDoUpdate({
      target: pushSubscriptions.endpoint,
      set: { p256dh: keys.p256dh, auth: keys.auth, userId },
    });

  res.status(201).json({ success: true });
});

// DELETE /api/notifications/subscribe — unsubscribe
router.delete("/subscribe", async (req, res) => {
  const { endpoint } = req.body as { endpoint?: string };
  if (!endpoint) { res.status(400).json({ error: "endpoint required" }); return; }
  await db.delete(pushSubscriptions).where(eq(pushSubscriptions.endpoint, endpoint));
  res.json({ success: true });
});

// POST /api/notifications/test — send a test notification (auth required)
router.post("/test", requireAuth, async (req, res) => {
  const { userId } = (req as AuthRequest).user;
  const subs = await db
    .select()
    .from(pushSubscriptions)
    .where(eq(pushSubscriptions.userId, userId));

  if (subs.length === 0) {
    res.status(404).json({ error: "No subscription found for this user" });
    return;
  }

  const payload = JSON.stringify({
    title: "🪔 संकटहरण",
    body: "Notifications चालू हो गईं! आज का राशिफल देखें 🙏",
    url: "/rashifal",
    tag: "test",
  });

  await Promise.allSettled(
    subs.map(sub =>
      webpush.sendNotification(
        { endpoint: sub.endpoint, keys: { p256dh: sub.p256dh, auth: sub.auth } },
        payload
      )
    )
  );

  res.json({ success: true, sent: subs.length });
});

export default router;
