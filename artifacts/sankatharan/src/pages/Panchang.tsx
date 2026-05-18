import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { ArrowLeft, Share2 } from "lucide-react";
import { useAuth } from "@/context/AuthContext";

// ── Data ───────────────────────────────────────────────────────────────────────
const TITHI = ["प्रतिपदा","द्वितीया","तृतीया","चतुर्थी","पंचमी","षष्ठी","सप्तमी","अष्टमी","नवमी","दशमी","एकादशी","द्वादशी","त्रयोदशी","चतुर्दशी","पूर्णिमा"];
const NAKSHATRA = ["अश्विनी","भरणी","कृत्तिका","रोहिणी","मृगशिरा","आर्द्रा","पुनर्वसु","पुष्य","आश्लेषा","मघा","पूर्वा फाल्गुनी","उत्तरा फाल्गुनी","हस्त","चित्रा","स्वाति","विशाखा","अनुराधा","ज्येष्ठा","मूल","पूर्वाषाढ़ा","उत्तराषाढ़ा","श्रवण","धनिष्ठा","शतभिषा","पूर्वाभाद्रपद","उत्तराभाद्रपद","रेवती"];
const YOGA = ["विष्कुम्भ","प्रीति","आयुष्मान","सौभाग्य","शोभन","अतिगण्ड","सुकर्मा","धृति","शूल","गण्ड","वृद्धि","ध्रुव","व्याघात","हर्षण","वज्र","सिद्धि","व्यतीपात","वरीयान","परिघ","शिव","सिद्ध","साध्य","शुभ","शुक्ल","ब्रह्म","इन्द्र","वैधृति"];
const KARAN = ["बव","बालव","कौलव","तैतिल","गर","वणिज","विष्टि","शकुनि","चतुष्पाद","नाग","किंस्तुघ्न"];
const RASHI_HI = ["मेष","वृषभ","मिथुन","कर्क","सिंह","कन्या","तुला","वृश्चिक","धनु","मकर","कुम्भ","मीन"];
const VARA = ["रविवार","सोमवार","मंगलवार","बुधवार","गुरुवार","शुक्रवार","शनिवार"];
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

// ── Astronomical ───────────────────────────────────────────────────────────────
function toJD(d: Date) {
  const y = d.getFullYear(), m = d.getMonth() + 1, day = d.getDate();
  const h = d.getHours() + d.getMinutes() / 60;
  const a = Math.floor((14 - m) / 12);
  const Y = y + 4800 - a, M = m + 12 * a - 3;
  return day + Math.floor((153 * M + 2) / 5) + 365 * Y + Math.floor(Y / 4) - Math.floor(Y / 100) + Math.floor(Y / 400) - 32045 + (h - 12) / 24;
}

function calcPanchang(date: Date) {
  const JD = toJD(date);
  const D = JD - 2451545.0;
  const T = D / 36525;
  const ayanamsha = 23.85 + T * 50.3 / 3600;
  const g = (357.529 + 0.98560028 * D) % 360;
  const q = (280.459 + 0.98564736 * D) % 360;
  const sunTrop = (q + 1.915 * Math.sin(g * Math.PI / 180) + 0.020 * Math.sin(2 * g * Math.PI / 180)) % 360;
  const sunV = ((sunTrop - ayanamsha) % 360 + 360) % 360;
  const mML = (218.316 + 13.176396 * D) % 360;
  const mMA = (134.963 + 13.064993 * D) % 360;
  const mEv = 1.274 * Math.sin((2 * (mML - sunTrop) - mMA) * Math.PI / 180);
  const moonTrop = (mML + 6.289 * Math.sin(mMA * Math.PI / 180) + mEv) % 360;
  const moonV = ((moonTrop - ayanamsha) % 360 + 360) % 360;
  const elongation = ((moonV - sunV) + 360) % 360;
  const tithiIdx = Math.floor(elongation / 12);
  const tithiPct = ((elongation % 12) / 12 * 100).toFixed(0);
  const nkIdx = Math.floor(moonV / (360 / 27));
  const nkPct = ((moonV % (360 / 27)) / (360 / 27) * 100).toFixed(0);
  const yogaIdx = Math.floor(((sunV + moonV) % 360) / (360 / 27));
  const karanIdx = Math.floor(elongation / 6) % 11;
  const vara = date.getDay();
  const phase = elongation / 360;
  let moonIcon = "🌕";
  if (phase < 0.0625 || phase > 0.9375) moonIcon = "🌑";
  else if (phase < 0.1875) moonIcon = "🌒";
  else if (phase < 0.3125) moonIcon = "🌓";
  else if (phase < 0.4375) moonIcon = "🌔";
  else if (phase < 0.5625) moonIcon = "🌕";
  else if (phase < 0.6875) moonIcon = "🌖";
  else if (phase < 0.8125) moonIcon = "🌗";
  else moonIcon = "🌘";
  return { tithiIdx, tithiPct, nkIdx, nkPct, yogaIdx, karanIdx, vara, sunV, moonV, sunRashi: Math.floor(sunV / 30), moonRashi: Math.floor(moonV / 30), moonIcon, elongation };
}

