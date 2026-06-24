import { useLocation } from "wouter";
import { ArrowLeft } from "lucide-react";
import { useMeta } from "@/hooks/useMeta";
import { useSchema } from "@/hooks/useSchema";
import RelatedLinks from "@/components/RelatedLinks";
import { useLang } from "../hooks/useLang";

const NAV = [
  { label: "होम",    icon: "🏠", href: "/" },
  { label: "AI",     icon: "🤖", href: "/ai-acharya" },
  { label: "कुंडली", icon: "♈", href: "/free-kundli" },
  { label: "पंचांग", icon: "📅", href: "/panchang" },
  { label: "उपाय",   icon: "🧿", href: "/upay" },
  { label: "प्रोफाइल",icon: "👤", href: "/profile" },
];

const DATES_2026 = [
  { date: "24 जनवरी 2026",  day: "शनिवार",  moonrise: "रात 9:18",  special: "" },
  { date: "22 फरवरी 2026",  day: "रविवार",   moonrise: "रात 9:45",  special: "" },
  { date: "24 मार्च 2026",  day: "मंगलवार",  moonrise: "रात 9:52",  special: "" },
  { date: "22 अप्रैल 2026", day: "बुधवार",   moonrise: "रात 9:48",  special: "" },
  { date: "22 मई 2026",     day: "शुक्रवार", moonrise: "रात 9:30",  special: "" },
  { date: "20 जून 2026",    day: "शनिवार",   moonrise: "रात 9:15",  special: "" },
  { date: "20 जुलाई 2026",  day: "सोमवार",   moonrise: "रात 9:10",  special: "अधिकमास" },
  { date: "18 अगस्त 2026",  day: "मंगलवार",  moonrise: "रात 9:22",  special: "" },
  { date: "17 सितंबर 2026", day: "गुरुवार",  moonrise: "रात 9:40",  special: "" },
  { date: "16 अक्टूबर 2026",day: "शुक्रवार", moonrise: "रात 9:55",  special: "" },
  { date: "15 नवंबर 2026",  day: "रविवार",   moonrise: "रात 10:05", special: "" },
  { date: "14 दिसंबर 2026", day: "सोमवार",   moonrise: "रात 9:48",  special: "" },
];

const VIDHI = [
  { icon: "🌊", text: "प्रातःकाल स्नान करें। स्वच्छ वस्त्र पहनें।" },
  { icon: "🐘", text: "गणेश जी की प्रतिमा/चित्र स्थापित करें। दूर्वा, लाल फूल और मोदक अर्पित करें।" },
  { icon: "📿", text: "संकष्टी गणेश चतुर्थी कथा पढ़ें या सुनें।" },
  { icon: "🌙", text: "चंद्रोदय के बाद चंद्र देव को अर्घ्य दें और व्रत खोलें।" },
  { icon: "🙏", text: "गणेश मंत्र 'ॐ गं गणपतये नमः' का 108 बार जप करें।" },
  { icon: "🍬", text: "मोदक और फल का प्रसाद बांटें।" },
];

const FAQS = [
  { q: "संकष्टी चतुर्थी 2026 में कितनी बार आती है?", a: "2026 में 12 संकष्टी चतुर्थियाँ हैं — प्रत्येक माह की कृष्ण पक्ष चतुर्थी को। अधिकमास होने पर एक अतिरिक्त भी हो सकती है।" },
  { q: "संकष्टी चतुर्थी व्रत में क्या खाएं?", a: "व्रत में फल, दूध, साबूदाना, सिंघाड़ा और मेवे खा सकते हैं। चावल, दाल और अनाज वर्जित है। चंद्रोदय के बाद पारण करें।" },
  { q: "संकट हरण चतुर्थी कब होती है?", a: "संकट हरण गणेश चतुर्थी माघ माह की कृष्ण पक्ष चतुर्थी को होती है — 2026 में यह 31 जनवरी के आसपास है। इस दिन विशेष पूजा से सभी कष्ट दूर होते हैं।" },
  { q: "संकष्टी चतुर्थी का व्रत कब खोलें?", a: "संकष्टी चतुर्थी का व्रत चंद्रमा उगने के बाद और उन्हें अर्घ्य देने के बाद खोला जाता है। चंद्र दर्शन के बिना व्रत पूर्ण नहीं माना जाता।" },
];

