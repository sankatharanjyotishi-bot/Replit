import { useState, useMemo } from "react";
import { useLocation } from "wouter";
import { useLang } from "../hooks/useLang";
import { ArrowLeft } from "lucide-react";
import RelatedLinks from "@/components/RelatedLinks";
import { useMeta } from "@/hooks/useMeta";
import { useSchema } from "@/hooks/useSchema";
import { useAuth } from "@/context/AuthContext";

type Nakshatra = {
  hi: string; en: string; lord: string; deity: string;
  syllables: string[]; boy: string[]; girl: string[];
};

const NAKSHATRAS: Nakshatra[] = [
  { hi:"अश्विनी",       en:"Ashwini",           lord:"केतु",   deity:"अश्विनी कुमार",
    syllables:["च","चे","चो","ल"],
    boy:["चंद्र","चिराग","चेतन","लव","चरण"],
    girl:["चंद्रा","चेतना","लावण्या","चारु","चैताली"] },
  { hi:"भरणी",          en:"Bharani",            lord:"शुक्र",  deity:"यम",
    syllables:["ली","लू","ले","लो"],
    boy:["लोकेश","लव","लोहित","लुव"],
    girl:["लीला","लता","लोकिता","लावण्या","लीना"] },
  { hi:"कृत्तिका",      en:"Krittika",           lord:"सूर्य",  deity:"अग्नि",
    syllables:["अ","इ","उ","ए"],
    boy:["अर्जुन","अजय","इशान","उदय","एकांत"],
    girl:["अनन्या","इरा","उर्वशी","ऐश्वर्या","अनुष्का"] },
  { hi:"रोहिणी",        en:"Rohini",             lord:"चंद्र",  deity:"ब्रह्मा",
    syllables:["ओ","वा","वि","वु"],
    boy:["ओम","विराट","विशाल","वीर","वसु"],
    girl:["ओजस्वी","विद्या","वंदना","विभा","वैशाली"] },
  { hi:"मृगशिरा",       en:"Mrigashirsha",       lord:"मंगल",   deity:"चंद्र",
    syllables:["वे","वो","का","की"],
    boy:["वेद","वेदांत","कार्तिक","कृष्ण","कबीर"],
    girl:["वेदिका","कनक","कविता","काव्या","किरण"] },
  { hi:"आर्द्रा",       en:"Ardra",              lord:"राहु",   deity:"रुद्र",
    syllables:["कु","घ","ङ","छ"],
    boy:["कुणाल","कुमार","घनश्याम","कुश","कुलदीप"],
    girl:["कुमुद","कुसुम","कुंती","कुहू","कुंदन"] },
  { hi:"पुनर्वसु",      en:"Punarvasu",          lord:"गुरु",   deity:"अदिति",
    syllables:["के","को","ह","ही"],
    boy:["केदार","कौशल","हर्ष","हिमांशु","हितेश"],
    girl:["केया","कोमल","हर्षिता","हिमा","हेमा"] },
  { hi:"पुष्य",         en:"Pushya",             lord:"शनि",    deity:"बृहस्पति",
    syllables:["हु","हे","हो","ड"],
    boy:["हुकम","हेमंत","होम","दीपक","दक्ष"],
    girl:["हेमलता","होमा","दीपिका","दर्शना","दिव्या"] },
  { hi:"आश्लेषा",       en:"Ashlesha",           lord:"बुध",    deity:"सर्प",
    syllables:["डी","डू","डे","डो"],
    boy:["दीपांशु","दीनदयाल","देवेश","दीव्य","दुर्गेश"],
    girl:["दीपा","दीक्षा","देविका","दीपाली","दोलन"] },
  { hi:"मघा",           en:"Magha",              lord:"केतु",   deity:"पितृ",
    syllables:["म","मि","मु","मे"],
    boy:["मनीष","मिहिर","मुकेश","मेघ","मनोज"],
    girl:["मानसी","मिनाक्षी","मुक्ता","मेघना","माया"] },
  { hi:"पूर्व फाल्गुनी",en:"Purva Phalguni",    lord:"शुक्र",  deity:"भग",
    syllables:["मो","ट","टी","टू"],
    boy:["मोहित","तरुण","तेज","तुषार","टीकम"],
    girl:["मोना","तारा","तृप्ति","तुलसी","तनु"] },
  { hi:"उत्तर फाल्गुनी",en:"Uttara Phalguni",   lord:"सूर्य",  deity:"अर्यमन",
    syllables:["टे","टो","प","पि"],
    boy:["पंकज","पराग","पीयूष","पवन","पृथ्वी"],
    girl:["पूजा","पिंकी","पल्लवी","प्रिया","पीहू"] },
  { hi:"हस्त",          en:"Hasta",              lord:"चंद्र",  deity:"सूर्य",
    syllables:["पु","श","ण","ठ"],
    boy:["पुनीत","शांतनु","नवीन","ठाकुर","पूर्ण"],
    girl:["पुष्पा","शालिनी","शारदा","नंदिनी","ठकुराइन"] },
  { hi:"चित्रा",        en:"Chitra",             lord:"मंगल",   deity:"विश्वकर्मा",
    syllables:["पे","पो","र","री"],
    boy:["पेमा","राहुल","राकेश","रोहित","राज"],
    girl:["पेमा","रागिनी","राधिका","रीना","रोमा"] },
  { hi:"स्वाती",        en:"Swati",              lord:"राहु",   deity:"वायु",
    syllables:["रु","रे","रो","त"],
    boy:["रुद्र","रेवन","रोमित","तनय","तरुण"],
    girl:["रुचि","रेखा","रोशनी","तनुजा","तनवी"] },
  { hi:"विशाखा",        en:"Vishakha",           lord:"गुरु",   deity:"इन्द्राग्नि",
    syllables:["ति","तू","ते","तो"],
    boy:["तिलक","तुषार","तेजस","तोरण","तीर्थ"],
    girl:["तिया","तूलिका","तेजस्विनी","तोषा","तीर्था"] },
  { hi:"अनुराधा",       en:"Anuradha",           lord:"शनि",    deity:"मित्र",
    syllables:["न","नि","नु","ने"],
    boy:["नवीन","निखिल","नुपुर","नेत्र","नंद"],
    girl:["नन्दिनी","निधि","नुपूर","नेहा","नम्रता"] },
  { hi:"ज्येष्ठा",      en:"Jyeshtha",           lord:"बुध",    deity:"इन्द्र",
    syllables:["नो","य","यि","यु"],
    boy:["योगेश","यशवंत","युधिष्ठिर","नोबल","यश"],
    girl:["योगिता","यमुना","युक्ता","नोरा","यामिनी"] },
  { hi:"मूल",           en:"Mula",               lord:"केतु",   deity:"निरृति",
    syllables:["ये","यो","ब","बि"],
    boy:["येश","बाल","बिमल","बोधि","येशु"],
    girl:["येशा","बीना","बिमला","बोधिसत्त्वा","बिजली"] },
  { hi:"पूर्वाषाढ़ा",   en:"Purva Ashadha",     lord:"शुक्र",  deity:"जल",
    syllables:["बू","ध","फ","ढ"],
    boy:["बुद्धि","धनंजय","फल्गु","धर्मेश","धीरज"],
    girl:["बूटी","धनलक्ष्मी","फाल्गुनी","धनश्री","ढोली"] },
  { hi:"उत्तराषाढ़ा",   en:"Uttara Ashadha",    lord:"सूर्य",  deity:"विश्वेदेव",
    syllables:["बे","बो","ज","जि"],
    boy:["बेला","जय","जितेन","बोधि","जिगर"],
    girl:["बेला","जया","जिज्ञासा","जीवनी","जानकी"] },
  { hi:"श्रवण",         en:"Shravana",           lord:"चंद्र",  deity:"विष्णु",
    syllables:["जू","जे","जो","घ"],
    boy:["जूही","जेठमल","जोगिंदर","घनश्याम","जीवन"],
    girl:["जूली","जेना","जोशीला","घनश्यामी","जूनी"] },
  { hi:"धनिष्ठा",       en:"Dhanishtha",         lord:"मंगल",   deity:"अष्टवसु",
    syllables:["ग","गि","गु","गे"],
    boy:["गणेश","गिरीश","गुलाब","गेंद","गौरव"],
    girl:["गायत्री","गीता","गुलाबो","गेंदा","गौरी"] },
  { hi:"शतभिषा",        en:"Shatabhisha",         lord:"राहु",   deity:"वरुण",
    syllables:["गो","स","सि","सु"],
    boy:["गोपाल","सागर","सिद्धांत","सुमित","सोम"],
    girl:["गोपिका","सावित्री","सीमा","सुमन","सोनाली"] },
  { hi:"पूर्व भाद्रपद", en:"Purva Bhadrapada",  lord:"गुरु",   deity:"अजैकपाद",
    syllables:["से","सो","द","दि"],
    boy:["सेवक","सोहन","दयाल","दिनेश","दीपक"],
    girl:["सेविका","सोना","दयामयी","दिव्या","दिशा"] },
  { hi:"उत्तर भाद्रपद", en:"Uttara Bhadrapada", lord:"शनि",    deity:"अहिर्बुध्न्य",
    syllables:["दू","थ","ध","न"],
    boy:["दुर्गेश","थकेश","धनपत","नटवर","धनराज"],
    girl:["दुर्गा","थाकुर","धनमती","नलिनी","नम्रता"] },
  { hi:"रेवती",         en:"Revati",             lord:"बुध",    deity:"पूषा",
    syllables:["दे","दो","च","चि"],
    boy:["देव","दोयल","चतुर","चिराग","चित्रेश"],
    girl:["देवी","दोलन","चमेली","चित्रा","चिंता"] },
];

