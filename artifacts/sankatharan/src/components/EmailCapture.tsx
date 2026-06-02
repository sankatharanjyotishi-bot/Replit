import { useState } from "react";

const KEY = "sk_email_lead";

// ── Generate a 2026 Rashifal HTML document for download ──────────────────────
function buildRashifalHTML(): string {
  const rashis = [
    ["मेष ♈",     "#ef4444", "2026 में मंगल की विशेष कृपा रहेगी। करियर में पदोन्नति और आर्थिक लाभ के योग हैं। प्रेम जीवन में मधुरता आएगी। शत्रुओं पर विजय प्राप्त होगी।"],
    ["वृषभ ♉",    "#22c55e", "शुक्र की दृष्टि से धन-संपदा में वृद्धि होगी। परिवार में सुख-शांति रहेगी। स्वास्थ्य पर ध्यान दें — सही आहार से वर्ष शुभ रहेगा।"],
    ["मिथुन ♊",   "#3b82f6", "बुध की कृपा से संचार और व्यापार में लाभ। नई परियोजनाएं सफल होंगी। विदेश यात्रा के योग हैं। मित्रों से सहयोग मिलेगा।"],
    ["कर्क ♋",    "#6366f1", "चंद्रमा की शुभता से पारिवारिक जीवन सुखमय रहेगा। संपत्ति और भूमि लाभ के योग। माँ का आशीर्वाद विशेष फलदायी रहेगा।"],
    ["सिंह ♌",    "#f59e0b", "सूर्य की प्रबल कृपा — नेतृत्व के अवसर आएंगे। समाज में मान-प्रतिष्ठा बढ़ेगी। सरकारी कार्यों में सफलता के योग हैं।"],
    ["कन्या ♍",   "#10b981", "बुध की विशेष दृष्टि से बुद्धि और विवेक का लाभ। शिक्षा में उत्कृष्ट सफलता। चिकित्सा एवं लेखन क्षेत्र में उन्नति होगी।"],
    ["तुला ♎",    "#ec4899", "शुक्र की कृपा से प्रेम और दांपत्य जीवन सुखी। कला और सौंदर्य क्षेत्र में सफलता। व्यापार में नए साझेदार मिलेंगे।"],
    ["वृश्चिक ♏", "#8b5cf6", "मंगल की शक्ति से परिवर्तनकारी वर्ष। आध्यात्मिक उन्नति के योग। गुप्त शत्रुओं से सावधान — सत्य की विजय होगी।"],
    ["धनु ♐",     "#f97316", "गुरु की कृपा से ज्ञान और भाग्य में वृद्धि। तीर्थयात्रा और विदेश के योग। शिक्षा एवं धर्म से जुड़े कार्यों में सफलता।"],
    ["मकर ♑",     "#374151", "शनि की मेहनत रंग लाएगी — पदोन्नति और सम्मान। दीर्घकालिक निवेश फलीभूत होगा। अनुशासन और कड़ी मेहनत सफलता की कुंजी।"],
    ["कुंभ ♒",    "#0ea5e9", "शनि और राहु का संयोग — नवाचार और तकनीक में सफलता। सामाजिक उत्थान के योग। मित्रों का विशेष सहयोग मिलेगा।"],
    ["मीन ♓",     "#7c3aed", "गुरु और केतु की कृपा — आध्यात्मिक जागृति। कला और कल्पनाशीलता में उत्कृष्टता। पूजा-पाठ से मनोकामना पूर्ण होगी।"],
  ];

  const rows = rashis.map(([rashi, color, pred]) => `
    <div style="border:1px solid #e5e7eb;border-radius:16px;padding:18px 20px;margin-bottom:14px;border-left:4px solid ${color}">
      <div style="display:flex;align-items:center;gap:12px;margin-bottom:8px">
        <span style="font-size:20px;font-weight:900;color:${color}">${rashi}</span>
      </div>
      <p style="font-size:14px;color:#374151;line-height:1.7;margin:0">${pred}</p>
    </div>`).join("");

  return `<!DOCTYPE html>
<html lang="hi">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>2026 Rashifal — संकटहरण</title>
<style>
  body{font-family:'Noto Serif Devanagari',serif;background:#fff8f0;margin:0;padding:24px 16px 48px;color:#1f2937}
  .header{text-align:center;background:linear-gradient(135deg,#7f1d1d,#b91c1c,#ea580c);color:#fff;
    border-radius:20px;padding:32px 24px;margin-bottom:28px}
  .logo{font-size:48px;margin-bottom:8px}
  h1{font-size:26px;font-weight:900;margin:0 0 6px}
  .sub{font-size:14px;opacity:.8;margin:0}
  .badge{display:inline-block;background:rgba(251,191,36,.2);border:1px solid rgba(251,191,36,.5);
    color:#fbbf24;padding:4px 14px;border-radius:99px;font-size:12px;margin-top:10px}
  @media print{body{padding:0}.header{border-radius:0;margin:0}}
</style>
</head>
<body>
<div class="header">
  <div class="logo">🔯</div>
  <h1>2026 वार्षिक राशिफल</h1>
  <p class="sub">संकटहरण — AI ज्योतिष · sankatharan.in</p>
  <span class="badge">✓ Vedic Jyotish आधारित</span>
</div>
${rows}
<div style="text-align:center;padding:24px 0 8px;color:#9ca3af;font-size:12px">
  संकटहरण · sankatharan.in · AI पंडित जी से अभी बात करें — मुफ्त
</div>
</body>
</html>`;
}

