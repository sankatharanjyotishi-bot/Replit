import { useState } from "react";
import { useLocation } from "wouter";
import { ArrowLeft } from "lucide-react";
import { useMeta } from "@/hooks/useMeta";
import { useLang } from "@/hooks/useLang";

const DEVANAGARI_NUMS: Record<number, string> = { 1:"१",2:"२",3:"३",4:"४",5:"५",6:"६",7:"७",8:"८",9:"९" };

// ─── Mantra Exception: mantra field = Sanskrit seed syllables — never translated ───
const NUM_DATA: Record<number, {
  titleHi: string; titleEn: string; devta: string;
  mantra: string; rashi: string; rashiEn: string; color: string;
  traitsHi: string[]; traitsEn: string[];
  careerHi: string; careerEn: string;
  luckyHi: string; luckyEn: string;
  upayHi: string; upayEn: string;
}> = {
  1: { titleHi: "सूर्य अंक", titleEn: "Sun Number", devta: "सूर्य देव", mantra: "ॐ ह्रां ह्रीं ह्रौं सः सूर्याय नमः", rashi: "सिंह", rashiEn: "Leo", color: "#f97316", traitsHi: ["नेतृत्व","आत्मविश्वास","महत्वाकांक्षा","स्वतंत्रता"], traitsEn: ["Leadership","Confidence","Ambition","Independence"], careerHi: "राजनीति, प्रशासन, CEO, उद्यमी", careerEn: "Politics, Administration, CEO, Entrepreneur", luckyHi: "रविवार, सोने का रंग, माणिक्य", luckyEn: "Sunday, Gold color, Ruby", upayHi: "प्रतिदिन सूर्य को जल दें। तांबे का सिक्का बहते जल में डालें।", upayEn: "Offer water to the Sun daily. Drop a copper coin in flowing water." },
  2: { titleHi: "चंद्र अंक", titleEn: "Moon Number", devta: "चंद्र देव", mantra: "ॐ श्रां श्रीं श्रौं सः चंद्राय नमः", rashi: "कर्क", rashiEn: "Cancer", color: "#6366f1", traitsHi: ["संवेदनशीलता","कल्पनाशक्ति","सहयोग","भावुकता"], traitsEn: ["Sensitivity","Imagination","Cooperation","Emotionality"], careerHi: "कला, कविता, नर्सिंग, मनोविज्ञान", careerEn: "Art, Poetry, Nursing, Psychology", luckyHi: "सोमवार, सफेद रंग, मोती", luckyEn: "Monday, White color, Pearl", upayHi: "सोमवार व्रत रखें। चंद्रोदय पर दूध का अर्घ्य दें।", upayEn: "Observe Monday fast. Offer milk to the Moon at moonrise." },
  3: { titleHi: "गुरु अंक", titleEn: "Jupiter Number", devta: "बृहस्पति", mantra: "ॐ ग्रां ग्रीं ग्रौं सः गुरवे नमः", rashi: "धनु-मीन", rashiEn: "Sagittarius-Pisces", color: "#f59e0b", traitsHi: ["रचनात्मकता","आशावाद","ज्ञान","उत्साह"], traitsEn: ["Creativity","Optimism","Wisdom","Enthusiasm"], careerHi: "शिक्षा, लेखन, धर्म, न्यायपालिका", careerEn: "Education, Writing, Religion, Judiciary", luckyHi: "गुरुवार, पीला रंग, पुखराज", luckyEn: "Thursday, Yellow color, Topaz", upayHi: "गुरुवार को पीले वस्त्र पहनें। केले का दान करें।", upayEn: "Wear yellow on Thursdays. Donate bananas." },
  4: { titleHi: "राहु अंक", titleEn: "Rahu Number", devta: "राहु", mantra: "ॐ भ्रां भ्रीं भ्रौं सः राहवे नमः", rashi: "कुंभ", rashiEn: "Aquarius", color: "#374151", traitsHi: ["व्यावहारिकता","मेहनत","अनुशासन","स्थिरता"], traitsEn: ["Practicality","Hard work","Discipline","Stability"], careerHi: "इंजीनियरिंग, वास्तुकला, बैंकिंग, IT", careerEn: "Engineering, Architecture, Banking, IT", luckyHi: "शनिवार, नीला रंग, गोमेद", luckyEn: "Saturday, Blue color, Hessonite", upayHi: "शनिवार को काले तिल का दान करें। राहु मंत्र 108 बार जपें।", upayEn: "Donate black sesame seeds on Saturday. Chant Rahu mantra 108 times." },
  5: { titleHi: "बुध अंक", titleEn: "Mercury Number", devta: "बुध देव", mantra: "ॐ ब्रां ब्रीं ब्रौं सः बुधाय नमः", rashi: "मिथुन-कन्या", rashiEn: "Gemini-Virgo", color: "#16a34a", traitsHi: ["बुद्धिमत्ता","संचार","अनुकूलनशीलता","यात्रा"], traitsEn: ["Intelligence","Communication","Adaptability","Travel"], careerHi: "व्यापार, पत्रकारिता, बिक्री, मीडिया", careerEn: "Business, Journalism, Sales, Media", luckyHi: "बुधवार, हरा रंग, पन्ना", luckyEn: "Wednesday, Green color, Emerald", upayHi: "बुधवार को हरी मूंग का दान करें। बुध यंत्र धारण करें।", upayEn: "Donate green moong on Wednesday. Wear a Mercury yantra." },
  6: { titleHi: "शुक्र अंक", titleEn: "Venus Number", devta: "शुक्र देव", mantra: "ॐ द्रां द्रीं द्रौं सः शुक्राय नमः", rashi: "वृषभ-तुला", rashiEn: "Taurus-Libra", color: "#ec4899", traitsHi: ["सौंदर्यबोध","प्रेम","कला","विलासिता"], traitsEn: ["Aesthetic sense","Love","Art","Luxury"], careerHi: "फैशन, संगीत, अभिनय, ज्वेलरी", careerEn: "Fashion, Music, Acting, Jewelry", luckyHi: "शुक्रवार, सफेद-गुलाबी, हीरा", luckyEn: "Friday, White-pink, Diamond", upayHi: "शुक्रवार को लाल फूल चढ़ाएं। सफेद वस्त्र पहनें।", upayEn: "Offer red flowers on Friday. Wear white clothes." },
  7: { titleHi: "केतु अंक", titleEn: "Ketu Number", devta: "केतु", mantra: "ॐ स्रां स्रीं स्रौं सः केतवे नमः", rashi: "मीन", rashiEn: "Pisces", color: "#7c3aed", traitsHi: ["आध्यात्मिकता","अंतर्ज्ञान","रहस्यवाद","शोध"], traitsEn: ["Spirituality","Intuition","Mysticism","Research"], careerHi: "अनुसंधान, ध्यान, रहस्य विज्ञान, दर्शन", careerEn: "Research, Meditation, Occult science, Philosophy", luckyHi: "मंगलवार, ग्रे रंग, लहसुनिया", luckyEn: "Tuesday, Grey color, Cat's Eye", upayHi: "केतु मंत्र जपें। गाय को भोजन खिलाएं।", upayEn: "Chant Ketu mantra. Feed a cow." },
  8: { titleHi: "शनि अंक", titleEn: "Saturn Number", devta: "शनि देव", mantra: "ॐ प्रां प्रीं प्रौं सः शनिचराय नमः", rashi: "मकर-कुंभ", rashiEn: "Capricorn-Aquarius", color: "#1f2937", traitsHi: ["दृढ़ता","सफलता","न्याय","कर्म"], traitsEn: ["Determination","Success","Justice","Karma"], careerHi: "कानून, राजनीति, खनन, भारी उद्योग", careerEn: "Law, Politics, Mining, Heavy industry", luckyHi: "शनिवार, काला-नीला रंग, नीलम", luckyEn: "Saturday, Black-blue, Blue Sapphire", upayHi: "शनिवार व्रत रखें। काले तिल दान करें। शनि चालीसा पढ़ें।", upayEn: "Observe Saturday fast. Donate black sesame. Read Shani Chalisa." },
  9: { titleHi: "मंगल अंक", titleEn: "Mars Number", devta: "मंगल देव", mantra: "ॐ क्रां क्रीं क्रौं सः भौमाय नमः", rashi: "मेष-वृश्चिक", rashiEn: "Aries-Scorpio", color: "#dc2626", traitsHi: ["साहस","ऊर्जा","नेतृत्व","खेल"], traitsEn: ["Courage","Energy","Leadership","Sports"], careerHi: "सेना, पुलिस, खेल, सर्जरी", careerEn: "Military, Police, Sports, Surgery", luckyHi: "मंगलवार, लाल रंग, मूंगा", luckyEn: "Tuesday, Red color, Red Coral", upayHi: "मंगलवार हनुमान चालीसा पढ़ें। लाल मसूर दान करें।", upayEn: "Read Hanuman Chalisa on Tuesday. Donate red lentils." },
};

