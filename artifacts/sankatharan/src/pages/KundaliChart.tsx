import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { ArrowLeft, Share2, RotateCcw } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useLang } from "../hooks/useLang";

/* ══════════════════════════════════════════════════════════════════════════
   CONSTANTS
══════════════════════════════════════════════════════════════════════════ */
const RASHI_HI  = ["मेष","वृष","मिथुन","कर्क","सिंह","कन्या","तुला","वृश्चिक","धनु","मकर","कुंभ","मीन"];
const RASHI_EN  = ["Aries","Taurus","Gemini","Cancer","Leo","Virgo","Libra","Scorpio","Sagittarius","Capricorn","Aquarius","Pisces"];
const RASHI_LORD = ["मंगल","शुक्र","बुध","चंद्र","सूर्य","बुध","शुक्र","मंगल","बृहस्पति","शनि","शनि","बृहस्पति"];
const NAKSHATRA_HI = ["अश्विनी","भरणी","कृत्तिका","रोहिणी","मृगशिरा","आर्द्रा","पुनर्वसु","पुष्य","आश्लेषा","मघा","पूर्वाफाल्गुनी","उत्तराफाल्गुनी","हस्त","चित्रा","स्वाति","विशाखा","अनुराधा","ज्येष्ठा","मूल","पूर्वाषाढ़ा","उत्तराषाढ़ा","श्रवण","धनिष्ठा","शतभिषा","पूर्वाभाद्रपद","उत्तराभाद्रपद","रेवती"];

const PLANETS = ["sun","moon","mercury","venus","mars","jupiter","saturn","rahu","ketu"] as const;
type Planet = typeof PLANETS[number];

const P_HI: Record<Planet,string>   = { sun:"सूर्य", moon:"चंद्र", mercury:"बुध", venus:"शुक्र", mars:"मंगल", jupiter:"बृहस्पति", saturn:"शनि", rahu:"राहु", ketu:"केतु" };
const P_ABBR: Record<Planet,string> = { sun:"सू", moon:"च", mercury:"बु", venus:"शु", mars:"मं", jupiter:"गु", saturn:"श", rahu:"रा", ketu:"के" };
const P_ICON: Record<Planet,string> = { sun:"☀️", moon:"🌙", mercury:"☿", venus:"♀", mars:"♂", jupiter:"♃", saturn:"♄", rahu:"☊", ketu:"☋" };

const P_DIGNITY: Record<Planet, { exalt: number; debil: number; own: number[] }> = {
  sun:      { exalt: 0,  debil: 6,  own: [4]  },
  moon:     { exalt: 1,  debil: 7,  own: [3]  },
  mercury:  { exalt: 5,  debil: 11, own: [2,5] },
  venus:    { exalt: 11, debil: 5,  own: [1,6] },
  mars:     { exalt: 9,  debil: 3,  own: [0,7] },
  jupiter:  { exalt: 3,  debil: 9,  own: [8,11] },
  saturn:   { exalt: 6,  debil: 0,  own: [9,10] },
  rahu:     { exalt: 1,  debil: 7,  own: [] },
  ketu:     { exalt: 7,  debil: 1,  own: [] },
};

function dignity(planet: Planet, sign: number): string {
  const d = P_DIGNITY[planet];
  if (d.exalt === sign) return "उच्च";
  if (d.debil === sign) return "नीच";
  if (d.own.includes(sign)) return "स्वराशि";
  return "सामान्य";
}

const CITIES = [
  { name: "दिल्ली (Delhi)", lat: 28.6139, lon: 77.2090 },
  { name: "मुंबई (Mumbai)", lat: 19.0760, lon: 72.8777 },
  { name: "बेंगलुरु (Bengaluru)", lat: 12.9716, lon: 77.5946 },
  { name: "कोलकाता (Kolkata)", lat: 22.5726, lon: 88.3639 },
  { name: "चेन्नई (Chennai)", lat: 13.0827, lon: 80.2707 },
  { name: "हैदराबाद (Hyderabad)", lat: 17.3850, lon: 78.4867 },
  { name: "लखनऊ (Lucknow)", lat: 26.8467, lon: 80.9462 },
  { name: "जयपुर (Jaipur)", lat: 26.9124, lon: 75.7873 },
  { name: "पटना (Patna)", lat: 25.5941, lon: 85.1376 },
  { name: "भोपाल (Bhopal)", lat: 23.2599, lon: 77.4126 },
  { name: "अहमदाबाद (Ahmedabad)", lat: 23.0225, lon: 72.5714 },
  { name: "पुणे (Pune)", lat: 18.5204, lon: 73.8567 },
  { name: "वाराणसी (Varanasi)", lat: 25.3176, lon: 82.9739 },
  { name: "नागपुर (Nagpur)", lat: 21.1458, lon: 79.0882 },
  { name: "इंदौर (Indore)", lat: 22.7196, lon: 75.8577 },
  { name: "चंडीगढ़ (Chandigarh)", lat: 30.7333, lon: 76.7794 },
  { name: "सूरत (Surat)", lat: 21.1702, lon: 72.8311 },
  { name: "आगरा (Agra)", lat: 27.1767, lon: 78.0081 },
  { name: "कानपुर (Kanpur)", lat: 26.4499, lon: 80.3319 },
  { name: "गुवाहाटी (Guwahati)", lat: 26.1445, lon: 91.7362 },
  { name: "झाँसी (Jhansi)", lat: 25.4484, lon: 78.5685 },
  { name: "जोधपुर (Jodhpur)", lat: 26.2389, lon: 73.0243 },
  { name: "उदयपुर (Udaipur)", lat: 24.5854, lon: 73.7125 },
  { name: "कोझिकोड (Kozhikode)", lat: 11.2588, lon: 75.7804 },
  { name: "विशाखापट्नम (Visakhapatnam)", lat: 17.6868, lon: 83.2185 },
];