function downloadRashifal() {
  const html = buildRashifalHTML();
  const blob = new Blob([html], { type: "text/html;charset=utf-8" });
  const url  = URL.createObjectURL(blob);
  const a    = document.createElement("a");
  a.href     = url;
  a.download = "2026-rashifal-sankatharan.html";
  a.click();
  URL.revokeObjectURL(url);
}

// ── Component ─────────────────────────────────────────────────────────────────
export default function EmailCapture() {
  const [open,      setOpen]      = useState(false);
  const [email,     setEmail]     = useState("");
  const [submitted, setSubmitted] = useState(false);

  // Hide permanently once captured
  if (localStorage.getItem(KEY)) return null;

  function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!email.includes("@")) return;
    localStorage.setItem(KEY, JSON.stringify({ email, ts: Date.now() }));
    // TODO: POST to /api/leads/email when backend endpoint is ready
    downloadRashifal();
    setSubmitted(true);
  }

  return (
    <div style={{
      margin: "0 16px 16px",
      background: "linear-gradient(135deg,#fff7ed,#fef3c7)",
      border: "1.5px solid #fed7aa",
      borderRadius: 18, overflow: "hidden",
    }}>
      {/* Collapsed card */}
      {!open && (
        <button
          onClick={() => setOpen(true)}
          style={{
            width: "100%", padding: "16px 18px", background: "none", border: "none",
            cursor: "pointer", display: "flex", alignItems: "center", gap: 14, textAlign: "left",
          }}
        >
          <div style={{
            width: 46, height: 46, borderRadius: 13, flexShrink: 0,
            background: "linear-gradient(135deg,#7f1d1d,#ea580c)",
            display: "flex", alignItems: "center", justifyContent: "center", fontSize: 22,
          }}>📄</div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div className="hindi-title" style={{ color: "#7f1d1d", fontSize: 14, fontWeight: 800 }}>
              Free 2026 राशिफल PDF
            </div>
            <div className="hindi-body" style={{ color: "#92400e", fontSize: 12 }}>
              12 राशियों का वार्षिक भविष्यफल — Download करें
            </div>
          </div>
          <div style={{
            background: "linear-gradient(135deg,#fbbf24,#f59e0b)", borderRadius: 10,
            padding: "7px 14px", flexShrink: 0,
            color: "#7f1d1d", fontWeight: 800, fontSize: 12,
          }}>
            Free ↓
          </div>
        </button>
      )}

      {/* Expanded form */}
      {open && !submitted && (
        <form onSubmit={submit} style={{ padding: "16px 18px" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 14 }}>
            <span style={{ fontSize: 24 }}>📄</span>
            <div>
              <div className="hindi-title" style={{ color: "#7f1d1d", fontSize: 14, fontWeight: 800 }}>
                2026 Rashifal — Free Download
              </div>
              <div className="hindi-body" style={{ color: "#92400e", fontSize: 11 }}>
                email डालें → PDF तुरंत मिलेगा
              </div>
            </div>
          </div>

          <label htmlFor="email-cap" className="sr-only">आपका email</label>
          <div style={{ display: "flex", gap: 8 }}>
            <input
              id="email-cap"
              type="email"
              placeholder="आपका email address"
              value={email}
              onChange={e => setEmail(e.target.value)}
              autoFocus
              style={{
                flex: 1, padding: "11px 14px",
                border: "1.5px solid #fed7aa", borderRadius: 12, outline: "none",
                fontSize: 13, background: "#fff", color: "#111827",
              }}
              required
            />
            <button
              type="submit"
              style={{
                padding: "11px 16px", border: "none", borderRadius: 12, cursor: "pointer",
                background: "linear-gradient(135deg,#7f1d1d,#ea580c)",
                color: "#fff", fontWeight: 800, fontSize: 13, flexShrink: 0,
              }}
            >
              ↓ Get
            </button>
          </div>

          <div style={{ display: "flex", justifyContent: "space-between", marginTop: 8 }}>
            <p className="hindi-body" style={{ fontSize: 10, color: "#9ca3af" }}>
              📧 कोई spam नहीं
            </p>
            <button onClick={() => setOpen(false)} style={{ background: "none", border: "none",
              color: "#9ca3af", fontSize: 11, cursor: "pointer" }}>
              रद्द करें
            </button>
          </div>
        </form>
      )}

      {/* Success */}
      {submitted && (
        <div style={{ padding: "16px 18px", display: "flex", alignItems: "center", gap: 12 }}>
          <span style={{ fontSize: 28 }}>✅</span>
          <div>
            <div className="hindi-title" style={{ color: "#16a34a", fontSize: 13, fontWeight: 800 }}>
              Download शुरू हो गया!
            </div>
            <div className="hindi-body" style={{ color: "#6b7280", fontSize: 11 }}>
              Browser में file देखें · Print → PDF भी कर सकते हैं
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
