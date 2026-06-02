import { useState, useEffect, useCallback } from "react";
import { useLocation } from "wouter";
import { ArrowLeft } from "lucide-react";

interface RefData {
  code: string;
  referrals: number;
  earned: number;
}

function generateCode(): RefData {
  const profile = JSON.parse(localStorage.getItem("sk_profile") || "{}");
  const phone: string = profile.phone || "";
  const suffix = phone
    ? phone.replace(/\D/g, "").slice(-4)
    : Math.random().toString(36).substring(2, 6).toUpperCase();
  return { code: "SK" + suffix.toUpperCase(), referrals: 0, earned: 0 };
}

function loadRefData(): RefData {
  const stored = localStorage.getItem("sk_referral");
  if (stored) {
    try { return JSON.parse(stored) as RefData; } catch { /* fall through */ }
  }
  const data = generateCode();
  localStorage.setItem("sk_referral", JSON.stringify(data));
  return data;
}

const TIERS = [
  {
    id: "tier1", emoji: "🥉", name: "Starter", target: 5,
    reward: "25 मिनट",
    bg: "linear-gradient(135deg,#f0fdf4,#dcfce7)", border: "#86efac",
    nameColor: "#15803d", subColor: "#16a34a",
    rewardBg: "#16a34a",
    barGrad: "linear-gradient(90deg,#15803d,#22c55e)",
  },
  {
    id: "tier2", emoji: "🥈", name: "Explorer", target: 25,
    reward: "Premium पंचांग",
    bg: "linear-gradient(135deg,#eff6ff,#dbeafe)", border: "#93c5fd",
    nameColor: "#1e40af", subColor: "#2563eb",
    rewardBg: "#1e40af",
    barGrad: "linear-gradient(90deg,#1e40af,#3b82f6)",
  },
  {
    id: "tier3", emoji: "🥇", name: "Champion", target: 100,
    reward: "Free Consultation",
    bg: "linear-gradient(135deg,#fefce8,#fef9c3)", border: "#fde047",
    nameColor: "#854d0e", subColor: "#92400e",
    rewardBg: "#854d0e",
    barGrad: "linear-gradient(90deg,#854d0e,#f59e0b)",
  },
];

const SHARE_MSG = (code: string) =>
`🪔 *संकटहरण — AI ज्योतिष मंच*

नमस्ते! 🙏

मैं संकटहरण use कर रहा हूँ — AI पंडित जी से अभी बात करें, हिंदी में, मुफ्त, 24/7।

✨ *बिल्कुल मुफ्त मिलता है:*
🤖 AI आचार्य से हिंदी में chat
🔯 जन्म कुंडली + AI विवरण
📅 रोज़ का पंचांग
🌙 सभी 12 राशियों का राशिफल
🌿 मंत्र और उपाय

💰 *मेरा Code use करके join करें:*
Code: *${code}*
और पाएं 25 मिनट Free AI Acharya!

👇 Join करें अभी:
🔗 *www.sankatharan.in*

ॐ नमः शिवाय 🙏`;

