// ─── posterRenderer.ts ───────────────────────────────────────────────────────
// Generates a 1080×1080 px branded Hindi panchang poster as a PNG Buffer.
// Uses @napi-rs/canvas for server-side rendering without a browser.

import { createCanvas, GlobalFonts } from "@napi-rs/canvas";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import type { DailyContent } from "./contentBuilder.js";

// ── Register Devanagari fonts bundled with the project ────────────────────────
// Use import.meta.url so the path is always relative to the compiled bundle
// (dist/index.mjs → ../fonts), regardless of process.cwd() at startup.
const _bundleDir = dirname(fileURLToPath(import.meta.url)); // .../dist/
const FONTS = join(_bundleDir, "..", "fonts");              // .../fonts/
GlobalFonts.registerFromPath(join(FONTS, "NotoSansDevanagari.ttf"),  "NotoSans");
GlobalFonts.registerFromPath(join(FONTS, "NotoSerifDevanagari.ttf"), "NotoSerif");

// ── Colour palette (matches Sankatharan saffron/maroon theme) ─────────────────
const SAFFRON  = "#E07B00"; // main saffron orange
const MAROON   = "#6B1C1C"; // deep maroon
const GOLD     = "#F5C518"; // bright gold accents
const CREAM    = "#FFF8F0"; // off-white background
const WHITE    = "#FFFFFF";
const SHADOW   = "rgba(107,28,28,0.18)";

// ── Helpers ───────────────────────────────────────────────────────────────────
function roundRect(
  ctx: ReturnType<ReturnType<typeof createCanvas>["getContext"]>,
  x: number, y: number, w: number, h: number, r: number
) {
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

function drawTextWrapped(
  ctx: ReturnType<ReturnType<typeof createCanvas>["getContext"]>,
  text: string, x: number, y: number, maxWidth: number, lineHeight: number
): number {
  const words = text.split(" ");
  let line = "";
  let currentY = y;
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && line) {
      ctx.fillText(line, x, currentY);
      line = word;
      currentY += lineHeight;
    } else {
      line = test;
    }
  }
  if (line) { ctx.fillText(line, x, currentY); currentY += lineHeight; }
  return currentY;
}

