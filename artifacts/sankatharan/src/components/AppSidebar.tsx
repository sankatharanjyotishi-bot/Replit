import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { X, ChevronRight, ChevronDown } from "lucide-react";
import { useLocation } from "wouter";
import { useAuth } from "@/context/AuthContext";
import i18next from "i18next";
import { useTranslation } from "react-i18next";
import { LANG_OPTIONS, type LangCode } from "@/i18n";
import { WA_CHANNEL } from "@/lib/whatsapp";

interface Props {
  open: boolean;
  onClose: () => void;
}

/* ── inline SVG brand icons ─────────────────────────────────── */

function WhatsAppIcon({ size = 20 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" fill="none">
      <circle cx="16" cy="16" r="16" fill="#25D366" />
      <path d="M23.5 8.5A10.43 10.43 0 0 0 16 5.5a10.5 10.5 0 0 0-9.1 15.73L5.5 26.5l5.43-1.43A10.5 10.5 0 0 0 26.5 16a10.43 10.43 0 0 0-3-7.5zm-7.5 16.17a8.7 8.7 0 0 1-4.44-1.22l-.32-.19-3.22.85.86-3.14-.21-.33A8.75 8.75 0 1 1 16 24.67zm4.8-6.55c-.26-.13-1.55-.77-1.79-.85s-.42-.13-.59.13-.68.85-.83 1.02-.3.2-.57.07a7.14 7.14 0 0 1-2.1-1.3 7.87 7.87 0 0 1-1.45-1.81c-.15-.26 0-.4.11-.53s.26-.3.39-.46a1.76 1.76 0 0 0 .26-.43.49.49 0 0 0-.02-.46c-.07-.13-.59-1.43-.81-1.96s-.43-.44-.59-.45h-.5a.95.95 0 0 0-.7.33 2.93 2.93 0 0 0-.91 2.18 5.09 5.09 0 0 0 1.06 2.7 11.65 11.65 0 0 0 4.47 3.95c.62.27 1.11.43 1.49.55a3.58 3.58 0 0 0 1.65.1 2.69 2.69 0 0 0 1.76-1.25 2.18 2.18 0 0 0 .15-1.25c-.06-.11-.22-.18-.48-.31z" fill="#fff" />
    </svg>
  );
}

function InstagramIcon({ size = 22 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" fill="none">
      <defs>
        <linearGradient id="ig-g" x1="0%" y1="100%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#f09433" />
          <stop offset="25%" stopColor="#e6683c" />
          <stop offset="50%" stopColor="#dc2743" />
          <stop offset="75%" stopColor="#cc2366" />
          <stop offset="100%" stopColor="#bc1888" />
        </linearGradient>
      </defs>
      <rect width="32" height="32" rx="8" fill="url(#ig-g)" />
      <rect x="9" y="9" width="14" height="14" rx="4" stroke="#fff" strokeWidth="2" fill="none" />
      <circle cx="16" cy="16" r="3.5" stroke="#fff" strokeWidth="2" fill="none" />
      <circle cx="21" cy="11" r="1.2" fill="#fff" />
    </svg>
  );
}

function TwitterXIcon({ size = 22 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" fill="none">
      <rect width="32" height="32" rx="8" fill="#000" />
      <path d="M18.24 14.6 24.48 7.5h-1.48l-5.41 6.29L13.14 7.5H8l6.55 9.54L8 24.5h1.48l5.73-6.66 4.57 6.66H25l-6.76-9.9zm-2.03 2.35-.66-.95-5.27-7.53h2.27l4.25 6.08.66.95 5.54 7.92h-2.27l-4.52-6.47z" fill="#fff" />
    </svg>
  );
}

function FacebookIcon({ size = 22 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" fill="none">
      <rect width="32" height="32" rx="8" fill="#1877F2" />
      <path d="M22 16h-4v-2c0-.55.45-1 1-1h3V9h-3c-2.76 0-5 2.24-5 5v2h-3v4h3v8h4v-8h3l1-4z" fill="#fff" />
    </svg>
  );
}

