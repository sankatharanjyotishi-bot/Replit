import { useLang } from "@/hooks/useLang";
import { useState, useEffect, useCallback } from "react";
import { useLocation } from "wouter";
import { ArrowLeft, Copy, Check } from "lucide-react";

interface RefStats {
  code: string;
  referralCount: number;
  tier: number;
}

const TIERS = [
  {
    id: "tier1", emoji: "🥉", name: "Starter", target: 5,
    rewardShort: "25 AI मिनट FREE",
    rewardFull: "25 मिनट AI पंडित जी — मुफ्त",
    value: "",
    bg: "linear-gradient(135deg,#f0fdf4,#dcfce7)", border: "#86efac",
    nameColor: "#15803d", subColor: "#16a34a", rewardBg: "#15803d",
    barGrad: "linear-gradient(90deg,#15803d,#22c55e)",
  },
  {
    id: "tier2", emoji: "🥈", name: "Explorer", target: 25,
    rewardShort: "Premium 1 माह FREE",
    rewardFull: "1 महीना Premium — मुफ्त (₹99 मूल्य)",
    value: "₹99",
    bg: "linear-gradient(135deg,#eff6ff,#dbeafe)", border: "#93c5fd",
    nameColor: "#1e40af", subColor: "#2563eb", rewardBg: "#1e40af",
    barGrad: "linear-gradient(90deg,#1e40af,#3b82f6)",
  },
  {
    id: "tier3", emoji: "🥇", name: "Champion", target: 100,
    rewardShort: "Free ज्योतिषी परामर्श",
    rewardFull: "1 घंटा Free ज्योतिषी परामर्श (₹499 मूल्य)",
    value: "₹499",
    bg: "linear-gradient(135deg,#fefce8,#fef9c3)", border: "#fde047",
    nameColor: "#854d0e", subColor: "#92400e", rewardBg: "#854d0e",
    barGrad: "linear-gradient(90deg,#854d0e,#f59e0b)",
  },
];

const VIRAL_MOMENTS = [
  { icon: "🔯", trigger: "हर कुंडली के बाद", msg: '"दोस्त को free कुंडली बनवाएं"' },
  { icon: "🪔", trigger: "हर पूजा के बाद", msg: '"पूजा की जानकारी दोस्तों को भेजें"' },
  { icon: "🎂", trigger: "Birthday reminder", msg: '"दोस्त का birthday — उन्हें free कुंडली gift करें"' },
];

function shareMsg(code: string): string {
  return `🪔 *संकटहरण — AI ज्योतिष मंच*

नमस्ते! 🙏

मैं संकटहरण use कर रहा हूँ — AI पंडित जी से अभी बात करें, हिंदी में, मुफ्त, 24/7।

✨ *बिल्कुल मुफ्त मिलता है:*
🤖 AI पंडित जी से हिंदी में chat
🔯 जन्म कुंडली + AI विवरण
📅 रोज़ का पंचांग
🌙 सभी 12 राशियों का राशिफल
🌿 मंत्र और उपाय

🎁 *मेरा Code use करके join करें:*
Code: *${code}*
और पाएं 25 मिनट Free AI पंडित जी!

👇 Join करें अभी:
🔗 *https://sankatharan.in/join/${code}*

ॐ नमः शिवाय 🙏`;
}

function kundliMsg(code: string): string {
  return `🔯 *मेरी कुंडली का रहस्य!*

नमस्ते! मैंने अभी संकटहरण पर अपनी कुंडली बनाई 🙏

✨ AI पंडित जी ने मेरी ग्रह दशा, लग्न और भविष्य के बारे में बताया — सब हिंदी में, बिल्कुल मुफ्त!

आप भी अपनी Free कुंडली बनाएं:
🔗 https://sankatharan.in/join/${code}

मेरे Code से join करें → *${code}*
और पाएं 25 मिनट Free AI पंडित जी! 🎁

ॐ नमः शिवाय 🙏`;
}

function pujaMsg(code: string): string {
  return `🪔 *आज की पूजा पूरी हुई! 🙏*

मैंने आज संकटहरण पर पूजा विधि पूरी की।
AI पंडित जी ने बताया — मंत्र, विधि, सामग्री — सब हिंदी में, मुफ्त!

आप भी घर पर पूजा करें:
🔗 https://sankatharan.in/join/${code}

Code: *${code}* → join करें, 25 मिनट Free पाएं!

ॐ नमः शिवाय 🙏`;
}

function birthdayMsg(code: string): string {
  return `🎂 *दोस्त का Birthday है!*

आज किसी खास दोस्त को एक अनोखा तोहफा दें — Free कुंडली! 🔯

संकटहरण पर जाएं और उनके नाम की कुंडली बनाएं, AI पंडित जी से आशीर्वाद दिलाएं — बिल्कुल मुफ्त!

🎁 Gift करें:
🔗 https://sankatharan.in/join/${code}

ॐ नमः शिवाय 🙏`;
}

