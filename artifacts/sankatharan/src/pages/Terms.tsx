import { useLocation } from "wouter";
import { ArrowLeft } from "lucide-react";

const SECTIONS = [
  {
    title: "1. सेवा का विवरण",
    content: [
      "संकटहरण एक AI-आधारित वैदिक ज्योतिष और आध्यात्मिक मार्गदर्शन प्लेटफॉर्म है",
      "हम प्रदान करते हैं: AI आचार्य chat, कुंडली, राशिफल, पंचांग, उपाय और पूजा मार्गदर्शन",
      "यह सेवा शैक्षणिक और आध्यात्मिक उद्देश्यों के लिए है",
    ],
  },
  {
    title: "2. पात्रता",
    content: [
      "इस सेवा का उपयोग करने के लिए आपकी आयु 18 वर्ष या उससे अधिक होनी चाहिए",
      "आपको एक वैध भारतीय मोबाइल नंबर आवश्यक है",
      "प्रति व्यक्ति केवल एक account की अनुमति है",
    ],
  },
  {
    title: "3. AI सेवा की सीमाएं — महत्वपूर्ण",
    content: [
      "⚠️ AI आचार्य की सलाह पेशेवर चिकित्सा, कानूनी या वित्तीय सलाह का विकल्प नहीं है",
      "⚠️ ज्योतिष भविष्यवाणियां मार्गदर्शन के लिए हैं, गारंटी नहीं",
      "⚠️ AI की जानकारी अधूरी या गलत हो सकती है — विवेक से उपयोग करें",
      "⚠️ गंभीर स्वास्थ्य, कानूनी या वित्तीय मामलों में योग्य पेशेवर से परामर्श लें",
    ],
  },
  {
    title: "4. निषिद्ध उपयोग",
    content: [
      "❌ दूसरों को धमकाना, परेशान करना या नुकसान पहुंचाना",
      "❌ झूठी जानकारी देकर account बनाना",
      "❌ सेवा का दुरुपयोग या automated bot से उपयोग",
      "❌ copyright या intellectual property का उल्लंघन",
      "❌ अवैध, अश्लील या हानिकारक content पोस्ट करना",
    ],
  },
  {
    title: "5. भुगतान और धनवापसी",
    content: [
      "पहली chat, कुंडली, राशिफल और पंचांग निःशुल्क हैं",
      "Premium सुविधाओं के लिए शुल्क पहले से बताया जाएगा",
      "digital service की प्रकृति के कारण सामान्यतः धनवापसी नहीं होती",
      "समस्या होने पर 48 घंटे के भीतर help@sankatharan.in पर संपर्क करें",
    ],
  },
  {
    title: "6. बौद्धिक संपदा",
    content: [
      "संकटहरण का नाम, logo, AI system और content हमारी संपत्ति है",
      "उपयोगकर्ता की chat history उनकी अपनी है",
      "प्लेटफॉर्म के किसी भी भाग को बिना अनुमति copy/reproduce नहीं किया जा सकता",
    ],
  },
  {
    title: "7. देयता सीमा",
    content: [
      "संकटहरण ज्योतिष सलाह पर आधारित निर्णयों के परिणामों के लिए उत्तरदायी नहीं है",
      "तकनीकी व्यवधान, डेटा हानि, या अप्रत्याशित घटनाओं के लिए दायित्व सीमित है",
      "किसी भी परिस्थिति में हमारी देयता भुगतान की गई राशि से अधिक नहीं होगी",
    ],
  },
  {
    title: "8. शासी कानून",
    content: [
      "ये नियम भारतीय कानून के अनुसार शासित हैं",
      "विवादों के लिए नई दिल्ली के न्यायालयों का क्षेत्राधिकार होगा",
      "सेवा का उपयोग करके आप इन नियमों से सहमत होते हैं",
    ],
  },
  {
    title: "9. नियमों में बदलाव",
    content: [
      "हम किसी भी समय इन नियमों को संशोधित कर सकते हैं",
      "महत्वपूर्ण बदलावों की सूचना app में दी जाएगी",
      "बदलाव के बाद उपयोग जारी रखना नए नियमों की स्वीकृति है",
    ],
  },
];

export default function Terms() {
  const [, navigate] = useLocation();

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
              <div className="hindi-title" style={{ color: "#7f1d1d", fontWeight: 700, fontSize: 15 }}>उपयोग की शर्तें</div>
              <div style={{ fontSize: 9, color: "#ea580c", textTransform: "uppercase", letterSpacing: "0.05em" }}>Terms of Use</div>
            </div>
          </div>
        </header>

        <div style={{ padding: 16 }}>

          {/* Hero */}
          <div style={{ background: "linear-gradient(135deg,#7f1d1d,#b91c1c,#ea580c)", borderRadius: 20, padding: "20px 18px", marginBottom: 16 }}>
            <div style={{ fontSize: 36, marginBottom: 8 }}>📜</div>
            <h1 className="hindi-title" style={{ color: "#fff", fontSize: 18, fontWeight: 900, marginBottom: 6 }}>सेवा उपयोग की शर्तें</h1>
            <p className="hindi-body" style={{ color: "rgba(255,255,255,0.85)", fontSize: 12, lineHeight: 1.7 }}>
              संकटहरण का उपयोग करके आप इन शर्तों से सहमत होते हैं।
              कृपया ध्यान से पढ़ें।
            </p>
            <div style={{ marginTop: 12, display: "flex", gap: 8, flexWrap: "wrap" }}>
              <span className="hindi-body" style={{ background: "rgba(255,255,255,0.15)", borderRadius: 99, padding: "4px 12px", color: "#fbbf24", fontSize: 10, fontWeight: 600, border: "1px solid rgba(255,255,255,0.2)" }}>
                📅 अंतिम अपडेट: जनवरी 2024
              </span>
            </div>
          </div>

          {/* Important disclaimer box */}
          <div style={{ background: "#fef2f2", borderRadius: 14, padding: "14px 16px", marginBottom: 14, border: "1.5px solid #fca5a5" }}>
            <div className="hindi-title" style={{ color: "#991b1b", fontSize: 13, fontWeight: 700, marginBottom: 6 }}>⚠️ महत्वपूर्ण अस्वीकरण</div>
            <div className="hindi-body" style={{ fontSize: 12, color: "#7f1d1d", lineHeight: 1.7 }}>
              संकटहरण AI-आधारित ज्योतिष मार्गदर्शन प्रदान करता है।
              यह चिकित्सा, कानूनी या वित्तीय सलाह का विकल्प नहीं है।
              महत्वपूर्ण निर्णयों के लिए योग्य पेशेवरों से परामर्श लें।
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
          <div style={{ ...card, textAlign: "center" }}>
            <div style={{ fontSize: 28, marginBottom: 8 }}>📬</div>
            <div className="hindi-title" style={{ color: "#7f1d1d", fontSize: 13, fontWeight: 700, marginBottom: 4 }}>शर्तों के बारे में प्रश्न?</div>
            <a href="mailto:legal@sankatharan.in" style={{ display: "inline-block", background: "linear-gradient(135deg,#7f1d1d,#ea580c)", color: "#fff", borderRadius: 12, padding: "10px 20px", fontSize: 13, fontWeight: 600, textDecoration: "none", marginTop: 8 }}>
              legal@sankatharan.in
            </a>
          </div>

          <div className="hindi-body" style={{ textAlign: "center", fontSize: 11, color: "#9ca3af", marginTop: 8 }}>
            © 2024 Sankatharan. सर्वाधिकार सुरक्षित।
          </div>
        </div>
      </div>
    </div>
  );
}
