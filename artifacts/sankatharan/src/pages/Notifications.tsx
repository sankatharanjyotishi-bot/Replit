import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { useLang } from "../hooks/useLang";
import { ArrowLeft, Bell, BellOff, Check, Star, Calendar, Sparkles, BookOpen, Clock } from "lucide-react";
import { useAuth } from "@/context/AuthContext";

const _RASHIS = ["मेष","वृषभ","मिथुन","कर्क","सिंह","कन्या","तुला","वृश्चिक","धनु","मकर","कुम्भ","मीन"];
const _RASHI_EMOJIS = ["♈","♉","♊","♋","♌","♍","♎","♏","♐","♑","♒","♓"];
const _DAYS_HI = ["रविवार","सोमवार","मंगलवार","बुधवार","गुरुवार","शुक्रवार","शनिवार"];
const _MONTHS_HI = ["जनवरी","फरवरी","मार्च","अप्रैल","मई","जून","जुलाई","अगस्त","सितंबर","अक्टूबर","नवंबर","दिसंबर"];

const DAILY_MESSAGES: Record<number, { title: string; body: string }[]> = {
  0: [{ title: "रविवार — सूर्य देव का दिन", body: "आज सूर्य को जल अर्पित करें। 'ॐ सूर्याय नमः' मंत्र 11 बार जपें। लाल वस्त्र शुभ हैं।" }],
  1: [{ title: "सोमवार — शिव जी का दिन", body: "शिवलिंग पर जल और बेलपत्र चढ़ाएं। 'ॐ नमः शिवाय' जाप करें। सफेद वस्त्र शुभ हैं।" }],
  2: [{ title: "मंगलवार — हनुमान जी का दिन", body: "हनुमान चालीसा पढ़ें। लाल सिंदूर और चमेली तेल चढ़ाएं। लाल वस्त्र शुभ हैं।" }],
  3: [{ title: "बुधवार — गणेश जी का दिन", body: "गणेश जी को दूर्वा और मोदक चढ़ाएं। 'ॐ गं गणपतये नमः' जपें। हरे वस्त्र शुभ हैं।" }],
  4: [{ title: "गुरुवार — विष्णु-लक्ष्मी का दिन", body: "विष्णु सहस्रनाम पढ़ें। पीले फल और केसर चढ़ाएं। पीले वस्त्र शुभ हैं।" }],
  5: [{ title: "शुक्रवार — माँ दुर्गा का दिन", body: "दुर्गा चालीसा पढ़ें। लाल फूल और मिठाई चढ़ाएं। गुलाबी या सफेद वस्त्र शुभ हैं।" }],
  6: [{ title: "शनिवार — शनि देव का दिन", body: "शनि मंदिर जाएं। काले तिल और सरसों तेल दान करें। 'ॐ शं शनिचराय नमः' जपें।" }],
};

const STATIC_ALERTS = [
  {
    id: "n1",
    icon: "🔯",
    title: "नि:शुल्क कुंडली उपलब्ध",
    body: "आज ही अपनी सम्पूर्ण जन्म कुंडली बनाएं — बिल्कुल मुफ्त। लग्न, ग्रह, दशा सब कुछ जानें।",
    time: "अभी",
    link: "/free-kundli",
    color: "#7f1d1d",
  },
  {
    id: "n2",
    icon: "🪔",
    title: "AI पंडित जी से बात करें",
    body: "हिंदी में वॉइस कॉल पर ज्योतिष और पूजा मार्गदर्शन पाएं। 24/7 उपलब्ध।",
    time: "24/7",
    link: "/voice-agent.html",
    color: "#b91c1c",
  },
  {
    id: "n3",
    icon: "💑",
    title: "विवाह मुहूर्त 2026",
    body: "2026 के शुभ विवाह मुहूर्त और तिथियां देखें। कुंडली मिलान भी करें।",
    time: "2026",
    link: "/marriage-muhurat-2026",
    color: "#92400e",
  },
  {
    id: "n4",
    icon: "⭐",
    title: "आज का राशिफल",
    body: "अपनी राशि का आज का विस्तृत राशिफल पढ़ें — प्रेम, करियर, स्वास्थ्य सब कुछ।",
    time: "आज",
    link: "/rashifal",
    color: "#1e3a5f",
  },
];