function getSunriseSunset(date: Date, lat = 28.6, lon = 77.2) {
  const doy = Math.floor((date.getTime() - new Date(date.getFullYear(), 0, 1).getTime()) / 86400000);
  const dec = 23.45 * Math.sin((360 / 365 * (doy - 81)) * Math.PI / 180);
  const ha = Math.acos(-Math.tan(lat * Math.PI / 180) * Math.tan(dec * Math.PI / 180)) * 180 / Math.PI;
  const noon = 12 - (lon - 75) / 15;
  return { rise: noon - ha / 15, set: noon + ha / 15 };
}

function getRahukaal(vara: number, rise: number, set: number) {
  const slot = (set - rise) / 8;
  const offsets = [8, 2, 7, 5, 6, 4, 3];
  const start = rise + (offsets[vara] - 1) * slot;
  return { start, end: start + slot };
}

function fmtTime(h: number) {
  const hh = Math.floor(h), mm = Math.round((h - hh) * 60);
  return `${String(hh).padStart(2, "0")}:${String(mm).padStart(2, "0")}`;
}

function getChoghadiya(vara: number, rise: number, set: number, isDay: boolean) {
  const daySeq: Record<number, number[]> = {
    0: [4,2,6,1,0,5,3,4], 1: [2,6,1,0,5,3,4,2], 2: [6,1,0,5,3,4,2,6],
    3: [1,0,5,3,4,2,6,1], 4: [0,5,3,4,2,6,1,0], 5: [5,3,4,2,6,1,0,5], 6: [3,4,2,6,1,0,5,3],
  };
  const nightSeq: Record<number, number[]> = {
    0: [5,3,4,2,6,1,0,5], 1: [3,4,2,6,1,0,5,3], 2: [4,2,6,1,0,5,3,4],
    3: [2,6,1,0,5,3,4,2], 4: [6,1,0,5,3,4,2,6], 5: [1,0,5,3,4,2,6,1], 6: [0,5,3,4,2,6,1,0],
  };
  const NAMES = ["उद्वेग","चर","लाभ","अमृत","काल","शुभ","रोग","उद्वेग"];
  const TYPES = ["अशुभ","सामान्य","शुभ","अत्युत्तम","अशुभ","शुभ","अशुभ","अशुभ"];
  const COLORS = ["#ef4444","#f97316","#16a34a","#7c3aed","#dc2626","#2563eb","#ef4444","#ef4444"];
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
  const months = ["जनवरी","फरवरी","मार्च","अप्रैल","मई","जून","जुलाई","अगस्त","सितंबर","अक्टूबर","नवंबर","दिसंबर"];
  const hindiNums = ["०","१","२","३","४","५","६","७","८","९"];
  const toHindi = (n: number) => String(n).split("").map(d => hindiNums[+d]).join("");
  return `${toHindi(date.getDate())} ${months[date.getMonth()]} ${toHindi(date.getFullYear())}`;
}

