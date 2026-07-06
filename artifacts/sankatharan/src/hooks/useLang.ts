// ── useLang.ts ────────────────────────────────────────────────────────────────
// Single import for all language needs.
//
//   const { t, tx, lang, isHindi, setLang } = useLang();
//
// t("nav.home")          — dictionary lookup (en/hi)
// tx("पंचांग", "Panchang") — inline translation without a key
// isHindi                — boolean shortcut for lang === "hi"
// setLang("en")          — change the active language
//
// MANTRA EXCEPTION — do NOT pass mantra/shloka/doha text through tx().
// Those strings must remain in their original Sanskrit/Hindi script at all times.

import { useLangContext } from "@/lib/LangContext";
import type { LangCode } from "@/i18n";

export function useLang() {
  const { lang, setLang, t } = useLangContext();

  function tx(hi: string, en: string, others?: Partial<Record<LangCode, string>>): string {
    if (lang === "hi") return hi;
    if (others?.[lang]) return others[lang]!;
    return en;
  }

  return { t, tx, lang, isHindi: lang === "hi", setLang };
}
