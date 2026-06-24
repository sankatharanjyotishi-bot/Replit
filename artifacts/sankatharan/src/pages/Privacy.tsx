import { useLocation } from "wouter";
import { ArrowLeft } from "lucide-react";
import { useLang } from "../hooks/useLang";

const SECTIONS = [
  {
    title: "1. हम क्या जानकारी एकत्र करते हैं",
    content: [
      "📱 मोबाइल नंबर — OTP लॉगिन के लिए",
      "🌟 जन्म विवरण — नाम, जन्म तिथि, जन्म समय, जन्म स्थान (कुंडली के लिए)",
      "💬 चैट इतिहास — AI आचार्य से बातचीत",
      "📊 उपयोग डेटा — पेज विज़िट, सुविधाएं उपयोग",
      "📍 IP पता और डिवाइस जानकारी — सुरक्षा के लिए",
    ],
  },
  {
    title: "2. जानकारी का उपयोग कैसे करते हैं",
    content: [
      "✅ व्यक्तिगत कुंडली और राशिफल बनाने के लिए",
      "✅ AI आचार्य के साथ बातचीत सहेजने के लिए",
      "✅ सेवा सुधार और नई सुविधाएं विकसित करने के लिए",
      "✅ सुरक्षा और धोखाधड़ी रोकथाम के लिए",
      "❌ आपकी जानकारी तीसरे पक्ष को बेची नहीं जाती",
    ],
  },
  {
    title: "3. AI और तृतीय-पक्ष सेवाएं",
    content: [
      "🤖 Anthropic Claude AI — आपकी chat queries process करता है",
      "🌐 Swiss Ephemeris — ग्रह गणना के लिए (कोई व्यक्तिगत डेटा साझा नहीं)",
      "📱 Firebase Phone Authentication (Google) — OTP सत्यापन के लिए। Phone number is used only for login and governed by Google's Privacy Policy.",
      "AI को भेजी गई जानकारी Anthropic की Privacy Policy के अनुसार संसाधित होती है",
    ],
  },
  {
    title: "4. डेटा सुरक्षा",
    content: [
      "🔐 JWT token आधारित प्रमाणीकरण",
      "🛡️ सभी संचार HTTPS एन्क्रिप्टेड",
      "🗄️ डेटा सुरक्षित PostgreSQL database में संग्रहित",
      "🔒 पासवर्ड रहित — केवल OTP आधारित लॉगिन",
    ],
  },
  {
    title: "5. आपके अधिकार",
    content: [
      "👁️ अपना डेटा देखें — profile section में",
      "✏️ अपना प्रोफाइल अपडेट करें",
      "🗑️ अकाउंट डिलीट करने के लिए sankatharan.jyotishi@gmail.com पर संपर्क करें",
      "📤 अपना डेटा export करने का अनुरोध कर सकते हैं",
      "भारतीय IT अधिनियम और DPDP अधिनियम 2023 के तहत आपके अधिकार सुरक्षित हैं",
    ],
  },
  {
    title: "6. डेटा प्रतिधारण",
    content: [
      "अकाउंट सक्रिय रहने तक डेटा संग्रहित रहता है",
      "अकाउंट डिलीट होने पर 30 दिनों में सभी डेटा हटाया जाता है",
      "Chat history को कभी भी profile से delete किया जा सकता है",
    ],
  },
  {
    title: "7. नाबालिगों की गोपनीयता",
    content: [
      "संकटहरण 18 वर्ष से कम आयु के व्यक्तियों के लिए नहीं है",
      "यदि हम किसी नाबालिग का डेटा एकत्र करते हैं तो उसे तुरंत हटाया जाएगा",
    ],
  },
  {
    title: "8. नीति में बदलाव",
    content: [
      "इस नीति में बदलाव होने पर आपको app में सूचित किया जाएगा",
      "बदलाव के बाद सेवा का उपयोग जारी रखना नई नीति की स्वीकृति मानी जाएगी",
    ],
  },
];

