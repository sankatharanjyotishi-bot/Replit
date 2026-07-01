import { useState } from "react";
import { useLocation } from "wouter";
import { ArrowLeft, Heart, Sparkles, RefreshCw, ChevronDown, ChevronUp } from "lucide-react";
import { useMeta } from "@/hooks/useMeta";
import { useSchema } from "@/hooks/useSchema";
import { useLang } from "@/hooks/useLang";
import LocationAutocomplete from "../components/LocationAutocomplete";

// ─── Astronomical Engine ──────────────────────────────────────────────────────

function toRad(d: number) { return d * Math.PI / 180; }
function norm360(d: number) { return ((d % 360) + 360) % 360; }

function julianDay(year: number, month: number, day: number, hourUT: number): number {
  let y = year, m = month;
  if (m <= 2) { y--; m += 12; }
  const A = Math.floor(y / 100);
  const B = 2 - A + Math.floor(A / 4);
  return Math.floor(365.25 * (y + 4716)) + Math.floor(30.6001 * (m + 1)) + day + hourUT / 24 + B - 1524.5;
}

function moonTropicalLon(jd: number): number {
  const T = (jd - 2451545.0) / 36525;
  const Lp = norm360(218.3164477 + 481267.88123421 * T);
  const D  = norm360(297.8501921 + 445267.1114034  * T);
  const M  = norm360(357.5291092 + 35999.0502909   * T);
  const Mp = norm360(134.9633964 + 477198.8675055  * T);
  const F  = norm360( 93.2720950 + 483202.0175233  * T);
  const [Dr, Mr, Mpr, Fr] = [D, M, Mp, F].map(toRad);
  const sumL = (
      6288774 * Math.sin(Mpr)
    + 1274027 * Math.sin(2*Dr - Mpr)
    -  658314 * Math.sin(2*Dr)
    -  213618 * Math.sin(2*Mpr)
    -  185116 * Math.sin(Mr)
    +  114592 * Math.sin(2*Fr)
    -   58793 * Math.sin(2*Dr - 2*Mpr)
    -   57066 * Math.sin(2*Dr - Mr - Mpr)
    +   53322 * Math.sin(2*Dr + Mpr)
    +   45758 * Math.sin(2*Dr - Mr)
    -   40923 * Math.sin(Mr - Mpr)
    -   34720 * Math.sin(Dr)
    -   30383 * Math.sin(Mr + Mpr)
    +   15327 * Math.sin(2*Dr - 2*Fr)
    -   12528 * Math.sin(Mpr + 2*Fr)
    +   10980 * Math.sin(Mpr - 2*Fr)
    +   10675 * Math.sin(4*Dr - Mpr)
    +   10034 * Math.sin(3*Mpr)
    +    8548 * Math.sin(4*Dr - 2*Mpr)
    -    7888 * Math.sin(2*Dr + Mr - Mpr)
  ) / 1e6;
  return norm360(Lp + sumL);
}

function lahiriAyanamsha(jd: number): number {
  return 23.8531 + (jd - 2451545.0) / 365.25 * 0.013963;
}

function moonSiderealLon(jd: number): number {
  return norm360(moonTropicalLon(jd) - lahiriAyanamsha(jd));
}

interface NakInfo { nakIdx: number; charan: number; rashiIdx: number; lon: number; }

function nakshatraFromLon(lon: number): NakInfo {
  const NAK_SPAN = 360 / 27;
  const nakIdx   = Math.floor(lon / NAK_SPAN) % 27;
  const posInNak = lon - Math.floor(lon / NAK_SPAN) * NAK_SPAN;
  const charan   = Math.min(4, Math.floor(posInNak / (NAK_SPAN / 4)) + 1);
  const rashiIdx = Math.floor(lon / 30) % 12;
  return { nakIdx, charan, rashiIdx, lon };
}

function formToJD(dateStr: string, timeStr: string, tzOff = 5.5): number {
  if (!dateStr) return julianDay(2000, 1, 1, 12 - tzOff);
  const [y, mo, d] = dateStr.split("-").map(Number);
  const [h, mi]    = timeStr ? timeStr.split(":").map(Number) : [12, 0];
  return julianDay(y, mo, d, h + mi / 60 - tzOff);
}

// ─── Vedic Tables ─────────────────────────────────────────────────────────────

const NAK_NAMES = [
  "अश्विनी","भरणी","कृत्तिका","रोहिणी","मृगशीर्ष","आर्द्रा",
  "पुनर्वसु","पुष्य","आश्लेषा","मघा","पूर्वाफाल्गुनी","उत्तराफाल्गुनी",
  "हस्त","चित्रा","स्वाती","विशाखा","अनुराधा","ज्येष्ठा",
  "मूल","पूर्वाषाढ़ा","उत्तराषाढ़ा","श्रवण","धनिष्ठा","शतभिषा",
  "पूर्वाभाद्रपद","उत्तराभाद्रपद","रेवती",
];
const RASHI_NAMES = ["मेष","वृषभ","मिथुन","कर्क","सिंह","कन्या","तुला","वृश्चिक","धनु","मकर","कुंभ","मीन"];
const RASHI_SYM   = ["♈","♉","♊","♋","♌","♍","♎","♏","♐","♑","♒","♓"];
const RASHI_LORD  = ["मंगल","शुक्र","बुध","चंद्र","सूर्य","बुध","शुक्र","मंगल","गुरु","शनि","शनि","गुरु"];
const CHARAN_LABEL = ["","प्रथम","द्वितीय","तृतीय","चतुर्थ"];

