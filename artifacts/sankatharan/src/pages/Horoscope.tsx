import { useState, useRef, useEffect } from "react";
import { useLocation } from "wouter";
import { ArrowLeft, Sparkles, Calendar, Clock, MapPin, User, RefreshCw } from "lucide-react";
import { useAuth } from "@/context/AuthContext";

const RASHIS = [
  { en: "Aries",       hi: "मेष",     icon: "♈", from: [3, 21], to: [4, 19] },
  { en: "Taurus",      hi: "वृषभ",    icon: "♉", from: [4, 20], to: [5, 20] },
  { en: "Gemini",      hi: "मिथुन",   icon: "♊", from: [5, 21], to: [6, 20] },
  { en: "Cancer",      hi: "कर्क",    icon: "♋", from: [6, 21], to: [7, 22] },
  { en: "Leo",         hi: "सिंह",    icon: "♌", from: [7, 23], to: [8, 22] },
  { en: "Virgo",       hi: "कन्या",   icon: "♍", from: [8, 23], to: [9, 22] },
  { en: "Libra",       hi: "तुला",    icon: "♎", from: [9, 23], to: [10, 22] },
  { en: "Scorpio",     hi: "वृश्चिक", icon: "♏", from: [10, 23], to: [11, 21] },
  { en: "Sagittarius", hi: "धनु",    icon: "♐", from: [11, 22], to: [12, 21] },
  { en: "Capricorn",   hi: "मकर",    icon: "♑", from: [12, 22], to: [1, 19] },
  { en: "Aquarius",    hi: "कुम्भ",  icon: "♒", from: [1, 20], to: [2, 18] },
  { en: "Pisces",      hi: "मीन",    icon: "♓", from: [2, 19], to: [3, 20] },
];

function getRashiFromDate(dob: string) {
  if (!dob) return null;
  const d = new Date(dob);
  const m = d.getMonth() + 1;
  const day = d.getDate();
  for (const r of RASHIS) {
    const [fm, fd] = r.from;
    const [tm, td] = r.to;
    if (fm <= tm) {
      if ((m === fm && day >= fd) || (m === tm && day <= td)) return r;
    } else {
      if ((m === fm && day >= fd) || (m === tm && day <= td)) return r;
    }
  }
  return null;
}

function renderReading(text: string) {
  const lines = text.split("\n");
  return lines.map((line, i) => {
    if (line.startsWith("## ")) {
      return (
        <h3
          key={i}
          className="hindi-title font-bold text-base mt-5 mb-2 flex items-center gap-2"
          style={{ color: "#7f1d1d" }}
        >
          {line.replace("## ", "")}
        </h3>
      );
    }
    if (line.trim() === "") return <div key={i} className="h-1" />;
    return (
      <p key={i} className="hindi-body text-sm text-gray-700 leading-relaxed">
        {line}
      </p>
    );
  });
}

