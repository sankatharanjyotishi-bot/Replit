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
  { date: "12 जनवरी",  day: "सोमवार",  type: "सोम प्रदोष",  paksha: "शुक्ल", special: "⭐ सोम प्रदोष विशेष" },
  { date: "27 जनवरी",  day: "मंगलवार", type: "भौम प्रदोष",  paksha: "कृष्ण", special: "⭐ भौम प्रदोष" },
  { date: "11 फरवरी",  day: "बुधवार",  type: "सौम्य प्रदोष",paksha: "शुक्ल", special: "" },
  { date: "25 फरवरी",  day: "बुधवार",  type: "सौम्य प्रदोष",paksha: "कृष्ण", special: "" },
  { date: "12 मार्च",  day: "गुरुवार", type: "गुरु प्रदोष", paksha: "शुक्ल", special: "" },
  { date: "27 मार्च",  day: "शुक्रवार",type: "शुक्र प्रदोष",paksha: "कृष्ण", special: "" },
  { date: "11 अप्रैल", day: "शनिवार",  type: "शनि प्रदोष",  paksha: "शुक्ल", special: "⭐ शनि प्रदोष" },
  { date: "25 अप्रैल", day: "शनिवार",  type: "शनि प्रदोष",  paksha: "कृष्ण", special: "⭐ शनि प्रदोष" },
  { date: "10 मई",     day: "रविवार",  type: "भानु प्रदोष", paksha: "शुक्ल", special: "" },
  { date: "25 मई",     day: "सोमवार",  type: "सोम प्रदोष",  paksha: "कृष्ण", special: "⭐ सोम प्रदोष" },
  { date: "9 जून",     day: "मंगलवार", type: "भौम प्रदोष",  paksha: "शुक्ल", special: "⭐ भौम प्रदोष" },
  { date: "23 जून",    day: "मंगलवार", type: "भौम प्रदोष",  paksha: "कृष्ण", special: "⭐ भौम प्रदोष" },
  { date: "8 जुलाई",   day: "बुधवार",  type: "सौम्य प्रदोष",paksha: "शुक्ल", special: "" },
  { date: "23 जुलाई",  day: "गुरुवार", type: "गुरु प्रदोष", paksha: "कृष्ण", special: "" },
  { date: "7 अगस्त",   day: "शुक्रवार",type: "शुक्र प्रदोष",paksha: "शुक्ल", special: "" },
  { date: "22 अगस्त",  day: "शनिवार",  type: "शनि प्रदोष",  paksha: "कृष्ण", special: "⭐ शनि प्रदोष" },
  { date: "5 सितंबर",  day: "शनिवार",  type: "शनि प्रदोष",  paksha: "शुक्ल", special: "⭐ शनि प्रदोष" },
  { date: "20 सितंबर", day: "रविवार",  type: "भानु प्रदोष", paksha: "कृष्ण", special: "" },
  { date: "5 अक्टूबर", day: "सोमवार",  type: "सोम प्रदोष",  paksha: "शुक्ल", special: "⭐ सोम प्रदोष" },
  { date: "19 अक्टूबर",day: "सोमवार",  type: "सोम प्रदोष",  paksha: "कृष्ण", special: "⭐ सोम प्रदोष" },
  { date: "3 नवंबर",   day: "मंगलवार", type: "भौम प्रदोष",  paksha: "शुक्ल", special: "⭐ भौम प्रदोष" },
  { date: "18 नवंबर",  day: "बुधवार",  type: "सौम्य प्रदोष",paksha: "कृष्ण", special: "" },
  { date: "3 दिसंबर",  day: "गुरुवार", type: "गुरु प्रदोष", paksha: "शुक्ल", special: "" },
  { date: "17 दिसंबर", day: "गुरुवार", type: "गुरु प्रदोष", paksha: "कृष्ण", special: "" },
];