/* ══════════════════════════════════════════════════════════════════════════
   ASTRONOMY ENGINE (Vedic — Lahiri Ayanamsa)
══════════════════════════════════════════════════════════════════════════ */
const D2R = Math.PI / 180;
const R2D = 180 / Math.PI;
const norm = (d: number) => ((d % 360) + 360) % 360;
const sin  = (d: number) => Math.sin(d * D2R);
const cos  = (d: number) => Math.cos(d * D2R);

function getJD(year: number, month: number, day: number, hourUT: number): number {
  const a = Math.floor((14 - month) / 12);
  const y = year + 4800 - a;
  const m = month + 12 * a - 3;
  const jdn = day + Math.floor((153*m+2)/5) + 365*y + Math.floor(y/4) - Math.floor(y/100) + Math.floor(y/400) - 32045;
  return jdn + (hourUT - 12) / 24;
}

function ayanamsa(T: number) { return 23.8531 + T * 1.39552; }

function sunLon(T: number): number {
  const L0 = norm(280.46646 + 36000.76983 * T);
  const M  = norm(357.52911 + 35999.05029 * T - 0.0001537 * T * T);
  const C  = (1.914602 - 0.004817*T - 0.000014*T*T) * sin(M)
           + (0.019993 - 0.000101*T) * sin(2*M)
           + 0.000289 * sin(3*M);
  const omega = norm(125.04 - 1934.136 * T);
  const apparent = norm(L0 + C - 0.00569 - 0.00478 * sin(omega));
  return norm(apparent - ayanamsa(T));
}

function moonLon(T: number): number {
  const Lm = norm(218.3165 + 481267.8813 * T);
  const D  = norm(297.8502 + 445267.1115 * T);
  const M  = norm(357.5291 + 35999.0503 * T);
  const Mm = norm(134.9634 + 477198.8676 * T);
  const F  = norm(93.2721 + 483202.0175 * T);
  const lon = Lm
    + 6.289 * sin(Mm)
    - 1.274 * sin(2*D - Mm)
    + 0.658 * sin(2*D)
    - 0.214 * sin(2*Mm)
    - 0.186 * sin(M)
    - 0.114 * sin(2*F)
    + 0.059 * sin(2*D - 2*Mm)
    + 0.057 * sin(2*D - M - Mm)
    + 0.053 * sin(2*D + Mm)
    + 0.046 * sin(2*D - M)
    + 0.041 * sin(Mm - M)
    - 0.035 * sin(D)
    - 0.031 * sin(Mm + M)
    - 0.015 * sin(2*F - 2*D)
    + 0.011 * sin(2*D - 2*F - Mm);
  return norm(norm(lon) - ayanamsa(T));
}

function simplePlanetLon(T: number, L0: number, L1: number, M0: number, M1: number, c1: number, c2: number, c3: number): number {
  const L = norm(L0 + L1 * T);
  const M = norm(M0 + M1 * T);
  const C = c1 * sin(M) + c2 * sin(2*M) + c3 * sin(3*M);
  return norm(norm(L + C) - ayanamsa(T));
}

function rahuLon(T: number): number {
  return norm(norm(125.044522 - 1934.136261 * T) - ayanamsa(T));
}