function YouTubeIcon({ size = 22 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" fill="none">
      <rect width="32" height="32" rx="8" fill="#FF0000" />
      <path d="M25.8 11.6a2.77 2.77 0 0 0-1.95-1.96C22.1 9.2 16 9.2 16 9.2s-6.1 0-7.85.44A2.77 2.77 0 0 0 6.2 11.6C5.76 13.36 5.76 17 5.76 17s0 3.64.44 5.4a2.77 2.77 0 0 0 1.95 1.96C9.9 24.8 16 24.8 16 24.8s6.1 0 7.85-.44a2.77 2.77 0 0 0 1.95-1.96C26.24 20.64 26.24 17 26.24 17s0-3.64-.44-5.4z" fill="#FF0000" stroke="#fff" strokeWidth="0"/>
      <path d="M25.8 11.6a2.77 2.77 0 0 0-1.95-1.96C22.1 9.2 16 9.2 16 9.2s-6.1 0-7.85.44A2.77 2.77 0 0 0 6.2 11.6C5.76 13.36 5.76 17 5.76 17s0 3.64.44 5.4a2.77 2.77 0 0 0 1.95 1.96C9.9 24.8 16 24.8 16 24.8s6.1 0 7.85-.44a2.77 2.77 0 0 0 1.95-1.96C26.24 20.64 26.24 17 26.24 17s0-3.64-.44-5.4z" fill="#FF0000"/>
      <polygon points="13.5,13 13.5,21 20.5,17" fill="#fff"/>
    </svg>
  );
}

/* ── row component ──────────────────────────────────────────── */

function Row({
  icon,
  label,
  sublabel,
  onClick,
  chevron = true,
  danger = false,
}: {
  icon: React.ReactNode;
  label: string;
  sublabel?: string;
  onClick?: () => void;
  chevron?: boolean;
  danger?: boolean;
}) {
  return (
    <button
      onClick={onClick}
      style={{
        display: "flex", alignItems: "center", gap: 14,
        width: "100%", background: "none", border: "none",
        padding: "13px 20px", cursor: "pointer", textAlign: "left",
        minHeight: 52,
      }}
    >
      <span style={{ flexShrink: 0, display: "flex", alignItems: "center" }}>{icon}</span>
      <span style={{ flex: 1, minWidth: 0 }}>
        <span style={{
          display: "block", fontSize: 14.5, fontWeight: 500,
          fontFamily: "'Calibri','Carlito', 'Noto Sans Devanagari', sans-serif",
          color: danger ? "#dc2626" : "#1f2937", lineHeight: 1.2,
        }}>{label}</span>
        {sublabel && (
          <span style={{ display: "block", fontSize: 11.5, color: "#6b7280", marginTop: 1 }}>{sublabel}</span>
        )}
      </span>
      {chevron && <ChevronRight size={16} style={{ color: "#d1d5db", flexShrink: 0 }} />}
    </button>
  );
}

function Divider() {
  return <div style={{ height: 1, background: "#f3f4f6", margin: "4px 0" }} />;
}

/* ── main component ─────────────────────────────────────────── */