const GANA: ("दैव"|"मानव"|"राक्षस")[] = [
  "दैव","मानव","राक्षस","मानव","दैव","मानव","दैव","दैव","राक्षस",
  "राक्षस","मानव","मानव","दैव","राक्षस","दैव","राक्षस","दैव","राक्षस",
  "राक्षस","मानव","मानव","दैव","राक्षस","राक्षस","मानव","मानव","दैव",
];

const NADI_NAME = NAK_NAMES.map((_,i) => (["आदि","मध्य","अंत्य"] as const)[i%3]);

const YONI_ANIMAL = [
  "अश्व","गज","मेष","सर्प","सर्प","श्वान","मार्जार","मेष","मार्जार",
  "मूषक","मूषक","गाय","महिष","व्याघ्र","महिष","व्याघ्र","मृग","मृग",
  "श्वान","वानर","नकुल","वानर","सिंह","अश्व","सिंह","गाय","गज",
];
const YONI_MALE = [
  true,true,false,true,false,false,false,true,true,
  true,false,true,true,false,false,true,true,false,
  true,true,true,false,false,false,true,false,false,
];
const YONI_ENEMY: [string,string][] = [
  ["गाय","व्याघ्र"],["श्वान","मृग"],["सिंह","गज"],
  ["सर्प","नकुल"],["अश्व","महिष"],["मूषक","मार्जार"],
];

const VARNA_MAP = ["क्षत्रिय","वैश्य","शूद्र","ब्राह्मण","क्षत्रिय","वैश्य","शूद्र","ब्राह्मण","क्षत्रिय","वैश्य","शूद्र","ब्राह्मण"];
const VARNA_RANK: Record<string,number> = {ब्राह्मण:4,क्षत्रिय:3,वैश्य:2,शूद्र:1};

// ─── Ashta-Koota Scoring ──────────────────────────────────────────────────────

interface KootaRow { name: string; nameEn: string; max: number; score: number; desc: string; dosha: boolean; }

function calcVarna(bR: number, gR: number): KootaRow {
  const bv = VARNA_MAP[bR], gv = VARNA_MAP[gR];
  const score = VARNA_RANK[bv] >= VARNA_RANK[gv] ? 1 : 0;
  return { name:"वर्ण", nameEn:"Varna", max:1, score, desc:`${bv} / ${gv}`, dosha:score===0 };
}

function calcVashya(bR: number, gR: number): KootaRow {
  const G: Record<number,string> = {
    0:"वनचर",1:"चतुष्पद",2:"मानव",3:"जलचर",4:"वनचर",
    5:"मानव",6:"मानव",7:"कीट",8:"वनचर",9:"जलचर",10:"मानव",11:"जलचर",
  };
  const CTRL: Record<string,string[]> = {
    वनचर:["मानव","जलचर"],चतुष्पद:["जलचर"],जलचर:["जलचर"],
    मानव:["जलचर","चतुष्पद"],कीट:["जलचर"],
  };
  const bg = G[bR], gg = G[gR];
  if (bg === gg) return { name:"वश्य", nameEn:"Vashya", max:2, score:2, desc:"समान वश्य", dosha:false };
  if (CTRL[bg]?.includes(gg)) return { name:"वश्य", nameEn:"Vashya", max:2, score:2, desc:"वर वश्य", dosha:false };
  if (CTRL[gg]?.includes(bg)) return { name:"वश्य", nameEn:"Vashya", max:2, score:1, desc:"वधू वश्य", dosha:false };
  return { name:"वश्य", nameEn:"Vashya", max:2, score:0, desc:"अवश्य", dosha:false };
}

function calcTara(bN: number, gN: number): KootaRow {
  const cBG = ((gN - bN + 27) % 27) + 1;
  const cGB = ((bN - gN + 27) % 27) + 1;
  const tBG = ((cBG - 1) % 9) + 1;
  const tGB = ((cGB - 1) % 9) + 1;
  const good = new Set([2,4,6,8,9]);
  const fBG = good.has(tBG), fGB = good.has(tGB);
  const score = fBG && fGB ? 3 : fBG || fGB ? 1.5 : 0;
  return { name:"तारा", nameEn:"Tara", max:3, score, desc:`तारा ${tBG}/${tGB}${score===3?" उत्तम":score===0?" दोष":""}`, dosha:score===0 };
}

function calcYoni(bN: number, gN: number): KootaRow {
  const ya = YONI_ANIMAL[bN], ga = YONI_ANIMAL[gN];
  const bm = YONI_MALE[bN], gm = YONI_MALE[gN];
  if (ya === ga) {
    const score = bm !== gm ? 4 : 3;
    return { name:"योनि", nameEn:"Yoni", max:4, score, desc:`${ya}-${ga} (${bm!==gm?"विपरीत":"समलिंग"})`, dosha:false };
  }
  const isEnemy = YONI_ENEMY.some(([a,b]) => (ya===a&&ga===b)||(ya===b&&ga===a));
  return { name:"योनि", nameEn:"Yoni", max:4, score:isEnemy?0:2, desc:`${ya}/${ga}${isEnemy?" शत्रु":""}`, dosha:isEnemy };
}

