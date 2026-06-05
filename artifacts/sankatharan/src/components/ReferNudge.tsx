import { motion, AnimatePresence } from "framer-motion";

interface ReferNudgeProps {
  type: "kundli" | "puja";
  teaser?: string;
  pujaName?: string;
  visible: boolean;
  onDismiss: () => void;
}

function getCode(): string {
  try {
    const stored = JSON.parse(localStorage.getItem("sk_referral") || "{}");
    if (stored.code) return stored.code as string;
  } catch { /* ignore */ }
  const profile = JSON.parse(localStorage.getItem("sk_profile") || "{}");
  const phone: string = profile.phone || "";
  return "SK" + (phone.replace(/\D/g, "").slice(-6) || "XXXXXX");
}

function buildMessage(type: "kundli" | "puja", code: string, teaser?: string, pujaName?: string): string {
  const link = `https://sankatharan.in/join/${code}`;
  if (type === "kundli") {
    return `🔯 *मेरी कुंडली का रहस्य!*

नमस्ते! मैंने अभी संकटहरण पर अपनी कुंडली बनाई 🙏${teaser ? `\n\n✨ AI पंडित जी ने बताया:\n"${teaser}…"` : ""}

आप भी मुफ्त में बनाएं:
🔗 ${link}

मेरे code से join करें → ${code}
और पाएं 25 मिनट Free AI पंडित जी! 🎁

ॐ नमः शिवाय 🙏`;
  }
  return `🪔 *आज की पूजा पूरी हुई!*${pujaName ? ` ${pujaName}` : ""}

मैंने आज संकटहरण पर पूजा विधि पूरी की 🙏
AI पंडित जी ने बताया — मंत्र, विधि, सामग्री — सब हिंदी में, मुफ्त!

आप भी करें:
🔗 ${link}

Code: *${code}* → join करें, 25 मिनट Free पाएं!

ॐ नमः शिवाय 🙏`;
}

export default function ReferNudge({ type, teaser, pujaName, visible, onDismiss }: ReferNudgeProps) {
  const code = getCode();
  const msg = buildMessage(type, code, teaser, pujaName);

  const onShare = () => {
    window.open(`https://wa.me/?text=${encodeURIComponent(msg)}`, "_blank");
    onDismiss();
  };

  const title = type === "kundli"
    ? "दोस्त को Free कुंडली Gift करें 🎁"
    : "पूजा की जानकारी दोस्तों को भेजें 🪔";

  const subtitle = type === "kundli"
    ? "दोस्त को invite करें — आप दोनों को 25 मिनट Free AI पंडित जी मिलेंगे!"
    : "पूजा की विधि दोस्तों के साथ शेयर करें — वो भी free join करें!";

  return (
    <AnimatePresence>
      {visible && (
        <>
          <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            onClick={onDismiss}
            style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.45)", zIndex: 900 }}
          />
          <motion.div
            initial={{ y: "100%" }} animate={{ y: 0 }} exit={{ y: "100%" }}
            transition={{ type: "spring", damping: 28, stiffness: 300 }}
            style={{ position: "fixed", bottom: 0, left: 0, right: 0, zIndex: 901, background: "#fff", borderRadius: "24px 24px 0 0", padding: 24, maxWidth: 500, margin: "0 auto" }}
          >
            <div style={{ width: 40, height: 4, background: "#e5e7eb", borderRadius: 2, margin: "0 auto 20px" }} />

            <div style={{ textAlign: "center", marginBottom: 20 }}>
              <div style={{ fontSize: 44, marginBottom: 10 }}>{type === "kundli" ? "🔯" : "🪔"}</div>
              <h3 className="hindi-title" style={{ fontSize: 17, fontWeight: 900, color: "#7f1d1d", marginBottom: 6, lineHeight: 1.3 }}>
                {title}
              </h3>
              <p className="hindi-body" style={{ fontSize: 12, color: "#6b7280", lineHeight: 1.7 }}>
                {subtitle}
              </p>
            </div>

            <div style={{ background: "#fff7ed", border: "1.5px dashed rgba(185,28,28,0.3)", borderRadius: 12, padding: "10px 16px", textAlign: "center", marginBottom: 16 }}>
              <div style={{ fontSize: 10, color: "#9ca3af", marginBottom: 2 }}>आपका Invite Code</div>
              <div className="hindi-title" style={{ fontSize: 20, fontWeight: 900, color: "#7f1d1d", letterSpacing: 3 }}>{code}</div>
              <div style={{ fontSize: 11, color: "#6b7280", marginTop: 2 }}>sankatharan.in/join/{code}</div>
            </div>

            <button
              onClick={onShare}
              className="hindi-title"
              style={{ width: "100%", padding: 14, border: "none", borderRadius: 14, background: "linear-gradient(135deg,#25d366,#128c7e)", color: "#fff", fontWeight: 700, fontSize: 14, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: 8, marginBottom: 10, boxShadow: "0 4px 16px rgba(37,211,102,0.3)" }}
            >
              <svg viewBox="0 0 24 24" width="18" height="18" fill="white" style={{ flexShrink: 0 }}>
                <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
              </svg>
              WhatsApp पर शेयर करें
            </button>

            <button
              onClick={onDismiss}
              className="hindi-body"
              style={{ width: "100%", padding: 12, border: "1.5px solid rgba(185,28,28,0.15)", borderRadius: 14, background: "transparent", color: "#9ca3af", fontSize: 13, cursor: "pointer" }}
            >
              अभी नहीं
            </button>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
