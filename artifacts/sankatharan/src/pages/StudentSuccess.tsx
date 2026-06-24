import { useState } from "react";
import { useLocation } from "wouter";
import { useLang } from "../hooks/useLang";
import { ArrowLeft } from "lucide-react";
import RelatedLinks from "@/components/RelatedLinks";
import { useMeta } from "@/hooks/useMeta";
import { useSchema } from "@/hooks/useSchema";
import { useAuth } from "@/context/AuthContext";

const RASHIS = [
  { hi:"मेष",     ico:"♈", color:"#dc2626",
    study:"गणित, विज्ञान, खेल, इंजीनियरिंग",
    strength:"तेज़ बुद्धि, प्रतियोगिता में आगे",
    challenge:"एकाग्रता कमजोर, जल्दी उकता जाते हैं",
    upay:"मंगलवार को हनुमान जी की पूजा करें। लाल किताब के नजदीक रखें।",
    mantra:"ॐ ऐं सरस्वत्यै नमः — सुबह 108 बार",
    time:"देर रात से बचें — सुबह 4-6 बजे (ब्रह्म मुहूर्त) पढ़ाई सर्वोत्तम"
  },
  { hi:"वृषभ",   ico:"♉", color:"#db2777",
    study:"अर्थशास्त्र, कला, संगीत, कृषि",
    strength:"धैर्य से पढ़ते हैं, याददाश्त अच्छी",
    challenge:"आलस्य और धीमी गति",
    upay:"शुक्रवार को सरस्वती पूजा करें। पुस्तकों के पास फूल रखें।",
    mantra:"ॐ ह्रीं सरस्वत्यै नमः — 21 बार सुबह",
    time:"शाम 5-7 बजे पढ़ाई अच्छी। दोपहर में नींद न लें।"
  },
  { hi:"मिथुन",  ico:"♊", color:"#16a34a",
    study:"भाषाएं, IT, पत्रकारिता, गणित",
    strength:"तेज़ दिमाग, नई चीज़ें जल्दी सीखते हैं",
    challenge:"एक साथ बहुत विषयों में रुचि — फोकस टूटता है",
    upay:"बुधवार को हरे वस्त्र पहनकर पढ़ें। बुध यंत्र मेज पर रखें।",
    mantra:"ॐ बुं बुधाय नमः — पढ़ाई से पहले 11 बार",
    time:"दोपहर 2-4 बजे सर्वोत्तम। मल्टीटास्किंग से बचें।"
  },
  { hi:"कर्क",   ico:"♋", color:"#0891b2",
    study:"मनोविज्ञान, इतिहास, गृह विज्ञान, नर्सिंग",
    strength:"भावनात्मक समझ, रचनात्मकता",
    challenge:"भावनाओं में डूब जाना, ध्यान भटकना",
    upay:"सोमवार को शिव जी को जल चढ़ाएं। चंद्रमा को देखते हुए पढ़ें।",
    mantra:"ॐ सों सोमाय नमः — 11 बार",
    time:"सुबह 6-8 बजे और रात 9-11 बजे सर्वोत्तम।"
  },
  { hi:"सिंह",   ico:"♌", color:"#d97706",
    study:"राजनीति, नेतृत्व, नाटक, प्रबंधन",
    strength:"प्रस्तुति, बोलने में माहिर, नेता गुण",
    challenge:"अहंकार, प्रतिस्पर्धा से ईर्ष्या",
    upay:"रविवार को सूर्य नमस्कार 12 बार। माणिक रत्न धारण करें।",
    mantra:"ॐ ह्रीं घृणिः सूर्याय नमः — 12 बार सूर्योदय पर",
    time:"सुबह की धूप में पढ़ें — सूर्य की ऊर्जा लाभकारी।"
  },
  { hi:"कन्या",  ico:"♍", color:"#0891b2",
    study:"गणित, विज्ञान, चिकित्सा, लेखा",
    strength:"विश्लेषण क्षमता, सटीकता, मेहनती",
    challenge:"अत्यधिक चिंता, परफेक्शनिज्म",
    upay:"बुधवार को हरी वस्तुएं दान करें। पन्ना धारण करें।",
    mantra:"ॐ बुं बुधाय नमः — 17 बार",
    time:"देर रात तक पढ़ने से बचें। सुबह 5-7 बजे सर्वोत्तम।"
  },
  { hi:"तुला",   ico:"♎", color:"#7c3aed",
    study:"कानून, कूटनीति, कला, डिजाइन",
    strength:"निष्पक्ष सोच, तर्क क्षमता",
    challenge:"निर्णय लेने में देरी, ध्यान भटकना",
    upay:"शुक्रवार को सरस्वती माँ की पूजा। हीरा या ज़िरकन धारण करें।",
    mantra:"ॐ शुं शुक्राय नमः — 16 बार",
    time:"शाम 4-6 बजे सर्वोत्तम। ग्रुप स्टडी लाभदायक।"
  },
  { hi:"वृश्चिक",ico:"♏", color:"#b91c1c",
    study:"मनोविज्ञान, अनुसंधान, जीव विज्ञान",
    strength:"गहरी एकाग्रता, रहस्य सुलझाने में माहिर",
    challenge:"जिद्दी स्वभाव, तनाव",
    upay:"मंगलवार को हनुमान चालीसा। मूंगा रत्न धारण करें।",
    mantra:"ॐ अं अंगारकाय नमः — 7 बार सुबह",
    time:"रात 10-12 बजे पढ़ाई सर्वोत्तम। अकेले पढ़ें।"
  },
  { hi:"धनु",    ico:"♐", color:"#ea580c",
    study:"दर्शन, विदेशी भाषाएं, कानून, धर्म",
    strength:"व्यापक दृष्टिकोण, जिज्ञासु",
    challenge:"सतही ज्ञान, गहराई से पढ़ाई न करना",
    upay:"गुरुवार को विद्या की देवी सरस्वती की पूजा। पुखराज धारण करें।",
    mantra:"ॐ बृं बृहस्पतये नमः — 16 बार",
    time:"सुबह और शाम दोनों वक्त पढ़ाई करें।"
  },
  { hi:"मकर",    ico:"♑", color:"#4f46e5",
    study:"अर्थशास्त्र, इंजीनियरिंग, सरकारी परीक्षाएं",
    strength:"अनुशासन, कड़ी मेहनत, व्यवस्थित",
    challenge:"रचनात्मकता की कमी, अत्यधिक परिश्रम से थकान",
    upay:"शनिवार को काले तिल दान करें। नीलम ज्योतिषी सलाह से।",
    mantra:"ॐ शं शनिचराय नमः — 19 बार",
    time:"नियमित समय पर पढ़ें। टाइमटेबल बनाएं — यह आपकी सबसे बड़ी शक्ति।"
  },
  { hi:"कुम्भ",  ico:"♒", color:"#0284c7",
    study:"विज्ञान, तकनीक, समाजशास्त्र, कंप्यूटर",
    strength:"नवीन सोच, तकनीक में माहिर",
    challenge:"असामान्य दृष्टिकोण — समझाना कठिन",
    upay:"शनिवार को पीपल को जल दें। नीलम या नीली माला धारण करें।",
    mantra:"ॐ शं शनिचराय नमः — 19 बार",
    time:"सुबह 4-6 बजे और रात 8-10 बजे सर्वोत्तम।"
  },
  { hi:"मीन",    ico:"♓", color:"#7c3aed",
    study:"कला, संगीत, समुद्र विज्ञान, चिकित्सा, दर्शन",
    strength:"अंतर्ज्ञान, कल्पनाशीलता, करुणा",
    challenge:"वास्तविकता से दूर, सपनों में खोए रहना",
    upay:"गुरुवार को सरस्वती पूजा। पीला पुखराज ज्योतिषी सलाह से।",
    mantra:"ॐ ऐं ह्रीं सरस्वत्यै नमः — 108 बार",
    time:"सुबह 5-7 बजे ध्यान + पढ़ाई। शांत वातावरण जरूरी।"
  },
];

