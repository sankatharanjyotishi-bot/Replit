import { useState } from "react";
import { useLocation } from "wouter";
import { useMeta } from "@/hooks/useMeta";
import { ArrowLeft } from "lucide-react";
import { useAuth } from "@/context/AuthContext";

// ─── Data ────────────────────────────────────────────────────────────────────
type Cat = "all" | "dhan" | "prem" | "career" | "health" | "shanti" | "graha";

const CATS: { id: Cat; label: string; emoji: string }[] = [
  { id: "all",    label: "सभी",      emoji: "🌿" },
  { id: "dhan",   label: "धन",       emoji: "💰" },
  { id: "prem",   label: "प्रेम",    emoji: "❤️" },
  { id: "career", label: "करियर",   emoji: "🏆" },
  { id: "health", label: "स्वास्थ्य", emoji: "🏥" },
  { id: "shanti", label: "शांति",   emoji: "🕊️" },
  { id: "graha",  label: "ग्रह दोष", emoji: "🪐" },
];

const UPAYS: {
  cat: Cat; emoji: string; title: string; day: string;
  devta: string; mantra: string; vidhi: string; result: string;
}[] = [
  { cat:"dhan",   emoji:"💛", title:"धन वृद्धि",           day:"शुक्रवार",  devta:"माँ लक्ष्मी",   mantra:"ॐ श्रीं महालक्ष्म्यै नमः",     vidhi:"शुक्रवार को सूर्योदय से पहले स्नान करें। माँ लक्ष्मी को लाल कमल चढ़ाएं। घी का दीपक जलाएं। यह मंत्र 108 बार जपें।",                       result:"धन, समृद्धि और व्यापार में लाभ"       },
  { cat:"prem",   emoji:"❤️", title:"प्रेम विवाह",          day:"शुक्रवार",  devta:"शुक्र देव",     mantra:"ॐ शुक्राय नमः",                 vidhi:"शुक्रवार को सफेद वस्त्र पहनें। खीर बनाएं और शुक्र देव को भोग लगाएं। यह मंत्र 21 बार जपें।",                                              result:"प्रेम में सफलता और वैवाहिक सुख"      },
  { cat:"career", emoji:"🏆", title:"करियर उन्नति",         day:"बुधवार",    devta:"भगवान गणेश",    mantra:"ॐ गं गणपतये नमः",               vidhi:"बुधवार को हरे वस्त्र पहनें। गणेश जी को दूर्वा और मोदक चढ़ाएं। यह मंत्र 108 बार जपें।",                                                 result:"करियर में उन्नति और नए अवसर"         },
  { cat:"health", emoji:"🏥", title:"स्वास्थ्य लाभ",        day:"रविवार",    devta:"सूर्य देव",     mantra:"ॐ सूर्याय नमः",                 vidhi:"रविवार को सूर्योदय के समय सूर्य को जल चढ़ाएं। लाल चंदन का तिलक लगाएं। 12 बार जप करें।",                                                 result:"स्वास्थ्य और ऊर्जा में वृद्धि"       },
  { cat:"shanti", emoji:"🕊️", title:"घर में शांति",         day:"सोमवार",    devta:"भगवान शिव",     mantra:"ॐ नमः शिवाय",                   vidhi:"सोमवार को शिवलिंग पर गंगाजल, दूध और बेलपत्र चढ़ाएं। घर में गंगाजल का छिड़काव करें।",                                                   result:"पारिवारिक सुख, शांति और समृद्धि"    },
  { cat:"graha",  emoji:"🔴", title:"मंगल दोष निवारण",      day:"मंगलवार",   devta:"हनुमान जी",     mantra:"ॐ हनुमते नमः",                  vidhi:"मंगलवार को हनुमान जी को सिंदूर, चमेली का तेल और लाल फूल चढ़ाएं। हनुमान चालीसा 3 बार पढ़ें।",                                             result:"मंगल दोष शांति और साहस में वृद्धि" },
  { cat:"dhan",   emoji:"💎", title:"शनि दोष उपाय",         day:"शनिवार",    devta:"शनिदेव",        mantra:"ॐ शं शनिचराय नमः",              vidhi:"शनिवार को काले तिल, उड़द और लोहे का दान करें। शनि मंदिर में सरसों का तेल चढ़ाएं।",                                                       result:"शनि की कृपा और कष्टों से मुक्ति"    },
  { cat:"career", emoji:"🎓", title:"विद्या प्राप्ति",       day:"गुरुवार",   devta:"माँ सरस्वती",   mantra:"ॐ ऐं सरस्वत्यै नमः",            vidhi:"गुरुवार को पीले वस्त्र पहनें। सरस्वती माँ को पीले फूल और मिठाई चढ़ाएं।",                                                                   result:"विद्या, बुद्धि और परीक्षा में सफलता"},
  { cat:"prem",   emoji:"💍", title:"विवाह में देरी उपाय",  day:"सोमवार",    devta:"माँ गौरी",      mantra:"ॐ गौर्यै नमः",                  vidhi:"प्रत्येक सोमवार को शिव-पार्वती की पूजा करें। 16 सोमवार व्रत रखें।",                                                                         result:"शीघ्र विवाह और सुखी दांपत्य जीवन" },
  { cat:"health", emoji:"🌿", title:"राहु दोष निवारण",      day:"शनिवार",    devta:"भैरव देव",      mantra:"ॐ रां राहवे नमः",               vidhi:"शनिवार को सात अनाज का दान करें। काला कपड़ा और उड़द दान करें।",                                                                               result:"राहु दोष शांति और मानसिक शांति"     },
  { cat:"shanti", emoji:"🙏", title:"पितृ दोष उपाय",        day:"अमावस्या",  devta:"पितृ देव",      mantra:"ॐ पितृभ्यो नमः",               vidhi:"अमावस्या को पितरों का श्राद्ध करें। ब्राह्मण को भोजन कराएं। गाय को रोटी खिलाएं।",                                                         result:"पितरों का आशीर्वाद और परिवार में सुख"},
  { cat:"graha",  emoji:"🪐", title:"काल सर्प दोष",         day:"नागपंचमी",  devta:"नाग देव",       mantra:"ॐ नागेश्वराय नमः",              vidhi:"नागपंचमी को नाग की पूजा करें। दूध और फूल चढ़ाएं। नाग मंदिर में जाएं।",                                                                     result:"काल सर्प दोष शांति और जीवन में बाधाओं का नाश"},
];

