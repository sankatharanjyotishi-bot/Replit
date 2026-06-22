import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";

// Shows once per browser session — disappears after ~2.2s with a fade-out.
// Religious symbols (ॐ) intentionally remain in Devanagari regardless of UI language.
export default function SplashScreen() {
  const [visible, setVisible] = useState(
    () => !sessionStorage.getItem("sk_splash_done")
  );

  useEffect(() => {
    if (!visible) return;
    const id = setTimeout(() => {
      setVisible(false);
      sessionStorage.setItem("sk_splash_done", "1");
    }, 2200);
    return () => clearTimeout(id);
  }, [visible]);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          key="splash"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.55, ease: "easeInOut" }}
          style={{
            position: "fixed",
            inset: 0,
            zIndex: 99999,
            background: "linear-gradient(160deg,#fff8f4 0%,#fff 55%)",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            gap: 22,
          }}
        >
          {/* OM symbol — stays in Devanagari (sacred, not a UI label) */}
          <motion.div
            initial={{ scale: 0.55, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.7, ease: [0.34, 1.56, 0.64, 1] }}
            style={{
              width: 120, height: 120, borderRadius: 38,
              background: "linear-gradient(135deg,#fbbf24,#d97706)",
              display: "flex", alignItems: "center", justifyContent: "center",
              boxShadow: "0 0 0 18px rgba(251,191,36,0.12), 0 10px 44px rgba(251,191,36,0.48)",
            }}
          >
            <span style={{
              fontSize: 68, lineHeight: 1,
              fontFamily: "'Noto Serif Devanagari', serif",
              color: "#7c2d12",
            }}>ॐ</span>
          </motion.div>

          {/* Brand name + tagline */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.38, duration: 0.5, ease: "easeOut" }}
            style={{ textAlign: "center" }}
          >
            <div style={{
              fontSize: 26, fontWeight: 900, color: "#C2410C",
              fontFamily: "'Calibri','Carlito',sans-serif",
              letterSpacing: -0.3, lineHeight: 1.1,
            }}>
              Sankatharan AI
            </div>
            <div style={{
              marginTop: 5, fontSize: 13, color: "#b45309",
              fontFamily: "'Noto Serif Devanagari', serif",
              letterSpacing: 1,
            }}>
              ज्योतिष · पूजा · उपाय
            </div>
          </motion.div>

          {/* Animated loading dots */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.75, duration: 0.3 }}
            style={{ display: "flex", gap: 8 }}
          >
            {[0, 1, 2].map(i => (
              <motion.div
                key={i}
                animate={{ opacity: [0.25, 1, 0.25], scale: [0.9, 1.15, 0.9] }}
                transition={{ duration: 0.9, delay: i * 0.2, repeat: Infinity, ease: "easeInOut" }}
                style={{
                  width: 7, height: 7, borderRadius: "50%",
                  background: "#F97316",
                }}
              />
            ))}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
