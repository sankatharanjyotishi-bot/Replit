import { useState, useEffect, useMemo, useRef } from "react";
import { useLocation } from "wouter";
import { useLang } from "../hooks/useLang";
import { useMeta } from "@/hooks/useMeta";
import { useUserLocation } from "@/hooks/useUserLocation";
import { ArrowLeft, Share2 } from "lucide-react";
import RelatedLinks from "@/components/RelatedLinks";
import { useAuth } from "@/context/AuthContext";
import { generatePanchangCard, type PanchangCardData } from "@/lib/panchangCard";
import SharePreviewModal from "@/components/SharePreviewModal";

// ── Festival Calendar 2025–2026 ────────────────────────────────────────────────
const FESTIVALS: { date: string; name: string; icon: string; type: "major" | "vrat" | "ekadashi" | "purnima" | "amavasya" }[] = [
  // 2025
  { date: "2025-01-13", name: "लोहड़ी", icon: "🔥", type: "major" },
  { date: "2025-01-14", name: "मकर संक्रांति", icon: "🌞", type: "major" },
  { date: "2025-01-29", name: "मौनी अमावस्या", icon: "🌑", type: "amavasya" },
  { date: "2025-02-03", name: "बसंत पंचमी — सरस्वती पूजा", icon: "🌸", type: "major" },
  { date: "2025-02-12", name: "माघी पूर्णिमा", icon: "🌕", type: "purnima" },
  { date: "2025-02-26", name: "महाशिवरात्रि", icon: "🔱", type: "major" },
  { date: "2025-03-13", name: "होलिका दहन", icon: "🔥", type: "major" },
  { date: "2025-03-14", name: "होली", icon: "🎨", type: "major" },
  { date: "2025-03-30", name: "रामनवमी", icon: "🏹", type: "major" },
  { date: "2025-04-06", name: "हनुमान जयंती", icon: "🙏", type: "major" },
  { date: "2025-04-14", name: "बैसाखी", icon: "🌾", type: "major" },
  { date: "2025-04-29", name: "अक्षय तृतीया", icon: "✨", type: "major" },
  { date: "2025-05-12", name: "बुद्ध पूर्णिमा", icon: "🌕", type: "purnima" },
  { date: "2025-06-11", name: "निर्जला एकादशी", icon: "💧", type: "ekadashi" },
  { date: "2025-07-10", name: "गुरु पूर्णिमा", icon: "🌕", type: "purnima" },
  { date: "2025-07-27", name: "हरियाली तीज", icon: "🌿", type: "vrat" },
  { date: "2025-08-09", name: "नाग पंचमी", icon: "🐍", type: "major" },
  { date: "2025-08-09", name: "श्रावण पूर्णिमा / रक्षाबंधन", icon: "🧵", type: "major" },
  { date: "2025-08-16", name: "रक्षाबंधन", icon: "🧵", type: "major" },
  { date: "2025-08-27", name: "जन्माष्टमी", icon: "🦚", type: "major" },
  { date: "2025-09-02", name: "हरतालिका तीज", icon: "🌿", type: "vrat" },
  { date: "2025-09-03", name: "गणेश चतुर्थी", icon: "🐘", type: "major" },
  { date: "2025-10-02", name: "शारदीय नवरात्रि आरंभ", icon: "🪔", type: "major" },
  { date: "2025-10-12", name: "महा नवमी", icon: "⚔️", type: "major" },
  { date: "2025-10-13", name: "विजयादशमी — दशहरा", icon: "🏹", type: "major" },
  { date: "2025-10-20", name: "करवा चौथ", icon: "🌙", type: "vrat" },
  { date: "2025-10-28", name: "धनतेरस", icon: "💰", type: "major" },
  { date: "2025-10-29", name: "नरक चतुर्दशी", icon: "🪔", type: "major" },
  { date: "2025-10-30", name: "दीपावली", icon: "🎆", type: "major" },
  { date: "2025-11-01", name: "भाई दूज", icon: "🤝", type: "major" },
  { date: "2025-11-05", name: "छठ पूजा", icon: "🌅", type: "major" },
  { date: "2025-11-27", name: "देव उठनी एकादशी", icon: "🙏", type: "ekadashi" },
  { date: "2025-12-24", name: "क्रिसमस की पूर्व संध्या", icon: "⭐", type: "major" },
  // 2026
  { date: "2026-01-14", name: "मकर संक्रांति", icon: "🌞", type: "major" },
  { date: "2026-02-17", name: "महाशिवरात्रि", icon: "🔱", type: "major" },
  { date: "2026-03-02", name: "होलिका दहन", icon: "🔥", type: "major" },
  { date: "2026-03-03", name: "होली", icon: "🎨", type: "major" },
  { date: "2026-03-25", name: "अक्षय तृतीया", icon: "✨", type: "major" },
  { date: "2026-03-30", name: "नवरात्रि आरंभ", icon: "🪔", type: "major" },
  { date: "2026-04-06", name: "रामनवमी", icon: "🏹", type: "major" },
  { date: "2026-05-01", name: "बुद्ध पूर्णिमा", icon: "🌕", type: "purnima" },
  { date: "2026-07-29", name: "गुरु पूर्णिमा", icon: "🌕", type: "purnima" },
  { date: "2026-08-05", name: "रक्षाबंधन", icon: "🧵", type: "major" },
  { date: "2026-08-12", name: "जन्माष्टमी", icon: "🦚", type: "major" },
  { date: "2026-08-23", name: "गणेश चतुर्थी", icon: "🐘", type: "major" },
  { date: "2026-10-20", name: "शारदीय नवरात्रि आरंभ", icon: "🪔", type: "major" },
  { date: "2026-10-30", name: "दशहरा", icon: "🏹", type: "major" },
  { date: "2026-11-18", name: "दीपावली", icon: "🎆", type: "major" },
];

const MONTHS_HI = ["जनवरी","फरवरी","मार्च","अप्रैल","मई","जून","जुलाई","अगस्त","सितंबर","अक्टूबर","नवंबर","दिसंबर"];
const LUNAR_MONTHS = ["चैत्र","वैशाख","ज्येष्ठ","आषाढ़","श्रावण","भाद्रपद","आश्विन","कार्तिक","मार्गशीर्ष","पौष","माघ","फाल्गुन"];

// ── Data ───────────────────────────────────────────────────────────────────────
const TITHI = ["प्रतिपदा","द्वितीया","तृतीया","चतुर्थी","पंचमी","षष्ठी","सप्तमी","अष्टमी","नवमी","दशमी","एकादशी","द्वादशी","त्रयोदशी","चतुर्दशी","पूर्णिमा"];
const NAKSHATRA = ["अश्विनी","भरणी","कृत्तिका","रोहिणी","मृगशिरा","आर्द्रा","पुनर्वसु","पुष्य","आश्लेषा","मघा","पूर्वा फाल्गुनी","उत्तरा फाल्गुनी","हस्त","चित्रा","स्वाति","विशाखा","अनुराधा","ज्येष्ठा","मूल","पूर्वाषाढ़ा","उत्तराषाढ़ा","श्रवण","धनिष्ठा","शतभिषा","पूर्वाभाद्रपद","उत्तराभाद्रपद","रेवती"];
const YOGA = ["विष्कुम्भ","प्रीति","आयुष्मान","सौभाग्य","शोभन","अतिगण्ड","सुकर्मा","धृति","शूल","गण्ड","वृद्धि","ध्रुव","व्याघात","हर्षण","वज्र","सिद्धि","व्यतीपात","वरीयान","परिघ","शिव","सिद्ध","साध्य","शुभ","शुक्ल","ब्रह्म","इन्द्र","वैधृति"];
const KARAN = ["बव","बालव","कौलव","तैतिल","गर","वणिज","विष्टि","शकुनि","चतुष्पाद","नाग","किंस्तुघ्न"];
const RASHI_HI = ["मेष","वृषभ","मिथुन","कर्क","सिंह","कन्या","तुला","वृश्चिक","धनु","मकर","कुम्भ","मीन"];
const VARA = ["रविवार","सोमवार","मंगलवार","बुधवार","गुरुवार","शुक्रवार","शनिवार"];
const VARA_SHORT = ["रवि","सोम","मंगल","बुध","गुरु","शुक्र","शनि"];
const VARA_LORD = ["सूर्य","चंद्र","मंगल","बुध","गुरु","शुक्र","शनि"];
const MANTRAS = [
  { text: "ॐ नमः शिवाय", meaning: "भगवान शिव को नमस्कार — सभी बाधाओं का नाश" },
  { text: "ॐ श्री गणेशाय नमः", meaning: "गणपति की कृपा से कार्य सिद्ध होते हैं" },
  { text: "ॐ नमो भगवते वासुदेवाय", meaning: "भगवान विष्णु का स्मरण — संकटों से रक्षा" },
  { text: "ॐ ऐं सरस्वत्यै नमः", meaning: "माँ सरस्वती की कृपा — विद्या और बुद्धि" },
  { text: "ॐ श्रीं महालक्ष्म्यै नमः", meaning: "माँ लक्ष्मी की कृपा — धन और समृद्धि" },
  { text: "ॐ दुं दुर्गायै नमः", meaning: "माँ दुर्गा की शक्ति — भय और संकट दूर" },
  { text: "ॐ हनुमते नमः", meaning: "श्री हनुमान की कृपा — बल और शक्ति" },
];
const VRAT_DB: Record<number, string[]> = {
  0: ["रविवार व्रत — सूर्य पूजा"],
  1: ["सोमवार व्रत — शिव अभिषेक"],
  2: ["मंगलवार व्रत — हनुमान चालीसा पाठ"],
  3: ["बुधवार व्रत — गणेश पूजन"],
  4: ["गुरुवार व्रत — विष्णु सहस्रनाम"],
  5: ["शुक्रवार व्रत — माँ लक्ष्मी पूजन"],
  6: ["शनिवार व्रत — शनि शांति पाठ"],
};

// ── Astronomy — Indian National Panchang / Drik Siddhanta methodology ──────────
// Accuracy: Sun ±0.01°, Moon ±0.1° (Meeus Ch 25 & Ch 22 series)
// Ayanamsa: Lahiri (Chitrapaksha) — official for Rashtriya Panchang

function toJD(d: Date) {
  const y = d.getFullYear(), m = d.getMonth() + 1, day = d.getDate();
  const h = d.getHours() + d.getMinutes() / 60 + d.getSeconds() / 3600;
  const a = Math.floor((14 - m) / 12);
  const Y = y + 4800 - a, M = m + 12 * a - 3;
  return day + Math.floor((153 * M + 2) / 5) + 365 * Y + Math.floor(Y / 4)
    - Math.floor(Y / 100) + Math.floor(Y / 400) - 32045 + (h - 12) / 24;
}

const _D2R = Math.PI / 180;
function _sin(deg: number) { return Math.sin(deg * _D2R); }
function _norm(x: number)  { return ((x % 360) + 360) % 360; }

// Lahiri ayanamsa: J2000 epoch = 23°51'11" = 23.8531°; rate 50.2388"/yr = 1.39552°/century
function _ayanamsa(T: number) { return 23.8531 + T * 1.39552; }

// Apparent Sun tropical longitude ±0.01° (Meeus Astronomical Algorithms Ch 25)
function _sunTropical(T: number): number {
  const L0 = _norm(280.46646 + 36000.76983*T + 0.0003032*T*T);
  const M  = _norm(357.52911 + 35999.05029*T - 0.0001537*T*T);
  const C  = (1.914602 - 0.004817*T - 0.000014*T*T)*_sin(M)
           + (0.019993 - 0.000101*T)*_sin(2*M)
           + 0.000289*_sin(3*M);
  const omega = _norm(125.04 - 1934.136*T);
  return _norm(L0 + C - 0.00569 - 0.00478*_sin(omega));
}