const GENERAL_TIPS = [
  { ico:"📿", title:"सरस्वती मंत्र", text:"प्रतिदिन सुबह — ॐ ऐं सरस्वत्यै नमः — 108 बार जपें। परीक्षा से पहले विशेष रूप से करें।" },
  { ico:"🌅", title:"ब्रह्म मुहूर्त पढ़ाई", text:"सुबह 4 से 6 बजे (ब्रह्म मुहूर्त) में पढ़ाई सबसे प्रभावी होती है। इस समय मस्तिष्क सबसे तेज़ होता है।" },
  { ico:"📚", title:"पुस्तकों की पूजा", text:"विजयादशमी (दशहरा) पर पुस्तकों की पूजा करें। प्रतिदिन पढ़ाई शुरू करने से पहले किताबों को प्रणाम करें।" },
  { ico:"🟡", title:"पीला रंग पहनें", text:"परीक्षा के दिन पीला वस्त्र पहनें। पीला रंग बृहस्पति (ज्ञान के देवता) का रंग है।" },
  { ico:"🙏", title:"विद्या दान", text:"अपने से छोटे को पढ़ाएं — विद्यादान से ज्ञान बढ़ता है। यह सबसे बड़ा उपाय है।" },
  { ico:"🏺", title:"तुलसी का जल", text:"प्रतिदिन सुबह तुलसी के 5 पत्ते खाएं और तुलसी को जल दें। स्मरण शक्ति बढ़ती है।" },
];

