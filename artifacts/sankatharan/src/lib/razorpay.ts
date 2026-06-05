// ── Razorpay frontend helper ───────────────────────────────────────────────
// Loads checkout.js once, then opens the Razorpay payment modal.

declare global {
  interface Window {
    Razorpay: new (opts: RazorpayOptions) => RazorpayInstance;
  }
}

interface RazorpayOptions {
  key: string;
  amount: number;
  currency: string;
  name: string;
  description: string;
  order_id: string;
  image?: string;
  prefill?: { name?: string; contact?: string };
  theme?: { color?: string };
  handler: (response: RazorpayResponse) => void;
  modal?: { ondismiss?: () => void };
}

interface RazorpayInstance {
  open(): void;
}

export interface RazorpayResponse {
  razorpay_payment_id: string;
  razorpay_order_id: string;
  razorpay_signature: string;
}

export interface CreateOrderResult {
  order_id: string;
  amount: number;
  currency: string;
  key_id: string;
}

// ── Script loader (idempotent) ─────────────────────────────────────────────
let scriptPromise: Promise<void> | null = null;

function loadCheckoutScript(): Promise<void> {
  if (window.Razorpay) return Promise.resolve();
  if (scriptPromise) return scriptPromise;
  scriptPromise = new Promise<void>((resolve, reject) => {
    const s = document.createElement("script");
    s.src = "https://checkout.razorpay.com/v1/checkout.js";
    s.async = true;
    s.onload  = () => resolve();
    s.onerror = () => reject(new Error("Razorpay checkout.js failed to load"));
    document.head.appendChild(s);
  });
  return scriptPromise;
}

// ── Create Razorpay order via our API ─────────────────────────────────────
export async function createOrder(params: {
  amount: number;          // in rupees, e.g. 29
  product: string;         // "day_pass" | "kundli_pdf"
  description?: string;
}): Promise<CreateOrderResult> {
  const base = import.meta.env.BASE_URL?.replace(/\/$/, "") ?? "";
  const res = await fetch(`${base}/api/payments/create-order`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    credentials: "include",
    body: JSON.stringify({
      amount: params.amount,
      product: params.product,
      description: params.description ?? params.product,
    }),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({})) as { error?: string };
    throw new Error(err.error ?? `Order creation failed (${res.status})`);
  }
  return res.json() as Promise<CreateOrderResult>;
}

// ── Verify payment signature via our API ──────────────────────────────────
export async function verifyPayment(params: RazorpayResponse & { product: string }): Promise<{ success: boolean }> {
  const base = import.meta.env.BASE_URL?.replace(/\/$/, "") ?? "";
  const res = await fetch(`${base}/api/payments/verify`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    credentials: "include",
    body: JSON.stringify(params),
  });
  if (!res.ok) throw new Error("Payment verification failed");
  return res.json() as Promise<{ success: boolean }>;
}

// ── Main: open Razorpay checkout ──────────────────────────────────────────
export interface PayOptions {
  amount: number;           // rupees
  product: string;
  description: string;
  prefillName?: string;
  prefillPhone?: string;
  onSuccess: (response: RazorpayResponse) => void;
  onDismiss?: () => void;
}

export async function openRazorpay(opts: PayOptions): Promise<void> {
  await loadCheckoutScript();

  const order = await createOrder({
    amount: opts.amount,
    product: opts.product,
    description: opts.description,
  });

  const rzp = new window.Razorpay({
    key: order.key_id,
    amount: order.amount,      // paise (API returns paise)
    currency: order.currency,
    name: "Sankatharan",
    description: opts.description,
    order_id: order.order_id,
    image: "/logo.png",
    prefill: {
      name: opts.prefillName,
      contact: opts.prefillPhone,
    },
    theme: { color: "#b91c1c" },
    handler: opts.onSuccess,
    modal: { ondismiss: opts.onDismiss },
  });

  rzp.open();
}