function loadStats(): RefStats {
  try {
    const stored = JSON.parse(localStorage.getItem("sk_referral") || "{}");
    if (stored.code) return { code: stored.code as string, referralCount: (stored.referrals as number) || 0, tier: 0 };
  } catch { /* ignore */ }
  const profile = JSON.parse(localStorage.getItem("sk_profile") || "{}");
  const phone: string = profile.phone || "";
  const suffix = phone ? phone.replace(/\D/g, "").slice(-6) : "XXXXXX";
  return { code: "SK" + suffix.toUpperCase(), referralCount: 0, tier: 0 };
}

export default function Refer() {
  const [, navigate] = useLocation();
  const { tx } = useLang();
  const [stats, setStats] = useState<RefStats>(loadStats);
  const [toast, setToast] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [activeTemplate, setActiveTemplate] = useState<"main" | "kundli" | "puja" | "birthday">("main");

  useEffect(() => {
    // Try to fetch real stats from API
    const token = localStorage.getItem("sk_token");
    if (!token) return;
    fetch("/api/referral", { headers: { Authorization: `Bearer ${token}` } })
      .then(r => r.json())
      .then((d: RefStats) => {
        if (d.code) {
          setStats(d);
          localStorage.setItem("sk_referral", JSON.stringify({ code: d.code, referrals: d.referralCount, earned: d.referralCount * 25 }));
        }
      })
      .catch(() => { /* use localStorage fallback */ });
  }, []);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 2500);
  }, []);

  const copyCode = () => {
    navigator.clipboard.writeText(stats.code).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
      showToast("✅ Code copy हो गया!");
    });
  };

  const copyLink = () => {
    const link = `https://sankatharan.in/join/${stats.code}`;
    navigator.clipboard.writeText(link).then(() => showToast("✅ Link copy हो गया!"));
  };

  const getCurrentMsg = () => {
    if (activeTemplate === "kundli") return kundliMsg(stats.code);
    if (activeTemplate === "puja") return pujaMsg(stats.code);
    if (activeTemplate === "birthday") return birthdayMsg(stats.code);
    return shareMsg(stats.code);
  };

  const shareWhatsApp = () => {
    window.open(`https://wa.me/?text=${encodeURIComponent(getCurrentMsg())}`, "_blank");
  };

  const shareGeneral = () => {
    if (navigator.share) {
      navigator.share({ title: "Sankatharan — AI Astrology", text: `Join Sankatharan! Use my code ${stats.code} for 25 free AI Pandit Ji minutes!`, url: `https://sankatharan.in/join/${stats.code}` });
    } else { shareWhatsApp(); }
  };

  const r = stats.referralCount;
  const nextTier = r < 5 ? TIERS[0] : r < 25 ? TIERS[1] : r < 100 ? TIERS[2] : null;
  const progressPct = nextTier ? Math.min((r / nextTier.target) * 100, 100) : 100;

  const card: React.CSSProperties = { background: "#fff", borderRadius: 20, padding: 18, border: "1px solid rgba(185,28,28,0.08)", boxShadow: "0 2px 16px rgba(180,60,0,0.08)", marginBottom: 14 };
  const sectionTitle = (text: string) => (
    <h3 className="hindi-title" style={{ color: "#7f1d1d", fontSize: 14, fontWeight: 700, marginBottom: 14 }}>{text}</h3>
  );

  const TEMPLATES = [
    { key: "main" as const, label: "General", emoji: "🪔" },
    { key: "kundli" as const, label: "कुंडली", emoji: "🔯" },
    { key: "puja" as const, label: "पूजा", emoji: "🙏" },
    { key: "birthday" as const, label: "Birthday", emoji: "🎂" },
  ];

  return (
    <div style={{ background: "#fff7ed", minHeight: "100vh", paddingBottom: 30, position: "relative" }}>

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
              <div className="hindi-title" style={{ color: "#7f1d1d", fontWeight: 700, fontSize: 15 }}>{tx("दोस्तों को बुलाएं", "Invite Friends")}</div>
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
              हर दोस्त के join करने पर<br />आप दोनों को लाभ मिलता है 🙏
            </p>
            <div style={{ display: "flex", justifyContent: "center", gap: 12, marginTop: 14, flexWrap: "wrap" }}>
              {TIERS.map(t => (
                <div key={t.id} style={{ background: "rgba(255,255,255,0.18)", backdropFilter: "blur(4px)", borderRadius: 12, padding: "6px 12px", textAlign: "center" }}>
                  <div style={{ fontSize: 18 }}>{t.emoji}</div>
                  <div style={{ fontSize: 9, color: "rgba(255,255,255,0.9)", fontWeight: 700 }}>{t.target} दोस्त</div>
                  <div style={{ fontSize: 8, color: "rgba(255,255,255,0.75)" }}>{t.value || "25 min"}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Referral Code */}
          <div style={card}>
            {sectionTitle("🔑 आपका Referral Code")}
            <div style={{ background: "#fff7ed", borderRadius: 12, padding: 14, border: "2px dashed rgba(185,28,28,0.3)", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
              <div>
                <div style={{ fontSize: 10, color: "#9ca3af", marginBottom: 4 }}>आपका Code:</div>
                <div className="hindi-title" style={{ fontSize: 22, fontWeight: 900, color: "#7f1d1d", letterSpacing: 4 }}>
                  {stats.code}
                </div>
                <div style={{ fontSize: 10, color: "#9ca3af", marginTop: 2 }}>sankatharan.in/join/{stats.code}</div>
              </div>
              <button
                onClick={copyCode}
                style={{ background: copied ? "#15803d" : "linear-gradient(135deg,#7f1d1d,#ea580c)", border: "none", borderRadius: 10, color: "#fff", padding: "8px 14px", fontSize: 12, cursor: "pointer", fontWeight: 600, display: "flex", alignItems: "center", gap: 5, transition: "background 0.2s" }}
                className="hindi-body"
              >
                {copied ? <Check size={14} /> : <Copy size={14} />}
                {copied ? "Copied!" : "Copy"}
              </button>
            </div>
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
                <div style={{ fontSize: 28, fontWeight: 900, color: "#15803d" }}>{stats.tier}</div>
                <div className="hindi-body" style={{ fontSize: 10, color: "#16a34a" }}>Tier प्राप्त</div>
              </div>
            </div>
            {nextTier ? (
              <div style={{ background: "#fff7ed", borderRadius: 12, padding: 12, border: "1px solid rgba(185,28,28,0.1)" }}>
                <div className="hindi-body" style={{ fontSize: 11, color: "#6b7280", marginBottom: 6 }}>
                  अगला इनाम: <strong>{nextTier.rewardFull}</strong>
                </div>
                <div className="hindi-body" style={{ fontSize: 11, color: "#9ca3af", marginBottom: 6 }}>
                  {nextTier.target - Math.min(r, nextTier.target)} और दोस्त चाहिए
                </div>
                <div style={{ height: 8, borderRadius: 4, background: "#e5e7eb", overflow: "hidden" }}>
                  <div style={{ height: "100%", borderRadius: 4, background: "linear-gradient(90deg,#7f1d1d,#ea580c)", width: `${progressPct}%`, transition: "width 0.5s ease" }} />
                </div>
              </div>
            ) : (
              <div style={{ textAlign: "center", padding: 10, color: "#15803d", fontWeight: 700 }} className="hindi-body">
                🏆 Champion! सर्वोच्च स्तर प्राप्त! अब Free परामर्श का लाभ उठाएं।
              </div>
            )}
          </div>

          {/* Reward Tiers */}
          <div style={card}>
            {sectionTitle("🏆 पुरस्कार स्तर")}
            {TIERS.map(({ id, emoji, name, target, rewardShort, rewardFull, value, bg, border, nameColor, subColor, rewardBg, barGrad }) => {
              const fill = Math.min((r / target) * 100, 100);
              const unlocked = r >= target;
              return (
                <div key={id} style={{ background: bg, borderRadius: 18, padding: 18, marginBottom: 12, border: `1.5px solid ${border}`, position: "relative", overflow: "hidden" }}>
                  {unlocked && (
                    <div style={{ position: "absolute", top: 10, right: 10, background: "#15803d", color: "#fff", borderRadius: 8, fontSize: 9, padding: "2px 8px", fontWeight: 700 }}>✓ UNLOCKED</div>
                  )}
                  <div style={{ display: "flex", alignItems: "flex-start", gap: 8, marginBottom: 10 }}>
                    <span style={{ fontSize: 24 }}>{emoji}</span>
                    <div style={{ flex: 1 }}>
                      <div className="hindi-title" style={{ fontSize: 13, fontWeight: 700, color: nameColor }}>{name}</div>
                      <div className="hindi-body" style={{ fontSize: 10, color: subColor, marginBottom: 4 }}>{target} दोस्त invite करें</div>
                      <div style={{ background: rewardBg, color: "#fff", borderRadius: 8, padding: "4px 10px", fontSize: 11, fontWeight: 700, display: "inline-block" }}>
                        {rewardShort}
                      </div>
                      {value && <div className="hindi-body" style={{ fontSize: 9, color: subColor, marginTop: 3 }}>(मूल्य {value})</div>}
                      <div className="hindi-body" style={{ fontSize: 10, color: "#6b7280", marginTop: 4 }}>{rewardFull}</div>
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

          {/* Share Templates */}
          <div style={card}>
            {sectionTitle("💬 Share Templates")}
            <p className="hindi-body" style={{ fontSize: 11, color: "#6b7280", marginBottom: 12 }}>
              इन 4 situations के लिए auto-generate message — बस WhatsApp पर भेजें:
            </p>
            <div style={{ display: "flex", gap: 8, marginBottom: 14, flexWrap: "wrap" }}>
              {TEMPLATES.map(t => (
                <button
                  key={t.key}
                  onClick={() => setActiveTemplate(t.key)}
                  className="hindi-body"
                  style={{ padding: "6px 14px", borderRadius: 20, border: `1.5px solid ${activeTemplate === t.key ? "#7f1d1d" : "rgba(185,28,28,0.2)"}`, background: activeTemplate === t.key ? "#7f1d1d" : "#fff", color: activeTemplate === t.key ? "#fff" : "#7f1d1d", fontSize: 12, cursor: "pointer", fontWeight: 600, display: "flex", alignItems: "center", gap: 4 }}
                >
                  {t.emoji} {t.label}
                </button>
              ))}
            </div>

            <div style={{ background: "#f9fafb", borderRadius: 12, padding: 12, marginBottom: 14, border: "1px solid #e5e7eb" }}>
              <pre className="hindi-body" style={{ fontSize: 11, color: "#374151", lineHeight: 1.7, whiteSpace: "pre-wrap", wordBreak: "break-word", margin: 0, fontFamily: "inherit" }}>
                {getCurrentMsg()}
              </pre>
            </div>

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
              <div style={{ display: "flex", gap: 8 }}>
                <button onClick={shareGeneral} className="hindi-title" style={{ flex: 1, padding: 12, border: "1.5px solid rgba(185,28,28,0.2)", borderRadius: 14, background: "#fff7ed", color: "#7f1d1d", fontWeight: 600, fontSize: 12, cursor: "pointer" }}>
                  ↑ अन्य Apps
                </button>
                <button onClick={copyLink} className="hindi-body" style={{ flex: 1, padding: 12, border: "1.5px solid rgba(185,28,28,0.2)", borderRadius: 14, background: "#fff", color: "#7f1d1d", fontWeight: 600, fontSize: 12, cursor: "pointer" }}>
                  🔗 Link Copy
                </button>
              </div>
            </div>
          </div>

          {/* Viral moments */}
          <div style={card}>
            {sectionTitle("⚡ Auto-Share Moments")}
            <p className="hindi-body" style={{ fontSize: 11, color: "#6b7280", marginBottom: 12 }}>
              ये 3 moments पर app automatically share का मौका देता है:
            </p>
            {VIRAL_MOMENTS.map((m, i) => (
              <div key={i} style={{ display: "flex", gap: 12, alignItems: "flex-start", marginBottom: 14 }}>
                <div style={{ width: 36, height: 36, borderRadius: 10, background: "#fff7ed", border: "1.5px solid rgba(185,28,28,0.15)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 18, flexShrink: 0 }}>
                  {m.icon}
                </div>
                <div>
                  <div className="hindi-body" style={{ fontSize: 11, color: "#9ca3af", marginBottom: 2 }}>{m.trigger}</div>
                  <div className="hindi-title" style={{ fontSize: 12, color: "#374151", fontStyle: "italic" }}>{m.msg}</div>
                </div>
              </div>
            ))}
          </div>

          {/* How it works */}
          <div style={card}>
            {sectionTitle("❓ कैसे काम करता है?")}
            <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              {[
                "अपना unique referral code या link शेयर करें",
                "दोस्त sankatharan.in/join/[CODE] से join करें",
                "Join करते ही आप दोनों को 25 मिनट Free AI पंडित जी मिलते हैं",
                "25 दोस्त → 1 महीना Premium FREE (₹99 value)",
                "100 दोस्त → Free ज्योतिषी परामर्श (₹499 value)",
              ].map((text, i) => (
                <div key={i} style={{ display: "flex", gap: 10, alignItems: "flex-start" }}>
                  <div style={{ width: 26, height: 26, borderRadius: "50%", background: "linear-gradient(135deg,#7f1d1d,#ea580c)", color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 11, fontWeight: 700, flexShrink: 0 }}>
                    {i + 1}
                  </div>
                  <div className="hindi-body" style={{ fontSize: 12, color: "#4b5563", lineHeight: 1.6, paddingTop: 3 }}>{text}</div>
                </div>
              ))}
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}