// Moon tropical longitude ±0.1° (Meeus Ch 22, 27-term series)
function _moonTropical(T: number): number {
  const Lm = _norm(218.3164477 + 481267.88123421*T - 0.0015786*T*T);
  const Dm = _norm(297.8501921 + 445267.1114034 *T - 0.0018819*T*T);
  const Ms = _norm(357.5291092 + 35999.0502909  *T - 0.0001536*T*T);
  const Mm = _norm(134.9633964 + 477198.8675055 *T + 0.0087414*T*T);
  const F  = _norm( 93.2720950 + 483202.0175233 *T - 0.0036539*T*T);
  return _norm(Lm
    + 6.288774*_sin(Mm)         + 1.274027*_sin(2*Dm - Mm)
    + 0.658314*_sin(2*Dm)       + 0.213618*_sin(2*Mm)
    - 0.185116*_sin(Ms)         - 0.114332*_sin(2*F)
    + 0.058793*_sin(2*Dm - 2*Mm) + 0.057066*_sin(2*Dm - Ms - Mm)
    + 0.053322*_sin(2*Dm + Mm)  + 0.045758*_sin(2*Dm - Ms)
    - 0.040923*_sin(Ms - Mm)    - 0.034720*_sin(Dm)
    - 0.030383*_sin(Ms + Mm)    + 0.015327*_sin(2*Dm - 2*F)
    - 0.012528*_sin(Mm + 2*F)   + 0.010980*_sin(Mm - 2*F)
    + 0.010675*_sin(4*Dm - Mm)  + 0.010034*_sin(3*Mm)
    + 0.008548*_sin(4*Dm - 2*Mm) - 0.007888*_sin(2*Dm + Ms - Mm)
    - 0.006766*_sin(2*Dm + Ms)  - 0.005163*_sin(Dm - Mm)
    + 0.004987*_sin(Dm + Ms)    + 0.004036*_sin(2*Dm - Ms + Mm)
    + 0.003994*_sin(2*Dm + 2*Mm) + 0.003861*_sin(4*Dm)
    + 0.003665*_sin(2*Dm - 3*Mm));
}

// Karana name — correct Vedic sequence: 1 fixed start, 7×8 movable, 3 fixed end
const _KARAN_MOV = ["बव","बालव","कौलव","तैतिल","गर","वणिज","विष्टि"];
function _karanaName(elong: number): string {
  const k = Math.floor(elong / 6);
  if (k === 0)  return "किंस्तुघ्न";   // 1st half of Shukla Pratipada
  if (k === 57) return "शकुनि";          // 1st half of Krishna Amavasya
  if (k === 58) return "चतुष्पाद";      // 2nd half of Krishna Amavasya
  if (k === 59) return "नाग";            // next cycle start
  return _KARAN_MOV[(k - 1) % 7];
}

// Tithi names: 30 entries — index 29 = Amavasya (avoids wrong "Purnima" display)
const _TITHI30 = [
  "प्रतिपदा","द्वितीया","तृतीया","चतुर्थी","पंचमी","षष्ठी","सप्तमी","अष्टमी",
  "नवमी","दशमी","एकादशी","द्वादशी","त्रयोदशी","चतुर्दशी","पूर्णिमा",
  "प्रतिपदा","द्वितीया","तृतीया","चतुर्थी","पंचमी","षष्ठी","सप्तमी","अष्टमी",
  "नवमी","दशमी","एकादशी","द्वादशी","त्रयोदशी","चतुर्दशी","अमावस्या",
];
function _tithiName(idx: number): string { return _TITHI30[idx] ?? "प्रतिपदा"; }

// Vikram Samvat: new year at Chaitra Shukla Pratipada (~Mar 20 – Apr 14)
function _vikramSamvat(date: Date): number {
  const m = date.getMonth() + 1, d = date.getDate();
  return date.getFullYear() + ((m < 3 || (m === 3 && d < 20)) ? 56 : 57);
}
// Shaka Samvat: new year ~Mar 22
function _shakaSamvat(date: Date): number {
  const m = date.getMonth() + 1, d = date.getDate();
  return date.getFullYear() - (m < 3 || (m === 3 && d < 22) ? 79 : 78);
}
// Hours until the angle crosses its next boundary at given step (linear approx)
function _hoursToNext(angle: number, step: number, ratePerDay: number): number {
  const boundary = (Math.floor(angle / step) + 1) * step;
  return Math.max(0, ((boundary - angle) / ratePerDay) * 24);
}

// Dur Muhurta (inauspicious periods) — muhurta number within the 15 day muhurtas (1-indexed)
const DUR_MUHURTA: Record<number, number[]> = {
  0: [5], 1: [7, 8], 2: [6, 7], 3: [3], 4: [6], 5: [10, 11], 6: [6],
};

// Visha Ghati position within each nakshatra (1-indexed out of 60 ghatis per nakshatra)
const VISHA_GHATI = [21,11,23,35,21,57,3,33,3,41,13,5,25,9,27,21,5,11,37,11,9,21,31,21,17,3,45];

// Bhadra = Vishti Karana active check
function isBhadra(elongation: number) {
  const k = Math.floor(elongation / 6);
  if (k === 0 || k >= 57) return false;
  return (k - 1) % 7 === 6;
}
function bhadraEndsInHours(elongation: number) {
  const next = (Math.floor(elongation / 6) + 1) * 6;
  return (next - elongation) / 12.19 * 24;
}
function isVishaghati(moonV: number) {
  const nkSize = 360 / 27;
  const nkIdx = Math.floor(moonV / nkSize);
  const ghati = Math.floor(((moonV % nkSize) / nkSize) * 60) + 1;
  return ghati === VISHA_GHATI[nkIdx];
}

function _panchangFromT(T: number, vara: number) {
  const ay  = _ayanamsa(T);
  const sunV  = _norm(_sunTropical(T)  - ay);
  const moonV = _norm(_moonTropical(T) - ay);
  const elongation = _norm(moonV - sunV);
  const yogaAngle  = _norm(sunV + moonV);

  const tithiIdx = Math.floor(elongation   / 12);
  const nkIdx    = Math.floor(moonV        / (360/27));
  const yogaIdx  = Math.floor(yogaAngle    / (360/27));

  const tithiPct = Number(((elongation    % 12)       / 12       * 100).toFixed(1));
  const nkPct    = Number(((moonV         % (360/27)) / (360/27) * 100).toFixed(1));

  const tithiEndH = _hoursToNext(elongation, 12,       12.19);
  const nkEndH    = _hoursToNext(moonV,      360/27,   13.18);
  const yogaEndH  = _hoursToNext(yogaAngle,  360/27,   14.17);
  const karanEndH = _hoursToNext(elongation, 6,        12.19); // karana = half-tithi

  const karana    = _karanaName(elongation);
  const sunRashi  = Math.floor(sunV  / 30);
  const moonRashi = Math.floor(moonV / 30);

  const phase = elongation / 360;
  let moonIcon = "🌕";
  if      (phase < 0.0625 || phase > 0.9375) moonIcon = "🌑";
  else if (phase < 0.1875) moonIcon = "🌒";
  else if (phase < 0.3125) moonIcon = "🌓";
  else if (phase < 0.4375) moonIcon = "🌔";
  else if (phase < 0.5625) moonIcon = "🌕";
  else if (phase < 0.6875) moonIcon = "🌖";
  else if (phase < 0.8125) moonIcon = "🌗";
  else                     moonIcon = "🌘";

  return { tithiIdx, tithiPct, tithiEndH, nkIdx, nkPct, nkEndH, yogaIdx, yogaEndH, karanEndH, karana, vara, sunV, moonV, sunRashi, moonRashi, moonIcon, elongation, yogaAngle };
}

function calcPanchang(date: Date) {
  const JD  = toJD(date);
  const T   = (JD - 2451545.0) / 36525;
  return _panchangFromT(T, date.getDay());
}

// calcPanchangAtSunrise — Udayadi Tithi rule: panchang values determined at sunrise.
// Uses Date.UTC-based JD (TZ-agnostic) with rise hours from getSunriseSunset.
function calcPanchangAtSunrise(date: Date, rise: number): ReturnType<typeof calcPanchang> {
  // IST noon JD: 06:30 UTC = 12:00 IST on the given date
  const yr = date.getFullYear(), mo = date.getMonth() + 1, da = date.getDate();
  const jdNoon = new Date(Date.UTC(yr, mo - 1, da, 6, 30, 0)).getTime() / 86400000 + 2440587.5;
  const riseJD = jdNoon + (rise - 12) / 24;
  const T = (riseJD - 2451545.0) / 36525;
  return _panchangFromT(T, date.getDay());
}

// Meeus Ch 15 iterative sunrise/sunset — accurate to ±1 min
// Iterates twice: first pass uses noon JD, second corrects for actual transit time
function getSunriseSunset(date: Date, lat = 28.6139, lon = 77.209) {
  const PI  = Math.PI;
  const D2R = PI / 180;
  const yr  = date.getFullYear(), mo = date.getMonth() + 1, da = date.getDate();

  // Helper: sun apparent longitude, declination, equation-of-time at a JD
  function sunApparent(jd: number): { lam: number; dec: number; eotH: number } {
    const D = jd - 2451545.0;
    const T = D / 36525;
    const L0  = ((280.46646 + 36000.76983 * T + 0.0003032 * T * T) % 360 + 360) % 360;
    const M   = ((357.52911 + 35999.05029 * T - 0.0001537 * T * T) % 360 + 360) % 360;
    const Mrad = M * D2R;
    const C = (1.914602 - 0.004817 * T - 0.000014 * T * T) * Math.sin(Mrad)
            + (0.019993 - 0.000101 * T) * Math.sin(2 * Mrad)
            +  0.000289 * Math.sin(3 * Mrad);
    const sunTrue = L0 + C;
    const omega  = ((125.04 - 1934.136 * T) % 360 + 360) % 360;
    const lam    = sunTrue - 0.00569 - 0.00478 * Math.sin(omega * D2R); // apparent
    const lamRad = lam * D2R;
    const eps0   = 23.439291111 - 0.013004167 * T - 1.64e-7 * T * T;
    const eps    = (eps0 + 0.00256 * Math.cos(omega * D2R)) * D2R;
    const sinDec = Math.sin(eps) * Math.sin(lamRad);
    const dec    = Math.asin(sinDec);
    // Equation of time in hours (Meeus Ch 28 formula)
    const e   = 0.016708634 - T * (0.000042037 + 0.0000001267 * T);
    const y   = Math.tan(eps / 2) ** 2;
    const L0r = L0 * D2R;
    const eotH = (4 / 60) * (180 / PI) * (
      y * Math.sin(2 * L0r)
      - 2 * e * Math.sin(Mrad)
      + 4 * e * y * Math.sin(Mrad) * Math.cos(2 * L0r)
      - 0.5 * y * y * Math.sin(4 * L0r)
      - 1.25 * e * e * Math.sin(2 * Mrad)
    );
    return { lam, dec, eotH };
  }

  // Pass 0: compute at local apparent noon JD (IST = UTC+5:30)
  const jd0 = toJD(new Date(yr, mo - 1, da, 12, 0, 0)) - 5.5 / 24; // noon UTC
  const s0  = sunApparent(jd0);

  // Solar transit time in IST hours
  const solarNoon0 = 12.0 + (82.5 - lon) / 15 - s0.eotH;

  // Hour angle for standard zenith 90°50' = 90.8333° (refraction + solar radius)
  const latR   = lat * D2R;
  const cosHA0 = (Math.cos(90.8333 * D2R) - Math.sin(latR) * Math.sin(s0.dec))
                 / (Math.cos(latR) * Math.cos(s0.dec));
  if (cosHA0 < -1 || cosHA0 > 1) return { rise: 6, set: 18, solarNoon: solarNoon0 };
  const HA0 = Math.acos(cosHA0) / D2R / 15; // hours

  const rise0 = solarNoon0 - HA0;
  const set0  = solarNoon0 + HA0;

  // Pass 1: iterate with corrected JDs for rise and set
  function refine(istH: number): number {
    const utcH  = istH - 5.5;
    const jdR   = toJD(new Date(yr, mo - 1, da, Math.floor(utcH), Math.round((utcH % 1) * 60), 0));
    const sR    = sunApparent(jdR);
    const noon1 = 12.0 + (82.5 - lon) / 15 - sR.eotH;
    const cosHA = (Math.cos(90.8333 * D2R) - Math.sin(latR) * Math.sin(sR.dec))
                  / (Math.cos(latR) * Math.cos(sR.dec));
    if (cosHA < -1 || cosHA > 1) return istH;
    const HA = Math.acos(cosHA) / D2R / 15;
    return noon1 + (istH < 12 ? -HA : HA);
  }

  const rise = refine(rise0);
  const set  = refine(set0);

  return { rise, set, solarNoon: solarNoon0 };
}