const TODAY_SPECIALS = [
  { day: "रविवार",   text: "आज रविवार है। सूर्योदय के समय सूर्य देव को जल चढ़ाएं। \"ॐ सूर्याय नमः\" का 12 बार जप करें। लाल चंदन का तिलक लगाएं। आज गुड़ और गेहूं का दान करें।" },
  { day: "सोमवार",   text: "आज सोमवार है। भगवान शिव का दिन। सुबह शिवलिंग पर दूध, गंगाजल और बेलपत्र चढ़ाएं। \"ॐ नमः शिवाय\" का 108 बार जप करें। सफेद वस्त्र पहनें।" },
  { day: "मंगलवार",  text: "आज मंगलवार है। हनुमान जी का दिन। हनुमान मंदिर जाएं। सिंदूर और चमेली का तेल चढ़ाएं। हनुमान चालीसा पढ़ें। लाल वस्त्र पहनना शुभ है।" },
  { day: "बुधवार",   text: "आज बुधवार है। भगवान गणेश का दिन। गणेश जी को दूर्वा और मोदक चढ़ाएं। हरे वस्त्र पहनें। \"ॐ गं गणपतये नमः\" का 108 बार जप करें।" },
  { day: "गुरुवार",  text: "आज गुरुवार है। बृहस्पति देव का दिन। पीले वस्त्र पहनें। केले का दान करें। साधु-संत को भोजन कराएं। \"ॐ गुरवे नमः\" का जप करें।" },
  { day: "शुक्रवार", text: "आज शुक्रवार है। माँ लक्ष्मी और शुक्र देव का दिन। लाल फूल और खीर चढ़ाएं। \"ॐ श्रीं महालक्ष्म्यै नमः\" का जप करें। सफेद मिठाई का दान करें।" },
  { day: "शनिवार",   text: "आज शनिवार है। शनिदेव का दिन। काले तिल और सरसों के तेल का दान करें। पीपल के पेड़ को जल दें। \"ॐ शं शनिचराय नमः\" का 108 बार जप करें।" },
];

