import { useState } from "react";
import { useLocation } from "wouter";
import { useLang } from "../hooks/useLang";
import { ArrowLeft } from "lucide-react";
import RelatedLinks from "@/components/RelatedLinks";
import { useMeta } from "@/hooks/useMeta";
import { useSchema } from "@/hooks/useSchema";
import { useAuth } from "@/context/AuthContext";

const DASHA_SEQ = ["केतु","शुक्र","सूर्य","चंद्र","मंगल","राहु","गुरु","शनि","बुध"] as const;
type DashaLord = typeof DASHA_SEQ[number];

const DASHA_YRS: Record<DashaLord, number> = {
  "केतु":7, "शुक्र":20, "सूर्य":6, "चंद्र":10, "मंगल":7,
  "राहु":18, "गुरु":16, "शनि":19, "बुध":17,
};

const DASHA_COLOR: Record<DashaLord, string> = {
  "केतु":"#7c3aed","शुक्र":"#db2777","सूर्य":"#d97706","चंद्र":"#0891b2","मंगल":"#dc2626",
  "राहु":"#374151","गुरु":"#d97706","शनि":"#1d4ed8","बुध":"#16a34a",
};

const DASHA_EFFECT: Record<DashaLord, string> = {
  "केतु":"आध्यात्मिक उन्नति, वैराग्य, अचानक बदलाव",
  "शुक्र":"भौतिक सुख, प्रेम, कला, विवाह के योग",
  "सूर्य":"यश, सरकारी लाभ, आत्मविश्वास",
  "चंद्र":"भावनात्मक उतार-चढ़ाव, यात्रा, पारिवारिक सुख",
  "मंगल":"पराक्रम, साहस, संघर्ष, भूमि-संपत्ति",
  "राहु":"महत्वाकांक्षा, विदेश यात्रा, अप्रत्याशित फल",
  "गुरु":"ज्ञान, विवाह, धर्म, धन और संतान के योग",
  "शनि":"कर्म, अनुशासन, धीमी लेकिन स्थिर प्रगति",
  "बुध":"बुद्धि, व्यापार, संचार, शिक्षा",
};

const NAKSHATRAS: { hi: string; en: string; lord: DashaLord }[] = [
  { hi:"अश्विनी",          en:"Ashwini",           lord:"केतु"  },
  { hi:"भरणी",            en:"Bharani",            lord:"शुक्र" },
  { hi:"कृत्तिका",         en:"Krittika",           lord:"सूर्य" },
  { hi:"रोहिणी",           en:"Rohini",             lord:"चंद्र" },
  { hi:"मृगशिरा",          en:"Mrigashirsha",       lord:"मंगल" },
  { hi:"आर्द्रा",          en:"Ardra",              lord:"राहु"  },
  { hi:"पुनर्वसु",          en:"Punarvasu",          lord:"गुरु"  },
  { hi:"पुष्य",            en:"Pushya",             lord:"शनि"  },
  { hi:"आश्लेषा",          en:"Ashlesha",           lord:"बुध"   },
  { hi:"मघा",              en:"Magha",              lord:"केतु"  },
  { hi:"पूर्व फाल्गुनी",    en:"Purva Phalguni",    lord:"शुक्र" },
  { hi:"उत्तर फाल्गुनी",   en:"Uttara Phalguni",   lord:"सूर्य" },
  { hi:"हस्त",             en:"Hasta",              lord:"चंद्र" },
  { hi:"चित्रा",           en:"Chitra",             lord:"मंगल" },
  { hi:"स्वाती",           en:"Swati",              lord:"राहु"  },
  { hi:"विशाखा",           en:"Vishakha",           lord:"गुरु"  },
  { hi:"अनुराधा",          en:"Anuradha",           lord:"शनि"  },
  { hi:"ज्येष्ठा",          en:"Jyeshtha",           lord:"बुध"   },
  { hi:"मूल",              en:"Mula",               lord:"केतु"  },
  { hi:"पूर्वाषाढ़ा",       en:"Purva Ashadha",     lord:"शुक्र" },
  { hi:"उत्तराषाढ़ा",      en:"Uttara Ashadha",    lord:"सूर्य" },
  { hi:"श्रवण",            en:"Shravana",           lord:"चंद्र" },
  { hi:"धनिष्ठा",          en:"Dhanishtha",         lord:"मंगल" },
  { hi:"शतभिषा",           en:"Shatabhisha",        lord:"राहु"  },
  { hi:"पूर्व भाद्रपद",    en:"Purva Bhadrapada",  lord:"गुरु"  },
  { hi:"उत्तर भाद्रपद",   en:"Uttara Bhadrapada", lord:"शनि"  },
  { hi:"रेवती",            en:"Revati",             lord:"बुध"   },
];