export default function Privacy() {
  const [, navigate] = useLocation();
  const { tx } = useLang();

  const card: React.CSSProperties = {
    background: "#fff", borderRadius: 16, padding: "16px 18px",
    border: "1px solid rgba(185,28,28,0.08)",
    boxShadow: "0 2px 12px rgba(180,60,0,0.07)", marginBottom: 12,
  };

  return (
    <div style={{ background: "#fff7ed", minHeight: "100vh", paddingBottom: 32 }}>
      <div style={{ maxWidth: 500, margin: "0 auto" }}>

        <header style={{ position: "sticky", top: 0, zIndex: 50, background: "#fff", borderBottom: "1px solid rgba(185,28,28,0.1)", boxShadow: "0 2px 8px rgba(180,60,0,0.06)" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12, padding: "12px 16px" }}>
            <button onClick={() => navigate(-1 as never)} style={{ background: "none", border: "none", cursor: "pointer", color: "#7f1d1d", padding: 4 }}>
              <ArrowLeft size={20} />
            </button>
            <div>
              <div className="hindi-title" style={{ color: "#7f1d1d", fontWeight: 700, fontSize: 15 }}>{tx("गोपनीयता नीति", "Privacy Policy")}</div>
              <div style={{ fontSize: 9, color: "#ea580c", textTransform: "uppercase", letterSpacing: "0.05em" }}>Privacy Policy</div>
            </div>
          </div>
        </header>

        <div style={{ padding: 16 }}>

          {/* Hero */}
          <div style={{ background: "linear-gradient(135deg,#7f1d1d,#b91c1c,#ea580c)", borderRadius: 20, padding: "20px 18px", marginBottom: 16, position: "relative", overflow: "hidden" }}>
            <div style={{ position: "absolute", right: 12, top: 8, fontSize: 48, opacity: 0.1, fontFamily: "'Noto Serif Devanagari',serif" }}>🔒</div>
            <div style={{ fontSize: 36, marginBottom: 8 }}>🔐</div>
            <h1 className="hindi-title" style={{ color: "#fff", fontSize: 18, fontWeight: 900, marginBottom: 6 }}>आपकी गोपनीयता हमारी प्राथमिकता</h1>
            <p className="hindi-body" style={{ color: "rgba(255,255,255,0.85)", fontSize: 12, lineHeight: 1.7 }}>
              संकटहरण आपकी व्यक्तिगत जानकारी की सुरक्षा के प्रति प्रतिबद्ध है।
            </p>
            <div style={{ marginTop: 12, display: "flex", gap: 8, flexWrap: "wrap" }}>
              <span className="hindi-body" style={{ background: "rgba(255,255,255,0.15)", borderRadius: 99, padding: "4px 12px", color: "#fbbf24", fontSize: 10, fontWeight: 600, border: "1px solid rgba(255,255,255,0.2)" }}>
                📅 Last updated: June 2026
              </span>
              <span className="hindi-body" style={{ background: "rgba(255,255,255,0.15)", borderRadius: 99, padding: "4px 12px", color: "#fff", fontSize: 10, fontWeight: 600, border: "1px solid rgba(255,255,255,0.2)" }}>
                🇮🇳 भारतीय कानून अनुसार
              </span>
            </div>
          </div>

          {SECTIONS.map(({ title, content }) => (
            <div key={title} style={card}>
              <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 10 }}>
                <div style={{ width: 3, height: 18, background: "linear-gradient(#7f1d1d,#ea580c)", borderRadius: 2, flexShrink: 0 }} />
                <h2 className="hindi-title" style={{ color: "#7f1d1d", fontSize: 13, fontWeight: 700 }}>{title}</h2>
              </div>
              <ul style={{ listStyle: "none", padding: 0, margin: 0 }}>
                {content.map((item, i) => (
                  <li key={i} className="hindi-body" style={{ fontSize: 12, color: "#4b5563", lineHeight: 1.8, paddingBottom: i < content.length - 1 ? 4 : 0 }}>
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          ))}

          {/* Contact */}
          <div style={{ ...card, textAlign: "center", background: "linear-gradient(135deg,#fff7ed,#fef3c7)" }}>
            <div style={{ fontSize: 28, marginBottom: 8 }}>📧</div>
            <div className="hindi-title" style={{ color: "#7f1d1d", fontSize: 13, fontWeight: 700, marginBottom: 4 }}>प्रश्न या शिकायत?</div>
            <div className="hindi-body" style={{ fontSize: 12, color: "#6b7280", marginBottom: 12 }}>हमसे संपर्क करें</div>
            <a href="mailto:sankatharan.jyotishi@gmail.com" style={{ display: "inline-block", background: "linear-gradient(135deg,#7f1d1d,#ea580c)", color: "#fff", borderRadius: 12, padding: "10px 20px", fontSize: 13, fontWeight: 600, textDecoration: "none" }}>
              sankatharan.jyotishi@gmail.com
            </a>
            <div style={{ marginTop: 8, fontSize: 11, color: "#9ca3af" }}>
              🌐 <a href="https://www.sankatharan.in" style={{ color: "#ea580c" }}>www.sankatharan.in</a>
            </div>
          </div>

          <div className="hindi-body" style={{ textAlign: "center", fontSize: 11, color: "#9ca3af", marginTop: 8 }}>
            © 2026 Sankatharan. सर्वाधिकार सुरक्षित।
          </div>
        </div>
      </div>
    </div>
  );
}
