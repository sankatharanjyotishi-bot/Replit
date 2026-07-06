// ─── posterTemplates.ts ───────────────────────────────────────────────────────
// Renders a branded 1080×1080 PNG for each of the 5 content types.
//
// All templates share:
//   - Saffron / gold / maroon colour palette
//   - Noto Devanagari fonts (registered in posterRenderer.ts)
//   - OM motif in the header
//   - www.sankatharan.in watermark in the footer
//
// Usage:
//   import { renderContentPoster } from "./posterTemplates.js";
//   const buf = renderContentPoster(contentData);   // returns a PNG Buffer

import { createCanvas, GlobalFonts } from "@napi-rs/canvas";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import type {
  ContentData, PanchangData, RashifalData,
  LuckyData, KundliData, PredictionData,
} from "./fetchContent.js";
import { renderPoster } from "./posterRenderer.js";   // reuse existing panchang template
import { buildDailyContent }  from "./contentBuilder.js";

// ── Register fonts (safe to call multiple times — @napi-rs deduplicates) ──────
// Resolve relative to the compiled bundle file, not process.cwd().
const _tplBundleDir = dirname(fileURLToPath(import.meta.url));
const FONTS = join(_tplBundleDir, "..", "fonts");
try {
  GlobalFonts.registerFromPath(join(FONTS, "NotoSansDevanagari.ttf"),  "NotoSans");
  GlobalFonts.registerFromPath(join(FONTS, "NotoSerifDevanagari.ttf"), "NotoSerif");
} catch { /* already registered or file missing — poster renderer handles it */ }

// ── Shared palette ────────────────────────────────────────────────────────────
const SAFFRON = "#E07B00";
const MAROON  = "#6B1C1C";
const GOLD    = "#F5C518";
const WHITE   = "#FFFFFF";
const SHADOW  = "rgba(107,28,28,0.18)";
const SIZE    = 1080;

// ── Shared drawing helpers ────────────────────────────────────────────────────

type Ctx = ReturnType<ReturnType<typeof createCanvas>["getContext"]>;

function roundRect(ctx: Ctx, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.arcTo(x + w, y, x + w, y + r, r);
  ctx.lineTo(x + w, y + h - r);
  ctx.arcTo(x + w, y + h, x + w - r, y + h, r);
  ctx.lineTo(x + r, y + h);
  ctx.arcTo(x, y + h, x, y + h - r, r);
  ctx.lineTo(x, y + r);
  ctx.arcTo(x, y, x + r, y, r);
  ctx.closePath();
}

/** Draw text and wrap to next line when it exceeds maxWidth. Returns final Y. */
function drawWrapped(ctx: Ctx, text: string, x: number, y: number, maxW: number, lineH: number): number {
  const words = text.split(" ");
  let line = "";
  let cy = y;
  for (const w of words) {
    const test = line ? `${line} ${w}` : w;
    if (ctx.measureText(test).width > maxW && line) {
      ctx.fillText(line, x, cy);
      line = w;
      cy += lineH;
    } else { line = test; }
  }
  if (line) { ctx.fillText(line, x, cy); cy += lineH; }
  return cy;
}

/** Draw the common gradient background + double border */
function drawBackground(ctx: Ctx) {
  const bg = ctx.createLinearGradient(0, 0, 0, SIZE);
  bg.addColorStop(0, "#FFF3E0");
  bg.addColorStop(0.4, "#FFE0B2");
  bg.addColorStop(1, "#FFCCBC");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, SIZE, SIZE);

  ctx.strokeStyle = SAFFRON; ctx.lineWidth = 8;
  roundRect(ctx, 20, 20, SIZE - 40, SIZE - 40, 28); ctx.stroke();
  ctx.strokeStyle = GOLD; ctx.lineWidth = 3;
  roundRect(ctx, 30, 30, SIZE - 60, SIZE - 60, 22); ctx.stroke();
}

/** Draw the maroon header band with OM + title + subtitle */
function drawHeader(ctx: Ctx, title: string, subtitle: string) {
  const hGrad = ctx.createLinearGradient(0, 55, SIZE, 180);
  hGrad.addColorStop(0, MAROON); hGrad.addColorStop(1, "#8B2525");
  ctx.fillStyle = hGrad;
  roundRect(ctx, 40, 55, SIZE - 80, 130, 18); ctx.fill();

  ctx.fillStyle = GOLD; ctx.font = "bold 72px NotoSerif";
  ctx.textAlign = "left"; ctx.fillText("ॐ", 72, 148);

  ctx.fillStyle = WHITE; ctx.font = "bold 46px NotoSerif";
  ctx.textAlign = "center"; ctx.fillText(title, SIZE / 2 + 20, 126);

  ctx.fillStyle = GOLD; ctx.font = "26px NotoSans";
  ctx.fillText(subtitle, SIZE / 2 + 20, 164);
}

