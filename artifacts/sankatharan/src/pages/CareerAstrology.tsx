import { useState } from "react";
import { useLocation } from "wouter";
import { useLang } from "../hooks/useLang";
import { ArrowLeft, Briefcase } from "lucide-react";
import RelatedLinks from "@/components/RelatedLinks";
import { useMeta } from "@/hooks/useMeta";
import { useSchema } from "@/hooks/useSchema";
import { useAuth } from "@/context/AuthContext";

const RASHIS = [
  { hi:"मेष",     ico:"♈", color:"#dc2626", lord:"मंगल",
    career:"सेना, पुलिस, इंजीनियरिंग, सर्जरी, खेल, उद्यमिता",
    strong:"नेतृत्व, साहस, ऊर्जा, निर्णय क्षमता",
    lucky:"मंगलवार को नए करियर निर्णय लें",
    upay:"मंगलवार को हनुमान जी को सिंदूर चढ़ाएं। लाल कपड़े पहनें।",
    job2026:"2026 में मार्च से करियर में नई शुरुआत। नए अवसर मिलेंगे।",
  },
  { hi:"वृषभ",   ico:"♉", color:"#db2777", lord:"शुक्र",
    career:"बैंकिंग, वित्त, संगीत, फैशन, रियल एस्टेट, कृषि",
    strong:"धैर्य, व्यावहारिकता, सौंदर्यबोध, विश्वसनीयता",
    lucky:"शुक्रवार को करियर योजना बनाएं",
    upay:"शुक्रवार को माँ लक्ष्मी की पूजा करें। सफेद/गुलाबी कपड़े पहनें।",
    job2026:"2026 में स्थिर वृद्धि। आय में बढ़ोतरी के प्रबल योग।",
  },
  { hi:"मिथुन",  ico:"♊", color:"#16a34a", lord:"बुध",
    career:"पत्रकारिता, IT, शिक्षा, लेखन, विज्ञापन, यात्रा उद्योग",
    strong:"संचार, बुद्धि, अनुकूलता, बहुमुखी प्रतिभा",
    lucky:"बुधवार को नए प्रोजेक्ट शुरू करें",
    upay:"बुधवार को हरी सब्जी दान करें। बुध मंत्र — ॐ बुं बुधाय नमः जपें।",
    job2026:"2026 में IT और मीडिया में शानदार अवसर। विदेश के योग।",
  },
  { hi:"कर्क",   ico:"♋", color:"#0891b2", lord:"चंद्र",
    career:"नर्सिंग, खाद्य उद्योग, होटल, मनोविज्ञान, शिक्षा, सामाजिक कार्य",
    strong:"सहानुभूति, देखभाल, सृजनशीलता, अंतर्ज्ञान",
    lucky:"सोमवार को करियर संबंधी कार्य करें",
    upay:"सोमवार को शिव जी को दूध अर्पित करें। चंद्र मंत्र जपें।",
    job2026:"जून 2026 के बाद बृहस्पति आपकी राशि में — शानदार अवसर।",
  },
  { hi:"सिंह",   ico:"♌", color:"#d97706", lord:"सूर्य",
    career:"राजनीति, प्रबंधन, मनोरंजन, अभिनय, सरकारी सेवा, CEO",
    strong:"नेतृत्व, करिश्मा, दृढ़ता, आत्मविश्वास",
    lucky:"रविवार को महत्वपूर्ण मीटिंग रखें",
    upay:"रविवार को सूर्य को जल अर्पित करें। आदित्य हृदय स्तोत्र पढ़ें।",
    job2026:"2026 में धैर्य रखें — अष्टम शनि के बावजूद मेहनत रंग लाएगी।",
  },
  { hi:"कन्या",  ico:"♍", color:"#0891b2", lord:"बुध",
    career:"लेखा, चिकित्सा, डेटा विश्लेषण, शोध, फार्मेसी, लेखन",
    strong:"विश्लेषण, सटीकता, परिश्रम, विस्तार पर ध्यान",
    lucky:"बुधवार को करियर योजना बनाएं",
    upay:"बुधवार को हरी मूंग दाल दान करें। बुध यंत्र रखें।",
    job2026:"2026 उत्कृष्ट वर्ष — विशेषज्ञता बढ़ाएं, प्रमोशन मिलेगा।",
  },
  { hi:"तुला",   ico:"♎", color:"#7c3aed", lord:"शुक्र",
    career:"कानून, HR, कला, डिजाइन, कूटनीति, विपणन",
    strong:"संतुलन, निष्पक्षता, सौंदर्यबोध, सामाजिकता",
    lucky:"शुक्रवार को व्यावसायिक निर्णय लें",
    upay:"शुक्रवार को माँ दुर्गा की पूजा करें। नीला-सफेद वस्त्र पहनें।",
    job2026:"2026 में करियर में शानदार प्रगति। साझेदारी व्यवसाय लाभदायक।",
  },
  { hi:"वृश्चिक",ico:"♏", color:"#b91c1c", lord:"मंगल",
    career:"अनुसंधान, सर्जरी, जासूसी, मनोचिकित्सा, बीमा, रहस्य उद्योग",
    strong:"तीव्रता, अंतर्दृष्टि, दृढ़ता, रहस्य सुलझाने की क्षमता",
    lucky:"मंगलवार को बड़े निर्णय लें",
    upay:"मंगलवार को हनुमान चालीसा पढ़ें। लाल मूंगा धारण करें।",
    job2026:"2026 परिवर्तन का वर्ष। पुरानी नौकरी छोड़ने के योग — बेहतर मिलेगी।",
  },
  { hi:"धनु",    ico:"♐", color:"#ea580c", lord:"गुरु",
    career:"शिक्षा, दर्शन, विदेश व्यापार, कानून, प्रकाशन, धर्म",
    strong:"आशावाद, उत्साह, ज्ञान, दूरदर्शिता",
    lucky:"गुरुवार को करियर कदम उठाएं",
    upay:"गुरुवार को पीले कपड़े पहनें। पुखराज धारण करें।",
    job2026:"2026 में कण्टक शनि — सावधानी से काम करें, बेईमानी से बचें।",
  },
  { hi:"मकर",    ico:"♑", color:"#4f46e5", lord:"शनि",
    career:"प्रशासन, इंजीनियरिंग, निर्माण, खनन, IT प्रबंधन, वित्त",
    strong:"अनुशासन, महत्वाकांक्षा, व्यावहारिकता, कठोर परिश्रम",
    lucky:"शनिवार को दीर्घकालीन योजनाएं बनाएं",
    upay:"शनिवार को गरीबों को भोजन कराएं। काले तिल दान करें।",
    job2026:"2026 में राजयोग! करियर में ऐतिहासिक उन्नति के योग।",
  },
  { hi:"कुम्भ",  ico:"♒", color:"#0284c7", lord:"शनि",
    career:"वैज्ञानिक, तकनीक, समाज सेवा, डेटा साइंस, पर्यावरण, NGO",
    strong:"नवाचार, मानवतावाद, बौद्धिकता, स्वतंत्र सोच",
    lucky:"शनिवार को नए आइडिया पर काम करें",
    upay:"शनिवार को नीलम धारण करें (ज्योतिषी सलाह से)। शनि मंत्र जपें।",
    job2026:"2026 साढ़ेसाती अंतिम चरण — धैर्य रखें, मई 2027 के बाद बड़ा बदलाव।",
  },
  { hi:"मीन",    ico:"♓", color:"#7c3aed", lord:"गुरु",
    career:"आध्यात्मिकता, कला, चिकित्सा, संगीत, समुद्री उद्योग, मनोविज्ञान",
    strong:"करुणा, रचनात्मकता, आध्यात्मिकता, अंतर्ज्ञान",
    lucky:"गुरुवार को महत्वपूर्ण कार्य करें",
    upay:"गुरुवार को पीले वस्त्र पहनें। गुरु मंत्र — ॐ बृं बृहस्पतये नमः जपें।",
    job2026:"2026 साढ़ेसाती मध्य चरण — सेवा और आध्यात्मिक कार्यों में मन लगाएं।",
  },
];