function reduceToSingle(n: number): number {
  while (n > 9) { n = String(n).split("").reduce((a, d) => a + Number(d), 0); }
  return n;
}
function calcMulank(dob: string): number { if (!dob) return 0; return reduceToSingle(new Date(dob).getDate()); }
function calcBhagyank(dob: string): number { if (!dob) return 0; return reduceToSingle(dob.replace(/-/g, "").split("").reduce((a, d) => a + Number(d), 0)); }
function calcNamank(name: string): number {
  const MAP: Record<string, number> = {
    A:1,I:1,J:1,Q:1,Y:1, B:2,K:2,R:2, C:3,G:3,L:3,S:3, D:4,M:4,T:4, E:5,H:5,N:5,X:5,
    U:6,V:6,W:6, O:7,Z:7, F:8,P:8, a:1,i:1,j:1,q:1,y:1,b:2,k:2,r:2,c:3,g:3,l:3,s:3,
    d:4,m:4,t:4,e:5,h:5,n:5,x:5,u:6,v:6,w:6,o:7,z:7,f:8,p:8,
  };
  if (!name.trim()) return 0;
  return reduceToSingle(name.toUpperCase().split("").reduce((a, c) => a + (MAP[c] || 0), 0));
}

export default function Numerology() {
  useMeta(
    "अंकज्योतिष फ्री — Numerology in Hindi | मूलांक भाग्यांक | Sankatharan",
    "अंकज्योतिष फ्री — जन्म तिथि और नाम से मूलांक, भाग्यांक और नामांक जानें। Vedic Numerology in Hindi — करियर, प्रेम और भाग्य। Free online calculator।"
  );
  const [, navigate] = useLocation();
  const { tx } = useLang();
  const [name, setName] = useState("");
  const [dob, setDob] = useState("");
  const [result, setResult] = useState<{ mulank: number; bhagyank: number; namank: number } | null>(null);

  const calculate = () => {
    const m = calcMulank(dob);
    const b = calcBhagyank(dob);
    const nk = calcNamank(name);
    if (!m && !b && !nk) return;
    setResult({ mulank: m || 1, bhagyank: b || 1, namank: nk || 1 });
  };

  const inp: React.CSSProperties = {
    width: "100%", padding: "11px 14px", borderRadius: 12,
    border: "1.5px solid rgba(185,28,28,0.2)", fontSize: 13,
    background: "#fff", color: "#1f2937", outline: "none",
    fontFamily: "'Noto Sans Devanagari', sans-serif",
  };
  const card: React.CSSProperties = {
    background: "#fff", borderRadius: 20, padding: 18,
    border: "1px solid rgba(185,28,28,0.08)",
    boxShadow: "0 2px 16px rgba(180,60,0,0.08)", marginBottom: 14,
  };

  return (
    <div style={{ background: "#fff7ed", minHeight: "100vh", paddingBottom: 40 }}>
      <div style={{ maxWidth: 500, margin: "0 auto" }}>

        <header style={{ position: "sticky", top: 0, zIndex: 50, background: "#fff", borderBottom: "1px solid rgba(185,28,28,0.1)", boxShadow: "0 2px 8px rgba(180,60,0,0.06)" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12, padding: "12px 16px" }}>
            <button onClick={() => navigate("/")} style={{ background: "none", border: "none", cursor: "pointer", color: "#7f1d1d", padding: 4 }}>
              <ArrowLeft size={20} />
            </button>
            <div>
              <div className="hindi-title" style={{ color: "#7f1d1d", fontWeight: 700, fontSize: 15 }}>{tx("अंकज्योतिष", "Numerology")}</div>
              <div style={{ fontSize: 9, color: "#ea580c", textTransform: "uppercase", letterSpacing: "0.05em" }}>Numerology Calculator</div>
            </div>
          </div>
        </header>

        <div style={{ padding: 16 }}>

          {/* Hero */}
          <div style={{ background: "linear-gradient(135deg,#4f46e5,#7c3aed,#7f1d1d)", borderRadius: 24, padding: "22px 20px", marginBottom: 16, textAlign: "center", position: "relative", overflow: "hidden" }}>
            <div style={{ position: "absolute", right: 16, top: 12, fontSize: 52, opacity: 0.1, fontFamily: "'Noto Serif Devanagari',serif" }}>ॐ</div>
            <div style={{ fontSize: 44, marginBottom: 10 }}>🔢</div>
            <h1 className="hindi-title" style={{ color: "#fff", fontSize: 20, fontWeight: 900, marginBottom: 6 }}>{tx("अंकज्योतिष", "Numerology")}</h1>
            <p className="hindi-body" style={{ color: "rgba(255,255,255,0.85)", fontSize: 12, lineHeight: 1.7 }}>
              {tx("मूलांक, भाग्यांक और नामांक से", "From Mulank, Bhagyank & Namank")}<br />
              {tx("जानें अपनी संख्या का रहस्य", "discover the mystery of your numbers")}
            </p>
            <div style={{ marginTop: 12, display: "flex", gap: 8, justifyContent: "center" }}>
              {[[tx("🔢 वैदिक पद्धति", "🔢 Vedic Method"), "#fbbf24"], [tx("✅ निःशुल्क", "✅ Free"), "#fff"]].map(([t, col], i) => (
                <span key={i} className="hindi-body" style={{ background: "rgba(255,255,255,0.15)", borderRadius: 99, padding: "4px 12px", color: col, fontSize: 10, fontWeight: 600, border: "1px solid rgba(255,255,255,0.2)" }}>{t}</span>
              ))}
            </div>
          </div>

          {/* Form */}
          <div style={card}>
            <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 16 }}>
              <div style={{ width: 3, height: 18, background: "linear-gradient(#4f46e5,#7f1d1d)", borderRadius: 2 }} />
              <h2 className="hindi-title" style={{ color: "#7f1d1d", fontSize: 14, fontWeight: 700 }}>{tx("जानकारी भरें", "Enter your details")}</h2>
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              <div>
                <label className="hindi-body" style={{ fontSize: 11, color: "#6b7280", display: "block", marginBottom: 4 }}>👤 {tx("पूरा नाम (अंग्रेजी में)", "Full Name (in English)")}</label>
                <input value={name} onChange={e => { setName(e.target.value); setResult(null); }} placeholder="Full Name in English" style={inp} />
              </div>
              <div>
                <label className="hindi-body" style={{ fontSize: 11, color: "#6b7280", display: "block", marginBottom: 4 }}>📅 {tx("जन्म तिथि", "Date of Birth")}</label>
                <input type="date" value={dob} onChange={e => { setDob(e.target.value); setResult(null); }} style={inp} />
              </div>
            </div>
            <button onClick={calculate} disabled={!dob && !name.trim()}
              className="hindi-title"
              style={{ width: "100%", marginTop: 16, padding: 14, border: "none", borderRadius: 14, background: (!dob && !name.trim()) ? "#d1d5db" : "linear-gradient(135deg,#4f46e5,#7f1d1d)", color: "#fff", fontSize: 15, fontWeight: 900, cursor: (!dob && !name.trim()) ? "not-allowed" : "pointer", boxShadow: (!dob && !name.trim()) ? "none" : "0 4px 20px rgba(79,70,229,0.35)" }}>
              🔢 {tx("अंक निकालें", "Calculate Numbers")}
            </button>
          </div>

          {/* Results */}
          {result && (
            <>
              {/* Three number cards */}
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 10, marginBottom: 14 }}>
                {[
                  { labelHi: "मूलांक", labelEn: "Mulank", num: result.mulank, subHi: "जन्म तारीख से", subEn: "From birth date", icon: "🌟" },
                  { labelHi: "भाग्यांक", labelEn: "Bhagyank", num: result.bhagyank, subHi: "पूर्ण जन्म तिथि से", subEn: "Full date of birth", icon: "🍀" },
                  ...(name.trim()
                    ? [{ labelHi: "नामांक", labelEn: "Namank", num: result.namank, subHi: "नाम से", subEn: "From name", icon: "📝" }]
                    : [{ labelHi: "नामांक", labelEn: "Namank", num: 0, subHi: "नाम दर्ज करें", subEn: "Enter name", icon: "📝" }]),
                ].map(({ labelHi, labelEn, num, subHi, subEn, icon }) => {
                  const d = NUM_DATA[num];
                  return (
                    <div key={labelHi} style={{ background: d ? d.color + "15" : "#f9fafb", borderRadius: 16, padding: "14px 10px", textAlign: "center", border: `1.5px solid ${d ? d.color + "33" : "#e5e7eb"}` }}>
                      <div style={{ fontSize: 20 }}>{icon}</div>
                      <div style={{ fontSize: 36, fontWeight: 900, color: d?.color || "#9ca3af", lineHeight: 1, margin: "6px 0" }}>
                        {num > 0 ? DEVANAGARI_NUMS[num] : "?"}
                      </div>
                      <div className="hindi-body" style={{ fontSize: 10, fontWeight: 700, color: "#4b5563" }}>{tx(labelHi, labelEn)}</div>
                      <div style={{ fontSize: 9, color: "#9ca3af", marginTop: 2 }}>{tx(subHi, subEn)}</div>
                    </div>
                  );
                })}
              </div>

              {/* Detail cards for each number */}
              {[
                { labelHi: "मूलांक", labelEn: "Mulank", num: result.mulank, icon: "🌟" },
                { labelHi: "भाग्यांक", labelEn: "Bhagyank", num: result.bhagyank, icon: "🍀" },
                ...(name.trim() ? [{ labelHi: "नामांक", labelEn: "Namank", num: result.namank, icon: "📝" }] : []),
              ].map(({ labelHi, labelEn, num, icon }) => {
                const d = NUM_DATA[num];
                if (!d) return null;
                return (
                  <div key={labelHi} style={{ ...card, borderLeft: `4px solid ${d.color}` }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 14 }}>
                      <div style={{ width: 44, height: 44, borderRadius: 12, background: d.color + "20", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 22, fontWeight: 900, color: d.color, flexShrink: 0 }}>
                        {DEVANAGARI_NUMS[num]}
                      </div>
                      <div>
                        <div className="hindi-title" style={{ fontSize: 14, fontWeight: 700, color: "#1f2937" }}>{icon} {tx(labelHi, labelEn)} — {DEVANAGARI_NUMS[num]}</div>
                        <div className="hindi-body" style={{ fontSize: 11, color: d.color, fontWeight: 600 }}>{tx(d.titleHi, d.titleEn)} · {d.devta}</div>
                      </div>
                    </div>

                    {/* Traits */}
                    <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginBottom: 12 }}>
                      {d.traitsHi.map((t, i) => (
                        <span key={t} style={{ background: d.color + "15", color: d.color, borderRadius: 99, padding: "3px 10px", fontSize: 11, fontWeight: 600, border: `1px solid ${d.color}33` }}>{tx(t, d.traitsEn[i])}</span>
                      ))}
                    </div>

                    <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                      {[
                        { lHi: "💼 करियर", lEn: "💼 Career", v: tx(d.careerHi, d.careerEn) },
                        { lHi: "🍀 शुभ", lEn: "🍀 Lucky", v: tx(d.luckyHi, d.luckyEn) },
                        { lHi: "📿 मंत्र", lEn: "📿 Mantra", v: d.mantra },
                        { lHi: "🌿 उपाय", lEn: "🌿 Remedy", v: tx(d.upayHi, d.upayEn) },
                      ].map(({ lHi, lEn, v }) => (
                        <div key={lHi} style={{ background: "#f9fafb", borderRadius: 10, padding: "8px 12px" }}>
                          <div style={{ fontSize: 10, color: "#9ca3af", marginBottom: 2 }}>{tx(lHi, lEn)}</div>
                          <div className="hindi-body" style={{ fontSize: 12, color: "#374151", lineHeight: 1.7 }}>{v}</div>
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })}

              {/* Share */}
              <button onClick={() => {
                const txt = `🔢 *${tx("अंकज्योतिष — संकटहरण", "Numerology — Sankatharan")}*\n\n${name ? `${tx("नाम", "Name")}: ${name}\n` : ""}${dob ? `${tx("जन्म तिथि", "DOB")}: ${new Date(dob).toLocaleDateString("en-IN")}\n` : ""}${tx("मूलांक", "Mulank")}: ${DEVANAGARI_NUMS[result.mulank]} (${tx(NUM_DATA[result.mulank]?.titleHi, NUM_DATA[result.mulank]?.titleEn)})\n${tx("भाग्यांक", "Bhagyank")}: ${DEVANAGARI_NUMS[result.bhagyank]} (${tx(NUM_DATA[result.bhagyank]?.titleHi, NUM_DATA[result.bhagyank]?.titleEn)})\n${name.trim() ? `${tx("नामांक", "Namank")}: ${DEVANAGARI_NUMS[result.namank]} (${tx(NUM_DATA[result.namank]?.titleHi, NUM_DATA[result.namank]?.titleEn)})\n` : ""}\n🔗 www.sankatharan.in`;
                window.open(`https://wa.me/?text=${encodeURIComponent(txt)}`, "_blank");
              }}
                className="hindi-body"
                style={{ width: "100%", padding: 13, border: "none", borderRadius: 14, background: "linear-gradient(135deg,#25d366,#128c7e)", color: "#fff", fontSize: 13, fontWeight: 700, cursor: "pointer" }}>
                📤 {tx("WhatsApp पर शेयर करें", "Share on WhatsApp")}
              </button>
            </>
          )}

          {/* Info */}
          {!result && (
            <div style={{ ...card, background: "#f8fafc", textAlign: "center" }}>
              <div style={{ fontSize: 28, marginBottom: 10 }}>📖</div>
              <div className="hindi-title" style={{ color: "#7f1d1d", fontSize: 13, fontWeight: 700, marginBottom: 6 }}>{tx("तीन मुख्य अंक", "Three Key Numbers")}</div>
              <div style={{ display: "flex", flexDirection: "column", gap: 8, textAlign: "left" }}>
                {[
                  { tHi: "मूलांक", tEn: "Mulank", dHi: "जन्म तारीख (1-31) से एकल अंक निकाला जाता है। यह आपका मूल स्वभाव बताता है।", dEn: "A single digit derived from your birth day (1–31). It reveals your core nature." },
                  { tHi: "भाग्यांक", tEn: "Bhagyank", dHi: "पूरी जन्म तिथि (DD+MM+YYYY) के सभी अंकों का योग। यह आपका भाग्य बताता है।", dEn: "Sum of all digits in your full birth date (DD+MM+YYYY). It reveals your destiny." },
                  { tHi: "नामांक", tEn: "Namank", dHi: "नाम के प्रत्येक अक्षर की संख्यात्मक वैल्यू का योग। यह आपकी पहचान बताता है।", dEn: "Sum of the numeric values of each letter in your name. It reveals your identity." },
                ].map(({ tHi, tEn, dHi, dEn }) => (
                  <div key={tHi} style={{ background: "#fff", borderRadius: 12, padding: "10px 14px", border: "1px solid rgba(185,28,28,0.08)" }}>
                    <div className="hindi-title" style={{ fontSize: 12, color: "#7f1d1d", fontWeight: 700, marginBottom: 4 }}>{tx(tHi, tEn)}</div>
                    <div className="hindi-body" style={{ fontSize: 11, color: "#6b7280", lineHeight: 1.7 }}>{tx(dHi, dEn)}</div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