/** Draw the common saffron/gold footer with logo + URL */
function drawFooter(ctx: Ctx) {
  const fGrad = ctx.createLinearGradient(0, SIZE - 85, SIZE, SIZE - 30);
  fGrad.addColorStop(0, MAROON); fGrad.addColorStop(1, SAFFRON);
  ctx.fillStyle = fGrad;
  roundRect(ctx, 40, SIZE - 85, SIZE - 80, 62, 14); ctx.fill();

  ctx.fillStyle = WHITE; ctx.font = "bold 26px NotoSans";
  ctx.textAlign = "center";
  ctx.fillText("संकटहरण — ज्योतिष · पूजा · उपाय", SIZE / 2, SIZE - 58);
  ctx.fillStyle = GOLD; ctx.font = "22px NotoSans";
  ctx.fillText("www.sankatharan.in", SIZE / 2, SIZE - 33);
}

/** Draw a white card with a saffron left accent bar */
function drawCard(ctx: Ctx, x: number, y: number, w: number, h: number) {
  ctx.fillStyle = SHADOW;
  roundRect(ctx, x + 4, y + 4, w, h, 14); ctx.fill();
  ctx.fillStyle = WHITE;
  roundRect(ctx, x, y, w, h, 14); ctx.fill();
  ctx.fillStyle = SAFFRON;
  roundRect(ctx, x, y, 8, h, 14); ctx.fill();
}

// ── Template 1: Panchang — reuses existing renderer ───────────────────────────
function renderPanchangPoster(_data: PanchangData): Buffer {
  // The existing renderPoster() builds its own content internally,
  // so we just call it directly — no need to pass data again.
  return renderPoster(buildDailyContent());
}

// ── Template 2: Rashifal — 12 rashis in a 2-column grid ──────────────────────
function renderRashifalPoster(data: RashifalData): Buffer {
  const canvas = createCanvas(SIZE, SIZE);
  const ctx    = canvas.getContext("2d");
  drawBackground(ctx);
  drawHeader(ctx, "दैनिक राशिफल", "आज की राशि भविष्यवाणी — " + new Date().toLocaleDateString("hi-IN"));

  const rashis  = data.rashis.slice(0, 12);
  const COLS    = 2;
  const CARD_W  = 460;
  const CARD_H  = 76;
  const GAP_X   = 20;
  const GAP_Y   = 12;
  const START_X = (SIZE - (COLS * CARD_W + GAP_X)) / 2;
  const START_Y = 210;

  rashis.forEach((r, i) => {
    const col = i % COLS;
    const row = Math.floor(i / COLS);
    const cx  = START_X + col * (CARD_W + GAP_X);
    const cy  = START_Y + row * (CARD_H + GAP_Y);
    drawCard(ctx, cx, cy, CARD_W, CARD_H);

    ctx.fillStyle = MAROON; ctx.font = "bold 20px NotoSans";
    ctx.textAlign = "left";
    ctx.fillText(r.name, cx + 18, cy + 28);

    ctx.fillStyle = "#333"; ctx.font = "18px NotoSans";
    const pred = r.prediction.length > 38 ? r.prediction.slice(0, 36) + "…" : r.prediction;
    ctx.fillText(pred, cx + 18, cy + 56);
  });

  drawFooter(ctx);
  return canvas.toBuffer("image/png");
}

// ── Template 3: Lucky Number ──────────────────────────────────────────────────
function renderLuckyPoster(data: LuckyData): Buffer {
  const canvas = createCanvas(SIZE, SIZE);
  const ctx    = canvas.getContext("2d");
  drawBackground(ctx);
  drawHeader(ctx, "आज का शुभ अंक", "भाग्यशाली संख्या व रंग");

  // Big lucky number circle
  ctx.fillStyle = MAROON;
  ctx.beginPath(); ctx.arc(SIZE / 2, 430, 160, 0, Math.PI * 2); ctx.fill();

  ctx.strokeStyle = GOLD; ctx.lineWidth = 6;
  ctx.beginPath(); ctx.arc(SIZE / 2, 430, 168, 0, Math.PI * 2); ctx.stroke();

  ctx.fillStyle = GOLD; ctx.font = "bold 160px NotoSerif";
  ctx.textAlign = "center"; ctx.textBaseline = "middle";
  ctx.fillText(String(data.number), SIZE / 2, 440);
  ctx.textBaseline = "alphabetic";

  // Lucky color strip
  ctx.fillStyle = MAROON;
  roundRect(ctx, 60, 630, SIZE - 120, 76, 14); ctx.fill();
  ctx.fillStyle = GOLD; ctx.font = "bold 32px NotoSans";
  ctx.fillText(`🎨 शुभ रंग: ${data.color}`, SIZE / 2, 680);

  // Affirmation
  ctx.fillStyle = MAROON; ctx.font = "italic 26px NotoSerif";
  ctx.textAlign = "center";
  drawWrapped(ctx, `"${data.affirmation}"`, SIZE / 2, 740, SIZE - 140, 36);

  drawFooter(ctx);
  return canvas.toBuffer("image/png");
}