const CURRENT_YEAR = 2026;

function getDashaTimeline(startLord: DashaLord, birthYear: number) {
  const startIdx = DASHA_SEQ.indexOf(startLord);
  const result: { lord: DashaLord; start: number; end: number }[] = [];
  let year = birthYear;
  for (let i = 0; i < 9; i++) {
    const lord = DASHA_SEQ[(startIdx + i) % 9];
    result.push({ lord, start: year, end: year + DASHA_YRS[lord] });
    year += DASHA_YRS[lord];
  }
  return result;
}

export default function GrahDashaCalculator() {
  useMeta(
    "ग्रह दशा कैलकुलेटर | Vimshottari Dasha Calculator — जानें अपनी दशा — संकटहरण",
    "अपनी विंशोत्तरी दशा जानें — जन्म नक्षत्र चुनें और जन्म वर्ष डालें। महादशा, अंतरदशा, 120 वर्ष का दशा चक्र — संकटहरण पर मुफ्त।"
  );
  useSchema({
    "@context": "https://schema.org",
    "@type": "FAQPage",
    "mainEntity": [
      { "@type": "Question", "name": "विंशोत्तरी दशा क्या है?", "acceptedAnswer": { "@type": "Answer", "text": "विंशोत्तरी दशा 120 वर्ष का ग्रह चक्र है जिसमें 9 ग्रहों की महादशा होती है। यह जन्म के समय चंद्रमा की नक्षत्र स्थिति पर आधारित है।" } },
      { "@type": "Question", "name": "अभी कौन-सी दशा चल रही है कैसे जानें?", "acceptedAnswer": { "@type": "Answer", "text": "अपना जन्म नक्षत्र और जन्म वर्ष डालें — हमारा कैलकुलेटर आपकी महादशा और वर्तमान स्थिति दिखाएगा।" } },
      { "@type": "Question", "name": "सबसे अच्छी दशा कौन-सी होती है?", "acceptedAnswer": { "@type": "Answer", "text": "गुरु दशा (16 वर्ष) और शुक्र दशा (20 वर्ष) सामान्यतः सबसे शुभ मानी जाती हैं।" } }
    ]
  });

  const [, navigate] = useLocation();
  const { tx } = useLang();
  const { user } = useAuth();
  const [nakshatra, setNakshatra] = useState<number | null>(null);
  const [birthYear, setBirthYear] = useState<number>(1990);
  const [showResult, setShowResult] = useState(false);

  const timeline = nakshatra !== null ? getDashaTimeline(NAKSHATRAS[nakshatra].lord, birthYear) : [];
  const currentDasha = timeline.find(d => d.start <= CURRENT_YEAR && d.end > CURRENT_YEAR);
  const yearsElapsed = currentDasha ? CURRENT_YEAR - currentDasha.start : 0;
  const yearsRemaining = currentDasha ? currentDasha.end - CURRENT_YEAR : 0;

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
              <div className="hindi-title" style={{ color:"#7f1d1d", fontWeight:700, fontSize:15 }}>{tx("ग्रह दशा कैलकुलेटर", "Graha Dasha Calculator")}</div>
              <div style={{ fontSize:9, color:"#ea580c", textTransform:"uppercase", fontWeight:600 }}>Vimshottari Dasha Calculator</div>
            </div>
          </div>
        </header>

        <div style={{ padding:16 }}>

          {/* Hero */}
          <div style={{ background:"linear-gradient(135deg,#312e81,#4f46e5)", borderRadius:20,
            padding:20, marginBottom:16, position:"relative", overflow:"hidden" }}>
            <div style={{ position:"absolute", right:10, bottom:6, fontSize:64, opacity:0.1 }}>🪐</div>
            <div className="hindi-body" style={{ color:"#a5b4fc", fontSize:10, fontWeight:700,
              textTransform:"uppercase", letterSpacing:1, marginBottom:6 }}>Vedic Astrology</div>
            <h1 className="hindi-title" style={{ color:"#fff", fontSize:20, fontWeight:800, lineHeight:1.3, marginBottom:8 }}>
              विंशोत्तरी दशा<br/>120 वर्ष का ग्रह चक्र
            </h1>
            <p className="hindi-body" style={{ color:"rgba(255,255,255,0.8)", fontSize:12, lineHeight:1.6, marginBottom:12 }}>
              अपना जन्म नक्षत्र और जन्म वर्ष चुनें — जानें अभी कौन-सी महादशा चल रही है और कब तक चलेगी।
            </p>
            <div style={{ display:"flex", gap:8, flexWrap:"wrap" }}>
              {DASHA_SEQ.map(d => (
                <span key={d} style={{ fontSize:10, fontWeight:600, padding:"3px 10px", borderRadius:99,
                  background:"rgba(255,255,255,0.12)", color:"#c7d2fe" }}>
                  {d} {DASHA_YRS[d]}वर्ष
                </span>
              ))}
            </div>
          </div>

          {/* Nakshatra selector */}
          <div style={{ background:"#fff", borderRadius:20, padding:16, marginBottom:16,
            border:"1px solid rgba(185,28,28,0.08)", boxShadow:"0 2px 12px rgba(180,60,0,0.07)" }}>
            <h2 className="hindi-title" style={{ color:"#7f1d1d", fontSize:14, fontWeight:700, marginBottom:4 }}>
              🌟 जन्म नक्षत्र चुनें
            </h2>
            <p className="hindi-body" style={{ color:"#6b7280", fontSize:11, marginBottom:12 }}>
              अपनी जन्म कुंडली में चंद्र नक्षत्र देखें (27 में से 1)
            </p>
            <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr 1fr", gap:6, marginBottom:12 }}>
              {NAKSHATRAS.map((n, i) => (
                <button key={i} onClick={()=>{ setNakshatra(i); setShowResult(false); }}
                  style={{ padding:"8px 4px", borderRadius:10, border:"none", cursor:"pointer", textAlign:"center",
                    background: nakshatra===i ? "linear-gradient(135deg,#312e81,#4f46e5)" : "#fafafa",
                    borderWidth:1.5, borderStyle:"solid",
                    borderColor: nakshatra===i ? "#4f46e5" : "rgba(185,28,28,0.1)",
                    transition:"all .2s" }}>
                  <div className="hindi-body" style={{ fontSize:11, fontWeight:700,
                    color: nakshatra===i ? "#fff" : "#1f2937" }}>{n.hi}</div>
                  <div style={{ fontSize:9, color: nakshatra===i ? "#a5b4fc" : "#6b7280" }}>{n.lord}</div>
                </button>
              ))}
            </div>

            {nakshatra !== null && (
              <>
                <div className="hindi-title" style={{ color:"#7f1d1d", fontSize:13, fontWeight:700, marginBottom:8 }}>
                  📅 जन्म वर्ष: {birthYear}
                </div>
                <input type="range" min={1950} max={2015} value={birthYear}
                  onChange={e => { setBirthYear(Number(e.target.value)); setShowResult(false); }}
                  style={{ width:"100%", marginBottom:4, accentColor:"#7f1d1d" }} />
                <div style={{ display:"flex", justifyContent:"space-between" }}>
                  <span style={{ fontSize:10, color:"#9ca3af" }}>1950</span>
                  <span style={{ fontSize:10, color:"#9ca3af" }}>2015</span>
                </div>
                <button onClick={()=>setShowResult(true)}
                  style={{ width:"100%", marginTop:12, padding:"12px 0", borderRadius:12, border:"none",
                    cursor:"pointer", background:"linear-gradient(135deg,#312e81,#4f46e5)",
                    color:"#fff", fontSize:13, fontWeight:700 }} className="hindi-title">
                  🔮 दशा कैलकुलेट करें →
                </button>
              </>
            )}
          </div>

          {/* Result */}
          {showResult && nakshatra !== null && currentDasha && (
            <>
              <div style={{ background:"#fff", borderRadius:20, padding:16, marginBottom:12,
                border:`2px solid ${DASHA_COLOR[currentDasha.lord]}40`,
                boxShadow:"0 4px 20px rgba(49,46,129,0.1)" }}>
                <div className="hindi-body" style={{ fontSize:10, fontWeight:700,
                  textTransform:"uppercase", letterSpacing:1, color:"#6b7280", marginBottom:6 }}>
                  अभी चल रही महादशा (2026)
                </div>
                <div style={{ display:"flex", alignItems:"center", gap:12, marginBottom:10 }}>
                  <div style={{ width:56, height:56, borderRadius:16, flexShrink:0,
                    background:`linear-gradient(135deg,${DASHA_COLOR[currentDasha.lord]}20,${DASHA_COLOR[currentDasha.lord]}40)`,
                    display:"flex", alignItems:"center", justifyContent:"center" }}>
                    <span className="hindi-title" style={{ fontSize:20, fontWeight:800,
                      color:DASHA_COLOR[currentDasha.lord] }}>{currentDasha.lord[0]}</span>
                  </div>
                  <div>
                    <div className="hindi-title" style={{ fontSize:18, fontWeight:800, color:"#1f2937" }}>
                      {currentDasha.lord} महादशा
                    </div>
                    <div className="hindi-body" style={{ fontSize:11, color:"#6b7280" }}>
                      {currentDasha.start} — {currentDasha.end} ({DASHA_YRS[currentDasha.lord]} वर्ष)
                    </div>
                  </div>
                </div>
                <div style={{ display:"flex", gap:8, marginBottom:10 }}>
                  <div style={{ flex:1, background:"#f0fdf4", borderRadius:10, padding:"8px 10px", textAlign:"center" }}>
                    <div className="hindi-body" style={{ fontSize:10, color:"#16a34a" }}>बीत गए</div>
                    <div className="hindi-title" style={{ fontSize:16, fontWeight:800, color:"#15803d" }}>{yearsElapsed} वर्ष</div>
                  </div>
                  <div style={{ flex:1, background:"#fff7ed", borderRadius:10, padding:"8px 10px", textAlign:"center" }}>
                    <div className="hindi-body" style={{ fontSize:10, color:"#ea580c" }}>बाकी</div>
                    <div className="hindi-title" style={{ fontSize:16, fontWeight:800, color:"#c2410c" }}>{yearsRemaining} वर्ष</div>
                  </div>
                </div>
                {/* Progress bar */}
                <div style={{ background:"#f3f4f6", borderRadius:99, height:8, marginBottom:10, overflow:"hidden" }}>
                  <div style={{ height:"100%", borderRadius:99,
                    background:`linear-gradient(90deg,${DASHA_COLOR[currentDasha.lord]},${DASHA_COLOR[currentDasha.lord]}aa)`,
                    width:`${(yearsElapsed/DASHA_YRS[currentDasha.lord])*100}%`, transition:"width 1s" }} />
                </div>
                <p className="hindi-body" style={{ fontSize:12, color:"#374151", lineHeight:1.6 }}>
                  <strong>प्रभाव:</strong> {DASHA_EFFECT[currentDasha.lord]}
                </p>
              </div>

              {/* Full timeline */}
              <div style={{ background:"#fff", borderRadius:20, padding:16, marginBottom:16,
                border:"1px solid rgba(185,28,28,0.08)" }}>
                <div className="hindi-title" style={{ color:"#7f1d1d", fontSize:14, fontWeight:700, marginBottom:12 }}>
                  📅 सम्पूर्ण दशा चक्र ({birthYear} से)
                </div>
                {timeline.map((d, i) => {
                  const isCurrent = d.start <= CURRENT_YEAR && d.end > CURRENT_YEAR;
                  const isPast = d.end <= CURRENT_YEAR;
                  return (
                    <div key={i} style={{ display:"flex", alignItems:"center", gap:10,
                      padding:"8px 0", borderBottom:i<8?"1px solid rgba(185,28,28,0.05)":"none",
                      opacity: isPast ? 0.5 : 1 }}>
                      <div style={{ width:8, height:8, borderRadius:"50%", flexShrink:0,
                        background: isCurrent ? DASHA_COLOR[d.lord] : (isPast ? "#d1d5db" : DASHA_COLOR[d.lord]+"60"),
                        boxShadow: isCurrent ? `0 0 0 3px ${DASHA_COLOR[d.lord]}30` : "none" }} />
                      <div style={{ flex:1 }}>
                        <div style={{ display:"flex", alignItems:"center", gap:6 }}>
                          <span className="hindi-title" style={{ fontSize:13, fontWeight:700,
                            color: isCurrent ? DASHA_COLOR[d.lord] : "#1f2937" }}>{d.lord} महादशा</span>
                          {isCurrent && <span style={{ fontSize:9, fontWeight:700, padding:"2px 6px",
                            borderRadius:99, background:`${DASHA_COLOR[d.lord]}20`, color:DASHA_COLOR[d.lord] }}>अभी</span>}
                        </div>
                        <div className="hindi-body" style={{ fontSize:10, color:"#6b7280" }}>
                          {d.start} — {d.end} · {DASHA_YRS[d.lord]} वर्ष
                        </div>
                      </div>
                    </div>
                  );
                })}
                <div style={{ marginTop:10, padding:"8px 10px", background:"#fff7ed", borderRadius:10 }}>
                  <p className="hindi-body" style={{ fontSize:10, color:"#92400e", lineHeight:1.6 }}>
                    ⚠️ यह अनुमानित दशा चक्र है। सटीक दशा जानने के लिए जन्म कुंडली (जन्म समय सहित) आवश्यक है।
                  </p>
                </div>
              </div>
            </>
          )}

          {/* CTA */}
          <div style={{ background:"linear-gradient(135deg,#fff7ed,#fef3c7)", borderRadius:16,
            padding:16, border:"1px solid rgba(185,28,28,0.12)", textAlign:"center" }}>
            <div className="hindi-title" style={{ color:"#7f1d1d", fontSize:14, fontWeight:700, marginBottom:4 }}>
              🔮 सटीक दशा विश्लेषण
            </div>
            <p className="hindi-body" style={{ fontSize:11, color:"#6b7280", marginBottom:12 }}>
              जन्म कुंडली से सटीक महादशा, अंतरदशा और प्रत्यंतर दशा जानें
            </p>
            <div style={{ display:"flex", gap:8 }}>
              <button onClick={()=>navigate("/free-kundli")}
                style={{ flex:1, padding:"12px 0", borderRadius:10, border:"none", cursor:"pointer",
                  background:"linear-gradient(135deg,#7f1d1d,#ea580c)", color:"#fff",
                  fontSize:12, fontWeight:700 }} className="hindi-title">🔯 कुंडली बनाएं</button>
              <button onClick={()=>navigate("/experts")}
                style={{ flex:1, padding:"12px 0", borderRadius:10, cursor:"pointer",
                  background:"#fff", color:"#7f1d1d", fontSize:12, fontWeight:700,
                  border:"1.5px solid rgba(127,29,29,0.2)" }} className="hindi-title">👤 पंडित से पूछें</button>
            </div>
          </div>
        <RelatedLinks exclude={["/grah-dasha-calculator"]} limit={6} />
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
