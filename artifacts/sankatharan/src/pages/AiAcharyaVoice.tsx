import { useState, useRef, useCallback, useEffect } from "react";
import { useLocation } from "wouter";
import { ArrowLeft, Mic, MicOff, Volume2, Trash2 } from "lucide-react";
import { useAuth } from "@/context/AuthContext";

// ─── Types ────────────────────────────────────────────────────────────────────
type VoiceStatus = "idle" | "listening" | "processing" | "speaking" | "error";
interface Msg { role: "user" | "assistant"; text: string; }

const BASE = import.meta.env.BASE_URL.replace(/\/$/, "");

const SUGGESTIONS = [
  "आज का मेरा राशिफल बताइए",
  "मुझे कौन सा उपाय करना चाहिए?",
  "शुभ मुहूर्त कब है?",
  "मेरे ग्रह कैसे हैं?",
];

// ─── Main Component ────────────────────────────────────────────────────────────
export default function AiAcharyaVoice() {
  const [, navigate] = useLocation();
  const { token } = useAuth();

  const [status, setStatus]     = useState<VoiceStatus>("idle");
  const statusRef               = useRef<VoiceStatus>("idle");
  const [msgs, setMsgs]         = useState<Msg[]>([]);
  const [interim, setInterim]   = useState("");
  const convIdRef               = useRef<number | null>(null);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const recognitionRef          = useRef<any>(null);
  const scrollRef               = useRef<HTMLDivElement>(null);

  function setS(s: VoiceStatus) { statusRef.current = s; setStatus(s); }

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [msgs, status]);

  // ── conversation management ───────────────────────────────────────────────
  const ensureConv = useCallback(async (): Promise<number> => {
    if (convIdRef.current) return convIdRef.current;
    const r = await fetch(`${BASE}/api/openai/conversations`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
      body: JSON.stringify({ title: "Voice Chat" }),
    });
    if (!r.ok) throw new Error("conv_fail");
    const data = await r.json() as { id: number };
    convIdRef.current = data.id;
    return data.id;
  }, [token]);

  // ── send text → AI → stream response ──────────────────────────────────────
  const sendText = useCallback(async (text: string) => {
    setS("processing");
    setMsgs(prev => [...prev, { role: "user", text }]);
    try {
      const id = await ensureConv();
      const res = await fetch(`${BASE}/api/openai/conversations/${id}/messages`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ content: text }),
      });
      if (!res.ok || !res.body) throw new Error("api_fail");

      const reader  = res.body.getReader();
      const dec     = new TextDecoder();
      let buf = "", full = "";

      outer: while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buf += dec.decode(value, { stream: true });
        const parts = buf.split("\n\n");
        buf = parts.pop() ?? "";
        for (const part of parts) {
          if (!part.startsWith("data: ")) continue;
          try {
            const d = JSON.parse(part.slice(6)) as { content?: string; done?: boolean; error?: string };
            if (d.error) throw new Error(d.error);
            if (d.content) full += d.content;
            if (d.done) break outer;
          } catch { /* skip malformed lines */ }
        }
      }

      const reply = full || "माफ़ करें, उत्तर नहीं मिला।";
      setMsgs(prev => [...prev, { role: "assistant", text: reply }]);
      speakText(reply);
    } catch {
      const errMsg = "माफ़ करें, अभी सेवा उपलब्ध नहीं। कृपया पुनः प्रयास करें।";
      setMsgs(prev => [...prev, { role: "assistant", text: errMsg }]);
      setS("idle");
    }
  }, [ensureConv, token]);

  // ── TTS ───────────────────────────────────────────────────────────────────
  const speakText = useCallback((text: string) => {
    setS("speaking");
    const synth = window.speechSynthesis;
    synth.cancel();
    const utt = new SpeechSynthesisUtterance(text);
    utt.lang  = "hi-IN";
    utt.rate  = 0.88;
    utt.pitch = 1.0;

    const applyVoice = () => {
      const voices = synth.getVoices();
      const hi = voices.find(v => v.lang.startsWith("hi"))
               ?? voices.find(v => v.lang.startsWith("en-IN"));
      if (hi) utt.voice = hi;
    };
    applyVoice();
    if (!synth.getVoices().length) synth.addEventListener("voiceschanged", applyVoice, { once: true });

    utt.onend  = () => setS("idle");
    utt.onerror = () => setS("idle");
    synth.speak(utt);
  }, []);

  // ── STT ───────────────────────────────────────────────────────────────────
  const startListening = useCallback(() => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const w = window as any;
    const SR = w.SpeechRecognition ?? w.webkitSpeechRecognition;

    if (!SR) { setS("error"); return; }

    const rec = new SR();
    rec.lang            = "hi-IN";
    rec.continuous      = false;
    rec.interimResults  = true;
    recognitionRef.current = rec;

    rec.onstart  = () => setS("listening");
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    rec.onresult = (e: any) => {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const t = Array.from(e.results as any[]).map((r: any) => r[0].transcript).join("");
      if (e.results[e.results.length - 1].isFinal) {
        setInterim(""); rec.stop(); sendText(t);
      } else {
        setInterim(t);
      }
    };
    rec.onerror  = () => { setInterim(""); setS("idle"); };
    rec.onend    = () => { if (statusRef.current === "listening") setS("idle"); };
    rec.start();
  }, [sendText]);

  const handleMic = () => {
    const s = statusRef.current;
    if      (s === "listening")  { recognitionRef.current?.stop(); setInterim(""); }
    else if (s === "speaking")   { window.speechSynthesis.cancel(); setS("idle"); }
    else if (s === "idle" || s === "error") startListening();
  };

  const clearChat = () => {
    window.speechSynthesis.cancel();
    recognitionRef.current?.stop();
    setMsgs([]);
    setInterim("");
    convIdRef.current = null;
    setS("idle");
  };

  // ── colour / label by status ──────────────────────────────────────────────
  const btnGrad = status === "listening"  ? "linear-gradient(135deg,#b91c1c,#ef4444)"
                : status === "speaking"   ? "linear-gradient(135deg,#b45309,#f59e0b)"
                : "linear-gradient(135deg,#5b21b6,#7c3aed)";

  const btnShadow = status === "listening"
    ? "0 0 0 14px rgba(220,38,38,0.18),0 0 0 28px rgba(220,38,38,0.07),0 6px 28px rgba(220,38,38,0.5)"
    : status === "speaking"
    ? "0 0 0 12px rgba(180,83,9,0.2),0 6px 28px rgba(180,83,9,0.4)"
    : "0 0 0 10px rgba(124,58,237,0.18),0 6px 28px rgba(124,58,237,0.45)";

  const statusText = status === "listening"   ? "🎙️ सुन रहा हूँ… (रोकने के लिए दबाएँ)"
                   : status === "processing"  ? "🤔 विचार कर रहा हूँ…"
                   : status === "speaking"    ? "🔊 बोल रहा हूँ… (रोकने के लिए दबाएँ)"
                   : status === "error"       ? "❌ Chrome ब्राउज़र में खोलें"
                   : "माइक दबाएँ और हिंदी में बोलें";

  // ─── Login wall ────────────────────────────────────────────────────────────
  if (!token) return (
    <div style={{ minHeight:"100dvh", display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center", background:"linear-gradient(180deg,#1e0a3c 0%,#4c0519 100%)", padding:28 }}>
      <div style={{ fontSize:80, marginBottom:20, animation:"omFloat 4s ease-in-out infinite" }}>🕉️</div>
      <h2 className="hindi-title" style={{ color:"#fbbf24", fontSize:24, textAlign:"center", marginBottom:8 }}>AI आचार्य Voice</h2>
      <p className="hindi-body" style={{ color:"#fca5a5", textAlign:"center", marginBottom:28, fontSize:15, lineHeight:1.8 }}>
        वॉइस परामर्श के लिए<br/>पहले लॉगिन करें
      </p>
      <button onClick={() => navigate("/login")}
        style={{ background:"#fbbf24", color:"#7f1d1d", border:"none", borderRadius:14, padding:"13px 40px", fontWeight:700, fontSize:15, cursor:"pointer", fontFamily:"'Noto Serif Devanagari', serif", boxShadow:"0 4px 20px rgba(251,191,36,0.4)" }}>
        लॉगिन करें
      </button>
      <button onClick={() => navigate("/")}
        style={{ background:"transparent", color:"#9ca3af", border:"none", marginTop:18, cursor:"pointer", fontSize:14 }}>
        ← वापस जाएं
      </button>
    </div>
  );

  // ─── Main UI ───────────────────────────────────────────────────────────────
  return (
    <div style={{ maxWidth:480, margin:"0 auto", height:"100dvh", background:"linear-gradient(180deg,#1e0a3c 0%,#4c0519 55%,#1c1917 100%)", display:"flex", flexDirection:"column", overflow:"hidden" }}>

      {/* Header */}
      <div style={{ padding:"16px 16px 12px", display:"flex", alignItems:"center", gap:12, flexShrink:0, background:"rgba(0,0,0,0.2)", borderBottom:"1px solid rgba(255,255,255,0.06)" }}>
        <button onClick={() => navigate("/")}
          style={{ background:"rgba(255,255,255,0.1)", border:"none", borderRadius:10, width:38, height:38, display:"flex", alignItems:"center", justifyContent:"center", cursor:"pointer", color:"#fff", flexShrink:0 }}>
          <ArrowLeft size={18} />
        </button>
        <div style={{ flex:1, minWidth:0 }}>
          <h1 className="hindi-title" style={{ color:"#fbbf24", fontSize:18, fontWeight:700, margin:0, lineHeight:1.2 }}>AI आचार्य Voice</h1>
          <p style={{ color:"#c084fc", fontSize:11, margin:0 }}>वॉइस ज्योतिष परामर्श</p>
        </div>
        <div style={{ display:"flex", gap:8, alignItems:"center" }}>
          {msgs.length > 0 && (
            <button onClick={clearChat}
              style={{ background:"rgba(255,255,255,0.08)", border:"none", borderRadius:8, width:34, height:34, display:"flex", alignItems:"center", justifyContent:"center", cursor:"pointer", color:"#9ca3af" }}>
              <Trash2 size={15} />
            </button>
          )}
          <div style={{ display:"flex", alignItems:"center", gap:5, background:"rgba(34,197,94,0.12)", border:"1px solid rgba(34,197,94,0.25)", borderRadius:20, padding:"4px 10px" }}>
            <div style={{ width:6, height:6, background:"#22c55e", borderRadius:"50%", animation:"onlinePulse 2s ease-in-out infinite" }} />
            <span style={{ color:"#86efac", fontSize:10, fontWeight:600 }}>ऑनलाइन</span>
          </div>
        </div>
      </div>

      {/* Transcript */}
      <div ref={scrollRef}
        style={{ flex:1, overflowY:"auto", padding:"16px 14px 8px", display:"flex", flexDirection:"column", gap:14 }}>

        {msgs.length === 0 && (
          <div style={{ display:"flex", flexDirection:"column", alignItems:"center", gap:20, paddingTop:20, paddingBottom:8 }}>
            <div style={{ position:"relative", width:120, height:120, display:"flex", alignItems:"center", justifyContent:"center" }}>
              <div style={{ position:"absolute", inset:0, borderRadius:"50%", background:"radial-gradient(circle,rgba(124,58,237,0.25) 0%,transparent 70%)", animation:"voiceGlow 3s ease-in-out infinite" }} />
              <span style={{ fontSize:72, animation:"omFloat 4s ease-in-out infinite", position:"relative" }}>🕉️</span>
            </div>
            <p className="hindi-body" style={{ color:"#e9d5ff", fontSize:15, textAlign:"center", lineHeight:1.85, margin:0 }}>
              नमस्ते! मैं AI आचार्य हूँ।<br/>
              नीचे माइक दबाएँ और अपना<br/>
              प्रश्न हिंदी में बोलें।
            </p>
            <div style={{ display:"flex", flexDirection:"column", gap:8, width:"100%" }}>
              {SUGGESTIONS.map(q => (
                <button key={q} onClick={() => sendText(q)}
                  style={{ background:"rgba(124,58,237,0.12)", border:"1px solid rgba(124,58,237,0.3)", borderRadius:12, padding:"10px 14px", color:"#c4b5fd", fontSize:13, cursor:"pointer", textAlign:"left", fontFamily:"'Noto Sans Devanagari', sans-serif", transition:"background 0.15s" }}>
                  💬 {q}
                </button>
              ))}
            </div>
          </div>
        )}

        {msgs.map((msg, i) => (
          <div key={i} style={{ display:"flex", justifyContent:msg.role === "user" ? "flex-end" : "flex-start", alignItems:"flex-end", gap:8 }}>
            {msg.role === "assistant" && (
              <div style={{ width:30, height:30, borderRadius:"50%", background:"linear-gradient(135deg,#7c3aed,#b91c1c)", display:"flex", alignItems:"center", justifyContent:"center", fontSize:14, flexShrink:0 }}>🕉</div>
            )}
            <div style={{
              maxWidth:"78%",
              background:  msg.role === "user" ? "linear-gradient(135deg,#991b1b,#dc2626)" : "rgba(255,255,255,0.07)",
              border:      msg.role === "assistant" ? "1px solid rgba(124,58,237,0.28)" : "none",
              borderRadius: msg.role === "user" ? "18px 18px 4px 18px" : "18px 18px 18px 4px",
              padding:"10px 14px",
              boxShadow:   msg.role === "user" ? "0 2px 10px rgba(185,28,28,0.3)" : "none",
            }}>
              <p className="hindi-body" style={{ color:"#f3f4f6", fontSize:13, margin:0, lineHeight:1.7 }}>{msg.text}</p>
            </div>
          </div>
        ))}

        {status === "processing" && (
          <div style={{ display:"flex", alignItems:"flex-end", gap:8 }}>
            <div style={{ width:30, height:30, borderRadius:"50%", background:"linear-gradient(135deg,#7c3aed,#b91c1c)", display:"flex", alignItems:"center", justifyContent:"center", fontSize:14 }}>🕉</div>
            <div style={{ background:"rgba(255,255,255,0.07)", border:"1px solid rgba(124,58,237,0.28)", borderRadius:"18px 18px 18px 4px", padding:"13px 16px", display:"flex", gap:5, alignItems:"center" }}>
              {[0,1,2].map(i => (
                <div key={i} style={{ width:7, height:7, borderRadius:"50%", background:"#c4b5fd", animation:`typingBounce 1.2s ease-in-out ${i*0.2}s infinite` }} />
              ))}
            </div>
          </div>
        )}

        {interim && (
          <div style={{ textAlign:"right" }}>
            <span style={{ color:"#a5f3fc", fontSize:12, fontStyle:"italic" }}>"{interim}"</span>
          </div>
        )}
      </div>

      {/* Bottom bar */}
      <div style={{ padding:"10px 20px 28px", display:"flex", flexDirection:"column", alignItems:"center", gap:12, flexShrink:0, background:"rgba(0,0,0,0.35)", backdropFilter:"blur(14px)", borderTop:"1px solid rgba(255,255,255,0.06)" }}>
        <p className="hindi-body" style={{
          margin:0, fontSize:13, textAlign:"center",
          color: status === "listening"  ? "#34d399"
               : status === "speaking"   ? "#fbbf24"
               : status === "processing" ? "#a78bfa"
               : status === "error"      ? "#f87171"
               : "#6b7280",
        }}>
          {statusText}
        </p>

        <button onClick={handleMic} style={{
          width:74, height:74, borderRadius:"50%", border:"none", cursor:"pointer",
          background: btnGrad,
          boxShadow:  btnShadow,
          display:"flex", alignItems:"center", justifyContent:"center",
          transition:"all 0.25s ease",
          animation: status === "listening" ? "voiceRipple 1.8s ease-out infinite" : "none",
          flexShrink:0,
        }}>
          {status === "listening" ? <MicOff size={30} color="#fff" />
           : status === "speaking" ? <Volume2 size={30} color="#fff" />
           : <Mic size={30} color="#fff" />}
        </button>
      </div>
    </div>
  );
}
