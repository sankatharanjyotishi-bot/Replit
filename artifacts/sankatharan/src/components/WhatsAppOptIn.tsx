import { useState, useEffect, useRef } from "react";
import { useLocation } from "wouter";
import { getOnboardingData } from "./WelcomeOverlay";

// ── Types ─────────────────────────────────────────────────────────────────────
export interface WALead { name: string; phone: string; rashi: string; ts: number; }
const KEY    = "sk_wa_opted";
const RASHIS = ["मेष","वृषभ","मिथुन","कर्क","सिंह","कन्या","तुला","वृश्चिक","धनु","मकर","कुंभ","मीन"];
const DELAY  = 30_000; // 30 s after page load

// ── Component ─────────────────────────────────────────────────────────────────
export default function WhatsAppOptIn() {
  const [visible,   setVisible]   = useState(false);
  const [slid,      setSlid]      = useState(false);
  const [name,      setName]      = useState("");
  const [phone,     setPhone]     = useState("");
  const [rashi,     setRashi]     = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [location]  = useLocation();
  const timer       = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  useEffect(() => {
    if (location !== "/" && location !== "") return;
    if (localStorage.getItem(KEY)) return;
    if (!localStorage.getItem("sk_visited")) return;

    // Pre-fill from onboarding
    const ob = getOnboardingData();
    if (ob?.name) setName(ob.name.trim().split(" ")[0]);
    if (ob?.rashi) setRashi(ob.rashi);

    timer.current = setTimeout(() => {
      setVisible(true);
      requestAnimationFrame(() => requestAnimationFrame(() => setSlid(true)));
    }, DELAY);
    return () => clearTimeout(timer.current);
  }, [location]);

  function dismiss() {
    setSlid(false);
    setTimeout(() => { setVisible(false); }, 360);
    localStorage.setItem(KEY, "dismissed");
  }

  function submit(e: React.FormEvent) {
    e.preventDefault();
    const p = phone.replace(/\D/g, "");
    if (p.length < 10) return;
    const lead: WALead = { name, phone: p, rashi, ts: Date.now() };
    localStorage.setItem(KEY, JSON.stringify(lead));
    // TODO: POST to /api/leads/whatsapp when backend endpoint is ready
    setSubmitted(true);
    setTimeout(() => { setSlid(false); setTimeout(() => setVisible(false), 360); }, 2400);
  }

  if (!visible) return null;

  return (
    <>
      {/* Backdrop */}
      <div
        onClick={dismiss}
        style={{
          position: "fixed", inset: 0, zIndex: 2490,
          background: "rgba(0,0,0,0.45)",
          opacity: slid ? 1 : 0,
          transition: "opacity 0.3s ease",
        }}
      />

      {/* Sheet */}
      <div style={{
        position: "fixed", bottom: 0, left: 0, right: 0, zIndex: 2500,
        display: "flex", justifyContent: "center",
        transform: slid ? "translateY(0)" : "translateY(100%)",
        transition: "transform 0.35s cubic-bezier(0.34,1.56,0.64,1)",
      }}>
        <div style={{
          width: "100%", maxWidth: 480,
          background: "#fff", borderRadius: "24px 24px 0 0",
          padding: "20px 20px 32px",
          boxShadow: "0 -8px 40px rgba(0,0,0,0.18)",
        }}>
          {/* Handle */}
          <div style={{ width: 40, height: 4, borderRadius: 2, background: "#e5e7eb", margin: "0 auto 16px" }} />

          {/* Close */}
          <button
            onClick={dismiss}
            aria-label="बंद करें"
            style={{ position: "absolute", top: 16, right: 16, background: "none", border: "none",
              fontSize: 20, color: "#9ca3af", cursor: "pointer", lineHeight: 1 }}
          >×</button>

          {submitted ? (
            <div style={{ textAlign: "center", padding: "16px 0 8px" }}>
              <div style={{ fontSize: 48, marginBottom: 10 }}>✅</div>
              <h3 className="hindi-title" style={{ color: "#16a34a", fontSize: 18, fontWeight: 800, marginBottom: 6 }}>
                शुक्रिया!
              </h3>
              <p className="hindi-body" style={{ color: "#6b7280", fontSize: 13 }}>
                Daily 7 AM पर राशिफल और पंचांग<br />आपके WhatsApp पर आएगा।
              </p>
            </div>
          ) : (
            <form onSubmit={submit}>
              {/* Header */}
              <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 18 }}>
                <div style={{ width: 46, height: 46, borderRadius: 14, flexShrink: 0,
                  background: "linear-gradient(135deg,#25d366,#128c7e)",
                  display: "flex", alignItems: "center", justifyContent: "center", fontSize: 22 }}>
                  💬
                </div>
                <div>
                  <h3 className="hindi-title" style={{ color: "#1f2937", fontSize: 16, fontWeight: 800, marginBottom: 2 }}>
                    Daily राशिफल WhatsApp पर पाएं
                  </h3>
                  <p className="hindi-body" style={{ color: "#6b7280", fontSize: 12 }}>
                    रोज सुबह 7 बजे पंचांग + राशिफल — मुफ्त
                  </p>
                </div>
              </div>

              {/* Phone */}
              <div style={{ marginBottom: 12 }}>
                <label htmlFor="wa-phone" className="hindi-body"
                  style={{ fontSize: 12, color: "#374151", fontWeight: 600, marginBottom: 5, display: "block" }}>
                  📱 WhatsApp नंबर *
                </label>
                <div style={{ display: "flex", alignItems: "center",
                  border: "1.5px solid #d1d5db", borderRadius: 12, overflow: "hidden",
                  background: "#f9fafb" }}>
                  <span style={{ padding: "11px 12px", color: "#374151", fontSize: 13, fontWeight: 600,
                    borderRight: "1.5px solid #d1d5db", background: "#f3f4f6", flexShrink: 0 }}>+91</span>
                  <input
                    id="wa-phone"
                    type="tel"
                    inputMode="numeric"
                    maxLength={10}
                    placeholder="10-अंक का नंबर"
                    value={phone}
                    onChange={e => setPhone(e.target.value.replace(/\D/g, "").slice(0, 10))}
                    style={{ flex: 1, padding: "11px 12px", border: "none", outline: "none",
                      fontSize: 14, background: "transparent", color: "#111827" }}
                    required
                  />
                </div>
              </div>

              {/* Name */}
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, marginBottom: 14 }}>
                <div>
                  <label htmlFor="wa-name" className="hindi-body"
                    style={{ fontSize: 12, color: "#374151", fontWeight: 600, marginBottom: 5, display: "block" }}>
                    👤 नाम
                  </label>
                  <input
                    id="wa-name"
                    type="text"
                    placeholder="आपका नाम"
                    value={name}
                    onChange={e => setName(e.target.value)}
                    style={{ width: "100%", padding: "10px 12px",
                      border: "1.5px solid #d1d5db", borderRadius: 12, outline: "none",
                      fontSize: 13, background: "#f9fafb", boxSizing: "border-box", color: "#111827" }}
                  />
                </div>
                <div>
                  <label htmlFor="wa-rashi" className="hindi-body"
                    style={{ fontSize: 12, color: "#374151", fontWeight: 600, marginBottom: 5, display: "block" }}>
                    ♈ राशि
                  </label>
                  <select
                    id="wa-rashi"
                    value={rashi}
                    onChange={e => setRashi(e.target.value)}
                    style={{ width: "100%", padding: "10px 12px",
                      border: "1.5px solid #d1d5db", borderRadius: 12, outline: "none",
                      fontSize: 13, background: "#f9fafb", boxSizing: "border-box", color: "#111827" }}
                  >
                    <option value="">चुनें</option>
                    {RASHIS.map(r => <option key={r} value={r}>{r}</option>)}
                  </select>
                </div>
              </div>

              {/* Submit */}
              <button
                type="submit"
                className="hindi-title"
                style={{
                  width: "100%", padding: "14px 0", border: "none", borderRadius: 14,
                  background: "linear-gradient(135deg,#25d366,#128c7e)",
                  color: "#fff", fontWeight: 800, fontSize: 15, cursor: "pointer",
                  boxShadow: "0 4px 16px rgba(37,211,102,0.3)",
                }}
              >
                💬 Daily राशिफल शुरू करें
              </button>

              <p className="hindi-body" style={{ textAlign: "center", fontSize: 10, color: "#9ca3af", marginTop: 8 }}>
                केवल राशिफल भेजा जाएगा · कोई spam नहीं · कभी भी बंद करें
              </p>
            </form>
          )}
        </div>
      </div>
    </>
  );
}