export default function CareerAstrology() {
  useMeta(
    "Career Astrology in Hindi — करियर ज्योतिष | राशि अनुसार | Sankatharan",
    "Career astrology in Hindi — अपनी राशि के अनुसार सर्वश्रेष्ठ करियर और व्यापार जानें। 2026 में career guidance, उपाय और AI ज्योतिष परामर्श।"
  );
  useSchema({
    "@context": "https://schema.org",
    "@type": "FAQPage",
    "mainEntity": [
      { "@type": "Question", "name": "ज्योतिष से करियर कैसे चुनें?", "acceptedAnswer": { "@type": "Answer", "text": "जन्म कुंडली में 10वाँ भाव (दशम भाव) करियर का कारक है। इसके स्वामी ग्रह और उस भाव में बैठे ग्रह आपके लिए उचित करियर बताते हैं।" } },
      { "@type": "Question", "name": "कौन-सी राशि सबसे सफल व्यवसायी बनती है?", "acceptedAnswer": { "@type": "Answer", "text": "मिथुन, वृश्चिक और मकर राशि वाले प्राकृतिक व्यवसायी होते हैं। लेकिन सफलता कुंडली के सम्पूर्ण विश्लेषण पर निर्भर है।" } },
      { "@type": "Question", "name": "2026 में कौन-सी राशि को करियर में सबसे ज्यादा फायदा होगा?", "acceptedAnswer": { "@type": "Answer", "text": "2026 में मकर, वृषभ, कर्क और कन्या राशि वालों को करियर में शानदार अवसर मिलेंगे।" } }
    ]
  });

  const [, navigate] = useLocation();
  const { tx } = useLang();
  const { user } = useAuth();
  const [selected, setSelected] = useState<number | null>(null);
  const r = selected !== null ? RASHIS[selected] : null;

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
              <div className="hindi-title" style={{ color:"#7f1d1d", fontWeight:700, fontSize:15 }}>{tx("करियर ज्योतिष", "Career Astrology")}</div>
              <div style={{ fontSize:9, color:"#ea580c", textTransform:"uppercase", fontWeight:600 }}>Career Astrology 2026</div>
            </div>
          </div>
        </header>

        <div style={{ padding:16 }}>

          <div style={{ background:"linear-gradient(135deg,#1e3a5f,#1d4ed8)", borderRadius:20,
            padding:20, marginBottom:16, position:"relative", overflow:"hidden" }}>
            <div style={{ position:"absolute", right:10, bottom:8, fontSize:64, opacity:0.1 }}>💼</div>
            <div className="hindi-body" style={{ color:"#93c5fd", fontSize:10, fontWeight:700,
              textTransform:"uppercase", letterSpacing:1, marginBottom:6 }}>Vedic Career Guidance</div>
            <h1 className="hindi-title" style={{ color:"#fff", fontSize:20, fontWeight:800, lineHeight:1.3, marginBottom:8 }}>
              करियर ज्योतिष 2026<br/>राशि अनुसार सफलता
            </h1>
            <p className="hindi-body" style={{ color:"rgba(255,255,255,0.8)", fontSize:12, lineHeight:1.6 }}>
              ज्योतिष में <strong style={{ color:"#fde68a" }}>दशम भाव</strong> करियर का कारक है। अपनी राशि चुनें और जानें — कौन-सा क्षेत्र, कौन-से उपाय, 2026 में क्या मिलेगा।
            </p>
          </div>

          {/* Rashi grid */}
          <div style={{ background:"#fff", borderRadius:20, padding:16, marginBottom:16,
            border:"1px solid rgba(185,28,28,0.08)", boxShadow:"0 2px 12px rgba(180,60,0,0.07)" }}>
            <h2 className="hindi-title" style={{ color:"#7f1d1d", fontSize:14, fontWeight:700, marginBottom:12 }}>
              अपनी राशि चुनें
            </h2>
            <div style={{ display:"grid", gridTemplateColumns:"repeat(4,1fr)", gap:8 }}>
              {RASHIS.map((rr, i) => (
                <button key={i} onClick={()=>setSelected(i)}
                  style={{ padding:"10px 4px", borderRadius:12, border:"none", cursor:"pointer",
                    background: selected===i ? "linear-gradient(135deg,#1e3a5f,#1d4ed8)" : "#fafafa",
                    borderWidth:1.5, borderStyle:"solid",
                    borderColor: selected===i ? "#1d4ed8" : "rgba(185,28,28,0.1)",
                    transition:"all .2s" }}>
                  <div style={{ fontSize:20, marginBottom:2 }}>{rr.ico}</div>
                  <div className="hindi-body" style={{ fontSize:10, fontWeight:700,
                    color: selected===i ? "#fff" : "#1f2937" }}>{rr.hi}</div>
                </button>
              ))}
            </div>
          </div>

          {/* Career card */}
          {r && (
            <div style={{ background:"#fff", borderRadius:20, padding:16, marginBottom:16,
              border:`2px solid ${r.color}30`, boxShadow:"0 4px 20px rgba(29,78,216,0.08)" }}>
              <div style={{ display:"flex", alignItems:"center", gap:10, marginBottom:12,
                paddingBottom:12, borderBottom:"1px solid rgba(185,28,28,0.07)" }}>
                <span style={{ fontSize:32 }}>{r.ico}</span>
                <div>
                  <div className="hindi-title" style={{ fontSize:16, fontWeight:800, color:"#1f2937" }}>
                    {r.hi} राशि — करियर
                  </div>
                  <div className="hindi-body" style={{ fontSize:11, color:"#6b7280" }}>स्वामी: {r.lord}</div>
                </div>
              </div>
              {[
                { ico:"💼", label:"उचित करियर क्षेत्र", val:r.career },
                { ico:"⚡", label:"प्राकृतिक शक्तियाँ", val:r.strong },
                { ico:"📅", label:"शुभ दिन", val:r.lucky },
                { ico:"📈", label:"2026 करियर पूर्वानुमान", val:r.job2026 },
                { ico:"🙏", label:"करियर उपाय", val:r.upay },
              ].map((item, i) => (
                <div key={i} style={{ marginBottom:i<4?12:0, paddingBottom:i<4?12:0,
                  borderBottom:i<4?"1px solid rgba(185,28,28,0.05)":"none" }}>
                  <div className="hindi-title" style={{ fontSize:12, fontWeight:700, color:r.color, marginBottom:3 }}>
                    {item.ico} {item.label}
                  </div>
                  <p className="hindi-body" style={{ fontSize:12, color:"#374151", lineHeight:1.7 }}>{item.val}</p>
                </div>
              ))}
              <button onClick={()=>navigate("/?chat=1")}
                style={{ marginTop:12, width:"100%", padding:"12px 0", borderRadius:12, border:"none",
                  cursor:"pointer", background:"linear-gradient(135deg,#1e3a5f,#1d4ed8)", color:"#fff",
                  fontSize:12, fontWeight:700 }} className="hindi-title">
                🤖 AI से व्यक्तिगत करियर परामर्श लें →
              </button>
            </div>
          )}

          {/* 10th house info */}
          <div style={{ background:"#fff", borderRadius:20, padding:16, marginBottom:16,
            border:"1px solid rgba(185,28,28,0.08)" }}>
            <h2 className="hindi-title" style={{ color:"#7f1d1d", fontSize:14, fontWeight:700, marginBottom:12 }}>
              🏛️ दशम भाव — करियर का कारक
            </h2>
            {[
              { title:"दशम भाव क्या है?", text:"जन्म कुंडली में 10वाँ भाव करियर, यश, कर्म और सामाजिक प्रतिष्ठा का भाव है। इसे कर्म भाव भी कहते हैं।" },
              { title:"दशमेश का महत्व", text:"दशम भाव का स्वामी (दशमेश) जिस राशि और भाव में हो, वह करियर की दिशा तय करता है।" },
              { title:"ग्रह और करियर", text:"सूर्य→सरकारी, मंगल→सेना/खेल, बुध→IT/लेखन, गुरु→शिक्षा/धर्म, शुक्र→कला/फैशन, शनि→उद्योग/मजदूरी" },
            ].map((item, i) => (
              <div key={i} style={{ marginBottom:i<2?10:0, paddingBottom:i<2?10:0,
                borderBottom:i<2?"1px solid rgba(185,28,28,0.06)":"none" }}>
                <div className="hindi-title" style={{ fontSize:12, fontWeight:700, color:"#7f1d1d", marginBottom:3 }}>{item.title}</div>
                <p className="hindi-body" style={{ fontSize:11, color:"#4b5563", lineHeight:1.7 }}>{item.text}</p>
              </div>
            ))}
          </div>

          <div style={{ display:"flex", gap:8 }}>
            <button onClick={()=>navigate("/free-kundli")}
              style={{ flex:1, padding:"13px 0", borderRadius:12, border:"none", cursor:"pointer",
                background:"linear-gradient(135deg,#7f1d1d,#ea580c)", color:"#fff",
                fontSize:12, fontWeight:700 }} className="hindi-title">🔯 कुंडली से करियर जानें</button>
            <button onClick={()=>navigate("/experts")}
              style={{ flex:1, padding:"13px 0", borderRadius:12, cursor:"pointer",
                background:"#fff", color:"#7f1d1d", fontSize:12, fontWeight:700,
                border:"1.5px solid rgba(127,29,29,0.2)" }} className="hindi-title">👤 ज्योतिषी से पूछें</button>
          </div>
        <RelatedLinks exclude={["/career-astrology"]} limit={6} />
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
