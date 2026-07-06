// ── LangContext.tsx ───────────────────────────────────────────────────────────
// Simple React context that owns language state.
// No external library — just useState + localStorage.
//
// t("nav.home")   → looks up translations[lang].nav.home
//                 → falls back to translations["en"].nav.home
//                 → falls back to the key string itself

import { createContext, useCallback, useContext, useState, type ReactNode } from "react";
import type { LangCode } from "@/i18n";
import { translations } from "./translations";

interface LangCtx {
  lang: LangCode;
  setLang: (code: LangCode) => void;
  t: (key: string) => string;
}

const LangContext = createContext<LangCtx | null>(null);

function dotGet(obj: Record<string, unknown>, key: string): string | undefined {
  const parts = key.split(".");
  let cur: unknown = obj;
  for (const part of parts) {
    if (cur == null || typeof cur !== "object") return undefined;
    cur = (cur as Record<string, unknown>)[part];
  }
  return typeof cur === "string" ? cur : undefined;
}

export function LangProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<LangCode>(() => {
    try { return (localStorage.getItem("sk_lang") as LangCode) ?? "hi"; }
    catch { return "hi"; }
  });

  const setLang = useCallback((code: LangCode) => {
    setLangState(code);
    try { localStorage.setItem("sk_lang", code); } catch { /* */ }
  }, []);

  const t = useCallback((key: string): string => {
    const dict = translations as Record<string, Record<string, unknown>>;
    return (
      dotGet(dict[lang] ?? {}, key) ??
      dotGet(dict["en"] ?? {},  key) ??
      key
    );
  }, [lang]);

  return (
    <LangContext.Provider value={{ lang, setLang, t }}>
      {children}
    </LangContext.Provider>
  );
}

export function useLangContext(): LangCtx {
  const ctx = useContext(LangContext);
  if (!ctx) throw new Error("useLangContext must be used inside <LangProvider>");
  return ctx;
}
