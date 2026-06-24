// Daily WhatsApp broadcast content generator
// Route: /wa-content
// Used by the team to generate daily copy-paste content for:
//   • WhatsApp Channel posts
//   • WhatsApp Broadcast Lists
//   • Business bot auto-responses

import { useState } from "react";
import { useLocation } from "wouter";
import { waChatUrl } from "@/lib/whatsapp";
import { useLang } from "../hooks/useLang";

// ── Minimal Panchang engine (subset of Home.tsx) ─────────────────────────────
const TITHI  = ["प्रतिपदा","द्वितीया","तृतीया","चतुर्थी","पंचमी","षष्ठी","सप्तमी","अष्टमी","नवमी","दशमी","एकादशी","द्वादशी","त्रयोदशी","चतुर्दशी","पूर्णिमा","प्रतिपदा","द्वितीया","तृतीया","चतुर्थी","पंचमी","षष्ठी","सप्तमी","अष्टमी","नवमी","दशमी","एकादशी","द्वादशी","त्रयोदशी","चतुर्दशी","अमावस्या"];
const NAKSH  = ["अश्विनी","भरणी","कृत्तिका","रोहिणी","मृगशिरा","आर्द्रा","पुनर्वसु","पुष्य","आश्लेषा","मघा","पूर्वा फाल्गुनी","उत्तरा फाल्गुनी","हस्त","चित्रा","स्वाति","विशाखा","अनुराधा","ज्येष्ठा","मूल","पूर्वाषाढ़ा","उत्तराषाढ़ा","श्रवण","धनिष्ठा","शतभिषा","पूर्वाभाद्रपद","उत्तराभाद्रपद","रेवती"];
const YOGA   = ["विष्कम्भ","प्रीति","आयुष्मान","सौभाग्य","शोभन","अतिगण्ड","सुकर्मा","धृति","शूल","गण्ड","वृद्धि","ध्रुव","व्याघात","हर्षण","वज्र","सिद्धि","व्यतीपात","वरीयान","परिघ","शिव","सिद्ध","साध्य","शुभ","शुक्ल","ब्रह्म","इन्द्र","वैधृति"];
const VARA   = ["रविवार","सोमवार","मंगलवार","बुधवार","गुरुवार","शुक्रवार","शनिवार"];
const MONTHS = ["जनवरी","फरवरी","मार्च","अप्रैल","मई","जून","जुलाई","अगस्त","सितंबर","अक्टूबर","नवंबर","दिसंबर"];

// Rashifal micro-copy (deterministic by DOY + rashi index, rotates weekly)
const RASHI_SLUGS = [
  ["मेष ♈","वृषभ ♉","मिथुन ♊","कर्क ♋","सिंह ♌","कन्या ♍",
   "तुला ♎","वृश्चिक ♏","धनु ♐","मकर ♑","कुंभ ♒","मीन ♓"],
];
const RASHI_POOLS: string[][] = [
  ["आज धन-लाभ के योग हैं। नया काम शुरू करें।","ऊर्जा उच्च रहेगी। स्वास्थ्य का ध्यान रखें।","मित्र सहयोगी रहेंगे। यात्रा शुभ।"],
  ["शुक्र की कृपा से सुख मिलेगा।","परिवार में खुशी आएगी।","आर्थिक स्थिति सुधरेगी।"],
  ["बुद्धि का प्रयोग फलदायी।","नई परियोजना सफल होगी।","सहयोगियों का साथ मिलेगा।"],
  ["गृह-सुख के योग हैं।","माता का आशीर्वाद मिलेगा।","संपत्ति लाभ संभव।"],
  ["पद-प्रतिष्ठा में वृद्धि।","नेतृत्व के अवसर मिलेंगे।","सरकारी कार्य सफल होगा।"],
  ["विवेक से निर्णय लें।","शिक्षा में सफलता।","लेखन-कार्य शुभ।"],
  ["दांपत्य जीवन सुखी।","नई साझेदारी फलदायी।","कला से आय।"],
  ["गुप्त शत्रु सावधान।","आध्यात्मिक उन्नति।","शोध-कार्य सफल।"],
  ["भाग्य अनुकूल है।","धर्म-कार्य शुभ।","विदेश संपर्क लाभकारी।"],
  ["मेहनत का फल मिलेगा।","अनुशासन जरूरी।","व्यापार में लाभ।"],
  ["नवाचार से सफलता।","मित्र-मंडल बढ़ेगा।","तकनीक से लाभ।"],
  ["कल्पनाशीलता काम आएगी।","आध्यात्मिक शांति।","पूजा-पाठ फलदायी।"],
];