export default function StudentSuccess() {
  useMeta(
    "Student Success Astrology — पढ़ाई में सफलता | ज्योतिषीय उपाय | Sankatharan",
    "Student success astrology — पढ़ाई में सफलता के ज्योतिषीय उपाय। सरस्वती मंत्र, परीक्षा उपाय, राशि अनुसार study time। Free AI guidance।"
  );
  useSchema({
    "@context": "https://schema.org",
    "@type": "FAQPage",
    "mainEntity": [
      { "@type": "Question", "name": "पढ़ाई में मन कैसे लगाएं ज्योतिष से?", "acceptedAnswer": { "@type": "Answer", "text": "ब्रह्म मुहूर्त (4-6 AM) में पढ़ाई, सरस्वती मंत्र जाप, पीले वस्त्र और बुध-गुरु ग्रह के उपाय से पढ़ाई में एकाग्रता बढ़ती है।" } },
      { "@type": "Question", "name": "परीक्षा में पास होने के ज्योतिष उपाय?", "acceptedAnswer": { "@type": "Answer", "text": "परीक्षा से एक दिन पहले सरस्वती माँ की पूजा करें। परीक्षा के दिन पीले वस्त्र पहनें और ॐ ऐं सरस्वत्यै नमः 108 बार जपें।" } }
    ]
  });

  const [, navigate] = useLocation();
  const { tx } = useLang();
  const { user } = useAuth();
  const [selected, setSelected] = useState<number | null>(null);
  const s = selected !== null ? RASHIS[selected] : null;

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
              <div className="hindi-title" style={{ color:"#7f1d1d", fontWeight:700, fontSize:15 }}>{tx("विद्यार्थी ज्योतिष", "Student Astrology")}</div>
              <div style={{ fontSize:9, color:"#ea580c", textTransform:"uppercase", fontWeight:600 }}>Student Success Astrology</div>
            </div>
          </div>
        </header>

        <div style={{ padding:16 }}>

          <div style={{ background:"linear-gradient(135deg,#14532d,#16a34a)", borderRadius:20,
            padding:20, marginBottom:16, position:"relative", overflow:"hidden" }}>
            <div style={{ position:"absolute", right:10, bottom:6, fontSize:64, opacity:0.12 }}>📚</div>
            <div className="hindi-body" style={{ color:"#bbf7d0", fontSize:10, fontWeight:700,
              textTransform:"uppercase", letterSpacing:1, marginBottom:6 }}>Vidya Jyotish</div>
            <h1 className="hindi-title" style={{ color:"#fff", fontSize:20, fontWeight:800, lineHeight:1.3, marginBottom:8 }}>
              पढ़ाई में सफलता<br/>ज्योतिषीय उपाय
            </h1>
            <p className="hindi-body" style={{ color:"rgba(255,255,255,0.85)", fontSize:12, lineHeight:1.6, marginBottom:12 }}>
              ज्योतिष में <strong style={{ color:"#fde68a" }}>पंचम भाव</strong> विद्या का कारक है। <strong style={{ color:"#fde68a" }}>बुध और गुरु</strong> ग्रह शिक्षा पर राज करते हैं। अपनी राशि के उपाय जानें।
            </p>
            <button onClick={()=>navigate("/?chat=1")}
              style={{ background:"rgba(255,255,255,0.15)", border:"1px solid rgba(255,255,255,0.3)",
                color:"#fff", padding:"10px 16px", borderRadius:10, cursor:"pointer",
                fontSize:12, fontWeight:700 }} className="hindi-title">
              🤖 AI आचार्य से पूछें
            </button>
          </div>

          {/* General tips */}
          <div style={{ marginBottom:16 }}>
            <h2 className="hindi-title" style={{ color:"#7f1d1d", fontSize:14, fontWeight:700, marginBottom:12 }}>
              🌿 सामान्य विद्या उपाय
            </h2>
            <div style={{ display:"flex", flexDirection:"column", gap:8 }}>
              {GENERAL_TIPS.map((t, i) => (
                <div key={i} style={{ background:"#fff", borderRadius:14, padding:"12px 14px",
                  border:"1px solid rgba(185,28,28,0.08)", display:"flex", gap:10, alignItems:"flex-start" }}>
                  <span style={{ fontSize:22, flexShrink:0 }}>{t.ico}</span>
                  <div>
                    <div className="hindi-title" style={{ fontSize:13, fontWeight:700, color:"#1f2937", marginBottom:2 }}>{t.title}</div>
                    <p className="hindi-body" style={{ fontSize:11, color:"#4b5563", lineHeight:1.6 }}>{t.text}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Rashi selector */}
          <div style={{ background:"#fff", borderRadius:20, padding:16, marginBottom:16,
            border:"1px solid rgba(185,28,28,0.08)", boxShadow:"0 2px 12px rgba(180,60,0,0.07)" }}>
            <h2 className="hindi-title" style={{ color:"#7f1d1d", fontSize:14, fontWeight:700, marginBottom:12 }}>
              📖 राशि अनुसार उपाय
            </h2>
            <div style={{ display:"grid", gridTemplateColumns:"repeat(4,1fr)", gap:8, marginBottom:12 }}>
              {RASHIS.map((rr, i) => (
                <button key={i} onClick={()=>setSelected(i)}
                  style={{ padding:"10px 4px", borderRadius:12, border:"none", cursor:"pointer",
                    background: selected===i ? "linear-gradient(135deg,#14532d,#16a34a)" : "#fafafa",
                    borderWidth:1.5, borderStyle:"solid",
                    borderColor: selected===i ? "#16a34a" : "rgba(185,28,28,0.1)",
                    transition:"all .2s" }}>
                  <div style={{ fontSize:18, marginBottom:2 }}>{rr.ico}</div>
                  <div className="hindi-body" style={{ fontSize:10, fontWeight:700,
                    color: selected===i ? "#fff" : "#1f2937" }}>{rr.hi}</div>
                </button>
              ))}
            </div>

            {s && (
              <div style={{ borderRadius:14, border:`1.5px solid ${s.color}30`, padding:14,
                background:`${s.color}08` }}>
                <div className="hindi-title" style={{ fontSize:14, fontWeight:700, color:s.color, marginBottom:10 }}>
                  {s.ico} {s.hi} राशि — विद्या उपाय
                </div>
                {[
                  { label:"उचित विषय", val:s.study },
                  { label:"शक्ति", val:s.strength },
                  { label:"चुनौती", val:s.challenge },
                  { label:"पढ़ाई का सही समय", val:s.time },
                  { label:"मंत्र", val:s.mantra },
                  { label:"उपाय", val:s.upay },
                ].map((item, i) => (
                  <div key={i} style={{ marginBottom:8 }}>
                    <span className="hindi-title" style={{ fontSize:11, fontWeight:700, color:"#7f1d1d" }}>{item.label}: </span>
                    <span className="hindi-body" style={{ fontSize:11, color:"#374151", lineHeight:1.6 }}>{item.val}</span>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div style={{ background:"linear-gradient(135deg,#fff7ed,#fef3c7)", borderRadius:16,
            padding:16, border:"1px solid rgba(185,28,28,0.12)", textAlign:"center" }}>
            <div className="hindi-title" style={{ color:"#7f1d1d", fontSize:14, fontWeight:700, marginBottom:4 }}>
              🎓 परीक्षा में सफलता के लिए AI से पूछें
            </div>
            <p className="hindi-body" style={{ fontSize:11, color:"#6b7280", marginBottom:12 }}>
              कुंडली के अनुसार पर्सनलाइज्ड विद्या उपाय और मंत्र जानें
            </p>
            <button onClick={()=>navigate("/?chat=1")}
              style={{ width:"100%", padding:"12px 0", borderRadius:10, border:"none", cursor:"pointer",
                background:"linear-gradient(135deg,#14532d,#16a34a)", color:"#fff",
                fontSize:13, fontWeight:700 }} className="hindi-title">
              🤖 AI आचार्य से पूछें →
            </button>
          </div>
        <RelatedLinks exclude={["/student-success"]} limit={6} />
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