function calcGrahaMaitri(bR: number, gR: number): KootaRow {
  const bl = RASHI_LORD[bR], gl = RASHI_LORD[gR];
  if (bl === gl) return { name:"ग्रह-मैत्री", nameEn:"Graha Maitri", max:5, score:5, desc:`${bl} — समान`, dosha:false };
  const F: Record<string,string[]> = {
    सूर्य:["चंद्र","मंगल","गुरु"],चंद्र:["सूर्य","बुध"],मंगल:["सूर्य","चंद्र","गुरु"],
    बुध:["सूर्य","शुक्र"],गुरु:["सूर्य","चंद्र","मंगल"],शुक्र:["बुध","शनि"],शनि:["बुध","शुक्र"],
  };
  const N: Record<string,string[]> = {
    सूर्य:["बुध"],चंद्र:["मंगल","गुरु","शुक्र","शनि"],मंगल:["शुक्र","शनि"],
    बुध:["मंगल","गुरु","शनि"],गुरु:["शनि"],शुक्र:["मंगल","गुरु"],शनि:["गुरु"],
  };
  const rel = (a: string, b: string) => F[a]?.includes(b) ? "F" : N[a]?.includes(b) ? "N" : "E";
  const rBG = rel(bl,gl), rGB = rel(gl,bl);
  const score =
    rBG==="F"&&rGB==="F" ? 5 :
    (rBG==="F"&&rGB==="N")||(rBG==="N"&&rGB==="F") ? 4 :
    rBG==="N"&&rGB==="N" ? 3 :
    (rBG==="F"&&rGB==="E")||(rBG==="E"&&rGB==="F") ? 1 :
    (rBG==="N"&&rGB==="E")||(rBG==="E"&&rGB==="N") ? 0.5 : 0;
  const relHi = (r:string) => r==="F"?"मित्र":r==="N"?"सम":"शत्रु";
  return { name:"ग्रह-मैत्री", nameEn:"Graha Maitri", max:5, score, desc:`${bl}(${relHi(rBG)})/${gl}(${relHi(rGB)})`, dosha:score===0 };
}

function calcGana(bN: number, gN: number): KootaRow {
  const bg = GANA[bN], gg = GANA[gN];
  if (bg===gg) return { name:"गण", nameEn:"Gana", max:6, score:6, desc:`${bg}`, dosha:false };
  if ((bg==="दैव"&&gg==="मानव")||(bg==="मानव"&&gg==="दैव"))
    return { name:"गण", nameEn:"Gana", max:6, score:5, desc:"दैव-मानव", dosha:false };
  return { name:"गण", nameEn:"Gana", max:6, score:0, desc:`${bg}-${gg} दोष`, dosha:true };
}

function calcBhakoot(bR: number, gR: number): KootaRow {
  const fromBG = ((gR - bR + 12) % 12) + 1;
  const fromGB = ((bR - gR + 12) % 12) + 1;
  const dosha = [2,12,3,11,6,8].includes(fromBG);
  return { name:"भकूट", nameEn:"Bhakoot", max:7, score:dosha?0:7, desc:`${fromBG}/${fromGB}${dosha?" दोष":""}`, dosha };
}

function calcNadi(bN: number, gN: number): KootaRow {
  const bn = NADI_NAME[bN], gn = NADI_NAME[gN];
  const dosha = bn===gn;
  return { name:"नाड़ी", nameEn:"Nadi", max:8, score:dosha?0:8, desc:`${bn}/${gn}${dosha?" दोष":""}`, dosha };
}

// ─── Full Milan Result ────────────────────────────────────────────────────────

interface PersonResult { name: string; place: string; nak: NakInfo; jd: number; }
interface MilanResult {
  boy: PersonResult; girl: PersonResult;
  kootas: KootaRow[];
  total: number; maxTotal: number;
  doshas: string[];
  grade: { label: string; color: string; bg: string };
  upay: string;
}

