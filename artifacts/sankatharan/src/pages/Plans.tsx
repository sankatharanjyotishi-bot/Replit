import { useLang } from "@/hooks/useLang";
import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { useMeta } from "@/hooks/useMeta";

// ─── Config ───────────────────────────────────────────────────────────────────
const UPI_ID = "sankatharan@ybl";
const WA_NUM = "919129224225";

// ─── Plan definitions ─────────────────────────────────────────────────────────
type PlanKey = "basic" | "premium" | "pro";

interface Plan {
  key: PlanKey;
  name: string;
  nameHi: string;
  price: number;
  badge: string;
  badgeColor: string;
  accent: string;
  accentLight: string;
  borderColor: string;
  tagline: string;
  features: string[];
  emoji: string;
}

const PLANS: Plan[] = [
  {
    key: "basic",
    name: "BASIC",
    nameHi: "बेसिक",
    price: 99,
    badge: "शुरुआत करें",
    badgeColor: "#ea580c",
    accent: "linear-gradient(135deg,#ea580c,#f97316)",
    accentLight: "#fff7ed",
    borderColor: "#ea580c",
    tagline: "AI आचार्य से असीमित मार्गदर्शन",
    emoji: "🔯",
    features: [
      "✅ Unlimited AI Acharya chat",
      "✅ Detailed Kundli PDF (1/month)",
      "✅ Weekly personalized horoscope",
      "✅ कोई question limit नहीं",
      "✅ सभी 12 राशियों का राशिफल",
      "✅ पंचांग & मुहूर्त access",
    ],
  },
  {
    key: "premium",
    name: "PREMIUM",
    nameHi: "प्रीमियम",
    price: 299,
    badge: "सबसे लोकप्रिय",
    badgeColor: "#b91c1c",
    accent: "linear-gradient(135deg,#7f1d1d,#b91c1c)",
    accentLight: "#fff7f7",
    borderColor: "#b91c1c",
    tagline: "Human ज्योतिषाचार्य से मिलें",
    emoji: "⭐",
    features: [
      "✅ BASIC की सभी सुविधाएं",
      "✅ 1 Human astrologer call (15 min)",
      "✅ Monthly detailed report",
      "✅ Marriage muhurat finder",
      "✅ Priority WhatsApp support",
      "✅ Personalized उपाय & मंत्र",
    ],
  },
  {
    key: "pro",
    name: "PRO",
    nameHi: "प्रो",
    price: 999,
    badge: "सर्वश्रेष्ठ",
    badgeColor: "#92400e",
    accent: "linear-gradient(135deg,#92400e,#b45309)",
    accentLight: "#fffbeb",
    borderColor: "#92400e",
    tagline: "पूरे परिवार का समर्पित ज्योतिषाचार्य",
    emoji: "👑",
    features: [
      "✅ PREMIUM की सभी सुविधाएं",
      "✅ Unlimited human consultations",
      "✅ Family kundli (4 members)",
      "✅ Business muhurat service",
      "✅ Dedicated astrologer",
      "✅ सभी queries में priority response",
    ],
  },
];

// ─── localStorage helpers ─────────────────────────────────────────────────────
const EXPIRY_KEY = "sk_plan_expiry";
const TIER_KEY   = "sk_plan_tier";

function getActivePlan(): { tier: PlanKey; expiry: number } | null {
  try {
    const t = localStorage.getItem(TIER_KEY);
    const e = localStorage.getItem(EXPIRY_KEY);
    if (t && e && Date.now() < parseInt(e, 10)) {
      return { tier: t as PlanKey, expiry: parseInt(e, 10) };
    }
  } catch {}
  return null;
}

function savePlan(tier: PlanKey) {
  try {
    const expiry = Date.now() + 30 * 24 * 60 * 60 * 1000;
    localStorage.setItem(TIER_KEY, tier);
    localStorage.setItem(EXPIRY_KEY, String(expiry));
    // Unlimited AI access
    localStorage.setItem("sk_acharya_expiry", String(expiry));
  } catch {}
}

