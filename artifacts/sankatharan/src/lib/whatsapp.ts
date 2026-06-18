// ── WhatsApp configuration ────────────────────────────────────────────────────
// Set VITE_WA_NUMBER  = your WhatsApp Business number (digits only, e.g. 919876543210)
// Set VITE_WA_CHANNEL = your WhatsApp Channel link (from WhatsApp > Channels > Invite Link)

export const WA_PHONE   = (import.meta.env.VITE_WA_NUMBER   as string | undefined) ?? "919129224225";
export const WA_CHANNEL = (import.meta.env.VITE_WA_CHANNEL  as string | undefined) ?? "https://whatsapp.com/channel/0029VbDBsg6CXC3SFDv8Do3X";

/** Returns a click-to-chat URL with a pre-filled message */
export function waChatUrl(message: string): string {
  return `https://wa.me/${WA_PHONE}?text=${encodeURIComponent(message)}`;
}

/** Default opener messages per context */
export const WA_MESSAGES = {
  default:   "नमस्ते! 🙏 मुझे ज्योतिष सहायता चाहिए।",
  kundli:    "नमस्ते! 🔯 मुझे अपनी कुंडली के बारे में पूछना है।",
  rashifal:  "नमस्ते! ♈ मुझे आज का राशिफल चाहिए।",
  panchang:  "नमस्ते! 📅 आज का पंचांग और शुभ मुहूर्त क्या है?",
  upay:      "नमस्ते! 🌿 मुझे ज्योतिष उपाय जानने हैं।",
  vivah:     "नमस्ते! 💍 विवाह मुहूर्त के बारे में पूछना है।",
  career:    "नमस्ते! 💼 करियर के बारे में ज्योतिष सलाह चाहिए।",
} as const;
