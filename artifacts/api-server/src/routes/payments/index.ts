import { Router } from "express";
import Razorpay from "razorpay";
import crypto from "node:crypto";
import { db, orders } from "@workspace/db";
import { eq } from "drizzle-orm";
import { requireAuth, type JwtPayload } from "../../middleware/auth.js";
import { type Request } from "express";

const router = Router();
type AuthRequest = Request & { user: JwtPayload };

// ── Product catalogue ──────────────────────────────────────────────────────
const PRODUCTS: Record<string, { amountPaise: number; description: string; durationDays: number }> = {
  day_pass:   { amountPaise: 2900,  description: "AI पंडित जी — 1 दिन Unlimited",   durationDays: 1   },
  month_pass: { amountPaise: 19900, description: "AI पंडित जी — 30 दिन Unlimited",  durationDays: 30  },
  year_pass:  { amountPaise: 99900, description: "AI पंडित जी — 365 दिन Unlimited", durationDays: 365 },
  kundli_pdf: { amountPaise: 4900,  description: "₹49 Kundli PDF Report",             durationDays: 0   },
};

// ── Lazily build Razorpay client ───────────────────────────────────────────
function getRzp(): { client: Razorpay; key_id: string; key_secret: string } | null {
  const key_id     = process.env.RAZORPAY_KEY_ID;
  const key_secret = process.env.RAZORPAY_KEY_SECRET;
  if (!key_id || !key_secret) return null;
  return { client: new Razorpay({ key_id, key_secret }), key_id, key_secret };
}

// ── GET /api/payments/products — list available products ──────────────────
router.get("/products", (_req, res) => {
  const list = Object.entries(PRODUCTS).map(([id, p]) => ({
    id,
    description: p.description,
    amountPaise: p.amountPaise,
    amountRupees: p.amountPaise / 100,
    durationDays: p.durationDays,
  }));
  res.json(list);
});

// ── GET /api/payments/subscription — check active subscription ────────────
router.get("/subscription", requireAuth, async (req, res) => {
  const { userId } = (req as AuthRequest).user;
  const now = new Date();
  const active = await db
    .select({ id: orders.id, product: orders.product, expiresAt: orders.expiresAt })
    .from(orders)
    .where(eq(orders.userId, userId))
    .then(rows =>
      rows
        .filter(r => r.expiresAt && r.expiresAt > now && r.product !== "kundli_pdf")
        .sort((a, b) => (b.expiresAt?.getTime() ?? 0) - (a.expiresAt?.getTime() ?? 0))
    );

  if (active.length === 0) {
    res.json({ active: false, expiresAt: null, product: null });
    return;
  }
  res.json({ active: true, expiresAt: active[0].expiresAt, product: active[0].product });
});

// ── GET /api/payments/history — purchase history ──────────────────────────
router.get("/history", requireAuth, async (req, res) => {
  const { userId } = (req as AuthRequest).user;
  const history = await db
    .select({
      id: orders.id,
      product: orders.product,
      amountPaise: orders.amountPaise,
      status: orders.status,
      createdAt: orders.createdAt,
      expiresAt: orders.expiresAt,
    })
    .from(orders)
    .where(eq(orders.userId, userId))
    .then(rows => rows.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime()));
  res.json(history);
});

// ── POST /api/payments/create-order ───────────────────────────────────────
router.post("/create-order", requireAuth, async (req, res) => {
  const { userId } = (req as AuthRequest).user;
  const { product, amount } = req.body as { product?: string; amount?: number };

  const rzp = getRzp();
  if (!rzp) {
    res.status(503).json({ error: "Payment gateway not configured — set RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET" });
    return;
  }

  const cfg         = product ? PRODUCTS[product] : null;
  const amountPaise = cfg?.amountPaise ?? (typeof amount === "number" ? Math.round(amount * 100) : null);

  if (!amountPaise || amountPaise <= 0) {
    res.status(400).json({ error: "Invalid product or amount" });
    return;
  }

  try {
    const order = await rzp.client.orders.create({
      amount:   amountPaise,
      currency: "INR",
      receipt:  `sk_${product ?? "custom"}_${Date.now()}`,
      notes:    { product: product ?? "custom", userId: String(userId) },
    });

    // Record order in DB with status "created"
    await db.insert(orders).values({
      userId,
      razorpayOrderId: order.id as string,
      product: product ?? "custom",
      amountPaise,
      currency: "INR",
      status: "created",
    }).onConflictDoNothing();

    req.log.info({ order_id: order.id, product, amountPaise }, "Razorpay order created");

    res.json({
      order_id: order.id,
      amount:   order.amount,
      currency: order.currency,
      key_id:   rzp.key_id,
    });
  } catch (err) {
    req.log.error({ err }, "Razorpay order creation failed");
    res.status(502).json({ error: "Could not create payment order — please try again" });
  }
});

// ── POST /api/payments/verify ─────────────────────────────────────────────
router.post("/verify", requireAuth, async (req, res) => {
  const { userId } = (req as AuthRequest).user;
  const {
    razorpay_payment_id,
    razorpay_order_id,
    razorpay_signature,
    product,
  } = req.body as {
    razorpay_payment_id:  string;
    razorpay_order_id:    string;
    razorpay_signature:   string;
    product:              string;
  };

  const secret = process.env.RAZORPAY_KEY_SECRET;
  if (!secret) {
    res.status(503).json({ error: "Payment gateway not configured" });
    return;
  }

  if (!razorpay_payment_id || !razorpay_order_id || !razorpay_signature) {
    res.status(400).json({ error: "Missing payment fields" });
    return;
  }

  const body     = `${razorpay_order_id}|${razorpay_payment_id}`;
  const expected = crypto.createHmac("sha256", secret).update(body).digest("hex");

  let sigBuffer: Buffer, expBuffer: Buffer;
  try {
    sigBuffer = Buffer.from(razorpay_signature, "hex");
    expBuffer = Buffer.from(expected, "hex");
    if (sigBuffer.length !== expBuffer.length) throw new Error("length mismatch");
  } catch {
    req.log.warn({ razorpay_payment_id, product }, "Razorpay signature parse failed");
    res.status(400).json({ error: "Payment signature verification failed" });
    return;
  }

  if (!crypto.timingSafeEqual(expBuffer, sigBuffer)) {
    req.log.warn({ razorpay_payment_id, product }, "Razorpay signature mismatch");
    res.status(400).json({ error: "Payment signature verification failed" });
    return;
  }

  // Compute expiry based on product duration
  const cfg = product ? PRODUCTS[product] : null;
  const durationDays = cfg?.durationDays ?? 0;
  const expiresAt = durationDays > 0
    ? new Date(Date.now() + durationDays * 24 * 60 * 60 * 1000)
    : null;

  // Mark order as paid and record payment ID
  await db
    .update(orders)
    .set({
      status: "paid",
      razorpayPaymentId: razorpay_payment_id,
      expiresAt,
      verifiedAt: new Date(),
    })
    .where(eq(orders.razorpayOrderId, razorpay_order_id));

  req.log.info({ razorpay_payment_id, product, userId, expiresAt }, "Payment verified and recorded");
  res.json({ success: true, product, payment_id: razorpay_payment_id, expiresAt });
});

export default router;
