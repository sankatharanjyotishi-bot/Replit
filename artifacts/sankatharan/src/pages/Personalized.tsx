import { useState, useRef } from "react";
import { useLocation } from "wouter";
import { useLang } from "../hooks/useLang";
import { ArrowLeft, ArrowRight, Sparkles, User, CheckCircle2 } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import LocationAutocomplete from "../components/LocationAutocomplete";

const RASHIS = ["मेष","वृषभ","मिथुन","कर्क","सिंह","कन्या","तुला","वृश्चिक","धनु","मकर","कुंभ","मीन"];

interface FormData {
  name: string;
  dob: string;
  tob: string;
  pob: string;
  rashi: string;
  gender: string;
}

async function createConversation(title: string, token: string): Promise<{ id: number }> {
  const res = await fetch("/api/openai/conversations", {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
    body: JSON.stringify({ title }),
  });
  return res.json();
}

async function* streamMessage(conversationId: number, content: string, token: string): AsyncGenerator<string> {
  const res = await fetch(`/api/openai/conversations/${conversationId}/messages`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
    body: JSON.stringify({ content }),
  });
  if (!res.body) return;
  const reader = res.body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });
    const lines = buffer.split("\n");
    buffer = lines.pop() ?? "";
    for (const line of lines) {
      if (!line.startsWith("data: ")) continue;
      try {
        const json = JSON.parse(line.slice(6));
        if (json.content) yield json.content as string;
        if (json.done) return;
      } catch { /* skip */ }
    }
  }
}

function buildPrompt(f: FormData): string {
  const dobFmt = f.dob ? new Date(f.dob).toLocaleDateString("hi-IN", { day: "numeric", month: "long", year: "numeric" }) : "अज्ञात";
  return `आप एक अनुभवी वैदिक ज्योतिषाचार्य हैं। निम्नलिखित जन्म विवरण के आधार पर विस्तृत व्यक्तिगत राशिफल हिंदी में दें:

नाम: ${f.name || "जातक"}
जन्म तिथि: ${dobFmt}
जन्म समय: ${f.tob || "अज्ञात"}
जन्म स्थान: ${f.pob || "भारत"}
राशि: ${f.rashi || "अज्ञात"}
लिंग: ${f.gender === "male" ? "पुरुष" : f.gender === "female" ? "महिला" : "अन्य"}

कृपया निम्नलिखित पर विस्तृत जानकारी दें:
1. 🌟 व्यक्तित्व विश्लेषण — चरित्र, स्वभाव, विशेषताएं
2. 💼 करियर और व्यवसाय — 2024-25 की संभावनाएं
3. 💕 प्रेम और वैवाहिक जीवन — संबंध, विवाह योग
4. 💰 आर्थिक स्थिति — धन लाभ, निवेश सुझाव
5. 🏥 स्वास्थ्य — ध्यान देने योग्य बातें
6. 🍀 शुभ अवधि — आने वाले महीनों में अच्छा समय
7. 🌿 उपाय — 3 विशेष उपाय जो इन्हें करने चाहिए
8. 📿 विशेष मंत्र — इनके लिए उपयुक्त मंत्र

सकारात्मक और शिक्षाप्रद दृष्टिकोण से उत्तर दें। डर न दिखाएं।`;
}

const STEPS = [
  { label: "परिचय",   icon: "👤" },
  { label: "जन्म",    icon: "🌍" },
  { label: "राशिफल", icon: "🔯" },
];