export default function AppSidebar({ open, onClose }: Props) {
  const [, navigate] = useLocation();
  const { user, logout } = useAuth();
  const { t } = useTranslation();
  const [langOpen, setLangOpen] = useState(false);
  const [currentLang, setCurrentLang] = useState<LangCode>(
    (i18next.language as LangCode) || "hi"
  );

  function go(path: string) {
    onClose();
    navigate(path);
  }

  function handleLangSelect(code: LangCode) {
    setCurrentLang(code);
    i18next.changeLanguage(code);
    if (typeof localStorage !== "undefined") localStorage.setItem("sk_lang", code);
    setLangOpen(false);
  }

  function handleLogout() {
    logout();
    onClose();
    navigate("/");
  }

  const initial = user?.name ? user.name.charAt(0).toUpperCase() : (user?.phone ? user.phone.charAt(3) : "?");

  return (
    <AnimatePresence>
      {open && (
        <>
          {/* Dim overlay */}
          <motion.div
            key="overlay"
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            transition={{ duration: 0.22 }}
            onClick={onClose}
            style={{
              position: "fixed", inset: 0, background: "rgba(0,0,0,0.45)",
              zIndex: 70,
            }}
          />

          {/* Drawer panel */}
          <motion.div
            key="drawer"
            initial={{ x: "-100%" }} animate={{ x: 0 }} exit={{ x: "-100%" }}
            transition={{ type: "tween", duration: 0.25, ease: "easeOut" }}
            style={{
              position: "fixed", top: 0, left: 0, bottom: 0,
              width: 300, background: "#fff", zIndex: 71,
              display: "flex", flexDirection: "column",
              overflowY: "auto", overscrollBehavior: "contain",
              boxShadow: "4px 0 24px rgba(0,0,0,0.15)",
            }}
          >
            {/* ── 1. Profile header ── */}
            <div style={{
              background: "linear-gradient(135deg, #7c2d12, #C2410C)",
              padding: "48px 20px 20px",
              position: "relative",
            }}>
              {/* X close */}
              <button
                onClick={onClose}
                style={{
                  position: "absolute", top: 10, right: 10,
                  width: 44, height: 44, borderRadius: "50%",
                  border: "none", background: "rgba(255,255,255,0.15)",
                  cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center",
                }}
              >
                <X size={16} style={{ color: "#fff" }} />
              </button>

              {user ? (
                <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
                  {/* Avatar circle */}
                  <div style={{
                    width: 52, height: 52, borderRadius: "50%",
                    background: "rgba(255,255,255,0.25)",
                    border: "2px solid rgba(255,255,255,0.5)",
                    display: "flex", alignItems: "center", justifyContent: "center",
                    flexShrink: 0,
                  }}>
                    <span style={{ color: "#fff", fontSize: 22, fontWeight: 700, fontFamily: "'Calibri','Carlito', sans-serif" }}>
                      {initial}
                    </span>
                  </div>
                  <div>
                    <div style={{ color: "#fff", fontWeight: 700, fontSize: 16, fontFamily: "'Calibri','Carlito', sans-serif", lineHeight: 1.2 }}>
                      {user.name || t("sb.default_user")}
                    </div>
                    <div style={{ color: "rgba(255,255,255,0.75)", fontSize: 13, marginTop: 3, fontFamily: "'Calibri','Carlito', sans-serif" }}>
                      {user.phone}
                    </div>
                  </div>
                </div>
              ) : (
                <button
                  onClick={() => go("/login")}
                  style={{
                    display: "flex", alignItems: "center", gap: 14,
                    background: "none", border: "none", cursor: "pointer", padding: 0,
                  }}
                >
                  <div style={{
                    width: 52, height: 52, borderRadius: "50%",
                    background: "rgba(255,255,255,0.18)",
                    border: "2px dashed rgba(255,255,255,0.5)",
                    display: "flex", alignItems: "center", justifyContent: "center",
                    flexShrink: 0,
                  }}>
                    <span style={{ fontSize: 24 }}>🙏</span>
                  </div>
                  <div>
                    <div style={{ color: "#fff", fontWeight: 700, fontSize: 16, fontFamily: "'Calibri','Carlito', sans-serif" }}>
                      {t("sb.login")}
                    </div>
                    <div style={{ color: "rgba(255,255,255,0.7)", fontSize: 12, marginTop: 2, fontFamily: "'Calibri','Carlito', sans-serif" }}>
                      {t("sb.login_sub")}
                    </div>
                  </div>
                </button>
              )}
            </div>

            {/* ── Menu items ── */}
            <div style={{ flex: 1 }}>

              {/* 2. My Account */}
              <Row
                icon={<span style={{ fontSize: 20 }}>👤</span>}
                label="My Account"
                onClick={() => go("/profile")}
              />

              {/* 3. Subscription */}
              <Row
                icon={<span style={{ fontSize: 20 }}>⭐</span>}
                label="Subscription"
                sublabel={t("sb.subscription_sub")}
                onClick={() => go("/wallet")}
              />

              {/* 4. Refer & Earn */}
              <Row
                icon={<span style={{ fontSize: 20 }}>🎁</span>}
                label="Refer & Earn"
                sublabel={t("sb.refer_sub")}
                onClick={() => go("/refer")}
              />

              {/* 5. WhatsApp Channel */}
              <Row
                icon={<WhatsAppIcon size={22} />}
                label="WhatsApp Channel"
                sublabel={t("sb.whatsapp_sub")}
                onClick={() => { window.open(WA_CHANNEL, "_blank"); onClose(); }}
              />

              {/* 6. Language */}
              <button
                onClick={() => setLangOpen(v => !v)}
                style={{
                  display: "flex", alignItems: "center", gap: 14,
                  width: "100%", background: "none", border: "none",
                  padding: "13px 20px", cursor: "pointer", textAlign: "left", minHeight: 52,
                }}
              >
                <span style={{ flexShrink: 0, fontSize: 20 }}>🌐</span>
                <span style={{ flex: 1 }}>
                  <span style={{ display: "block", fontSize: 14.5, fontWeight: 500, fontFamily: "'Calibri','Carlito', 'Noto Sans Devanagari', sans-serif", color: "#1f2937" }}>
                    {t("sb.language")}
                  </span>
                  <span style={{ display: "block", fontSize: 11.5, color: "#EA580C", marginTop: 1, fontFamily: "'Calibri','Carlito', sans-serif" }}>
                    {LANG_OPTIONS.find(l => l.code === currentLang)?.label ?? "हिन्दी"}
                  </span>
                </span>
                {langOpen
                  ? <ChevronDown size={16} style={{ color: "#EA580C", flexShrink: 0 }} />
                  : <ChevronRight size={16} style={{ color: "#d1d5db", flexShrink: 0 }} />}
              </button>

              {/* Language sub-list */}
              <AnimatePresence>
                {langOpen && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.18 }}
                    style={{ overflow: "hidden", background: "#fafafa" }}
                  >
                    {LANG_OPTIONS.map(lang => (
                      <button
                        key={lang.code}
                        onClick={() => handleLangSelect(lang.code)}
                        style={{
                          display: "flex", alignItems: "center", gap: 12,
                          width: "100%", background: "none", border: "none",
                          padding: "10px 20px 10px 54px", cursor: "pointer", textAlign: "left",
                        }}
                      >
                        <span style={{
                          width: 28, height: 28, borderRadius: "50%",
                          background: currentLang === lang.code ? "#EA580C" : "#f3f4f6",
                          display: "flex", alignItems: "center", justifyContent: "center",
                          fontSize: 11, fontWeight: 700, flexShrink: 0,
                          color: currentLang === lang.code ? "#fff" : "#6b7280",
                          fontFamily: "'Calibri','Carlito', sans-serif",
                        }}>
                          {lang.script}
                        </span>
                        <span style={{
                          fontSize: 13.5, fontFamily: "'Calibri','Carlito', 'Noto Sans Devanagari', sans-serif",
                          color: currentLang === lang.code ? "#EA580C" : "#374151",
                          fontWeight: currentLang === lang.code ? 600 : 400,
                        }}>
                          {lang.label}
                        </span>
                        {currentLang === lang.code && (
                          <span style={{ marginLeft: "auto", color: "#EA580C", fontSize: 14, fontWeight: 800 }}>✓</span>
                        )}
                      </button>
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>

              {/* 7. Festival Calendar */}
              <Row
                icon={<span style={{ fontSize: 20 }}>🪔</span>}
                label="Festival Calendar"
                sublabel="त्योहार व शुभ मुहूर्त"
                onClick={() => go("/festival-calendar")}
              />

              {/* 7b. Jeevan Sahayak */}
              <Row
                icon={<span style={{ fontSize: 20 }}>🕉️</span>}
                label="जीवन सहायक"
                sublabel="गीता ज्ञान + ज्योतिष + सरल उपाय"
                onClick={() => { onClose(); window.location.href = `${import.meta.env.BASE_URL}jeevan-sahayak.html`; }}
              />

              {/* ── divider 1 ── */}
              <Divider />

              {/* 8. About Us */}
              <Row
                icon={<span style={{ fontSize: 20 }}>ℹ️</span>}
                label="About Us"
                onClick={() => go("/about")}
              />

              {/* 9. FAQ */}
              <Row
                icon={<span style={{ fontSize: 20 }}>❓</span>}
                label="FAQ"
                onClick={() => go("/gyan")}
              />

              {/* 10. Feedback */}
              <Row
                icon={<span style={{ fontSize: 20 }}>💬</span>}
                label="Feedback"
                onClick={() => {
                  const msg = t("sb.feedback_msg");
                  window.open(`https://wa.me/919129224225?text=${encodeURIComponent(msg)}`, "_blank");
                  onClose();
                }}
              />

              {/* 11a. Rate App */}
              <Row
                icon={<span style={{ fontSize: 20 }}>⭐</span>}
                label="Rate App"
                sublabel="हमें 5★ दें"
                onClick={() => {
                  window.open("https://play.google.com/store/apps/details?id=in.sankatharan.app", "_blank");
                  onClose();
                }}
              />

              {/* 11b. Share App */}
              <Row
                icon={<span style={{ fontSize: 20 }}>🔗</span>}
                label="Share App"
                sublabel="दोस्तों को बताएं"
                onClick={() => {
                  const text = "संकटहरण — भारत का सबसे बड़ा हिंदी ज्योतिष ऐप 🙏\nhttps://www.sankatharan.in";
                  if (navigator.share) {
                    navigator.share({ title: "Sankatharan", text, url: "https://www.sankatharan.in" }).catch(() => {});
                  } else {
                    window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, "_blank");
                  }
                  onClose();
                }}
              />

              {/* ── divider 2 ── */}
              <Divider />

              {/* 12. Login / Logout */}
              {user ? (
                <Row
                  icon={<span style={{ fontSize: 20 }}>🚪</span>}
                  label="Logout"
                  onClick={handleLogout}
                  chevron={false}
                  danger
                />
              ) : (
                <Row
                  icon={<span style={{ fontSize: 20 }}>🔑</span>}
                  label={t("sb.login_menu")}
                  onClick={() => go("/login")}
                  chevron={false}
                />
              )}

              {/* 13. Privacy & Terms */}
              <Row
                icon={<span style={{ fontSize: 20 }}>🔒</span>}
                label="Privacy & Terms"
                sublabel="गोपनीयता नीति व शर्तें"
                onClick={() => go("/privacy")}
              />

              {/* ── divider 3 ── */}
              <Divider />

              {/* 14. Social row */}
              <div style={{ display: "flex", gap: 14, padding: "16px 20px 24px", alignItems: "center" }}>
                <span style={{ fontSize: 12, color: "#6b7280", fontFamily: "'Calibri','Carlito', sans-serif", marginRight: 2 }}>{t("sb.follow")}</span>
                <button
                  onClick={() => window.open("https://www.instagram.com/sankatharangenz?igsh=aDJ0bmN1YXB0NXk=", "_blank")}
                  style={{ background: "none", border: "none", cursor: "pointer", padding: 3, display: "flex" }}
                  aria-label="Instagram"
                ><InstagramIcon size={30} /></button>
                <button
                  onClick={() => window.open("https://x.com/sankatharanIN", "_blank")}
                  style={{ background: "none", border: "none", cursor: "pointer", padding: 3, display: "flex" }}
                  aria-label="X (Twitter)"
                ><TwitterXIcon size={30} /></button>
                <button
                  onClick={() => window.open("https://www.facebook.com/share/1Bv12k88A2/", "_blank")}
                  style={{ background: "none", border: "none", cursor: "pointer", padding: 3, display: "flex" }}
                  aria-label="Facebook"
                ><FacebookIcon size={30} /></button>
                <button
                  onClick={() => window.open("https://youtube.com/@sankatharan-ai-pandit-ji", "_blank")}
                  style={{ background: "none", border: "none", cursor: "pointer", padding: 3, display: "flex" }}
                  aria-label="YouTube"
                ><YouTubeIcon size={30} /></button>
              </div>

            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