function calcLagna(jd: number, lat: number, lon: number, T: number): number {
  const D = jd - 2451545.0;
  const GMST = norm(280.46061837 + 360.98564736629 * D);
  const LST  = norm(GMST + lon);
  const eps  = (23.43929111 - 0.01300417 * T) * D2R;
  const RAMC = LST * D2R;
  const phi  = lat * D2R;
  let ascTrop = Math.atan2(-Math.cos(RAMC), Math.sin(RAMC) * Math.cos(eps) + Math.tan(phi) * Math.sin(eps)) * R2D;
  ascTrop = norm(ascTrop);
  return norm(ascTrop - ayanamsa(T));
}

function calcAllPlanets(jd: number, lat: number, lon: number) {
  const T = (jd - 2451545.0) / 36525;
  const lagna = calcLagna(jd, lat, lon, T);
  const planets: Record<Planet, number> = {
    sun:     sunLon(T),
    moon:    moonLon(T),
    mercury: simplePlanetLon(T, 252.25084, 149472.67411, 174.7948, 149472.5151680, 23.44, 2.98, 0.53),
    venus:   simplePlanetLon(T, 181.97973, 58517.81538,  50.41617, 58517.81524,    0.78,  0.003, 0.0),
    mars:    simplePlanetLon(T, 355.43327, 19140.29934,  19.3730,  19140.30268,    10.69, 0.62, 0.05),
    jupiter: simplePlanetLon(T, 34.35151,  3034.90567,   20.9,     3034.9,         5.55,  0.17, 0.007),
    saturn:  simplePlanetLon(T, 50.07744,  1222.11360,   317.020,  1222.114,       6.36,  0.22, 0.011),
    rahu:    rahuLon(T),
    ketu:    norm(rahuLon(T) + 180),
  };
  return { lagna, planets, T };
}

/* ══════════════════════════════════════════════════════════════════════════
   NORTH INDIAN CHART SVG
   Chart: 340×340 viewBox, outer square 20→320 (300×300)
   Key points: TL(20,20) TR(320,20) BR(320,320) BL(20,320)
               TC(170,20) RC(320,170) BC(170,320) LC(20,170)
               center(170,170)
               P1(95,95) P2(245,245) P3(245,95) P4(95,245)
══════════════════════════════════════════════════════════════════════════ */
type CellInfo = { points: string; labelX: number; labelY: number; numX: number; numY: number };

const CELLS: CellInfo[] = [
  // k=0 Lagna (top inner diamond): TC(170,20)-P3(245,95)-center(170,170)-P1(95,95)
  { points:"170,20 245,95 170,170 95,95",      labelX:170, labelY:112, numX:170, numY:34  },
  // k=1 top-right corner: TC(170,20)-TR(320,20)-P3(245,95)
  { points:"170,20 320,20 245,95",             labelX:248, labelY:46,  numX:308, numY:30  },
  // k=2 right-outer-top: TR(320,20)-RC(320,170)-P3(245,95)
  { points:"320,20 320,170 245,95",            labelX:300, labelY:107, numX:312, numY:60  },
  // k=3 right inner: P3(245,95)-RC(320,170)-P2(245,245)-center(170,170)
  { points:"245,95 320,170 245,245 170,170",   labelX:258, labelY:170, numX:314, numY:168 },
  // k=4 right-outer-bottom: RC(320,170)-BR(320,320)-P2(245,245)
  { points:"320,170 320,320 245,245",          labelX:300, labelY:233, numX:312, numY:280 },
  // k=5 bottom-right corner: P2(245,245)-BR(320,320)-BC(170,320)
  { points:"245,245 320,320 170,320",          labelX:248, labelY:291, numX:308, numY:312 },
  // k=6 bottom inner: center(170,170)-P2(245,245)-BC(170,320)-P4(95,245)
  { points:"170,170 245,245 170,320 95,245",   labelX:170, labelY:228, numX:170, numY:314 },
  // k=7 bottom-left corner: BC(170,320)-BL(20,320)-P4(95,245)
  { points:"170,320 20,320 95,245",            labelX:93,  labelY:291, numX:32,  numY:312 },
  // k=8 left-outer-bottom: BL(20,320)-LC(20,170)-P4(95,245)
  { points:"20,320 20,170 95,245",             labelX:42,  labelY:233, numX:26,  numY:280 },
  // k=9 left inner: LC(20,170)-P1(95,95)-center(170,170)-P4(95,245)
  { points:"20,170 95,95 170,170 95,245",      labelX:82,  labelY:170, numX:26,  numY:168 },
  // k=10 left-outer-top: TL(20,20)-LC(20,170)-P1(95,95)
  { points:"20,20 20,170 95,95",               labelX:42,  labelY:107, numX:26,  numY:60  },
  // k=11 top-left corner: TL(20,20)-TC(170,20)-P1(95,95)
  { points:"20,20 170,20 95,95",               labelX:93,  labelY:46,  numX:32,  numY:30  },
];

interface ChartData { lagna: number; planets: Record<Planet, number> }

