import { Router } from "express";
import Razorpay from "razorpay";
import crypto from "node:crypto";

const router = Router();

// ── Product catalogue ──────────────────────────────────────────────────────
const PRODUCTS: Record<string, { amountPaise: number; description: string }> = {
  day_pass:   { amountPaise: 2900,  description: "AI पंडित जी — 1 दिन Unlimited" },
  month_pass: { amountPaise: 19900, description: "AI पंडित जी — 30 दिन Unlimited" },
  kundli_pdf: { amountPaise: 4900,  description: "₹49 Kundli PDF Report" },
};

// ── Lazily build Razorpay client (returns null if keys missing) ────────────
function getRzp(): { client: Razorpay; key_id: string; key_secret: string } | null {
  const key_id     = process.env.RAZORPAY_KEY_ID;
  const key_secret = process.env.RAZORPAY_KEY_SECRET;
  if (!key_id || !key_secret) return null;
  return { client: new Razorpay({ key_id, key_secret }), key_id, key_secret };
}

// ── POST /api/payments/create-order ───────────────────────────────────────
router.post("/create-order", async (req, res) => {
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
      notes:    { product: product ?? "custom" },
    });

    req.log.info({ order_id: order.id, product, amountPaise }, "Razorpay order created");

    res.json({
      order_id: order.id,
      amount:   order.amount,   // paise
      currency: order.currency,
      key_id:   rzp.key_id,
    });
  } catch (err) {
    req.log.error({ err }, "Razorpay order creation failed");
    res.status(502).json({ error: "Could not create payment order — please try again" });
  }
});

// ── POST /api/payments/verify ─────────────────────────────────────────────
router.post("/verify", (req, res) => {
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

  if (!crypto.timingSafeEqual(Buffer.from(expected, "hex"), Buffer.from(razorpay_signature, "hex"))) {
    req.log.warn({ razorpay_payment_id, product }, "Razorpay signature mismatch");
    res.status(400).json({ error: "Payment signature verification failed" });
    return;
  }

  req.log.info({ razorpay_payment_id, product }, "Payment verified");
  res.json({ success: true, product, payment_id: razorpay_payment_id });
});

export default router;