function computeMilan(
  boyName:string, boyPlace:string, boyDate:string, boyTime:string, boyTz:number,
  girlName:string, girlPlace:string, girlDate:string, girlTime:string, girlTz:number,
): MilanResult {
  const bjd = formToJD(boyDate, boyTime, boyTz);
  const gjd = formToJD(girlDate, girlTime, girlTz);
  const bLon = moonSiderealLon(bjd);
  const gLon = moonSiderealLon(gjd);
  const bNak = nakshatraFromLon(bLon);
  const gNak = nakshatraFromLon(gLon);
  const bN = bNak.nakIdx, gN = gNak.nakIdx;
  const bR = bNak.rashiIdx, gR = gNak.rashiIdx;

  const kootas: KootaRow[] = [
    calcVarna(bR,gR), calcVashya(bR,gR), calcTara(bN,gN), calcYoni(bN,gN),
    calcGrahaMaitri(bR,gR), calcGana(bN,gN), calcBhakoot(bR,gR), calcNadi(bN,gN),
  ];
  const total = kootas.reduce((s,k) => s+k.score, 0);
  const doshas = kootas.filter(k=>k.dosha).map(k=>k.name+" दोष");

  const pct = total/36;
  const grade =
    pct>=0.83 ? {label:"उत्तम विवाह योग 💯",color:"#15803d",bg:"#f0fdf4"} :
    pct>=0.69 ? {label:"श्रेष्ठ मेल ✨",     color:"#0891b2",bg:"#ecfeff"} :
    pct>=0.55 ? {label:"सामान्य मेल 🤝",      color:"#92400e",bg:"#fefce8"} :
                {label:"कठिन मेल ⚠️",         color:"#dc2626",bg:"#fef2f2"};

  const dominantDosha = kootas.find(k=>k.dosha&&k.max>=6);
  const upay = dominantDosha
    ? `${dominantDosha.name} दोष निवारण हेतु — महामृत्युंजय जाप, शिव-पार्वती पूजन और योग्य पंडितजी का परामर्श अवश्य लें।`
    : pct>=0.69
    ? "श्री लक्ष्मी-नारायण की पूजा करें। विवाह के पूर्व गणेश पूजन और सप्तपदी की विधिपूर्वक तैयारी सुनिश्चित करें।"
    : `दोनों की राशि के स्वामी ग्रहों — ${RASHI_LORD[bR]} और ${RASHI_LORD[gR]} — की शांति करवाएं। पंडितजी से विस्तृत परामर्श लें।`;

  return {
    boy:  { name:boyName||"वर",   place:boyPlace,  nak:bNak, jd:bjd },
    girl: { name:girlName||"वधू", place:girlPlace, nak:gNak, jd:gjd },
    kootas, total, maxTotal:36, doshas, grade, upay,
  };
}

// ─── Component ────────────────────────────────────────────────────────────────

interface PersonForm {
  name: string; place: string; lat: number | null; lon: number | null;
  date: string; time: string; timeUnknown: boolean; tz: number;
}
const emptyPerson = (): PersonForm => ({ name:"", place:"", lat:null, lon:null, date:"", time:"", timeUnknown:false, tz:5.5 });

const TZ_OPTIONS = [
  {label:"IST (UTC+5:30)",  value:5.5},
  {label:"GMT (UTC+0:00)",  value:0},
  {label:"UAE (UTC+4:00)",  value:4},
  {label:"UK (UTC+1:00)",   value:1},
  {label:"USA EST (UTC-5)", value:-5},
];

// ─── Module-level style constant (never recreated on render) ─────────────────
const inputStyle: React.CSSProperties = {
  width:"100%", padding:"10px 12px", borderRadius:10,
  border:"1.5px solid rgba(185,28,28,0.2)", fontSize:13,
  background:"#fff", color:"#1f2937", outline:"none",
  fontFamily:"'Noto Sans Devanagari',sans-serif", boxSizing:"border-box",
};

// ─── PersonCard defined OUTSIDE Matching so React never unmounts it on re-render
// (inline component definitions inside a parent cause keyboard-dismiss on every keystroke)
function PersonCard({ data, patch, label, genderColor, icon }: {
  data: PersonForm;
  patch: (p: Partial<PersonForm>) => void;
  label: string;
  genderColor: string;
  icon: string;
}) {
  return (
    <div style={{ background:"#fff", borderRadius:16, padding:16, border:`1.5px solid ${genderColor}22`, marginBottom:12 }}>
      <div style={{ display:"flex", alignItems:"center", gap:8, marginBottom:12 }}>
        <span style={{ fontSize:20 }}>{icon}</span>
        <span style={{ fontFamily:"'Noto Serif Devanagari',serif", fontWeight:700, fontSize:14, color:genderColor }}>{label}</span>
      </div>

      {/* Name + Place row */}
      <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:10, marginBottom:10 }}>
        <div>
          <label className="hindi-body" style={{ fontSize:11, color:"#6b7280", display:"block", marginBottom:4 }}>नाम (वैकल्पिक)</label>
          <input
            value={data.name}
            onChange={e => patch({ name: e.target.value })}
            placeholder="नाम लिखें..."
            style={inputStyle}
          />
        </div>
        <div>
          <label className="hindi-body" style={{ fontSize:11, color:"#6b7280", display:"block", marginBottom:4 }}>जन्म स्थान</label>
          <LocationAutocomplete
            value={data.place}
            isVerified={data.lat !== null}
            onSelect={p => patch({ place: p.name, lat: p.lat, lon: p.lon })}
            onTextChange={text => patch({ place: text, lat: null, lon: null })}
            placeholder="शहर / गाँव खोजें…"
            inputStyle={inputStyle}
          />
        </div>
      </div>

      {/* Date + Time row */}
      <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:10, marginBottom:10 }}>
        <div>
          <label className="hindi-body" style={{ fontSize:11, color:"#6b7280", display:"block", marginBottom:4 }}>जन्म तिथि *</label>
          <input
            type="date"
            value={data.date}
            onChange={e => patch({ date: e.target.value })}
            max={new Date().toISOString().split("T")[0]}
            style={inputStyle}
          />
        </div>
        <div>
          <label className="hindi-body" style={{ fontSize:11, color:"#6b7280", display:"block", marginBottom:4 }}>
            जन्म समय {data.timeUnknown && <span style={{ color:"#9ca3af" }}>(12:00 मान लिया)</span>}
          </label>
          <input
            type="time"
            value={data.time}
            onChange={e => patch({ time: e.target.value })}
            disabled={data.timeUnknown}
            style={{ ...inputStyle, opacity: data.timeUnknown ? 0.45 : 1 }}
          />
        </div>
      </div>

      {/* Time unknown toggle + Timezone */}
      <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", gap:10 }}>
        <label style={{ display:"flex", alignItems:"center", gap:6, cursor:"pointer" }}>
          <input type="checkbox" checked={data.timeUnknown} onChange={e => patch({ timeUnknown: e.target.checked })} />
          <span className="hindi-body" style={{ fontSize:11, color:"#6b7280" }}>समय अज्ञात</span>
        </label>
        <div>
          <select
            value={data.tz}
            onChange={e => patch({ tz: Number(e.target.value) })}
            style={{ ...inputStyle, padding:"6px 8px", fontSize:11, width:"auto" }}
          >
            {TZ_OPTIONS.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
          </select>
        </div>
      </div>
    </div>
  );
}

