import { useState } from "react";
import { useLocation } from "wouter";
import { ArrowLeft } from "lucide-react";
import { useMeta } from "@/hooks/useMeta";

const DEVANAGARI_NUMS: Record<number, string> = { 1:"१",2:"२",3:"३",4:"४",5:"५",6:"६",7:"७",8:"८",9:"९" };

const NUM_DATA: Record<number, { title: string; devta: string; mantra: string; rashi: string; color: string; traits: string[]; career: string; lucky: string; upay: string }> = {
  1: { title: "सूर्य अंक", devta: "सूर्य देव", mantra: "ॐ ह्रां ह्रीं ह्रौं सः सूर्याय नमः", rashi: "सिंह", color: "#f97316", traits: ["नेतृत्व","आत्मविश्वास","महत्वाकांक्षा","स्वतंत्रता"], career: "राजनीति, प्रशासन, CEO, उद्यमी", lucky: "रविवार, सोने का रंग, माणिक्य", upay: "प्रतिदिन सूर्य को जल दें। तांबे का सिक्का बहते जल में डालें।" },
  2: { title: "चंद्र अंक", devta: "चंद्र देव", mantra: "ॐ श्रां श्रीं श्रौं सः चंद्राय नमः", rashi: "कर्क", color: "#6366f1", traits: ["संवेदनशीलता","कल्पनाशक्ति","सहयोग","भावुकता"], career: "कला, कविता, नर्सिंग, मनोविज्ञान", lucky: "सोमवार, सफेद रंग, मोती", upay: "सोमवार व्रत रखें। चंद्रोदय पर दूध का अर्घ्य दें।" },
  3: { title: "गुरु अंक", devta: "बृहस्पति", mantra: "ॐ ग्रां ग्रीं ग्रौं सः गुरवे नमः", rashi: "धनु-मीन", color: "#f59e0b", traits: ["रचनात्मकता","आशावाद","ज्ञान","उत्साह"], career: "शिक्षा, लेखन, धर्म, न्यायपालिका", lucky: "गुरुवार, पीला रंग, पुखराज", upay: "गुरुवार को पीले वस्त्र पहनें। केले का दान करें।" },
  4: { title: "राहु अंक", devta: "राहु", mantra: "ॐ भ्रां भ्रीं भ्रौं सः राहवे नमः", rashi: "कुंभ", color: "#374151", traits: ["व्यावहारिकता","मेहनत","अनुशासन","स्थिरता"], career: "इंजीनियरिंग, वास्तुकला, बैंकिंग, IT", lucky: "शनिवार, नीला रंग, गोमेद", upay: "शनिवार को काले तिल का दान करें। राहु मंत्र 108 बार जपें।" },
  5: { title: "बुध अंक", devta: "बुध देव", mantra: "ॐ ब्रां ब्रीं ब्रौं सः बुधाय नमः", rashi: "मिथुन-कन्या", color: "#16a34a", traits: ["बुद्धिमत्ता","संचार","अनुकूलनशीलता","यात्रा"], career: "व्यापार, पत्रकारिता, बिक्री, मीडिया", lucky: "बुधवार, हरा रंग, पन्ना", upay: "बुधवार को हरी मूंग का दान करें। बुध यंत्र धारण करें।" },
  6: { title: "शुक्र अंक", devta: "शुक्र देव", mantra: "ॐ द्रां द्रीं द्रौं सः शुक्राय नमः", rashi: "वृषभ-तुला", color: "#ec4899", traits: ["सौंदर्यबोध","प्रेम","कला","विलासिता"], career: "फैशन, संगीत, अभिनय, ज्वेलरी", lucky: "शुक्रवार, सफेद-गुलाबी, हीरा", upay: "शुक्रवार को लाल फूल चढ़ाएं। सफेद वस्त्र पहनें।" },
  7: { title: "केतु अंक", devta: "केतु", mantra: "ॐ स्रां स्रीं स्रौं सः केतवे नमः", rashi: "मीन", color: "#7c3aed", traits: ["आध्यात्मिकता","अंतर्ज्ञान","रहस्यवाद","शोध"], career: "अनुसंधान, ध्यान, रहस्य विज्ञान, दर्शन", lucky: "मंगलवार, ग्रे रंग, लहसुनिया", upay: "केतु मंत्र जपें। गाय को भोजन खिलाएं।" },
  8: { title: "शनि अंक", devta: "शनि देव", mantra: "ॐ प्रां प्रीं प्रौं सः शनिचराय नमः", rashi: "मकर-कुंभ", color: "#1f2937", traits: ["दृढ़ता","सफलता","न्याय","कर्म"], career: "कानून, राजनीति, खनन, भारी उद्योग", lucky: "शनिवार, काला-नीला रंग, नीलम", upay: "शनिवार व्रत रखें। काले तिल दान करें। शनि चालीसा पढ़ें।" },
  9: { title: "मंगल अंक", devta: "मंगल देव", mantra: "ॐ क्रां क्रीं क्रौं सः भौमाय नमः", rashi: "मेष-वृश्चिक", color: "#dc2626", traits: ["साहस","ऊर्जा","नेतृत्व","खेल"], career: "सेना, पुलिस, खेल, सर्जरी", lucky: "मंगलवार, लाल रंग, मूंगा", upay: "मंगलवार हनुमान चालीसा पढ़ें। लाल मसूर दान करें।" },
};