// ─── Component ────────────────────────────────────────────────────────────────
export default function Plans() {
  useMeta("संकटहरण Subscription Plans | ज्योतिष & AI आचार्य", "Sankatharan के Premium Plans — ₹99 Basic, ₹299 Premium, ₹999 Pro — AI chat, kundli, human astrologer consultations.");

  const [, navigate] = useLocation();
  const { tx } = useLang();
  const [selected, setSelected]     = useState<PlanKey>("premium");
  const [phase, setPhase]           = useState<"browse" | "pay">("browse");
  const [activePlan, setActivePlan] = useState<{ tier: PlanKey; expiry: number } | null>(null);
  const [justUnlocked, setJustUnlocked] = useState(false);

  useEffect(() => {
    setActivePlan(getActivePlan());
  }, []);

  const selectedPlan = PLANS.find(p => p.key === selected)!;

  const handleUnlock = () => {
    savePlan(selected);
    setActivePlan(getActivePlan());
    setJustUnlocked(true);
    setPhase("browse");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const formatExpiry = (ts: number) =>
    new Date(ts).toLocaleDateString("hi-IN", { day: "numeric", month: "long", year: "numeric" });

  // ── Active plan banner ─────────────────────────────────────────────────────
  const ActiveBanner = activePlan && (
    <div style={{
      margin: "0 16px 16px",
      background: "linear-gradient(135deg,#14532d,#166534)",
      borderRadius: 16,
      padding: "14px 16px",
      color: "#fff",
    }}>
      <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
        <span style={{ fontSize: 28 }}>✅</span>
        <div>
          <div className="hindi-title" style={{ fontSize: 14, fontWeight: 800 }}>
            {PLANS.find(p => p.key === activePlan.tier)?.nameHi} Plan Active!
          </div>
          <div className="hindi-body" style={{ fontSize: 11, opacity: .85, marginTop: 2 }}>
            {formatExpiry(activePlan.expiry)} {tx("तक valid", "valid")}
          </div>
        </div>
      </div>
    </div>
  );

  // ── Unlock success overlay ─────────────────────────────────────────────────
  if (justUnlocked) {
    const plan = PLANS.find(p => p.key === selected)!;
    return (
      <div className="min-h-screen flex justify-center" style={{ background: "#fff8f0" }}>
        <div className="w-full max-w-lg" style={{ padding: "80px 24px 40px", textAlign: "center" }}>
          <div style={{ fontSize: 72, marginBottom: 20 }}>🎉</div>
          <h1 className="hindi-title" style={{ fontSize: 24, fontWeight: 900, color: "#7f1d1d", marginBottom: 8 }}>
            {plan.nameHi} Plan Activated!
          </h1>
          <p className="hindi-body" style={{ fontSize: 14, color: "#6b7280", marginBottom: 32, lineHeight: 1.7 }}>
            आपका {plan.nameHi} Plan सफलतापूर्वक Activate हो गया।<br />
            अब सभी Premium सुविधाएं उपलब्ध हैं!
          </p>
          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            <button
              onClick={() => { navigate("/"); }}
              style={{ width: "100%", padding: "14px", borderRadius: 14, border: "none",
                background: plan.accent, color: "#fff", fontSize: 14, fontWeight: 700,
                cursor: "pointer", fontFamily: "'Noto Serif Devanagari',serif" }}
            >
              🏠 {tx("होम पर जाएं →", "Go to Home →")}
            </button>
            <button
              onClick={() => window.open(`https://wa.me/${WA_NUM}?text=${encodeURIComponent(`नमस्ते! मैंने ${plan.nameHi} Plan (₹${plan.price}/month) लिया है। Payment confirm करें।`)}`, "_blank")}
              style={{ width: "100%", padding: "14px", borderRadius: 14, border: "1.5px solid #25d366",
                background: "#fff", color: "#16a34a", fontSize: 13, fontWeight: 700, cursor: "pointer" }}
            >
              📱 WhatsApp पर Confirm करें
            </button>
          </div>
        </div>
      </div>
    );
  }

  // ── Payment phase ──────────────────────────────────────────────────────────
  if (phase === "pay") {
    const plan = selectedPlan;
    const upiLink = `upi://pay?pa=${UPI_ID}&pn=Sankatharan&am=${plan.price}&cu=INR&tn=${encodeURIComponent(`${plan.name} Plan 1 Month`)}`;
    const waMsg   = encodeURIComponent(`नमस्ते! मैं Sankatharan ${plan.nameHi} Plan (₹${plan.price}/month) लेना चाहता हूं। UPI ID: ${UPI_ID}`);

    return (
      <div className="min-h-screen flex justify-center" style={{ background: "#fff8f0" }}>
        <div className="w-full max-w-lg">
          {/* Header */}
          <div style={{ background: plan.accent, padding: "48px 20px 32px", textAlign: "center", color: "#fff" }}>
            <button
              onClick={() => setPhase("browse")}
              style={{ position: "absolute", top: 52, left: 16, background: "rgba(255,255,255,0.2)",
                border: "none", borderRadius: 8, color: "#fff", padding: "6px 12px",
                cursor: "pointer", fontSize: 12 }}
            >
              {tx("← वापस", "← Back")}
            </button>
            <div style={{ fontSize: 48, marginBottom: 8 }}>{plan.emoji}</div>
            <h1 className="hindi-title" style={{ fontSize: 20, fontWeight: 900, marginBottom: 4 }}>
              {plan.nameHi} Plan
            </h1>
            <div style={{ fontSize: 32, fontWeight: 900, fontFamily: "'Calibri','Carlito',sans-serif" }}>
              ₹{plan.price}<span style={{ fontSize: 14, fontWeight: 500, opacity: .8 }}>/month</span>
            </div>
          </div>

          <div style={{ padding: "24px 16px 40px" }}>
            {/* What you get */}
            <div style={{ background: "#fff", borderRadius: 16, padding: 16, marginBottom: 16,
              border: `1.5px solid ${plan.borderColor}22` }}>
              <p className="hindi-title" style={{ fontSize: 13, fontWeight: 800, color: "#111", marginBottom: 10 }}>
                {tx("इस Plan में क्या मिलेगा:", "What's included in this Plan:")}
              </p>
              {plan.features.map((f, i) => (
                <p key={i} className="hindi-body" style={{ fontSize: 12, color: "#374151", marginBottom: 6, lineHeight: 1.5 }}>{f}</p>
              ))}
            </div>

            {/* UPI info */}
            <div style={{ background: "#fffbeb", borderRadius: 16, padding: "14px 16px", marginBottom: 16,
              border: "1px solid #fde68a" }}>
              <p className="hindi-body" style={{ fontSize: 11, color: "#92400e", marginBottom: 6 }}>
                {tx(`नीचे UPI ID पर ₹${plan.price} भेजें:`, `Send ₹${plan.price} to the UPI ID below:`)}
              </p>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between",
                background: "#fff", borderRadius: 10, padding: "10px 14px",
                border: "1px solid #fde68a", marginBottom: 8 }}>
                <span style={{ fontFamily: "'Calibri','Carlito',sans-serif", fontSize: 16, fontWeight: 800, color: "#111" }}>
                  {UPI_ID}
                </span>
                <button
                  onClick={() => { try { navigator.clipboard.writeText(UPI_ID); } catch {} }}
                  style={{ background: "#fff7ed", border: "1px solid #fed7aa", borderRadius: 8,
                    padding: "4px 12px", fontSize: 11, color: "#92400e", cursor: "pointer" }}
                >
                  Copy
                </button>
              </div>
              <p className="hindi-body" style={{ fontSize: 10, color: "#78716c" }}>
                GPay · PhonePe · Paytm · BHIM · कोई भी UPI App
              </p>
            </div>

            {/* UPI deep link */}
            <a href={upiLink} style={{ display: "block", marginBottom: 12, textDecoration: "none" }}>
              <button style={{ width: "100%", padding: "14px", borderRadius: 14, border: "none",
                background: plan.accent, color: "#fff", fontSize: 14, fontWeight: 700,
                cursor: "pointer", fontFamily: "'Noto Serif Devanagari',serif" }}>
                📱 UPI App से Pay करें — ₹{plan.price}
              </button>
            </a>

            {/* WhatsApp payment */}
            <button
              onClick={() => window.open(`https://wa.me/${WA_NUM}?text=${waMsg}`, "_blank")}
              style={{ width: "100%", padding: "12px", borderRadius: 14, border: "1.5px solid #25d366",
                background: "#fff", color: "#16a34a", fontSize: 13, fontWeight: 700,
                cursor: "pointer", marginBottom: 12 }}
            >
              📲 WhatsApp पर संपर्क करें
            </button>

            {/* Honor unlock */}
            <button
              onClick={handleUnlock}
              style={{ width: "100%", padding: "14px", borderRadius: 14, border: "none",
                background: "#15803d", color: "#fff", fontSize: 14, fontWeight: 700,
                cursor: "pointer", fontFamily: "'Noto Serif Devanagari',serif",
                marginBottom: 12 }}
            >
              ✅ मैंने Pay किया — Plan Activate करें
            </button>

            <p className="hindi-body" style={{ textAlign: "center", fontSize: 10, color: "#9ca3af", lineHeight: 1.6 }}>
              Payment के बाद "Plan Activate करें" दबाएं — तुरंत चालू हो जाएगा।<br />
              किसी समस्या के लिए WhatsApp करें।
            </p>
          </div>
        </div>
      </div>
    );
  }

  // ── Browse phase ───────────────────────────────────────────────────────────
  return (
    <div className="min-h-screen flex justify-center" style={{ background: "#fff8f0" }}>
      <div className="w-full max-w-lg pb-16">

        {/* Header */}
        <div style={{ background: "linear-gradient(135deg,#7f1d1d,#b91c1c,#ea580c)", padding: "52px 20px 28px",
          textAlign: "center", color: "#fff", position: "relative" }}>
          <button
            onClick={() => navigate(-1 as never)}
            style={{ position: "absolute", top: 52, left: 16, background: "rgba(255,255,255,0.2)",
              border: "none", borderRadius: 8, color: "#fff", padding: "6px 12px",
              cursor: "pointer", fontSize: 12 }}
          >
            ← वापस
          </button>
          <div style={{ fontSize: 40, marginBottom: 8 }}>🙏</div>
          <h1 className="hindi-title" style={{ fontSize: 22, fontWeight: 900, marginBottom: 6 }}>
            संकटहरण Subscription
          </h1>
          <p className="hindi-body" style={{ fontSize: 12, opacity: .85, lineHeight: 1.6 }}>
            AI आचार्य, ज्योतिषाचार्य, कुंडली — सब कुछ एक जगह
          </p>
        </div>

        <div style={{ padding: "20px 16px 0" }}>

          {/* Active plan banner */}
          {activePlan && (
            <div style={{ marginBottom: 16, background: "linear-gradient(135deg,#14532d,#166534)",
              borderRadius: 16, padding: "14px 16px", color: "#fff" }}>
              <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <span style={{ fontSize: 28 }}>✅</span>
                <div>
                  <div className="hindi-title" style={{ fontSize: 14, fontWeight: 800 }}>
                    {PLANS.find(p => p.key === activePlan.tier)?.nameHi} Plan Active!
                  </div>
                  <div className="hindi-body" style={{ fontSize: 11, opacity: .85, marginTop: 2 }}>
                    {formatExpiry(activePlan.expiry)} तक valid
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Free trial banner */}
          {!activePlan && (
            <div style={{
              marginBottom: 16,
              background: "linear-gradient(135deg,#065f46,#047857)",
              borderRadius: 16,
              padding: "14px 18px",
              color: "#fff",
              display: "flex",
              alignItems: "center",
              gap: 12,
            }}>
              <span style={{ fontSize: 28, flexShrink: 0 }}>🎁</span>
              <div>
                <div className="hindi-title" style={{ fontSize: 13, fontWeight: 800, marginBottom: 3 }}>
                  3 Free AI सवाल — बिना Plan के!
                </div>
                <div className="hindi-body" style={{ fontSize: 10, opacity: .9, lineHeight: 1.5 }}>
                  पहले 3 सवाल बिल्कुल मुफ्त। उसके बाद Basic Plan से Unlimited।
                </div>
              </div>
            </div>
          )}

          {/* Annual saving callout */}
          <div style={{
            marginBottom: 16,
            background: "#fffbeb",
            borderRadius: 14,
            padding: "10px 16px",
            border: "1px solid #fde68a",
            display: "flex",
            alignItems: "center",
            gap: 10,
          }}>
            <span style={{ fontSize: 20 }}>💡</span>
            <p className="hindi-body" style={{ fontSize: 11, color: "#92400e", margin: 0, lineHeight: 1.5 }}>
              <strong>Annual Tip:</strong> Pro ₹999 = सिर्फ ₹83/माह — पूरे साल की AI guidance सबसे किफायती!
            </p>
          </div>

          {/* Comparison subtitle */}
          <p className="hindi-body" style={{ textAlign: "center", fontSize: 12, color: "#6b7280",
            marginBottom: 20, lineHeight: 1.6 }}>
            Plan चुनें और आज से शुरू करें 👇
          </p>

          {/* Plan cards */}
          <div style={{ display: "flex", flexDirection: "column", gap: 14, marginBottom: 24 }}>
            {PLANS.map(plan => {
              const isSelected = selected === plan.key;
              return (
                <div
                  key={plan.key}
                  onClick={() => setSelected(plan.key)}
                  style={{ borderRadius: 20, border: `2px solid ${isSelected ? plan.borderColor : "#e5e7eb"}`,
                    background: isSelected ? plan.accentLight : "#fff",
                    cursor: "pointer", overflow: "hidden",
                    boxShadow: isSelected ? `0 4px 20px ${plan.borderColor}25` : "0 1px 4px rgba(0,0,0,0.06)",
                    transition: "all .18s" }}
                >
                  {/* Plan header bar */}
                  <div style={{ background: isSelected ? plan.accent : "#f9fafb",
                    padding: "14px 18px", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                      <span style={{ fontSize: 24 }}>{plan.emoji}</span>
                      <div>
                        <div style={{ fontFamily: "'Calibri','Carlito',sans-serif", fontSize: 13, fontWeight: 800,
                          color: isSelected ? "#fff" : "#111", letterSpacing: .5 }}>
                          {plan.name}
                        </div>
                        <div className="hindi-body" style={{ fontSize: 10,
                          color: isSelected ? "rgba(255,255,255,0.8)" : "#6b7280" }}>
                          {plan.tagline}
                        </div>
                      </div>
                    </div>
                    <div style={{ textAlign: "right" }}>
                      <div style={{ fontFamily: "'Calibri','Carlito',sans-serif", fontSize: 22, fontWeight: 900,
                        color: isSelected ? "#fff" : plan.borderColor, lineHeight: 1 }}>
                        ₹{plan.price}
                      </div>
                      <div style={{ fontSize: 10, color: isSelected ? "rgba(255,255,255,0.75)" : "#9ca3af",
                        fontFamily: "'Calibri','Carlito',sans-serif" }}>/month</div>
                    </div>
                  </div>

                  {/* Badge */}
                  <div style={{ padding: "2px 18px 0",
                    display: "flex", alignItems: "center", gap: 8,
                    background: isSelected ? plan.accentLight : "#f9fafb",
                    borderBottom: `1px solid ${isSelected ? plan.borderColor + "25" : "#f3f4f6"}` }}>
                    <span style={{ display: "inline-block", background: plan.badgeColor, color: "#fff",
                      fontSize: 9, padding: "2px 10px", borderRadius: 99, marginBottom: 8,
                      fontFamily: "'Calibri','Carlito',sans-serif", letterSpacing: .4 }}>
                      {plan.badge}
                    </span>
                  </div>

                  {/* Features */}
                  <div style={{ padding: "12px 18px 14px" }}>
                    {plan.features.map((f, i) => (
                      <div key={i} className="hindi-body"
                        style={{ fontSize: 11.5, color: "#374151", marginBottom: 5, lineHeight: 1.5, display: "flex", gap: 4 }}>
                        {f}
                      </div>
                    ))}
                  </div>

                  {/* Select indicator */}
                  {isSelected && (
                    <div style={{ padding: "0 18px 14px" }}>
                      <div style={{ height: 2, borderRadius: 2, background: plan.accent }} />
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* CTA */}
          <button
            onClick={() => setPhase("pay")}
            style={{ width: "100%", padding: "15px", borderRadius: 16, border: "none",
              background: selectedPlan.accent, color: "#fff",
              fontSize: 15, fontWeight: 800, cursor: "pointer",
              fontFamily: "'Noto Serif Devanagari',serif",
              boxShadow: `0 4px 20px ${selectedPlan.borderColor}40`,
              marginBottom: 14 }}
          >
            {selectedPlan.emoji} {selectedPlan.nameHi} Plan लें — ₹{selectedPlan.price}/month →
          </button>

          {/* Social proof */}
          <div style={{ textAlign: "center", marginBottom: 24 }}>
            <p className="hindi-body" style={{ fontSize: 10, color: "#9ca3af" }}>
              🔒 Secure UPI Payment · तुरंत Activate · 3,000+ Happy Users
            </p>
          </div>

          {/* Feature comparison table */}
          <div style={{ background: "#fff", borderRadius: 20, overflow: "hidden",
            border: "1px solid #f3f4f6", marginBottom: 24 }}>
            <div style={{ background: "linear-gradient(135deg,#7f1d1d,#b91c1c)", padding: "12px 18px" }}>
              <p className="hindi-title" style={{ color: "#fff", fontSize: 13, fontWeight: 800, margin: 0 }}>
                📊 Plans की तुलना
              </p>
            </div>
            {[
              { feature: "AI Acharya chat",          basic: "✅ Unlimited", premium: "✅ Unlimited", pro: "✅ Unlimited" },
              { feature: "Kundli PDF",                basic: "1/month",     premium: "2/month",      pro: "Unlimited"   },
              { feature: "Weekly Horoscope",          basic: "✅",          premium: "✅",            pro: "✅"           },
              { feature: "Human consultation",        basic: "❌",          premium: "15 min/month",  pro: "✅ Unlimited" },
              { feature: "Monthly detailed report",   basic: "❌",          premium: "✅",            pro: "✅"           },
              { feature: "Marriage muhurat",          basic: "❌",          premium: "✅",            pro: "✅"           },
              { feature: "WhatsApp support",          basic: "❌",          premium: "Priority",      pro: "Dedicated"   },
              { feature: "Family kundli",             basic: "❌",          premium: "❌",            pro: "4 members"   },
              { feature: "Business muhurat",          basic: "❌",          premium: "❌",            pro: "✅"           },
              { feature: "Dedicated astrologer",      basic: "❌",          premium: "❌",            pro: "✅"           },
            ].map((row, i) => (
              <div key={i} style={{ display: "grid", gridTemplateColumns: "1.4fr 1fr 1fr 1fr",
                borderBottom: i < 9 ? "1px solid #f9fafb" : "none",
                background: i % 2 === 0 ? "#fff" : "#fafafa" }}>
                <div className="hindi-body" style={{ padding: "9px 12px 9px 18px", fontSize: 10, color: "#374151", fontWeight: 600 }}>
                  {row.feature}
                </div>
                {[row.basic, row.premium, row.pro].map((val, j) => (
                  <div key={j} className="hindi-body"
                    style={{ padding: "9px 4px", fontSize: 9.5, textAlign: "center",
                      color: val.startsWith("✅") ? "#166534" : val === "❌" ? "#9ca3af" : "#374151",
                      fontWeight: val.startsWith("✅") ? 700 : 400 }}>
                    {val}
                  </div>
                ))}
              </div>
            ))}
            {/* Header row */}
            <div style={{ display: "grid", gridTemplateColumns: "1.4fr 1fr 1fr 1fr",
              background: "#fff7ed", borderBottom: "1px solid #fde68a", order: -1 }}>
              <div style={{ padding: "8px 12px 8px 18px" }} />
              {["₹99", "₹299", "₹999"].map((p, i) => (
                <div key={i} style={{ padding: "8px 4px", textAlign: "center",
                  fontFamily: "'Calibri','Carlito',sans-serif", fontSize: 12, fontWeight: 800,
                  color: ["#ea580c","#b91c1c","#92400e"][i] }}>
                  {p}
                </div>
              ))}
            </div>
          </div>

          {/* FAQ */}
          <div style={{ marginBottom: 24 }}>
            <p className="hindi-title" style={{ fontSize: 14, fontWeight: 800, color: "#7f1d1d", marginBottom: 14 }}>
              🙋 अक्सर पूछे जाने वाले सवाल
            </p>
            {[
              { q: "Payment के बाद Plan कैसे Activate होगा?", a: `UPI से ₹ भेजने के बाद "Plan Activate करें" बटन दबाएं — तुरंत चालू हो जाएगा।` },
              { q: "क्या यह Auto-renew होता है?", a: "नहीं। हर महीने manually renew करना होगा। हम WhatsApp पर reminder भेजेंगे।" },
              { q: "Human astrologer call कैसे book होगी?", a: `WhatsApp पर संपर्क करें: wa.me/${WA_NUM} — हम 24 घंटे में appointment देंगे।` },
              { q: "क्या Refund मिलेगा?", a: "अगर सेवा से संतुष्ट नहीं हैं तो 3 दिन के अंदर WhatsApp करें — 100% refund।" },
            ].map((item, i) => (
              <div key={i} style={{ background: "#fff", borderRadius: 14, padding: "12px 16px",
                marginBottom: 10, border: "1px solid #f3f4f6" }}>
                <p className="hindi-body" style={{ fontSize: 12, fontWeight: 700, color: "#111", marginBottom: 4 }}>
                  {item.q}
                </p>
                <p className="hindi-body" style={{ fontSize: 11, color: "#6b7280", lineHeight: 1.6, margin: 0 }}>
                  {item.a}
                </p>
              </div>
            ))}
          </div>

          {/* WhatsApp CTA */}
          <button
            onClick={() => window.open(`https://wa.me/${WA_NUM}?text=${encodeURIComponent("नमस्ते! Sankatharan Subscription के बारे में जानकारी चाहिए।")}`, "_blank")}
            style={{ width: "100%", padding: "13px", borderRadius: 14, border: "1.5px solid #25d366",
              background: "#fff", color: "#16a34a", fontSize: 13, fontWeight: 700,
              cursor: "pointer", marginBottom: 8 }}
          >
            📲 WhatsApp पर बात करें
          </button>
          <p className="hindi-body" style={{ textAlign: "center", fontSize: 10, color: "#9ca3af" }}>
            सोमवार–रविवार · सुबह 6 बजे से रात 11 बजे तक
          </p>
        </div>
      </div>
    </div>
  );
}