function NorthIndianChart({ data }: { data: ChartData }) {
  const lagnaSign = Math.floor(data.lagna / 30); // 0-11 (0=Aries)
  const lagnaNum  = lagnaSign + 1;                // 1-12

  // For each cell k, determine which sign is displayed
  function cellSign(k: number): number {
    return ((lagnaNum - 1 - k + 120) % 12) + 1; // 1-12
  }

  // Which planets (+ Asc) are in each cell
  function cellPlanets(k: number): string[] {
    const sign = cellSign(k) - 1; // 0-11
    const items: string[] = [];
    if (k === 0) items.push("ल");
    PLANETS.forEach(p => {
      const pSign = Math.floor(data.planets[p] / 30);
      if (pSign === sign) items.push(P_ABBR[p]);
    });
    return items;
  }

  const lineColor = "#d97706";
  const bgOuter   = "#fff7ed";
  const bgInner   = "#fffbeb";
  const textMain  = "#C2410C";

  return (
    <svg viewBox="0 0 340 340" width="100%" style={{ maxWidth: 340, display: "block", margin: "0 auto" }}>
      {/* Background */}
      <rect x="0" y="0" width="340" height="340" fill={bgOuter} rx="12"/>

      {/* Cell fills */}
      {CELLS.map((c, k) => {
        const isLagna = k === 0;
        return (
          <polygon
            key={k}
            points={c.points}
            fill={isLagna ? "rgba(249,115,22,0.07)" : bgInner}
            stroke="none"
          />
        );
      })}

      {/* Inner circle decoration */}
      <circle cx="170" cy="170" r="38" fill="rgba(249,115,22,0.04)" stroke="rgba(217,119,6,0.25)" strokeWidth="1"/>
      <circle cx="170" cy="170" r="24" fill="rgba(249,115,22,0.04)" stroke="rgba(217,119,6,0.18)" strokeWidth="0.8"/>

      {/* Chart lines */}
      {/* Outer square */}
      <rect x="20" y="20" width="300" height="300" fill="none" stroke={lineColor} strokeWidth="1.5"/>
      {/* Full diagonals */}
      <line x1="20" y1="20" x2="320" y2="320" stroke={lineColor} strokeWidth="1"/>
      <line x1="320" y1="20" x2="20" y2="320" stroke={lineColor} strokeWidth="1"/>
      {/* Inner diamond */}
      <polygon points="170,20 245,95 320,170 245,245 170,320 95,245 20,170 95,95" fill="none" stroke={lineColor} strokeWidth="1"/>

      {/* Cell content */}
      {CELLS.map((c, k) => {
        const sign    = cellSign(k);
        const planets = cellPlanets(k);
        const hasContent = planets.length > 0;

        return (
          <g key={k}>
            {/* Sign number */}
            <text
              x={c.numX} y={c.numY}
              textAnchor="middle"
              fontSize="10"
              fontWeight="600"
              fill="rgba(194,65,12,0.7)"
              fontFamily="'Calibri','Carlito', sans-serif"
            >{sign}</text>

            {/* Planet abbreviations */}
            {hasContent && planets.map((abbr, i) => (
              <text
                key={i}
                x={c.labelX}
                y={c.labelY + (i - (planets.length - 1) / 2) * 14}
                textAnchor="middle"
                fontSize={abbr === "ल" ? "9" : "11"}
                fontWeight="700"
                fill={abbr === "ल" ? "#EA580C" : "#1d1d1d"}
                fontFamily="'Noto Serif Devanagari', serif"
              >{abbr}</text>
            ))}
          </g>
        );
      })}

      {/* Center OM */}
      <text x="170" y="176" textAnchor="middle" fontSize="15" fill="rgba(234,88,12,0.22)"
        fontFamily="'Noto Serif Devanagari', serif" fontWeight="bold">ॐ</text>
    </svg>
  );
}