function getRahukaal(vara: number, rise: number, set: number) {
  const slot = (set - rise) / 8;
  const offsets = [8, 2, 7, 5, 6, 4, 3];
  const start = rise + (offsets[vara] - 1) * slot;
  return { start, end: start + slot };
}

function getYamaghanta(vara: number, rise: number, set: number) {
  const slot = (set - rise) / 8;
  const offsets = [5, 4, 3, 2, 1, 7, 6];
  const start = rise + (offsets[vara] - 1) * slot;
  return { start, end: start + slot };
}

function getGulikKaal(vara: number, rise: number, set: number) {
  const slot = (set - rise) / 8;
  const offsets = [7, 6, 5, 4, 3, 2, 1];
  const start = rise + (offsets[vara] - 1) * slot;
  return { start, end: start + slot };
}

function fmtTime(h: number, tzDelta = 0) {
  const adj = ((h + tzDelta) % 24 + 24) % 24;
  const hh = Math.floor(adj), mm = Math.round((adj - hh) * 60);
  const mmCapped = mm >= 60 ? 59 : mm;
  return `${String(hh).padStart(2, "0")}:${String(mmCapped).padStart(2, "0")}`;
}

// ── Timezone helpers — computed once at module load ───────────────────────────
const _IST_OFFSET_H = 5.5;
const _localOffsetH = -new Date().getTimezoneOffset() / 60;
const _tzDeltaH     = _localOffsetH - _IST_OFFSET_H;
const _isIST        = Math.abs(_tzDeltaH) < 0.084;
const _localTzLabel = _isIST
  ? "IST"
  : (() => {
      try {
        return (
          new Intl.DateTimeFormat("en", { timeZoneName: "short" })
            .formatToParts(new Date())
            .find(p => p.type === "timeZoneName")?.value ?? "LT"
        );
      } catch { return "LT"; }
    })();

function getChoghadiya(vara: number, rise: number, set: number, isDay: boolean) {
  // Day Choghadiya: each weekday starts with the ruling planet's choghadiya
  // Sun→उद्वेग(0)  Mon→अमृत(3)  Tue→रोग(6)  Wed→लाभ(2)  Thu→शुभ(5)  Fri→चर(1)  Sat→काल(4)
  // Sequence cycles: उद्वेग→चर→लाभ→अमृत→काल→शुभ→रोग→उद्वेग (0→1→2→3→4→5→6→0)
  const daySeq: Record<number, number[]> = {
    0: [0,1,2,3,4,5,6,0], // Sun: उद्वेग चर लाभ अमृत काल शुभ रोग उद्वेग
    1: [3,4,5,6,0,1,2,3], // Mon: अमृत काल शुभ रोग उद्वेग चर लाभ अमृत
    2: [6,0,1,2,3,4,5,6], // Tue: रोग उद्वेग चर लाभ अमृत काल शुभ रोग
    3: [2,3,4,5,6,0,1,2], // Wed: लाभ अमृत काल शुभ रोग उद्वेग चर लाभ
    4: [5,6,0,1,2,3,4,5], // Thu: शुभ रोग उद्वेग चर लाभ अमृत काल शुभ
    5: [1,2,3,4,5,6,0,1], // Fri: चर लाभ अमृत काल शुभ रोग उद्वेग चर
    6: [4,5,6,0,1,2,3,4], // Sat: काल शुभ रोग उद्वेग चर लाभ अमृत काल
  };
  // Night Choghadiya: starts 4 slots ahead of the day sequence's first entry
  // Sun→शुभ(5)  Mon→चर(1)  Tue→काल(4)  Wed→उद्वेग(0)  Thu→अमृत(3)  Fri→लाभ(2)  Sat→रोग(6)
  const nightSeq: Record<number, number[]> = {
    0: [5,3,1,6,4,2,0,5], // Sun night:  शुभ अमृत चर रोग काल लाभ उद्वेग शुभ
    1: [1,6,4,2,0,5,3,1], // Mon night:  चर रोग काल लाभ उद्वेग शुभ अमृत चर
    2: [4,2,0,5,3,1,6,4], // Tue night:  काल लाभ उद्वेग शुभ अमृत चर रोग काल
    3: [0,5,3,1,6,4,2,0], // Wed night:  उद्वेग शुभ अमृत चर रोग काल लाभ उद्वेग
    4: [3,1,6,4,2,0,5,3], // Thu night:  अमृत चर रोग काल लाभ उद्वेग शुभ अमृत
    5: [2,0,5,3,1,6,4,2], // Fri night:  लाभ उद्वेग शुभ अमृत चर रोग काल लाभ
    6: [6,4,2,0,5,3,1,6], // Sat night:  रोग काल लाभ उद्वेग शुभ अमृत चर रोग
  };
  const NAMES = ["उद्वेग","चर","लाभ","अमृत","काल","शुभ","रोग","उद्वेग"];
  const TYPES = ["अशुभ","सामान्य","शुभ","अत्युत्तम","अशुभ","शुभ","अशुभ","अशुभ"];
  const COLORS = ["#ef4444","#f97316","#16a34a","#EA580C","#dc2626","#2563eb","#ef4444","#ef4444"];
  const seq = isDay ? daySeq[vara] : nightSeq[vara];
  const start = isDay ? rise : set;
  const end = isDay ? set : rise + 24;
  const slotLen = (end - start) / 8;
  return seq.map((idx, i) => ({
    name: NAMES[idx], type: TYPES[idx], color: COLORS[idx],
    start: start + i * slotLen, end: start + (i + 1) * slotLen,
  }));
}

function getHindiDate(date: Date) {
  const hindiNums = ["०","१","२","३","४","५","६","७","८","९"];
  const toHindi = (n: number) => String(n).split("").map(d => hindiNums[+d]).join("");
  return `${toHindi(date.getDate())} ${MONTHS_HI[date.getMonth()]} ${toHindi(date.getFullYear())}`;
}

function getWeekDays(ref: Date) {
  const days: Date[] = [];
  const base = new Date(ref);
  base.setHours(6, 0, 0, 0);
  for (let i = 0; i < 7; i++) {
    const d = new Date(base);
    d.setDate(base.getDate() - base.getDay() + i);
    days.push(d);
  }
  return days;
}