function getDOY(d: Date) {
  const start = new Date(d.getFullYear(), 0, 0);
  return Math.floor((d.getTime() - start.getTime()) / 86400000);
}

function julianDay(d: Date) {
  const y = d.getUTCFullYear(), m = d.getUTCMonth() + 1, day = d.getUTCDate();
  return 367 * y - Math.floor(7 * (y + Math.floor((m + 9) / 12)) / 4)
    + Math.floor(275 * m / 9) + day + 1721013.5;
}

function getPanchang(d: Date) {
  const jd = julianDay(d);
  const T  = (jd - 2451545.0) / 36525;
  const sunLon  = (280.460 + 36000.771 * T) % 360;
  const moonLon = (218.316 + 481267.883 * T) % 360;
  const elongation = ((moonLon - sunLon) % 360 + 360) % 360;
  const tithiIdx  = Math.floor(elongation / 12) % 30;
  const nakshIdx  = Math.floor(((moonLon % 360 + 360) % 360) / (360 / 27)) % 27;
  const yogaIdx   = Math.floor(((sunLon + moonLon) % 360) / (360 / 27)) % 27;
  const vara      = VARA[d.getDay()];
  const tithi     = TITHI[tithiIdx];
  const nakshatra = NAKSH[nakshIdx];
  const yoga      = YOGA[yogaIdx];

  // Rahukaal slot per weekday (start hour, end hour)
  const RAHU = [[16.5,18],[7.5,9],[15,16.5],[12,13.5],[13.5,15],[10.5,12],[9,10.5]];
  const [rStart, rEnd] = RAHU[d.getDay()];
  const fmt = (h: number) => {
    const hh = Math.floor(h), mm = (h % 1) * 60;
    const ampm = hh < 12 ? "AM" : "PM";
    return `${hh % 12 || 12}:${mm === 0 ? "00" : mm} ${ampm}`;
  };
  const rahukaal = `${fmt(rStart)} – ${fmt(rEnd)}`;

  return { vara, tithi, nakshatra, yoga, rahukaal };
}

function getTodayRashifal(d: Date) {
  const doy = getDOY(d);
  return RASHI_SLUGS[0].map((rashi, i) => {
    const pool = RASHI_POOLS[i];
    return `${rashi}: ${pool[(doy + i) % pool.length]}`;
  });
}

// ── Copy utility ──────────────────────────────────────────────────────────────
function useCopy() {
  const [copied, setCopied] = useState<string | null>(null);
  function copy(id: string, text: string) {
    navigator.clipboard.writeText(text).catch(() => {});
    setCopied(id);
    setTimeout(() => setCopied(null), 2000);
  }
  return { copy, copied };
}

