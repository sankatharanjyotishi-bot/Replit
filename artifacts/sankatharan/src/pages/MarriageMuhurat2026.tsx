import { useState } from "react";
import { useLocation } from "wouter";
import { ArrowLeft } from "lucide-react";
import RelatedLinks from "@/components/RelatedLinks";
import { useMeta } from "@/hooks/useMeta";
import { useSchema } from "@/hooks/useSchema";
import { useAuth } from "@/context/AuthContext";
import { useLang } from "../hooks/useLang";

type MuhuratDate = {
  date: string; day: string; tithi: string; nakshatra: string; quality: "उत्तम"|"शुभ";
};

const MUHURAT_2026: Record<string, MuhuratDate[]> = {
  "जनवरी 2026": [
    { date:"17 जनवरी", day:"शनिवार", tithi:"तृतीया", nakshatra:"रोहिणी",         quality:"उत्तम" },
    { date:"19 जनवरी", day:"सोमवार", tithi:"पंचमी",  nakshatra:"मृगशिरा",         quality:"उत्तम" },
    { date:"23 जनवरी", day:"शुक्रवार",tithi:"नवमी",  nakshatra:"पुनर्वसु",         quality:"शुभ"   },
    { date:"26 जनवरी", day:"सोमवार", tithi:"द्वादशी",nakshatra:"उत्तर फाल्गुनी",  quality:"उत्तम" },
    { date:"28 जनवरी", day:"बुधवार", tithi:"चतुर्दशी",nakshatra:"हस्त",             quality:"शुभ"   },
  ],
  "फरवरी 2026": [
    { date:"2 फरवरी",  day:"सोमवार",  tithi:"द्वितीया",nakshatra:"स्वाती",         quality:"उत्तम" },
    { date:"5 फरवरी",  day:"गुरुवार", tithi:"पंचमी",  nakshatra:"अनुराधा",         quality:"उत्तम" },
    { date:"10 फरवरी", day:"मंगलवार", tithi:"दशमी",   nakshatra:"उत्तराषाढ़ा",    quality:"शुभ"   },
    { date:"16 फरवरी", day:"सोमवार",  tithi:"त्रयोदशी",nakshatra:"रेवती",           quality:"उत्तम" },
    { date:"18 फरवरी", day:"बुधवार",  tithi:"पूर्णिमा",nakshatra:"उत्तर भाद्रपद",  quality:"शुभ"   },
    { date:"23 फरवरी", day:"सोमवार",  tithi:"पंचमी",  nakshatra:"रोहिणी",          quality:"उत्तम" },
  ],
  "मार्च 2026": [
    { date:"2 मार्च",   day:"सोमवार",  tithi:"द्वितीया",nakshatra:"हस्त",           quality:"शुभ"   },
    { date:"5 मार्च",   day:"गुरुवार", tithi:"पंचमी",  nakshatra:"स्वाती",          quality:"उत्तम" },
  ],
  "अप्रैल 2026": [
    { date:"17 अप्रैल", day:"शुक्रवार", tithi:"तृतीया", nakshatra:"रोहिणी",         quality:"उत्तम" },
    { date:"20 अप्रैल", day:"सोमवार",  tithi:"षष्ठी",  nakshatra:"मघा",             quality:"शुभ"   },
    { date:"24 अप्रैल", day:"शुक्रवार", tithi:"दशमी",  nakshatra:"उत्तर फाल्गुनी", quality:"उत्तम" },
    { date:"27 अप्रैल", day:"सोमवार",  tithi:"त्रयोदशी",nakshatra:"हस्त",           quality:"उत्तम" },
  ],
  "मई 2026": [
    { date:"5 मई",     day:"मंगलवार", tithi:"सप्तमी", nakshatra:"अनुराधा",          quality:"उत्तम" },
    { date:"8 मई",     day:"शुक्रवार", tithi:"दशमी",  nakshatra:"उत्तराषाढ़ा",     quality:"शुभ"   },
    { date:"14 मई",    day:"गुरुवार", tithi:"द्वितीया",nakshatra:"रेवती",            quality:"उत्तम" },
    { date:"18 मई",    day:"सोमवार",  tithi:"सप्तमी",  nakshatra:"रोहिणी",          quality:"उत्तम" },
    { date:"25 मई",    day:"सोमवार",  tithi:"दशमी",   nakshatra:"उत्तर फाल्गुनी",  quality:"शुभ"   },
  ],
  "नवम्बर 2026": [
    { date:"13 नवम्बर", day:"शुक्रवार", tithi:"तृतीया",nakshatra:"अनुराधा",         quality:"उत्तम" },
    { date:"16 नवम्बर", day:"सोमवार",  tithi:"षष्ठी",  nakshatra:"उत्तराषाढ़ा",   quality:"उत्तम" },
    { date:"20 नवम्बर", day:"शुक्रवार", tithi:"दशमी",  nakshatra:"रेवती",           quality:"शुभ"   },
    { date:"24 नवम्बर", day:"मंगलवार", tithi:"चतुर्दशी",nakshatra:"रोहिणी",          quality:"उत्तम" },
    { date:"27 नवम्बर", day:"शुक्रवार", tithi:"द्वितीया",nakshatra:"मृगशिरा",        quality:"उत्तम" },
    { date:"30 नवम्बर", day:"सोमवार",  tithi:"पंचमी",  nakshatra:"हस्त",             quality:"शुभ"   },
  ],
  "दिसम्बर 2026": [
    { date:"4 दिसम्बर", day:"शुक्रवार", tithi:"नवमी",   nakshatra:"स्वाती",          quality:"उत्तम" },
    { date:"7 दिसम्बर", day:"सोमवार",  tithi:"द्वादशी",nakshatra:"अनुराधा",         quality:"उत्तम" },
    { date:"10 दिसम्बर",day:"गुरुवार", tithi:"पूर्णिमा",nakshatra:"उत्तर फाल्गुनी", quality:"शुभ"   },
    { date:"14 दिसम्बर",day:"सोमवार",  tithi:"चतुर्थी", nakshatra:"उत्तराषाढ़ा",   quality:"उत्तम" },
    { date:"18 दिसम्बर",day:"शुक्रवार", tithi:"अष्टमी", nakshatra:"रेवती",           quality:"शुभ"   },
  ],
};

