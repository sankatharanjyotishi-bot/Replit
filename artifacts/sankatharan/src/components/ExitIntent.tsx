import { useState, useEffect, useRef } from "react";
import { useLocation } from "wouter";

const SESSION_KEY = "sk_exit_seen";

export default function ExitIntent() {
  const [visible,  setVisible]  = useState(false);
  const [question, setQuestion] = useState("");
  const [, navigate] = useLocation();
  const fired = useRef(false);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    // Desktop only
    if (window.innerWidth < 768) return;
    // Once per session
    if (sessionStorage.getItem(SESSION_KEY)) return;
    if (!localStorage.getItem("sk_visited")) return;

    function onMouseLeave(e: MouseEvent) {
      if (fired.current) return;
      if (e.clientY > 20) return;  // only fires when mouse exits from top
      fired.current = true;
      sessionStorage.setItem(SESSION_KEY, "1");
      setVisible(true);
      setTimeout(() => inputRef.current?.focus(), 80);
    }

    document.addEventListener("mouseleave", onMouseLeave);
    return () => document.removeEventListener("mouseleave", onMouseLeave);
  }, []);

  function dismiss() { setVisible(false); }

  function ask(e: React.FormEvent) {
    e.preventDefault();
    const q = question.trim();
    if (q) sessionStorage.setItem("sk_pending_q", q);
    dismiss();
    navigate(q ? `/?chat=1` : "/");
  }

  if (!visible) return null;

  return (
    <>
      {/* Scrim */}
      <div
        onClick={dismiss}
        style={{
          position: "fixed", inset: 0, zIndex: 3500,
          background: "rgba(0,0,0,0.6)", backdropFilter: "blur(2px)",
        }}
      />

      {/* Modal */}
      <div style={{
        position: "fixed", top: "50%", left: "50%", zIndex: 3600,
        transform: "translate(-50%,-50%)",
        width: "90%", maxWidth: 400,
        background: "linear-gradient(135deg,#7f1d1d 0%,#4c0519 60%,#1e0a3c 100%)",
        borderRadius: 24, padding: "28px 24px 24px",
        boxShadow: "0 24px 80px rgba(0,0,0,0.5)",
        animation: "slideUp 0.28s cubic-bezier(0.34,1.56,0.64,1)",
      }}
        role="dialog" aria-modal="true" aria-label="एक मुफ्त सवाल पूछें"
      >
        {/* Close */}
        <button
          onClick={dismiss}
          aria-label="बंद करें"
          style={{ position: "absolute", top: 14, right: 16, background: "none", border: "none",
            color: "rgba(255,255,255,0.45)", fontSize: 22, cursor: "pointer", lineHeight: 1 }}
        >×</button>

        <div style={{ textAlign: "center", marginBottom: 20 }}>
          <div style={{ fontSize: 44, marginBottom: 10, animation: "pulse 2.5s ease-in-out infinite" }}>🙏</div>
          <h2 className="hindi-title" style={{ color: "#fbbf24", fontSize: 20, fontWeight: 900, marginBottom: 6 }}>
            रुकिए!
          </h2>
          <p className="hindi-body" style={{ color: "rgba(255,255,255,0.75)", fontSize: 14, lineHeight: 1.5 }}>
            AI आचार्य से <strong style={{ color: "#fbbf24" }}>1 मुफ्त सवाल</strong> पूछें —<br />
            अभी, बिना registration के
          </p>
        </div>

        <form onSubmit={ask}>
          <label htmlFor="exit-q" className="sr-only">अपना सवाल लिखें</label>
          <input
            id="exit-q"
            ref={inputRef}
            type="text"
            placeholder="जैसे: मेरी शादी कब होगी? करियर में कब मिलेगी तरक्की?"
            value={question}
            onChange={e => setQuestion(e.target.value)}
            style={{
              width: "100%", padding: "13px 16px",
              background: "rgba(255,255,255,0.1)",
              border: "1.5px solid rgba(255,255,255,0.22)",
              borderRadius: 14, color: "#fff",
              fontSize: 13, fontFamily: "'Noto Sans Devanagari',sans-serif",
              outline: "none", boxSizing: "border-box",
              marginBottom: 12,
            }}
          />

          <button
            type="submit"
            className="hindi-title"
            style={{
              width: "100%", padding: "14px 0", border: "none", borderRadius: 14,
              background: "linear-gradient(135deg,#fbbf24,#f59e0b)",
              color: "#7f1d1d", fontWeight: 900, fontSize: 15, cursor: "pointer",
              boxShadow: "0 6px 20px rgba(251,191,36,0.4)", marginBottom: 10,
            }}
          >
            🤖 AI आचार्य से पूछें →
          </button>
        </form>

        <button
          onClick={dismiss}
          className="hindi-body"
          style={{
            width: "100%", background: "none", border: "none",
            color: "rgba(255,255,255,0.35)", fontSize: 12, cursor: "pointer", padding: 4,
          }}
        >
          नहीं, जाना है
        </button>
      </div>
    </>
  );
}