export default function Personalized() {
  const [, navigate] = useLocation();
  const { tx } = useLang();
  const { user, token } = useAuth();
  const [step, setStep] = useState(0);
  const [form, setForm] = useState<FormData>({ name: "", dob: "", tob: "", pob: "", rashi: "", gender: "" });
  const [pobVerified, setPobVerified] = useState(false);
  const [result, setResult] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const resultRef = useRef<HTMLDivElement>(null);

  const set = (k: keyof FormData) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
    setForm(f => ({ ...f, [k]: e.target.value }));
  const setVal = (k: keyof FormData, v: string) =>
    setForm(f => ({ ...f, [k]: v }));

  const goNext = () => {
    setError("");
    if (step === 0 && !form.dob) { setError("जन्म तिथि आवश्यक है"); return; }
    if (step === 1 && !form.rashi) { setError("कृपया राशि चुनें"); return; }
    setStep(s => s + 1);
  };

  const handleSubmit = async () => {
    if (!user || !token) { navigate("/login"); return; }
    if (!form.rashi) { setError("कृपया राशि चुनें"); return; }
    setError("");
    setLoading(true);
    setResult("");
    try {
      const conv = await createConversation(`${form.name || "जातक"} का व्यक्तिगत राशिफल`, token);
      let full = "";
      for await (const chunk of streamMessage(conv.id, buildPrompt(form), token)) {
        full += chunk;
        setResult(full);
        resultRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
      }
    } catch {
      setError("कुछ गड़बड़ हुई। कृपया दोबारा कोशिश करें।");
    } finally {
      setLoading(false);
    }
  };

  const inputStyle: React.CSSProperties = {
    width: "100%", padding: "13px 14px", borderRadius: 12,
    border: "1.5px solid rgba(185,28,28,0.2)",
    fontSize: 13, background: "#fff", color: "#1f2937", outline: "none",
    fontFamily: "'Noto Sans Devanagari', sans-serif",
    boxSizing: "border-box",
  };

  const card: React.CSSProperties = {
    background: "#fff", borderRadius: 20, padding: 20,
    border: "1px solid rgba(185,28,28,0.08)",
    boxShadow: "0 2px 16px rgba(180,60,0,0.08)", marginBottom: 14,
  };

  return (
    <div style={{ background: "#fff7ed", minHeight: "100vh", paddingBottom: 40 }}>
      <div style={{ maxWidth: 500, margin: "0 auto" }}>

        {/* Header */}
        <header style={{ position: "sticky", top: 0, zIndex: 50, background: "#fff", borderBottom: "1px solid rgba(185,28,28,0.1)", boxShadow: "0 2px 8px rgba(180,60,0,0.06)" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12, padding: "12px 16px" }}>
            <button
              onClick={() => step > 0 && !result ? setStep(s => s - 1) : navigate("/")}
              style={{ background: "none", border: "none", cursor: "pointer", color: "#7f1d1d", padding: 4 }}
              aria-label="वापस"
            >
              <ArrowLeft size={20} />
            </button>
            <div style={{ flex: 1 }}>
              <div className="hindi-title" style={{ color: "#7f1d1d", fontWeight: 700, fontSize: 15 }}>
                {tx("व्यक्तिगत राशिफल", "Personalized Horoscope")}
              </div>
              <div style={{ fontSize: 9, color: "#ea580c", textTransform: "uppercase", letterSpacing: "0.05em" }}>
                AI Personalized Horoscope
              </div>
            </div>
            {/* Step counter */}
            {!result && (
              <div className="hindi-body" style={{ fontSize: 11, color: "#9ca3af" }}>
                चरण {step + 1}/{STEPS.length}
              </div>
            )}
          </div>

          {/* Progress bar */}
          {!result && (
            <div style={{ height: 3, background: "#f3f4f6" }}>
              <div style={{
                height: "100%",
                width: `${((step + 1) / STEPS.length) * 100}%`,
                background: "linear-gradient(90deg,#7f1d1d,#ea580c)",
                transition: "width 0.3s ease",
                borderRadius: "0 99px 99px 0",
              }} />
            </div>
          )}
        </header>

        <div style={{ padding: 16 }}>

          {/* Step indicators */}
          {!result && (
            <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 0, marginBottom: 20 }}>
              {STEPS.map((s, i) => (
                <div key={i} style={{ display: "flex", alignItems: "center" }}>
                  <div style={{
                    display: "flex", flexDirection: "column", alignItems: "center", gap: 4,
                  }}>
                    <div style={{
                      width: 36, height: 36, borderRadius: "50%",
                      background: i < step ? "linear-gradient(135deg,#7f1d1d,#ea580c)"
                        : i === step ? "#fff" : "#f3f4f6",
                      border: i === step ? "2.5px solid #b91c1c" : "none",
                      display: "flex", alignItems: "center", justifyContent: "center",
                      fontSize: i < step ? 16 : 18,
                      boxShadow: i === step ? "0 2px 10px rgba(185,28,28,0.25)" : "none",
                      transition: "all 0.3s",
                    }}>
                      {i < step ? <CheckCircle2 size={16} color="#fff" /> : s.icon}
                    </div>
                    <span className="hindi-body" style={{
                      fontSize: 10, color: i === step ? "#7f1d1d" : "#9ca3af",
                      fontWeight: i === step ? 600 : 400,
                    }}>{s.label}</span>
                  </div>
                  {i < STEPS.length - 1 && (
                    <div style={{
                      width: 48, height: 2,
                      background: i < step ? "linear-gradient(90deg,#7f1d1d,#ea580c)" : "#e5e7eb",
                      marginBottom: 20, marginLeft: 4, marginRight: 4,
                      transition: "background 0.3s",
                    }} />
                  )}
                </div>
              ))}
            </div>
          )}

          {/* Auth prompt */}
          {!user && (
            <div style={{ background: "#fef3c7", borderRadius: 14, padding: "14px 16px", marginBottom: 14, border: "1.5px solid #fde68a", display: "flex", alignItems: "center", gap: 12 }}>
              <User size={20} style={{ color: "#92400e", flexShrink: 0 }} />
              <div>
                <div className="hindi-title" style={{ fontSize: 12, fontWeight: 700, color: "#92400e", marginBottom: 2 }}>लॉगिन आवश्यक</div>
                <div className="hindi-body" style={{ fontSize: 11, color: "#78350f" }}>
                  AI राशिफल के लिए{" "}
                  <button onClick={() => navigate("/login")} style={{ background: "none", border: "none", color: "#7f1d1d", fontWeight: 700, cursor: "pointer", textDecoration: "underline", padding: 0, fontSize: 11, fontFamily: "inherit" }}>
                    लॉगिन करें
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* ── Step 0: परिचय (Name + DOB + TOB) ── */}
          {step === 0 && !result && (
            <div style={card}>
              <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 18 }}>
                <span style={{ fontSize: 22 }}>👤</span>
                <div>
                  <h2 className="hindi-title" style={{ color: "#7f1d1d", fontSize: 15, fontWeight: 700 }}>
                    आपका परिचय
                  </h2>
                  <p className="hindi-body" style={{ fontSize: 11, color: "#9ca3af", marginTop: 1 }}>
                    नाम और जन्म का समय बताएं
                  </p>
                </div>
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
                <div>
                  <label className="hindi-body" style={{ fontSize: 11, color: "#6b7280", display: "block", marginBottom: 5 }}>
                    👤 नाम <span style={{ color: "#9ca3af" }}>(वैकल्पिक)</span>
                  </label>
                  <input
                    value={form.name}
                    onChange={set("name")}
                    placeholder="आपका नाम"
                    style={inputStyle}
                    className="kundli-input"
                  />
                </div>
                <div>
                  <label className="hindi-body" style={{ fontSize: 11, color: "#6b7280", display: "block", marginBottom: 5 }}>
                    📅 जन्म तिथि <span style={{ color: "#dc2626" }}>*</span>
                  </label>
                  <input
                    type="date"
                    value={form.dob}
                    onChange={set("dob")}
                    style={inputStyle}
                    className="kundli-input"
                  />
                </div>
                <div>
                  <label className="hindi-body" style={{ fontSize: 11, color: "#6b7280", display: "block", marginBottom: 5 }}>
                    🕐 जन्म समय <span style={{ color: "#9ca3af" }}>(वैकल्पिक — अधिक सटीकता के लिए)</span>
                  </label>
                  <input
                    type="time"
                    value={form.tob}
                    onChange={set("tob")}
                    style={inputStyle}
                    className="kundli-input"
                  />
                </div>
              </div>
            </div>
          )}

          {/* ── Step 1: जन्म स्थान + राशि + लिंग ── */}
          {step === 1 && !result && (
            <div style={card}>
              <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 18 }}>
                <span style={{ fontSize: 22 }}>🌍</span>
                <div>
                  <h2 className="hindi-title" style={{ color: "#7f1d1d", fontSize: 15, fontWeight: 700 }}>
                    जन्म विवरण
                  </h2>
                  <p className="hindi-body" style={{ fontSize: 11, color: "#9ca3af", marginTop: 1 }}>
                    स्थान, राशि और लिंग चुनें
                  </p>
                </div>
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
                <div>
                  <label className="hindi-body" style={{ fontSize: 11, color: "#6b7280", display: "block", marginBottom: 5 }}>
                    📍 जन्म स्थान <span style={{ color: "#9ca3af" }}>(वैकल्पिक)</span>
                  </label>
                  <LocationAutocomplete
                    value={form.pob}
                    isVerified={pobVerified}
                    onSelect={place => { setForm(f => ({ ...f, pob: place.name })); setPobVerified(true); }}
                    onTextChange={text => { setForm(f => ({ ...f, pob: text })); setPobVerified(false); }}
                    placeholder="शहर / जिला / गाँव खोजें…"
                    inputStyle={inputStyle}
                  />
                </div>
                <div>
                  <label className="hindi-body" style={{ fontSize: 11, color: "#6b7280", display: "block", marginBottom: 5 }}>
                    ♈ राशि <span style={{ color: "#dc2626" }}>*</span>
                  </label>
                  <select
                    value={form.rashi}
                    onChange={set("rashi")}
                    style={inputStyle}
                    className="kundli-input"
                  >
                    <option value="">राशि चुनें</option>
                    {RASHIS.map(r => <option key={r} value={r}>{r}</option>)}
                  </select>
                </div>
                <div>
                  <label className="hindi-body" style={{ fontSize: 11, color: "#6b7280", display: "block", marginBottom: 8 }}>
                    ⚧ लिंग <span style={{ color: "#9ca3af" }}>(वैकल्पिक)</span>
                  </label>
                  <div style={{ display: "flex", gap: 8 }}>
                    {[
                      { v: "male",   l: "♂ पुरुष" },
                      { v: "female", l: "♀ महिला" },
                      { v: "other",  l: "अन्य"   },
                    ].map(({ v, l }) => (
                      <button
                        key={v}
                        onClick={() => setVal("gender", v)}
                        className="hindi-body"
                        style={{
                          flex: 1, padding: "10px 4px", borderRadius: 12,
                          border: `1.5px solid ${form.gender === v ? "#7f1d1d" : "rgba(185,28,28,0.2)"}`,
                          background: form.gender === v ? "#fff7ed" : "#fff",
                          color: form.gender === v ? "#7f1d1d" : "#6b7280",
                          fontSize: 12, fontWeight: form.gender === v ? 700 : 400,
                          cursor: "pointer", transition: "all 0.15s",
                        }}
                      >
                        {l}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ── Step 2: Preview + Generate ── */}
          {step === 2 && !result && (
            <div style={card}>
              <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 16 }}>
                <span style={{ fontSize: 22 }}>🔯</span>
                <div>
                  <h2 className="hindi-title" style={{ color: "#7f1d1d", fontSize: 15, fontWeight: 700 }}>
                    तैयार है — राशिफल पाएं
                  </h2>
                  <p className="hindi-body" style={{ fontSize: 11, color: "#9ca3af", marginTop: 1 }}>
                    नीचे आपका विवरण देखें
                  </p>
                </div>
              </div>

              {/* Summary chips */}
              <div style={{ display: "flex", flexWrap: "wrap", gap: 7, marginBottom: 18 }}>
                {[
                  form.name    && `👤 ${form.name}`,
                  form.dob     && `📅 ${new Date(form.dob).toLocaleDateString("hi-IN", { day: "numeric", month: "short", year: "numeric" })}`,
                  form.tob     && `🕐 ${form.tob}`,
                  form.pob     && `📍 ${form.pob}`,
                  form.rashi   && `♈ ${form.rashi}`,
                  form.gender  && `⚧ ${form.gender === "male" ? "पुरुष" : form.gender === "female" ? "महिला" : "अन्य"}`,
                ].filter(Boolean).map((chip, i) => (
                  <span
                    key={i}
                    className="hindi-body"
                    style={{
                      background: "#fff7ed", border: "1px solid rgba(185,28,28,0.15)",
                      borderRadius: 99, padding: "5px 12px",
                      fontSize: 12, color: "#7f1d1d", fontWeight: 500,
                    }}
                  >
                    {chip as string}
                  </span>
                ))}
              </div>

              <div className="hindi-body" style={{ fontSize: 12, color: "#6b7280", textAlign: "center", marginBottom: 14 }}>
                AI आचार्य आपके लिए विस्तृत ज्योतिष विश्लेषण तैयार करेंगे
              </div>
            </div>
          )}

          {/* Error */}
          {error && (
            <div className="hindi-body" style={{ color: "#dc2626", fontSize: 12, textAlign: "center", marginBottom: 12 }}>
              {error}
            </div>
          )}

          {/* Navigation buttons */}
          {!result && (
            <div style={{ display: "flex", gap: 10 }}>
              {step > 0 && (
                <button
                  onClick={() => { setError(""); setStep(s => s - 1); }}
                  className="hindi-body"
                  style={{
                    flex: "0 0 auto", padding: "13px 18px", border: "1.5px solid rgba(185,28,28,0.25)",
                    borderRadius: 14, background: "#fff", color: "#7f1d1d",
                    fontSize: 13, fontWeight: 600, cursor: "pointer",
                    display: "flex", alignItems: "center", gap: 6,
                  }}
                >
                  <ArrowLeft size={14} /> वापस
                </button>
              )}

              {step < 2 ? (
                <button
                  onClick={goNext}
                  className="hindi-title"
                  style={{
                    flex: 1, padding: 14, border: "none", borderRadius: 14,
                    background: "linear-gradient(135deg,#7f1d1d,#ea580c)",
                    color: "#fff", fontSize: 15, fontWeight: 900,
                    cursor: "pointer",
                    display: "flex", alignItems: "center", justifyContent: "center", gap: 8,
                    boxShadow: "0 4px 20px rgba(127,29,29,0.3)",
                  }}
                >
                  अगला चरण <ArrowRight size={16} />
                </button>
              ) : (
                <button
                  onClick={handleSubmit}
                  disabled={loading || !user}
                  className="hindi-title"
                  style={{
                    flex: 1, padding: 14, border: "none", borderRadius: 14,
                    background: loading || !user ? "#d1d5db" : "linear-gradient(135deg,#7f1d1d,#ea580c)",
                    color: "#fff", fontSize: 15, fontWeight: 900,
                    cursor: loading || !user ? "not-allowed" : "pointer",
                    display: "flex", alignItems: "center", justifyContent: "center", gap: 8,
                    boxShadow: loading || !user ? "none" : "0 4px 20px rgba(127,29,29,0.35)",
                  }}
                >
                  {loading ? (
                    <>
                      <span style={{ display: "inline-block", animation: "spin 1s linear infinite", fontSize: 16 }}>⟳</span>
                      AI विश्लेषण हो रहा है...
                    </>
                  ) : (
                    <>
                      <Sparkles size={16} />
                      राशिफल पाएं — Free
                    </>
                  )}
                </button>
              )}
            </div>
          )}

          {/* Result */}
          {result && (
            <div style={{ ...card, background: "linear-gradient(135deg,#fff7ed,#fffbf0)" }} ref={resultRef}>
              <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 14 }}>
                <span style={{ fontSize: 20 }}>🔯</span>
                <div>
                  <div className="hindi-title" style={{ color: "#7f1d1d", fontSize: 14, fontWeight: 700 }}>
                    {form.name ? `${form.name} का` : "आपका"} राशिफल
                  </div>
                  {form.rashi && (
                    <div className="hindi-body" style={{ fontSize: 11, color: "#ea580c" }}>
                      राशि: {form.rashi}
                    </div>
                  )}
                </div>
                {loading && (
                  <div style={{
                    marginLeft: "auto", width: 8, height: 8, borderRadius: "50%",
                    background: "#ea580c", animation: "pulse 1.5s ease-in-out infinite",
                  }} />
                )}
              </div>
              <div className="hindi-body" style={{ fontSize: 13, color: "#374151", lineHeight: 1.9, whiteSpace: "pre-wrap" }}>
                {result}
              </div>
              {!loading && (
                <>
                  <button
                    onClick={() => {
                      const msg = `🔯 *${form.name || "मेरा"} व्यक्तिगत राशिफल — संकटहरण*\n\nराशि: ${form.rashi}\n\n${result}\n\n🙏 संकटहरण\n🔗 www.sankatharan.in`;
                      window.open(`https://wa.me/?text=${encodeURIComponent(msg)}`, "_blank");
                    }}
                    className="hindi-body"
                    style={{
                      width: "100%", marginTop: 14, padding: "11px", border: "none",
                      borderRadius: 12, background: "linear-gradient(135deg,#25d366,#128c7e)",
                      color: "#fff", fontSize: 13, fontWeight: 700, cursor: "pointer",
                      display: "flex", alignItems: "center", justifyContent: "center", gap: 8,
                    }}
                  >
                    <svg viewBox="0 0 24 24" width="16" height="16" fill="white"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/></svg>
                    WhatsApp पर शेयर करें
                  </button>
                  <button
                    onClick={() => { setResult(""); setStep(0); setForm({ name: "", dob: "", tob: "", pob: "", rashi: "", gender: "" }); setPobVerified(false); }}
                    className="hindi-body"
                    style={{
                      width: "100%", marginTop: 8, padding: "10px",
                      border: "1.5px solid rgba(185,28,28,0.2)", borderRadius: 12,
                      background: "transparent", color: "#7f1d1d",
                      fontSize: 12, fontWeight: 600, cursor: "pointer",
                    }}
                  >
                    🔄 नया राशिफल बनाएं
                  </button>
                </>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
