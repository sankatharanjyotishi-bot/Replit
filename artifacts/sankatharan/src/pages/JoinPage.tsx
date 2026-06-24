import { useEffect } from "react";
import { useParams, useLocation } from "wouter";
import { motion } from "framer-motion";
import { useLang } from "../hooks/useLang";

export default function JoinPage() {
  const { code } = useParams<{ code: string }>();
  const [, navigate] = useLocation();
  const { tx } = useLang();

  useEffect(() => {
    if (code) {
      localStorage.setItem("sk_ref_code", code.toUpperCase());
    }
    const timer = setTimeout(() => navigate("/login"), 3000);
    return () => clearTimeout(timer);
  }, [code, navigate]);

  return (
    <div style={{ minHeight: "100dvh", background: "linear-gradient(160deg,#7f1d1d,#b91c1c,#ea580c)", display: "flex", alignItems: "center", justifyContent: "center", padding: 24 }}>
      <motion.div
        initial={{ opacity: 0, scale: 0.9, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.45, ease: "easeOut" }}
        style={{ background: "#fff", borderRadius: 28, padding: 32, maxWidth: 360, width: "100%", textAlign: "center", boxShadow: "0 20px 60px rgba(0,0,0,0.25)" }}
      >
        <div style={{ fontSize: 60, marginBottom: 12 }}>🪔</div>
        <h1 className="hindi-title" style={{ fontSize: 24, color: "#7f1d1d", fontWeight: 900, marginBottom: 8 }}>
          {tx("आपका स्वागत है!", "Welcome!")}
        </h1>
        <p className="hindi-body" style={{ fontSize: 14, color: "#6b7280", lineHeight: 1.7, marginBottom: 20 }}>
          आपके दोस्त ने आपको संकटहरण पर<br />
          invite किया है। Join करने पर<br />
          <strong style={{ color: "#7f1d1d" }}>आप दोनों को 25 मिनट Free AI पंडित जी मिलेंगे!</strong>
        </p>

        {code && (
          <div style={{ background: "#fff7ed", border: "2px dashed rgba(185,28,28,0.3)", borderRadius: 14, padding: "10px 16px", marginBottom: 20 }}>
            <div style={{ fontSize: 10, color: "#9ca3af", marginBottom: 4 }}>Invite Code</div>
            <div className="hindi-title" style={{ fontSize: 22, fontWeight: 900, color: "#7f1d1d", letterSpacing: 3 }}>
              {code.toUpperCase()}
            </div>
          </div>
        )}

        <button
          onClick={() => navigate("/login")}
          className="hindi-title"
          style={{ width: "100%", padding: "14px 0", background: "linear-gradient(135deg,#7f1d1d,#ea580c)", color: "#fff", border: "none", borderRadius: 16, fontSize: 15, fontWeight: 700, cursor: "pointer" }}
        >
          {tx("मुफ्त Join करें 🙏", "Join Free 🙏")}
        </button>

        <p className="hindi-body" style={{ fontSize: 11, color: "#9ca3af", marginTop: 12 }}>
          3 सेकंड में अपने आप redirect होगा…
        </p>
      </motion.div>
    </div>
  );
}
