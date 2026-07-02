export interface PanchangCardData {
  gregorianDate: string;
  vara: string;
  lunarDate: string;
  sunrise: string;
  sunset: string;
  nakshatra: string;
  yoga: string;
  karan: string;
  shubhTime: string;
  shubhName: string;
  rahuStart: string;
  rahuEnd: string;
  locationLabel?: string;
  tzLabel?: string;
  title?: string;
}

const W = 1080;
const H = 1440;

export interface CardTheme {
  id: string;
  /** Hindi display label shown under the swatch */
  label: string;
  /** CSS gradient string used to paint the picker swatch */
  swatch: string;
  /** Background gradient stops [offset, color] painted top→bottom */
  bg: [number, string][];
  /** Accent colour for the right-aligned values in the rows card */
  rowValue: string;
  /** Dark colour for the row labels in the rows card */
  rowLabel: string;
  /** Footer URL line colour */
  url: string;
}

export const CARD_THEMES: CardTheme[] = [
  {
    id: "saffron",
    label: "केसरिया",
    swatch: "linear-gradient(135deg,#b91c1c,#ea580c)",
    bg: [
      [0, "#7b1010"],
      [0.35, "#b91c1c"],
      [0.55, "#ea580c"],
      [1, "#c2410c"],
    ],
    rowValue: "#C2410C",
    rowLabel: "#78350f",
    url: "#fbbf24",
  },
  {
    id: "indigo",
    label: "नीलाम्बर",
    swatch: "linear-gradient(135deg,#1e3a8a,#2563eb)",
    bg: [
      [0, "#0b1f4d"],
      [0.35, "#1e3a8a"],
      [0.6, "#1d4ed8"],
      [1, "#1e40af"],
    ],
    rowValue: "#1d4ed8",
    rowLabel: "#1e3a8a",
    url: "#fcd34d",
  },
  {
    id: "forest",
    label: "वनश्री",
    swatch: "linear-gradient(135deg,#14532d,#16a34a)",
    bg: [
      [0, "#052e16"],
      [0.35, "#14532d"],
      [0.6, "#15803d"],
      [1, "#166534"],
    ],
    rowValue: "#15803d",
    rowLabel: "#14532d",
    url: "#fde047",
  },
  {
    id: "royal",
    label: "राजसी",
    swatch: "linear-gradient(135deg,#581c87,#9333ea)",
    bg: [
      [0, "#3b0764"],
      [0.4, "#581c87"],
      [0.65, "#7e22ce"],
      [1, "#6b21a8"],
    ],
    rowValue: "#7e22ce",
    rowLabel: "#581c87",
    url: "#fbbf24",
  },
];

export const DEFAULT_CARD_THEME_ID = "saffron";

function resolveTheme(themeId?: string): CardTheme {
  return (
    CARD_THEMES.find((t) => t.id === themeId) ??
    CARD_THEMES[0]
  );
}

function roundRect(
  ctx: CanvasRenderingContext2D,
  x: number, y: number, w: number, h: number, r: number,
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

function drawText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  opts: {
    font?: string;
    size?: number;
    color?: string;
    align?: CanvasTextAlign;
    baseline?: CanvasTextBaseline;
    maxWidth?: number;
  } = {},
) {
  const {
    font = "Noto Sans Devanagari",
    size = 36,
    color = "#ffffff",
    align = "left",
    baseline = "alphabetic",
    maxWidth,
  } = opts;
  ctx.font = `${size}px "${font}", "Noto Serif Devanagari", sans-serif`;
  ctx.fillStyle = color;
  ctx.textAlign = align;
  ctx.textBaseline = baseline;
  if (maxWidth) {
    ctx.fillText(text, x, y, maxWidth);
  } else {
    ctx.fillText(text, x, y);
  }
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}

function renderOmToCanvas(size: number): HTMLCanvasElement {
  const offscreen = document.createElement("canvas");
  offscreen.width = size;
  offscreen.height = size;
  const ctx = offscreen.getContext("2d")!;
  const grad = ctx.createLinearGradient(0, 0, 0, size);
  grad.addColorStop(0, "#FFE082");
  grad.addColorStop(0.55, "#FFD700");
  grad.addColorStop(1, "#F9A825");
  ctx.font = `700 ${Math.round(size * 0.82)}px "Noto Serif Devanagari", serif`;
  ctx.fillStyle = grad;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("ॐ", size / 2, size / 2 + size * 0.04);
  return offscreen;
}