export default function Matching() {
  useMeta(
    "कुंडली मिलान फ्री ऑनलाइन — Kundli Milan | 36 Gun Milan | Sankatharan",
    "कुंडली मिलान ऑनलाइन फ्री — जन्म तिथि से वर-वधू का अष्टकूट 36 गुण मिलान। नक्षत्र, राशि, मंगल दोष, नाड़ी दोष जाँच। Free Kundli Milan Vedic — बिल्कुल मुफ्त।"
  );
  useSchema({
    "@context":"https://schema.org","@type":"WebPage",
    "url":"https://www.sankatharan.in/matching",
    "name":"कुंडली मिलान | Kundli Milan — नक्षत्र आधारित अष्टकूट",
    "description":"जन्म विवरण से वास्तविक नक्षत्र व राशि की गणना — वैदिक अष्टकूट गुण मिलान।",
    "inLanguage":"hi",
  });

  const [, navigate] = useLocation();
  const { tx } = useLang();

  const [boy,  setBoy]  = useState<PersonForm>(emptyPerson());
  const [girl, setGirl] = useState<PersonForm>(emptyPerson());
  const [result, setResult] = useState<MilanResult | null>(null);
  const [detailOpen, setDetailOpen] = useState(false);
  const [error, setError] = useState("");

  const patchBoy  = (p: Partial<PersonForm>) => { setBoy(b => ({...b,...p}));  setResult(null); setError(""); };
  const patchGirl = (p: Partial<PersonForm>) => { setGirl(g => ({...g,...p})); setResult(null); setError(""); };

  const calculate = () => {
    if (!boy.date || !girl.date) { setError("कृपया दोनों की जन्म तिथि भरें।"); return; }
    try {
      const res = computeMilan(
        boy.name,  boy.place,  boy.date,  boy.timeUnknown  ? "" : boy.time,  boy.tz,
        girl.name, girl.place, girl.date, girl.timeUnknown ? "" : girl.time, girl.tz,
      );
      setResult(res);
      setError("");
    } catch {
      setError("गणना में त्रुटि — कृपया विवरण जाँचें।");
    }
  };

  const card: React.CSSProperties = {
    background:"#fff", borderRadius:20, padding:18,
    border:"1px solid rgba(185,28,28,0.08)",
    boxShadow:"0 2px 16px rgba(180,60,0,0.07)", marginBottom:14,
  };

  return (
    <div style={{ background:"#fff7ed", minHeight:"100vh", paddingBottom:40 }}>
      <div style={{ maxWidth:500, margin:"0 auto" }}>

        <header style={{ position:"sticky", top:0, zIndex:50, background:"#fff", borderBottom:"1px solid rgba(185,28,28,0.1)", boxShadow:"0 2px 8px rgba(180,60,0,0.06)" }}>
          <div style={{ display:"flex", alignItems:"center", gap:12, padding:"12px 16px" }}>
            <button onClick={() => navigate("/")} style={{ background:"none", border:"none", cursor:"pointer", color:"#7f1d1d", padding:4 }}>
              <ArrowLeft size={20} />
            </button>
            <div>
              <div className="hindi-title" style={{ color:"#7f1d1d", fontWeight:700, fontSize:15 }}>{tx("कुंडली मिलान","Kundli Milan")}</div>
              <div style={{ fontSize:9, color:"#ea580c", textTransform:"uppercase", letterSpacing:"0.05em" }}>Nakshatra · Ashta-Koota · Gun Milan</div>
            </div>
          </div>
        </header>

        <div style={{ padding:16 }}>

          {/* Hero */}
          <div style={{ background:"linear-gradient(135deg,#7f1d1d,#b91c1c,#be185d)", borderRadius:24, padding:"22px 20px", marginBottom:16, textAlign:"center", position:"relative", overflow:"hidden" }}>
            <div style={{ position:"absolute", right:16, top:12, fontSize:52, opacity:0.1 }}>💑</div>
            <div style={{ fontSize:42, marginBottom:8 }}>💑</div>
            <h1 className="hindi-title" style={{ color:"#fff", fontSize:20, fontWeight:900, marginBottom:6 }}>{tx("वैदिक कुंडली मिलान","Vedic Kundli Milan")}</h1>
            <p className="hindi-body" style={{ color:"rgba(255,255,255,0.85)", fontSize:12, lineHeight:1.7 }}>
              {tx("जन्म तिथि-समय से सटीक नक्षत्र व राशि गणना","Accurate Nakshatra & Rashi from birth date-time")}<br />
              {tx("अष्टकूट 36 गुण मिलान — नाड़ी · भकूट · गण दोष","Ashta-Koota 36 Guna — Nadi · Bhakoot · Gana")}
            </p>
            <div style={{ marginTop:12, display:"flex", gap:8, justifyContent:"center", flexWrap:"wrap" }}>
              {["🔢 अष्टकूट मिलान","⭐ नक्षत्र गणना","✅ निःशुल्क"].map(t => (
                <span key={t} className="hindi-body" style={{ background:"rgba(255,255,255,0.15)", borderRadius:99, padding:"4px 12px", color:"#fbbf24", fontSize:10, fontWeight:600, border:"1px solid rgba(255,255,255,0.2)" }}>{t}</span>
              ))}
            </div>
          </div>

          {/* Form */}
          <div style={card}>
            <div style={{ display:"flex", alignItems:"center", gap:8, marginBottom:14 }}>
              <div style={{ width:3, height:18, background:"linear-gradient(#7f1d1d,#ea580c)", borderRadius:2 }} />
              <h2 className="hindi-title" style={{ color:"#7f1d1d", fontSize:14, fontWeight:700 }}>जन्म विवरण भरें</h2>
            </div>

            <PersonCard data={boy}  patch={patchBoy}  label="♂ वर (Groom)" genderColor="#0369a1" icon="👤" />
            <PersonCard data={girl} patch={patchGirl} label="♀ वधू (Bride)" genderColor="#be185d" icon="👤" />

            {error && (
              <div style={{ background:"#fef2f2", border:"1px solid #fca5a5", borderRadius:10, padding:"8px 12px", marginBottom:12, fontSize:12, color:"#dc2626" }}>
                ⚠️ {error}
              </div>
            )}

            <button
              onClick={calculate}
              disabled={!boy.date || !girl.date}
              className="hindi-title"
              style={{ width:"100%", padding:14, border:"none", borderRadius:14, fontSize:15, fontWeight:900, cursor:(!boy.date||!girl.date)?"not-allowed":"pointer", display:"flex", alignItems:"center", justifyContent:"center", gap:8,
                background:(!boy.date||!girl.date)?"#d1d5db":"linear-gradient(135deg,#7f1d1d,#be185d)",
                color:"#fff", boxShadow:(!boy.date||!girl.date)?"none":"0 4px 20px rgba(127,29,29,0.35)" }}>
              <Heart size={16} />
              {tx("कुंडली मिलान करें","Check Kundli Milan")}
            </button>
          </div>

          {/* Result */}
          {result && (
            <>
              {/* Nakshatra cards */}
              <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:10, marginBottom:14 }}>
                {([
                  { p:result.boy,  color:"#0369a1", bg:"#eff6ff", label:"♂ वर" },
                  { p:result.girl, color:"#be185d", bg:"#fdf2f8", label:"♀ वधू" },
                ] as const).map(({ p, color, bg, label }) => (
                  <div key={label} style={{ background:bg, borderRadius:16, padding:14, border:`1.5px solid ${color}33`, textAlign:"center" }}>
                    <div style={{ fontSize:11, fontWeight:700, color, marginBottom:2 }}>{label} — {p.name}</div>
                    {p.place && <div style={{ fontSize:10, color:"#9ca3af", marginBottom:4 }}>📍 {p.place}</div>}
                    <div style={{ fontSize:11, color:"#374151", marginBottom:2 }}>
                      {RASHI_SYM[p.nak.rashiIdx]} <strong style={{ fontFamily:"'Noto Serif Devanagari',serif" }}>{RASHI_NAMES[p.nak.rashiIdx]}</strong>
                    </div>
                    <div style={{ fontFamily:"'Noto Serif Devanagari',serif", fontSize:13, fontWeight:700, color, marginBottom:2 }}>
                      {NAK_NAMES[p.nak.nakIdx]}
                    </div>
                    <div style={{ fontSize:10, color:"#6b7280" }}>{CHARAN_LABEL[p.nak.charan]} चरण</div>
                    <div style={{ fontSize:9, color:"#9ca3af", marginTop:4 }}>
                      चंद्र: {p.nak.lon.toFixed(2)}°
                    </div>
                  </div>
                ))}
              </div>

              {/* Score ring + grade */}
              <div style={{ ...card, background:result.grade.bg, border:`1.5px solid ${result.grade.color}33`, textAlign:"center" }}>
                <div style={{ position:"relative", display:"inline-flex", alignItems:"center", justifyContent:"center", marginBottom:10 }}>
                  <svg width="120" height="120" viewBox="0 0 120 120">
                    <circle cx="60" cy="60" r="52" fill="none" stroke="#e5e7eb" strokeWidth="11" />
                    <circle cx="60" cy="60" r="52" fill="none" stroke={result.grade.color} strokeWidth="11"
                      strokeDasharray={`${2 * Math.PI * 52}`}
                      strokeDashoffset={`${2 * Math.PI * 52 * (1 - result.total / 36)}`}
                      strokeLinecap="round" transform="rotate(-90 60 60)" />
                  </svg>
                  <div style={{ position:"absolute", textAlign:"center" }}>
                    <div style={{ fontSize:28, fontWeight:900, color:result.grade.color, lineHeight:1 }}>{result.total.toFixed(1)}</div>
                    <div style={{ fontSize:10, color:"#6b7280" }}>/ 36</div>
                  </div>
                </div>
                <div className="hindi-title" style={{ fontSize:17, fontWeight:700, color:result.grade.color, marginBottom:6 }}>
                  {result.grade.label}
                </div>
                {result.doshas.length > 0 && (
                  <div style={{ display:"flex", gap:6, flexWrap:"wrap", justifyContent:"center" }}>
                    {result.doshas.map(d => (
                      <span key={d} style={{ background:"#fef2f2", border:"1px solid #fca5a5", borderRadius:99, padding:"3px 10px", fontSize:10, color:"#dc2626", fontWeight:600 }}>
                        ⚠️ {d}
                      </span>
                    ))}
                  </div>
                )}
                {result.doshas.length === 0 && (
                  <div style={{ fontSize:12, color:"#15803d", fontWeight:600 }}>✅ कोई प्रमुख दोष नहीं</div>
                )}
              </div>

              {/* Ashta-Koota detail table */}
              <div style={card}>
                <div
                  onClick={() => setDetailOpen(o=>!o)}
                  style={{ display:"flex", alignItems:"center", justifyContent:"space-between", cursor:"pointer", marginBottom: detailOpen ? 12 : 0 }}
                >
                  <div style={{ display:"flex", alignItems:"center", gap:8 }}>
                    <Sparkles size={15} style={{ color:"#ea580c" }} />
                    <h3 className="hindi-title" style={{ color:"#7f1d1d", fontSize:13, fontWeight:700 }}>अष्टकूट विवरण</h3>
                  </div>
                  <div style={{ color:"#6b7280" }}>{detailOpen ? <ChevronUp size={16}/> : <ChevronDown size={16}/>}</div>
                </div>

                {detailOpen && (
                  <div>
                    {result.kootas.map((k, i) => {
                      const pct = k.score / k.max;
                      const barColor = k.dosha ? "#dc2626" : pct >= 0.67 ? "#15803d" : pct >= 0.4 ? "#92400e" : "#dc2626";
                      return (
                        <div key={k.name} style={{ paddingBottom:10, marginBottom:10, borderBottom: i<7?"1px solid #f3f4f6":"none" }}>
                          <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:4 }}>
                            <div>
                              <span className="hindi-title" style={{ fontWeight:700, fontSize:13, color: k.dosha?"#dc2626":"#374151" }}>{k.name}</span>
                              <span style={{ fontSize:10, color:"#9ca3af", marginLeft:5 }}>({k.nameEn})</span>
                              {k.dosha && <span style={{ marginLeft:6, fontSize:10, color:"#dc2626", fontWeight:600 }}>⚠️</span>}
                            </div>
                            <div style={{ textAlign:"right" }}>
                              <span style={{ fontWeight:700, fontSize:14, color:barColor }}>{k.score}</span>
                              <span style={{ fontSize:11, color:"#9ca3af" }}>/{k.max}</span>
                            </div>
                          </div>
                          <div style={{ height:5, background:"#f3f4f6", borderRadius:3, overflow:"hidden", marginBottom:3 }}>
                            <div style={{ width:`${(k.score/k.max)*100}%`, height:"100%", background:barColor, borderRadius:3, transition:"width .4s" }} />
                          </div>
                          <div className="hindi-body" style={{ fontSize:10, color:"#6b7280" }}>{k.desc}</div>
                        </div>
                      );
                    })}
                  </div>
                )}

                {!detailOpen && (
                  <div style={{ display:"flex", flexWrap:"wrap", gap:6, marginTop:4 }}>
                    {result.kootas.map(k => (
                      <div key={k.name} style={{ background: k.dosha?"#fef2f2":k.score/k.max>=0.67?"#f0fdf4":"#fefce8", border:`1px solid ${k.dosha?"#fca5a5":k.score/k.max>=0.67?"#86efac":"#fde68a"}`, borderRadius:8, padding:"5px 8px", textAlign:"center", minWidth:60 }}>
                        <div className="hindi-title" style={{ fontSize:10, fontWeight:700, color:"#374151" }}>{k.name}</div>
                        <div style={{ fontSize:12, fontWeight:900, color: k.dosha?"#dc2626":k.score/k.max>=0.67?"#15803d":"#92400e" }}>{k.score}/{k.max}</div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Upay */}
              <div style={{ ...card, background:"#fffbf0", border:"1px solid #fde68a" }}>
                <div className="hindi-title" style={{ color:"#7f1d1d", fontSize:13, fontWeight:700, marginBottom:8 }}>🌿 {tx("विशेष उपाय","Special Remedy")}</div>
                <div className="hindi-body" style={{ fontSize:13, color:"#374151", lineHeight:1.8 }}>{result.upay}</div>
              </div>

              {/* Dosha info box */}
              {result.doshas.length > 0 && (
                <div style={{ ...card, background:"#fef2f2", border:"1px solid #fca5a5" }}>
                  <div className="hindi-title" style={{ color:"#dc2626", fontSize:13, fontWeight:700, marginBottom:8 }}>⚠️ दोष विवरण</div>
                  {result.kootas.filter(k=>k.dosha).map(k => (
                    <div key={k.name} className="hindi-body" style={{ fontSize:12, color:"#7f1d1d", lineHeight:1.8, marginBottom:4 }}>
                      <strong>{k.name} दोष</strong> — {
                        k.name==="नाड़ी" ? "दोनों की नाड़ी एक — विवाह में अत्यधिक सावधानी आवश्यक। पंडितजी से नाड़ी दोष निवारण पूजा करवाएं।" :
                        k.name==="भकूट" ? "भकूट दोष से परिवार व स्वास्थ्य पर प्रभाव संभव। विशेष पूजा व मुहूर्त का चयन करें।" :
                        k.name==="गण"   ? "गण दोष से स्वभाव में मतभेद हो सकते हैं। दोनों के आपसी सामंजस्य पर ध्यान दें।" :
                        "विशेष उपाय और पूजा का परामर्श लें।"
                      }
                    </div>
                  ))}
                </div>
              )}

              {/* CTA */}
              <div style={{ display:"flex", gap:10 }}>
                <button onClick={() => { setResult(null); setBoy(emptyPerson()); setGirl(emptyPerson()); }}
                  style={{ flex:1, padding:13, border:"1.5px solid rgba(127,29,29,0.3)", borderRadius:14, background:"#fff", color:"#7f1d1d", fontSize:13, fontWeight:700, cursor:"pointer", display:"flex", alignItems:"center", justifyContent:"center", gap:6 }}
                  className="hindi-body">
                  <RefreshCw size={14}/> फिर से करें
                </button>
                <button onClick={() => {
                  const b = result.boy, g = result.girl;
                  const txt = `💑 *कुंडली मिलान — संकटहरण*\n\n♂ ${b.name}${b.place?` (${b.place})`:""}: ${NAK_NAMES[b.nak.nakIdx]}, ${RASHI_NAMES[b.nak.rashiIdx]}\n♀ ${g.name}${g.place?` (${g.place})`:""}: ${NAK_NAMES[g.nak.nakIdx]}, ${RASHI_NAMES[g.nak.rashiIdx]}\n\n✨ गुण मिलान: ${result.total.toFixed(1)}/36\n${result.grade.label}\n\n🔗 www.sankatharan.in/matching`;
                  window.open(`https://wa.me/?text=${encodeURIComponent(txt)}`,"_blank");
                }}
                  style={{ flex:1, padding:13, border:"none", borderRadius:14, background:"linear-gradient(135deg,#25d366,#128c7e)", color:"#fff", fontSize:13, fontWeight:700, cursor:"pointer", display:"flex", alignItems:"center", justifyContent:"center", gap:6 }}
                  className="hindi-body">
                  📤 WhatsApp
                </button>
              </div>
            </>
          )}

          {/* Info box (before result) */}
          {!result && (
            <div style={{ ...card, background:"#f8fafc", textAlign:"center" }}>
              <div style={{ fontSize:28, marginBottom:10 }}>🔭</div>
              <div className="hindi-title" style={{ color:"#7f1d1d", fontSize:13, fontWeight:700, marginBottom:8 }}>नक्षत्र कैसे निकलता है?</div>
              <div className="hindi-body" style={{ fontSize:12, color:"#6b7280", lineHeight:1.9, textAlign:"left" }}>
                जन्म के समय <strong>चंद्रमा की सटीक स्थिति</strong> (Jean Meeus ELP2000 — Lahiri आयनांश) से नक्षत्र व चरण निकाला जाता है। इससे ही वर्ण, वश्य, तारा, योनि, ग्रह-मैत्री, गण, भकूट और नाड़ी — सभी 8 कूट की सटीक गणना होती है।
              </div>
              <div style={{ marginTop:12, display:"flex", gap:8, justifyContent:"center", flexWrap:"wrap" }}>
                {[["18+ उत्तम","#15803d"],["25+ श्रेष्ठ","#0891b2"],["36 सर्वोत्तम","#7f1d1d"]].map(([l,c]) => (
                  <span key={l} style={{ background:"#fff", borderRadius:99, padding:"4px 12px", fontSize:11, fontWeight:600, color:c, border:`1px solid ${c}33` }}>{l}</span>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
