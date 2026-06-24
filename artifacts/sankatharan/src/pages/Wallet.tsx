import { useState, useEffect, useCallback } from "react";
import { useLocation } from "wouter";
import { useLang } from "../hooks/useLang";
import { ArrowLeft } from "lucide-react";
import { useAuth } from "@/context/AuthContext";

// ─── Types & Data ─────────────────────────────────────────────────────────────
interface Plan {
  amount: number; bonus: number; mins: number;
  label: string; cashbackLabel: string; popular: boolean;
}

const PLANS: Plan[] = [
  { amount:  49, bonus:   0, mins:  3, label: "Starter", cashbackLabel: "पहली बार 100%",  popular: false },
  { amount:  99, bonus:  99, mins:  8, label: "Popular", cashbackLabel: "पहली बार 100%",  popular: true  },
  { amount: 199, bonus:  50, mins: 16, label: "Value",   cashbackLabel: "₹50 बोनस",       popular: false },
  { amount: 499, bonus: 150, mins: 42, label: "Premium", cashbackLabel: "₹150 बोनस",      popular: false },
];

interface Tx { type: "credit" | "debit"; amount: number; bonus: number; date: string; desc: string; }
interface WalletData { balance: number; spent: number; chats: number; cashback: number; transactions: Tx[]; }

const EMPTY: WalletData = { balance: 0, spent: 0, chats: 0, cashback: 0, transactions: [] };

function loadWallet(): WalletData {
  try { return { ...EMPTY, ...JSON.parse(localStorage.getItem("sk_wallet") ?? "{}") }; }
  catch { return EMPTY; }
}
function saveWallet(w: WalletData) {
  localStorage.setItem("sk_wallet", JSON.stringify(w));
}