export default function Notifications() {
  const [, navigate] = useLocation();
  const { tx } = useLang();
  const { user } = useAuth();
  const [pushEnabled, setPushEnabled] = useState(false);
  const [pushRequested, setPushRequested] = useState(false);
  const [dismissed, setDismissed] = useState<Set<string>>(() => {
    try { return new Set(JSON.parse(localStorage.getItem("sk_notif_dismissed") || "[]")); }
    catch { return new Set(); }
  });

  const now = new Date();
  const todayStr = `${_DAYS_HI[now.getDay()]}, ${now.getDate()} ${_MONTHS_HI[now.getMonth()]}`;
  const dayMsg = DAILY_MESSAGES[now.getDay()]?.[0];

  useEffect(() => {
    document.title = "सूचनाएं — संकटहरण";
    if ("Notification" in window) {
      setPushEnabled(Notification.permission === "granted");
    }
  }, []);

  const requestPush = async () => {
    setPushRequested(true);
    if (!("Notification" in window)) return;
    const perm = await Notification.requestPermission();
    setPushEnabled(perm === "granted");
    if (perm === "granted") {
      new Notification("संकटहरण", {
        body: "Daily राशिफल और पूजा अनुस्मारक चालू हो गए! 🙏",
        icon: "/logo.png",
      });
    }
  };

  const dismiss = (id: string) => {
    const next = new Set([...dismissed, id]);
    setDismissed(next);
    localStorage.setItem("sk_notif_dismissed", JSON.stringify([...next]));
  };

  const visibleAlerts = STATIC_ALERTS.filter(a => !dismissed.has(a.id));

  return (
    <div
      style={{
        minHeight: "100dvh",
        background: "linear-gradient(160deg,#fff8f0 0%,#fef3e2 100%)",
        fontFamily: "'Noto Sans Devanagari', sans-serif",
      }}
    >
      {/* Header */}
      <header
        style={{
          position: "sticky", top: 0, zIndex: 50,
          background: "rgba(255,248,240,0.95)",
          backdropFilter: "blur(12px)",
          borderBottom: "1px solid rgba(185,28,28,0.12)",
          padding: "12px 16px",
          display: "flex", alignItems: "center", gap: 12,
        }}
      >
        <button
          onClick={() => navigate("/")}
          style={{
            background: "none", border: "none", cursor: "pointer",
            color: "#7f1d1d", padding: 6, borderRadius: 8,
            display: "flex", alignItems: "center",
          }}
        >
          <ArrowLeft size={20} />
        </button>
        <div style={{ flex: 1 }}>
          <div style={{ fontFamily: "'Noto Serif Devanagari', serif", fontWeight: 800, fontSize: 16, color: "#7f1d1d" }}>
            {tx("सूचनाएं", "Notifications")}
          </div>
          <div style={{ fontSize: 11, color: "rgba(127,29,29,0.5)", marginTop: 1 }}>{todayStr}</div>
        </div>
        <Bell size={18} style={{ color: "#7f1d1d", opacity: 0.6 }} />
      </header>

      <div style={{ maxWidth: 480, margin: "0 auto", padding: "16px 16px 100px" }}>

        {/* Push notification opt-in */}
        {!pushEnabled && (
          <div
            style={{
              background: "linear-gradient(135deg,#7f1d1d,#b91c1c)",
              borderRadius: 20, padding: "18px 20px", marginBottom: 16,
              display: "flex", gap: 14, alignItems: "flex-start",
            }}
          >
            <div style={{ fontSize: 28, lineHeight: 1 }}>🔔</div>
            <div style={{ flex: 1 }}>
              <div style={{ fontFamily: "'Noto Serif Devanagari', serif", fontWeight: 800, color: "#fde68a", fontSize: 15, marginBottom: 4 }}>
                {tx("Daily सूचनाएं चालू करें", "Enable Daily Notifications")}
              </div>
              <div style={{ fontSize: 12, color: "rgba(255,255,255,0.75)", lineHeight: 1.6, marginBottom: 12 }}>
                राशिफल, पूजा अनुस्मारक और शुभ मुहूर्त की सूचनाएं पाएं — हर सुबह सीधे आपके फोन पर।
              </div>
              {pushRequested && !pushEnabled ? (
                <div style={{ fontSize: 12, color: "#fde68a", display: "flex", alignItems: "center", gap: 6 }}>
                  <BellOff size={14} />
                  ब्राउज़र settings में Notifications चालू करें
                </div>
              ) : (
                <button
                  onClick={requestPush}
                  style={{
                    background: "#fde68a", color: "#7f1d1d", border: "none", borderRadius: 12,
                    padding: "10px 20px", fontFamily: "'Noto Serif Devanagari', serif",
                    fontWeight: 700, fontSize: 13, cursor: "pointer",
                  }}
                >
                  {tx("सूचनाएं चालू करें", "Enable Notifications")}
                </button>
              )}
            </div>
          </div>
        )}

        {pushEnabled && (
          <div
            style={{
              background: "rgba(34,197,94,0.1)", border: "1px solid rgba(34,197,94,0.25)",
              borderRadius: 16, padding: "12px 16px", marginBottom: 16,
              display: "flex", alignItems: "center", gap: 10,
            }}
          >
            <div style={{ width: 32, height: 32, background: "rgba(34,197,94,0.15)", borderRadius: 10, display: "flex", alignItems: "center", justifyContent: "center" }}>
              <Check size={16} style={{ color: "#16a34a" }} />
            </div>
            <div>
              <div style={{ fontSize: 13, fontWeight: 700, color: "#15803d" }}>सूचनाएं चालू हैं</div>
              <div style={{ fontSize: 11, color: "rgba(21,128,61,0.7)" }}>आप daily updates पा रहे हैं</div>
            </div>
          </div>
        )}

        {/* Today's divine message */}
        {dayMsg && (
          <div style={{ marginBottom: 16 }}>
            <div style={{ fontSize: 11, fontWeight: 700, color: "rgba(127,29,29,0.5)", textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: 8 }}>
              आज का संदेश
            </div>
            <div
              style={{
                background: "linear-gradient(135deg,rgba(127,29,29,0.06),rgba(185,28,28,0.03))",
                border: "1px solid rgba(127,29,29,0.12)",
                borderRadius: 18, padding: "16px 18px",
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 8 }}>
                <Calendar size={14} style={{ color: "#b91c1c" }} />
                <span style={{ fontFamily: "'Noto Serif Devanagari', serif", fontWeight: 700, fontSize: 14, color: "#7f1d1d" }}>
                  {dayMsg.title}
                </span>
              </div>
              <div style={{ fontSize: 13, color: "#78350f", lineHeight: 1.7, fontFamily: "'Noto Sans Devanagari', sans-serif" }}>
                {dayMsg.body}
              </div>
            </div>
          </div>
        )}

        {/* Today's rashifal for saved rashi */}
        {(() => {
          const savedRashi = localStorage.getItem("sk_rashi") || localStorage.getItem("sk_onboarding");
          let rashiIdx = -1;
          if (savedRashi) {
            try {
              const parsed = JSON.parse(savedRashi);
              const rn = parsed.rashi || parsed;
              rashiIdx = _RASHIS.indexOf(rn);
            } catch { rashiIdx = -1; }
          }
          if (rashiIdx < 0) return null;
          const rashi = _RASHIS[rashiIdx];
          const emoji = _RASHI_EMOJIS[rashiIdx];
          const horoscopes = [
            "आज सूर्य की कृपा से नए अवसर मिलेंगे। मेहनत रंग लाएगी।",
            "परिवार में खुशी का माहौल रहेगा। आर्थिक स्थिति मजबूत होगी।",
            "बुध का शुभ प्रभाव करियर में नई दिशा देगा। आगे बढ़ें।",
            "चंद्र की कृपा से मन प्रसन्न रहेगा। रिश्तों में मधुरता आएगी।",
            "सूर्य के प्रभाव से आत्मविश्वास बढ़ेगा। नए काम शुरू करें।",
            "बृहस्पति का आशीर्वाद धन और स्वास्थ्य दोनों में लाभ देगा।",
            "शुक्र की कृपा से प्रेम जीवन में मिठास आएगी।",
            "मंगल की शक्ति से आप हर बाधा पार करेंगे।",
            "धनु राशि पर बृहस्पति की विशेष कृपा है। यात्रा शुभ।",
            "शनि का अनुशासन आज आपको सफलता दिलाएगा।",
            "राहु का प्रभाव नए अनुभव लाएगा। सावधानी रखें।",
            "बृहस्पति की कृपा से आध्यात्मिक उन्नति होगी।",
          ];
          return (
            <div style={{ marginBottom: 16 }}>
              <div style={{ fontSize: 11, fontWeight: 700, color: "rgba(127,29,29,0.5)", textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: 8 }}>
                आपका राशिफल
              </div>
              <div
                onClick={() => navigate("/rashifal")}
                style={{
                  background: "linear-gradient(135deg,#7f1d1d,#b91c1c)",
                  borderRadius: 18, padding: "16px 18px", cursor: "pointer",
                  display: "flex", gap: 14, alignItems: "flex-start",
                }}
              >
                <div style={{ fontSize: 32, lineHeight: 1 }}>{emoji}</div>
                <div>
                  <div style={{ fontFamily: "'Noto Serif Devanagari', serif", fontWeight: 800, color: "#fde68a", fontSize: 15, marginBottom: 6 }}>
                    {rashi} राशि — आज
                  </div>
                  <div style={{ fontSize: 12.5, color: "rgba(255,255,255,0.85)", lineHeight: 1.7 }}>
                    {horoscopes[rashiIdx]}
                  </div>
                  <div style={{ fontSize: 11, color: "rgba(253,230,138,0.7)", marginTop: 8 }}>
                    विस्तृत राशिफल पढ़ें →
                  </div>
                </div>
              </div>
            </div>
          );
        })()}

        {/* Puja reminder based on day */}
        <div style={{ marginBottom: 16 }}>
          <div style={{ fontSize: 11, fontWeight: 700, color: "rgba(127,29,29,0.5)", textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: 8 }}>
            पूजा अनुस्मारक
          </div>
          <div
            onClick={() => navigate("/panchang")}
            style={{
              background: "#fff", border: "1px solid rgba(127,29,29,0.12)",
              borderRadius: 18, padding: "14px 16px", cursor: "pointer",
              display: "flex", gap: 12, alignItems: "center",
              boxShadow: "0 2px 12px rgba(127,29,29,0.06)",
            }}
          >
            <div style={{ width: 44, height: 44, background: "linear-gradient(135deg,#fef3c7,#fde68a)", borderRadius: 12, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 22 }}>
              🪔
            </div>
            <div style={{ flex: 1 }}>
              <div style={{ fontWeight: 700, color: "#7f1d1d", fontSize: 13 }}>आज का पंचांग देखें</div>
              <div style={{ fontSize: 11, color: "rgba(127,29,29,0.5)", marginTop: 2 }}>तिथि, नक्षत्र, राहुकाल, शुभ मुहूर्त</div>
            </div>
            <Clock size={16} style={{ color: "rgba(127,29,29,0.4)" }} />
          </div>
        </div>

        {/* Alert cards */}
        {visibleAlerts.length > 0 && (
          <div>
            <div style={{ fontSize: 11, fontWeight: 700, color: "rgba(127,29,29,0.5)", textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: 8 }}>
              अपडेट्स
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              {visibleAlerts.map(alert => (
                <div
                  key={alert.id}
                  style={{
                    background: "#fff", border: "1px solid rgba(127,29,29,0.1)",
                    borderRadius: 16, padding: "14px 16px",
                    boxShadow: "0 2px 8px rgba(127,29,29,0.05)",
                    display: "flex", gap: 12, alignItems: "flex-start",
                  }}
                >
                  <div
                    style={{
                      width: 42, height: 42, borderRadius: 12, flexShrink: 0,
                      background: `${alert.color}18`,
                      display: "flex", alignItems: "center", justifyContent: "center", fontSize: 20,
                    }}
                  >
                    {alert.icon}
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontWeight: 700, fontSize: 13, color: "#1e293b", marginBottom: 4 }}>
                      {alert.title}
                    </div>
                    <div style={{ fontSize: 12, color: "#64748b", lineHeight: 1.6 }}>
                      {alert.body}
                    </div>
                    <div style={{ display: "flex", alignItems: "center", gap: 12, marginTop: 10 }}>
                      <button
                        onClick={() => navigate(alert.link)}
                        style={{
                          background: alert.color, color: "#fff", border: "none",
                          borderRadius: 8, padding: "6px 14px", fontSize: 11,
                          fontWeight: 700, cursor: "pointer", fontFamily: "'Noto Sans Devanagari', sans-serif",
                        }}
                      >
                        देखें
                      </button>
                      <span style={{ fontSize: 10, color: "rgba(100,116,139,0.6)" }}>{alert.time}</span>
                    </div>
                  </div>
                  <button
                    onClick={() => dismiss(alert.id)}
                    style={{ background: "none", border: "none", cursor: "pointer", color: "#94a3b8", padding: 4, flexShrink: 0 }}
                  >
                    <Check size={14} />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {visibleAlerts.length === 0 && (
          <div style={{ textAlign: "center", padding: "32px 20px", color: "rgba(127,29,29,0.4)" }}>
            <Star size={32} style={{ margin: "0 auto 12px", display: "block", opacity: 0.3 }} />
            <div style={{ fontFamily: "'Noto Serif Devanagari', serif", fontSize: 15, marginBottom: 6 }}>सभी सूचनाएं पढ़ी गईं</div>
            <div style={{ fontSize: 12 }}>नई सूचनाएं यहाँ दिखेंगी</div>
          </div>
        )}

        {/* Quick links */}
        <div style={{ marginTop: 24 }}>
          <div style={{ fontSize: 11, fontWeight: 700, color: "rgba(127,29,29,0.5)", textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: 10 }}>
            त्वरित पहुंच
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
            {[
              { icon: "🔯", label: "कुंडली", link: "/free-kundli" },
              { icon: "⭐", label: "राशिफल", link: "/rashifal" },
              { icon: "🪔", label: "पूजा विधि", link: "/puja-akashvani" },
              { icon: "🎤", label: "AI पंडित जी", link: "/voice-agent.html" },
            ].map(item => (
              <button
                key={item.link}
                onClick={() => navigate(item.link)}
                style={{
                  background: "#fff", border: "1px solid rgba(127,29,29,0.1)",
                  borderRadius: 14, padding: "14px 12px",
                  display: "flex", alignItems: "center", gap: 10,
                  cursor: "pointer", textAlign: "left",
                  boxShadow: "0 2px 8px rgba(127,29,29,0.04)",
                }}
              >
                <span style={{ fontSize: 22 }}>{item.icon}</span>
                <span style={{ fontFamily: "'Noto Serif Devanagari', serif", fontWeight: 700, fontSize: 13, color: "#7f1d1d" }}>
                  {item.label}
                </span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