/* ══════════════════════════════════════════════════════════════════════════
   PLANET TABLE
══════════════════════════════════════════════════════════════════════════ */
function PlanetTable({ data }: { data: ChartData }) {
  const lagnaSign = Math.floor(data.lagna / 30);
  const lagnaNum  = lagnaSign + 1;

  function degToStr(lon: number) {
    const sign = Math.floor(lon / 30);
    const deg  = lon - sign * 30;
    const d    = Math.floor(deg);
    const m    = Math.floor((deg - d) * 60);
    return `${d}°${String(m).padStart(2,"0")}'`;
  }

  const rows = PLANETS.map(p => {
    const lon   = data.planets[p];
    const sign  = Math.floor(lon / 30);
    const house = ((sign - lagnaSign + 12) % 12) + 1;
    const nkIdx = Math.floor(lon / (360/27));
    const deg   = degToStr(lon);
    const dig   = dignity(p, sign);
    return { p, sign, house, deg, nkIdx, dig };
  });

  const lagnaRow = {
    sign: lagnaSign,
    deg: degToStr(data.lagna),
    nkIdx: Math.floor(data.lagna / (360/27)),
  };

  const digColor = (d: string) => d === "उच्च" ? "#16a34a" : d === "नीच" ? "#C2410C" : d === "स्वराशि" ? "#EA580C" : "#6b7280";

  return (
    <div className="bg-white rounded-2xl overflow-hidden border border-orange-100" style={{ boxShadow: "0 3px 20px rgba(180,60,0,0.08)" }}>
      {/* Lagna row */}
      <div className="px-4 py-2.5 flex items-center gap-2 border-b border-orange-50" style={{ background: "linear-gradient(90deg,#fff7ed,#fffbeb)" }}>
        <span className="text-base">⬆️</span>
        <div className="flex-1">
          <div className="text-xs font-bold" style={{ color: "#C2410C", fontFamily: "'Noto Serif Devanagari', serif" }}>
            लग्न — {RASHI_HI[lagnaRow.sign]} ({RASHI_EN[lagnaRow.sign]})
          </div>
          <div className="text-[10px]" style={{ color: "#9ca3af", fontFamily: "'Calibri','Carlito'" }}>
            {lagnaRow.deg} · {NAKSHATRA_HI[lagnaRow.nkIdx]} नक्षत्र
          </div>
        </div>
        <div className="text-right">
          <div className="text-[10px] font-bold px-1.5 py-0.5 rounded-full" style={{ background: "#fff7ed", color: "#EA580C", fontFamily: "'Calibri','Carlito'" }}>
            भाव १
          </div>
        </div>
      </div>

      {/* Planet rows */}
      {rows.map(r => (
        <div key={r.p} className="px-4 py-2.5 flex items-center gap-2 border-b border-orange-50 last:border-0">
          <span className="text-base flex-shrink-0 w-6 text-center">{P_ICON[r.p]}</span>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-1.5">
              <span className="text-xs font-bold" style={{ color: "#1d1d1d", fontFamily: "'Noto Serif Devanagari', serif" }}>
                {P_HI[r.p]}
              </span>
              <span className="text-[9px] px-1 py-0.5 rounded-full font-semibold" style={{ background: "#fff7ed", color: digColor(r.dig) }}>
                {r.dig}
              </span>
            </div>
            <div className="text-[10px]" style={{ color: "#9ca3af", fontFamily: "'Calibri','Carlito'" }}>
              {RASHI_HI[r.sign]} · {r.deg} · {NAKSHATRA_HI[r.nkIdx]}
            </div>
          </div>
          <div className="text-right flex-shrink-0">
            <div className="text-[10px] font-bold px-1.5 py-0.5 rounded-full" style={{ background: "#fff7ed", color: "#EA580C", fontFamily: "'Calibri','Carlito'" }}>
              भाव {r.house}
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

/* ══════════════════════════════════════════════════════════════════════════
   MAIN PAGE
══════════════════════════════════════════════════════════════════════════ */
interface FormData { name: string; date: string; time: string; cityIdx: number }
interface Result   { data: ChartData; form: FormData; city: typeof CITIES[0] }

export default function KundaliChart() {
  const [, navigate] = useLocation();
  const { tx } = useLang();
  const [form, setForm] = useState<FormData>({ name: "", date: "", time: "06:00", cityIdx: 0 });
  const [result, setResult] = useState<Result | null>(null);
  const [error, setError]   = useState("");

  // Auto-calculate demo chart when ?demo=1 is in URL
  useEffect(() => {
    if (new URLSearchParams(window.location.search).get("demo") === "1") {
      const jhansiIdx = CITIES.findIndex(c => c.name.includes("Jhansi"));
      const demoForm: FormData = { name: "संजीव पाठक", date: "1977-06-23", time: "06:30", cityIdx: jhansiIdx >= 0 ? jhansiIdx : 0 };
      const [yr, mo, dy] = demoForm.date.split("-").map(Number);
      const [hh, mm]     = demoForm.time.split(":").map(Number);
      const city         = CITIES[demoForm.cityIdx];
      const utHour       = hh + mm / 60 - 5.5;
      const jd           = getJD(yr, mo, dy, utHour);
      const { lagna, planets } = calcAllPlanets(jd, city.lat, city.lon);
      setForm(demoForm);
      setResult({ data: { lagna, planets }, form: demoForm, city });
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function calculate() {
    if (!form.name.trim()) { setError("कृपया नाम भरें"); return; }
    if (!form.date)         { setError("कृपया जन्म तिथि भरें"); return; }
    if (!form.time)         { setError("कृपया जन्म समय भरें"); return; }

    try {
      const [yr, mo, dy] = form.date.split("-").map(Number);
      const [hh, mm]     = form.time.split(":").map(Number);
      const city         = CITIES[form.cityIdx];
      const utHour       = hh + mm / 60 - 5.5; // IST → UT
      const jd           = getJD(yr, mo, dy, utHour);
      const { lagna, planets } = calcAllPlanets(jd, city.lat, city.lon);
      setResult({ data: { lagna, planets }, form, city });
      setError("");
    } catch {
      setError("गणना में त्रुटि। कृपया पुनः प्रयास करें।");
    }
  }

  const inputStyle: React.CSSProperties = {
    width: "100%", padding: "10px 12px", borderRadius: 12, border: "1.5px solid #fed7aa",
    fontSize: 14, fontFamily: "'Noto Sans Devanagari', sans-serif", color: "#1d1d1d",
    background: "#fff", outline: "none", boxSizing: "border-box"
  };

  function shareChart() {
    if (!result) return;
    const { form: f, city } = result;
    const lagnaSign = Math.floor(result.data.lagna / 30);
    const text = `🔯 ${f.name} की जन्म कुंडली\n📅 ${f.date} · ⏰ ${f.time}\n📍 ${city.name}\n\nलग्न: ${RASHI_HI[lagnaSign]} (${RASHI_EN[lagnaSign]})\n\nसंकटहरण पर बनाई`;
    if (navigator.share) navigator.share({ title: "जन्म कुंडली", text }).catch(() => {});
    else navigator.clipboard.writeText(text);
  }

  const lagnaSign = result ? Math.floor(result.data.lagna / 30) : 0;

  return (
    <div className="min-h-screen pb-20" style={{ background: "#fff7ed" }}>
      {/* Header */}
      <header className="sticky top-0 z-40 bg-white border-b border-orange-100" style={{ boxShadow: "0 2px 12px rgba(180,60,0,0.08)" }}>
        <div className="max-w-lg mx-auto flex items-center justify-between px-4 py-3">
          <div className="flex items-center gap-3">
            <button onClick={() => result ? setResult(null) : navigate("/")} className="w-8 h-8 flex items-center justify-center rounded-full border-none bg-transparent cursor-pointer" style={{ color: "#C2410C" }}>
              <ArrowLeft className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-2">
              <div className="w-9 h-9 rounded-xl flex items-center justify-center" style={{ background: "linear-gradient(135deg,#EA580C,#F97316)" }}>
                <span className="text-white font-bold text-sm" style={{ fontFamily: "'Noto Serif Devanagari'" }}>ज</span>
              </div>
              <div>
                <div className="font-bold text-sm" style={{ color: "#C2410C", fontFamily: "'Noto Serif Devanagari', serif" }}>
                  {tx("जन्म कुंडली", "Birth Chart")}
                </div>
                <div className="text-[9px] font-medium uppercase tracking-wide" style={{ color: "#EA580C", fontFamily: "'Calibri','Carlito'" }}>
                  NORTH INDIAN CHART
                </div>
              </div>
            </div>
          </div>
          {result && (
            <div className="flex items-center gap-2">
              <button onClick={() => setResult(null)} className="border-none bg-transparent cursor-pointer" style={{ color: "#EA580C" }}>
                <RotateCcw className="w-4 h-4" />
              </button>
              <button onClick={shareChart} className="border-none bg-transparent cursor-pointer" style={{ color: "#EA580C" }}>
                <Share2 className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>
      </header>

      <div className="max-w-lg mx-auto px-4">
        <AnimatePresence mode="wait">

          {/* ── INPUT FORM ── */}
          {!result && (
            <motion.div key="form" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }} transition={{ duration: 0.35 }}>
              {/* Hero */}
              <div className="relative overflow-hidden rounded-2xl mt-4 mb-5" style={{ background: "linear-gradient(135deg,#C2410C 0%,#EA580C 50%,#F97316 85%,#FB923C 100%)", padding: "24px 20px" }}>
                <div className="absolute right-4 top-3 text-[64px] pointer-events-none select-none" style={{ color: "rgba(255,255,255,0.09)", fontFamily: "'Noto Serif Devanagari', serif" }}>ॐ</div>
                <div className="relative z-10">
                  <div className="text-[10px] font-bold tracking-widest uppercase mb-1" style={{ color: "rgba(255,255,255,0.75)", fontFamily: "'Calibri','Carlito'" }}>
                    लाहिरी अयनांश · वैदिक ज्योतिष
                  </div>
                  <div className="font-bold text-xl text-white mb-1" style={{ fontFamily: "'Noto Serif Devanagari', serif" }}>
                    उत्तर भारतीय कुंडली
                  </div>
                  <div className="text-[11px]" style={{ color: "rgba(255,255,255,0.8)", fontFamily: "'Noto Sans Devanagari', sans-serif" }}>
                    9 ग्रह · 12 भाव · लग्न · नक्षत्र · दिग्बल
                  </div>
                </div>
              </div>

              {/* Form */}
              <div className="bg-white rounded-2xl p-4 mb-4 border border-orange-100" style={{ boxShadow: "0 3px 20px rgba(180,60,0,0.09)" }}>
                <div className="font-bold text-sm mb-4" style={{ color: "#C2410C", fontFamily: "'Noto Serif Devanagari', serif" }}>
                  📝 जन्म विवरण भरें
                </div>

                {/* Name */}
                <div className="mb-3">
                  <label className="block text-xs font-semibold mb-1" style={{ color: "#6b7280", fontFamily: "'Noto Sans Devanagari', sans-serif" }}>नाम</label>
                  <input style={inputStyle} placeholder="जैसे: राम शर्मा" value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} />
                </div>

                {/* Date + Time */}
                <div className="grid grid-cols-2 gap-3 mb-3">
                  <div>
                    <label className="block text-xs font-semibold mb-1" style={{ color: "#6b7280", fontFamily: "'Noto Sans Devanagari', sans-serif" }}>जन्म तिथि</label>
                    <input type="date" style={inputStyle} value={form.date} onChange={e => setForm(f => ({ ...f, date: e.target.value }))} max={new Date().toISOString().split("T")[0]} />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold mb-1" style={{ color: "#6b7280", fontFamily: "'Noto Sans Devanagari', sans-serif" }}>जन्म समय (IST)</label>
                    <input type="time" style={inputStyle} value={form.time} onChange={e => setForm(f => ({ ...f, time: e.target.value }))} />
                  </div>
                </div>

                {/* City */}
                <div className="mb-4">
                  <label className="block text-xs font-semibold mb-1" style={{ color: "#6b7280", fontFamily: "'Noto Sans Devanagari', sans-serif" }}>जन्म स्थान</label>
                  <select style={{ ...inputStyle, appearance: "none", WebkitAppearance: "none" }} value={form.cityIdx} onChange={e => setForm(f => ({ ...f, cityIdx: Number(e.target.value) }))}>
                    {CITIES.map((c, i) => <option key={i} value={i}>{c.name}</option>)}
                  </select>
                </div>

                {error && (
                  <div className="text-xs mb-3 px-3 py-2 rounded-xl" style={{ background: "#fff7ed", color: "#C2410C", fontFamily: "'Noto Sans Devanagari', sans-serif" }}>
                    ⚠️ {error}
                  </div>
                )}

                <button
                  onClick={calculate}
                  className="w-full py-3.5 rounded-xl font-bold text-base text-white border-none cursor-pointer"
                  style={{ background: "linear-gradient(135deg,#C2410C,#EA580C,#F97316)", fontFamily: "'Noto Serif Devanagari', serif", boxShadow: "0 5px 20px rgba(234,88,12,0.4)" }}
                >
                  🔯 कुंडली बनाएँ
                </button>
                <button
                  onClick={() => {
                    const jhansiIdx = CITIES.findIndex(c => c.name.includes("Jhansi"));
                    setForm({ name: "संजीव पाठक", date: "1977-06-23", time: "06:30", cityIdx: jhansiIdx >= 0 ? jhansiIdx : 0 });
                    setError("");
                  }}
                  className="w-full py-2 rounded-xl font-medium text-sm border-none cursor-pointer mt-2"
                  style={{ background: "#fff7ed", color: "#EA580C", fontFamily: "'Noto Sans Devanagari', sans-serif", border: "1px solid rgba(234,88,12,0.2)" }}
                >
                  उदाहरण देखें (संजीव पाठक)
                </button>
              </div>

              {/* Info cards */}
              <div className="grid grid-cols-3 gap-2 mb-5">
                {[
                  { icon: "🪐", label: "9 ग्रह", sub: "सटीक स्थिति" },
                  { icon: "🏠", label: "12 भाव", sub: "लाहिरी अयनांश" },
                  { icon: "⭐", label: "27 नक्षत्र", sub: "पद सहित" },
                ].map(c => (
                  <div key={c.label} className="bg-white rounded-xl p-2.5 text-center border border-orange-100">
                    <div className="text-xl mb-0.5">{c.icon}</div>
                    <div className="text-[10px] font-bold" style={{ color: "#C2410C", fontFamily: "'Noto Serif Devanagari', serif" }}>{c.label}</div>
                    <div className="text-[9px]" style={{ color: "#9ca3af", fontFamily: "'Calibri','Carlito'" }}>{c.sub}</div>
                  </div>
                ))}
              </div>
            </motion.div>
          )}

          {/* ── CHART RESULT ── */}
          {result && (
            <motion.div key="result" initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.4 }}>
              {/* Name & details header */}
              <div className="mt-4 mb-3 rounded-2xl px-4 py-3 relative overflow-hidden" style={{ background: "linear-gradient(135deg,#C2410C,#EA580C,#F97316)" }}>
                <div className="absolute right-3 top-2 text-[52px] pointer-events-none select-none" style={{ opacity: 0.09, fontFamily: "'Noto Serif Devanagari', serif", color: "#fff" }}>ॐ</div>
                <div className="relative z-10">
                  <div className="font-bold text-white text-base" style={{ fontFamily: "'Noto Serif Devanagari', serif" }}>{result.form.name}</div>
                  <div className="text-[10px] mt-0.5" style={{ color: "rgba(255,255,255,0.8)", fontFamily: "'Calibri','Carlito'" }}>
                    {result.form.date} · {result.form.time} IST · {result.city.name}
                  </div>
                  <div className="flex items-center gap-2 mt-2 flex-wrap">
                    <span className="text-[9px] font-bold px-2 py-0.5 rounded-full text-white" style={{ background: "rgba(255,255,255,0.2)" }}>
                      लग्न: {RASHI_HI[lagnaSign]} ({RASHI_EN[lagnaSign]})
                    </span>
                    <span className="text-[9px] font-bold px-2 py-0.5 rounded-full text-white" style={{ background: "rgba(255,255,255,0.2)" }}>
                      LAHIRI AYANAMSA
                    </span>
                    <span className="text-[9px] font-bold px-2 py-0.5 rounded-full text-white" style={{ background: "rgba(255,255,255,0.2)" }}>
                      NORTH INDIAN CHART
                    </span>
                  </div>
                </div>
              </div>

              {/* The Chart */}
              <div className="bg-white rounded-2xl p-3 mb-4 border border-orange-100" style={{ boxShadow: "0 4px 24px rgba(180,60,0,0.12)" }}>
                <div className="text-center text-[9px] font-bold uppercase tracking-widest mb-2" style={{ color: "#EA580C", fontFamily: "'Calibri','Carlito'" }}>
                  NORTH INDIAN · WHOLE SIGN HOUSES
                </div>
                <NorthIndianChart data={result.data} />
                <div className="flex justify-center gap-4 mt-2">
                  {[
                    { dot: "#EA580C", label: "LAHIRI AYANAMSA" },
                    { dot: "#16A34A", label: "WHOLE SIGN" },
                    { dot: "#C2410C", label: `${RASHI_EN[lagnaSign].toUpperCase()} LAGNA` },
                  ].map(l => (
                    <div key={l.label} className="flex items-center gap-1">
                      <div className="w-2 h-2 rounded-full" style={{ background: l.dot }} />
                      <span className="text-[8px] font-semibold" style={{ color: "#9ca3af", fontFamily: "'Calibri','Carlito'" }}>{l.label}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Planet table */}
              <div className="font-bold text-sm mb-2 px-1" style={{ color: "#C2410C", fontFamily: "'Noto Serif Devanagari', serif" }}>
                🪐 ग्रह स्थिति
              </div>
              <PlanetTable data={result.data} />

              {/* CTA */}
              <div className="mt-4 rounded-2xl p-4 border" style={{ background: "linear-gradient(135deg,#fff7ed,#fef3c7)", borderColor: "rgba(234,88,12,0.15)" }}>
                <div className="flex items-center gap-2.5 mb-2">
                  <span className="text-2xl">🔮</span>
                  <div className="font-bold text-sm" style={{ color: "#C2410C", fontFamily: "'Noto Serif Devanagari', serif" }}>विशेषज्ञ विश्लेषण लें</div>
                </div>
                <p className="text-xs mb-3" style={{ color: "#6b7280", fontFamily: "'Noto Sans Devanagari', sans-serif", lineHeight: 1.6 }}>
                  अपनी जन्म कुंडली का विस्तृत विश्लेषण — दशा, अंतरदशा, योग और उपाय।
                </p>
                <button onClick={() => navigate("/")} className="w-full py-2.5 rounded-xl font-bold text-sm text-white border-none cursor-pointer" style={{ background: "linear-gradient(135deg,#EA580C,#F97316)", fontFamily: "'Noto Serif Devanagari', serif" }}>
                  🧘 ज्योतिषाचार्य से बात करें →
                </button>
              </div>
              <div className="h-6" />
            </motion.div>
          )}

        </AnimatePresence>
      </div>
    </div>
  );
}