// ─── Component ────────────────────────────────────────────────────────────────
export default function Wallet() {
  const [, navigate] = useLocation();
  const { tx } = useLang();
  const { user } = useAuth();
  const [wallet, setWallet]       = useState<WalletData>(loadWallet);
  const [selected, setSelected]   = useState(1);
  const [recharged, setRecharged] = useState(false);

  useEffect(() => { setWallet(loadWallet()); }, []);

  const recharge = useCallback(() => {
    const plan = PLANS[selected];
    const total = plan.amount + plan.bonus;
    setWallet(prev => {
      const next: WalletData = {
        balance:      prev.balance + total,
        spent:        prev.spent,
        chats:        prev.chats,
        cashback:     prev.cashback + plan.bonus,
        transactions: [
          {
            type: "credit", amount: plan.amount, bonus: plan.bonus,
            date: new Date().toLocaleDateString("hi-IN"),
            desc: `रिचार्ज ₹${plan.amount}${plan.bonus ? ` + ₹${plan.bonus} बोनस` : ""}`,
          },
          ...prev.transactions,
        ],
      };
      saveWallet(next);
      return next;
    });
    setRecharged(true);
    setTimeout(() => setRecharged(false), 3000);
  }, [selected]);

  const mins = Math.floor(wallet.balance / 12);

  const NAV = [
    { id: "home",     label: "होम",      icon: "🏠", action: () => navigate("/") },
    { id: "chat",     label: "AI",        icon: "🤖", action: () => navigate("/?chat=1") },
    { id: "kundli",   label: "कुंडली",   icon: "⭐", action: () => navigate("/horoscope") },
    { id: "panchang", label: "पंचांग",   icon: "📅", action: () => navigate("/panchang") },
    { id: "upay",     label: "उपाय",     icon: "🌿", action: () => navigate("/upay") },
    { id: "profile",  label: "प्रोफाइल", icon: "👤", action: () => navigate(user ? "/profile" : "/login") },
  ];

  return (
    <div className="min-h-screen" style={{ background: "#fff7ed", paddingBottom: 90 }}>
      <div className="w-full max-w-lg mx-auto">

        {/* Header */}
        <header style={{ position: "sticky", top: 0, zIndex: 100, background: "#fff",
          borderBottom: "1px solid rgba(185,28,28,0.1)", boxShadow: "0 2px 8px rgba(180,60,0,0.06)" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "12px 16px" }}>
            <button onClick={() => navigate("/profile")}
              style={{ background: "none", border: "none", cursor: "pointer", color: "#7f1d1d", padding: 0 }}>
              <ArrowLeft className="w-5 h-5" />
            </button>
            <div className="hindi-title" style={{ color: "#7f1d1d", fontWeight: 700, fontSize: 16 }}>{tx("मेरा वॉलेट", "My Wallet")}</div>
          </div>
        </header>

        <div style={{ padding: 16 }}>

          {/* Balance card */}
          <div style={{ background: "linear-gradient(135deg,#7f1d1d,#b91c1c,#ea580c)",
            borderRadius: 24, padding: 24, marginBottom: 16, position: "relative", overflow: "hidden" }}>
            <div style={{ position: "absolute", right: 20, top: "50%", transform: "translateY(-50%)",
              fontSize: 80, opacity: 0.1, color: "#fff", fontFamily: "'Calibri','Carlito'" }}>₹</div>
            <div style={{ position: "relative", zIndex: 1 }}>
              <div style={{ color: "rgba(255,255,255,0.7)", fontSize: 12, marginBottom: 4 }}>वर्तमान बैलेंस</div>
              <div style={{ color: "#fff", fontSize: 42, fontWeight: 900, lineHeight: 1, fontFamily: "'Calibri','Carlito'" }}>
                ₹{wallet.balance}
              </div>
              <div style={{ color: "rgba(255,255,255,0.7)", fontSize: 11, marginTop: 6 }}>
                ~{mins} मिनट की बातचीत
              </div>
            </div>
            <div style={{ display: "flex", gap: 12, marginTop: 16, flexWrap: "wrap" }}>
              {[
                { label: "कुल चैट",  value: String(wallet.chats),        color: "#fff" },
                { label: "कुल खर्च", value: `₹${wallet.spent}`,          color: "#fff" },
                { label: "कैशबैक",   value: `₹${wallet.cashback}`,       color: "#fbbf24" },
              ].map(s => (
                <div key={s.label} style={{ background: "rgba(255,255,255,0.15)",
                  borderRadius: 10, padding: "8px 12px", flex: 1, textAlign: "center" }}>
                  <div style={{ color: s.color, fontSize: 16, fontWeight: 700 }}>{s.value}</div>
                  <div style={{ color: "rgba(255,255,255,0.7)", fontSize: 10, marginTop: 2 }}>{s.label}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Recharge plans */}
          <div style={{ background: "#fff", borderRadius: 20, padding: 16, marginBottom: 14,
            border: "1px solid rgba(185,28,28,0.08)", boxShadow: "0 2px 16px rgba(180,60,0,0.08)" }}>
            <div className="hindi-title" style={{ color: "#7f1d1d", fontSize: 14, fontWeight: 700, marginBottom: 14 }}>
              💳 रिचार्ज करें
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              {PLANS.map((plan, i) => {
                const sel = i === selected;
                return (
                  <div key={i} onClick={() => setSelected(i)}
                    style={{ background: sel ? "linear-gradient(135deg,#fff7ed,#fef3c7)" : "#fff",
                      borderRadius: 20, padding: 16, cursor: "pointer",
                      border: `2px solid ${sel ? "#b91c1c" : "rgba(185,28,28,0.12)"}`,
                      position: "relative", transition: "all .2s",
                      boxShadow: sel ? "0 4px 16px rgba(185,28,28,0.12)" : "none" }}>
                    {plan.popular && (
                      <div style={{ position: "absolute", top: -10, left: "50%", transform: "translateX(-50%)",
                        background: "linear-gradient(135deg,#7f1d1d,#ea580c)", color: "#fff",
                        fontSize: 10, fontWeight: 700, padding: "3px 14px", borderRadius: 99,
                        whiteSpace: "nowrap" }}>⭐ Most Popular</div>
                    )}
                    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                      <div>
                        <div style={{ fontSize: 22, fontWeight: 900, color: "#7f1d1d", fontFamily: "'Calibri','Carlito'" }}>
                          ₹{plan.amount}
                        </div>
                        <div style={{ fontSize: 11, color: "#9ca3af", marginTop: 2 }}>
                          ~{plan.mins} मिनट की बातचीत
                        </div>
                        {plan.bonus > 0 && (
                          <div style={{ fontSize: 11, color: "#22c55e", fontWeight: 600, marginTop: 3 }}>
                            + ₹{plan.bonus} {plan.cashbackLabel}
                          </div>
                        )}
                      </div>
                      <div style={{ textAlign: "right" }}>
                        <div style={{ fontSize: 11, fontWeight: 700, padding: "4px 10px", borderRadius: 99,
                          background: sel ? "#7f1d1d" : "#fff7ed", color: sel ? "#fff" : "#7f1d1d",
                          border: "1px solid rgba(185,28,28,0.2)" }}>
                          {sel ? "✅ चुना" : "चुनें"}
                        </div>
                        <div className="hindi-title" style={{ fontSize: 10, color: "#ea580c",
                          marginTop: 4, fontWeight: 600 }}>{plan.label}</div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            <button onClick={recharge}
              className="hindi-title"
              style={{ width: "100%", marginTop: 14, padding: 14, border: "none", borderRadius: 14,
                background: recharged
                  ? "linear-gradient(135deg,#16a34a,#22c55e)"
                  : "linear-gradient(135deg,#7f1d1d,#ea580c)",
                color: "#fff", fontWeight: 700, fontSize: 14, cursor: "pointer",
                boxShadow: "0 4px 20px rgba(185,28,28,0.35)", transition: "background .3s" }}>
              {recharged
                ? `✅ ₹${PLANS[selected].amount + PLANS[selected].bonus} वॉलेट में जोड़ा!`
                : "🚀 अभी रिचार्ज करें"}
            </button>

            {/* Payment methods */}
            <div style={{ display: "flex", gap: 10, justifyContent: "center",
              alignItems: "center", marginTop: 12, flexWrap: "wrap" }}>
              <span style={{ fontSize: 10, color: "#9ca3af", display: "flex", alignItems: "center", gap: 4 }}>
                <span style={{ color: "#22c55e" }}>🔒</span> Secure Payment
              </span>
              {[
                { icon: "🏦", label: "UPI" },
                { icon: "💳", label: "Card" },
                { icon: "📱", label: "Wallet" },
              ].map(m => (
                <span key={m.label} style={{ fontSize: 10, color: "#9ca3af", display: "flex",
                  alignItems: "center", gap: 3 }}>
                  <span style={{ fontSize: 16 }}>{m.icon}</span> {m.label}
                </span>
              ))}
            </div>

            {/* Razorpay placeholder note */}
            <div style={{ marginTop: 10, background: "#f0fdf4", borderRadius: 10, padding: "8px 12px",
              border: "1px solid #bbf7d0" }}>
              <div style={{ fontSize: 10, color: "#16a34a", fontWeight: 600 }}>
                ℹ️ Demo mode — Razorpay payment gateway integration के बाद live होगा।
                अभी WhatsApp पर संपर्क करें: <a href="https://wa.me/919129224225"
                  style={{ color: "#16a34a", textDecoration: "underline" }}>+91 91292 24225</a>
              </div>
            </div>
          </div>

          {/* First recharge offer */}
          <div style={{ background: "linear-gradient(135deg,#7f1d1d,#b91c1c)",
            borderRadius: 20, padding: 16, marginBottom: 14 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
              <span style={{ fontSize: 36 }}>🎁</span>
              <div style={{ flex: 1 }}>
                <div className="hindi-title" style={{ color: "#fbbf24", fontSize: 14, fontWeight: 700 }}>
                  पहले रिचार्ज पर 100% कैशबैक!
                </div>
                <div style={{ color: "rgba(255,255,255,0.8)", fontSize: 12, marginTop: 4 }}>
                  ₹100 डालें → ₹200 से बात करें
                </div>
              </div>
            </div>
          </div>

          {/* Transaction history */}
          <div style={{ background: "#fff", borderRadius: 20, padding: 16,
            border: "1px solid rgba(185,28,28,0.08)", boxShadow: "0 2px 16px rgba(180,60,0,0.08)" }}>
            <div className="hindi-title" style={{ color: "#7f1d1d", fontSize: 14, fontWeight: 700, marginBottom: 12 }}>
              📋 लेन-देन इतिहास
            </div>
            {wallet.transactions.length === 0 ? (
              <div style={{ textAlign: "center", padding: 24 }}>
                <div style={{ fontSize: 32, marginBottom: 8 }}>🧾</div>
                <div className="hindi-body" style={{ fontSize: 13, color: "#9ca3af" }}>अभी कोई लेन-देन नहीं</div>
              </div>
            ) : (
              <div>
                {wallet.transactions.map((tx, i) => (
                  <div key={i} style={{ display: "flex", alignItems: "center",
                    justifyContent: "space-between", padding: "10px 0",
                    borderBottom: i < wallet.transactions.length - 1
                      ? "1px solid rgba(185,28,28,0.07)" : "none" }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                      <div style={{ width: 36, height: 36, borderRadius: 10, flexShrink: 0,
                        background: tx.type === "credit" ? "#f0fdf4" : "#fff5f5",
                        display: "flex", alignItems: "center", justifyContent: "center", fontSize: 18 }}>
                        {tx.type === "credit" ? "💰" : "💸"}
                      </div>
                      <div>
                        <div className="hindi-body" style={{ fontSize: 12, fontWeight: 600, color: "#3b1a08" }}>
                          {tx.desc}
                        </div>
                        <div style={{ fontSize: 10, color: "#9ca3af", marginTop: 2 }}>{tx.date}</div>
                      </div>
                    </div>
                    <div style={{ fontWeight: 700, fontSize: 13,
                      color: tx.type === "credit" ? "#16a34a" : "#b91c1c" }}>
                      {tx.type === "credit" ? "+" : "−"}₹{tx.amount + (tx.bonus ?? 0)}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Bottom Nav */}
        <nav style={{ position: "fixed", bottom: 0, left: 0, right: 0, background: "#fff",
          borderTop: "1px solid rgba(185,28,28,0.1)", zIndex: 100,
          boxShadow: "0 -4px 20px rgba(180,60,0,0.1)", maxWidth: 500, margin: "0 auto" }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-around", padding: "6px 4px" }}>
            {NAV.map(({ id, label, icon, action }) => (
              <button key={id} onClick={action}
                style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 2,
                  padding: "6px 10px", borderRadius: 12, border: "none", cursor: "pointer",
                  background: "transparent" }}>
                <span style={{ fontSize: 18 }}>{icon}</span>
                <span className="hindi-body" style={{ fontSize: 10, color: "#9ca3af", fontWeight: 400 }}>
                  {label}
                </span>
              </button>
            ))}
          </div>
        </nav>
      </div>
    </div>
  );
}