// ─── Component ────────────────────────────────────────────────────────────────
export default function Upay() {
  useMeta(
    "ज्योतिष उपाय | Jyotish Upay in Hindi — धन, प्रेम, करियर — संकटहरण",
    "वैदिक ज्योतिष उपाय हिंदी में — धन प्राप्ति, प्रेम संबंध, करियर उन्नति और स्वास्थ्य के लिए ग्रह उपाय।"
  );
  const [, navigate] = useLocation();
  const { user } = useAuth();
  const [cat, setCat] = useState<Cat>("all");

  const dayIdx = new Date().getDay();
  const special = TODAY_SPECIALS[dayIdx];
  const filtered = cat === "all" ? UPAYS : UPAYS.filter(u => u.cat === cat);

  function shareUpay(u: typeof UPAYS[number]) {
    const text =
`${u.emoji} *${u.title} — संकटहरण उपाय*
━━━━━━━━━━━━━━━━━━
🙏 देवता: ${u.devta}
📅 दिन: ${u.day}

📿 *मंत्र:*
${u.mantra}

📋 *विधि:*
${u.vidhi}

✅ *फल:* ${u.result}
━━━━━━━━━━━━━━━━━━
🙏 *संकटहरण — www.sankatharan.in*`;
    window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, "_blank");
  }

  const NAV = [
    { id: "home",     label: "होम",      icon: "🏠", action: () => navigate("/") },
    { id: "chat",     label: "AI",        icon: "🤖", action: () => navigate("/?chat=1") },
    { id: "kundli",   label: "कुंडली",   icon: "⭐", action: () => navigate("/horoscope") },
    { id: "panchang", label: "पंचांग",   icon: "📅", action: () => navigate("/panchang") },
    { id: "upay",     label: "उपाय",     icon: "🌿", action: () => window.scrollTo({ top: 0, behavior: "smooth" }) },
    { id: "profile",  label: "प्रोफाइल", icon: "👤", action: () => navigate(user ? "/profile" : "/login") },
  ];

  return (
    <div className="min-h-screen" style={{ background: "#fff7ed", paddingBottom: 90 }}>
      <div className="w-full max-w-lg mx-auto">

        {/* Header */}
        <header style={{ position: "sticky", top: 0, zIndex: 100, background: "#fff",
          borderBottom: "1px solid rgba(185,28,28,0.1)", boxShadow: "0 2px 8px rgba(180,60,0,0.06)" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "12px 16px" }}>
            <button onClick={() => navigate("/")}
              style={{ background: "none", border: "none", cursor: "pointer", color: "#7f1d1d", padding: 0 }}>
              <ArrowLeft className="w-5 h-5" />
            </button>
            <div style={{ width: 34, height: 34, borderRadius: 10,
              background: "linear-gradient(135deg,#7f1d1d,#ea580c)",
              display: "flex", alignItems: "center", justifyContent: "center" }}>
              <span className="hindi-title" style={{ color: "#fff", fontSize: 14 }}>ॐ</span>
            </div>
            <div>
              <div className="hindi-title" style={{ color: "#7f1d1d", fontWeight: 700, fontSize: 15 }}>उपाय</div>
              <div style={{ fontSize: 9, color: "#ea580c", fontWeight: 500, textTransform: "uppercase" }}>Remedies & Mantras</div>
            </div>
          </div>
        </header>

        {/* Hero */}
        <div style={{ background: "linear-gradient(135deg,#7f1d1d,#b91c1c,#ea580c)",
          padding: "20px 20px 24px", position: "relative", overflow: "hidden" }}>
          <div style={{ position: "absolute", right: 16, top: "50%", transform: "translateY(-50%)",
            fontSize: 56, opacity: 0.15, color: "#fff" }}>🌿</div>
          <div style={{ position: "relative", zIndex: 1 }}>
            <h2 className="hindi-title" style={{ color: "#fff", fontSize: 20, fontWeight: 900, marginBottom: 4 }}>
              दैनिक उपाय
            </h2>
            <p className="hindi-body" style={{ color: "rgba(255,255,255,0.8)", fontSize: 13 }}>
              {special.day} के विशेष उपाय
            </p>
            <div style={{ display: "flex", gap: 8, marginTop: 12, flexWrap: "wrap" }}>
              <div style={{ background: "rgba(255,255,255,0.18)", borderRadius: 99,
                padding: "4px 12px", color: "#fff", fontSize: 11, fontWeight: 600 }}>🪔 वैदिक विधि</div>
              <div style={{ background: "rgba(255,255,255,0.18)", borderRadius: 99,
                padding: "4px 12px", color: "#fff", fontSize: 11, fontWeight: 600 }}>📱 WhatsApp शेयर</div>
            </div>
          </div>
        </div>

        {/* Category pills */}
        <div style={{ overflowX: "auto", scrollbarWidth: "none", padding: "12px 16px 4px" }}>
          <div style={{ display: "flex", gap: 8, width: "max-content" }}>
            {CATS.map(c => (
              <button key={c.id} onClick={() => setCat(c.id)}
                className="hindi-body"
                style={{ padding: "8px 16px", borderRadius: 99, fontSize: 12, fontWeight: 600,
                  cursor: "pointer", whiteSpace: "nowrap",
                  border: cat === c.id ? "none" : "1.5px solid rgba(185,28,28,0.2)",
                  color: cat === c.id ? "#fff" : "#7f1d1d",
                  background: cat === c.id ? "linear-gradient(135deg,#7f1d1d,#b91c1c)" : "#fff" }}>
                {c.emoji} {c.label}
              </button>
            ))}
          </div>
        </div>

        {/* Today's special */}
        <div style={{ padding: "12px 16px 0" }}>
          <div style={{ background: "linear-gradient(135deg,#fff7ed,#fef3c7)", borderRadius: 20,
            padding: 16, border: "1.5px solid rgba(185,28,28,0.15)", marginBottom: 12 }}>
            <div className="hindi-title" style={{ color: "#7f1d1d", fontSize: 14, fontWeight: 700, marginBottom: 8 }}>
              🌟 {special.day} का विशेष उपाय
            </div>
            <div className="hindi-body" style={{ fontSize: 13, color: "#3b1a08", lineHeight: 1.8 }}>
              {special.text}
            </div>
          </div>
        </div>

        {/* Upay cards */}
        <div style={{ padding: "0 16px 16px" }}>
          {filtered.map((u, i) => (
            <div key={i} style={{ background: "#fff", borderRadius: 20,
              border: "1px solid rgba(185,28,28,0.08)",
              boxShadow: "0 2px 16px rgba(180,60,0,0.08)",
              overflow: "hidden", marginBottom: 12 }}>
              <div style={{ padding: 16 }}>

                {/* Title row */}
                <div style={{ display: "flex", alignItems: "flex-start", gap: 12, marginBottom: 12 }}>
                  <div style={{ width: 48, height: 48, borderRadius: 14, flexShrink: 0,
                    background: "linear-gradient(135deg,#fff7ed,#fde68a)",
                    display: "flex", alignItems: "center", justifyContent: "center", fontSize: 24 }}>
                    {u.emoji}
                  </div>
                  <div style={{ flex: 1 }}>
                    <div className="hindi-title" style={{ color: "#7f1d1d", fontSize: 14, fontWeight: 700 }}>
                      {u.title}
                    </div>
                    <div style={{ fontSize: 11, color: "#9ca3af", marginTop: 2 }}>
                      {u.devta} • {u.day}
                    </div>
                    {/* Mantra box */}
                    <div style={{ background: "#fff7ed", border: "1px solid rgba(185,28,28,0.15)",
                      borderRadius: 8, padding: "6px 10px", marginTop: 8 }}>
                      <div style={{ fontSize: 10, color: "#9ca3af", marginBottom: 2 }}>मंत्र</div>
                      <div className="hindi-title" style={{ fontSize: 13, color: "#7f1d1d", fontWeight: 700 }}>
                        {u.mantra}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Vidhi */}
                <div style={{ marginBottom: 10 }}>
                  <div style={{ fontSize: 11, color: "#7f1d1d", fontWeight: 600, marginBottom: 4 }}>📋 विधि:</div>
                  <div className="hindi-body" style={{ fontSize: 12, color: "#4b5563", lineHeight: 1.7 }}>
                    {u.vidhi}
                  </div>
                </div>

                {/* Result */}
                <div style={{ background: "#f0fdf4", borderRadius: 8, padding: "8px 10px", marginBottom: 12 }}>
                  <div style={{ fontSize: 11, color: "#15803d", fontWeight: 600 }}>
                    ✅ फल:{" "}
                    <span className="hindi-body" style={{ fontWeight: 400 }}>{u.result}</span>
                  </div>
                </div>

                {/* Share button */}
                <button onClick={() => shareUpay(u)}
                  className="hindi-body"
                  style={{ width: "100%", padding: "10px 0", border: "none", borderRadius: 12,
                    background: "linear-gradient(135deg,#25d366,#128c7e)", color: "#fff",
                    fontWeight: 600, fontSize: 12, cursor: "pointer",
                    display: "flex", alignItems: "center", justifyContent: "center", gap: 8 }}>
                  <svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor">
                    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
                  </svg>
                  यह उपाय शेयर करें
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* WhatsApp FAB */}
        <a href="https://wa.me/919129224225?text=नमस्ते!%20मुझे%20उपाय%20और%20ज्योतिष%20परामर्श%20चाहिए।"
          target="_blank" rel="noopener noreferrer"
          style={{ position: "fixed", bottom: 90, left: 16, zIndex: 999, background: "#25d366",
            width: 52, height: 52, borderRadius: "50%", display: "flex", alignItems: "center",
            justifyContent: "center", boxShadow: "0 4px 16px rgba(37,211,102,0.4)", textDecoration: "none" }}>
          <svg viewBox="0 0 24 24" width="26" height="26" fill="white">
            <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
          </svg>
        </a>

        {/* Bottom Nav */}
        <nav style={{ position: "fixed", bottom: 0, left: 0, right: 0, background: "#fff",
          borderTop: "1px solid rgba(185,28,28,0.1)", zIndex: 100,
          boxShadow: "0 -4px 20px rgba(180,60,0,0.1)", maxWidth: 500, margin: "0 auto" }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-around", padding: "6px 4px" }}>
            {NAV.map(({ id, label, icon, action }) => {
              const active = id === "home";
              return (
                <button key={id} onClick={action}
                  style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 2,
                    padding: "6px 10px", borderRadius: 12, border: "none", cursor: "pointer",
                    background: active ? "rgba(185,28,28,0.07)" : "transparent" }}>
                  <span style={{ fontSize: 18 }}>{icon}</span>
                  <span className="hindi-body" style={{ fontSize: 10,
                    color: active ? "#b91c1c" : "#9ca3af",
                    fontWeight: active ? 600 : 400 }}>{label}</span>
                </button>
              );
            })}
          </div>
        </nav>
      </div>
    </div>
  );
}