export default function BabyNames() {
  useMeta(
    "Baby Names by Nakshatra — नक्षत्र अनुसार बच्चे का नाम | Sankatharan",
    "Baby names by nakshatra — 27 नक्षत्रों के अनुसार बच्चे का नाम अक्षर और सुझाए नाम। जन्म नक्षत्र से बच्चे का Vedic नाम कैसे रखें? Free।"
  );
  useSchema({
    "@context": "https://schema.org",
    "@type": "FAQPage",
    "mainEntity": [
      { "@type": "Question", "name": "नक्षत्र अनुसार बच्चे का नाम कैसे रखें?", "acceptedAnswer": { "@type": "Answer", "text": "जन्म के समय चंद्रमा जिस नक्षत्र में हो, उस नक्षत्र के निर्धारित अक्षर से बच्चे का नाम रखना शुभ होता है।" } },
      { "@type": "Question", "name": "बच्चे के नाम के लिए कौन-सा नक्षत्र शुभ है?", "acceptedAnswer": { "@type": "Answer", "text": "रोहिणी, पुनर्वसु, पुष्य, उत्तर फाल्गुनी, हस्त और रेवती नक्षत्र में जन्मे बच्चे शुभ माने जाते हैं।" } }
    ]
  });

  const [, navigate] = useLocation();
  const { tx } = useLang();
  const { user } = useAuth();
  const [selected, setSelected] = useState<number | null>(null);
  const [gender, setGender] = useState<"boy"|"girl">("boy");
  const [search, setSearch] = useState("");

  const filtered = useMemo(() =>
    search.length > 0
      ? NAKSHATRAS.filter(n =>
          n.hi.includes(search) || n.en.toLowerCase().includes(search.toLowerCase()) ||
          n.syllables.some(s => s.includes(search)) ||
          n.boy.some(b => b.includes(search)) || n.girl.some(g => g.includes(search)))
      : NAKSHATRAS,
  [search]);

  const n = selected !== null ? NAKSHATRAS[selected] : null;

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
              <div className="hindi-title" style={{ color:"#7f1d1d", fontWeight:700, fontSize:15 }}>{tx("नक्षत्र अनुसार नाम", "Names by Nakshatra")}</div>
              <div style={{ fontSize:9, color:"#ea580c", textTransform:"uppercase", fontWeight:600 }}>Baby Names by Nakshatra</div>
            </div>
          </div>
        </header>

        <div style={{ padding:16 }}>

          {/* Hero */}
          <div style={{ background:"linear-gradient(135deg,#7f1d1d,#ea580c)", borderRadius:20,
            padding:20, marginBottom:16, position:"relative", overflow:"hidden" }}>
            <div style={{ position:"absolute", right:10, bottom:8, fontSize:64, opacity:0.12 }}>👶</div>
            <div className="hindi-body" style={{ color:"#fde68a", fontSize:10, fontWeight:700,
              textTransform:"uppercase", letterSpacing:1, marginBottom:6 }}>Nakshatra Baby Names</div>
            <h1 className="hindi-title" style={{ color:"#fff", fontSize:20, fontWeight:800, lineHeight:1.3, marginBottom:8 }}>
              नक्षत्र अनुसार<br/>बच्चे के नाम
            </h1>
            <p className="hindi-body" style={{ color:"rgba(255,255,255,0.85)", fontSize:12, lineHeight:1.6 }}>
              हिंदू परंपरा में बच्चे का नाम <strong style={{ color:"#fde68a" }}>जन्म नक्षत्र के अक्षर</strong> से रखा जाता है। 27 नक्षत्रों के नाम और सुझाव यहाँ पाएं।
            </p>
          </div>

          {/* Search */}
          <div style={{ background:"#fff", borderRadius:14, padding:"10px 14px", marginBottom:12,
            border:"1.5px solid rgba(185,28,28,0.15)", display:"flex", alignItems:"center", gap:8 }}>
            <span style={{ fontSize:16 }}>🔍</span>
            <input type="text" placeholder="नक्षत्र या नाम खोजें..." value={search}
              onChange={e=>setSearch(e.target.value)}
              className="hindi-body"
              style={{ border:"none", outline:"none", flex:1, fontSize:13, background:"transparent", color:"#1f2937" }} />
          </div>

          {/* Gender toggle */}
          <div style={{ display:"flex", gap:8, marginBottom:16 }}>
            {(["boy","girl"] as const).map(g => (
              <button key={g} onClick={()=>setGender(g)}
                style={{ flex:1, padding:"10px 0", borderRadius:12, border:"none", cursor:"pointer",
                  background: gender===g ? "linear-gradient(135deg,#7f1d1d,#b91c1c)" : "#fff",
                  color: gender===g ? "#fff" : "#7f1d1d", fontSize:13, fontWeight:700,
                  borderWidth:1.5, borderStyle:"solid",
                  borderColor: gender===g ? "#7f1d1d" : "rgba(127,29,29,0.2)" }}
                className="hindi-title">
                {g==="boy" ? "👦 लड़के के नाम" : "👧 लड़की के नाम"}
              </button>
            ))}
          </div>

          {/* Selected nakshatra detail */}
          {n && (
            <div style={{ background:"#fff", borderRadius:20, padding:16, marginBottom:16,
              border:"2px solid rgba(127,29,29,0.2)", boxShadow:"0 4px 20px rgba(127,29,29,0.1)" }}>
              <div style={{ display:"flex", alignItems:"center", gap:10, marginBottom:12,
                paddingBottom:12, borderBottom:"1px solid rgba(185,28,28,0.07)" }}>
                <div style={{ width:50, height:50, borderRadius:14, flexShrink:0,
                  background:"linear-gradient(135deg,#fff7ed,#fde68a)",
                  display:"flex", alignItems:"center", justifyContent:"center" }}>
                  <span style={{ fontSize:22 }}>⭐</span>
                </div>
                <div>
                  <div className="hindi-title" style={{ fontSize:16, fontWeight:800, color:"#1f2937" }}>{n.hi}</div>
                  <div className="hindi-body" style={{ fontSize:11, color:"#6b7280" }}>
                    {n.en} · स्वामी: {n.lord} · देवता: {n.deity}
                  </div>
                </div>
              </div>

              <div style={{ marginBottom:10 }}>
                <div className="hindi-title" style={{ fontSize:12, fontWeight:700, color:"#7f1d1d", marginBottom:6 }}>
                  📝 नाम के अक्षर (नाम राशि):
                </div>
                <div style={{ display:"flex", gap:6, flexWrap:"wrap" }}>
                  {n.syllables.map((s, i) => (
                    <span key={i} style={{ padding:"6px 14px", borderRadius:99, fontSize:14, fontWeight:800,
                      background:"linear-gradient(135deg,#7f1d1d,#ea580c)", color:"#fff" }}
                      className="hindi-title">{s}</span>
                  ))}
                </div>
              </div>

              <div>
                <div className="hindi-title" style={{ fontSize:12, fontWeight:700, color:"#7f1d1d", marginBottom:8 }}>
                  {gender==="boy" ? "👦 लड़कों के नाम:" : "👧 लड़कियों के नाम:"}
                </div>
                <div style={{ display:"flex", gap:8, flexWrap:"wrap" }}>
                  {(gender==="boy" ? n.boy : n.girl).map((name, i) => (
                    <span key={i} style={{ padding:"6px 14px", borderRadius:99, fontSize:12, fontWeight:700,
                      background:"#fff7ed", color:"#7f1d1d",
                      border:"1px solid rgba(127,29,29,0.15)" }}
                      className="hindi-body">{name}</span>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Nakshatra grid */}
          <div style={{ background:"#fff", borderRadius:20, padding:16, marginBottom:16,
            border:"1px solid rgba(185,28,28,0.08)", boxShadow:"0 2px 12px rgba(180,60,0,0.07)" }}>
            <h2 className="hindi-title" style={{ color:"#7f1d1d", fontSize:14, fontWeight:700, marginBottom:12 }}>
              🌟 27 नक्षत्र — नाम चुनें
            </h2>
            <div style={{ display:"flex", flexDirection:"column", gap:0 }}>
              {filtered.map((nk, i) => (
                <button key={i} onClick={()=>setSelected(NAKSHATRAS.indexOf(nk))}
                  style={{ display:"flex", alignItems:"center", justifyContent:"space-between",
                    padding:"10px 4px", border:"none", cursor:"pointer", textAlign:"left",
                    borderBottom:i<filtered.length-1?"1px solid rgba(185,28,28,0.05)":"none",
                    background: selected===NAKSHATRAS.indexOf(nk) ? "rgba(127,29,29,0.06)" : "transparent",
                    borderRadius: selected===NAKSHATRAS.indexOf(nk) ? 10 : 0 }}>
                  <div style={{ display:"flex", alignItems:"center", gap:8 }}>
                    <span style={{ width:24, height:24, borderRadius:"50%", background:"linear-gradient(135deg,#fff7ed,#fde68a)",
                      display:"inline-flex", alignItems:"center", justifyContent:"center",
                      fontSize:10, fontWeight:800, color:"#7f1d1d", flexShrink:0 }}
                      className="hindi-body">{NAKSHATRAS.indexOf(nk)+1}</span>
                    <div>
                      <div className="hindi-body" style={{ fontSize:13, fontWeight:700, color:"#1f2937" }}>{nk.hi}</div>
                      <div style={{ fontSize:10, color:"#9ca3af" }}>{nk.en}</div>
                    </div>
                  </div>
                  <div style={{ display:"flex", gap:4 }}>
                    {nk.syllables.slice(0,3).map((s, j) => (
                      <span key={j} style={{ padding:"2px 8px", borderRadius:99, fontSize:11, fontWeight:700,
                        background:"rgba(127,29,29,0.08)", color:"#7f1d1d" }}
                        className="hindi-body">{s}</span>
                    ))}
                  </div>
                </button>
              ))}
            </div>
          </div>

          <div style={{ background:"linear-gradient(135deg,#fff7ed,#fef3c7)", borderRadius:16,
            padding:16, border:"1px solid rgba(185,28,28,0.12)", textAlign:"center" }}>
            <div className="hindi-title" style={{ color:"#7f1d1d", fontSize:14, fontWeight:700, marginBottom:4 }}>
              👶 नामकरण संस्कार
            </div>
            <p className="hindi-body" style={{ fontSize:11, color:"#6b7280", marginBottom:12 }}>
              बच्चे के जन्म नक्षत्र के अनुसार शुभ नामकरण संस्कार मुहूर्त जानें
            </p>
            <button onClick={()=>navigate("/?chat=1")}
              style={{ width:"100%", padding:"12px 0", borderRadius:10, border:"none", cursor:"pointer",
                background:"linear-gradient(135deg,#7f1d1d,#ea580c)", color:"#fff",
                fontSize:13, fontWeight:700 }} className="hindi-title">
              🤖 AI आचार्य से नामकरण मुहूर्त पूछें →
            </button>
          </div>
        <RelatedLinks exclude={["/baby-names"]} limit={6} />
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