export default function Horoscope() {
  const [, navigate] = useLocation();
  const { user } = useAuth();
  const [form, setForm] = useState({ name: "", dob: "", tob: "", pob: "" });
  const [selectedRashi, setSelectedRashi] = useState<(typeof RASHIS)[0] | null>(null);
  const [reading, setReading] = useState("");
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);
  const readingRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (form.dob) {
      const r = getRashiFromDate(form.dob);
      if (r) setSelectedRashi(r);
    }
  }, [form.dob]);

  useEffect(() => {
    if (reading && readingRef.current) {
      readingRef.current.scrollIntoView({ behavior: "smooth", block: "nearest" });
    }
  }, [reading]);

  const handleGenerate = async () => {
    if (!form.dob || !selectedRashi) return;
    setReading("");
    setDone(false);
    setLoading(true);

    try {
      const res = await fetch("/api/horoscope/reading", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: form.name || undefined,
          dob: form.dob,
          tob: form.tob || undefined,
          pob: form.pob || undefined,
          rashi: selectedRashi.en,
          rashiHindi: selectedRashi.hi,
        }),
      });

      if (!res.body) return;
      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let buf = "";

      while (true) {
        const { done: streamDone, value } = await reader.read();
        if (streamDone) break;
        buf += decoder.decode(value, { stream: true });
        const lines = buf.split("\n");
        buf = lines.pop() ?? "";
        for (const line of lines) {
          if (!line.startsWith("data: ")) continue;
          try {
            const json = JSON.parse(line.slice(6));
            if (json.content) setReading((prev) => prev + json.content);
            if (json.done) setDone(true);
          } catch {/* skip */ }
        }
      }
    } catch {
      setReading("क्षमा करें, कुछ तकनीकी समस्या आई। कृपया पुनः प्रयास करें।");
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setReading("");
    setDone(false);
  };

  return (
    <div className="min-h-screen bg-background w-full flex justify-center">
      <div className="w-full max-w-lg bg-background pb-10">

        {/* Header */}
        <header
          className="sticky top-0 z-50 px-4 py-4 flex items-center gap-3"
          style={{
            background: "linear-gradient(135deg,#7f1d1d,#b91c1c,#ea580c)",
          }}
        >
          <button
            onClick={() => navigate("/")}
            className="w-9 h-9 rounded-full flex items-center justify-center border-none cursor-pointer"
            style={{ background: "rgba(255,255,255,0.2)" }}
            data-testid="button-back"
          >
            <ArrowLeft className="w-5 h-5 text-white" />
          </button>
          <div>
            <h1 className="hindi-title text-white font-bold text-base leading-tight">
              🔮 जन्म कुंडली राशिफल
            </h1>
            <p className="text-orange-200 text-xs hindi-body">
              जन्म विवरण से व्यक्तिगत फलादेश
            </p>
          </div>
        </header>

        <div className="px-4 pt-5 flex flex-col gap-4">

          {/* Rashi Selector */}
          <div>
            <p className="hindi-body text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">
              राशि चुनें
            </p>
            <div className="grid grid-cols-6 gap-2">
              {RASHIS.map((r) => {
                const active = selectedRashi?.en === r.en;
                return (
                  <button
                    key={r.en}
                    onClick={() => setSelectedRashi(r)}
                    className="flex flex-col items-center gap-1 py-2 rounded-xl border-2 transition-all"
                    style={{
                      background: active ? "linear-gradient(135deg,#fff7ed,#fef3c7)" : "#fff",
                      borderColor: active ? "#b91c1c" : "#f5d9c0",
                    }}
                    data-testid={`rashi-${r.en}`}
                  >
                    <span className="text-lg">{r.icon}</span>
                    <span
                      className="hindi-body text-[9px] font-semibold leading-tight"
                      style={{ color: active ? "#7f1d1d" : "#6b7280" }}
                    >
                      {r.hi}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Form */}
          <div className="bg-white rounded-2xl p-4 flex flex-col gap-3 border border-orange-100" style={{ boxShadow: "0 2px 16px rgba(180,60,0,0.08)" }}>

            {/* Name */}
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0" style={{ background: "#fff7ed" }}>
                <User className="w-4 h-4" style={{ color: "#b91c1c" }} />
              </div>
              <input
                type="text"
                placeholder="आपका नाम (वैकल्पिक)"
                value={form.name}
                onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                className="flex-1 text-sm hindi-body outline-none bg-transparent border-b pb-1"
                style={{ borderColor: "#f5d9c0", color: "#3b1a08" }}
                data-testid="input-name"
              />
            </div>

            {/* Date of Birth */}
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0" style={{ background: "#fff7ed" }}>
                <Calendar className="w-4 h-4" style={{ color: "#b91c1c" }} />
              </div>
              <div className="flex-1">
                <label className="hindi-body text-[10px] text-orange-500 font-semibold uppercase tracking-wide">
                  जन्म तिथि *
                </label>
                <input
                  type="date"
                  value={form.dob}
                  onChange={(e) => setForm((f) => ({ ...f, dob: e.target.value }))}
                  className="block w-full text-sm outline-none bg-transparent border-b pb-1"
                  style={{ borderColor: "#f5d9c0", color: "#3b1a08" }}
                  data-testid="input-dob"
                />
              </div>
            </div>

            {/* Time of Birth */}
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0" style={{ background: "#fff7ed" }}>
                <Clock className="w-4 h-4" style={{ color: "#b91c1c" }} />
              </div>
              <div className="flex-1">
                <label className="hindi-body text-[10px] text-orange-500 font-semibold uppercase tracking-wide">
                  जन्म समय (वैकल्पिक)
                </label>
                <input
                  type="time"
                  value={form.tob}
                  onChange={(e) => setForm((f) => ({ ...f, tob: e.target.value }))}
                  className="block w-full text-sm outline-none bg-transparent border-b pb-1"
                  style={{ borderColor: "#f5d9c0", color: "#3b1a08" }}
                  data-testid="input-tob"
                />
              </div>
            </div>

            {/* Place of Birth */}
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0" style={{ background: "#fff7ed" }}>
                <MapPin className="w-4 h-4" style={{ color: "#b91c1c" }} />
              </div>
              <input
                type="text"
                placeholder="जन्म स्थान (वैकल्पिक) — जैसे: दिल्ली, मुम्बई"
                value={form.pob}
                onChange={(e) => setForm((f) => ({ ...f, pob: e.target.value }))}
                className="flex-1 text-sm hindi-body outline-none bg-transparent border-b pb-1"
                style={{ borderColor: "#f5d9c0", color: "#3b1a08" }}
                data-testid="input-pob"
              />
            </div>
          </div>

          {/* Selected Rashi Info */}
          {selectedRashi && (
            <div
              className="flex items-center gap-3 rounded-2xl px-4 py-3 border border-orange-100"
              style={{ background: "linear-gradient(135deg,#fff7ed,#fef3c7)" }}
            >
              <span className="text-3xl">{selectedRashi.icon}</span>
              <div>
                <p className="hindi-title font-bold text-sm" style={{ color: "#7f1d1d" }}>
                  {selectedRashi.hi} राशि ({selectedRashi.en})
                </p>
                <p className="text-xs text-orange-500 hindi-body">
                  {form.dob ? "जन्म तिथि के अनुसार चुना गया" : "मैन्युअल चयन"}
                </p>
              </div>
            </div>
          )}

          {/* Generate Button */}
          {!reading && (
            <button
              onClick={handleGenerate}
              disabled={!form.dob || !selectedRashi || loading}
              className="w-full py-4 rounded-2xl font-bold text-white text-base hindi-body flex items-center justify-center gap-2 transition-all disabled:opacity-50"
              style={{ background: "linear-gradient(135deg,#7f1d1d,#ea580c)", boxShadow: "0 4px 20px rgba(127,29,29,0.3)" }}
              data-testid="button-generate"
            >
              {loading ? (
                <>
                  <RefreshCw className="w-5 h-5 animate-spin" />
                  राशिफल तैयार हो रहा है...
                </>
              ) : (
                <>
                  <Sparkles className="w-5 h-5" />
                  🔮 राशिफल देखें
                </>
              )}
            </button>
          )}

          {/* Reading Output */}
          {reading && (
            <div
              ref={readingRef}
              className="bg-white rounded-2xl p-5 border border-orange-100"
              style={{ boxShadow: "0 2px 24px rgba(180,60,0,0.10)" }}
              data-testid="reading-output"
            >
              {/* Reading Header */}
              <div
                className="flex items-center gap-3 mb-4 pb-4"
                style={{ borderBottom: "1px solid rgba(185,28,28,0.1)" }}
              >
                <div
                  className="w-12 h-12 rounded-2xl flex items-center justify-center text-2xl flex-shrink-0"
                  style={{ background: "linear-gradient(135deg,#fef3c7,#fde68a)" }}
                >
                  {selectedRashi?.icon}
                </div>
                <div>
                  <p className="hindi-title font-bold text-sm" style={{ color: "#7f1d1d" }}>
                    {form.name ? `${form.name} का` : "आपका"} राशिफल
                  </p>
                  <p className="hindi-body text-xs text-orange-500">
                    {selectedRashi?.hi} राशि • {form.dob}
                  </p>
                </div>
                {done && (
                  <span
                    className="ml-auto text-[10px] font-bold text-green-700 px-2 py-1 rounded-full"
                    style={{ background: "#f0fdf4", border: "1px solid #bbf7d0" }}
                  >
                    ✓ पूर्ण
                  </span>
                )}
              </div>

              {/* Reading Text */}
              <div className="text-sm leading-relaxed">
                {renderReading(reading)}
                {!done && (
                  <span
                    className="inline-block w-1.5 h-4 ml-0.5 rounded-sm animate-pulse"
                    style={{ background: "#b91c1c", verticalAlign: "middle" }}
                  />
                )}
              </div>

              {/* Actions after done */}
              {done && (
                <div className="mt-5 pt-4 flex gap-2" style={{ borderTop: "1px solid rgba(185,28,28,0.1)" }}>
                  <button
                    onClick={handleReset}
                    className="flex-1 py-2.5 rounded-xl text-sm font-bold border-2 hindi-body"
                    style={{ borderColor: "#b91c1c", color: "#b91c1c" }}
                    data-testid="button-reset"
                  >
                    नया राशिफल
                  </button>
                  <button
                    onClick={handleGenerate}
                    className="flex-1 py-2.5 rounded-xl text-sm font-bold text-white hindi-body"
                    style={{ background: "linear-gradient(135deg,#7f1d1d,#ea580c)" }}
                    data-testid="button-regenerate"
                  >
                    🔄 दोबारा देखें
                  </button>
                </div>
              )}
            </div>
          )}

          {/* Bottom note */}
          <p className="text-center text-xs text-gray-400 hindi-body pb-2">
            🙏 यह राशिफल AI द्वारा वैदिक ज्योतिष के आधार पर तैयार किया गया है
          </p>
        </div>
      </div>

      {/* Bottom nav */}
      <nav className="fixed bottom-0 left-0 right-0 max-w-lg mx-auto bg-white border-t border-orange-100 z-40 py-2 px-2" style={{ boxShadow: "0 -4px 20px rgba(180,60,0,0.1)" }}>
        <div className="flex items-center justify-around">
          {[
            { id: "home",     label: "होम",      icon: "🏠", action: () => navigate("/") },
            { id: "chat",     label: "चैट",      icon: "💬", action: () => navigate("/") },
            { id: "kundli",   label: "कुंडली",   icon: "⭐", action: () => {} },
            { id: "panchang", label: "पंचांग",   icon: "📅", action: () => navigate("/panchang") },
            { id: "upay",     label: "उपाय",     icon: "🌿", action: () => navigate("/") },
            { id: "profile",  label: "प्रोफाइल", icon: "👤", action: () => navigate(user ? "/profile" : "/login") },
          ].map(({ id, label, icon, action }) => {
            const active = id === "kundli";
            return (
              <button key={id} onClick={action} className="flex flex-col items-center gap-0.5 px-2 py-1.5 rounded-xl transition-colors border-none cursor-pointer" style={{ background: active ? "rgba(185,28,28,0.07)" : "transparent" }}>
                <span className="text-lg">{icon}</span>
                <span className="hindi-body text-[10px]" style={{ color: active ? "#b91c1c" : "#9ca3af", fontWeight: active ? 600 : 400 }}>{label}</span>
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