function reduceToSingle(n: number): number {
  while (n > 9) { n = String(n).split("").reduce((a, d) => a + Number(d), 0); }
  return n;
}

function calcMulank(dob: string): number {
  if (!dob) return 0;
  const d = new Date(dob).getDate();
  return reduceToSingle(d);
}

function calcBhagyank(dob: string): number {
  if (!dob) return 0;
  const sum = dob.replace(/-/g, "").split("").reduce((a, d) => a + Number(d), 0);
  return reduceToSingle(sum);
}

function calcNamank(name: string): number {
  const MAP: Record<string, number> = {
    A:1,I:1,J:1,Q:1,Y:1, B:2,K:2,R:2, C:3,G:3,L:3,S:3, D:4,M:4,T:4, E:5,H:5,N:5,X:5,
    U:6,V:6,W:6, O:7,Z:7, F:8,P:8, a:1,i:1,j:1,q:1,y:1,b:2,k:2,r:2,c:3,g:3,l:3,s:3,
    d:4,m:4,t:4,e:5,h:5,n:5,x:5,u:6,v:6,w:6,o:7,z:7,f:8,p:8,
  };
  if (!name.trim()) return 0;
  const sum = name.toUpperCase().split("").reduce((a, c) => a + (MAP[c] || 0), 0);
  return reduceToSingle(sum);
}