const MONTHS = Object.keys(MUHURAT_2026);

export default function MarriageMuhurat2026() {
  useMeta(
    "Shadi Muhurat 2026 — विवाह मुहूर्त 2026 List | Free | Sankatharan",
    "Shadi Muhurat 2026 — 2026 में शादी के शुभ मुहूर्त की पूरी सूची। जनवरी से दिसंबर तक सभी शुभ विवाह तिथियाँ, नक्षत्र और तिथि सहित। Free।"
  );
  useSchema([
    {
      "@context": "https://schema.org",
      "@type": "WebPage",
      "url": "https://www.sankatharan.in/marriage-muhurat-2026",
      "name": "विवाह मुहूर्त 2026 | Vivah Muhurat 2026 — संकटहरण",
      "description": "2026 में शुभ विवाह मुहूर्त — जनवरी से दिसम्बर। सभी तिथि, नक्षत्र और दिन सहित।",
      "inLanguage": "hi"
    },
    {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      "mainEntity": [
        { "@type": "Question", "name": "2026 में पहला विवाह मुहूर्त कब है?", "acceptedAnswer": { "@type": "Answer", "text": "2026 में पहला शुभ विवाह मुहूर्त 17 जनवरी 2026 (शनिवार, रोहिणी नक्षत्र, तृतीया तिथि) को है।" } },
        { "@type": "Question", "name": "2026 में कुल कितने विवाह मुहूर्त हैं?", "acceptedAnswer": { "@type": "Answer", "text": "2026 में लगभग 30+ शुभ विवाह मुहूर्त हैं — जनवरी-मार्च, अप्रैल-मई और नवम्बर-दिसम्बर में।" } },
        { "@type": "Question", "name": "2026 में सबसे शुभ विवाह मुहूर्त कौन-सा है?", "acceptedAnswer": { "@type": "Answer", "text": "17 जनवरी (रोहिणी), 23 फरवरी (रोहिणी), 17 अप्रैल (रोहिणी) और 18 मई (रोहिणी) को रोहिणी नक्षत्र में विवाह सर्वोत्तम माना जाता है।" } }
      ]
    }
  ]);

  const [, navigate] = useLocation();
  const { tx } = useLang();
  const { user } = useAuth();
  const [activeMonth, setActiveMonth] = useState(0);

  const total = Object.values(MUHURAT_2026).reduce((a, b) => a + b.length, 0);
  const utttam = Object.values(MUHURAT_2026).flat().filter(d => d.quality === "उत्तम").length;

  const NAV = [
    { id:"home",  label:"होम",      icon:"🏠", action:()=>navigate("/") },
    { id:"chat",  label:"AI",        icon:"🤖", action:()=>navigate("/?chat=1") },
    { id:"kundli",label:"कुंडली",   icon:"⭐", action:()=>navigate("/horoscope") },
    { id:"pan",   label:"पंचांग",   icon:"📅", action:()=>navigate("/panchang") },
    { id:"upay",  label:"उपाय",     icon:"🌿", action:()=>navigate("/upay") },
    { id:"prof",  label:"प्रोफाइल", icon:"👤", action:()=>navigate(user?"/profile":"/login") },
  ];

  return (
    <div className="min-h-screen" style={{ background:"#fff7ed", paddingBottom:90 }}>
      <div className="w-full max-w-lg mx-auto">

        <header style={{ position:"sticky", top:0, zIndex:100, background:"#fff",
          borderBottom:"1px solid rgba(185,28,28,0.1)", boxShadow:"0 2px 8px rgba(180,60,0,0.06)" }}>
          <div style={{ display:"flex", alignItems:"center", gap:10, padding:"12px 16px" }}>
            <button onClick={()=>navigate(-1 as never)}
              style={{ background:"none", border:"none", cursor:"pointer", color:"#7f1d1d", padding:0 }}>
              <ArrowLeft className="w-5 h-5" />
            </button>
            <div>
              <div className="hindi-title" style={{ color:"#7f1d1d", fontWeight:700, fontSize:15 }}>{tx("विवाह मुहूर्त 2026", "Marriage Muhurat 2026")}</div>
              <div style={{ fontSize:9, color:"#ea580c", textTransform:"uppercase", fontWeight:600 }}>Shubh Vivah Muhurat 2026</div>
            </div>
          </div>
        </header>

        <div style={{ padding:16 }}>

          {/* Hero */}
          <div style={{ background:"linear-gradient(135deg,#831843,#be185d)", borderRadius:20,
            padding:20, marginBottom:16, position:"relative", overflow:"hidden" }}>
            <div style={{ position:"absolute", right:10, bottom:8, fontSize:64, opacity:0.12 }}>💍</div>
            <div className="hindi-body" style={{ color:"#fbcfe8", fontSize:10, fontWeight:700,
              textTransform:"uppercase", letterSpacing:1, marginBottom:6 }}>Vivah Muhurat Calendar</div>
            <h1 className="hindi-title" style={{ color:"#fff", fontSize:20, fontWeight:800, lineHeight:1.3, marginBottom:8 }}>
              शुभ विवाह मुहूर्त 2026<br/>सम्पूर्ण तिथि सूची
            </h1>
            <div style={{ display:"flex", gap:12, marginBottom:12 }}>
              <div style={{ background:"rgba(255,255,255,0.15)", borderRadius:12, padding:"8px 14px", textAlign:"center" }}>
                <div className="hindi-title" style={{ color:"#fff", fontSize:20, fontWeight:800 }}>{total}+</div>
                <div className="hindi-body" style={{ color:"rgba(255,255,255,0.8)", fontSize:10 }}>शुभ तिथियाँ</div>
              </div>
              <div style={{ background:"rgba(255,255,255,0.15)", borderRadius:12, padding:"8px 14px", textAlign:"center" }}>
                <div className="hindi-title" style={{ color:"#fde68a", fontSize:20, fontWeight:800 }}>{utttam}</div>
                <div className="hindi-body" style={{ color:"rgba(255,255,255,0.8)", fontSize:10 }}>उत्तम मुहूर्त</div>
              </div>
              <div style={{ background:"rgba(255,255,255,0.15)", borderRadius:12, padding:"8px 14px", textAlign:"center" }}>
                <div className="hindi-title" style={{ color:"#fff", fontSize:20, fontWeight:800 }}>6</div>
                <div className="hindi-body" style={{ color:"rgba(255,255,255,0.8)", fontSize:10 }}>सीज़न महीने</div>
              </div>
            </div>
            <p className="hindi-body" style={{ color:"rgba(255,255,255,0.75)", fontSize:10 }}>
              ⚠️ ये तिथियाँ प्रारंभिक हैं। स्थानीय पंचांग और ज्योतिषी से पुष्टि अवश्य करें।
            </p>
          </div>

          {/* Month tabs */}
          <div style={{ display:"flex", gap:6, overflowX:"auto", scrollbarWidth:"none",
            marginBottom:16, paddingBottom:4 }}>
            {MONTHS.map((m, i) => (
              <button key={i} onClick={()=>setActiveMonth(i)}
                style={{ flexShrink:0, padding:"8px 14px", borderRadius:99, border:"none", cursor:"pointer",
                  background: activeMonth===i ? "linear-gradient(135deg,#831843,#be185d)" : "#fff",
                  color: activeMonth===i ? "#fff" : "#7f1d1d",
                  borderWidth:1.5, borderStyle:"solid",
                  borderColor: activeMonth===i ? "#be185d" : "rgba(185,28,28,0.15)",
                  fontSize:11, fontWeight:700, transition:"all .2s" }}
                className="hindi-body">
                {m.split(" ")[0]}
              </button>
            ))}
          </div>

          {/* Dates list */}
          <div style={{ background:"#fff", borderRadius:20, padding:16, marginBottom:16,
            border:"1px solid rgba(185,28,28,0.08)", boxShadow:"0 2px 12px rgba(180,60,0,0.07)" }}>
            <div className="hindi-title" style={{ color:"#7f1d1d", fontSize:14, fontWeight:700, marginBottom:12 }}>
              📅 {MONTHS[activeMonth]} — शुभ विवाह तिथियाँ
            </div>
            {MUHURAT_2026[MONTHS[activeMonth]].map((d, i) => {
              const arr = MUHURAT_2026[MONTHS[activeMonth]];
              return (
                <div key={i} style={{ display:"flex", alignItems:"center", gap:12,
                  padding:"12px 0", borderBottom:i<arr.length-1?"1px solid rgba(185,28,28,0.06)":"none" }}>
                  <div style={{ width:52, height:52, borderRadius:14, flexShrink:0, textAlign:"center",
                    background: d.quality==="उत्तम" ? "linear-gradient(135deg,#831843,#be185d)" : "linear-gradient(135deg,#7f1d1d,#b91c1c)",
                    display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center" }}>
                    <div className="hindi-title" style={{ color:"#fff", fontSize:14, fontWeight:800, lineHeight:1 }}>
                      {d.date.split(" ")[0]}
                    </div>
                    <div className="hindi-body" style={{ color:"rgba(255,255,255,0.8)", fontSize:9 }}>{d.day}</div>
                  </div>
                  <div style={{ flex:1 }}>
                    <div style={{ display:"flex", alignItems:"center", gap:6, marginBottom:2 }}>
                      <div className="hindi-title" style={{ fontSize:14, fontWeight:700, color:"#1f2937" }}>{d.date}</div>
                      <span style={{ fontSize:9, fontWeight:700, padding:"2px 7px", borderRadius:99,
                        background: d.quality==="उत्तम" ? "#fce7f3" : "#fee2e2",
                        color: d.quality==="उत्तम" ? "#9d174d" : "#991b1b" }}>
                        {d.quality}
                      </span>
                    </div>
                    <div className="hindi-body" style={{ fontSize:11, color:"#6b7280" }}>
                      📿 {d.nakshatra} · 🗓 {d.tithi}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Rules */}
          <div style={{ background:"#fff", borderRadius:20, padding:16, marginBottom:16,
            border:"1px solid rgba(185,28,28,0.08)" }}>
            <h2 className="hindi-title" style={{ color:"#7f1d1d", fontSize:14, fontWeight:700, marginBottom:12 }}>
              📌 विवाह मुहूर्त के नियम
            </h2>
            {[
              { ico:"✅", label:"शुभ नक्षत्र", txt:"रोहिणी, मृगशिरा, मघा, उत्तर फाल्गुनी, हस्त, स्वाती, अनुराधा, उत्तराषाढ़ा, उत्तर भाद्रपद, रेवती" },
              { ico:"✅", label:"शुभ तिथि", txt:"द्वितीया, तृतीया, पंचमी, सप्तमी, दशमी, एकादशी, त्रयोदशी" },
              { ico:"❌", label:"वर्जित समय", txt:"अधिक मास, होलाष्टक, श्राद्ध पक्ष, भगवान की एकादशी, अमावस्या और पूर्णिमा (कुछ परंपराओं में)" },
              { ico:"⚠️", label:"ध्यान रखें", txt:"लग्न शुद्धि, कुंडली मिलान, गोत्र भेद, और स्थानीय पंचांग के अनुसार तिथि की पुष्टि जरूरी है" },
            ].map((item, i) => (
              <div key={i} style={{ display:"flex", gap:8, marginBottom:i<3?10:0,
                paddingBottom:i<3?10:0, borderBottom:i<3?"1px solid rgba(185,28,28,0.06)":"none" }}>
                <span style={{ fontSize:16, flexShrink:0 }}>{item.ico}</span>
                <div>
                  <div className="hindi-title" style={{ fontSize:12, fontWeight:700, color:"#1f2937", marginBottom:2 }}>{item.label}</div>
                  <p className="hindi-body" style={{ fontSize:11, color:"#4b5563", lineHeight:1.6 }}>{item.txt}</p>
                </div>
              </div>
            ))}
          </div>

          {/* CTA */}
          <div style={{ background:"linear-gradient(135deg,#fff0f6,#fce7f3)", borderRadius:16,
            padding:16, border:"1px solid rgba(190,24,93,0.15)", textAlign:"center" }}>
            <div className="hindi-title" style={{ color:"#831843", fontSize:14, fontWeight:700, marginBottom:4 }}>
              💍 सटीक विवाह मुहूर्त पाएं
            </div>
            <p className="hindi-body" style={{ fontSize:11, color:"#6b7280", marginBottom:12 }}>
              जन्म कुंडली और पंचांग के आधार पर आपके लिए सर्वोत्तम विवाह तिथि जानें
            </p>
            <div style={{ display:"flex", gap:8 }}>
              <button onClick={()=>navigate("/experts")}
                style={{ flex:1, padding:"12px 0", borderRadius:10, border:"none", cursor:"pointer",
                  background:"linear-gradient(135deg,#831843,#be185d)", color:"#fff",
                  fontSize:12, fontWeight:700 }} className="hindi-title">👤 पंडित से मुहूर्त लें</button>
              <button onClick={()=>navigate("/kundali-milaan")}
                style={{ flex:1, padding:"12px 0", borderRadius:10, cursor:"pointer",
                  background:"#fff", color:"#831843", fontSize:12, fontWeight:700,
                  border:"1.5px solid rgba(131,24,67,0.2)" }} className="hindi-title">💑 कुंडली मिलान</button>
            </div>
          </div>
        <RelatedLinks exclude={["/marriage-muhurat-2026"]} limit={6} />
        </div>

        <nav style={{ position:"fixed", bottom:0, left:0, right:0, background:"#fff",
          borderTop:"1px solid rgba(185,28,28,0.1)", zIndex:100,
          boxShadow:"0 -4px 20px rgba(180,60,0,0.1)", maxWidth:500, margin:"0 auto" }}>
          <div style={{ display:"flex", alignItems:"center", justifyContent:"space-around", padding:"6px 4px" }}>
            {NAV.map(({ id, label, icon, action }) => (
              <button key={id} onClick={action}
                style={{ display:"flex", flexDirection:"column", alignItems:"center", gap:2,
                  padding:"6px 10px", borderRadius:12, border:"none", cursor:"pointer", background:"transparent" }}>
                <span style={{ fontSize:18 }}>{icon}</span>
                <span className="hindi-body" style={{ fontSize:10, color:"#9ca3af" }}>{label}</span>
              </button>
            ))}
          </div>
        </nav>
      </div>
    </div>
  );
}