// ── Page ──────────────────────────────────────────────────────────────────────
export default function WaContent() {
  const [, navigate] = useLocation();
  const { tx } = useLang();
  const today  = new Date();
  const panch  = getPanchang(today);
  const rashis = getTodayRashifal(today);
  const { copy, copied } = useCopy();

  const dateStr = `${panch.vara}, ${today.getDate()} ${MONTHS[today.getMonth()]} ${today.getFullYear()}`;

  // ── Content templates ──────────────────────────────────────────────────────
  const channelPost = `🙏 *संकटहरण — आज का पंचांग*
📅 ${dateStr}

🌅 *तिथि:* ${panch.tithi}
⭐ *नक्षत्र:* ${panch.nakshatra}
🎋 *योग:* ${panch.yoga}
🔴 *राहुकाल:* ${panch.rahukaal}

*आज का राशिफल:*
${rashis.map(r => `• ${r}`).join("\n")}

🔗 Free कुंडली: sankatharan.in/free-kundli
💬 ज्योतिषी से बात: sankatharan.in

📲 हमारा Channel Join करें → [channel link]`;

  const broadcastMsg = `🙏 *${dateStr}*

*पंचांग:*
• तिथि: ${panch.tithi}  • नक्षत्र: ${panch.nakshatra}
• राहुकाल: ${panch.rahukaal}

*आपकी राशि का आज:*
(अपनी राशि चुनें → sankatharan.in/rashifal)

✨ Free कुंडली: sankatharan.in
💬 सवाल पूछें: wa.me/+91XXXXXXXXXX`;

  const botMenu = `🙏 *संकटहरण — AI ज्योतिष*
नमस्ते! मैं आपकी कैसे सहायता करूं?

1️⃣ - 🔯 Free कुंडली बनाएं
2️⃣ - ♈ आज का राशिफल
3️⃣ - 🧘 Expert ज्योतिषी से बात
0️⃣ - 📋 यह Menu दोबारा दिखाएं

sankatharan.in`;

  type CardID = "channel" | "broadcast" | "bot";
  const cards: { id: CardID; title: string; emoji: string; desc: string; content: string }[] = [
    { id: "channel",   title: "Channel Post",      emoji: "📢", desc: "WhatsApp Channel पर daily post करें", content: channelPost  },
    { id: "broadcast", title: "Broadcast Message", emoji: "📨", desc: "Opted-in users को भेजें",            content: broadcastMsg },
    { id: "bot",       title: "Bot Welcome Menu",  emoji: "🤖", desc: "WhatsApp Business bot first message", content: botMenu      },
  ];

  return (
    <div style={{ minHeight: "100dvh", background: "#f9fafb", paddingBottom: 80 }}>

      {/* Header */}
      <div style={{
        background: "linear-gradient(135deg,#064e3b,#065f46)",
        padding: "52px 20px 20px",
      }}>
        <button onClick={() => navigate("/")}
          style={{ background: "none", border: "none", color: "rgba(255,255,255,0.65)",
            fontSize: 13, cursor: "pointer", marginBottom: 12, padding: 0 }}>
          ← वापस
        </button>
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <div style={{ fontSize: 32 }}>💬</div>
          <div>
            <h1 className="hindi-title" style={{ color: "#fff", fontSize: 20, fontWeight: 900, margin: 0 }}>
              WhatsApp Content
            </h1>
            <p className="hindi-body" style={{ color: "rgba(255,255,255,0.65)", fontSize: 12, margin: 0 }}>
              Daily broadcast content generator · {dateStr}
            </p>
          </div>
        </div>
      </div>

      <div style={{ padding: "16px 16px 0" }}>

        {/* Today's Panchang Summary */}
        <div style={{
          background: "#fff", borderRadius: 18, padding: "16px 18px", marginBottom: 16,
          border: "1px solid #e5e7eb", boxShadow: "0 2px 8px rgba(0,0,0,0.04)",
        }}>
          <div className="hindi-title" style={{ fontSize: 13, fontWeight: 800, color: "#374151", marginBottom: 12 }}>
            📅 {tx("आज का पंचांग", "Today's Panchang")} — {dateStr}
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
            {[
              ["तिथि", panch.tithi],
              ["नक्षत्र", panch.nakshatra],
              ["योग", panch.yoga],
              ["राहुकाल", panch.rahukaal],
            ].map(([k, v]) => (
              <div key={k} style={{ background: "#f9fafb", borderRadius: 10, padding: "8px 12px" }}>
                <div className="hindi-body" style={{ fontSize: 10, color: "#9ca3af", marginBottom: 2 }}>{k}</div>
                <div className="hindi-title" style={{ fontSize: 13, color: "#1f2937", fontWeight: 700 }}>{v}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Content cards */}
        {cards.map(({ id, title, emoji, desc, content }) => (
          <div key={id} style={{
            background: "#fff", borderRadius: 18, marginBottom: 14,
            border: "1px solid #e5e7eb", boxShadow: "0 2px 8px rgba(0,0,0,0.04)",
            overflow: "hidden",
          }}>
            {/* Card header */}
            <div style={{
              padding: "14px 18px 12px",
              borderBottom: "1px solid #f3f4f6",
              display: "flex", justifyContent: "space-between", alignItems: "center",
            }}>
              <div>
                <div className="hindi-title" style={{ fontSize: 14, fontWeight: 800, color: "#1f2937" }}>
                  {emoji} {title}
                </div>
                <div className="hindi-body" style={{ fontSize: 11, color: "#9ca3af" }}>{desc}</div>
              </div>
              <div style={{ display: "flex", gap: 8 }}>
                {/* Copy */}
                <button
                  onClick={() => copy(id, content)}
                  style={{
                    padding: "7px 14px", border: "none", borderRadius: 10, cursor: "pointer",
                    background: copied === id
                      ? "linear-gradient(135deg,#16a34a,#15803d)"
                      : "linear-gradient(135deg,#25d366,#128c7e)",
                    color: "#fff", fontWeight: 700, fontSize: 12, flexShrink: 0,
                  }}
                >
                  {copied === id ? "✓ Copied!" : "Copy"}
                </button>
                {/* Send to WA */}
                {id !== "bot" && (
                  <button
                    onClick={() => window.open(waChatUrl(content), "_blank", "noopener,noreferrer")}
                    style={{
                      padding: "7px 12px", border: "1px solid rgba(37,211,102,0.4)",
                      borderRadius: 10, cursor: "pointer",
                      background: "rgba(37,211,102,0.08)", color: "#065f46",
                      fontWeight: 700, fontSize: 12, flexShrink: 0,
                    }}
                  >
                    WA →
                  </button>
                )}
              </div>
            </div>

            {/* Content preview */}
            <pre style={{
              margin: 0, padding: "14px 18px",
              fontFamily: "'Noto Sans Devanagari','Calibri','Carlito',monospace",
              fontSize: 12, lineHeight: 1.6, color: "#374151",
              whiteSpace: "pre-wrap", wordBreak: "break-word",
              background: "#fafafa",
            }}>{content}</pre>
          </div>
        ))}

        {/* Rashifal expansion */}
        <div style={{
          background: "#fff", borderRadius: 18, padding: "16px 18px", marginBottom: 16,
          border: "1px solid #e5e7eb",
        }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
            <div className="hindi-title" style={{ fontSize: 14, fontWeight: 800, color: "#1f2937" }}>
              ♈ 12 Rashi — Full Rashifal
            </div>
            <button
              onClick={() => copy("rashifal", rashis.join("\n"))}
              style={{
                padding: "6px 12px", border: "none", borderRadius: 9, cursor: "pointer",
                background: copied === "rashifal"
                  ? "linear-gradient(135deg,#16a34a,#15803d)"
                  : "#1f2937",
                color: "#fff", fontSize: 11, fontWeight: 700,
              }}
            >
              {copied === "rashifal" ? "✓ Copied!" : "Copy All"}
            </button>
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
            {rashis.map((r, i) => (
              <div key={i} className="hindi-body" style={{
                fontSize: 12, color: "#374151", padding: "6px 10px",
                background: "#f9fafb", borderRadius: 8, lineHeight: 1.5,
              }}>{r}</div>
            ))}
          </div>
        </div>

        {/* Setup tip */}
        <div style={{
          background: "linear-gradient(135deg,#fffbeb,#fef3c7)",
          border: "1px solid #fed7aa", borderRadius: 14, padding: "14px 16px", marginBottom: 16,
        }}>
          <div className="hindi-title" style={{ fontSize: 13, fontWeight: 800, color: "#92400e", marginBottom: 8 }}>
            ⚙️ Setup checklist
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 5 }}>
            {[
              "① WhatsApp app → Channels → Create Channel → नाम: \"संकटहरण — AI ज्योतिष\"",
              "② VITE_WA_NUMBER में अपना WhatsApp Business नंबर डालें (env var)",
              "③ VITE_WA_CHANNEL में Channel invite link डालें",
              "④ Gupshup / Meta WhatsApp Business API → webhook URL: /api/webhooks/whatsapp",
            ].map(item => (
              <div key={item} className="hindi-body" style={{ fontSize: 11, color: "#78350f", lineHeight: 1.5 }}>
                {item}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