export default function SankashtiChaturthi2026() {
  const [, navigate] = useLocation();
  const { tx } = useLang();

  useMeta(
    "Sankashti Chaturthi 2026 — संकष्टी 2026 Dates | 100% Free | Sankatharan",
    "Sankashti Chaturthi 2026 dates — सभी तिथियाँ, चंद्रोदय समय और व्रत विधि। गणेश जी का विशेष व्रत। 100% मुफ्त। WhatsApp पर शेयर करें।",
    "/sankashti-chaturthi-2026"
  );

  useSchema([
    {
      "@context": "https://schema.org",
      "@type": "WebPage",
      "url": "https://www.sankatharan.in/sankashti-chaturthi-2026",
      "name": "Sankashti Chaturthi 2026 Dates | Sankatharan",
      "description": "2026 की सभी संकष्टी चतुर्थी तिथियाँ और व्रत विधि।",
      "inLanguage": "hi"
    },
    {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      "mainEntity": FAQS.map(f => ({
        "@type": "Question", "name": f.q,
        "acceptedAnswer": { "@type": "Answer", "text": f.a }
      }))
    }
  ]);

  return (
    <div style={{ background: "#fff7ed", minHeight: "100dvh", display: "flex", justifyContent: "center" }}>
      <div style={{ width: "100%", maxWidth: 500, position: "relative", paddingBottom: 80 }}>

        <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "14px 16px 10px",
          background: "#fff", borderBottom: "1px solid rgba(249,115,22,0.1)", position: "sticky", top: 0, zIndex: 50 }}>
          <button onClick={() => navigate(-1 as never)}
            style={{ background: "none", border: "none", cursor: "pointer", color: "#c2410c", padding: 4, display: "flex" }}>
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <p className="hindi-title" style={{ fontSize: 15, fontWeight: 800, color: "#c2410c", margin: 0, lineHeight: 1.2 }}>{tx("संकष्टी चतुर्थी 2026", "Sankashti Chaturthi 2026")}</p>
            <p className="hindi-body" style={{ fontSize: 10, color: "#9ca3af", margin: 0, letterSpacing: "0.08em", textTransform: "uppercase" }}>SANKASHTI CHATURTHI 2026 • DATES</p>
          </div>
        </div>

        <div style={{ margin: "16px 16px 0", borderRadius: 20,
          background: "linear-gradient(135deg,#c2410c 0%,#9a3412 100%)", padding: "24px 20px 20px", position: "relative" }}>
          <div style={{ position: "absolute", top: 8, right: 14, fontSize: 72, opacity: 0.15 }}>🐘</div>
          <p style={{ fontSize: 10, letterSpacing: "0.12em", color: "rgba(255,255,255,0.7)",
            fontFamily: "'Calibri','Carlito',sans-serif", fontWeight: 600, textTransform: "uppercase", margin: "0 0 8px" }}>GANESH CHATURTHI • MONTHLY VRAT</p>
          <h1 className="hindi-title" style={{ color: "#fff", fontSize: 22, fontWeight: 900, lineHeight: 1.25, margin: "0 0 10px" }}>
            संकष्टी चतुर्थी 2026<br />सम्पूर्ण तिथि सूची
          </h1>
          <p className="hindi-body" style={{ color: "rgba(255,255,255,0.85)", fontSize: 13, lineHeight: 1.6, margin: "0 0 14px" }}>
            प्रत्येक माह की <strong>कृष्ण पक्ष चतुर्थी</strong> को संकष्टी चतुर्थी का व्रत रखा जाता है।
            चंद्रोदय के बाद व्रत खोला जाता है।
          </p>
        </div>

        {/* Date list */}
        <div style={{ margin: "16px 16px 0", background: "#fff", borderRadius: 16, padding: "16px",
          border: "1px solid rgba(249,115,22,0.15)" }}>
          <h2 className="hindi-title" style={{ fontSize: 14, fontWeight: 800, color: "#c2410c", margin: "0 0 12px" }}>📅 2026 संकष्टी चतुर्थी तिथियाँ</h2>
          {DATES_2026.map((d, i) => (
            <div key={i} style={{ display: "flex", alignItems: "center", gap: 10, padding: "10px 12px",
              marginBottom: 6, background: i % 2 === 0 ? "#fff7ed" : "#fff",
              borderRadius: 10, border: "1px solid rgba(249,115,22,0.1)" }}>
              <div style={{ textAlign: "center", minWidth: 56 }}>
                <p style={{ fontSize: 13, color: "#c2410c", fontFamily: "'Calibri','Carlito',sans-serif", fontWeight: 800, margin: 0 }}>
                  {d.date.split(" ")[0]}
                </p>
                <p style={{ fontSize: 10, color: "#9ca3af", fontFamily: "'Calibri','Carlito',sans-serif", margin: 0 }}>
                  {d.date.split(" ")[1]} {d.date.split(" ")[2]}
                </p>
              </div>
              <div style={{ flex: 1 }}>
                <p className="hindi-body" style={{ fontSize: 12, fontWeight: 700, color: "#1f2937", margin: "0 0 2px" }}>
                  {d.day} {d.special ? `• ${d.special}` : ""}
                </p>
                <p style={{ fontSize: 11, color: "#6b7280", fontFamily: "'Calibri','Carlito',sans-serif", margin: 0 }}>
                  🌙 चंद्रोदय: {d.moonrise}
                </p>
              </div>
            </div>
          ))}
          <p className="hindi-body" style={{ fontSize: 10, color: "#9ca3af", margin: "8px 0 0",
            textAlign: "center", fontStyle: "italic" }}>* समय आपके स्थान के अनुसार भिन्न हो सकता है</p>
        </div>

        {/* Vidhi */}
        <div style={{ margin: "16px 16px 0", background: "linear-gradient(135deg,#fff7ed,#fef3c7)",
          borderRadius: 16, padding: "16px", border: "1px solid rgba(249,115,22,0.2)" }}>
          <h2 className="hindi-title" style={{ fontSize: 14, fontWeight: 800, color: "#c2410c", margin: "0 0 12px" }}>📋 संकष्टी चतुर्थी व्रत विधि</h2>
          {VIDHI.map((v, i) => (
            <div key={i} style={{ display: "flex", gap: 10, marginBottom: 8, alignItems: "flex-start" }}>
              <div style={{ width: 30, height: 30, borderRadius: 8, background: "#c2410c", display: "flex",
                alignItems: "center", justifyContent: "center", fontSize: 14, flexShrink: 0 }}>{v.icon}</div>
              <p className="hindi-body" style={{ fontSize: 12, color: "#374151", margin: "4px 0 0", lineHeight: 1.5 }}>{v.text}</p>
            </div>
          ))}
        </div>

        {/* FAQ */}
        <div style={{ margin: "16px 16px 0", background: "#fff", borderRadius: 16, padding: "16px",
          border: "1px solid rgba(249,115,22,0.15)" }}>
          <h2 className="hindi-title" style={{ fontSize: 14, fontWeight: 800, color: "#c2410c", margin: "0 0 12px" }}>❓ अक्सर पूछे जाने वाले सवाल</h2>
          {FAQS.map((f, i) => (
            <div key={i} style={{ marginBottom: 10, padding: "10px 12px", background: "#fff7ed",
              borderRadius: 12, border: "1px solid rgba(249,115,22,0.12)" }}>
              <p className="hindi-body" style={{ fontSize: 12, fontWeight: 700, color: "#1f2937", margin: "0 0 6px" }}>{f.q}</p>
              <p className="hindi-body" style={{ fontSize: 12, color: "#4b5563", margin: 0, lineHeight: 1.6 }}>{f.a}</p>
            </div>
          ))}
        </div>

        <div style={{ margin: "16px 16px 0", background: "linear-gradient(135deg,#c2410c,#9a3412)",
          borderRadius: 16, padding: "16px 20px", textAlign: "center" }}>
          <p className="hindi-title" style={{ color: "#fff", fontSize: 15, fontWeight: 900, margin: "0 0 6px" }}>
            🐘 गणेश पूजा विधि जानें
          </p>
          <button onClick={() => navigate("/ganesh-puja-vidhi" as never)}
            style={{ background: "#fbbf24", color: "#9a3412", border: "none", borderRadius: 20,
              padding: "10px 24px", fontFamily: "inherit", fontWeight: 800, fontSize: 13, cursor: "pointer" }}>
            गणेश पूजा विधि देखें →
          </button>
        </div>

        <div style={{ margin: "16px 16px 0" }}>
          <button
            onClick={() => window.open(`https://wa.me/?text=${encodeURIComponent("🐘 संकष्टी चतुर्थी 2026 — सभी तिथियाँ और व्रत विधि:\nhttps://www.sankatharan.in/sankashti-chaturthi-2026\n\n100% मुफ्त | संकटहरण")}`, "_blank")}
            style={{ width: "100%", background: "#25d366", color: "#fff", border: "none",
              borderRadius: 14, padding: "13px", cursor: "pointer", fontFamily: "inherit",
              fontSize: 13, fontWeight: 700, display: "flex", alignItems: "center",
              justifyContent: "center", gap: 8, boxShadow: "0 2px 12px rgba(37,211,102,0.3)" }}
          >
            <svg viewBox="0 0 24 24" width="18" height="18" fill="white"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/></svg>
            <span className="hindi-body">WhatsApp पर शेयर करें</span>
          </button>
        </div>

        <RelatedLinks exclude={["/sankashti-chaturthi-2026"]} limit={6} />

        <nav style={{ position: "fixed", bottom: 0, left: 0, right: 0, background: "#fff",
          borderTop: "1px solid rgba(249,115,22,0.1)", zIndex: 100, maxWidth: 500, margin: "0 auto",
          boxShadow: "0 -4px 20px rgba(249,115,22,0.1)" }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-around", padding: "6px 4px" }}>
            {NAV.map(({ label, icon, href }) => (
              <button key={href} onClick={() => navigate(href as never)}
                style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 2,
                  padding: "6px 10px", borderRadius: 12, border: "none", cursor: "pointer", background: "transparent" }}>
                <span style={{ fontSize: 18 }}>{icon}</span>
                <span className="hindi-body" style={{ fontSize: 10, color: "#9ca3af" }}>{label}</span>
              </button>
            ))}
          </div>
        </nav>
      </div>
    </div>
  );
}
