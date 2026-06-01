import { useTranslation } from "react-i18next";
import { LANG_OPTIONS, type LangCode } from "@/i18n";

export default function LanguageSwitcher() {
  const { i18n } = useTranslation();
  const current = i18n.language as LangCode;

  const handleChange = (code: LangCode) => {
    i18n.changeLanguage(code);
    localStorage.setItem("sk_lang", code);
  };

  return (
    <div
      className="flex items-center gap-1 px-3 py-1.5 overflow-x-auto hide-scrollbar"
      style={{ background: "#fff8f0", borderBottom: "1px solid rgba(185,28,28,0.10)" }}
      aria-label="Language selector"
    >
      {LANG_OPTIONS.map((opt) => {
        const active = current === opt.code;
        return (
          <button
            key={opt.code}
            onClick={() => handleChange(opt.code)}
            title={opt.label}
            aria-pressed={active}
            style={{
              flexShrink: 0,
              padding: "3px 9px",
              borderRadius: 20,
              border: active ? "1.5px solid #b91c1c" : "1.5px solid rgba(185,28,28,0.18)",
              background: active ? "#7f1d1d" : "transparent",
              color: active ? "#fff" : "#7f1d1d",
              fontSize: 11,
              fontWeight: active ? 700 : 500,
              cursor: "pointer",
              lineHeight: 1.5,
              transition: "all .15s",
              fontFamily: "'Noto Serif Devanagari','Noto Serif Gujarati','Noto Serif Telugu','Noto Serif Tamil','Noto Serif Malayalam',serif",
            }}
          >
            {opt.script}
          </button>
        );
      })}
    </div>
  );
}
