import { useTranslation } from "react-i18next";
import type { LangCode } from "@/i18n";

/**
 * useLang — single import for all i18n needs.
 *
 *   const { t, lang, tx, isHindi } = useLang();
 *
 * tx(hi, en, others?)
 *   Returns `en` for English, `hi` for Hindi, and the matching `others` entry
 *   for every other language code — falling back to `en` if not provided.
 *   Use this to inline-translate any hardcoded Hindi string without adding keys
 *   to the i18n dictionary.
 *
 * MANTRA EXCEPTION — do NOT pass mantra/shloka/doha text through tx().
 * Those strings must remain in their original Sanskrit/Hindi script at all times.
 */
export function useLang() {
  const { t, i18n } = useTranslation();
  const lang = i18n.language as LangCode;

  function tx(hi: string, en: string, others?: Partial<Record<LangCode, string>>): string {
    if (lang === "hi") return hi;
    if (others && others[lang]) return others[lang]!;
    return en;
  }

  return { t, lang, tx, isHindi: lang === "hi" };
}