export default function Numerology() {
  useMeta(
    "Numerology in Hindi — अंकज्योतिष | मूलांक | भाग्यांक | Sankatharan",
    "Numerology in Hindi — जन्म तिथि से मूलांक, भाग्यांक और नामांक निकालें। Vedic अंकज्योतिष से करियर, प्रेम और भाग्य जानें। Free।"
  );
  const [, navigate] = useLocation();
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
              <div className="hindi-title" style={{ color: "#7f1d1d", fontWeight: 700, fontSize: 15 }}>अंकज्योतिष</div>
              <div style={{ fontSize: 9, color: "#ea580c", textTransform: "uppercase", letterSpacing: "0.05em" }}>Numerology Calculator</div>
            </div>
          </div>
        </header>

        <div style={{ padding: 16 }}>

          {/* Hero */}
          <div style={{ background: "linear-gradient(135deg,#4f46e5,#7c3aed,#7f1d1d)", borderRadius: 24, padding: "22px 20px", marginBottom: 16, textAlign: "center", position: "relative", overflow: "hidden" }}>
            <div style={{ position: "absolute", right: 16, top: 12, fontSize: 52, opacity: 0.1, fontFamily: "'Noto Serif Devanagari',serif" }}>ॐ</div>
            <div style={{ fontSize: 44, marginBottom: 10 }}>🔢</div>
            <h1 className="hindi-title" style={{ color: "#fff", fontSize: 20, fontWeight: 900, marginBottom: 6 }}>अंकज्योतिष</h1>
            <p className="hindi-body" style={{ color: "rgba(255,255,255,0.85)", fontSize: 12, lineHeight: 1.7 }}>
              मूलांक, भाग्यांक और नामांक से<br />जानें अपनी संख्या का रहस्य
            </p>
            <div style={{ marginTop: 12, display: "flex", gap: 8, justifyContent: "center" }}>
              {["🔢 वैदिक पद्धति","✅ निःशुल्क"].map((t,i) => (
                <span key={i} className="hindi-body" style={{ background: "rgba(255,255,255,0.15)", borderRadius: 99, padding: "4px 12px", color: i===0?"#fbbf24":"#fff", fontSize: 10, fontWeight: 600, border: "1px solid rgba(255,255,255,0.2)" }}>{t}</span>
              ))}
            </div>
          </div>

          {/* Form */}
          <div style={card}>
            <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 16 }}>
              <div style={{ width: 3, height: 18, background: "linear-gradient(#4f46e5,#7f1d1d)", borderRadius: 2 }} />
              <h2 className="hindi-title" style={{ color: "#7f1d1d", fontSize: 14, fontWeight: 700 }}>जानकारी भरें</h2>
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              <div>
                <label className="hindi-body" style={{ fontSize: 11, color: "#6b7280", display: "block", marginBottom: 4 }}>👤 पूरा नाम (अंग्रेजी में)</label>
                <input value={name} onChange={e => { setName(e.target.value); setResult(null); }} placeholder="Full Name in English" style={inp} />
              </div>
              <div>
                <label className="hindi-body" style={{ fontSize: 11, color: "#6b7280", display: "block", marginBottom: 4 }}>📅 जन्म तिथि</label>
                <input type="date" value={dob} onChange={e => { setDob(e.target.value); setResult(null); }} style={inp} />
              </div>
            </div>
            <button onClick={calculate} disabled={!dob && !name.trim()}
              className="hindi-title"
              style={{ width: "100%", marginTop: 16, padding: 14, border: "none", borderRadius: 14, background: (!dob && !name.trim()) ? "#d1d5db" : "linear-gradient(135deg,#4f46e5,#7f1d1d)", color: "#fff", fontSize: 15, fontWeight: 900, cursor: (!dob && !name.trim()) ? "not-allowed" : "pointer", boxShadow: (!dob && !name.trim()) ? "none" : "0 4px 20px rgba(79,70,229,0.35)" }}>
              🔢 अंक निकालें
            </button>
          </div>

          {/* Results */}
          {result && (
            <>
              {/* Three number cards */}
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 10, marginBottom: 14 }}>
                {[
                  { label: "मूलांक", num: result.mulank, sub: "जन्म तारीख से", icon: "🌟" },
                  { label: "भाग्यांक", num: result.bhagyank, sub: "पूर्ण जन्म तिथि से", icon: "🍀" },
                  ...(name.trim() ? [{ label: "नामांक", num: result.namank, sub: "नाम से", icon: "📝" }] : [{ label: "नामांक", num: 0, sub: "नाम दर्ज करें", icon: "📝" }]),
                ].map(({ label, num, sub, icon }) => {
                  const d = NUM_DATA[num];
                  return (
                    <div key={label} style={{ background: d ? d.color + "15" : "#f9fafb", borderRadius: 16, padding: "14px 10px", textAlign: "center", border: `1.5px solid ${d ? d.color + "33" : "#e5e7eb"}` }}>
                      <div style={{ fontSize: 20 }}>{icon}</div>
                      <div style={{ fontSize: 36, fontWeight: 900, color: d?.color || "#9ca3af", lineHeight: 1, margin: "6px 0" }}>
                        {num > 0 ? DEVANAGARI_NUMS[num] : "?"}
                      </div>
                      <div className="hindi-body" style={{ fontSize: 10, fontWeight: 700, color: "#4b5563" }}>{label}</div>
                      <div style={{ fontSize: 9, color: "#9ca3af", marginTop: 2 }}>{sub}</div>
                    </div>
                  );
                })}
              </div>

              {/* Detail cards for each number */}
              {[
                { label: "मूलांक", num: result.mulank, icon: "🌟" },
                { label: "भाग्यांक", num: result.bhagyank, icon: "🍀" },
                ...(name.trim() ? [{ label: "नामांक", num: result.namank, icon: "📝" }] : []),
              ].map(({ label, num, icon }) => {
                const d = NUM_DATA[num];
                if (!d) return null;
                return (
                  <div key={label} style={{ ...card, borderLeft: `4px solid ${d.color}` }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 14 }}>
                      <div style={{ width: 44, height: 44, borderRadius: 12, background: d.color + "20", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 22, fontWeight: 900, color: d.color, flexShrink: 0 }}>
                        {DEVANAGARI_NUMS[num]}
                      </div>
                      <div>
                        <div className="hindi-title" style={{ fontSize: 14, fontWeight: 700, color: "#1f2937" }}>{icon} {label} — {DEVANAGARI_NUMS[num]}</div>
                        <div className="hindi-body" style={{ fontSize: 11, color: d.color, fontWeight: 600 }}>{d.title} · {d.devta}</div>
                      </div>
                    </div>

                    {/* Traits */}
                    <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginBottom: 12 }}>
                      {d.traits.map(t => (
                        <span key={t} style={{ background: d.color + "15", color: d.color, borderRadius: 99, padding: "3px 10px", fontSize: 11, fontWeight: 600, border: `1px solid ${d.color}33` }}>{t}</span>
                      ))}
                    </div>

                    <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                      {[
                        { l: "💼 करियर", v: d.career },
                        { l: "🍀 शुभ", v: d.lucky },
                        { l: "📿 मंत्र", v: d.mantra },
                        { l: "🌿 उपाय", v: d.upay },
                      ].map(({ l, v }) => (
                        <div key={l} style={{ background: "#f9fafb", borderRadius: 10, padding: "8px 12px" }}>
                          <div style={{ fontSize: 10, color: "#9ca3af", marginBottom: 2 }}>{l}</div>
                          <div className="hindi-body" style={{ fontSize: 12, color: "#374151", lineHeight: 1.7 }}>{v}</div>
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })}

              {/* Share */}
              <button onClick={() => {
                const txt = `🔢 *अंकज्योतिष — संकटहरण*\n\n${name ? `नाम: ${name}\n` : ""}${dob ? `जन्म तिथि: ${new Date(dob).toLocaleDateString("hi-IN")}\n` : ""}मूलांक: ${DEVANAGARI_NUMS[result.mulank]} (${NUM_DATA[result.mulank]?.title})\nभाग्यांक: ${DEVANAGARI_NUMS[result.bhagyank]} (${NUM_DATA[result.bhagyank]?.title})\n${name.trim() ? `नामांक: ${DEVANAGARI_NUMS[result.namank]} (${NUM_DATA[result.namank]?.title})\n` : ""}\n🔗 www.sankatharan.in`;
                window.open(`https://wa.me/?text=${encodeURIComponent(txt)}`, "_blank");
              }}
                className="hindi-body"
                style={{ width: "100%", padding: 13, border: "none", borderRadius: 14, background: "linear-gradient(135deg,#25d366,#128c7e)", color: "#fff", fontSize: 13, fontWeight: 700, cursor: "pointer" }}>
                📤 WhatsApp पर शेयर करें
              </button>
            </>
          )}

          {/* Info */}
          {!result && (
            <div style={{ ...card, background: "#f8fafc", textAlign: "center" }}>
              <div style={{ fontSize: 28, marginBottom: 10 }}>📖</div>
              <div className="hindi-title" style={{ color: "#7f1d1d", fontSize: 13, fontWeight: 700, marginBottom: 6 }}>तीन मुख्य अंक</div>
              <div style={{ display: "flex", flexDirection: "column", gap: 8, textAlign: "left" }}>
                {[
                  { t: "मूलांक", d: "जन्म तारीख (1-31) से एकल अंक निकाला जाता है। यह आपका मूल स्वभाव बताता है।" },
                  { t: "भाग्यांक", d: "पूरी जन्म तिथि (DD+MM+YYYY) के सभी अंकों का योग। यह आपका भाग्य बताता है।" },
                  { t: "नामांक", d: "नाम के प्रत्येक अक्षर की संख्यात्मक वैल्यू का योग। यह आपकी पहचान बताता है।" },
                ].map(({ t, d }) => (
                  <div key={t} style={{ background: "#fff", borderRadius: 12, padding: "10px 14px", border: "1px solid rgba(185,28,28,0.08)" }}>
                    <div className="hindi-title" style={{ fontSize: 12, color: "#7f1d1d", fontWeight: 700, marginBottom: 4 }}>{t}</div>
                    <div className="hindi-body" style={{ fontSize: 11, color: "#6b7280", lineHeight: 1.7 }}>{d}</div>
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