export default function Refer() {
  const [, navigate] = useLocation();
  const [refData, setRefData] = useState<RefData>({ code: "SK----", referrals: 0, earned: 0 });
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    setRefData(loadRefData());
  }, []);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 2500);
  }, []);

  const copyCode = () => {
    navigator.clipboard.writeText(refData.code).then(() => showToast("✅ Code copy हो गया: " + refData.code));
  };

  const copyLink = () => {
    const link = `https://www.sankatharan.in?ref=${refData.code}`;
    navigator.clipboard.writeText(link).then(() => showToast("✅ Link copy हो गया!"));
  };

  const shareWhatsApp = () => {
    window.open(`https://wa.me/?text=${encodeURIComponent(SHARE_MSG(refData.code))}`, "_blank");
  };

  const shareGeneral = () => {
    if (navigator.share) {
      navigator.share({
        title: "Sankatharan — AI Astrology",
        text: `🪔 Join Sankatharan — India's First AI Astrology Platform! Use my code ${refData.code} for free AI Acharya minutes!`,
        url: `https://www.sankatharan.in?ref=${refData.code}`,
      });
    } else {
      shareWhatsApp();
    }
  };

  const r = refData.referrals;

  // Next tier progress section
  const nextTier = r < 5 ? TIERS[0] : r < 25 ? TIERS[1] : r < 100 ? TIERS[2] : null;
  const progressPct = nextTier ? Math.min((r / nextTier.target) * 100, 100) : 100;

  const card: React.CSSProperties = {
    background: "#fff", borderRadius: 20, padding: 18,
    border: "1px solid rgba(185,28,28,0.08)",
    boxShadow: "0 2px 16px rgba(180,60,0,0.08)", marginBottom: 14,
  };

  const sectionTitle = (text: string) => (
    <h3 className="hindi-title" style={{ color: "#7f1d1d", fontSize: 14, fontWeight: 700, marginBottom: 14 }}>{text}</h3>
  );

  return (
    <div style={{ background: "#fff7ed", minHeight: "100vh", paddingBottom: 30, position: "relative" }}>

      {/* Toast */}
      {toast && (
        <div style={{ position: "fixed", top: 70, left: "50%", transform: "translateX(-50%)", background: "#1a1a1a", color: "#fff", borderRadius: 12, padding: "10px 20px", fontSize: 13, zIndex: 9999, whiteSpace: "nowrap", boxShadow: "0 4px 16px rgba(0,0,0,0.2)" }}>
          {toast}
        </div>
      )}

      <div style={{ maxWidth: 500, margin: "0 auto" }}>

        {/* Header */}
        <header style={{ position: "sticky", top: 0, zIndex: 50, background: "#fff", borderBottom: "1px solid rgba(185,28,28,0.1)", boxShadow: "0 2px 8px rgba(180,60,0,0.06)" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12, padding: "12px 16px" }}>
            <button onClick={() => navigate("/")} style={{ background: "none", border: "none", cursor: "pointer", color: "#7f1d1d", padding: 4, lineHeight: 1 }}>
              <ArrowLeft size={20} />
            </button>
            <div>
              <div className="hindi-title" style={{ color: "#7f1d1d", fontWeight: 700, fontSize: 15 }}>दोस्तों को बुलाएं</div>
              <div style={{ fontSize: 9, color: "#ea580c", textTransform: "uppercase", letterSpacing: "0.05em" }}>Refer &amp; Earn</div>
            </div>
          </div>
        </header>

        <div style={{ padding: 16 }}>

          {/* Hero */}
          <div style={{ background: "linear-gradient(135deg,#7f1d1d,#b91c1c,#ea580c)", borderRadius: 24, padding: 22, marginBottom: 16, textAlign: "center" }}>
            <div style={{ fontSize: 48, marginBottom: 10 }}>🎁</div>
            <h2 className="hindi-title" style={{ color: "#fff", fontSize: 20, fontWeight: 900, marginBottom: 6, lineHeight: 1.3 }}>
              दोस्तों को बुलाएं<br />पुरस्कार पाएं!
            </h2>
            <p className="hindi-body" style={{ color: "rgba(255,255,255,0.85)", fontSize: 12, lineHeight: 1.7 }}>
              हर दोस्त के join करने पर<br />आपको और उन्हें दोनों को लाभ मिलता है
            </p>
          </div>

          {/* Referral Code */}
          <div style={card}>
            {sectionTitle("🔑 आपका Referral Code")}
            <div style={{ background: "#fff7ed", borderRadius: 12, padding: 14, border: "2px dashed rgba(185,28,28,0.3)", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
              <div>
                <div style={{ fontSize: 10, color: "#9ca3af", marginBottom: 4 }}>आपका Code:</div>
                <div className="hindi-title" style={{ fontSize: 22, fontWeight: 900, color: "#7f1d1d", letterSpacing: 4 }}>
                  {refData.code}
                </div>
              </div>
              <button
                onClick={copyCode}
                style={{ background: "linear-gradient(135deg,#7f1d1d,#ea580c)", border: "none", borderRadius: 10, color: "#fff", padding: "8px 16px", fontSize: 12, cursor: "pointer", fontWeight: 600 }}
                className="hindi-body"
              >
                📋 Copy
              </button>
            </div>
            <div style={{ fontSize: 11, color: "#9ca3af", marginTop: 8, textAlign: "center" }}>दोस्त आपका code use करके join करें</div>
          </div>

          {/* Progress */}
          <div style={card}>
            {sectionTitle("📊 आपकी प्रगति")}

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, marginBottom: 16 }}>
              <div style={{ background: "#fff7ed", borderRadius: 12, padding: 12, textAlign: "center", border: "1px solid rgba(185,28,28,0.1)" }}>
                <div style={{ fontSize: 28, fontWeight: 900, color: "#7f1d1d" }}>{r}</div>
                <div className="hindi-body" style={{ fontSize: 10, color: "#9ca3af" }}>कुल referrals</div>
              </div>
              <div style={{ background: "#f0fdf4", borderRadius: 12, padding: 12, textAlign: "center", border: "1px solid #86efac" }}>
                <div style={{ fontSize: 28, fontWeight: 900, color: "#15803d" }}>{refData.earned}</div>
                <div className="hindi-body" style={{ fontSize: 10, color: "#16a34a" }}>AI मिनट अर्जित</div>
              </div>
            </div>

            {/* Next tier progress */}
            {nextTier ? (
              <div style={{ background: "#fff7ed", borderRadius: 12, padding: 12, border: "1px solid rgba(185,28,28,0.1)" }}>
                <div className="hindi-body" style={{ fontSize: 11, color: "#9ca3af", marginBottom: 4 }}>
                  {nextTier.name} tier के लिए {nextTier.target - Math.min(r, nextTier.target)} और दोस्त चाहिए
                </div>
                <div style={{ height: 8, borderRadius: 4, background: "#e5e7eb", overflow: "hidden" }}>
                  <div style={{ height: "100%", borderRadius: 4, background: "linear-gradient(90deg,#7f1d1d,#ea580c)", width: `${progressPct}%`, transition: "width 0.5s ease" }} />
                </div>
              </div>
            ) : (
              <div style={{ textAlign: "center", padding: 10, color: "#15803d", fontWeight: 700 }} className="hindi-body">
                🏆 Champion! सर्वोच्च स्तर प्राप्त!
              </div>
            )}
          </div>

          {/* Reward Tiers */}
          <div style={card}>
            {sectionTitle("🏆 पुरस्कार स्तर")}
            {TIERS.map(({ id, emoji, name, target, reward, bg, border, nameColor, subColor, rewardBg, barGrad }) => {
              const fill = Math.min((r / target) * 100, 100);
              return (
                <div key={id} style={{ background: bg, borderRadius: 18, padding: 18, marginBottom: 12, border: `1.5px solid ${border}`, position: "relative", overflow: "hidden" }}>
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 8 }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                      <span style={{ fontSize: 24 }}>{emoji}</span>
                      <div>
                        <div className="hindi-title" style={{ fontSize: 13, fontWeight: 700, color: nameColor }}>{name}</div>
                        <div className="hindi-body" style={{ fontSize: 10, color: subColor }}>{target} दोस्त invite करें</div>
                      </div>
                    </div>
                    <div style={{ background: rewardBg, color: "#fff", borderRadius: 10, padding: "5px 12px", fontSize: 11, fontWeight: 700 }}>
                      {reward}
                    </div>
                  </div>
                  <div style={{ height: 8, borderRadius: 4, background: "#e5e7eb", overflow: "hidden" }}>
                    <div style={{ height: "100%", borderRadius: 4, background: barGrad, width: `${fill}%`, transition: "width 0.5s ease" }} />
                  </div>
                  <div className="hindi-body" style={{ fontSize: 10, color: "#9ca3af", marginTop: 4 }}>
                    {Math.min(r, target)}/{target} दोस्त
                  </div>
                </div>
              );
            })}
          </div>

          {/* Share Buttons */}
          <div style={card}>
            {sectionTitle("📱 शेयर करें")}
            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              <button
                onClick={shareWhatsApp}
                className="hindi-title"
                style={{ width: "100%", padding: 13, border: "none", borderRadius: 14, background: "linear-gradient(135deg,#25d366,#128c7e)", color: "#fff", fontWeight: 700, fontSize: 14, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: 8, boxShadow: "0 4px 16px rgba(37,211,102,0.3)" }}
              >
                <svg viewBox="0 0 24 24" width="18" height="18" fill="white" style={{ flexShrink: 0 }}>
                  <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
                </svg>
                WhatsApp पर invite करें
              </button>
              <button
                onClick={shareGeneral}
                className="hindi-title"
                style={{ width: "100%", padding: 13, border: "1.5px solid rgba(185,28,28,0.2)", borderRadius: 14, background: "#fff7ed", color: "#7f1d1d", fontWeight: 600, fontSize: 13, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: 8 }}
              >
                ↑ अन्य Apps पर शेयर करें
              </button>
              <button
                onClick={copyLink}
                className="hindi-body"
                style={{ width: "100%", padding: 13, border: "1.5px solid rgba(185,28,28,0.2)", borderRadius: 14, background: "#fff", color: "#7f1d1d", fontWeight: 600, fontSize: 13, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: 8 }}
              >
                🔗 Link Copy करें
              </button>
            </div>
          </div>

          {/* How it works */}
          <div style={card}>
            {sectionTitle("❓ कैसे काम करता है?")}
            <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              {[
                "अपना unique referral code या link शेयर करें",
                "दोस्त आपके code से join करें",
                "आप दोनों को तुरंत AI Acharya मिनट मिलते हैं",
              ].map((text, i) => (
                <div key={i} style={{ display: "flex", gap: 10, alignItems: "flex-start" }}>
                  <div style={{ width: 28, height: 28, borderRadius: "50%", background: "linear-gradient(135deg,#7f1d1d,#ea580c)", color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 12, fontWeight: 700, flexShrink: 0 }}>
                    {i + 1}
                  </div>
                  <div className="hindi-body" style={{ fontSize: 12, color: "#4b5563", lineHeight: 1.6, paddingTop: 4 }}>{text}</div>
                </div>
              ))}
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}
