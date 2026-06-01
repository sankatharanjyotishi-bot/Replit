import { useState, useEffect } from "react";
import { ArrowUp } from "lucide-react";

export default function BackToTop() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const onScroll = () => setVisible(window.scrollY > 320);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  if (!visible) return null;

  return (
    <button
      onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
      aria-label="ऊपर जाएं"
      title="ऊपर जाएं"
      style={{
        position: "fixed",
        bottom: 90,
        right: 16,
        zIndex: 45,
        width: 42,
        height: 42,
        borderRadius: "50%",
        background: "linear-gradient(135deg,#7f1d1d,#b91c1c)",
        border: "none",
        cursor: "pointer",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        boxShadow: "0 4px 16px rgba(127,29,29,0.45)",
        opacity: 0.92,
        transition: "opacity 0.2s, transform 0.2s",
      }}
      onMouseEnter={e => (e.currentTarget.style.opacity = "1")}
      onMouseLeave={e => (e.currentTarget.style.opacity = "0.92")}
    >
      <ArrowUp size={18} color="#fff" />
    </button>
  );
}