function isoDate(d: Date) {
  return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`;
}

function daysUntil(dateStr: string, from: Date) {
  const t = new Date(dateStr);
  t.setHours(0,0,0,0);
  const f = new Date(from); f.setHours(0,0,0,0);
  return Math.round((t.getTime() - f.getTime()) / 86400000);
}

// ── PanchangCountdown ─────────────────────────────────────────────────────────
function PanchangCountdown({ endMs, bare = false }: { endMs: number; bare?: boolean }) {
  const [, setTick] = useState(0);
  useEffect(() => {
    const id = setInterval(() => setTick(t => t + 1), 1000);
    return () => clearInterval(id);
  }, []);
  const diffMs = Math.max(0, endMs - Date.now());
  const secs   = Math.floor(diffMs / 1000);
  const h = Math.floor(secs / 3600);
  const m = Math.floor((secs % 3600) / 60);
  const s = secs % 60;
  const pad = (n: number) => String(n).padStart(2, "0");
  return <>{pad(h)}:{pad(m)}:{pad(s)}{bare ? "" : " तक"}</>;
}

// ── Component ─────────────────────────────────────────────────────────────────
export default function Panchang() {
  useMeta(
    "Panchang Today | Aaj Ka Choghadiya | Rahukaal Today — Sankatharan",
    "Panchang today — nakshatra finder, aaj ka choghadiya, rahukaal today और शुभ मुहूर्त। आज की तिथि, नक्षत्र, योग, करण। Free Hindu daily panchang।"
  );
  const [, navigate] = useLocation();
  const { tx, isHindi } = useLang();
  const { user } = useAuth();
  const [now, setNow] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState(() => {
    const d = new Date();
    d.setHours(6, 0, 0, 0);
    return d;
  });
  const [chogDay, setChogDay] = useState(true);
  const [tab, setTab] = useState<"today" | "week" | "festivals">("today");
  const [panchangShareLoading, setPanchangShareLoading] = useState(false);
  const [sharePreviewUrl, setSharePreviewUrl] = useState<string | null>(null);
  const [sharePreviewBlob, setSharePreviewBlob] = useState<Blob | null>(null);
  const [sharePreviewTitle, setSharePreviewTitle] = useState("आज का पंचांग");
  const [sharePreviewData, setSharePreviewData] = useState<PanchangCardData | null>(null);
  const shareCardCacheRef = useRef<{ fp: string; blob: Blob } | null>(null);
  const [festFilter, setFestFilter] = useState<"all" | "major" | "ekadashi" | "purnima">("all");
  const { lat, lon, city: locationCity, isLocating } = useUserLocation();
  // Ticks every minute so nakshatra/yoga/karana recompute at each boundary
  const [nowMinute, setNowMinute] = useState(0);

  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(t);
  }, []);

  useEffect(() => {
    const id = setInterval(() => setNowMinute(m => m + 1), 60_000);
    return () => clearInterval(id);
  }, []);

  function prevDay() {
    setSelectedDate(d => { const nd = new Date(d); nd.setDate(nd.getDate() - 1); return nd; });
  }
  function nextDay() {
    setSelectedDate(d => { const nd = new Date(d); nd.setDate(nd.getDate() + 1); return nd; });
  }
  function goToDate(iso: string) {
    const d = new Date(iso + "T06:00:00");
    if (!isNaN(d.getTime())) setSelectedDate(d);
  }
  function goToMonth(ym: string) {
    // ym is "YYYY-MM" from <input type="month">; jump to the 1st of that month
    const d = new Date(ym + "-01T06:00:00");
    if (!isNaN(d.getTime())) setSelectedDate(d);
  }

  const todayStr = isoDate(new Date());
  const selectedStr = isoDate(selectedDate);
  const selectedMonthStr = `${selectedDate.getFullYear()}-${String(selectedDate.getMonth()+1).padStart(2,"0")}`;
  const isSelectedToday = selectedStr === todayStr;
  const monthInputRef = useRef<HTMLInputElement>(null);
  function openMonthPicker() {
    const el = monthInputRef.current;
    if (!el) return;
    // showPicker() opens the native month sheet on supporting browsers; fall back to focus/click
    if (typeof (el as HTMLInputElement & { showPicker?: () => void }).showPicker === "function") {
      try { (el as HTMLInputElement & { showPicker?: () => void }).showPicker!(); return; } catch { /* fall through */ }
    }
    el.focus();
    el.click();
  }

  // Live nakshatra / yoga / karana — recomputes every minute at current JD.
  // Only meaningful when viewing today; past/future dates show sunrise-based values.
  // Tithi and rahukaal remain sunrise-based (Udayadi rule).
  const liveP = useMemo(() => {
    void nowMinute; // dependency — ticks every minute
    if (!isSelectedToday) return null;
    const n = new Date();
    const nowH = n.getHours() + n.getMinutes() / 60;
    const lp = calcPanchang(n);
    return {
      ...lp,
      nkEndAbsH:    nowH + lp.nkEndH,
      yogaEndAbsH:  nowH + lp.yogaEndH,
      karanEndAbsH: nowH + lp.karanEndH,
      nkEndMs:      n.getTime() + lp.nkEndH    * 3_600_000,
      yogaEndMs:    n.getTime() + lp.yogaEndH  * 3_600_000,
      karanEndMs:   n.getTime() + lp.karanEndH * 3_600_000,
    };
  }, [nowMinute, isSelectedToday]); // eslint-disable-line react-hooks/exhaustive-deps

  // Schedule a precise flip at the nearest nakshatra/yoga/karana boundary so the
  // display updates exactly at the crossing rather than waiting up to a full minute.
  useEffect(() => {
    if (!liveP) return;
    const nearest = Math.min(liveP.nkEndMs, liveP.yogaEndMs, liveP.karanEndMs);
    const delay = Math.max(0, nearest - Date.now()) + 250; // 250 ms buffer past zero
    const tid = setTimeout(() => setNowMinute(m => m + 1), delay);
    return () => clearTimeout(tid);
  }, [liveP?.nkEndMs, liveP?.yogaEndMs, liveP?.karanEndMs]); // eslint-disable-line react-hooks/exhaustive-deps

  const { rise, set } = getSunriseSunset(selectedDate, lat, lon);
  // Udayadi Tithi rule: header chip values (tithi/nakshatra/yoga) reflect sunrise epoch
  const p = calcPanchangAtSunrise(selectedDate, rise);
  const slot = (set - rise) / 8;
  const rahukaal = getRahukaal(p.vara, rise, set);
  const yamaghanta = getYamaghanta(p.vara, rise, set);
  const gulikStart = getGulikKaal(p.vara, rise, set);

  const mantra = MANTRAS[p.vara % MANTRAS.length];
  const chog = getChoghadiya(p.vara, rise, set, chogDay);

  // nowH — hours since midnight (used throughout for active-period checks and end-time clocks)
  const nowH = now.getHours() + now.getMinutes() / 60 + now.getSeconds() / 3600;

  // Proper muhurta calculations
  const muhurtaLen = (set - rise) / 15;    // 1 of 15 day-muhurtas
  const noon       = (rise + set) / 2;     // solar noon ≈ midday

  // Bhadra & Vishaghati — use live elongation/moonV when viewing today
  const _liveElong        = liveP?.elongation ?? p.elongation;
  const _liveMoonV        = liveP?.moonV      ?? p.moonV;
  const bhadraActive      = isBhadra(_liveElong);
  const bhadraEndTime     = bhadraActive ? fmtTime((nowH + bhadraEndsInHours(_liveElong)) % 24) : null;
  const vishaghatiActive  = isVishaghati(_liveMoonV);

  // Dur Muhurta slots for today's vara
  const durSlots = DUR_MUHURTA[p.vara].map(n => ({
    start: rise + (n - 1) * muhurtaLen,
    end:   rise + n * muhurtaLen,
  }));

  // Amrit Kaal = the "अमृत" slot(s) in the daytime Choghadiya
  const dayChogFull = getChoghadiya(p.vara, rise, set, true);
  const amritSlots  = dayChogFull.filter(c => c.name === "अमृत");


  // Format end-time as IST clock string — computed from sunrise so it's correct for any date
  function endClock(hoursFromSunrise: number) {
    const t = (rise + hoursFromSunrise) % 24;
    return fmtTime(t) + " तक";
  }

  // Nakshatra/yoga/karana: use live values when viewing today, sunrise-based otherwise
  const _nkIdx    = liveP?.nkIdx    ?? p.nkIdx;
  const _yogaIdx  = liveP?.yogaIdx  ?? p.yogaIdx;
  const _karana   = liveP?.karana   ?? p.karana;
  const _nkSub    = liveP ? fmtTime(liveP.nkEndAbsH   % 24) + " तक" : endClock(p.nkEndH);
  const _yogaSub  = liveP ? fmtTime(liveP.yogaEndAbsH % 24) + " तक" : endClock(p.yogaEndH);

  // Flash the nakshatra/yoga row briefly when its live value crosses a boundary.
  const [rowFlash, setRowFlash] = useState<Record<string, number>>({});
  const _prevNkIdx = useRef(_nkIdx);
  const _prevYogaIdx = useRef(_yogaIdx);
  useEffect(() => {
    if (_prevNkIdx.current !== _nkIdx) {
      _prevNkIdx.current = _nkIdx;
      setRowFlash(f => ({ ...f, "नक्षत्र": Date.now() }));
    }
  }, [_nkIdx]);
  useEffect(() => {
    if (_prevYogaIdx.current !== _yogaIdx) {
      _prevYogaIdx.current = _yogaIdx;
      setRowFlash(f => ({ ...f, "योग": Date.now() }));
    }
  }, [_yogaIdx]);


  const paksha = p.tithiIdx < 15 ? "शुक्ल" : "कृष्ण";
  const lunarMonth = LUNAR_MONTHS[p.sunRashi];

  // Ayana: Uttarayana when Sun sidereal < 90° or >= 270°
  const ayana = (p.sunV >= 90 && p.sunV < 270) ? "दक्षिणायन" : "उत्तरायण";
  // Ritu (6 seasons): each covers 60° of sidereal solar motion
  // sunV 330–30 → Vasant, 30–90 → Grishma, 90–150 → Varsha, 150–210 → Sharad, 210–270 → Hemanta, 270–330 → Shishir
  const RITU_NAMES = ["वसंत","ग्रीष्म","वर्षा","शरद","हेमंत","शिशिर"];
  const ritu = RITU_NAMES[Math.floor(((p.sunV + 30) % 360) / 60)];

  const hh = String(now.getHours()).padStart(2, "0");
  const mm = String(now.getMinutes()).padStart(2, "0");
  const ss = String(now.getSeconds()).padStart(2, "0");

  function shareWA() {
    const tithi = _tithiName(p.tithiIdx);
    const nakshatra = NAKSHATRA[_nkIdx];
    const yoga = YOGA[_yogaIdx];
    const karan = _karana;
    const shubh = amritSlots[0];
    const shubhStr = shubh ? `${fmtTime(shubh.start)} – ${fmtTime(shubh.end)}` : "—";
    const shubhName = shubh ? (amritSlots.length > 1 ? "अमृत काल (प्रातः)" : "अमृत काल") : "—";
    const day = selectedDate.getDate();
    const monEn = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"][selectedDate.getMonth()];
    const dateLabel = isSelectedToday ? "आज का पंचांग" : `${day} ${monEn} ${selectedDate.getFullYear()} का पंचांग`;
    const text =
`🪔 *${dateLabel} — संकटहरण*
━━━━━━━━━━━━━━━━━━
📅 *${day} ${monEn} ${selectedDate.getFullYear()} | ${VARA[p.vara]}*
🔱 ${lunarMonth} ${paksha} ${tithi}

🌅 सूर्योदय: *${fmtTime(rise, _tzDeltaH)} ${_localTzLabel}*
🌇 सूर्यास्त: *${fmtTime(set,  _tzDeltaH)} ${_localTzLabel}*
🌙 नक्षत्र: *${nakshatra}*
🪐 योग: *${yoga}*
🌀 करण: *${karan}*

✦ *शुभ मुहूर्त:* ${shubhStr}
✨ ${shubhName}

⚠️ *राहुकाल:* ${fmtTime(rahukaal.start)} – ${fmtTime(rahukaal.end)}
❌ इस समय शुभ कार्य न करें

━━━━━━━━━━━━━━━━━━
🙏 *संकटहरण — AI पंडित जी से अभी बात करें — हिंदी में, मुफ्त, 24/7*
🔗 www.sankatharan.in`;
    window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, "_blank");
  }

  // Weekly data
  const weekDays = getWeekDays(now);
  const todayIso = isoDate(now);

  // Upcoming festivals (next 90 days from today, then rest of list)
  const todayMs = new Date(now); todayMs.setHours(0,0,0,0);
  const sortedFests = [...FESTIVALS].sort((a, b) => a.date.localeCompare(b.date));
  const filteredFests = festFilter === "all" ? sortedFests : sortedFests.filter(f => f.type === festFilter || (festFilter === "major" && f.type === "major"));
  const upcomingFests = filteredFests.filter(f => daysUntil(f.date, now) >= 0).slice(0, 30);
  const pastFests = filteredFests.filter(f => daysUntil(f.date, now) < 0).slice(-5).reverse();

  // Group upcoming by month
  const grouped: Record<string, typeof filteredFests> = {};
  for (const f of upcomingFests) {
    const key = f.date.slice(0, 7);
    if (!grouped[key]) grouped[key] = [];
    grouped[key].push(f);
  }

  const festTypeColor: Record<string, string> = {
    major: "#C2410C", vrat: "#F97316", ekadashi: "#16a34a", purnima: "#2563eb", amavasya: "#374151"
  };
  const festTypeBg: Record<string, string> = {
    major: "#fff7ed", vrat: "#fff7ed", ekadashi: "#dcfce7", purnima: "#dbeafe", amavasya: "#f3f4f6"
  };

  return (
    <div className="min-h-screen pb-28" style={{ background: "#fff7ed" }}>

      {/* Header */}
      <header className="sticky top-0 z-40 bg-white border-b border-orange-100" style={{ boxShadow: "0 2px 12px rgba(180,60,0,0.08)" }}>
        <div className="max-w-lg mx-auto flex items-center justify-between px-4 py-3">
          <div className="flex items-center gap-3">
            <button onClick={() => navigate("/")} className="w-8 h-8 flex items-center justify-center rounded-full border-none bg-transparent cursor-pointer" style={{ color: "#C2410C" }}>
              <ArrowLeft className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-2">
              <div className="w-9 h-9 rounded-xl flex items-center justify-center" style={{ background: "linear-gradient(135deg,#EA580C,#F97316)" }}>
                <span className="hindi-title text-white text-sm">ॐ</span>
              </div>
              <div>
                <div className="hindi-title font-bold text-sm" style={{ color: "#C2410C" }}>{tx("पंचांग", "Panchang")}</div>
                <div className="text-[9px] font-medium uppercase tracking-wide" style={{ color: "#ea580c" }}>Daily Vedic Almanac</div>
              </div>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full border" style={{ background: "#f0fdf4", borderColor: "#86efac" }}>
              <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
              <span className="text-[10px] font-semibold text-green-600">Live</span>
            </div>
            <button className="border-none bg-transparent cursor-pointer" style={{ color: "#C2410C" }} onClick={() => {
              if (navigator.share) navigator.share({ title: "आज का पंचांग — संकटहरण", url: window.location.href }).catch(() => {});
              else navigator.clipboard.writeText(window.location.href);
            }}>
              <Share2 className="w-5 h-5" />
            </button>
          </div>
        </div>
      </header>

      {/* Hero */}
      <div className="relative overflow-hidden" style={{ background: "linear-gradient(135deg,#C2410C 0%,#EA580C 40%,#F97316 75%,#FB923C 100%)", padding: "20px 20px 24px" }}>
        <div className="absolute right-5 top-3 text-[52px] pointer-events-none select-none" style={{ color: "rgba(255,255,255,0.12)", fontFamily: "'Noto Serif Devanagari', serif" }}>ॐ</div>
        <div className="relative z-10">
          <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 10, flexWrap: "wrap" }}>
            <span className="text-[9px] font-bold px-2 py-0.5 rounded-full" style={{ background: "rgba(255,255,255,0.25)", color: "#fff" }}>
              वि.सं. {_vikramSamvat(selectedDate)} · शक {_shakaSamvat(selectedDate)}
            </span>
            <span className="hindi-title text-[10px] font-bold px-2 py-0.5 rounded-full" style={{ background: "rgba(255,255,255,0.18)", color: "#fff" }}>
              {lunarMonth} मास · {paksha} पक्ष
            </span>
          </div>
          <div className="flex items-start justify-between gap-3">
            <div className="flex-1">
              {/* Date navigation */}
              <div className="flex items-center gap-2 mb-1">
                <button onClick={prevDay} aria-label="पिछला दिन" style={{ background: "rgba(255,255,255,0.2)", border: "none", borderRadius: "50%", width: 28, height: 28, display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer", color: "#fff", fontSize: 16, flexShrink: 0 }}>‹</button>
                <button
                  type="button"
                  onClick={openMonthPicker}
                  aria-label="महीना और साल चुनें"
                  className="flex-1 min-w-0 text-left"
                  style={{ background: "transparent", border: "none", padding: 0, cursor: "pointer", position: "relative" }}
                >
                  <div className="hindi-title text-white font-black leading-tight flex items-center gap-1" style={{ fontSize: "22px" }}>
                    <span className="min-w-0 truncate">{getHindiDate(selectedDate)}</span>
                    <span style={{ fontSize: 12, opacity: 0.8, flexShrink: 0 }}>▾</span>
                  </div>
                  <div className="text-xs mt-0.5" style={{ color: "rgba(255,255,255,0.75)" }}>
                    {selectedDate.toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long", year: "numeric" })}
                  </div>
                  <input
                    ref={monthInputRef}
                    type="month"
                    value={selectedMonthStr}
                    onChange={e => goToMonth(e.target.value)}
                    aria-hidden="true"
                    tabIndex={-1}
                    style={{ position: "absolute", left: 0, bottom: 0, width: 1, height: 1, opacity: 0, pointerEvents: "none" }}
                  />
                </button>
                <button onClick={nextDay} aria-label="अगला दिन" style={{ background: "rgba(255,255,255,0.2)", border: "none", borderRadius: "50%", width: 28, height: 28, display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer", color: "#fff", fontSize: 16, flexShrink: 0 }}>›</button>
              </div>
              {/* Jump-to-date input */}
              <label style={{ display: "inline-flex", alignItems: "center", gap: 4, background: "rgba(255,255,255,0.15)", borderRadius: 20, padding: "3px 10px", cursor: "pointer" }}>
                <span style={{ fontSize: 11, color: "rgba(255,255,255,0.8)", fontFamily: "'Calibri','Carlito'" }}>📅</span>
                <input
                  type="date"
                  value={selectedStr}
                  onChange={e => goToDate(e.target.value)}
                  style={{ background: "transparent", border: "none", outline: "none", color: "rgba(255,255,255,0.9)", fontSize: 11, fontFamily: "'Calibri','Carlito'", cursor: "pointer", width: 120 }}
                />
              </label>
              {!isSelectedToday && (
                <button onClick={() => { const d = new Date(); d.setHours(6,0,0,0); setSelectedDate(d); }} style={{ marginLeft: 6, background: "rgba(255,255,255,0.25)", border: "none", borderRadius: 12, padding: "3px 10px", color: "#fff", fontSize: 10, fontFamily: "'Calibri','Carlito'", cursor: "pointer", fontWeight: 700 }}>
                  {tx("आज", "Today")}
                </button>
              )}
            </div>
            <div className="text-right flex-shrink-0">
              <div className="font-bold text-white" style={{ fontSize: "20px", fontFamily: "'Calibri','Carlito',sans-serif", letterSpacing: "1px" }}>{hh}:{mm}:{ss}</div>
              <div className="text-[10px] mt-0.5" style={{ color: "rgba(255,255,255,0.7)" }}>{VARA[now.getDay()]}</div>
            </div>
          </div>
          <div className="flex gap-2 mt-3 flex-wrap">
            {[VARA[p.vara], _tithiName(p.tithiIdx), `${NAKSHATRA[_nkIdx]} नक्षत्र`, `${YOGA[_yogaIdx]} योग`].map(t => (
              <span key={t} className="hindi-body text-white rounded-full px-2.5 py-1 text-[10px]" style={{ background: "rgba(255,255,255,0.18)" }}>{t}</span>
            ))}
            <span className="hindi-body text-white rounded-full px-2.5 py-1 text-[10px]" style={{ background: "rgba(255,255,255,0.13)" }}>
              📍 {isLocating ? "स्थान खोज रहे हैं…" : locationCity}
            </span>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="sticky z-30 bg-white border-b border-orange-100" style={{ top: "61px" }}>
        <div className="max-w-lg mx-auto flex">
          {([["today", tx("📋 आज", "📋 Today")], ["week", tx("🗓 सप्ताह", "🗓 Week")], ["festivals", tx("🪔 त्योहार", "🪔 Festivals")]] as const).map(([id, label]) => (
            <button
              key={id}
              onClick={() => setTab(id)}
              className="flex-1 py-3 text-xs font-bold border-none cursor-pointer hindi-body transition-all"
              style={{
                background: "transparent",
                color: tab === id ? "#EA580C" : "#9ca3af",
                borderBottom: tab === id ? "2.5px solid #EA580C" : "2.5px solid transparent",
              }}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      <div className="max-w-lg mx-auto px-4 pt-4">

        {/* ══ TAB: TODAY ═══════════════════════════════════════════════════════ */}
        {tab === "today" && (
          <div className="space-y-3">

            {/* ── 1. Sunrise / Sunset progress bar ── */}
            <div className="bg-white rounded-2xl p-4 border border-orange-100" style={{ boxShadow: "0 3px 20px rgba(180,60,0,0.09)" }}>
              <div className="flex items-center justify-between mb-3">
                <div className="text-center">
                  <div className="text-[10px] hindi-body" style={{ color: "#9ca3af" }}>🌅 सूर्योदय</div>
                  <div className="font-bold text-sm" style={{ color: "#EA580C", fontFamily: "'Calibri','Carlito'" }}>{fmtTime(rise, _tzDeltaH)} {_localTzLabel}</div>
                </div>
                <div className="flex-1 mx-3 relative h-2.5">
                  <div className="h-2.5 rounded-full w-full" style={{ background: "linear-gradient(90deg,#fb923c,#fbbf24,#f97316,#9a3412)" }} />
                  {isSelectedToday && nowH >= rise && nowH <= set && (
                    <div
                      className="absolute w-4 h-4 rounded-full border-2 border-white"
                      style={{
                        left: `${Math.max(0, Math.min(100, ((nowH - rise) / (set - rise)) * 100))}%`,
                        top: "50%",
                        transform: "translate(-50%,-50%)",
                        background: "#C2410C",
                        boxShadow: "0 0 8px rgba(194,65,12,0.7)",
                      }}
                    />
                  )}
                </div>
                <div className="text-center">
                  <div className="text-[10px] hindi-body" style={{ color: "#9ca3af" }}>🌇 सूर्यास्त</div>
                  <div className="font-bold text-sm" style={{ color: "#C2410C", fontFamily: "'Calibri','Carlito'" }}>{fmtTime(set, _tzDeltaH)} {_localTzLabel}</div>
                </div>
              </div>
              <div className="flex justify-between text-[10px] pt-2 border-t border-orange-50">
                <span className="hindi-body" style={{ color: "#9ca3af" }}>☀️ सूर्य: <span className="font-semibold hindi-title" style={{ color: "#EA580C" }}>{RASHI_HI[p.sunRashi]}</span></span>
                <span className="hindi-body" style={{ color: "#9ca3af" }}>🌙 चन्द्र: <span className="font-semibold hindi-title" style={{ color: "#EA580C" }}>{RASHI_HI[p.moonRashi]}</span></span>
              </div>
            </div>

            {/* ── 2. पंचांग तालिका ── */}
            <div className="bg-white rounded-2xl border border-orange-100 overflow-hidden" style={{ boxShadow: "0 3px 20px rgba(180,60,0,0.09)" }}>
              <div className="px-4 py-3" style={{ background: "linear-gradient(135deg,#C2410C,#EA580C)" }}>
                <h3 className="hindi-title font-bold text-sm text-white">📋 पंचांग तालिका</h3>
                <p className="text-[10px] mt-0.5" style={{ color: "rgba(255,255,255,0.75)" }}>{lunarMonth} मास · {paksha} पक्ष</p>
              </div>

              {/* Tithi */}
              <div className="flex items-center px-4 py-2.5" style={{ background: "#fffbf7", borderBottom: "1px solid rgba(251,146,60,0.1)" }}>
                <span className="w-28 flex-shrink-0 hindi-body text-[11px]" style={{ color: "#9ca3af" }}>तिथि</span>
                <div className="flex-1">
                  <span className="hindi-title font-bold text-xs" style={{ color: "#3b1a08" }}>{_tithiName(p.tithiIdx)}</span>
                  <span className="hindi-body text-[10px] ml-2" style={{ color: "#9ca3af" }}>{endClock(p.tithiEndH)}</span>
                </div>
              </div>

              {/* Vara */}
              <div className="flex items-center px-4 py-2.5" style={{ background: "#fff", borderBottom: "1px solid rgba(251,146,60,0.1)" }}>
                <span className="w-28 flex-shrink-0 hindi-body text-[11px]" style={{ color: "#9ca3af" }}>वार</span>
                <div className="flex-1">
                  <span className="hindi-title font-bold text-xs" style={{ color: "#3b1a08" }}>{VARA[p.vara]}</span>
                  <span className="hindi-body text-[10px] ml-2" style={{ color: "#9ca3af" }}>स्वामी: {VARA_LORD[p.vara]}</span>
                </div>
              </div>

              {/* Nakshatra — live */}
              <div key={`नक्षत्र-${rowFlash["नक्षत्र"] ?? 0}`} className={`flex items-center px-4 py-2.5${rowFlash["नक्षत्र"] ? " panchang-row-flash" : ""}`} style={{ background: "#fffbf7", borderBottom: "1px solid rgba(251,146,60,0.1)" }}>
                <span className="w-28 flex-shrink-0 hindi-body text-[11px]" style={{ color: "#9ca3af" }}>नक्षत्र</span>
                <div className="flex-1">
                  <span className="hindi-title font-bold text-xs" style={{ color: "#3b1a08" }}>{NAKSHATRA[_nkIdx]}</span>
                  <span className="hindi-body text-[10px] ml-2" style={{ color: "#9ca3af" }}>
                    {liveP
                      ? <>{fmtTime(liveP.nkEndAbsH % 24)} तक · <PanchangCountdown endMs={liveP.nkEndMs} bare /></>
                      : _nkSub}
                  </span>
                </div>
                {liveP && isSelectedToday && <span className="text-[8px] font-bold px-1.5 py-0.5 rounded-full flex-shrink-0" style={{ background: "#EA580C", color: "#fff" }}>Live</span>}
              </div>

              {/* Yoga — live */}
              <div key={`योग-${rowFlash["योग"] ?? 0}`} className={`flex items-center px-4 py-2.5${rowFlash["योग"] ? " panchang-row-flash" : ""}`} style={{ background: "#fff", borderBottom: "1px solid rgba(251,146,60,0.1)" }}>
                <span className="w-28 flex-shrink-0 hindi-body text-[11px]" style={{ color: "#9ca3af" }}>योग</span>
                <div className="flex-1">
                  <span className="hindi-title font-bold text-xs" style={{ color: "#3b1a08" }}>{YOGA[_yogaIdx]}</span>
                  <span className="hindi-body text-[10px] ml-2" style={{ color: "#9ca3af" }}>
                    {liveP
                      ? <>{fmtTime(liveP.yogaEndAbsH % 24)} तक · <PanchangCountdown endMs={liveP.yogaEndMs} bare /></>
                      : _yogaSub}
                  </span>
                </div>
                {liveP && isSelectedToday && <span className="text-[8px] font-bold px-1.5 py-0.5 rounded-full flex-shrink-0" style={{ background: "#EA580C", color: "#fff" }}>Live</span>}
              </div>

              {/* Karan — live */}
              <div key={`करण-${rowFlash["करण"] ?? 0}`} className={`flex items-center px-4 py-2.5${rowFlash["करण"] ? " panchang-row-flash" : ""}`} style={{ background: "#fffbf7", borderBottom: "1px solid rgba(251,146,60,0.1)" }}>
                <span className="w-28 flex-shrink-0 hindi-body text-[11px]" style={{ color: "#9ca3af" }}>करण</span>
                <div className="flex-1">
                  <span className="hindi-title font-bold text-xs" style={{ color: "#3b1a08" }}>{_karana}</span>
                  <span className="hindi-body text-[10px] ml-2" style={{ color: "#9ca3af" }}>
                    {liveP
                      ? <>{fmtTime(liveP.karanEndAbsH % 24)} तक · <PanchangCountdown endMs={liveP.karanEndMs} bare /></>
                      : "अर्ध तिथि"}
                  </span>
                </div>
                {liveP && isSelectedToday && <span className="text-[8px] font-bold px-1.5 py-0.5 rounded-full flex-shrink-0" style={{ background: "#EA580C", color: "#fff" }}>Live</span>}
              </div>

              {/* Static rows: पक्ष, मास, अयन, ऋतु, विक्रम संवत, शक संवत */}
              {([
                { label: "पक्ष",           value: paksha + " पक्ष" },
                { label: "मास",            value: lunarMonth + " मास" },
                { label: "अयन",           value: ayana },
                { label: "ऋतु",            value: ritu },
                { label: "विक्रम संवत",  value: String(_vikramSamvat(selectedDate)) },
                { label: "शक संवत",       value: String(_shakaSamvat(selectedDate)) },
              ] as { label: string; value: string }[]).map((row, i) => (
                <div key={row.label} className="flex items-center px-4 py-2.5" style={{ background: i % 2 === 0 ? "#fff" : "#fffbf7", borderBottom: i < 5 ? "1px solid rgba(251,146,60,0.1)" : "none" }}>
                  <span className="w-28 flex-shrink-0 hindi-body text-[11px]" style={{ color: "#9ca3af" }}>{row.label}</span>
                  <span className="hindi-title font-bold text-xs" style={{ color: "#3b1a08" }}>{row.value}</span>
                </div>
              ))}
            </div>

            {/* ── 3. अशुभ काल ── */}
            <div className="bg-white rounded-2xl border overflow-hidden" style={{ borderColor: "rgba(220,38,38,0.18)", boxShadow: "0 3px 20px rgba(220,38,38,0.07)" }}>
              <div className="px-4 py-3" style={{ background: "linear-gradient(135deg,#7f1d1d,#991b1b)" }}>
                <h3 className="hindi-title font-bold text-sm text-white">⛔ अशुभ काल</h3>
                <p className="text-[10px] mt-0.5" style={{ color: "rgba(255,255,255,0.72)" }}>इस समय शुभ कार्य आरंभ न करें</p>
              </div>
              {([
                { label: "राहुकाल",       start: rahukaal.start,    end: rahukaal.end },
                { label: "यमघंटकाल",      start: yamaghanta.start,  end: yamaghanta.end },
                { label: "गुलिक काल",      start: gulikStart.start,  end: gulikStart.end },
                ...durSlots.map((d, i) => ({ label: `दुर्मुहूर्त${durSlots.length > 1 ? ` (${i + 1})` : ""}`, start: d.start, end: d.end })),
              ] as { label: string; start: number; end: number }[]).map((row, i, arr) => {
                const active = isSelectedToday && nowH >= row.start && nowH < row.end;
                return (
                  <div key={row.label} className="flex items-center px-4 py-2.5" style={{ borderBottom: i < arr.length - 1 ? "1px solid rgba(220,38,38,0.07)" : "none", background: active ? "#fee2e2" : i % 2 === 0 ? "#fff5f5" : "#fff" }}>
                    <div className="w-28 flex-shrink-0">
                      <span className="hindi-body text-[11px]" style={{ color: "#9ca3af" }}>{row.label}</span>
                      {active && <span className="text-[8px] font-bold px-1.5 py-0.5 rounded-full text-white ml-1" style={{ background: "#C2410C" }}>अभी</span>}
                    </div>
                    <span className="font-bold text-xs" style={{ color: active ? "#991b1b" : "#C2410C", fontFamily: "'Calibri','Carlito'" }}>
                      {fmtTime(row.start, _tzDeltaH)} – {fmtTime(row.end, _tzDeltaH)}
                    </span>
                  </div>
                );
              })}
            </div>

            {/* ── 4. शुभ मुहूर्त ── */}
            <div className="bg-white rounded-2xl border overflow-hidden" style={{ borderColor: "rgba(22,163,74,0.18)", boxShadow: "0 3px 20px rgba(22,163,74,0.07)" }}>
              <div className="px-4 py-3" style={{ background: "linear-gradient(135deg,#14532d,#166534)" }}>
                <h3 className="hindi-title font-bold text-sm text-white">✨ शुभ मुहूर्त</h3>
                <p className="text-[10px] mt-0.5" style={{ color: "rgba(255,255,255,0.72)" }}>इस समय शुभ कार्य आरंभ करें</p>
              </div>
              {([
                { label: "ब्रह्म मुहूर्त",  start: rise - 1.6,             end: rise - 0.8 },
                ...amritSlots.map((s, i) => ({
                  label: amritSlots.length > 1 ? `अमृत काल (${i === 0 ? "प्रातः" : "सायं"})` : "अमृत काल",
                  start: s.start, end: s.end,
                })),
                ...(p.vara === 3 ? [] : [{ label: "अभिजित मुहूर्त", start: noon - muhurtaLen / 2, end: noon + muhurtaLen / 2 }]),
                { label: "विजय मुहूर्त",   start: set - 2 * muhurtaLen,   end: set - muhurtaLen },
                { label: "गोधूलि मुहूर्त", start: set - 0.4,              end: set + 0.4 },
              ] as { label: string; start: number; end: number }[]).map((row, i, arr) => {
                const active = isSelectedToday && nowH >= row.start && nowH < row.end;
                return (
                  <div key={`shubh-${row.label}`} className="flex items-center px-4 py-2.5" style={{ borderBottom: i < arr.length - 1 ? "1px solid rgba(22,163,74,0.07)" : "none", background: active ? "#dcfce7" : i % 2 === 0 ? "#f0fdf4" : "#fff" }}>
                    <div className="w-28 flex-shrink-0">
                      <span className="hindi-body text-[11px]" style={{ color: "#9ca3af" }}>{row.label}</span>
                      {active && <span className="text-[8px] font-bold px-1.5 py-0.5 rounded-full text-white ml-1" style={{ background: "#16a34a" }}>अभी</span>}
                    </div>
                    <span className="font-bold text-xs" style={{ color: active ? "#14532d" : "#15803d", fontFamily: "'Calibri','Carlito'" }}>
                      {fmtTime(row.start, _tzDeltaH)} – {fmtTime(row.end, _tzDeltaH)}
                    </span>
                  </div>
                );
              })}
              {p.vara === 3 && (
                <div className="flex items-center px-4 py-2.5" style={{ borderTop: "1px solid rgba(22,163,74,0.07)", background: "#fefce8" }}>
                  <span className="w-28 flex-shrink-0 hindi-body text-[11px]" style={{ color: "#9ca3af" }}>अभिजित</span>
                  <span className="hindi-body font-bold text-xs" style={{ color: "#a16207" }}>बुधवार — वर्जित है</span>
                </div>
              )}
            </div>

            {/* ── 5. चौघड़िया ── */}
            <div className="bg-white rounded-2xl border border-orange-100 overflow-hidden" style={{ boxShadow: "0 3px 20px rgba(180,60,0,0.09)" }}>
              <div className="px-4 py-3 flex items-center justify-between" style={{ background: "linear-gradient(135deg,#fff7ed,#fef3c7)", borderBottom: "1px solid rgba(251,146,60,0.12)" }}>
                <h3 className="hindi-title font-bold text-sm" style={{ color: "#C2410C" }}>🕐 चौघड़िया</h3>
                <div className="flex gap-1.5">
                  {([[tx("दिन","Day"), true], [tx("रात","Night"), false]] as const).map(([label, isDay]) => (
                    <button key={label} onClick={() => setChogDay(isDay)} className="text-[10px] px-2.5 py-1 rounded-full border font-semibold hindi-body cursor-pointer" style={{ background: chogDay === isDay ? "#EA580C" : "#fff", color: chogDay === isDay ? "#fff" : "#C2410C", borderColor: chogDay === isDay ? "#EA580C" : "rgba(234,88,12,0.3)" }}>
                      {label}
                    </button>
                  ))}
                </div>
              </div>
              <div className="grid grid-cols-3 px-4 py-1.5" style={{ borderBottom: "1px solid rgba(251,146,60,0.1)", background: "#fff7ed" }}>
                <span className="hindi-body text-[10px] font-semibold" style={{ color: "#9ca3af" }}>चौघड़िया</span>
                <span className="hindi-body text-[10px] font-semibold" style={{ color: "#9ca3af" }}>समय</span>
                <span className="hindi-body text-[10px] font-semibold" style={{ color: "#9ca3af" }}>प्रकृति</span>
              </div>
              {chog.map((c, i) => {
                const active = isSelectedToday && nowH >= c.start && nowH < c.end;
                return (
                  <div key={i} className="flex items-stretch" style={{ borderBottom: i < chog.length - 1 ? "1px solid rgba(251,146,60,0.07)" : "none", background: active ? `${c.color}18` : i % 2 === 0 ? "#fffbf7" : "#fff" }}>
                    <div className="w-1.5 flex-shrink-0" style={{ background: c.color }} />
                    <div className="grid grid-cols-3 flex-1 px-3 py-2 items-center">
                      <div>
                        <div className="hindi-title font-bold text-[11px]" style={{ color: c.color }}>{c.name}</div>
                        {active && <div className="text-[8px] font-bold" style={{ color: c.color }}>▶ अभी</div>}
                      </div>
                      <span className="text-[10px]" style={{ color: "#374151", fontFamily: "'Calibri','Carlito'" }}>{fmtTime(c.start)} – {fmtTime(c.end)}</span>
                      <span className="hindi-body text-[10px]" style={{ color: "#9ca3af" }}>{c.type}</span>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* ── 6. अशुभ योग ── */}
            <div className="bg-white rounded-2xl p-4 border border-orange-100" style={{ boxShadow: "0 3px 20px rgba(180,60,0,0.09)" }}>
              <h3 className="hindi-title font-bold text-sm mb-3" style={{ color: "#C2410C" }}>🔮 {tx("अशुभ योग", "Inauspicious Yogas")} — {isSelectedToday ? tx("आज", "Today") : selectedDate.getDate() + " " + ["जन","फर","मार","अप्र","मई","जून","जुल","अग","सित","अक्","नव","दिस"][selectedDate.getMonth()]}</h3>
              <div className="space-y-2">
                <div className="flex items-start gap-3 rounded-xl p-2.5 border" style={{ background: bhadraActive ? "#fff7ed" : "#f9fafb", borderColor: bhadraActive ? "#C2410C" : "#e5e7eb" }}>
                  <span className="text-lg mt-0.5">🐾</span>
                  <div className="flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <div className="hindi-title font-bold text-xs" style={{ color: bhadraActive ? "#C2410C" : "#374151" }}>भद्रा काल (विष्टि करण)</div>
                      <span className="text-[9px] font-bold px-1.5 py-0.5 rounded-full flex-shrink-0" style={{ background: bhadraActive ? "#C2410C" : "#d1fae5", color: bhadraActive ? "#fff" : "#065f46" }}>
                        {bhadraActive ? "⚠ सक्रिय" : "✓ नहीं"}
                      </span>
                    </div>
                    <div className="hindi-body text-[10px] mt-0.5" style={{ color: "#9ca3af" }}>
                      {bhadraActive ? `समाप्ति लगभग ${bhadraEndTime} — शुभ कार्य, यात्रा, विवाह वर्जित` : "अभी भद्रा नहीं — शुभ कार्य प्रारंभ किए जा सकते हैं"}
                    </div>
                  </div>
                </div>
                <div className="flex items-start gap-3 rounded-xl p-2.5 border" style={{ background: vishaghatiActive ? "#fff7ed" : "#f9fafb", borderColor: vishaghatiActive ? "#f97316" : "#e5e7eb" }}>
                  <span className="text-lg mt-0.5">⚡</span>
                  <div className="flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <div className="hindi-title font-bold text-xs" style={{ color: vishaghatiActive ? "#f97316" : "#374151" }}>विषघटी — {NAKSHATRA[_nkIdx]}</div>
                      <span className="text-[9px] font-bold px-1.5 py-0.5 rounded-full flex-shrink-0" style={{ background: vishaghatiActive ? "#f97316" : "#d1fae5", color: vishaghatiActive ? "#fff" : "#065f46" }}>
                        {vishaghatiActive ? "⚠ सक्रिय" : "✓ नहीं"}
                      </span>
                    </div>
                    <div className="hindi-body text-[10px] mt-0.5" style={{ color: "#9ca3af" }}>
                      {vishaghatiActive ? "नक्षत्र में 24-मिनट का विष-काल — शुभ आरंभ न करें" : "अभी विषघटी नहीं — नक्षत्र शुद्ध है"}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* ── 7. आज का व्रत ── */}
            <div className="bg-white rounded-2xl p-4 border border-orange-100" style={{ boxShadow: "0 3px 20px rgba(180,60,0,0.09)" }}>
              <h3 className="hindi-title font-bold text-sm mb-3" style={{ color: "#C2410C" }}>🪔 आज का व्रत</h3>
              {(VRAT_DB[p.vara] || []).map((v, i) => (
                <div key={i} className="flex items-center gap-2.5 rounded-xl p-2.5 border" style={{ background: "#fff7ed", borderColor: "rgba(185,28,28,0.1)" }}>
                  <span className="text-xl">🪔</span>
                  <span className="hindi-body text-xs" style={{ color: "#3b1a08", lineHeight: 1.5 }}>{v}</span>
                </div>
              ))}
            </div>

            {/* ── 8. आज का मंत्र ── */}
            <div className="rounded-2xl p-4 relative overflow-hidden" style={{ background: "linear-gradient(135deg,#C2410C,#EA580C,#F97316)" }}>
              <div className="absolute right-3 top-1/2 -translate-y-1/2 text-[52px] pointer-events-none select-none" style={{ opacity: 0.12, fontFamily: "'Noto Serif Devanagari',serif" }}>ॐ</div>
              <div className="relative z-10">
                <div className="text-[11px] font-semibold mb-1.5 tracking-wide uppercase" style={{ color: "rgba(255,255,255,0.7)", fontFamily: "'Calibri','Carlito'" }}>✨ आज का मंत्र</div>
                <div className="hindi-title font-bold text-lg leading-snug mb-1.5" style={{ color: "#fbbf24" }}>{mantra.text}</div>
                <div className="hindi-body text-xs" style={{ color: "rgba(255,255,255,0.75)" }}>{mantra.meaning}</div>
              </div>
            </div>

            {/* ── 9. Share buttons ── */}
            <div style={{ display: "flex", gap: "10px" }}>
              <button
                data-testid="panchang-image-share"
                disabled={panchangShareLoading}
                onClick={async () => {
                  const _MON = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
                  const shubh = amritSlots[0];
                  const _dateLabel = `${selectedDate.getDate()} ${_MON[selectedDate.getMonth()]} ${selectedDate.getFullYear()}`;
                  const cardTitle = isSelectedToday ? "आज का पंचांग" : `${_dateLabel} का पंचांग`;
                  const cardArgs = {
                    gregorianDate: _dateLabel,
                    vara: VARA[p.vara],
                    lunarDate: `${lunarMonth} ${paksha} ${_tithiName(p.tithiIdx)}, वि.सं. ${_vikramSamvat(selectedDate)}`,
                    sunrise: `${fmtTime(rise, _tzDeltaH)} ${_localTzLabel}`,
                    sunset:  `${fmtTime(set,  _tzDeltaH)} ${_localTzLabel}`,
                    nakshatra: `${NAKSHATRA[_nkIdx]} (${_nkSub})`,
                    yoga: `${YOGA[_yogaIdx]} (${_yogaSub})`,
                    karan: _karana,
                    shubhTime: shubh ? `${fmtTime(shubh.start)} – ${fmtTime(shubh.end)}` : "—",
                    shubhName: shubh ? (amritSlots.length > 1 ? "अमृत काल (प्रातः)" : "अमृत काल") : "—",
                    rahuStart: fmtTime(rahukaal.start),
                    rahuEnd: fmtTime(rahukaal.end),
                    title: isSelectedToday ? undefined : cardTitle,
                    locationLabel: locationCity,
                    tzLabel: _localTzLabel,
                  };
                  const fp = JSON.stringify(cardArgs);
                  const cached = shareCardCacheRef.current;
                  if (cached && cached.fp === fp) {
                    setSharePreviewBlob(cached.blob);
                    setSharePreviewTitle(cardTitle);
                    setSharePreviewData(cardArgs);
                    setSharePreviewUrl(URL.createObjectURL(cached.blob));
                    return;
                  }
                  setPanchangShareLoading(true);
                  try {
                    const blob = await generatePanchangCard(cardArgs);
                    shareCardCacheRef.current = { fp, blob };
                    const url = URL.createObjectURL(blob);
                    setSharePreviewBlob(blob);
                    setSharePreviewTitle(cardTitle);
                    setSharePreviewData(cardArgs);
                    setSharePreviewUrl(url);
                  } catch {
                    // ignore
                  } finally {
                    setPanchangShareLoading(false);
                  }
                }}
                style={{
                  flex: 1,
                  borderRadius: "16px",
                  fontWeight: 700,
                  fontSize: "13px",
                  color: panchangShareLoading ? "#9ca3af" : "#C2410C",
                  border: "2px solid",
                  borderColor: panchangShareLoading ? "#e5e7eb" : "rgba(194,65,12,0.35)",
                  background: panchangShareLoading ? "#f9fafb" : "linear-gradient(135deg,#fff7ed,#fef3c7)",
                  padding: "13px 0",
                  cursor: panchangShareLoading ? "not-allowed" : "pointer",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: "8px",
                  boxShadow: panchangShareLoading ? "none" : "0 2px 10px rgba(194,65,12,0.15)",
                  fontFamily: "inherit",
                }}
              >
                {panchangShareLoading ? (
                  <>
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={{ animation: "spin 1s linear infinite" }} aria-hidden="true">
                      <path d="M21 12a9 9 0 1 1-6.219-8.56"/>
                    </svg>
                    बन रहा है…
                  </>
                ) : (
                  <>
                    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true">
                      <rect x="3" y="3" width="18" height="18" rx="3"/>
                      <circle cx="8.5" cy="8.5" r="1.5"/>
                      <polyline points="21 15 16 10 5 21"/>
                    </svg>
                    {isSelectedToday
                      ? "इमेज शेयर करें"
                      : `${selectedDate.getDate()} ${["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"][selectedDate.getMonth()]} ${selectedDate.getFullYear()} शेयर करें`}
                  </>
                )}
              </button>

              <button onClick={shareWA}
                style={{
                  flex: 1,
                  borderRadius: "16px",
                  fontWeight: 700,
                  fontSize: "13px",
                  color: "white",
                  border: "none",
                  cursor: "pointer",
                  background: "linear-gradient(135deg,#25d366,#128c7e)",
                  padding: "13px 0",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: "8px",
                  boxShadow: "0 4px 16px rgba(37,211,102,0.3)",
                  fontFamily: "inherit",
                }}>
                <svg viewBox="0 0 24 24" width="18" height="18" fill="white">
                  <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
                </svg>
                WhatsApp शेयर करें
              </button>
            </div>
          </div>
        )}

        {/* ══ TAB: WEEK (7-day Rahukaal table) ════════════════════════════════ */}
        {tab === "week" && (
          <div className="space-y-3.5">

            {/* Weekly Rahukaal table */}
            <div className="bg-white rounded-2xl p-4 border border-orange-100" style={{ boxShadow: "0 3px 20px rgba(180,60,0,0.09)" }}>
              <div className="flex items-center justify-between mb-3">
                <h3 className="hindi-title font-bold text-sm" style={{ color: "#C2410C" }}>⛔ {tx("सप्ताह का राहुकाल", "Week's Rahukaal")}</h3>
                <span className="text-[9px] font-bold px-2 py-0.5 rounded-full" style={{ background: "#fff7ed", color: "#C2410C" }}>7 दिन</span>
              </div>
              <div className="space-y-2">
                {weekDays.map(d => {
                  const vara = d.getDay();
                  const { rise: r, set: s } = getSunriseSunset(d, lat, lon);
                  const rk = getRahukaal(vara, r, s);
                  const isToday = isoDate(d) === todayIso;
                  const isNowActive = isToday && nowH >= rk.start && nowH < rk.end;
                  return (
                    <div key={d.toISOString()} className="flex items-center gap-3 rounded-xl px-3 py-2.5" style={{ background: isToday ? "#fff7ed" : "#fff", border: `1.5px solid ${isToday ? "#C2410C" : "rgba(234,88,12,0.1)"}` }}>
                      <div className="flex-shrink-0 w-16">
                        <div className="hindi-title font-bold text-xs" style={{ color: isToday ? "#C2410C" : "#374151" }}>{VARA_SHORT[vara]}</div>
                        <div className="text-[10px]" style={{ color: "#9ca3af", fontFamily: "'Calibri','Carlito'" }}>{d.getDate()} {MONTHS_HI[d.getMonth()].slice(0,3)}</div>
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center gap-2">
                          <span className="text-[11px] font-bold" style={{ color: "#C2410C", fontFamily: "'Calibri','Carlito'" }}>{fmtTime(rk.start)} – {fmtTime(rk.end)}</span>
                          {isNowActive && <span className="text-[8px] font-bold px-1.5 py-0.5 rounded-full text-white" style={{ background: "#C2410C" }}>अभी</span>}
                        </div>
                        <div className="text-[10px] hindi-body mt-0.5" style={{ color: "#9ca3af" }}>सूर्योदय {fmtTime(r)} · अस्त {fmtTime(s)}</div>
                      </div>
                      {isToday && <span className="text-[9px] font-bold px-2 py-0.5 rounded-full flex-shrink-0" style={{ background: "#C2410C", color: "#fff" }}>आज</span>}
                    </div>
                  );
                })}
              </div>
              <p className="text-[10px] hindi-body mt-3 text-center" style={{ color: "#9ca3af" }}>* {locationCity} के आधार पर गणना की गई है</p>
            </div>

            {/* Weekly Yamaghanta */}
            <div className="bg-white rounded-2xl p-4 border border-orange-100" style={{ boxShadow: "0 3px 20px rgba(180,60,0,0.09)" }}>
              <h3 className="hindi-title font-bold text-sm mb-3" style={{ color: "#C2410C" }}>⚠️ सप्ताह का यमघंट काल</h3>
              <div className="space-y-2">
                {weekDays.map(d => {
                  const vara = d.getDay();
                  const { rise: r, set: s } = getSunriseSunset(d, lat, lon);
                  const yk = getYamaghanta(vara, r, s);
                  const isToday = isoDate(d) === todayIso;
                  return (
                    <div key={d.toISOString()} className="flex items-center gap-3 rounded-xl px-3 py-2.5" style={{ background: isToday ? "#ffedd5" : "#fff7ed", border: `1.5px solid ${isToday ? "#f97316" : "rgba(185,28,28,0.08)"}` }}>
                      <div className="flex-shrink-0 w-16">
                        <div className="hindi-title font-bold text-xs" style={{ color: isToday ? "#f97316" : "#374151" }}>{VARA_SHORT[vara]}</div>
                        <div className="text-[10px]" style={{ color: "#9ca3af", fontFamily: "'Calibri','Carlito'" }}>{d.getDate()} {MONTHS_HI[d.getMonth()].slice(0,3)}</div>
                      </div>
                      <span className="flex-1 text-[11px] font-bold" style={{ color: "#f97316", fontFamily: "'Calibri','Carlito'" }}>{fmtTime(yk.start)} – {fmtTime(yk.end)}</span>
                      {isToday && <span className="text-[9px] font-bold px-2 py-0.5 rounded-full flex-shrink-0" style={{ background: "#f97316", color: "#fff" }}>आज</span>}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Weekly Shubh Muhurta summary */}
            <div className="bg-white rounded-2xl p-4 border border-orange-100" style={{ boxShadow: "0 3px 20px rgba(180,60,0,0.09)" }}>
              <h3 className="hindi-title font-bold text-sm mb-3" style={{ color: "#C2410C" }}>✅ {tx("सप्ताह का अभिजित मुहूर्त", "Week's Abhijit Muhurta")}</h3>
              <div className="space-y-2">
                {weekDays.map(d => {
                  const vara = d.getDay();
                  const { rise: r, set: s } = getSunriseSunset(d, lat, lon);
                  const ml = (s - r) / 15;
                  const n = (r + s) / 2;
                  const aStart = n - ml / 2, aEnd = n + ml / 2;
                  const isToday = isoDate(d) === todayIso;
                  const isWed = vara === 3;
                  return (
                    <div key={d.toISOString()} className="flex items-center gap-3 rounded-xl px-3 py-2.5" style={{ background: isToday ? (isWed ? "#fef3c7" : "#dcfce7") : "#fff7ed", border: `1.5px solid ${isToday ? (isWed ? "#d97706" : "#16a34a") : "rgba(185,28,28,0.08)"}` }}>
                      <div className="flex-shrink-0 w-16">
                        <div className="hindi-title font-bold text-xs" style={{ color: isWed ? "#d97706" : isToday ? "#16a34a" : "#374151" }}>{VARA_SHORT[vara]}</div>
                        <div className="text-[10px]" style={{ color: "#9ca3af", fontFamily: "'Calibri','Carlito'" }}>{d.getDate()} {MONTHS_HI[d.getMonth()].slice(0,3)}</div>
                      </div>
                      {isWed
                        ? <span className="flex-1 hindi-body text-[10px]" style={{ color: "#d97706" }}>बुधवार — अभिजित वर्जित</span>
                        : <span className="flex-1 text-[11px] font-bold" style={{ color: "#16a34a", fontFamily: "'Calibri','Carlito'" }}>{fmtTime(aStart)} – {fmtTime(aEnd)}</span>
                      }
                      {isToday && <span className="text-[9px] font-bold px-2 py-0.5 rounded-full flex-shrink-0" style={{ background: isWed ? "#d97706" : "#16a34a", color: "#fff" }}>आज</span>}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* ══ TAB: FESTIVALS ═══════════════════════════════════════════════════ */}
        {tab === "festivals" && (
          <div className="space-y-3.5">

            {/* Filter tabs */}
            <div className="flex gap-2 overflow-x-auto pb-1" style={{ scrollbarWidth: "none" }}>
              {([["all", "सभी"], ["major", "मुख्य"], ["ekadashi", "एकादशी"], ["purnima", "पूर्णिमा"]] as const).map(([id, label]) => (
                <button key={id} onClick={() => setFestFilter(id)} className="flex-shrink-0 text-[10px] font-bold px-3 py-1.5 rounded-full border cursor-pointer hindi-body transition-all" style={{ background: festFilter === id ? "#EA580C" : "#fff", color: festFilter === id ? "#fff" : "#C2410C", borderColor: festFilter === id ? "#EA580C" : "rgba(234,88,12,0.2)" }}>
                  {label}
                </button>
              ))}
            </div>

            {/* Upcoming festivals */}
            {Object.entries(grouped).map(([monthKey, fests]) => {
              const [yr, mo] = monthKey.split("-");
              const monthLabel = `${MONTHS_HI[parseInt(mo) - 1]} ${yr}`;
              return (
                <div key={monthKey}>
                  <div className="flex items-center gap-2 mb-2">
                    <div className="h-px flex-1" style={{ background: "linear-gradient(90deg,#f97316,transparent)" }} />
                    <span className="hindi-title text-xs font-bold px-2" style={{ color: "#C2410C" }}>{monthLabel}</span>
                    <div className="h-px flex-1" style={{ background: "linear-gradient(90deg,transparent,#f97316)" }} />
                  </div>
                  <div className="space-y-2">
                    {fests.map((f, i) => {
                      const diff = daysUntil(f.date, now);
                      const isToday = diff === 0;
                      const isTomorrow = diff === 1;
                      const d = new Date(f.date);
                      return (
                        <div key={`${f.date}-${i}`} className="flex items-center gap-3 rounded-xl p-3 border" style={{ background: isToday ? festTypeBg[f.type] : "#fff", borderColor: isToday ? festTypeColor[f.type] : "rgba(185,28,28,0.08)", boxShadow: isToday ? `0 2px 12px ${festTypeColor[f.type]}22` : "none" }}>
                          <div className="w-10 h-10 rounded-xl flex items-center justify-center text-xl flex-shrink-0" style={{ background: festTypeBg[f.type] }}>
                            {f.icon}
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="hindi-title font-bold text-xs" style={{ color: festTypeColor[f.type] }}>{f.name}</div>
                            <div className="text-[10px] mt-0.5" style={{ color: "#9ca3af", fontFamily: "'Calibri','Carlito'" }}>
                              {d.getDate()} {MONTHS_HI[d.getMonth()]} · {VARA[d.getDay()]}
                            </div>
                          </div>
                          <div className="flex-shrink-0 text-right">
                            {isToday ? (
                              <span className="text-[9px] font-bold px-2 py-0.5 rounded-full text-white" style={{ background: festTypeColor[f.type] }}>आज</span>
                            ) : isTomorrow ? (
                              <span className="text-[9px] font-bold px-2 py-0.5 rounded-full text-white" style={{ background: "#f97316" }}>कल</span>
                            ) : (
                              <span className="text-[9px]" style={{ color: "#9ca3af", fontFamily: "'Calibri','Carlito'" }}>{diff} दिन</span>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })}

            {/* Past festivals (recent) */}
            {pastFests.length > 0 && (
              <div>
                <div className="flex items-center gap-2 mb-2 mt-2">
                  <div className="h-px flex-1 bg-gray-200" />
                  <span className="text-[10px] hindi-body px-2" style={{ color: "#9ca3af" }}>बीते त्योहार</span>
                  <div className="h-px flex-1 bg-gray-200" />
                </div>
                <div className="space-y-2">
                  {pastFests.map((f, i) => {
                    const d = new Date(f.date);
                    const diff = Math.abs(daysUntil(f.date, now));
                    return (
                      <div key={`past-${f.date}-${i}`} className="flex items-center gap-3 rounded-xl p-3 border opacity-50" style={{ background: "#f9fafb", borderColor: "#e5e7eb" }}>
                        <div className="w-8 h-8 rounded-xl flex items-center justify-center text-lg flex-shrink-0 bg-gray-100">{f.icon}</div>
                        <div className="flex-1">
                          <div className="hindi-body text-xs font-semibold text-gray-600">{f.name}</div>
                          <div className="text-[10px] text-gray-400" style={{ fontFamily: "'Calibri','Carlito'" }}>{d.getDate()} {MONTHS_HI[d.getMonth()]}</div>
                        </div>
                        <span className="text-[9px] text-gray-400" style={{ fontFamily: "'Calibri','Carlito'" }}>{diff} दिन पहले</span>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            <p className="text-center text-[10px] hindi-body pb-2" style={{ color: "#9ca3af" }}>त्योहार 2025–2026 · हिन्दू पंचांग के अनुसार</p>
          </div>
        )}

        {/* CTA */}
        <div className="rounded-2xl p-4 border mt-4 mb-2" style={{ background: "linear-gradient(135deg,#fff7ed,#fef3c7)", borderColor: "rgba(185,28,28,0.15)" }}>
          <div className="flex items-center gap-2.5 mb-2">
            <span className="text-2xl">🧘</span>
            <div className="hindi-title font-bold text-sm" style={{ color: "#C2410C" }}>शुभ मुहूर्त में परामर्श लें</div>
          </div>
          <p className="hindi-body text-xs mb-3" style={{ color: "#6b7280", lineHeight: 1.6 }}>विशेषज्ञ ज्योतिषाचार्य से आज के शुभ समय में मार्गदर्शन लें</p>
          <button onClick={() => navigate("/")} className="w-full py-2.5 rounded-xl font-bold text-sm text-white border-none cursor-pointer hindi-title" style={{ background: "linear-gradient(135deg,#EA580C,#F97316)" }}>
            🧘 अभी बात करें →
          </button>
        </div>
      </div>

      <RelatedLinks category="vrat" limit={10} heading="पूजा विधि और व्रत कैलेंडर" />

      {/* WhatsApp FAB */}
      <a href="https://wa.me/919129224225?text=नमस्ते!%20आज%20के%20पंचांग%20के%20बारे%20में%20ज्योतिष%20परामर्श%20चाहिए।" target="_blank" rel="noopener noreferrer" aria-label="WhatsApp पर संपर्क करें" style={{ position: "fixed", bottom: "90px", left: "16px", zIndex: 999, background: "#25d366", width: "52px", height: "52px", borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 4px 16px rgba(37,211,102,0.4)" }}>
        <svg viewBox="0 0 24 24" width="26" height="26" fill="white"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/></svg>
      </a>

      {/* Bottom nav */}
      <nav className="fixed bottom-0 left-0 right-0 max-w-lg mx-auto bg-white border-t border-orange-100 z-40 py-2 px-2" style={{ boxShadow: "0 -4px 20px rgba(180,60,0,0.1)" }}>
        <div className="flex items-center justify-around">
          {[
            { id: "home", label: "होम", icon: "🏠", action: () => navigate("/") },
            { id: "chat", label: "AI",   icon: "🤖", action: () => navigate("/?chat=1") },
            { id: "kundli", label: "कुंडली", icon: "⭐", action: () => navigate("/horoscope") },
            { id: "panchang", label: "पंचांग", icon: "📅", action: () => window.scrollTo({ top: 0, behavior: "smooth" }) },
            { id: "upay",     label: "उपाय", icon: "🌿", action: () => navigate("/upay") },
            { id: "profile", label: "प्रोफाइल", icon: "👤", action: () => navigate(user ? "/profile" : "/login") },
          ].map(({ id, label, icon, action }) => {
            const active = id === "panchang";
            return (
              <button key={id} onClick={action} className="flex flex-col items-center gap-0.5 px-2 py-1.5 rounded-xl transition-colors border-none cursor-pointer" style={{ background: active ? "rgba(185,28,28,0.07)" : "transparent" }}>
                <span className="text-lg">{icon}</span>
                <span className="hindi-body text-[10px]" style={{ color: active ? "#EA580C" : "#9ca3af", fontWeight: active ? 600 : 400 }}>{label}</span>
              </button>
            );
          })}
        </div>
      </nav>
      {sharePreviewUrl && sharePreviewBlob && (
        <SharePreviewModal
          imageUrl={sharePreviewUrl}
          blob={sharePreviewBlob}
          cardTitle={sharePreviewTitle}
          cardData={sharePreviewData ?? undefined}
          onClose={() => {
            URL.revokeObjectURL(sharePreviewUrl);
            setSharePreviewUrl(null);
            setSharePreviewBlob(null);
            setSharePreviewData(null);
          }}
        />
      )}
    </div>
  );
}
