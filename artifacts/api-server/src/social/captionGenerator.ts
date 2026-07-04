// ─── captionGenerator.ts ─────────────────────────────────────────────────────
// Generates a short Hindi caption (≤280 chars) for each content type.
// Each caption ends with 3-5 hashtags and the sankatharan.in link.
// All captions are template-based — no AI call, zero extra cost.

import type { ContentData } from "./fetchContent.js";

// Hashtag sets per content type
const TAGS: Record<string, string> = {
  panchang:   "#पंचांग #ज्योतिष #Panchang #Jyotish #Sankatharan",
  rashifal:   "#राशिफल #Rashifal #DailyHoroscope #ज्योतिष #Sankatharan",
  lucky:      "#शुभअंक #LuckyNumber #ज्योतिष #DailyLuck #Sankatharan",
  kundli:     "#कुंडली #Kundli #CelebrityAstrology #ज्योतिष #Sankatharan",
  prediction: "#भविष्यवाणी #2026 #Prediction #ज्योतिष #Sankatharan",
};

const SITE = "🌐 sankatharan.in";

/** Trim a string to fit within a character budget. */
function fit(text: string, budget: number): string {
  return text.length <= budget ? text : text.slice(0, budget - 1) + "…";
}

/** Build the final caption — always ≤ 280 characters. */
export function generateCaption(data: ContentData): string {
  const tags = TAGS[data.type] ?? "#Sankatharan";
  // Reserve space for tags + site link + newlines
  const reserved = tags.length + SITE.length + 3; // 3 = two \n + space
  const budget   = 280 - reserved;

  let body: string;

  switch (data.type) {
    case "panchang":
      body = fit(
        `🌸 आज का दिव्य पंचांग 🌸\n` +
        `📅 ${data.dateHindi}\n` +
        `📿 तिथि: ${data.tithi}\n` +
        `⭐ नक्षत्र: ${data.nakshatra}\n` +
        `🌅 उदय: ${data.sunrise}  🌇 अस्त: ${data.sunset}\n` +
        `🔮 ${data.rashifalHeadline}`,
        budget,
      );
      break;

    case "rashifal": {
      // Show headline + first 2 rashis as a teaser
      const teaser = data.rashis.slice(0, 2)
        .map(r => `${r.name}: ${r.prediction.slice(0, 30)}…`)
        .join("\n");
      body = fit(`🔮 दैनिक राशिफल — आज का राशिफल जानें!\n${teaser}\n...और सभी 12 राशियाँ 👇`, budget);
      break;
    }

    case "lucky":
      body = fit(
        `🍀 आज का शुभ अंक: ${data.number}\n` +
        `🎨 शुभ रंग: ${data.color}\n` +
        `💫 ${data.affirmation}`,
        budget,
      );
      break;

    case "kundli":
      body = fit(
        `✨ आज की सेलेब्रिटी कुंडली\n` +
        `👤 ${data.name}\n` +
        `♈ राशि: ${data.rashi} | ⭐ नक्षत्र: ${data.nakshatra}\n` +
        `${data.personality}`,
        budget,
      );
      break;

    case "prediction":
      body = fit(
        `🔮 2026 वार्षिक भविष्यवाणी\n` +
        `${data.headline}\n` +
        `${data.body}`,
        budget,
      );
      break;
  }

  const caption = `${body}\n\n${SITE}\n${tags}`;

  // Safety check — should never exceed 280 but log a warning if it does
  if (caption.length > 280) {
    console.warn(`[captionGenerator] Caption exceeded 280 chars (${caption.length}) for type: ${data.type}`);
  }

  return caption;
}