// ── Main render function ───────────────────────────────────────────────────────
export function renderPoster(content: DailyContent): Buffer {
  const SIZE = 1080;
  const canvas = createCanvas(SIZE, SIZE);
  const ctx = canvas.getContext("2d");

  // ── Background gradient ───────────────────────────────────────────────────
  const bg = ctx.createLinearGradient(0, 0, 0, SIZE);
  bg.addColorStop(0, "#FFF3E0");
  bg.addColorStop(0.4, "#FFE0B2");
  bg.addColorStop(1, "#FFCCBC");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, SIZE, SIZE);

  // ── Decorative border ─────────────────────────────────────────────────────
  ctx.strokeStyle = SAFFRON;
  ctx.lineWidth = 8;
  roundRect(ctx, 20, 20, SIZE - 40, SIZE - 40, 28);
  ctx.stroke();

  ctx.strokeStyle = GOLD;
  ctx.lineWidth = 3;
  roundRect(ctx, 30, 30, SIZE - 60, SIZE - 60, 22);
  ctx.stroke();

  // ── Header band ───────────────────────────────────────────────────────────
  const headerGrad = ctx.createLinearGradient(0, 55, SIZE, 180);
  headerGrad.addColorStop(0, MAROON);
  headerGrad.addColorStop(1, "#8B2525");
  ctx.fillStyle = headerGrad;
  roundRect(ctx, 40, 55, SIZE - 80, 130, 18);
  ctx.fill();

  // OM symbol
  ctx.fillStyle = GOLD;
  ctx.font = "bold 72px NotoSerif";
  ctx.textAlign = "left";
  ctx.fillText("ॐ", 72, 148);

  // Title
  ctx.fillStyle = WHITE;
  ctx.font = "bold 46px NotoSerif";
  ctx.textAlign = "center";
  ctx.fillText("आज का दिव्य पंचांग", SIZE / 2 + 20, 130);

  // Date subtitle
  ctx.fillStyle = GOLD;
  ctx.font = "28px NotoSans";
  ctx.fillText(content.dateHindi, SIZE / 2 + 20, 165);

  // ── Divider ───────────────────────────────────────────────────────────────
  ctx.strokeStyle = SAFFRON;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(60, 205); ctx.lineTo(SIZE - 60, 205);
  ctx.stroke();

  // ── Panchang info cards ────────────────────────────────────────────────────
  const items = [
    { label: "तिथि",    value: `${content.paksha} ${content.tithi}` },
    { label: "नक्षत्र", value: content.nakshatra },
    { label: "योग",     value: content.yoga },
    { label: "करण",     value: content.karana },
    { label: "मास",     value: `${content.masa} (${content.paksha} पक्ष)` },
    { label: "वार",     value: content.vara },
  ];

  const COLS = 2;
  const ROWS = 3;
  const CARD_W = 440;
  const CARD_H = 112;
  const GAP = 20;
  const START_X = (SIZE - (COLS * CARD_W + GAP)) / 2;
  const START_Y = 225;

  items.forEach((item, i) => {
    const col = i % COLS;
    const row = Math.floor(i / COLS);
    const cx = START_X + col * (CARD_W + GAP);
    const cy = START_Y + row * (CARD_H + GAP);

    // Card shadow
    ctx.fillStyle = SHADOW;
    roundRect(ctx, cx + 4, cy + 4, CARD_W, CARD_H, 14);
    ctx.fill();

    // Card background
    ctx.fillStyle = WHITE;
    roundRect(ctx, cx, cy, CARD_W, CARD_H, 14);
    ctx.fill();

    // Left accent bar
    ctx.fillStyle = SAFFRON;
    roundRect(ctx, cx, cy, 8, CARD_H, 14);
    ctx.fill();

    // Label
    ctx.fillStyle = MAROON;
    ctx.font = "bold 22px NotoSans";
    ctx.textAlign = "left";
    ctx.fillText(item.label, cx + 26, cy + 38);

    // Value
    ctx.fillStyle = "#333";
    ctx.font = "32px NotoSerif";
    ctx.fillText(item.value.length > 22 ? item.value.slice(0, 20) + "…" : item.value, cx + 26, cy + 80);
  });

  // ── Sunrise / Sunset strip ─────────────────────────────────────────────────
  const sunY = START_Y + ROWS * (CARD_H + GAP) + 10;
  ctx.fillStyle = "rgba(224,123,0,0.12)";
  roundRect(ctx, 60, sunY, SIZE - 120, 60, 12);
  ctx.fill();
  ctx.strokeStyle = SAFFRON;
  ctx.lineWidth = 1.5;
  roundRect(ctx, 60, sunY, SIZE - 120, 60, 12);
  ctx.stroke();

  ctx.fillStyle = MAROON;
  ctx.font = "bold 28px NotoSans";
  ctx.textAlign = "center";
  ctx.fillText(`🌅 उदय: ${content.sunrise}   🌇 अस्त: ${content.sunset}`, SIZE / 2, sunY + 40);

  // ── Lucky section ─────────────────────────────────────────────────────────
  const luckyY = sunY + 82;
  const luckyGrad = ctx.createLinearGradient(60, luckyY, SIZE - 60, luckyY);
  luckyGrad.addColorStop(0, MAROON);
  luckyGrad.addColorStop(1, "#A0352F");
  ctx.fillStyle = luckyGrad;
  roundRect(ctx, 60, luckyY, SIZE - 120, 78, 14);
  ctx.fill();

  ctx.fillStyle = GOLD;
  ctx.font = "bold 30px NotoSans";
  ctx.textAlign = "center";
  ctx.fillText(`🍀 शुभ अंक: ${content.luckyNumber}   🎨 शुभ रंग: ${content.luckyColor}`, SIZE / 2, luckyY + 48);

  // ── Rashifal headline ─────────────────────────────────────────────────────
  const rashiY = luckyY + 98;
  ctx.fillStyle = MAROON;
  ctx.font = "bold 24px NotoSans";
  ctx.textAlign = "center";
  ctx.fillText("🔮 आज का राशिफल", SIZE / 2, rashiY);
  ctx.fillStyle = "#444";
  ctx.font = "22px NotoSerif";
  drawTextWrapped(ctx, content.rashifalHeadline, SIZE / 2, rashiY + 32, SIZE - 140, 30);

  // ── Affirmation ───────────────────────────────────────────────────────────
  const affY = rashiY + 100;
  ctx.fillStyle = MAROON;
  ctx.font = "italic 22px NotoSerif";
  ctx.textAlign = "center";
  drawTextWrapped(ctx, `"${content.affirmation}"`, SIZE / 2, affY, SIZE - 140, 30);

  // ── Footer ────────────────────────────────────────────────────────────────
  const footerGrad = ctx.createLinearGradient(0, SIZE - 85, SIZE, SIZE - 30);
  footerGrad.addColorStop(0, MAROON);
  footerGrad.addColorStop(1, SAFFRON);
  ctx.fillStyle = footerGrad;
  roundRect(ctx, 40, SIZE - 85, SIZE - 80, 62, 14);
  ctx.fill();

  ctx.fillStyle = WHITE;
  ctx.font = "bold 26px NotoSans";
  ctx.textAlign = "center";
  ctx.fillText("संकटहरण — ज्योतिष · पूजा · उपाय", SIZE / 2, SIZE - 58);

  ctx.fillStyle = GOLD;
  ctx.font = "22px NotoSans";
  ctx.fillText("www.sankatharan.in", SIZE / 2, SIZE - 33);

  return canvas.toBuffer("image/png");
}