const TYPES = [
  { type: "सोम प्रदोष",  day: "सोमवार",   benefit: "सभी मनोकामनाएं पूर्ण होती हैं। मोक्ष प्राप्ति का विशेष योग।" },
  { type: "भौम प्रदोष",  day: "मंगलवार",  benefit: "ऋण से मुक्ति, रोग निवारण, शत्रु पर विजय।" },
  { type: "शनि प्रदोष",  day: "शनिवार",   benefit: "साढ़ेसाती, शनि दोष निवारण। संतान सुख।" },
  { type: "सौम्य प्रदोष",day: "बुधवार",   benefit: "बुद्धि, व्यापार सफलता, ऋण मुक्ति।" },
  { type: "गुरु प्रदोष", day: "गुरुवार",  benefit: "धन-संपत्ति, शिक्षा, संतान सुख।" },
];

const FAQS = [
  { q: "प्रदोष काल क्या होता है?", a: "त्रयोदशी तिथि के दिन सूर्यास्त के बाद और रात्रि के प्रारंभ से पहले की अवधि (लगभग 1.5-2 घंटे) को प्रदोष काल कहते हैं। इसी समय शिव पूजा करने से प्रदोष व्रत सम्पूर्ण होता है।" },
  { q: "2026 में सबसे महत्वपूर्ण प्रदोष कौन-सा है?", a: "सोम प्रदोष और भौम प्रदोष विशेष महत्वपूर्ण हैं। शनि प्रदोष पर शनि दोष निवारण होता है। 2026 में जनवरी का सोम प्रदोष (12 जन) और मार्च का भौम प्रदोष (27 मार्च नहीं, अप्रैल) विशेष हैं।" },
  { q: "प्रदोष व्रत में क्या नहीं खाना चाहिए?", a: "प्रदोष व्रत में अनाज, दाल, मांस, मछली, अंडा, शराब वर्जित है। फल, दूध, दही, साबूदाना और सिंघाड़े का आटा खा सकते हैं।" },
  { q: "प्रदोष व्रत का पारण कब करें?", a: "प्रदोष काल (सूर्यास्त के लगभग 1.5 घंटे) के बाद पूजा पूर्ण होने पर पारण करें। प्रसाद ग्रहण करें और दूसरों को भी दें।" },
];

