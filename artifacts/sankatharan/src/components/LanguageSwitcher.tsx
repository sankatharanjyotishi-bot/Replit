import { useState, useRef, useEffect } from "react";
import { useTranslation } from "react-i18next";
import { LANG_OPTIONS, type LangCode } from "@/i18n";
import { ChevronDown } from "lucide-react";

export default function LanguageSwitcher() {
  const { i18n } = useTranslation();
  const current = i18n.language as LangCode;
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  const currentOpt = LANG_OPTIONS.find(o => o.code === current) ?? LANG_OPTIONS[0];

  const handleChange = (code: LangCode) => {
    i18n.changeLanguage(code);
    localStorage.setItem("sk_lang", code);
    setOpen(false);
  };

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  return (
    <div ref={ref} style={{ position: "relative" }}>
      <button
        onClick={() => setOpen(v => !v)}
        aria-label="Select language"
        style={{
          display: "flex", alignItems: "center", gap: 3,
          border: "1.5px solid #e5e7eb", borderRadius: 20,
          padding: "5px 9px", background: "#fff", cursor: "pointer",
          fontFamily: "'Noto Serif Devanagari','Calibri','Carlito',sans-serif",
          fontSize: 12, fontWeight: 700, color: "#C2410C",
          whiteSpace: "nowrap",
        }}
      >
        {currentOpt.script}
        <ChevronDown
          size={11}
          style={{
            color: "#9ca3af", marginLeft: 1,
            transform: open ? "rotate(180deg)" : "none",
            transition: "transform .15s",
          }}
        />
      </button>

      {open && (
        <div style={{
          position: "absolute", right: 0, top: "calc(100% + 6px)", zIndex: 200,
          background: "#fff", borderRadius: 14,
          boxShadow: "0 8px 24px rgba(0,0,0,0.13), 0 1px 4px rgba(0,0,0,0.06)",
          border: "1px solid rgba(0,0,0,0.07)", minWidth: 148, overflow: "hidden",
        }}>
          {LANG_OPTIONS.map(opt => {
            const active = current === opt.code;
            return (
              <button
                key={opt.code}
                onClick={() => handleChange(opt.code)}
                style={{
                  display: "flex", alignItems: "center", gap: 10,
                  width: "100%", padding: "10px 14px", border: "none",
                  background: active ? "#fff7ed" : "transparent",
                  cursor: "pointer", textAlign: "left",
                  borderLeft: active ? "3px solid #EA580C" : "3px solid transparent",
                  transition: "background .1s",
                }}
              >
                <span style={{
                  width: 24, fontSize: 13, fontWeight: 700, textAlign: "center",
                  color: active ? "#C2410C" : "#374151",
                  fontFamily: "'Noto Serif Devanagari','Noto Serif Gujarati','Noto Serif Telugu','Noto Serif Tamil','Noto Serif Malayalam',serif",
                }}>{opt.script}</span>
                <span style={{
                  fontSize: 13, color: active ? "#C2410C" : "#374151",
                  fontWeight: active ? 700 : 400,
                  fontFamily: "'Noto Serif Devanagari','Noto Serif Gujarati','Noto Serif Telugu','Noto Serif Tamil','Noto Serif Malayalam',serif",
                }}>{opt.label}</span>
                {active && (
                  <span style={{ marginLeft: "auto", fontSize: 11, color: "#EA580C" }}>✓</span>
                )}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