// ── Component ──────────────────────────────────────────────────────────────────
export default function Panchang() {
  const [, navigate] = useLocation();
  const { user } = useAuth();
  const [now, setNow] = useState(new Date());
  const [chogDay, setChogDay] = useState(true);

  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(t);
  }, []);

  const p = calcPanchang(now);
  const { rise, set } = getSunriseSunset(now);
  const rahukaal = getRahukaal(p.vara, rise, set);
  const slot = (set - rise) / 8;
  const gulikOffset = [7, 6, 5, 4, 3, 2, 1];
  const gulikStart = rise + (gulikOffset[p.vara] - 1) * slot;
  const nowH = now.getHours() + now.getMinutes() / 60;
  const mantra = MANTRAS[p.vara % MANTRAS.length];
  const chog = getChoghadiya(p.vara, rise, set, chogDay);

  const muhurtas = [
    { name: "ब्रह्म मुहूर्त", icon: "🌅", start: rise - (2 * slot) / 3, end: rise - slot / 3, type: "shubh" as const, desc: "ध्यान, पूजा, अध्ययन" },
    { name: "अभिजित मुहूर्त", icon: "☀️", start: rise + 5.5 * slot, end: rise + 6.5 * slot, type: "shubh" as const, desc: "नया कार्य, यात्रा" },
    { name: "गोधूलि मुहूर्त", icon: "🌇", start: set - slot / 4, end: set + slot / 4, type: "shubh" as const, desc: "पूजा, संगीत" },
    { name: "राहुकाल", icon: "⛔", start: rahukaal.start, end: rahukaal.end, type: "rahukaal" as const, desc: "नया कार्य न करें" },
    { name: "गुलिक काल", icon: "⚠️", start: gulikStart, end: gulikStart + slot, type: "ashubh" as const, desc: "विवाद, यात्रा न करें" },
  ];

  const pancha = [
    { icon: "🌙", label: "तिथि", value: TITHI[p.tithiIdx % 15], sub: `${p.tithiPct}% समाप्त` },
    { icon: "⭐", label: "नक्षत्र", value: NAKSHATRA[p.nkIdx], sub: `${p.nkPct}% समाप्त` },
    { icon: "🔯", label: "योग", value: YOGA[p.yogaIdx], sub: "आज का योग" },
    { icon: "⚡", label: "करण", value: KARAN[p.karanIdx], sub: "अर्ध तिथि" },
    { icon: "🌞", label: "वार", value: VARA[p.vara], sub: `स्वामी: ${VARA_LORD[p.vara]}` },
  ];

  const hh = String(now.getHours()).padStart(2, "0");
  const mm = String(now.getMinutes()).padStart(2, "0");
  const ss = String(now.getSeconds()).padStart(2, "0");

  function colorFor(type: "shubh" | "rahukaal" | "ashubh") {
    return type === "shubh" ? "#16a34a" : type === "rahukaal" ? "#b91c1c" : "#f97316";
  }
  function bgFor(type: "shubh" | "rahukaal" | "ashubh") {
    return type === "shubh" ? "#dcfce7" : type === "rahukaal" ? "#fee2e2" : "#ffedd5";
  }

  return (
    <div className="min-h-screen pb-24" style={{ background: "#fff7ed" }}>
      {/* Header */}
      <header className="sticky top-0 z-40 bg-white border-b border-orange-100" style={{ boxShadow: "0 2px 12px rgba(180,60,0,0.08)" }}>
        <div className="max-w-lg mx-auto flex items-center justify-between px-4 py-3">
          <div className="flex items-center gap-3">
            <button onClick={() => navigate("/")} className="w-8 h-8 flex items-center justify-center rounded-full border-none bg-transparent cursor-pointer" style={{ color: "#7f1d1d" }}>
              <ArrowLeft className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-2">
              <div className="w-9 h-9 rounded-xl flex items-center justify-center" style={{ background: "linear-gradient(135deg,#7f1d1d,#ea580c)" }}>
                <span className="hindi-title text-white text-sm">ॐ</span>
              </div>
              <div>
                <div className="hindi-title font-bold text-sm" style={{ color: "#7f1d1d" }}>आज का पंचांग</div>
                <div className="text-[9px] font-medium uppercase tracking-wide" style={{ color: "#ea580c" }}>Daily Vedic Almanac</div>
              </div>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full border" style={{ background: "#f0fdf4", borderColor: "#86efac" }}>
              <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
              <span className="text-[10px] font-semibold text-green-600">Live</span>
            </div>
            <button className="border-none bg-transparent cursor-pointer" style={{ color: "#7f1d1d" }} onClick={() => {
              if (navigator.share) navigator.share({ title: "आज का पंचांग — संकटहरण", url: window.location.href }).catch(() => {});
              else navigator.clipboard.writeText(window.location.href);
            }}>
              <Share2 className="w-5 h-5" />
            </button>
          </div>
        </div>
      </header>

      {/* Hero */}
      <div className="relative overflow-hidden" style={{ background: "linear-gradient(135deg,#7f1d1d 0%,#b91c1c 40%,#dc2626 65%,#ea580c 85%,#f97316 100%)", padding: "20px 20px 24px" }}>
        <div className="absolute right-5 top-3 text-[52px] pointer-events-none select-none" style={{ color: "rgba(255,255,255,0.12)", fontFamily: "'Noto Serif Devanagari', serif" }}>ॐ</div>
        <div className="relative z-10">
          <span className="text-[9px] font-bold px-2 py-0.5 rounded-full inline-block mb-2.5" style={{ background: "linear-gradient(90deg,#92400e,#d97706)", color: "#fff" }}>
            विक्रम संवत् {now.getFullYear() + 57}
          </span>
          <div className="flex items-start justify-between gap-3">
            <div>
              <div className="hindi-title text-white font-black leading-tight" style={{ fontSize: "24px" }}>{getHindiDate(now)}</div>
              <div className="text-xs mt-1" style={{ color: "rgba(255,255,255,0.75)" }}>
                {now.toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long", year: "numeric" })}
              </div>
            </div>
            <div className="text-right flex-shrink-0">
              <div className="font-bold text-white" style={{ fontSize: "22px", fontFamily: "'Poppins',sans-serif", letterSpacing: "1px" }}>{hh}:{mm}:{ss}</div>
              <div className="text-[10px] mt-0.5" style={{ color: "rgba(255,255,255,0.7)" }}>{VARA[now.getDay()]}</div>
            </div>
          </div>
          <div className="flex gap-2 mt-3 flex-wrap">
            {[VARA[p.vara], TITHI[p.tithiIdx % 15], `${NAKSHATRA[p.nkIdx]} नक्षत्र`].map(t => (
              <span key={t} className="hindi-body text-white rounded-full px-2.5 py-1 text-[10px]" style={{ background: "rgba(255,255,255,0.18)" }}>{t}</span>
            ))}
          </div>
        </div>
      </div>

      <div className="max-w-lg mx-auto px-4 pt-4 space-y-3.5">

        {/* Five elements */}
        <div className="bg-white rounded-2xl p-4 border border-orange-100" style={{ boxShadow: "0 3px 20px rgba(180,60,0,0.09)" }}>
          <div className="flex items-center justify-between mb-3">
            <h3 className="hindi-title font-bold text-sm" style={{ color: "#7f1d1d" }}>📋 पंचांग — पाँच अंग</h3>
            <span className="text-[9px] font-bold px-2 py-0.5 rounded-full" style={{ background: "linear-gradient(90deg,#7f1d1d,#ea580c)", color: "#fff" }}>Vedic</span>
          </div>
          <div className="divide-y divide-orange-50">
            {pancha.map(e => (
              <div key={e.label} className="flex items-center py-2.5">
                <span className="text-xl w-8 flex-shrink-0">{e.icon}</span>
                <div className="flex-1 mx-2.5">
                  <div className="text-[10px] hindi-body" style={{ color: "#9ca3af" }}>{e.label}</div>
                  <div className="hindi-title font-bold text-sm mt-0.5" style={{ color: "#3b1a08" }}>{e.value}</div>
                  <div className="text-[10px] hindi-body mt-0.5" style={{ color: "#9ca3af" }}>{e.sub}</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Sun / Moon */}
        <div className="grid grid-cols-2 gap-3">
          {[
            { icon: "☀️", title: "सूर्य", rise: fmtTime(rise), set: fmtTime(set), rashi: RASHI_HI[p.sunRashi] },
            { icon: p.moonIcon, title: "चंद्र", rise: fmtTime((rise + p.elongation / 360 * 24.8) % 24), set: fmtTime((set + p.elongation / 360 * 24.8) % 24), rashi: RASHI_HI[p.moonRashi] },
          ].map(s => (
            <div key={s.title} className="bg-white rounded-2xl p-3.5 text-center border border-orange-100" style={{ boxShadow: "0 3px 20px rgba(180,60,0,0.09)" }}>
              <div className="text-3xl mb-1.5">{s.icon}</div>
              <div className="hindi-title font-bold text-xs mb-2.5" style={{ color: "#7f1d1d" }}>{s.title}</div>
              {[["उदय", s.rise], ["अस्त", s.set], ["राशि", s.rashi]].map(([l, v]) => (
                <div key={l as string} className="flex justify-between text-[11px] mb-1">
                  <span className="hindi-body" style={{ color: "#9ca3af" }}>{l}</span>
                  <span className="font-semibold hindi-title" style={{ color: l === "राशि" ? "#b91c1c" : "#3b1a08" }}>{v}</span>
                </div>
              ))}
            </div>
          ))}
        </div>

        {/* Muhurtas */}
        <div className="bg-white rounded-2xl p-4 border border-orange-100" style={{ boxShadow: "0 3px 20px rgba(180,60,0,0.09)" }}>
          <h3 className="hindi-title font-bold text-sm mb-3" style={{ color: "#7f1d1d" }}>⏰ शुभ मुहूर्त व राहुकाल</h3>
          <div className="space-y-2.5">
            {muhurtas.map(m => {
              const active = nowH >= m.start && nowH < m.end;
              const pct = Math.max(0, Math.min(100, ((nowH - m.start) / (m.end - m.start)) * 100));
              const col = colorFor(m.type);
              const bg = bgFor(m.type);
              return (
                <div key={m.name} className="rounded-xl p-2.5" style={{ background: active ? bg : "#fff7ed", border: `1.5px solid ${active ? col : "rgba(185,28,28,0.08)"}` }}>
                  <div className="flex items-center justify-between mb-1">
                    <div className="flex items-center gap-2">
                      <span className="text-sm">{m.icon}</span>
                      <span className="hindi-title font-bold text-xs" style={{ color: col }}>{m.name}</span>
                      {active && <span className="text-[9px] font-bold px-1.5 py-0.5 rounded-full text-white" style={{ background: col }}>अभी</span>}
                    </div>
                    <span className="text-[11px] font-semibold" style={{ color: "#6b7280" }}>{fmtTime(m.start)} – {fmtTime(m.end)}</span>
                  </div>
                  <div className="hindi-body text-[11px] mb-1.5" style={{ color: "#6b7280" }}>{m.desc}</div>
                  {active && (
                    <div className="h-1.5 rounded-full bg-gray-100 overflow-hidden">
                      <div className="h-full rounded-full transition-all duration-700" style={{ width: `${pct}%`, background: col }} />
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Choghadiya */}
        <div className="bg-white rounded-2xl p-4 border border-orange-100" style={{ boxShadow: "0 3px 20px rgba(180,60,0,0.09)" }}>
          <div className="flex items-center justify-between mb-3">
            <h3 className="hindi-title font-bold text-sm" style={{ color: "#7f1d1d" }}>🕐 आज का चौघड़िया</h3>
            <div className="flex gap-1.5">
              {[["दिन", true], ["रात", false]].map(([label, isDay]) => (
                <button key={label as string} onClick={() => setChogDay(isDay as boolean)} className="text-[10px] px-2.5 py-1 rounded-full border font-semibold hindi-body transition-colors cursor-pointer" style={{ background: chogDay === isDay ? "#b91c1c" : "#fff", color: chogDay === isDay ? "#fff" : "#7f1d1d", borderColor: chogDay === isDay ? "#b91c1c" : "rgba(185,28,28,0.3)" }}>
                  {label as string}
                </button>
              ))}
            </div>
          </div>
          <div className="grid grid-cols-4 gap-2">
            {chog.map((c, i) => {
              const active = nowH >= c.start && nowH < c.end;
              return (
                <div key={i} className="rounded-xl p-2 text-center border" style={{ background: active ? `${c.color}22` : "#fff7ed", borderColor: active ? c.color : "rgba(185,28,28,0.08)" }}>
                  <div className="hindi-title font-bold text-[11px]" style={{ color: c.color }}>{c.name}</div>
                  <div className="hindi-body text-[9px] mt-0.5" style={{ color: "#9ca3af" }}>{c.type}</div>
                  <div className="text-[9px] mt-0.5" style={{ color: "#6b7280", fontFamily: "Poppins" }}>{fmtTime(c.start)}</div>
                  {active && <div className="text-[8px] font-bold mt-0.5" style={{ color: c.color }}>▶ अभी</div>}
                </div>
              );
            })}
          </div>
        </div>

        {/* Vrat */}
        <div className="bg-white rounded-2xl p-4 border border-orange-100" style={{ boxShadow: "0 3px 20px rgba(180,60,0,0.09)" }}>
          <h3 className="hindi-title font-bold text-sm mb-3" style={{ color: "#7f1d1d" }}>🪔 व्रत एवं त्योहार</h3>
          {(VRAT_DB[p.vara] || []).map((v, i) => (
            <div key={i} className="flex items-center gap-2.5 rounded-xl p-2.5 border" style={{ background: "#fff7ed", borderColor: "rgba(185,28,28,0.1)" }}>
              <span className="text-xl">🪔</span>
              <span className="hindi-body text-xs" style={{ color: "#3b1a08", lineHeight: 1.5 }}>{v}</span>
            </div>
          ))}
        </div>

        {/* Mantra */}
        <div className="rounded-2xl p-4 relative overflow-hidden" style={{ background: "linear-gradient(135deg,#7f1d1d,#b91c1c,#ea580c)" }}>
          <div className="absolute right-3 top-1/2 -translate-y-1/2 text-[52px] pointer-events-none select-none" style={{ opacity: 0.12, fontFamily: "'Noto Serif Devanagari',serif" }}>ॐ</div>
          <div className="relative z-10">
            <div className="text-[11px] font-semibold mb-1.5 tracking-wide uppercase" style={{ color: "rgba(255,255,255,0.7)", fontFamily: "Poppins" }}>✨ आज का मंत्र</div>
            <div className="hindi-title font-bold text-lg leading-snug mb-1.5" style={{ color: "#fbbf24" }}>{mantra.text}</div>
            <div className="hindi-body text-xs" style={{ color: "rgba(255,255,255,0.75)" }}>{mantra.meaning}</div>
          </div>
        </div>

        {/* CTA */}
        <div className="rounded-2xl p-4 border" style={{ background: "linear-gradient(135deg,#fff7ed,#fef3c7)", borderColor: "rgba(185,28,28,0.15)" }}>
          <div className="flex items-center gap-2.5 mb-2">
            <span className="text-2xl">🧘</span>
            <div className="hindi-title font-bold text-sm" style={{ color: "#7f1d1d" }}>आज के मुहूर्त में ज्योतिष परामर्श</div>
          </div>
          <p className="hindi-body text-xs mb-3" style={{ color: "#6b7280", lineHeight: 1.6 }}>शुभ समय में विशेषज्ञ ज्योतिषाचार्य से मार्गदर्शन लें</p>
          <button onClick={() => navigate("/")} className="w-full py-2.5 rounded-xl font-bold text-sm text-white border-none cursor-pointer hindi-title" style={{ background: "linear-gradient(135deg,#7f1d1d,#b91c1c)" }}>
            🧘 अभी बात करें →
          </button>
        </div>
      </div>

      {/* WhatsApp FAB */}
      <a
        href="https://wa.me/919999999999?text=नमस्ते!%20आज%20के%20पंचांग%20के%20बारे%20में%20ज्योतिष%20परामर्श%20चाहिए।"
        target="_blank"
        rel="noopener noreferrer"
        className="fixed z-50 flex items-center gap-2"
        style={{ bottom: "82px", right: "16px" }}
        aria-label="WhatsApp पर संपर्क करें"
      >
        <span className="hindi-body text-xs font-bold px-3 py-1.5 rounded-full text-white" style={{ background: "rgba(37,211,102,0.92)", boxShadow: "0 2px 12px rgba(37,211,102,0.4)" }}>
          WhatsApp करें
        </span>
        <div className="w-14 h-14 rounded-full flex items-center justify-center flex-shrink-0" style={{ background: "#25D366", boxShadow: "0 4px 20px rgba(37,211,102,0.5)" }}>
          <svg viewBox="0 0 24 24" width="28" height="28" fill="white">
            <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
          </svg>
        </div>
      </a>

      {/* Bottom nav */}
      <nav className="fixed bottom-0 left-0 right-0 max-w-lg mx-auto bg-white border-t border-orange-100 z-40 py-2 px-2" style={{ boxShadow: "0 -4px 20px rgba(180,60,0,0.1)" }}>
        <div className="flex items-center justify-around">
          {[
            { id: "home", label: "होम", icon: "🏠", action: () => navigate("/") },
            { id: "chat", label: "चैट", icon: "💬", action: () => navigate("/") },
            { id: "kundli", label: "कुंडली", icon: "⭐", action: () => navigate("/horoscope") },
            { id: "panchang", label: "पंचांग", icon: "📅", action: () => {} },
            { id: "upay", label: "उपाय", icon: "🌿", action: () => navigate("/") },
            { id: "profile", label: "प्रोफाइल", icon: "👤", action: () => navigate(user ? "/profile" : "/login") },
          ].map(({ id, label, icon, action }) => {
            const active = id === "panchang";
            return (
              <button key={id} onClick={action} className="flex flex-col items-center gap-0.5 px-2 py-1.5 rounded-xl transition-colors border-none cursor-pointer" style={{ background: active ? "rgba(185,28,28,0.07)" : "transparent" }}>
                <span className="text-lg">{icon}</span>
                <span className="hindi-body text-[10px]" style={{ color: active ? "#b91c1c" : "#9ca3af", fontWeight: active ? 600 : 400 }}>{label}</span>
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