export async function generatePanchangCard(
  data: PanchangCardData,
  themeId?: string,
): Promise<Blob> {
  const theme = resolveTheme(themeId);
  await document.fonts.ready;
  const base = import.meta.env.BASE_URL as string;
  const [, , , , sunriseResult, sunsetResult, moonResult, planetResult, spiralResult] =
    await Promise.allSettled([
      document.fonts.load(`700 48px "Noto Serif Devanagari"`),
      document.fonts.load(`400 36px "Noto Sans Devanagari"`),
      document.fonts.load(`700 36px "Noto Sans Devanagari"`),
      document.fonts.load(`700 48px "'Calibri','Carlito'"`),
      loadImage(`${base}icon-sunrise.svg`),
      loadImage(`${base}icon-sunset.svg`),
      loadImage(`${base}icon-moon.svg`),
      loadImage(`${base}icon-planet.svg`),
      loadImage(`${base}icon-spiral.svg`),
    ]);
  const iconSunrise = sunriseResult.status === "fulfilled" ? sunriseResult.value : null;
  const iconSunset  = sunsetResult.status  === "fulfilled" ? sunsetResult.value  : null;
  const iconMoon    = moonResult.status    === "fulfilled" ? moonResult.value    : null;
  const iconPlanet  = planetResult.status  === "fulfilled" ? planetResult.value  : null;
  const iconSpiral  = spiralResult.status  === "fulfilled" ? spiralResult.value  : null;

  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d")!;

  // ── Background ────────────────────────────────────────────────────────────
  const bg = ctx.createLinearGradient(0, 0, 0, H);
  for (const [offset, color] of theme.bg) {
    bg.addColorStop(offset, color);
  }
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  // subtle texture dots
  ctx.fillStyle = "rgba(255,255,255,0.03)";
  for (let i = 0; i < 60; i++) {
    const tx = (i % 10) * 108 + 54;
    const ty = Math.floor(i / 10) * 240 + 120;
    ctx.beginPath();
    ctx.arc(tx, ty, 3, 0, Math.PI * 2);
    ctx.fill();
  }

  // ── Header band ───────────────────────────────────────────────────────────
  ctx.fillStyle = "rgba(0,0,0,0.25)";
  ctx.fillRect(0, 0, W, 220);

  // Om symbol — rendered via offscreen canvas with loaded Noto Serif Devanagari
  // (avoids emoji glyph variation across Android/iOS/desktop)
  const omSize = 104;
  const omCanvas = renderOmToCanvas(omSize);
  ctx.drawImage(omCanvas, W / 2 - omSize / 2, 20, omSize, omSize);

  // Title
  drawText(ctx, data.title ?? "आज का पंचांग", W / 2, 145, {
    font: "Noto Serif Devanagari",
    size: 58,
    color: "#fff7ed",
    align: "center",
    baseline: "middle",
  });

  // Brand sub-line
  drawText(ctx, "SANKATHARAN  •  www.sankatharan.in", W / 2, 198, {
    font: "'Calibri','Carlito'",
    size: 26,
    color: "rgba(255,255,255,0.70)",
    align: "center",
    baseline: "middle",
  });

  // ── Date card ─────────────────────────────────────────────────────────────
  roundRect(ctx, 48, 236, W - 96, 168, 28);
  ctx.fillStyle = "rgba(255,255,255,0.14)";
  ctx.fill();
  ctx.strokeStyle = "rgba(255,255,255,0.25)";
  ctx.lineWidth = 2;
  ctx.stroke();

  drawText(ctx, `${data.vara} • ${data.gregorianDate}`, W / 2, 300, {
    font: "Noto Sans Devanagari",
    size: 38,
    color: "#fef9c3",
    align: "center",
    baseline: "middle",
  });

  drawText(ctx, data.lunarDate, W / 2, 370, {
    font: "Noto Serif Devanagari",
    size: 34,
    color: "#fff7ed",
    align: "center",
    baseline: "middle",
    maxWidth: W - 140,
  });

  // ── Nakshatra & Yoga band ─────────────────────────────────────────────────
  // The two most-shared Panchang facts get a dedicated two-column highlight band.
  const bandTop = 420;
  const bandH = 150;
  roundRect(ctx, 48, bandTop, W - 96, bandH, 28);
  const gBand = ctx.createLinearGradient(48, bandTop, 48, bandTop + bandH);
  gBand.addColorStop(0, "rgba(255,255,255,0.18)");
  gBand.addColorStop(1, "rgba(255,255,255,0.10)");
  ctx.fillStyle = gBand;
  ctx.fill();
  ctx.strokeStyle = "rgba(253,224,71,0.45)";
  ctx.lineWidth = 2;
  ctx.stroke();

  // centre divider
  ctx.strokeStyle = "rgba(255,255,255,0.22)";
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(W / 2, bandTop + 28);
  ctx.lineTo(W / 2, bandTop + bandH - 28);
  ctx.stroke();

  const bandCols: { img: HTMLImageElement | null; label: string; value: string }[] = [
    { img: iconMoon,   label: "नक्षत्र", value: data.nakshatra },
    { img: iconPlanet, label: "योग",     value: data.yoga },
  ];
  const halfW = (W - 96) / 2;
  const labelY = bandTop + 52;
  const valueY = bandTop + 108;
  bandCols.forEach((col, i) => {
    const colCenter = 48 + halfW / 2 + i * halfW;

    // icon + label as a centred group
    ctx.font = `30px "Noto Sans Devanagari", "Noto Serif Devanagari", sans-serif`;
    const labelW = ctx.measureText(col.label).width;
    const iconSize = 38;
    const groupGap = 12;
    const groupW = (col.img ? iconSize + groupGap : 0) + labelW;
    let gx = colCenter - groupW / 2;
    if (col.img) {
      ctx.drawImage(col.img, gx, labelY - iconSize / 2, iconSize, iconSize);
      gx += iconSize + groupGap;
    }
    drawText(ctx, col.label, gx, labelY, {
      font: "Noto Sans Devanagari",
      size: 30,
      color: "#fde68a",
      align: "left",
      baseline: "middle",
    });

    // value — large serif, centred under the label
    drawText(ctx, col.value, colCenter, valueY, {
      font: "Noto Serif Devanagari",
      size: 44,
      color: "#fff7ed",
      align: "center",
      baseline: "middle",
      maxWidth: halfW - 48,
    });
  });

  // ── Panchang rows card ────────────────────────────────────────────────────
  const cardTop = 586;
  const cardH = 406;
  roundRect(ctx, 48, cardTop, W - 96, cardH, 32);
  ctx.fillStyle = "rgba(255,255,255,0.96)";
  ctx.fill();

  const rows: { img: HTMLImageElement | null; label: string; value: string }[] = [
    { img: iconSunrise, label: "सूर्योदय", value: data.sunrise },
    { img: iconSunset,  label: "सूर्यास्त", value: data.sunset },
    { img: iconSpiral,  label: "करण",       value: data.karan },
  ];

  const rowH = cardH / rows.length;
  rows.forEach((row, i) => {
    const ry = cardTop + i * rowH;
    // separator
    if (i > 0) {
      ctx.strokeStyle = "rgba(249,115,22,0.12)";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(80, ry);
      ctx.lineTo(W - 80, ry);
      ctx.stroke();
    }
    // icon circle
    const cx = 120, cy = ry + rowH / 2;
    ctx.beginPath();
    ctx.arc(cx, cy, 38, 0, Math.PI * 2);
    ctx.fillStyle = "#fff7ed";
    ctx.fill();
    if (row.img) {
      const iconSize = 52;
      ctx.drawImage(row.img, cx - iconSize / 2, cy - iconSize / 2, iconSize, iconSize);
    }

    // label
    drawText(ctx, row.label, 178, cy - 10, {
      font: "Noto Sans Devanagari",
      size: 30,
      color: theme.rowLabel,
      align: "left",
      baseline: "middle",
    });

    // value — right-aligned, truncated if needed
    drawText(ctx, row.value, W - 80, cy, {
      font: "Noto Serif Devanagari",
      size: 32,
      color: theme.rowValue,
      align: "right",
      baseline: "middle",
      maxWidth: 580,
    });
  });

  // ── Bottom two boxes (Shubh + Rahu) ──────────────────────────────────────
  const boxTop = cardTop + cardH + 28;
  const boxH = 188;
  const gap = 20;
  const boxW = (W - 96 - gap) / 2;

  // Shubh Muhurta (green)
  roundRect(ctx, 48, boxTop, boxW, boxH, 24);
  const gGreen = ctx.createLinearGradient(48, boxTop, 48, boxTop + boxH);
  gGreen.addColorStop(0, "#dcfce7");
  gGreen.addColorStop(1, "#bbf7d0");
  ctx.fillStyle = gGreen;
  ctx.fill();
  ctx.strokeStyle = "rgba(22,163,74,0.30)";
  ctx.lineWidth = 2;
  ctx.stroke();

  drawText(ctx, `✦ ${data.shubhName}`, 48 + boxW / 2, boxTop + 50, {
    font: "Noto Serif Devanagari",
    size: 28,
    color: "#15803d",
    align: "center",
    baseline: "middle",
  });
  drawText(ctx, data.shubhTime, 48 + boxW / 2, boxTop + 106, {
    font: "Noto Sans Devanagari",
    size: 32,
    color: "#166534",
    align: "center",
    baseline: "middle",
    maxWidth: boxW - 24,
  });
  drawText(ctx, data.shubhName, 48 + boxW / 2, boxTop + 154, {
    font: "Noto Sans Devanagari",
    size: 24,
    color: "#15803d",
    align: "center",
    baseline: "middle",
    maxWidth: boxW - 24,
  });

  // Rahukaal (red)
  const rx2 = 48 + boxW + gap;
  roundRect(ctx, rx2, boxTop, boxW, boxH, 24);
  const gRed = ctx.createLinearGradient(rx2, boxTop, rx2, boxTop + boxH);
  gRed.addColorStop(0, "#fee2e2");
  gRed.addColorStop(1, "#fecaca");
  ctx.fillStyle = gRed;
  ctx.fill();
  ctx.strokeStyle = "rgba(220,38,38,0.28)";
  ctx.lineWidth = 2;
  ctx.stroke();

  drawText(ctx, "⚠ राहुकाल", rx2 + boxW / 2, boxTop + 50, {
    font: "Noto Serif Devanagari",
    size: 28,
    color: "#b91c1c",
    align: "center",
    baseline: "middle",
  });
  drawText(ctx, `${data.rahuStart} – ${data.rahuEnd}`, rx2 + boxW / 2, boxTop + 106, {
    font: "Noto Sans Devanagari",
    size: 32,
    color: "#991b1b",
    align: "center",
    baseline: "middle",
    maxWidth: boxW - 24,
  });
  drawText(ctx, "इस समय शुभ कार्य न करें", rx2 + boxW / 2, boxTop + 154, {
    font: "Noto Sans Devanagari",
    size: 24,
    color: "#b91c1c",
    align: "center",
    baseline: "middle",
    maxWidth: boxW - 24,
  });

  // ── Footer ────────────────────────────────────────────────────────────────
  const footerTop = boxTop + boxH + 32;
  ctx.fillStyle = "rgba(0,0,0,0.22)";
  ctx.fillRect(0, footerTop, W, H - footerTop);

  // Divider line
  ctx.strokeStyle = "rgba(255,255,255,0.20)";
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(80, footerTop + 1);
  ctx.lineTo(W - 80, footerTop + 1);
  ctx.stroke();

  drawText(ctx, "🙏 संकटहरण — AI पंडित जी", W / 2, footerTop + 50, {
    font: "Noto Serif Devanagari",
    size: 38,
    color: "#fff7ed",
    align: "center",
    baseline: "middle",
  });
  drawText(ctx, "हिंदी में मुफ्त ज्योतिष सलाह  •  24/7", W / 2, footerTop + 98, {
    font: "Noto Sans Devanagari",
    size: 28,
    color: "rgba(255,255,255,0.80)",
    align: "center",
    baseline: "middle",
  });
  // Om watermark — small instance flanking the URL line
  const omFooterSize = 44;
  const omFooterCanvas = renderOmToCanvas(omFooterSize);
  ctx.globalAlpha = 0.85;
  ctx.drawImage(omFooterCanvas, W / 2 - 198, footerTop + 144 - omFooterSize / 2, omFooterSize, omFooterSize);
  ctx.drawImage(omFooterCanvas, W / 2 + 154, footerTop + 144 - omFooterSize / 2, omFooterSize, omFooterSize);
  ctx.globalAlpha = 1.0;

  drawText(ctx, "www.sankatharan.in", W / 2, footerTop + 144, {
    font: "'Calibri','Carlito'",
    size: 30,
    color: theme.url,
    align: "center",
    baseline: "middle",
  });
  if (data.locationLabel) {
    drawText(ctx, `📍 ${data.locationLabel}, ${data.tzLabel ?? "IST"}`, W / 2, footerTop + 186, {
      font: "'Calibri','Carlito'",
      size: 22,
      color: "rgba(255,255,255,0.55)",
      align: "center",
      baseline: "middle",
    });
  }

  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (blob) resolve(blob);
      else reject(new Error("Canvas toBlob returned null"));
    }, "image/png");
  });
}

export function downloadBlob(blob: Blob, filename = "panchang-sankatharan.png"): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
}

export async function shareFromBlob(
  blob: Blob,
  cardTitle: string,
  fileName = "panchang-sankatharan.png",
): Promise<void> {
  const file = new File([blob], fileName, { type: "image/png" });

  if (
    navigator.share &&
    navigator.canShare &&
    navigator.canShare({ files: [file] })
  ) {
    await navigator.share({
      files: [file],
      title: `${cardTitle} — संकटहरण`,
      text: `${cardTitle} — संकटहरण | www.sankatharan.in`,
    });
  } else {
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = fileName;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 10000);
  }
}

export async function sharePanchangCard(data: PanchangCardData): Promise<void> {
  const blob = await generatePanchangCard(data);
  await shareFromBlob(blob, data.title ?? "आज का पंचांग");
}