export default function PradoshVrat2026() {
  const [, navigate] = useLocation();
  const { tx } = useLang();

  useMeta(
    "Pradosh Vrat 2026 — प्रदोष व्रत 2026 Dates | 100% Free | Sankatharan",
    "Pradosh Vrat 2026 dates — 2026 के 24 प्रदोष व्रत की तिथियाँ। सोम, भौम, शनि प्रदोष का महत्व और विधि। 100% मुफ्त। WhatsApp पर शेयर करें।",
    "/pradosh-vrat-2026"
  );

  useSchema([
    {
      "@context": "https://schema.org",
      "@type": "WebPage",
      "url": "https://www.sankatharan.in/pradosh-vrat-2026",
      "name": "Pradosh Vrat 2026 Dates | Sankatharan",
      "description": "2026 के सभी 24 प्रदोष व्रत तिथियाँ और व्रत विधि।",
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
    <div style={{ background: "#faf5ff", minHeight: "100dvh", display: "flex", justifyContent: "center" }}>
      <div style={{ width: "100%", maxWidth: 500, position: "relative", paddingBottom: 80 }}>

        <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "14px 16px 10px",
          background: "#fff", borderBottom: "1px solid rgba(109,40,217,0.1)", position: "sticky", top: 0, zIndex: 50 }}>
          <button onClick={() => navigate(-1 as never)}
            style={{ background: "none", border: "none", cursor: "pointer", color: "#6d28d9", padding: 4, display: "flex" }}>
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <p className="hindi-title" style={{ fontSize: 15, fontWeight: 800, color: "#6d28d9", margin: 0, lineHeight: 1.2 }}>{tx("प्रदोष व्रत 2026", "Pradosh Vrat 2026")}</p>
            <p className="hindi-body" style={{ fontSize: 10, color: "#9ca3af", margin: 0, letterSpacing: "0.08em", textTransform: "uppercase" }}>PRADOSH VRAT 2026 • ALL DATES</p>
          </div>
        </div>

        <div style={{ margin: "16px 16px 0", borderRadius: 20,
          background: "linear-gradient(135deg,#7c3aed 0%,#4c1d95 100%)", padding: "24px 20px 20px", position: "relative" }}>
          <div style={{ position: "absolute", top: 8, right: 14, fontSize: 72, opacity: 0.15 }}>🔱</div>
          <p style={{ fontSize: 10, letterSpacing: "0.12em", color: "rgba(255,255,255,0.7)",
            fontFamily: "'Calibri','Carlito',sans-serif", fontWeight: 600, textTransform: "uppercase", margin: "0 0 8px" }}>SHIVA VRAT • TRAYODASHI</p>
          <h1 className="hindi-title" style={{ color: "#fff", fontSize: 22, fontWeight: 900, lineHeight: 1.25, margin: "0 0 10px" }}>
            प्रदोष व्रत 2026<br />सम्पूर्ण तिथि सूची
          </h1>
          <p className="hindi-body" style={{ color: "rgba(255,255,255,0.85)", fontSize: 13, lineHeight: 1.6, margin: "0 0 14px" }}>
            प्रत्येक माह शुक्ल और कृष्ण पक्ष की <strong>त्रयोदशी</strong> को प्रदोष व्रत होता है।
            2026 में <strong>24 प्रदोष</strong> व्रत हैं।
          </p>
          <div style={{ display: "flex", gap: 8 }}>
            {[["कुल", "24 प्रदोष"], ["शिव", "आराध्य देव"], ["समय", "प्रदोष काल"], ["फल", "मनोकामना"]].map(([k, v]) => (
              <div key={k} style={{ background: "rgba(255,255,255,0.2)", borderRadius: 10, padding: "6px 8px", flex: 1, textAlign: "center" }}>
                <p className="hindi-body" style={{ color: "rgba(255,255,255,0.7)", fontSize: 9, margin: "0 0 2px" }}>{k}</p>
                <p className="hindi-title" style={{ color: "#fff", fontSize: 10, margin: 0, fontWeight: 700 }}>{v}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Types */}
        <div style={{ margin: "16px 16px 0", background: "#fff", borderRadius: 16, padding: "16px",
          border: "1px solid rgba(109,40,217,0.12)" }}>
          <h2 className="hindi-title" style={{ fontSize: 14, fontWeight: 800, color: "#6d28d9", margin: "0 0 10px" }}>🔱 प्रदोष के प्रकार और लाभ</h2>
          {TYPES.map(t => (
            <div key={t.type} style={{ display: "flex", gap: 10, marginBottom: 8, padding: "8px 10px",
              background: "#faf5ff", borderRadius: 10, border: "1px solid rgba(109,40,217,0.1)" }}>
              <div style={{ minWidth: 80 }}>
                <p className="hindi-title" style={{ fontSize: 12, fontWeight: 700, color: "#6d28d9", margin: "0 0 2px" }}>{t.type}</p>
                <p style={{ fontSize: 10, color: "#9ca3af", fontFamily: "'Calibri','Carlito',sans-serif", margin: 0 }}>{t.day}</p>
              </div>
              <p className="hindi-body" style={{ fontSize: 12, color: "#374151", margin: 0, lineHeight: 1.5 }}>{t.benefit}</p>
            </div>
          ))}
        </div>

        {/* Date list */}
        <div style={{ margin: "16px 16px 0", background: "#fff", borderRadius: 16, padding: "16px",
          border: "1px solid rgba(109,40,217,0.12)" }}>
          <h2 className="hindi-title" style={{ fontSize: 14, fontWeight: 800, color: "#6d28d9", margin: "0 0 12px" }}>📅 2026 प्रदोष व्रत तिथियाँ</h2>
          <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
            {DATES_2026.map((d, i) => (
              <div key={i} style={{ display: "flex", alignItems: "center", gap: 10, padding: "8px 10px",
                background: d.special ? "#faf5ff" : "#fff", borderRadius: 10,
                border: d.special ? "1px solid #7c3aed" : "1px solid rgba(109,40,217,0.1)" }}>
                <div style={{ minWidth: 72, textAlign: "center" }}>
                  <p style={{ fontSize: 12, color: "#6d28d9", fontFamily: "'Calibri','Carlito',sans-serif", fontWeight: 800, margin: 0 }}>{d.date}</p>
                  <p style={{ fontSize: 10, color: "#9ca3af", fontFamily: "'Calibri','Carlito',sans-serif", margin: 0 }}>{d.paksha} पक्ष</p>
                </div>
                <div style={{ flex: 1 }}>
                  <p className="hindi-body" style={{ fontSize: 12, fontWeight: 700, color: "#1f2937", margin: "0 0 1px" }}>
                    {d.day} — {d.type}
                  </p>
                  {d.special && <p style={{ fontSize: 10, color: "#7c3aed", fontFamily: "'Calibri','Carlito',sans-serif", margin: 0 }}>{d.special}</p>}
                </div>
              </div>
            ))}
          </div>
          <p className="hindi-body" style={{ fontSize: 10, color: "#9ca3af", margin: "8px 0 0", textAlign: "center", fontStyle: "italic" }}>
            * तिथियाँ अनुमानित हैं। पंचांग से सत्यापित करें।
          </p>
        </div>

        {/* FAQ */}
        <div style={{ margin: "16px 16px 0", background: "#fff", borderRadius: 16, padding: "16px",
          border: "1px solid rgba(109,40,217,0.12)" }}>
          <h2 className="hindi-title" style={{ fontSize: 14, fontWeight: 800, color: "#6d28d9", margin: "0 0 12px" }}>❓ अक्सर पूछे जाने वाले सवाल</h2>
          {FAQS.map((f, i) => (
            <div key={i} style={{ marginBottom: 10, padding: "10px 12px", background: "#faf5ff",
              borderRadius: 12, border: "1px solid rgba(109,40,217,0.1)" }}>
              <p className="hindi-body" style={{ fontSize: 12, fontWeight: 700, color: "#1f2937", margin: "0 0 6px" }}>{f.q}</p>
              <p className="hindi-body" style={{ fontSize: 12, color: "#4b5563", margin: 0, lineHeight: 1.6 }}>{f.a}</p>
            </div>
          ))}
        </div>

        <div style={{ margin: "16px 16px 0", background: "linear-gradient(135deg,#7c3aed,#4c1d95)",
          borderRadius: 16, padding: "16px 20px", textAlign: "center" }}>
          <p className="hindi-title" style={{ color: "#fff", fontSize: 15, fontWeight: 900, margin: "0 0 6px" }}>🔱 शिव पूजा विधि जानें</p>
          <button onClick={() => navigate("/shiv-puja-vidhi" as never)}
            style={{ background: "#fbbf24", color: "#4c1d95", border: "none", borderRadius: 20,
              padding: "10px 24px", fontFamily: "inherit", fontWeight: 800, fontSize: 13, cursor: "pointer" }}>
            शिव पूजा विधि देखें →
          </button>
        </div>

        <div style={{ margin: "16px 16px 0" }}>
          <button
            onClick={() => window.open(`https://wa.me/?text=${encodeURIComponent("🔱 प्रदोष व्रत 2026 — सभी तिथियाँ और शिव पूजा विधि:\nhttps://www.sankatharan.in/pradosh-vrat-2026\n\n100% मुफ्त | संकटहरण")}`, "_blank")}
            style={{ width: "100%", background: "#25d366", color: "#fff", border: "none",
              borderRadius: 14, padding: "13px", cursor: "pointer", fontFamily: "inherit",
              fontSize: 13, fontWeight: 700, display: "flex", alignItems: "center",
              justifyContent: "center", gap: 8, boxShadow: "0 2px 12px rgba(37,211,102,0.3)" }}
          >
            <svg viewBox="0 0 24 24" width="18" height="18" fill="white"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/></svg>
            <span className="hindi-body">WhatsApp पर शेयर करें</span>
          </button>
        </div>

        <RelatedLinks exclude={["/pradosh-vrat-2026"]} limit={6} />

        <nav style={{ position: "fixed", bottom: 0, left: 0, right: 0, background: "#fff",
          borderTop: "1px solid rgba(109,40,217,0.1)", zIndex: 100, maxWidth: 500, margin: "0 auto",
          boxShadow: "0 -4px 20px rgba(109,40,217,0.1)" }}>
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