// ── Template 4: Celebrity Kundli ──────────────────────────────────────────────
function renderKundliPoster(data: KundliData): Buffer {
  const canvas = createCanvas(SIZE, SIZE);
  const ctx    = canvas.getContext("2d");
  drawBackground(ctx);
  drawHeader(ctx, "सेलेब्रिटी कुंडली", data.name);

  const items = [
    { label: "जन्म तिथि",  value: data.birthDate  },
    { label: "राशि",        value: data.rashi      },
    { label: "नक्षत्र",    value: data.nakshatra  },
  ];

  items.forEach((item, i) => {
    const y = 240 + i * 130;
    drawCard(ctx, 60, y, SIZE - 120, 110, );

    ctx.fillStyle = MAROON; ctx.font = "bold 22px NotoSans";
    ctx.textAlign = "left"; ctx.fillText(item.label, 90, y + 38);
    ctx.fillStyle = "#333"; ctx.font = "32px NotoSerif";
    ctx.fillText(item.value, 90, y + 82);
  });

  // Personality block
  const pY = 640;
  ctx.fillStyle = MAROON; ctx.font = "bold 26px NotoSans";
  ctx.textAlign = "center"; ctx.fillText("✨ व्यक्तित्व", SIZE / 2, pY);
  ctx.fillStyle = "#333"; ctx.font = "24px NotoSerif";
  drawWrapped(ctx, data.personality, SIZE / 2, pY + 36, SIZE - 140, 34);

  drawFooter(ctx);
  return canvas.toBuffer("image/png");
}

// ── Template 5: 2026 Prediction ───────────────────────────────────────────────
function renderPredictionPoster(data: PredictionData): Buffer {
  const canvas = createCanvas(SIZE, SIZE);
  const ctx    = canvas.getContext("2d");
  drawBackground(ctx);
  drawHeader(ctx, "2026 भविष्यवाणी", "वार्षिक राशिफल — संकटहरण");

  // Year badge
  ctx.fillStyle = MAROON;
  roundRect(ctx, 380, 220, 320, 80, 16); ctx.fill();
  ctx.fillStyle = GOLD; ctx.font = "bold 52px NotoSerif";
  ctx.textAlign = "center"; ctx.fillText("२०२६", SIZE / 2, 278);

  // Headline card
  drawCard(ctx, 60, 330, SIZE - 120, 110);
  ctx.fillStyle = MAROON; ctx.font = "bold 28px NotoSerif";
  ctx.textAlign = "center";
  drawWrapped(ctx, data.headline, SIZE / 2, 370, SIZE - 160, 38);

  // Body text
  ctx.fillStyle = "#333"; ctx.font = "26px NotoSans";
  ctx.textAlign = "center";
  drawWrapped(ctx, data.body, SIZE / 2, 490, SIZE - 140, 38);

  // Decorative divider
  ctx.strokeStyle = SAFFRON; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(100, 820); ctx.lineTo(SIZE - 100, 820); ctx.stroke();

  ctx.fillStyle = GOLD; ctx.font = "italic 24px NotoSerif";
  ctx.textAlign = "center"; ctx.fillText("🔮 भविष्य उज्जवल है — संकटहरण", SIZE / 2, 858);

  drawFooter(ctx);
  return canvas.toBuffer("image/png");
}

// ── Unified dispatcher ────────────────────────────────────────────────────────

/** Render the right poster template for the given content. Returns a PNG Buffer. */
export function renderContentPoster(data: ContentData): Buffer {
  switch (data.type) {
    case "panchang":   return renderPanchangPoster(data);
    case "rashifal":   return renderRashifalPoster(data);
    case "lucky":      return renderLuckyPoster(data);
    case "kundli":     return renderKundliPoster(data);
    case "prediction": return renderPredictionPoster(data);
  }
}
