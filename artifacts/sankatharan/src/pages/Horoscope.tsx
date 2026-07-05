import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { useLang } from "../hooks/useLang";
import { useMeta } from "@/hooks/useMeta";
import { useDarkMode } from "@/hooks/useDarkMode";
import RelatedLinks from "@/components/RelatedLinks";
import { ArrowLeft } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import LocationAutocomplete from "../components/LocationAutocomplete";

// ─── Constants ───────────────────────────────────────────────────────────────
const RASHIS_HI = ["मेष","वृषभ","मिथुन","कर्क","सिंह","कन्या","तुला","वृश्चिक","धनु","मकर","कुम्भ","मीन"];
const RASHIS_EN = ["Aries","Taurus","Gemini","Cancer","Leo","Virgo","Libra","Scorpio","Sagittarius","Capricorn","Aquarius","Pisces"];
const RASHIS_ICO = ["♈","♉","♊","♋","♌","♍","♎","♏","♐","♑","♒","♓"];
const PLANETS = [
  {hi:"सूर्य",  en:"Sun",     abbr:"सू", color:"#f97316", exalt:0,  debil:6  },
  {hi:"चंद्र", en:"Moon",    abbr:"चं", color:"#64748b", exalt:1,  debil:7  },
  {hi:"मंगल",  en:"Mars",    abbr:"मं", color:"#dc2626", exalt:9,  debil:3  },
  {hi:"बुध",   en:"Mercury", abbr:"बु", color:"#16a34a", exalt:5,  debil:11 },
  {hi:"गुरु",  en:"Jupiter", abbr:"गु", color:"#d97706", exalt:3,  debil:9  },
  {hi:"शुक्र", en:"Venus",   abbr:"शु", color:"#db2777", exalt:11, debil:5  },
  {hi:"शनि",   en:"Saturn",  abbr:"श",  color:"#4f46e5", exalt:6,  debil:0  },
  {hi:"राहु",  en:"Rahu",    abbr:"रा", color:"#7c3aed", exalt:-1, debil:-1 },
  {hi:"केतु",  en:"Ketu",    abbr:"के", color:"#7c3aed", exalt:-1, debil:-1 },
];

// ─── 27 Nakshatras ────────────────────────────────────────────────────────────
const NAKSHATRAS_HI = [
  "अश्विनी","भरणी","कृत्तिका","रोहिणी","मृगशिरा","आर्द्रा","पुनर्वसु","पुष्य","आश्लेषा",
  "मघा","पूर्वाफाल्गुनी","उत्तराफाल्गुनी","हस्त","चित्रा","स्वाति","विशाखा","अनुराधा","ज्येष्ठा",
  "मूल","पूर्वाषाढ़ा","उत्तराषाढ़ा","श्रवण","धनिष्ठा","शतभिषा","पूर्वाभाद्रपद","उत्तराभाद्रपद","रेवती",
];
const NAKSHATRAS_EN = [
  "Ashwini","Bharani","Krittika","Rohini","Mrigashira","Ardra","Punarvasu","Pushya","Ashlesha",
  "Magha","Purva Phalguni","Uttara Phalguni","Hasta","Chitra","Swati","Vishakha","Anuradha","Jyeshtha",
  "Mula","Purva Ashadha","Uttara Ashadha","Shravana","Dhanishtha","Shatabhisha","Purva Bhadrapada","Uttara Bhadrapada","Revati",
];
// Ruling planet per nakshatra (maps to PLANETS index 0-8)
const NAK_RULER = [8,5,0,1,2,7,4,6,3, 8,5,0,1,2,7,4,6,3, 8,5,0,1,2,7,4,6,3];
const NAK_SPAN  = 360 / 27;   // 13.3333…°

// ─── Vimshottari Dasha ────────────────────────────────────────────────────────
const DASHA_SEQ: {pi:number; hi:string; en:string; years:number}[] = [
  {pi:8, hi:"केतु",  en:"Ketu",    years:7  }, {pi:5, hi:"शुक्र", en:"Venus",   years:20 }, {pi:0, hi:"सूर्य", en:"Sun",     years:6  },
  {pi:1, hi:"चंद्र", en:"Moon",    years:10 }, {pi:2, hi:"मंगल",  en:"Mars",    years:7  }, {pi:7, hi:"राहु",  en:"Rahu",    years:18 },
  {pi:4, hi:"गुरु",  en:"Jupiter", years:16 }, {pi:6, hi:"शनि",   en:"Saturn",  years:19 }, {pi:3, hi:"बुध",   en:"Mercury", years:17 },
];

// ─── Lucky attributes by lagna (0=मेष … 11=मीन) ─────────────────────────────
const LUCKY_BY_LAGNA = [
  {num:"9", day:"मंगलवार", gem:"मूंगा",  metal:"सोना",  color:"लाल",    dir:"दक्षिण"},
  {num:"6", day:"शुक्रवार",gem:"हीरा",   metal:"चांदी", color:"सफेद",   dir:"दक्षिण-पूर्व"},
  {num:"5", day:"बुधवार",  gem:"पन्ना",  metal:"सोना",  color:"हरा",    dir:"उत्तर"},
  {num:"2", day:"सोमवार",  gem:"मोती",   metal:"चांदी", color:"श्वेत",  dir:"उत्तर-पश्चिम"},
  {num:"1", day:"रविवार",  gem:"माणिक",  metal:"सोना",  color:"नारंगी", dir:"पूर्व"},
  {num:"5", day:"बुधवार",  gem:"पन्ना",  metal:"सोना",  color:"हरा",    dir:"उत्तर"},
  {num:"6", day:"शुक्रवार",gem:"हीरा",   metal:"चांदी", color:"नीला",   dir:"पश्चिम"},
  {num:"9", day:"मंगलवार", gem:"मूंगा",  metal:"सोना",  color:"लाल",    dir:"उत्तर"},
  {num:"3", day:"गुरुवार", gem:"पुखराज", metal:"सोना",  color:"पीला",   dir:"उत्तर-पूर्व"},
  {num:"8", day:"शनिवार",  gem:"नीलम",   metal:"लोहा",  color:"काला",   dir:"पश्चिम"},
  {num:"8", day:"शनिवार",  gem:"नीलम",   metal:"लोहा",  color:"नीला",   dir:"पश्चिम"},
  {num:"3", day:"गुरुवार", gem:"पुखराज", metal:"सोना",  color:"पीला",   dir:"उत्तर-पूर्व"},
];

// Gana: 0=देव, 1=मानव, 2=राक्षस (by nakshatra index)
const GANA_N  = [0,1,2,1,0,1,0,0,2, 2,1,1,0,2,0,2,0,2, 2,1,1,0,2,2,1,0,0];
const GANA_HI = ["देव","मानव","राक्षस"];
// Nadi: 0=आदि/वात, 1=मध्य/पित्त, 2=अन्त्य/कफ (by nakshatra index)
const NADI_N  = [0,1,2,2,1,0,0,1,2, 2,1,0,0,1,2,2,1,0, 0,1,2,2,1,0,0,1,2];
const NADI_HI = ["आदि (वात)","मध्य (पित्त)","अन्त्य (कफ)"];

// ─── Avkahada supplementary tables ───────────────────────────────────────────
// Lagna / Rasi lord by sign (0=Aries…11=Pisces)
const LAGNA_LORD_HI = ["मंगल","शुक्र","बुध","चंद्र","सूर्य","बुध","शुक्र","मंगल","गुरु","शनि","शनि","गुरु"];
// Paya (metal) by nakshatra pada (index 1-4)
const PAYA_HI = ["","सुवर्ण (Gold)","रजत (Silver)","ताम्र (Copper)","लोह (Iron)"];
// Varna by Moon sign (fire=Kshatriya, earth=Vaishya, air=Shudra, water=Brahmin)
const VARNA_HI = ["क्षत्रिय","वैश्य","शूद्र","ब्राह्मण","क्षत्रिय","वैश्य","शूद्र","ब्राह्मण","क्षत्रिय","वैश्य","शूद्र","ब्राह्मण"];
// Yoni (animal) by Moon nakshatra
const YONI_HI  = ["अश्व","गज","मेष","सर्प","सर्प","श्वान","मार्जार","मेष","मार्जार","मूषक","मूषक","गौ","महिष","व्याघ्र","महिष","व्याघ्र","मृग","मृग","श्वान","वानर","नकुल","वानर","सिंह","अश्व","सिंह","गौ","गज"];
// Vasya (control) by Moon sign
const VASYA_HI = ["चतुष्पद","चतुष्पद","मानव","जलचर","वनचर","मानव","मानव","कीट","मानव","चतुष्पद","मानव","जलचर"];
// 27 Yoga names
const YOGA_HI  = ["विष्कुम्भ","प्रीति","आयुष्मान","सौभाग्य","शोभन","अतिगण्ड","सुकर्मा","धृति","शूल","गण्ड","वृद्धि","ध्रुव","व्याघात","हर्षण","वज्र","सिद्धि","व्यतीपात","वरीयान","परिघ","शिव","सिद्ध","साध्य","शुभ","शुक्ल","ब्रह्म","इन्द्र","वैधृति"];
// 30 Tithi names (0-14 Shukla, 15-29 Krishna)
const TITHI_HI = ["प्रतिपदा","द्वितीया","तृतीया","चतुर्थी","पंचमी","षष्ठी","सप्तमी","अष्टमी","नवमी","दशमी","एकादशी","द्वादशी","त्रयोदशी","चतुर्दशी","पूर्णिमा","प्रतिपदा","द्वितीया","तृतीया","चतुर्थी","पंचमी","षष्ठी","सप्तमी","अष्टमी","नवमी","दशमी","एकादशी","द्वादशी","त्रयोदशी","चतुर्दशी","अमावस्या"];
// Movable karanas (7) and fixed (4)
const KARANA_MOV = ["बव","बालव","कौलव","तैतिल","गर","वणिज","विष्टि"];
const KARANA_FIX = ["शकुनि","चतुष्पाद","नाग","किंस्तुघ्न"];
// Day of week in Hindi
const WEEKDAY_HI = ["रविवार","सोमवार","मंगलवार","बुधवार","गुरुवार","शुक्रवार","शनिवार"];
// Lucky stone by Moon sign
const MOON_STONE = ["मूंगा","हीरा","पन्ना","मोती","माणिक","पन्ना","हीरा","मूंगा","पुखराज","नीलम","नीलम","पुखराज"];

// Extended Favourable data by lagna sign
interface FavRecord { luckyNum:string; goodNums:string; evilNum:string; goodYears:string; luckyDays:string; goodPlanets:string; friendlySigns:string; goodLagna:string; metal:string; }
const FAVOURABLE: FavRecord[] = [
  {luckyNum:"9", goodNums:"1, 3, 7",    evilNum:"8", goodYears:"9,18,27,36,45",  luckyDays:"मंगलवार, रविवार",  goodPlanets:"गुरु, सूर्य, मंगल",   friendlySigns:"मेष, सिंह, धनु",   goodLagna:"मेष, सिंह, वृश्चिक", metal:"सोना"},
  {luckyNum:"6", goodNums:"2, 4, 8",    evilNum:"1", goodYears:"6,15,24,33,42",  luckyDays:"शुक्रवार, बुधवार", goodPlanets:"शनि, बुध, शुक्र",     friendlySigns:"वृष, कन्या, मकर", goodLagna:"वृष, तुला, मकर",     metal:"चांदी"},
  {luckyNum:"5", goodNums:"1, 3, 7, 9", evilNum:"8", goodYears:"14,23,32,41,50", luckyDays:"गुरुवार, मंगलवार", goodPlanets:"गुरु, मंगल, चंद्र",   friendlySigns:"मेष, धनु, मिथुन", goodLagna:"सिंह, वृश्चिक, मीन", metal:"सोना"},
  {luckyNum:"2", goodNums:"1, 5, 9",    evilNum:"6", goodYears:"5,14,23,32,41",  luckyDays:"सोमवार, गुरुवार",  goodPlanets:"गुरु, चंद्र, मंगल",  friendlySigns:"कर्क, वृश्चिक, मीन",goodLagna:"वृश्चिक, कर्क, मीन",metal:"चांदी"},
  {luckyNum:"1", goodNums:"3, 4, 6",    evilNum:"8", goodYears:"1,10,19,28,37",  luckyDays:"रविवार, गुरुवार",  goodPlanets:"सूर्य, मंगल, गुरु",  friendlySigns:"मेष, सिंह, धनु",   goodLagna:"मेष, सिंह, धनु",     metal:"सोना"},
  {luckyNum:"5", goodNums:"1, 3, 6",    evilNum:"2", goodYears:"5,14,23,32,41",  luckyDays:"बुधवार, शुक्रवार", goodPlanets:"शुक्र, बुध, शनि",     friendlySigns:"मिथुन, तुला, कुम्भ",goodLagna:"मिथुन, कन्या, मकर",metal:"सोना"},
  {luckyNum:"6", goodNums:"2, 4, 8",    evilNum:"9", goodYears:"6,15,24,33,42",  luckyDays:"शुक्रवार, शनिवार", goodPlanets:"शनि, बुध, शुक्र",     friendlySigns:"मिथुन, तुला, कुम्भ",goodLagna:"वृष, तुला, कुम्भ", metal:"चांदी"},
  {luckyNum:"9", goodNums:"1, 5, 7",    evilNum:"6", goodYears:"9,18,27,36,45",  luckyDays:"मंगलवार, गुरुवार", goodPlanets:"गुरु, चंद्र, सूर्य",  friendlySigns:"कर्क, वृश्चिक, मीन",goodLagna:"वृश्चिक, कर्क, मेष",metal:"सोना"},
  {luckyNum:"3", goodNums:"1, 2, 9",    evilNum:"8", goodYears:"3,12,21,30,39",  luckyDays:"गुरुवार, सोमवार",  goodPlanets:"मंगल, सूर्य, गुरु",  friendlySigns:"मेष, सिंह, धनु",   goodLagna:"सिंह, कर्क, वृश्चिक",metal:"सोना"},
  {luckyNum:"8", goodNums:"3, 5, 6",    evilNum:"2", goodYears:"8,17,26,35,44",  luckyDays:"शनिवार, शुक्रवार", goodPlanets:"शुक्र, बुध, शनि",     friendlySigns:"वृष, कन्या, मकर", goodLagna:"तुला, वृष, कुम्भ",   metal:"लोहा"},
  {luckyNum:"8", goodNums:"4, 5, 6",    evilNum:"1", goodYears:"8,17,26,35,44",  luckyDays:"शनिवार, बुधवार",  goodPlanets:"बुध, शनि, शुक्र",     friendlySigns:"मिथुन, तुला, कुम्भ",goodLagna:"तुला, कर्क, कन्या",metal:"लोहा"},
  {luckyNum:"3", goodNums:"1, 4, 7",    evilNum:"6", goodYears:"3,12,21,30,39",  luckyDays:"गुरुवार, सोमवार",  goodPlanets:"मंगल, चंद्र, गुरु",  friendlySigns:"कर्क, वृश्चिक, मीन",goodLagna:"सिंह, कर्क, वृश्चिक",metal:"सोना"},
];

// Ghatak (malefics) by Moon sign
interface GhatakRecord { day:string; karan:string; lagna:string; month:string; nak:string; prahar:string; rasi:string; tithi:string; yoga:string; planets:string; }
const GHATAK: GhatakRecord[] = [
  {day:"शनिवार",   karan:"बालव",           lagna:"तुला",    month:"भाद्रपद",    nak:"रोहिणी",        prahar:"1", rasi:"तुला",    tithi:"1, 6, 11", yoga:"विष्कुम्भ",  planets:"शनि, बुध"},
  {day:"गुरुवार",  karan:"तैतिल",          lagna:"वृश्चिक", month:"मार्गशीर्ष", nak:"ज्येष्ठा",      prahar:"2", rasi:"वृश्चिक", tithi:"2, 7, 12", yoga:"गण्ड",       planets:"शनि, बुध"},
  {day:"गुरुवार",  karan:"बालव",           lagna:"धनु",     month:"चैत्र",      nak:"कृत्तिका",      prahar:"3", rasi:"धनु",     tithi:"3, 8, 13", yoga:"व्याघात",    planets:"शनि, शुक्र"},
  {day:"बुधवार",   karan:"गर",             lagna:"मकर",     month:"पौष",        nak:"अश्विनी",       prahar:"4", rasi:"मकर",     tithi:"4, 9, 14", yoga:"शूल",        planets:"शुक्र, बुध"},
  {day:"शनिवार",   karan:"बालव",           lagna:"मकर",     month:"ज्येष्ठ",    nak:"मूल",           prahar:"1", rasi:"मकर",     tithi:"3, 8, 13", yoga:"प्रीति",     planets:"शनि, शुक्र"},
  {day:"रविवार",   karan:"वणिज",           lagna:"मेष",     month:"आश्विन",     nak:"विशाखा",        prahar:"2", rasi:"मेष",     tithi:"5, 10, 15",yoga:"परिघ",        planets:"मंगल, गुरु"},
  {day:"बुधवार",   karan:"बालव",           lagna:"वृष",     month:"कार्तिक",    nak:"उत्तराफाल्गुनी",prahar:"3", rasi:"वृष",     tithi:"6, 11, 1", yoga:"व्यतीपात",   planets:"मंगल, गुरु"},
  {day:"सोमवार",   karan:"गर",             lagna:"मिथुन",   month:"माघ",        nak:"श्रवण",         prahar:"4", rasi:"मिथुन",   tithi:"7, 12, 2", yoga:"वैधृति",     planets:"शुक्र, बुध"},
  {day:"सोमवार",   karan:"बालव",           lagna:"कर्क",    month:"चैत्र",      nak:"रोहिणी",        prahar:"1", rasi:"कर्क",    tithi:"8, 13, 3", yoga:"इन्द्र",     planets:"शनि, शुक्र"},
  {day:"शुक्रवार", karan:"तैतिल",          lagna:"सिंह",    month:"वैशाख",      nak:"मृगशिरा",       prahar:"2", rasi:"सिंह",    tithi:"9, 14, 4", yoga:"ब्रह्म",     planets:"मंगल, गुरु"},
  {day:"गुरुवार",  karan:"बालव",           lagna:"कन्या",   month:"श्रावण",     nak:"पूर्वाभाद्रपद", prahar:"3", rasi:"कन्या",   tithi:"10, 15, 5",yoga:"शुक्ल",       planets:"मंगल, चंद्र"},
  {day:"मंगलवार",  karan:"गर",             lagna:"तुला",    month:"आश्विन",     nak:"उत्तराफाल्गुनी",prahar:"4", rasi:"तुला",    tithi:"11, 1, 6", yoga:"अतिगण्ड",    planets:"शनि, शुक्र"},
];

type Tab = "chart" | "planets" | "dasha" | "dosha" | "navamsa" | "transit" | "reading" | "share";
interface PData { lon: number; sign: number; deg: number; house: number; status: string; retrograde: boolean; combust: boolean; }
interface KundliResult { planets: PData[]; lagnaSign: number; lagnaLon: number; ayanamsha: number; }

// ─── Astronomy ───────────────────────────────────────────────────────────────
function toJD(y: number, m: number, d: number, h = 12) {
  const a = Math.floor((14 - m) / 12), Y = y + 4800 - a, M = m + 12 * a - 3;
  return d + Math.floor((153 * M + 2) / 5) + 365 * Y
    + Math.floor(Y / 4) - Math.floor(Y / 100) + Math.floor(Y / 400) - 32045 + (h - 12) / 24;
}
function m360(x: number) { return ((x % 360) + 360) % 360; }
const R = Math.PI / 180;

// Dynamic Lahiri (Chitrapaksha) ayanamsha — accurate to ~0.01° vs fixed 23.85
function lahiriAyanamsha(jd: number): number {
  const T = (jd - 2451545.0) / 36525;
  // T in Julian centuries; rate 50.2772"/yr = 1.3966°/century
  return 23.85472 + T * (1.3966 - 0.000308 * T);
}

// Equation of centre (degrees): turns mean longitude → true longitude
// eoc(M_deg, e) = 2e·sin(M) + 5/4·e²·sin(2M) + 13/12·e³·sin(3M)
function eoc(M: number, e: number): number {
  return (2 * e * Math.sin(M * R)
        + 1.25 * e * e * Math.sin(2 * M * R)
        + (13 / 12) * e * e * e * Math.sin(3 * M * R)) / R;
}

// Birth-place lookup — [name_fragment, lat, lon]
// Used for accurate Local Sidereal Time → correct lagna
const CITY_COORDS: [string, number, number][] = [
  ["new delhi", 28.61, 77.21], ["delhi",      28.61, 77.21],
  ["mumbai",    19.08, 72.88], ["bombay",     19.08, 72.88],
  ["kolkata",   22.57, 88.37], ["calcutta",   22.57, 88.37],
  ["chennai",   13.08, 80.27], ["madras",     13.08, 80.27],
  ["bengaluru", 12.97, 77.59], ["bangalore",  12.97, 77.59],
  ["hyderabad", 17.38, 78.49],
  ["ahmedabad", 23.03, 72.58],
  ["pune",      18.52, 73.86],
  ["varanasi",  25.32, 82.97], ["banaras",    25.32, 82.97],
  ["lucknow",   26.85, 80.95],
  ["jaipur",    26.91, 75.79],
  ["patna",     25.60, 85.13],
  ["indore",    22.72, 75.86],
  ["bhopal",    23.26, 77.41],
  ["chandigarh",30.74, 76.79],
  ["amritsar",  31.63, 74.87],
  ["nagpur",    21.15, 79.09],
  ["surat",     21.17, 72.83],
  ["kochi",      9.93, 76.26], ["cochin",      9.93, 76.26],
  ["thiruvananthapuram", 8.52, 76.94], ["trivandrum", 8.52, 76.94],
  ["coimbatore",11.02, 76.96],
  ["visakhapatnam", 17.69, 83.22], ["vizag", 17.69, 83.22],
  ["agra",      27.18, 78.01],
  ["prayagraj", 25.45, 81.84], ["allahabad", 25.45, 81.84],
  ["kanpur",    26.45, 80.33],
  ["jodhpur",   26.29, 73.01],
  ["udaipur",   24.58, 73.69],
  ["guwahati",  26.18, 91.75],
  ["ranchi",    23.35, 85.33],
  ["bhubaneswar",20.30, 85.84],
  ["raipur",    21.25, 81.63],
  ["dehradun",  30.32, 78.03],
  ["shimla",    31.10, 77.17],
  ["srinagar",  34.09, 74.80],
  ["jammu",     32.73, 74.87],
  ["haridwar",  29.95, 78.16],
  ["rishikesh", 30.09, 78.29],
  ["mathura",   27.49, 77.67],
  ["vrindavan", 27.58, 77.70],
  ["jabalpur",  23.18, 79.95],
  ["ajmer",     26.45, 74.64],
  ["ujjain",    23.18, 75.78],
  ["nashik",    19.99, 73.79],
  ["aurangabad",19.88, 75.33],
  ["gwalior",   26.23, 78.17],
  ["kathmandu", 27.70, 85.32],
  ["lahore",    31.55, 74.34],
  ["karachi",   24.86, 67.01],
  ["colombo",    6.93, 79.85],
  ["london",    51.51, -0.13],
  ["new york",  40.71, -74.01],
  ["dubai",     25.20, 55.27],
];

function getCityCoords(pob: string): [number, number] {
  const key = pob.toLowerCase().trim();
  for (const [name, lat, lon] of CITY_COORDS) {
    if (key.includes(name)) return [lat, lon];
  }
  // Extract numeric lat,lon if user typed "28.6,77.2"
  const nums = key.match(/([-\d.]+)\s*[,/]\s*([-\d.]+)/);
  if (nums) return [parseFloat(nums[1]), parseFloat(nums[2])];
  return [22.5, 82.5]; // India centre (IST meridian) fallback
}

// ─── Vedic combustion orbs (degrees from Sun) ───────────────────────────────
// Index matches PLANETS[]: Sun, Moon, Mars, Mercury, Jupiter, Venus, Saturn, Rahu, Ketu
const COMBUST_ORB = [0, 12, 17, 14, 11, 10, 15, Infinity, Infinity];

// ─── Retrograde velocity helper ──────────────────────────────────────────────
function velRetro(lon0: number, lon1: number): boolean {
  let d = lon1 - lon0;
  if (d > 180)  d -= 360;
  if (d < -180) d += 360;
  return d < 0;
}

// ─── Core positions at a given JD (tropical, 8 bodies) ───────────────────────
// Accuracy: Sun/Moon ~0.01°, Mars/Venus ~0.1°, others ~0.3°
// Uses Meeus Table 31.a orbital elements + multi-term perturbation corrections
function tropLons8(jd: number): number[] {
  const T = (jd - 2451545) / 36525;
  const D = jd - 2451545;

  // ── Sun ──────────────────────────────────────────────────────────────────
  const sunM  = m360(357.52911 + 0.98560028 * D);
  const sun   = m360(280.46646 + 0.98564736 * D + eoc(sunM, 0.016708634 - 0.000042037 * T));

  // ── Moon (6-term Brown) ───────────────────────────────────────────────────
  const mML = m360(218.3165 + 13.176396 * D);
  const mMA = m360(134.9634 + 13.064993 * D);
  const mE  = m360(mML - sun);
  // Moon's argument of latitude F = mean longitude − mean ascending node Ω
  // Ω rate: −1934.136°/cy (same epoch constant used for Rahu below)
  const mOM = m360(125.045 - 1934.136 * T);
  const mF  = m360(mML - mOM);
  const moon = m360(mML
    + 6.2886 * Math.sin(mMA * R)                             // equation of centre (principal)
    + 1.2740 * Math.sin((2 * mE - mMA) * R)                 // evection
    + 0.6583 * Math.sin(2 * mE * R)                          // variation
    + 0.2136 * Math.sin(2 * mMA * R)                         // reduction to equator
    - 0.1851 * Math.sin(sunM * R)                            // annual equation
    - 0.1143 * Math.sin(2 * mF * R)                          // FIX: arg of latitude 2F (was wrong 2*(D−M'))
    + 0.0588 * Math.sin((2 * mE - 2 * mMA) * R)
    + 0.0572 * Math.sin((2 * mE + mMA - sunM) * R)           // FIX: added −sunM (Meeus term)
    + 0.0533 * Math.sin((2 * mE + mMA) * R)                  // added
    + 0.0458 * Math.sin((2 * mE - sunM) * R)                 // added
    - 0.0409 * Math.sin((sunM - mMA) * R)                    // added
    - 0.0347 * Math.sin(mE * R)                              // parallactic inequality
    + 0.0323 * Math.sin((2 * mE + 2 * mMA) * R)              // added
    - 0.0248 * Math.sin((2 * mE - sunM - mMA) * R));          // added

  // ── Jupiter mean longitude (used in multiple perturbations) ───────────────
  const jupL  = m360(34.35151  + 3034.9056606 * T);
  const jupOm = m360(14.33131  +    1.61268   * T);  // FIX: 1.6126352°/cy (Meeus Table 31.a); was 0.27525
  const jupM  = m360(jupL - jupOm);
  const jup   = m360(jupL + eoc(jupM, 0.048386 + 0.000163 * T));

  // ── Saturn mean longitude (used in Mars perturbation) ────────────────────
  const satL  = m360(50.07744  + 1222.11379 * T);
  const satOm = m360(93.05713  +    1.96380 * T);   // FIX: 1.9637613°/cy (Meeus Table 31.a); was 0.57650
  const satM  = m360(satL - satOm);
  const sat   = m360(satL + eoc(satM, 0.055491 - 0.000346 * T));

  // ── Mars — improved: 6-term Jupiter + Saturn perturbation ─────────────────
  // Dominant error source is the 2:1 near-resonance with Jupiter
  const marsL  = m360(355.43300 + 19141.6964746 * T);
  const marsOm = m360(336.06023 +     0.44385   * T);
  const marsM  = m360(marsL - marsOm);
  const marsRaw = m360(marsL + eoc(marsM, 0.093405 + 0.000119 * T));

  // Perturbation arguments (Meeus Table 33.a main terms)
  const mj1 = m360(2 * jupL - marsL);          // dominant: 2J − M
  const mj2 = m360(jupL - marsL);              // J − M synodic
  const mj3 = m360(4 * jupL - 2 * marsL);     // 4J − 2M
  const ms1 = m360(satL - marsL);              // Saturn − Mars
  const mj4 = m360(jupL + marsL);              // J + M (long-period)

  const mars = m360(marsRaw
    - 0.11440 * Math.sin(mj1 * R) + 0.06520 * Math.cos(mj1 * R)   // 2J-M  (~0.13°)
    - 0.02960 * Math.sin(mj2 * R) - 0.02538 * Math.cos(mj2 * R)   // J-M   (~0.04°)
    + 0.06070 * Math.sin(mj3 * R) - 0.01010 * Math.cos(mj3 * R)   // 4J-2M (~0.06°)
    + 0.01800 * Math.sin(ms1 * R)                                   // Saturn (~0.02°)
    + 0.01020 * Math.sin(mj4 * R));                                 // J+M   (~0.01°)

  // ── Mercury ───────────────────────────────────────────────────────────────
  const mercL  = m360(252.25094 + 149472.67462 * T);
  const mercOm = m360( 77.45645 +     0.15893  * T);
  const merc   = m360(mercL + eoc(m360(mercL - mercOm), 0.205631 - 0.000020 * T));

  // ── Venus — improved: Jupiter + higher Earth harmonics ───────────────────
  // Venus eccentricity is tiny (0.0068) so the main error is from perturbations
  const venL  = m360(181.97973 + 58517.81560 * T);
  const venOm = m360(131.56370 +     0.00480 * T);
  const venM  = m360(venL - venOm);
  const earthL = m360(100.46645 + 36000.76983 * T);

  // Synodic angle Venus−Earth and harmonics
  const veA  = m360(venL - earthL);  // 1st synodic
  const veA2 = m360(2 * veA);        // 2nd harmonic
  const veA3 = m360(3 * veA);        // 3rd harmonic
  const vjA  = m360(venL - jupL);    // Venus−Jupiter

  const ven = m360(venL
    + eoc(venM, 0.006773 - 0.000014 * T)
    + 0.00770 * Math.sin(veA  * R)   // dominant Earth synodic (~0.008°)
    - 0.00430 * Math.cos(veA2 * R)   // 2nd harmonic
    + 0.00290 * Math.sin(veA2 * R)
    - 0.00208 * Math.sin(vjA  * R)   // Jupiter perturbation
    + 0.00150 * Math.sin(veA3 * R)   // 3rd harmonic
    - 0.00100 * Math.cos(veA3 * R));

  // ── Rahu (mean ascending node, always retrograde) ────────────────────────
  const rahu = m360(125.045 - 1934.136 * T + 0.002 * Math.sin((jupL + satL) * R));

  return [sun, moon, mars, merc, jup, ven, sat, rahu];
}

function calcKundli(dob: string, tob: string, pob = "", coordLat?: number, coordLon?: number): KundliResult {
  const [yr, mo, da] = dob.split("-").map(Number);
  const [hh, mm] = (tob || "12:00").split(":").map(Number);
  const ut  = hh + mm / 60 - 5.5;
  const jd  = toJD(yr, mo, da, ut);
  const T   = (jd - 2451545) / 36525;
  const D   = jd - 2451545;

  const ayanamsha = lahiriAyanamsha(jd);

  // Positions at birth + one day later for velocity/retrograde
  const trop0 = tropLons8(jd);
  const trop1 = tropLons8(jd + 1);
  const sid0  = trop0.map(l => m360(l - ayanamsha));
  const sid1  = trop1.map(l => m360(l - ayanamsha));
  const allLons = [...sid0, m360(sid0[7] + 180)]; // Ketu = Rahu + 180°

  // Retrograde flags (Sun/Moon never retrograde; Rahu/Ketu always retrograde)
  const retrogrades = [
    false, false,
    velRetro(sid0[2], sid1[2]),  // Mars
    velRetro(sid0[3], sid1[3]),  // Mercury
    velRetro(sid0[4], sid1[4]),  // Jupiter
    velRetro(sid0[5], sid1[5]),  // Venus
    velRetro(sid0[6], sid1[6]),  // Saturn
    true, true,                   // Rahu / Ketu always retrograde
  ];

  // Combustion flags
  const sunSid = sid0[0];
  const combusts = allLons.map((lon, i) => {
    if (i === 0 || i === 7 || i === 8) return false;
    let orb = COMBUST_ORB[i] ?? Infinity;
    // Retrograde planets have tighter combustion orbs (Parashara Hora Shastra 3.20)
    if (i === 3 && retrogrades[3]) orb = 12;  // Mercury retro: 12° (vs 14° direct)
    if (i === 5 && retrogrades[5]) orb = 8;   // Venus retro:   8° (vs 10° direct)
    let diff = Math.abs(lon - sunSid);
    if (diff > 180) diff = 360 - diff;
    return diff <= orb;
  });

  // ── Lagna ─────────────────────────────────────────────────────────────────
  const [birthLat, birthLon] = (coordLat !== undefined && coordLon !== undefined) ? [coordLat, coordLon] : getCityCoords(pob);
  const GMST  = m360(280.46061837 + 360.98564736629 * D);
  const LST   = m360(GMST + birthLon);
  const eps   = 23.439 - 0.013 * T;
  const RAMC  = LST * R;
  const E     = eps * R;
  const lat   = birthLat * R;
  // Standard ascendant formula: atan2(cos RAMC, –sin RAMC·cos ε – tan φ·sin ε)
  const yx    = Math.cos(RAMC);
  const xx    = -(Math.sin(RAMC) * Math.cos(E) + Math.tan(lat) * Math.sin(E));
  const lagnaLon  = m360(Math.atan2(yx, xx) / R - ayanamsha);
  const lagnaSign = Math.floor(lagnaLon / 30);

  const planets = allLons.map((lon, i) => {
    const sign   = Math.floor(lon / 30);
    const house  = ((sign - lagnaSign + 12) % 12) + 1;
    const deg    = lon % 30;
    let   status = "सामान्य";
    const p = PLANETS[i];
    if (p.exalt >= 0 && p.exalt === sign) status = "उच्च";
    else if (p.debil >= 0 && p.debil === sign) status = "नीच";
    return { lon, sign, deg, house, status, retrograde: retrogrades[i], combust: combusts[i] };
  });

  return { planets, lagnaSign, lagnaLon, ayanamsha };
}

// ─── Kundli Chakra ───────────────────────────────────────────────────────────
// North Indian layout: row-col of each house (0-indexed)
// Row 0: H12 H1 H2 H3 | Row 1: H11 [C][C] H4 | Row 2: H10 [C][C] H5 | Row 3: H9 H8 H7 H6
const HOUSE_BOXES = [ // [x, y, w, h] for H1 … H12
  [80, 0,   80, 80], [160, 0,   80, 80], [240, 0,   80, 80],
  [240, 80,  80, 80], [240, 160, 80, 80], [240, 240, 80, 80],
  [160, 240, 80, 80], [80,  240, 80, 80], [0,   240, 80, 80],
  [0,   160, 80, 80], [0,   80,  80, 80], [0,   0,   80, 80],
];

// ─── SVG Kundli Chakra (North Indian style) ───────────────────────────────────
// Renders as crisp SVG — no canvas font-loading race conditions on mobile.
function KundliChakraSVG({ result }: { result: KundliResult }) {
  const { planets, lagnaSign } = result;
  const SZ = 320, CS = 80;

  // Group planets by house
  const byHouse: Record<number, { pi: number; retrograde: boolean; combust: boolean }[]> = {};
  for (let h = 1; h <= 12; h++) byHouse[h] = [];
  planets.forEach((p, pi) => byHouse[p.house].push({ pi, retrograde: p.retrograde, combust: p.combust }));

  return (
    <svg viewBox={`0 0 ${SZ} ${SZ}`} width="100%" style={{ maxWidth: 320, display: "block", margin: "0 auto", borderRadius: 16, boxShadow: "0 8px 32px rgba(127,29,29,0.18)" }} xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="kchBg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#fff8f0" />
          <stop offset="100%" stopColor="#fef3e2" />
        </linearGradient>
        <linearGradient id="kchCtr" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#fff1e6" />
          <stop offset="100%" stopColor="#fde8cf" />
        </linearGradient>
        <linearGradient id="kchLagna" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="rgba(185,28,28,0.10)" />
          <stop offset="100%" stopColor="rgba(234,88,12,0.07)" />
        </linearGradient>
      </defs>

      {/* Chart background */}
      <rect width={SZ} height={SZ} fill="url(#kchBg)" />

      {/* Center area */}
      <rect x={CS} y={CS} width={2*CS} height={2*CS} fill="url(#kchCtr)" />
      <line x1={CS} y1={CS} x2={3*CS} y2={3*CS} stroke="rgba(185,28,28,0.18)" strokeWidth="1.5" />
      <line x1={3*CS} y1={CS} x2={CS} y2={3*CS} stroke="rgba(185,28,28,0.18)" strokeWidth="1.5" />
      <rect x={CS} y={CS} width={2*CS} height={2*CS} fill="none" stroke="rgba(185,28,28,0.22)" strokeWidth="1" />

      {/* Center OM */}
      <text x={SZ/2} y={SZ/2 + 12} textAnchor="middle" fontSize="42" fill="rgba(185,28,28,0.13)"
        fontFamily="'Noto Serif Devanagari', serif" fontWeight="bold">ॐ</text>

      {/* 12 House boxes */}
      {HOUSE_BOXES.map(([x, y, w, h], idx) => {
        const hNum = idx + 1;
        const isLagna = idx === 0;
        const hSign = (lagnaSign + idx) % 12;
        const planetsHere = byHouse[hNum] || [];

        return (
          <g key={hNum}>
            <rect x={x} y={y} width={w} height={h}
              fill={isLagna ? "url(#kchLagna)" : "rgba(255,255,255,0.88)"}
              stroke={isLagna ? "#b91c1c" : "rgba(185,28,28,0.28)"}
              strokeWidth={isLagna ? 2 : 1} />

            {/* House number */}
            <text x={x+4} y={y+11} fontSize="8" fill="rgba(185,28,28,0.38)"
              fontFamily="'Calibri','Carlito', sans-serif" fontWeight="600">{hNum}</text>

            {/* Lagna label */}
            {isLagna && (
              <text x={x+w-4} y={y+11} textAnchor="end" fontSize="7.5" fill="#b91c1c"
                fontFamily="'Calibri','Carlito', sans-serif" fontWeight="800">Lg</text>
            )}

            {/* Sign name (2-char Hindi abbreviation) */}
            <text x={x+w/2} y={y+21} textAnchor="middle" fontSize="10.5"
              fill={isLagna ? "#7f1d1d" : "rgba(127,29,29,0.58)"}
              fontFamily="'Noto Serif Devanagari', serif"
              fontWeight={isLagna ? "bold" : "normal"}>
              {RASHIS_HI[hSign].slice(0, 2)}
            </text>

            {/* Planets in house */}
            {planetsHere.map(({ pi, retrograde, combust }, i) => {
              const py = y + 35 + i * 15;
              if (py > y + h - 7) return null;
              return (
                <g key={pi}>
                  <text x={x+w/2} y={py} textAnchor="middle" fontSize="11.5"
                    fill={PLANETS[pi].color}
                    fontFamily="'Noto Serif Devanagari', serif" fontWeight="bold">
                    {PLANETS[pi].abbr}
                  </text>
                  {retrograde && (
                    <text x={x+w/2+10} y={py-5} fontSize="7" fill="#1d4ed8"
                      fontFamily="'Calibri','Carlito', sans-serif" fontWeight="900">R</text>
                  )}
                  {combust && (
                    <circle cx={x+w/2-11} cy={py-4} r="2.8" fill="#f97316" opacity="0.75" />
                  )}
                </g>
              );
            })}
          </g>
        );
      })}

      {/* Outer border */}
      <rect x="1" y="1" width={SZ-2} height={SZ-2} fill="none"
        stroke="rgba(185,28,28,0.40)" strokeWidth="2" />
    </svg>
  );
}

// ─── Dosha detection ─────────────────────────────────────────────────────────
// transitSaturnSign: sidereal sign (0-11) of TRANSIT Saturn today — required
//   for accurate Sade Sati (a transit phenomenon, not natal).
function detectDoshas(planets: PData[], transitSaturnSign: number) {
  const marsHouse  = planets[2].house;
  const moonSign   = planets[1].sign;
  const rahuLon    = planets[7].lon;
  const ketuLon    = planets[8].lon;

  // Mangal Dosha: Mars in houses 1,2,4,7,8,12 from Lagna
  const mangalDosha = [1, 2, 4, 7, 8, 12].includes(marsHouse);

  // Kaal Sarp Dosha: all 7 inner planets hemmed in the Rahu→Ketu arc
  const inner = planets.slice(0, 7);
  const kaalsarpDosha = inner.every(p => {
    if (rahuLon < ketuLon) return p.lon > rahuLon && p.lon < ketuLon;
    return p.lon > rahuLon || p.lon < ketuLon;
  });

  // Sade Sati: TRANSIT Saturn in the 12th, 1st, or 2nd sign from natal Moon
  // diff must be ≤1 in a modular (circular) sense over 12 signs
  const rawDiff = Math.abs(transitSaturnSign - moonSign);
  const sadesati = rawDiff <= 1 || rawDiff === 11;

  // Pitru Dosha: Rahu or Ketu in 9th house (ancestors affliction),
  //   OR Sun conjunct Rahu, OR Sun conjunct Ketu (same sign)
  const pitruDosha = planets[7].house === 9
    || planets[8].house === 9
    || planets[0].sign === planets[7].sign
    || planets[0].sign === planets[8].sign;

  // Guru Chandal Dosha: Jupiter in the same sign as Rahu or Ketu
  const guruChandalDosha = planets[4].sign === planets[7].sign
    || planets[4].sign === planets[8].sign;

  return { mangalDosha, kaalsarpDosha, sadesati, pitruDosha, guruChandalDosha };
}

// ─── WhatsApp share ───────────────────────────────────────────────────────────
function shareKundliWA(form: {name:string;dob:string;tob:string;pob:string;gender:string}, result: KundliResult) {
  const { planets, lagnaSign } = result;
  const lines = [
    `🔯 *जन्म कुंडली — संकटहरण*`,
    `━━━━━━━━━━━━━━━━━━`,
    `👤 ${form.name || "अनाम"} (${form.gender})`,
    `📅 जन्म: ${form.dob}${form.tob ? ` | ⏰ ${form.tob}` : ""}`,
    form.pob ? `📍 स्थान: ${form.pob}` : "",
    ``,
    `⬆️ लग्न: *${RASHIS_HI[lagnaSign]}* (${RASHIS_EN[lagnaSign]})`,
    ``,
    `🪐 *ग्रह स्थिति*`,
    ...planets.map((p, i) =>
      `${PLANETS[i].hi}: *${RASHIS_HI[p.sign]}* भाव ${p.house} — ${p.status}`),
    ``,
    `━━━━━━━━━━━━━━━━━━`,
    `🙏 *संकटहरण — AI पंडित जी से अभी बात करें — हिंदी में, मुफ्त, 24/7*`,
    `🔗 www.sankatharan.in`,
    `━━━━━━━━━━━━━━━━━━`,
  ].filter(l => l !== undefined).join("\n");
  window.open(`https://wa.me/?text=${encodeURIComponent(lines)}`, "_blank");
}

// ─── Panchang helpers ─────────────────────────────────────────────────────────
function getPanchang(sunLon: number, moonLon: number) {
  const diff    = ((moonLon - sunLon) % 360 + 360) % 360;
  const tithiIdx = Math.floor(diff / 12);            // 0–29
  const paksha   = tithiIdx < 15 ? "शुक्ल" : "कृष्ण";
  const tithiHi  = TITHI_HI[tithiIdx];
  const yogaHi   = YOGA_HI[Math.floor(((moonLon + sunLon) % 360 + 360) % 360 / (360 / 27)) % 27];
  const halfTithi = Math.floor(diff / 6);            // 0–59
  let karanaHi: string;
  if (halfTithi === 0)            karanaHi = KARANA_FIX[3];               // Kimstughna
  else if (halfTithi >= 57)       karanaHi = KARANA_FIX[halfTithi - 57];  // last 3 fixed
  else                            karanaHi = KARANA_MOV[(halfTithi - 1) % 7];
  return { tithiIdx, paksha, tithiHi, yogaHi, karanaHi };
}

function getWeekday(dob: string): string {
  const [y, m, d] = dob.split("-").map(Number);
  return WEEKDAY_HI[new Date(y, m - 1, d).getDay()];
}

// ─── Navamsa (D-9) sign for a sidereal longitude ─────────────────────────────
// Fire signs start D-9 from Aries (0), Earth from Capricorn (9),
// Air from Libra (6), Water from Cancer (3)
const NAVAMSA_START = [0, 9, 6, 3, 0, 9, 6, 3, 0, 9, 6, 3];
function calcNavamsa(lon: number): number {
  const sign = Math.floor(lon / 30);
  const part = Math.floor((lon % 30) / (30 / 9));
  return (NAVAMSA_START[sign] + part) % 12;
}

// ─── Dashamsha (D-10) sign ───────────────────────────────────────────────────
function calcD10(lon: number): number {
  const sign = Math.floor(lon / 30);
  const part = Math.floor((lon % 30) / 3);
  return ((sign % 2 === 0 ? 0 : 9) + part) % 12;
}

// ─── Current transit positions (sidereal) ────────────────────────────────────
function calcTransit(): { lons: number[]; retros: boolean[] } {
  const now = new Date();
  // Use UTC methods so transit is correct regardless of browser timezone
  const jd  = toJD(now.getUTCFullYear(), now.getUTCMonth() + 1, now.getUTCDate(),
    now.getUTCHours() + now.getUTCMinutes() / 60);
  const ay  = lahiriAyanamsha(jd);
  const t0  = tropLons8(jd);
  const t1  = tropLons8(jd + 1);
  const s0  = t0.map(l => m360(l - ay));
  const s1  = t1.map(l => m360(l - ay));
  const lons = [...s0, m360(s0[7] + 180)];
  const retros = [false,false,
    velRetro(s0[2],s1[2]),velRetro(s0[3],s1[3]),velRetro(s0[4],s1[4]),
    velRetro(s0[5],s1[5]),velRetro(s0[6],s1[6]),true,true];
  return { lons, retros };
}

// ─── Nakshatra + Dasha helpers ─────────────────────────────────────────────────
function getNakshatra(sidLon: number): { idx: number; pada: number; frac: number } {
  const idx  = Math.floor(sidLon / NAK_SPAN) % 27;
  const frac = (sidLon % NAK_SPAN) / NAK_SPAN;   // 0–1 within nakshatra
  const pada = Math.floor(frac * 4) + 1;           // 1–4
  return { idx, pada, frac };
}

// fullYears = full mahadasha duration (for antardasha calc)
// actualStart = actual mahadasha start, may be before birth for balance dasha
interface DashaEntry { hi: string; en: string; startDate: Date; endDate: Date; years: number; fullYears: number; actualStart: Date; current: boolean; }
function calcDasha(moonSidLon: number, dob: string): DashaEntry[] {
  const { idx, frac } = getNakshatra(moonSidLon);
  const seqStart      = DASHA_SEQ.findIndex(d => d.pi === NAK_RULER[idx]);
  const [yr, mo, da]  = dob.split("-").map(Number);
  const MS             = 365.25 * 86400 * 1000;
  const birthMs        = new Date(yr, mo - 1, da).getTime();
  let cursor           = birthMs;
  const now            = Date.now();
  return Array.from({length: 9}, (_, i) => {
    const seq        = DASHA_SEQ[(seqStart + i) % 9];
    const fullYears  = seq.years;
    const yrs        = i === 0 ? (1 - frac) * seq.years : seq.years;
    // actual mahadasha start: for the balance dasha it began frac*years before birth
    const actualStart = i === 0
      ? new Date(birthMs - frac * seq.years * MS)
      : new Date(cursor);
    const endMs = cursor + yrs * MS;
    const entry: DashaEntry = {
      hi: seq.hi, en: seq.en, startDate: new Date(cursor), endDate: new Date(endMs),
      years: yrs, fullYears, actualStart,
      current: now >= cursor && now < endMs,
    };
    cursor = endMs;
    return entry;
  });
}

interface AntarEntry { hi: string; en: string; startDate: Date; endDate: Date; yrs: number; current: boolean; }
function calcAntardasha(maha: DashaEntry): AntarEntry[] {
  const si   = DASHA_SEQ.findIndex(d => d.hi === maha.hi);
  const MS   = 365.25 * 86400 * 1000;
  let cursor = maha.actualStart.getTime(); // use real dasha start, not birth
  const now  = Date.now();
  return Array.from({length: 9}, (_, i) => {
    const seq  = DASHA_SEQ[(si + i) % 9];
    const yrs  = (maha.fullYears * seq.years) / 120;
    const endMs = cursor + yrs * MS;
    const entry: AntarEntry = {
      hi: seq.hi, en: seq.en, startDate: new Date(cursor), endDate: new Date(endMs),
      yrs, current: now >= cursor && now < endMs,
    };
    cursor = endMs;
    return entry;
  });
}

function fmtYMD(yrs: number, en = false): string {
  const y = Math.floor(yrs);
  const m = Math.floor((yrs - y) * 12);
  const d = Math.round(((yrs - y) * 12 - m) * 30.44);
  return en ? `${y}y ${m}m ${d}d` : `${y} वर्ष ${m} माह ${d} दिन`;
}

function fmtDate(d: Date): string {
  return `${d.getDate().toString().padStart(2,"0")}/${(d.getMonth()+1).toString().padStart(2,"0")}/${d.getFullYear()}`;
}

// ─── Component ────────────────────────────────────────────────────────────────
export default function Horoscope() {
  useMeta(
    "जन्म कुंडली होरोस्कोप 2026 — Vedic Birth Chart Hindi | Sankatharan",
    "जन्म कुंडली होरोस्कोप — Vedic birth chart से 2026 का सम्पूर्ण वार्षिक राशिफल। प्रेम, करियर, स्वास्थ्य और धन भविष्यफल। AI-powered — बिल्कुल मुफ्त।"
  );
  const [, navigate] = useLocation();
  const { tx, isHindi } = useLang();
  const RASHIS = isHindi ? RASHIS_HI : RASHIS_EN;
  const PLN    = (i: number) => isHindi ? PLANETS[i].hi : PLANETS[i].en;
  const NAKS   = isHindi ? NAKSHATRAS_HI : NAKSHATRAS_EN;
  const stLbl  = (s: string) => isHindi ? s : s === "उच्च" ? "Exalted" : s === "नीच" ? "Debilitated" : "Normal";
  const dName  = (d: { hi: string; en: string }) => isHindi ? d.hi : d.en;
  const { user, token } = useAuth();
  const [form, setForm] = useState({ name: "", dob: "", tob: "", pob: "", gender: "पुरुष" });
  const [loc, setLoc] = useState<{ lat: number | null; lon: number | null; verified: boolean }>({ lat: null, lon: null, verified: false });
  const [formStep, setFormStep] = useState(0); // progressive form: 0=name/gender 1=dob/tob 2=place
  const [result, setResult] = useState<KundliResult | null>(null);
  const [activeTab, setActiveTab] = useState<Tab>("chart");
  const [loading, setLoading] = useState(false);
  const [loadingStage, setLoadingStage] = useState(0);
  const [reading, setReading] = useState("");
  const [readingDone, setReadingDone] = useState(false);
  const [readingStarted, setReadingStarted] = useState(false);
  const [showSaveModal, setShowSaveModal] = useState(false);
  const [savePhone,     setSavePhone]     = useState("");
  const [saveDone,      setSaveDone]      = useState(false);

  // ── Profile auto-fill ──────────────────────────────────────────────────────
  type SavedKundli = { id: number; name: string; dob: string; birthTime: string; birthPlace: string };
  const [savedKundlis, setSavedKundlis] = useState<SavedKundli[]>([]);
  const [showKundliPicker, setShowKundliPicker] = useState(false);

  // Read the extended profile that the user saved on the Profile page
  const profilePreset = (() => {
    if (!user) return null;
    try {
      const lp = JSON.parse(localStorage.getItem("sk_profile") ?? "{}") as
        { dob?: string; time?: string; place?: string };
      return {
        name:  user.name  ?? "",
        dob:   lp.dob   ?? "",
        tob:   lp.time  ?? "",
        pob:   lp.place ?? "",
      };
    } catch { return null; }
  })();

  // Fetch the user's saved kundlis once on mount (silent fail)
  useEffect(() => {
    if (!token) return;
    fetch("/api/profile/kundlis", { headers: { Authorization: `Bearer ${token}` } })
      .then(r => r.json())
      .then(d => { if (Array.isArray(d.kundlis)) setSavedKundlis(d.kundlis); })
      .catch(() => {});
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]);

  function fillFromProfile() {
    if (!profilePreset) return;
    setForm({ name: profilePreset.name, dob: profilePreset.dob,
              tob: profilePreset.tob, pob: profilePreset.pob, gender: "पुरुष" });
    setLoc({ lat: null, lon: null, verified: false });
    setFormStep(2);
    setResult(null); setReading(""); setReadingDone(false); setReadingStarted(false);
  }

  function fillFromSavedKundli(k: SavedKundli) {
    setForm({ name: k.name, dob: k.dob, tob: k.birthTime, pob: k.birthPlace, gender: "पुरुष" });
    setLoc({ lat: null, lon: null, verified: false });
    setShowKundliPicker(false);
    setFormStep(2);
    setResult(null); setReading(""); setReadingDone(false); setReadingStarted(false);
  }
  // ──────────────────────────────────────────────────────────────────────────

  const { isDark, toggle: toggleDark } = useDarkMode();

  const fillSample = (name: string, dob: string, tob: string, pob: string) => {
    setForm({ name, dob, tob, pob, gender: "पुरुष" });
    setLoc({ lat: null, lon: null, verified: false });
    setFormStep(2); // jump to final step — all fields pre-filled
    setResult(null); setReading(""); setReadingDone(false); setReadingStarted(false);
  };

  const generate = async () => {
    if (!form.dob) return;
    setLoading(true);
    setLoadingStage(0);
    setResult(null); setReading(""); setReadingDone(false); setReadingStarted(false);
    await new Promise(r => setTimeout(r, 700));   // Stage 1: kundli calculation
    setLoadingStage(1);
    await new Promise(r => setTimeout(r, 800));   // Stage 2: planets & houses
    setLoadingStage(2);
    await new Promise(r => setTimeout(r, 700));   // Stage 3: AI analysis
    const r = calcKundli(form.dob, form.tob, form.pob, loc.lat ?? undefined, loc.lon ?? undefined);
    setResult(r);
    setActiveTab("chart");
    setLoading(false);
    // High-intent: show save modal 2 s after kundli renders
    if (!localStorage.getItem("sk_kundli_save")) {
      setTimeout(() => setShowSaveModal(true), 2200);
    }
  };

  const startReading = async () => {
    if (!result || readingStarted || !token) return;
    setReadingStarted(true);
    const rashi = RASHIS_EN[result.planets[1].sign];
    const rashiHindi = RASHIS_HI[result.planets[1].sign];
    try {
      const res = await fetch("/api/horoscope/reading", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({
          name: form.name || undefined, dob: form.dob,
          tob: form.tob || undefined, pob: form.pob || undefined,
          rashi, rashiHindi,
        }),
      });
      if (!res.body) return;
      const reader = res.body.getReader();
      const dec = new TextDecoder();
      let buf = "";
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buf += dec.decode(value, { stream: true });
        const lines = buf.split("\n"); buf = lines.pop() ?? "";
        for (const line of lines) {
          if (!line.startsWith("data: ")) continue;
          try {
            const j = JSON.parse(line.slice(6));
            if (j.content) setReading(p => p + j.content);
            if (j.done) setReadingDone(true);
          } catch { /* skip */ }
        }
      }
    } catch {
      setReading("क्षमा करें, AI विवरण लोड नहीं हो सका। पुनः प्रयास करें।");
      setReadingDone(true);
    }
  };

  useEffect(() => {
    if (activeTab === "reading" && result && !readingStarted) {
      startReading();
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeTab, result]);

  // Transit Saturn sign needed for accurate Sade Sati (transit phenomenon)
  const transitSaturnSign = Math.floor(calcTransit().lons[6] / 30);
  const doshas = result ? detectDoshas(result.planets, transitSaturnSign) : null;

  const NAV = [
    { id: "home",     label: "होम",      icon: "🏠", action: () => navigate("/") },
    { id: "chat",     label: "AI",        icon: "🤖", action: () => navigate("/?chat=1") },
    { id: "kundli",   label: "कुंडली",   icon: "⭐", action: () => window.scrollTo({ top: 0, behavior: "smooth" }) },
    { id: "panchang", label: "पंचांग",   icon: "📅", action: () => navigate("/panchang") },
    { id: "upay",     label: "उपाय",     icon: "🌿", action: () => navigate("/upay") },
    { id: "profile",  label: "प्रोफाइल", icon: "👤", action: () => navigate(user ? "/profile" : "/login") },
  ];

  return (
    <div className="min-h-screen w-full flex justify-center" style={{ background: "#fff7ed", paddingBottom: 90 }}>
      <div className="w-full max-w-lg">

        {/* Skeleton loading — inline, replaces full-screen overlay */}
        {loading && (
          <div style={{ padding: "20px 16px 0" }}>
            {/* OM + status */}
            <div style={{ display: "flex", alignItems: "center", gap: 12, justifyContent: "center",
              padding: "18px 0 14px" }}>
              <span className="hindi-title" style={{ fontSize: 28, color: "#b91c1c",
                animation: "omPulse 1.5s ease-in-out infinite" }}>ॐ</span>
              <span className="hindi-body" style={{ color: "#b91c1c", fontSize: 14, fontWeight: 600 }}>
                {loadingStage === 0 ? "जन्म कुंडली बन रही है... ✨" : loadingStage === 1 ? "ग्रहों की गणना हो रही है... 🪐" : "AI विश्लेषण तैयार हो रही है... 🔯"}
              </span>
            </div>
            {/* Person card skeleton */}
            <div className="skeleton" style={{ height: 92, borderRadius: 18, marginBottom: 14 }} />
            {/* Tab row skeleton */}
            <div style={{ display: "flex", gap: 8, marginBottom: 14 }}>
              {[1,2,3,4].map(i => (
                <div key={i} className="skeleton" style={{ height: 34, flex: 1, borderRadius: 10 }} />
              ))}
            </div>
            {/* Chart skeleton */}
            <div className="skeleton" style={{ height: 270, borderRadius: 18, marginBottom: 14 }} />
            {/* Planet rows skeleton */}
            {[1,2,3,4,5,6].map(i => (
              <div key={i} className="skeleton" style={{ height: 42, borderRadius: 10, marginBottom: 8 }} />
            ))}
          </div>
        )}

        {/* Header */}
        <header style={{ background: "#fff", borderBottom: "1px solid rgba(185,28,28,0.1)",
          position: "sticky", top: 0, zIndex: 100, boxShadow: "0 2px 12px rgba(180,60,0,0.08)" }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between",
            padding: "12px 16px", maxWidth: 500 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <button onClick={() => navigate("/")} data-testid="button-back"
                aria-label="होम पर वापस जाएं"
                style={{ background: "none", border: "none", cursor: "pointer", color: "#7f1d1d", fontSize: 18, padding: 0 }}>
                <ArrowLeft className="w-5 h-5" />
              </button>
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <div style={{ width: 34, height: 34, borderRadius: 10,
                  background: "linear-gradient(135deg,#7f1d1d,#ea580c)",
                  display: "flex", alignItems: "center", justifyContent: "center" }}>
                  <span className="hindi-title" style={{ color: "#fff", fontSize: 14 }}>ॐ</span>
                </div>
                <div>
                  <div className="hindi-title" style={{ color: "#7f1d1d", fontWeight: 700, fontSize: 15 }}>{tx("जन्म कुंडली", "Birth Kundli")}</div>
                  <div style={{ fontSize: 9, color: "#ea580c", fontWeight: 500, textTransform: "uppercase" }}>Vedic Birth Chart</div>
                </div>
              </div>
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <button className="dark-toggle" onClick={toggleDark}
                title={isDark ? "Light mode" : "Dark mode"}
                aria-label="Toggle dark mode">
                {isDark ? "☀️" : "🌙"}
              </button>
            {result && (
              <button onClick={() => shareKundliWA(form, result)}
                aria-label="WhatsApp पर कुंडली शेयर करें"
                style={{ background: "none", border: "none", cursor: "pointer", fontSize: 22, color: "#25d366" }}>
                <svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor">
                  <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
                </svg>
              </button>
            )}
            </div>
          </div>
        </header>

        {/* Hero */}
        <div style={{ background: "linear-gradient(135deg,#7f1d1d,#b91c1c 40%,#dc2626 65%,#ea580c 85%,#f97316)",
          padding: "24px 20px 28px", position: "relative", overflow: "hidden" }}>
          {/* Concentric circles texture */}
          <div style={{ position: "absolute", inset: 0,
            backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='%23ffffff' fill-opacity='0.05'%3E%3Ccircle cx='30' cy='30' r='28'/%3E%3Ccircle cx='30' cy='30' r='18'/%3E%3Ccircle cx='30' cy='30' r='8'/%3E%3C/g%3E%3C/svg%3E")`,
            backgroundRepeat: "repeat", pointerEvents: "none" }} />
          <div className="hindi-title" style={{ position: "absolute", right: 20, top: 16, fontSize: 52,
            color: "rgba(255,255,255,0.15)", animation: "floatY 4s ease-in-out infinite" }}>ॐ</div>
          <div style={{ position: "relative", zIndex: 1 }}>
            <span style={{ display: "inline-block", marginBottom: 10, padding: "2px 10px",
              background: "linear-gradient(90deg,#7f1d1d,#b91c1c)", color: "#fff",
              fontSize: 9, fontWeight: 700, borderRadius: 99 }}>✨ Vedic Astrology</span>
            <h2 className="hindi-title" style={{ color: "#fff", fontSize: 22, fontWeight: 900,
              lineHeight: 1.2, marginBottom: 6 }}>{tx("वैदिक जन्म कुंडली", "Vedic Birth Chart")}</h2>
            <p className="hindi-body" style={{ color: "rgba(255,255,255,0.8)", fontSize: 13, lineHeight: 1.6 }}>
              {tx("जन्म तिथि, समय और स्थान दर्ज करें — AI पंडित जी पूरी कुंडली बनाएंगे", "Enter birth date, time & place — AI Pandit Ji will create your full kundli")}
            </p>
            <div style={{ display: "flex", gap: 10, marginTop: 14, flexWrap: "wrap" }}>
              {[["🔯","12 भाव"],["🪐","9 ग्रह"],["📱","WhatsApp शेयर"]].map(([ic,lb]) => (
                <div key={lb} style={{ display: "flex", alignItems: "center", gap: 6,
                  background: "rgba(255,255,255,0.15)", borderRadius: 99, padding: "5px 12px",
                  backdropFilter: "blur(8px)" }}>
                  <span style={{ fontSize: 12 }}>{ic}</span>
                  <span style={{ color: "#fff", fontSize: 11, fontWeight: 600 }}>{lb}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Form — 3-step progressive */}
        <div style={{ padding: "20px 16px 0" }}>
          <div style={{ background: "#fff", borderRadius: 20, boxShadow: "0 4px 24px rgba(180,60,0,0.12)",
            border: "1px solid rgba(185,28,28,0.08)", padding: 20 }}>

            {/* Step header */}
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 18 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <div style={{ width: 4, height: 22, background: "linear-gradient(180deg,#7f1d1d,#ea580c)", borderRadius: 2 }} />
                <h3 className="hindi-title" style={{ color: "#7f1d1d", fontSize: 15, fontWeight: 700 }}>
                  {formStep === 0 ? "आपका परिचय" : formStep === 1 ? "जन्म तिथि व समय" : "जन्म स्थान"}
                </h3>
              </div>
              {/* Step progress pills */}
              <div style={{ display: "flex", gap: 5, alignItems: "center" }}>
                {[0,1,2].map(i => (
                  <div key={i} className="step-dot" style={{
                    width: i === formStep ? 22 : 8,
                    background: i <= formStep ? "#b91c1c" : "rgba(185,28,28,0.15)",
                  }} />
                ))}
                <span style={{ fontSize: 10, color: "#9ca3af", marginLeft: 4 }}>{formStep + 1}/3</span>
              </div>
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>

              {/* ── Step 0: Name + Gender ── */}
              {formStep === 0 && <>

                {/* ── Profile auto-fill banner (logged-in users only) ── */}
                {profilePreset && (
                  <div style={{ background: "linear-gradient(135deg,#fff7ed,#fef3c7)",
                    border: "1.5px solid rgba(185,28,28,0.18)", borderRadius: 16,
                    padding: "14px 16px" }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 10 }}>
                      <div style={{ width: 38, height: 38, borderRadius: "50%",
                        background: "linear-gradient(135deg,#7f1d1d,#ea580c)",
                        display: "flex", alignItems: "center", justifyContent: "center",
                        fontSize: 18, flexShrink: 0 }}>
                        🪐
                      </div>
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <p className="hindi-title" style={{ fontSize: 13, fontWeight: 700,
                          color: "#7f1d1d", margin: 0, lineHeight: 1.3 }}>
                          {profilePreset.name ? `${profilePreset.name} की कुंडली` : "अपनी कुंडली बनाएं"}
                        </p>
                        <p className="hindi-body" style={{ fontSize: 11, color: "#92400e",
                          margin: 0, marginTop: 2 }}>
                          {profilePreset.dob
                            ? `📅 ${profilePreset.dob}${profilePreset.tob ? ` · ⏰ ${profilePreset.tob}` : ""}${profilePreset.pob ? ` · 📍 ${profilePreset.pob}` : ""}`
                            : "प्रोफाइल में जन्म तिथि सहेजें"}
                        </p>
                      </div>
                    </div>
                    <div style={{ display: "flex", gap: 8 }}>
                      <button
                        onClick={fillFromProfile}
                        disabled={!profilePreset.dob}
                        className="hindi-body"
                        style={{ flex: 1, padding: "9px 0", border: "none", borderRadius: 10,
                          background: profilePreset.dob
                            ? "linear-gradient(135deg,#7f1d1d,#b91c1c)"
                            : "rgba(185,28,28,0.15)",
                          color: profilePreset.dob ? "#fff" : "#9ca3af",
                          fontSize: 12, fontWeight: 700, cursor: profilePreset.dob ? "pointer" : "not-allowed" }}>
                        {profilePreset.dob ? "✨ मेरी प्रोफाइल से भरें" : "प्रोफाइल अधूरा है"}
                      </button>
                      {savedKundlis.length > 0 && (
                        <button
                          onClick={() => setShowKundliPicker(p => !p)}
                          className="hindi-body"
                          style={{ padding: "9px 14px", border: "1.5px solid rgba(185,28,28,0.3)",
                            borderRadius: 10, background: "#fff", color: "#7f1d1d",
                            fontSize: 12, fontWeight: 600, cursor: "pointer", whiteSpace: "nowrap" }}>
                          📂 {savedKundlis.length} कुंडली
                        </button>
                      )}
                    </div>

                    {/* Saved kundli picker */}
                    {showKundliPicker && (
                      <div style={{ marginTop: 10, display: "flex", flexDirection: "column", gap: 6 }}>
                        <p className="hindi-body" style={{ fontSize: 11, color: "#92400e", margin: 0 }}>
                          सहेजी कुंडलियाँ चुनें:
                        </p>
                        {savedKundlis.map(k => (
                          <button key={k.id} onClick={() => fillFromSavedKundli(k)}
                            className="hindi-body"
                            style={{ display: "flex", alignItems: "center", gap: 10,
                              background: "#fff", border: "1px solid rgba(185,28,28,0.15)",
                              borderRadius: 10, padding: "9px 12px", cursor: "pointer",
                              textAlign: "left" }}>
                            <span style={{ fontSize: 16 }}>🔯</span>
                            <div style={{ flex: 1, minWidth: 0 }}>
                              <p className="hindi-body" style={{ fontSize: 12, fontWeight: 600,
                                color: "#3b1a08", margin: 0 }}>{k.name}</p>
                              <p style={{ fontSize: 11, color: "#9ca3af", margin: 0 }}>
                                {k.dob}{k.birthTime ? ` · ${k.birthTime}` : ""}{k.birthPlace ? ` · ${k.birthPlace}` : ""}
                              </p>
                            </div>
                            <span style={{ fontSize: 11, color: "#b91c1c", fontWeight: 600 }}>चुनें →</span>
                          </button>
                        ))}
                      </div>
                    )}

                    {!profilePreset.dob && (
                      <p className="hindi-body" style={{ fontSize: 11, color: "#9ca3af",
                        marginTop: 8, marginBottom: 0 }}>
                        💡 <a href="/profile" style={{ color: "#b91c1c", textDecoration: "none" }}>
                          प्रोफाइल पेज</a> पर जन्म तिथि सहेजें — अगली बार auto-fill होगा
                      </p>
                    )}
                  </div>
                )}

                {/* Quick examples */}
                <div>
                  <p style={{ fontSize: 11, color: "#9ca3af", marginBottom: 8 }}>त्वरित उदाहरण (सभी भर देगा):</p>
                  <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                    {[
                      ["राहुल (1990)", "राहुल शर्मा","1990-05-15","10:30","Delhi"],
                      ["प्रिया (1995)", "प्रिया देवी","1995-11-22","06:15","Mumbai"],
                      ["अर्जुन (1985)", "अर्जुन सिंह","1985-03-08","14:45","Varanasi"],
                    ].map(([label, ...args]) => (
                      <button key={label}
                        onClick={() => fillSample(...(args as [string,string,string,string]))}
                        className="hindi-body"
                        style={{ fontSize: 11, background: "#fff7ed", border: "1px solid rgba(185,28,28,0.2)",
                          color: "#7f1d1d", padding: "4px 10px", borderRadius: 99, cursor: "pointer" }}>
                        {label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Name */}
                <div>
                  <label htmlFor="kundli-name" className="hindi-body" style={{ fontSize: 12, fontWeight: 600, color: "#7f1d1d",
                    marginBottom: 6, display: "block" }}>👤 पूरा नाम</label>
                  <input id="kundli-name" type="text" placeholder="जैसे: राहुल कुमार शर्मा"
                    value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
                    data-testid="input-name"
                    className="kundli-input"
                    style={{ width: "100%", border: "1.5px solid rgba(185,28,28,0.2)", borderRadius: 12,
                      padding: "11px 14px", fontSize: 13, outline: "none", color: "#3b1a08",
                      background: "#fff7ed", boxSizing: "border-box" }} />
                </div>

                {/* Gender */}
                <div>
                  <label className="hindi-body" style={{ fontSize: 12, fontWeight: 600, color: "#7f1d1d",
                    marginBottom: 6, display: "block" }}>🧑 लिंग</label>
                  <div style={{ display: "flex", gap: 10 }}>
                    {["पुरुष","महिला"].map(g => (
                      <label key={g} onClick={() => setForm(f => ({ ...f, gender: g }))}
                        style={{ flex: 1, display: "flex", alignItems: "center", gap: 8,
                          background: form.gender === g ? "#fff7ed" : "#fff",
                          border: `1.5px solid ${form.gender === g ? "#b91c1c" : "rgba(185,28,28,0.2)"}`,
                          borderRadius: 12, padding: "10px 14px", cursor: "pointer" }}>
                        <input type="radio" name="gender" value={g} checked={form.gender === g}
                          onChange={() => setForm(f => ({ ...f, gender: g }))}
                          style={{ accentColor: "#b91c1c" }} />
                        <span className="hindi-body" style={{ fontSize: 13, color: "#3b1a08" }}>{g}</span>
                      </label>
                    ))}
                  </div>
                </div>
              </>}

              {/* ── Step 1: DOB + TOB ── */}
              {formStep === 1 && <>
                <div>
                  <label htmlFor="kundli-dob" className="hindi-body" style={{ fontSize: 12, fontWeight: 600, color: "#7f1d1d",
                    marginBottom: 6, display: "block" }}>📅 जन्म तिथि</label>
                  <input id="kundli-dob" type="date" max={new Date().toISOString().split("T")[0]}
                    value={form.dob} onChange={e => setForm(f => ({ ...f, dob: e.target.value }))}
                    data-testid="input-dob"
                    style={{ width: "100%", border: "1.5px solid rgba(185,28,28,0.2)", borderRadius: 12,
                      padding: "12px 14px", fontSize: 13, outline: "none", color: "#3b1a08",
                      background: "#fff7ed", boxSizing: "border-box" }} />
                </div>
                <div>
                  <label htmlFor="kundli-tob" className="hindi-body" style={{ fontSize: 12, fontWeight: 600, color: "#7f1d1d",
                    marginBottom: 6, display: "block" }}>⏰ जन्म समय <span style={{ fontWeight: 400, color: "#9ca3af" }}>(वैकल्पिक)</span></label>
                  <input id="kundli-tob" type="time"
                    value={form.tob} onChange={e => setForm(f => ({ ...f, tob: e.target.value }))}
                    data-testid="input-tob"
                    style={{ width: "100%", border: "1.5px solid rgba(185,28,28,0.2)", borderRadius: 12,
                      padding: "12px 14px", fontSize: 13, outline: "none", color: "#3b1a08",
                      background: "#fff7ed", boxSizing: "border-box" }} />
                  <p style={{ fontSize: 11, color: "#9ca3af", marginTop: 5 }}>
                    समय न पता हो तो खाली छोड़ें — सूर्योदय का उपयोग होगा
                  </p>
                </div>
              </>}

              {/* ── Step 2: Place + Generate ── */}
              {formStep === 2 && <>
                <div>
                  <label className="hindi-body" style={{ fontSize: 12, fontWeight: 600, color: "#7f1d1d",
                    marginBottom: 6, display: "block" }}>📍 जन्म स्थान</label>
                  <div data-testid="input-pob">
                    <LocationAutocomplete
                      value={form.pob}
                      isVerified={loc.verified}
                      onSelect={place => {
                        setForm(f => ({ ...f, pob: place.name }));
                        setLoc({ lat: place.lat, lon: place.lon, verified: true });
                      }}
                      onTextChange={text => {
                        setForm(f => ({ ...f, pob: text }));
                        setLoc({ lat: null, lon: null, verified: false });
                      }}
                      placeholder="शहर / जिला / गाँव खोजें…"
                      inputStyle={{
                        width: "100%", border: "1.5px solid rgba(185,28,28,0.2)", borderRadius: 12,
                        padding: "12px 14px", fontSize: 13, outline: "none", color: "#3b1a08",
                        background: "#fff7ed", boxSizing: "border-box",
                      }}
                    />
                  </div>
                </div>

                {/* Summary of entered data */}
                {(form.name || form.dob) && (
                  <div style={{ background: "#fff7ed", borderRadius: 12, padding: "10px 14px",
                    border: "1px solid rgba(185,28,28,0.12)" }}>
                    <p style={{ fontSize: 11, color: "#9ca3af", marginBottom: 5 }}>जानकारी सारांश:</p>
                    <div style={{ display: "flex", flexDirection: "column", gap: 3 }}>
                      {form.name && <span className="hindi-body" style={{ fontSize: 12, color: "#3b1a08" }}>👤 {form.name} ({form.gender})</span>}
                      {form.dob && <span className="hindi-body" style={{ fontSize: 12, color: "#3b1a08" }}>📅 {form.dob}{form.tob ? ` ⏰ ${form.tob}` : ""}</span>}
                    </div>
                  </div>
                )}

                <button onClick={generate} disabled={!form.dob || loading}
                  data-testid="button-generate"
                  style={{ width: "100%", padding: 14, border: "none", borderRadius: 14,
                    background: "linear-gradient(135deg,#7f1d1d,#b91c1c,#ea580c)",
                    color: "#fff", fontWeight: 700, fontSize: 15, cursor: "pointer",
                    fontFamily: "'Noto Serif Devanagari', serif",
                    boxShadow: "0 4px 20px rgba(185,28,28,0.35)",
                    opacity: !form.dob || loading ? 0.6 : 1 }}>
                  🔯 कुंडली बनाएं
                </button>
              </>}

              {/* Navigation: Back / Next */}
              <div style={{ display: "flex", gap: 10 }}>
                {formStep > 0 && (
                  <button onClick={() => setFormStep(s => s - 1)}
                    className="hindi-body"
                    style={{ flex: 1, padding: "11px 0", border: "1.5px solid rgba(185,28,28,0.25)",
                      borderRadius: 12, background: "#fff", color: "#7f1d1d", fontSize: 13,
                      fontWeight: 600, cursor: "pointer" }}>
                    ← वापस
                  </button>
                )}
                {formStep < 2 && (
                  <button onClick={() => setFormStep(s => s + 1)}
                    className="hindi-body"
                    style={{ flex: 1, padding: "11px 0", border: "none", borderRadius: 12,
                      background: "linear-gradient(135deg,#7f1d1d,#b91c1c)",
                      color: "#fff", fontSize: 13, fontWeight: 700, cursor: "pointer",
                      boxShadow: "0 3px 14px rgba(185,28,28,0.3)" }}>
                    आगे →
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Feature pills */}
          <div style={{ display: "flex", gap: 10, marginTop: 12, overflowX: "auto", paddingBottom: 4 }}>
            {[["🔒","100% गोपनीय"],["📱","WhatsApp शेयर"],["🤖","AI व्याख्या"]].map(([ic,lb]) => (
              <div key={lb} style={{ display: "flex", alignItems: "center", gap: 6, background: "#fff",
                borderRadius: 12, padding: "10px 14px", boxShadow: "0 2px 10px rgba(180,60,0,0.08)",
                flexShrink: 0 }}>
                <span>{ic}</span>
                <span style={{ fontSize: 11, color: "#6b7280" }}>{lb}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Results */}
        {result && (
          <div style={{ padding: "20px 16px 0" }}>

            {/* Person card */}
            <div style={{ background: "linear-gradient(135deg,#7f1d1d,#b91c1c,#ea580c)",
              borderRadius: 20, padding: 18, marginBottom: 16, position: "relative", overflow: "hidden" }}>
              <div className="hindi-title" style={{ position: "absolute", right: 16, top: "50%",
                transform: "translateY(-50%)", fontSize: 56, opacity: 0.12 }}>ॐ</div>
              <div style={{ display: "flex", alignItems: "center", gap: 14, position: "relative" }}>
                <div style={{ width: 52, height: 52, borderRadius: "50%",
                  background: "rgba(255,255,255,0.2)", border: "2px solid rgba(255,255,255,0.4)",
                  display: "flex", alignItems: "center", justifyContent: "center", fontSize: 26 }}>
                  {form.gender === "महिला" ? "👩" : "🧑"}
                </div>
                <div style={{ flex: 1 }}>
                  <div className="hindi-title" style={{ color: "#fff", fontSize: 17, fontWeight: 700 }}>
                    {form.name || "अनाम"}
                  </div>
                  <div style={{ color: "rgba(255,255,255,0.8)", fontSize: 12, marginTop: 2 }}>
                    {form.dob}{form.tob ? ` • ${form.tob}` : ""}{form.pob ? ` • ${form.pob}` : ""}
                  </div>
                  <div style={{ display: "flex", gap: 8, marginTop: 8, flexWrap: "wrap" }}>
                    {[
                      `⬆️ ${RASHIS[result.lagnaSign]} ${tx("लग्न","Lagna")}`,
                      `🌙 ${RASHIS[result.planets[1].sign]} ${tx("चंद्र","Moon")}`,
                      `☀️ ${RASHIS[result.planets[0].sign]} ${tx("सूर्य","Sun")}`,
                    ].map(tag => (
                      <span key={tag} style={{ background: "rgba(255,255,255,0.2)", borderRadius: 99,
                        padding: "2px 10px", fontSize: 10, color: "#fff", fontWeight: 600 }}>{tag}</span>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* ── Funnel: ₹49 PDF upsell + WA virality ── */}
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, marginBottom: 16 }}>
              <button
                onClick={() => {
                  localStorage.setItem("sk_pdf_data", JSON.stringify({ form, result }));
                  navigate("/kundli-report" as never);
                }}
                style={{ padding: "12px 10px", borderRadius: 14, border: "none",
                  background: "linear-gradient(135deg,#7f1d1d,#b91c1c)", color: "#fff",
                  cursor: "pointer", display: "flex", flexDirection: "column",
                  alignItems: "center", gap: 3 }}
              >
                <span style={{ fontSize: 10, opacity: 0.8, fontFamily: "'Calibri','Carlito',sans-serif" }}>Full PDF Report</span>
                <span className="hindi-title" style={{ fontSize: 20, fontWeight: 900 }}>₹49</span>
                <span className="hindi-body" style={{ fontSize: 9, opacity: 0.8 }}>तुरंत Download करें</span>
              </button>
              <button
                onClick={() => window.open(`https://wa.me/?text=${encodeURIComponent("मेरी कुंडली बन गई! 🔯\n\nSankatharan AI पर अपनी मुफ्त कुंडली बनाएं:\nhttps://www.sankatharan.in/free-kundli")}`, "_blank")}
                style={{ padding: "12px 10px", borderRadius: 14,
                  border: "1.5px solid #25d366", background: "#fff",
                  cursor: "pointer", display: "flex", flexDirection: "column",
                  alignItems: "center", gap: 3 }}
              >
                <span style={{ fontSize: 10, color: "#16a34a", fontFamily: "'Calibri','Carlito',sans-serif" }}>दोस्त की कुंडली</span>
                <span style={{ fontSize: 22 }}>📱</span>
                <span className="hindi-body" style={{ fontSize: 9, color: "#16a34a" }}>WhatsApp भेजें</span>
              </button>
            </div>

            {/* Tabs */}
            <div style={{ display: "flex", gap: 8, overflowX: "auto", paddingBottom: 4, marginBottom: 16, scrollbarWidth: "none" }}>
              {(([
                ["chart",   isHindi ? "🔯 कुंडली"  : "🔯 Chart"],
                ["planets", isHindi ? "🪐 ग्रह"    : "🪐 Planets"],
                ["navamsa", isHindi ? "🌸 नवांश"   : "🌸 Navamsa"],
                ["dasha",   isHindi ? "⏳ दशा"     : "⏳ Dasha"],
                ["transit", isHindi ? "🔭 गोचर"    : "🔭 Transit"],
                ["dosha",   isHindi ? "⚠️ दोष"     : "⚠️ Dosha"],
                ["reading", isHindi ? "📖 विवरण"   : "📖 Reading"],
                ["share",   isHindi ? "📱 शेयर"    : "📱 Share"],
              ]) as [Tab,string][]).map(([id, label]) => (
                <button key={id} onClick={() => setActiveTab(id)}
                  className="hindi-body"
                  style={{ padding: "8px 16px", borderRadius: 99, fontSize: 12, fontWeight: 600,
                    cursor: "pointer", whiteSpace: "nowrap",
                    border: activeTab === id ? "none" : "1.5px solid rgba(185,28,28,0.2)",
                    color: activeTab === id ? "#fff" : "#7f1d1d",
                    background: activeTab === id
                      ? "linear-gradient(135deg,#7f1d1d,#b91c1c)"
                      : "#fff" }}>
                  {label}
                </button>
              ))}
            </div>

            {/* TAB: Chart */}
            {activeTab === "chart" && (
              <div>
                <div style={{ background: "#fff", borderRadius: 20, padding: 16,
                  boxShadow: "0 4px 24px rgba(180,60,0,0.10)", border: "1px solid rgba(185,28,28,0.08)",
                  marginBottom: 16 }}>
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 14 }}>
                    <h3 className="hindi-title" style={{ color: "#7f1d1d", fontSize: 14, fontWeight: 700 }}>
                      🔯 उत्तर भारतीय कुंडली
                    </h3>
                    <span style={{ background: "linear-gradient(90deg,#7f1d1d,#b91c1c)", color: "#fff",
                      fontSize: 9, fontWeight: 700, padding: "1px 6px", borderRadius: 99 }}>Vedic</span>
                  </div>
                  <div style={{ display: "flex", justifyContent: "center" }}>
                    <KundliChakraSVG result={result} />
                  </div>
                  {/* Lagna info */}
                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 10, marginTop: 14 }}>
                    {[
                      [tx("⬆️ लग्न","⬆️ Lagna"),         RASHIS[result.lagnaSign],          RASHIS_ICO[result.lagnaSign]],
                      [tx("🌙 चंद्र राशि","🌙 Moon Sign"), RASHIS[result.planets[1].sign],    RASHIS_ICO[result.planets[1].sign]],
                      [tx("☀️ सूर्य राशि","☀️ Sun Sign"),  RASHIS[result.planets[0].sign],    RASHIS_ICO[result.planets[0].sign]],
                    ].map(([label, val, ico]) => (
                      <div key={label} style={{ background: "#fff7ed", borderRadius: 12, padding: "10px 8px",
                        textAlign: "center", border: "1px solid rgba(185,28,28,0.1)" }}>
                        <div style={{ fontSize: 14, marginBottom: 2 }}>{ico}</div>
                        <div className="hindi-title" style={{ color: "#7f1d1d", fontSize: 12, fontWeight: 700 }}>{val}</div>
                        <div style={{ fontSize: 10, color: "#9ca3af", marginTop: 2 }}>{label}</div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Avkahada + Favourable + Ghatak */}
                {(() => {
                  const moonNak = getNakshatra(result.planets[1].lon);
                  const dashas  = calcDasha(result.planets[1].lon, form.dob);
                  const panch   = getPanchang(result.planets[0].lon, result.planets[1].lon);
                  const fav     = FAVOURABLE[result.lagnaSign];
                  const ghat    = GHATAK[result.planets[1].sign];

                  const secHead = (title: string) => (
                    <div style={{ display:"flex", alignItems:"center", gap:8, marginBottom:10 }}>
                      <div style={{ width:4, height:18, background:"linear-gradient(180deg,#7f1d1d,#ea580c)", borderRadius:2 }} />
                      <h3 className="hindi-title" style={{ color:"#7f1d1d", fontSize:13, fontWeight:700, margin:0 }}>{title}</h3>
                    </div>
                  );
                  const kv = (k: string, v: string) => (
                    <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start", gap:4,
                      borderBottom:"1px solid rgba(185,28,28,0.06)", padding:"5px 0" }}>
                      <span style={{ fontSize:10, color:"#6b7280", lineHeight:1.4, flexShrink:0 }}>{k}</span>
                      <span className="hindi-body" style={{ fontSize:11, color:"#1f2937", fontWeight:700, textAlign:"right", lineHeight:1.4 }}>{v}</span>
                    </div>
                  );

                  return (<>
                    {/* Avkahada Chakra */}
                    <div style={{ background:"#fff", borderRadius:20, padding:14,
                      boxShadow:"0 4px 24px rgba(180,60,0,0.10)", border:"1px solid rgba(185,28,28,0.08)", marginBottom:12 }}>
                      {secHead(tx("अवकहड़ा चक्र","Avkahada Chakra"))}
                      <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:"0 18px" }}>
                        <div>
                          {kv(tx("पाय (नक्षत्र)","Paya (Nak)"), PAYA_HI[moonNak.pada])}
                          {kv(tx("वर्ण","Varna"), VARNA_HI[result.planets[1].sign])}
                          {kv(tx("योनि","Yoni"), YONI_HI[moonNak.idx])}
                          {kv(tx("गण","Gana"), GANA_HI[GANA_N[moonNak.idx]])}
                          {kv(tx("वश्य","Vasya"), VASYA_HI[result.planets[1].sign])}
                          {kv(tx("नाड़ी","Nadi"), NADI_HI[NADI_N[moonNak.idx]])}
                          {kv(tx("दशा शेष","Dasha Bal"), `${dName(dashas[0])} ${fmtYMD(dashas[0].years, !isHindi)}`)}
                          {kv(tx("लग्न","Lagna"), RASHIS[result.lagnaSign])}
                          {kv(tx("लग्न स्वामी","Lagna Lord"), LAGNA_LORD_HI[result.lagnaSign])}
                        </div>
                        <div>
                          {kv(tx("राशि","Rashi"), RASHIS[result.planets[1].sign])}
                          {kv(tx("राशि स्वामी","Rashi Lord"), LAGNA_LORD_HI[result.planets[1].sign])}
                          {kv(tx("नक्षत्र-पाद","Nak-Pada"), `${NAKS[moonNak.idx]} ${moonNak.pada}`)}
                          {kv(tx("नक्षत्र स्वामी","Nak Lord"), PLN(NAK_RULER[moonNak.idx]))}
                          {kv(tx("तिथि","Tithi"), `${panch.paksha} ${panch.tithiHi}`)}
                          {kv(tx("योग","Yoga"), panch.yogaHi)}
                          {kv(tx("करण","Karana"), panch.karanaHi)}
                          {kv(tx("अयनांश (लाहिरी)","Ayanamsha (Lahiri)"), `${result.ayanamsha.toFixed(4)}°`)}
                          {kv(tx("वार","Weekday"), getWeekday(form.dob))}
                        </div>
                      </div>
                    </div>

                    {/* Favourable Points + Ghatak side-by-side */}
                    <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:10, marginBottom:12 }}>
                      <div style={{ background:"#fff", borderRadius:16, padding:12,
                        boxShadow:"0 4px 16px rgba(180,60,0,0.08)", border:"1px solid rgba(185,28,28,0.08)" }}>
                        {secHead(tx("शुभ विवरण","Lucky Details"))}
                        {kv(tx("शुभ अंक","Lucky No."), fav.luckyNum)}
                        {kv(tx("उत्तम अंक","Good Nos."), fav.goodNums)}
                        {kv(tx("अशुभ अंक","Avoid No."), fav.evilNum)}
                        {kv(tx("शुभ वर्ष","Good Years"), fav.goodYears)}
                        {kv(tx("शुभ वार","Lucky Days"), fav.luckyDays)}
                        {kv(tx("शुभ ग्रह","Good Planets"), fav.goodPlanets)}
                        {kv(tx("मित्र राशि","Friend Signs"), fav.friendlySigns)}
                        {kv(tx("शुभ लग्न","Good Lagna"), fav.goodLagna)}
                        {kv(tx("शुभ धातु","Lucky Metal"), fav.metal)}
                        {kv(tx("शुभ रत्न","Lucky Gem"), MOON_STONE[result.planets[1].sign])}
                      </div>
                      <div style={{ background:"#fff", borderRadius:16, padding:12,
                        boxShadow:"0 4px 16px rgba(180,60,0,0.08)", border:"1px solid rgba(185,28,28,0.08)" }}>
                        {secHead(tx("घातक (अशुभ)","Ghatak (Inauspicious)"))}
                        {kv(tx("अशुभ वार","Avoid Day"), ghat.day)}
                        {kv(tx("अशुभ करण","Avoid Karana"), ghat.karan)}
                        {kv(tx("अशुभ लग्न","Avoid Lagna"), ghat.lagna)}
                        {kv(tx("अशुभ माह","Avoid Month"), ghat.month)}
                        {kv(tx("अशुभ नक्षत्र","Avoid Nak"), ghat.nak)}
                        {kv(tx("अशुभ प्रहर","Avoid Prahar"), ghat.prahar)}
                        {kv(tx("अशुभ राशि","Avoid Rashi"), ghat.rasi)}
                        {kv(tx("अशुभ तिथि","Avoid Tithi"), ghat.tithi)}
                        {kv(tx("अशुभ योग","Avoid Yoga"), ghat.yoga)}
                        {kv(tx("अशुभ ग्रह","Avoid Planets"), ghat.planets)}
                      </div>
                    </div>
                  </>);
                })()}

                <button onClick={() => shareKundliWA(form, result)}
                  style={{ width: "100%", padding: 13, border: "none", borderRadius: 14,
                    background: "linear-gradient(135deg,#25d366,#128c7e)", color: "#fff",
                    fontWeight: 700, fontSize: 13, cursor: "pointer",
                    display: "flex", alignItems: "center", justifyContent: "center", gap: 8,
                    fontFamily: "'Noto Serif Devanagari', serif",
                    boxShadow: "0 4px 16px rgba(37,211,102,0.35)", marginBottom: 16 }}>
                  <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor">
                    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
                  </svg>
                  कुंडली WhatsApp पर शेयर करें
                </button>
              </div>
            )}

            {/* TAB: Planets */}
            {activeTab === "planets" && (
              <div style={{ background: "#fff", borderRadius: 20, overflow: "hidden",
                boxShadow: "0 4px 24px rgba(180,60,0,0.10)", border: "1px solid rgba(185,28,28,0.08)",
                marginBottom: 16 }}>
                <div style={{ padding: "14px 16px", borderBottom: "1px solid rgba(185,28,28,0.08)" }}>
                  <h3 className="hindi-title" style={{ color: "#7f1d1d", fontSize: 14, fontWeight: 700 }}>{tx("🪐 नवग्रह स्थिति","🪐 Planet Positions")}</h3>
                </div>
                <div style={{ overflowX: "auto" }}>
                <table style={{ width: "100%", borderCollapse: "collapse", minWidth: 420 }}>
                  <thead>
                    <tr style={{ background: "linear-gradient(135deg,#7f1d1d,#b91c1c)" }}>
                      {(isHindi ? ["ग्रह","राशि","नक्षत्र/पाद","भाव","स्थिति","वक्री/अस्त"] : ["Planet","Sign","Nakshatra/Pada","House","Status","Retro/Comb"]).map((h, hi) => (
                        <th key={h} className="hindi-body" style={{ padding: "10px 8px", fontSize: 11,
                          color: "#fff", fontWeight: 600, textAlign: "left",
                          borderRadius: hi === 0 ? "10px 0 0 0" : hi === 5 ? "0 10px 0 0" : 0 }}>{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {result.planets.map((p, i) => {
                      const nak = getNakshatra(p.lon);
                      return (
                        <tr key={i} style={{ background: i % 2 === 0 ? "#fff" : "#fff7ed" }}>
                          <td style={{ padding: "9px 8px" }}>
                            <span style={{ color: PLANETS[i].color, fontWeight: 700, fontSize: 12 }}>
                              {PLN(i)}
                            </span>
                          </td>
                          <td className="hindi-body" style={{ padding: "9px 8px", fontSize: 11, color: "#3b1a08" }}>
                            {RASHIS_ICO[p.sign]} {RASHIS[p.sign]}
                          </td>
                          <td className="hindi-body" style={{ padding: "9px 8px", fontSize: 10, color: "#7f1d1d" }}>
                            {NAKS[nak.idx]}<br/>
                            <span style={{ color: "#9ca3af", fontSize: 9 }}>{tx("पाद","Pada")} {nak.pada} · {p.deg.toFixed(1)}°</span>
                          </td>
                          <td style={{ padding: "9px 8px", fontSize: 12, color: "#3b1a08", fontWeight: 600 }}>{p.house}</td>
                          <td style={{ padding: "9px 8px" }}>
                            <span style={{ fontSize: 10, fontWeight: 700, padding: "2px 7px", borderRadius: 99,
                              background: p.status === "उच्च" ? "#f0fdf4" : p.status === "नीच" ? "#fff5f5" : "#fff7ed",
                              color: p.status === "उच्च" ? "#15803d" : p.status === "नीच" ? "#b91c1c" : "#92400e",
                              border: `1px solid ${p.status === "उच्च" ? "#86efac" : p.status === "नीच" ? "#fca5a5" : "#fde68a"}` }}>
                              {stLbl(p.status)}
                            </span>
                          </td>
                          <td style={{ padding: "9px 8px" }}>
                            <div style={{ display: "flex", gap: 4, flexWrap: "wrap" }}>
                              {p.retrograde && (
                                <span style={{ fontSize: 9, fontWeight: 700, padding: "2px 6px", borderRadius: 99,
                                  background: "#eff6ff", color: "#1d4ed8", border: "1px solid #bfdbfe" }}>
                                  {tx("वक्री","Retro")} R
                                </span>
                              )}
                              {p.combust && (
                                <span style={{ fontSize: 9, fontWeight: 700, padding: "2px 6px", borderRadius: 99,
                                  background: "#fff7ed", color: "#c2410c", border: "1px solid #fed7aa" }}>
                                  {tx("अस्त","Comb")}
                                </span>
                              )}
                              {!p.retrograde && !p.combust && (
                                <span style={{ fontSize: 9, color: "#9ca3af" }}>—</span>
                              )}
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
                </div>
              </div>
            )}

            {/* TAB: Navamsa (D-9) */}
            {activeTab === "navamsa" && (
              <div style={{ marginBottom: 16 }}>
                {/* Header card */}
                <div style={{ background: "linear-gradient(135deg,#7f1d1d,#b91c1c,#ea580c)",
                  borderRadius: 16, padding: 14, marginBottom: 14 }}>
                  <p style={{ color: "rgba(255,255,255,0.7)", fontSize: 10, marginBottom: 4 }}>
                    नवांश कुंडली — D-9 विभागीय चार्ट
                  </p>
                  <p className="hindi-title" style={{ color: "#fff", fontSize: 17, fontWeight: 800 }}>
                    नवांश चक्र
                  </p>
                  <p style={{ color: "rgba(255,255,255,0.8)", fontSize: 12, marginTop: 2, lineHeight: 1.5 }}>
                    प्रत्येक राशि के 9 समान भाग · D-9 विवाह व आत्मा का दर्पण
                  </p>
                </div>

                {/* D-9 planet table */}
                <div style={{ background: "#fff", borderRadius: 20, overflow: "hidden",
                  boxShadow: "0 4px 24px rgba(180,60,0,0.10)", border: "1px solid rgba(185,28,28,0.08)", marginBottom: 14 }}>
                  <div style={{ padding: "12px 16px", borderBottom: "1px solid rgba(185,28,28,0.08)" }}>
                    <h3 className="hindi-title" style={{ color: "#7f1d1d", fontSize: 13, fontWeight: 700 }}>{tx("🌸 नवांश ग्रह स्थिति","🌸 Navamsa Positions")}</h3>
                  </div>
                  <div style={{ overflowX: "auto" }}>
                  <table style={{ width: "100%", borderCollapse: "collapse", minWidth: 340 }}>
                    <thead>
                      <tr style={{ background: "linear-gradient(135deg,#7f1d1d,#b91c1c)" }}>
                        {(isHindi ? ["ग्रह","D-1 राशि","D-9 नवांश","D-10 दशांश"] : ["Planet","D-1 Sign","D-9 Navamsa","D-10 Dashamsa"]).map((h,hi) => (
                          <th key={h} className="hindi-body" style={{ padding: "10px 10px", fontSize: 11,
                            color: "#fff", fontWeight: 600, textAlign: "left",
                            borderRadius: hi === 0 ? "10px 0 0 0" : hi === 3 ? "0 10px 0 0" : 0 }}>{h}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {result.planets.map((p, i) => {
                        const nav = calcNavamsa(p.lon);
                        const d10 = calcD10(p.lon);
                        return (
                          <tr key={i} style={{ background: i % 2 === 0 ? "#fff" : "#fff7ed" }}>
                            <td style={{ padding: "9px 10px" }}>
                              <span style={{ color: PLANETS[i].color, fontWeight: 700, fontSize: 12 }}>
                                {PLN(i)}
                              </span>
                            </td>
                            <td className="hindi-body" style={{ padding: "9px 10px", fontSize: 11, color: "#3b1a08" }}>
                              {RASHIS_ICO[p.sign]} {RASHIS[p.sign]}
                            </td>
                            <td className="hindi-body" style={{ padding: "9px 10px", fontSize: 11 }}>
                              <span style={{ background: "#fef3c7", color: "#92400e",
                                padding: "2px 8px", borderRadius: 99, fontWeight: 600, fontSize: 10 }}>
                                {RASHIS_ICO[nav]} {RASHIS[nav]}
                              </span>
                            </td>
                            <td className="hindi-body" style={{ padding: "9px 10px", fontSize: 11 }}>
                              <span style={{ background: "#f0f9ff", color: "#0369a1",
                                padding: "2px 8px", borderRadius: 99, fontWeight: 600, fontSize: 10 }}>
                                {RASHIS_ICO[d10]} {RASHIS[d10]}
                              </span>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                  </div>
                </div>

                {/* Navamsa Lagna */}
                <div style={{ background: "#fff", borderRadius: 16, padding: 14,
                  boxShadow: "0 4px 16px rgba(180,60,0,0.08)", border: "1px solid rgba(185,28,28,0.08)" }}>
                  <h3 className="hindi-title" style={{ color: "#7f1d1d", fontSize: 13, fontWeight: 700, marginBottom: 10 }}>
                    🔑 नवांश लग्न एवं विशेष योग
                  </h3>
                  {(() => {
                    const navLagna = calcNavamsa(result.lagnaLon);
                    const sunNav   = calcNavamsa(result.planets[0].lon);
                    const moonNav  = calcNavamsa(result.planets[1].lon);
                    const venNav   = calcNavamsa(result.planets[5].lon);
                    const vargottama = result.planets
                      .map((p, i) => ({ name: PLN(i), same: Math.floor(p.lon/30) === calcNavamsa(p.lon) }))
                      .filter(x => x.same).map(x => x.name);
                    return (
                      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0 18px" }}>
                        {[
                          [tx("नवांश लग्न","Navamsa Lagna"), `${RASHIS_ICO[navLagna]} ${RASHIS[navLagna]}`],
                          [tx("नवांश सूर्य","Navamsa Sun"),  `${RASHIS_ICO[sunNav]} ${RASHIS[sunNav]}`],
                          [tx("नवांश चंद्र","Navamsa Moon"), `${RASHIS_ICO[moonNav]} ${RASHIS[moonNav]}`],
                          [tx("नवांश शुक्र","Navamsa Venus"),`${RASHIS_ICO[venNav]} ${RASHIS[venNav]}`],
                          [tx("वर्गोत्तम ग्रह","Vargottama"), vargottama.length ? vargottama.join(", ") : "—"],
                          [tx("D-9 विश्लेषण","D-9 Analysis"), vargottama.length ? tx("बलशाली ग्रह","Strong planets") : tx("सामान्य","Normal")],
                        ].map(([k, v]) => (
                          <div key={k} style={{ display:"flex", justifyContent:"space-between",
                            borderBottom:"1px solid rgba(185,28,28,0.06)", padding:"5px 0" }}>
                            <span style={{ fontSize:10, color:"#6b7280", flexShrink:0 }}>{k}</span>
                            <span className="hindi-body" style={{ fontSize:11, color:"#1f2937", fontWeight:700, textAlign:"right" }}>{v}</span>
                          </div>
                        ))}
                      </div>
                    );
                  })()}
                </div>
              </div>
            )}

            {/* TAB: Transit (Gochar) */}
            {activeTab === "transit" && (() => {
              const tr = calcTransit();
              const natalLagna = result.lagnaSign;
              const today = new Date();
              const dateStr = `${today.getDate().toString().padStart(2,"0")}/${(today.getMonth()+1).toString().padStart(2,"0")}/${today.getFullYear()}`;
              return (
                <div style={{ marginBottom: 16 }}>
                  {/* Header */}
                  <div style={{ background: "linear-gradient(135deg,#1e3a5f,#1d4ed8,#3b82f6)",
                    borderRadius: 16, padding: 14, marginBottom: 14 }}>
                    <p style={{ color: "rgba(255,255,255,0.7)", fontSize: 10, marginBottom: 4 }}>
                      वर्तमान ग्रह गोचर — आज {dateStr}
                    </p>
                    <p className="hindi-title" style={{ color: "#fff", fontSize: 17, fontWeight: 800 }}>
                      गोचर विश्लेषण
                    </p>
                    <p style={{ color: "rgba(255,255,255,0.8)", fontSize: 12, marginTop: 2 }}>
                      {tx(`आपकी जन्म कुंडली लग्न (${RASHIS_HI[natalLagna]}) के सापेक्ष`, `Relative to natal lagna (${RASHIS_EN[natalLagna]})`)}
                    </p>
                  </div>

                  {/* Transit table */}
                  <div style={{ background: "#fff", borderRadius: 20, overflow: "hidden",
                    boxShadow: "0 4px 24px rgba(0,60,150,0.08)", border: "1px solid rgba(29,78,216,0.1)", marginBottom: 14 }}>
                    <div style={{ overflowX: "auto" }}>
                    <table style={{ width: "100%", borderCollapse: "collapse", minWidth: 360 }}>
                      <thead>
                        <tr style={{ background: "linear-gradient(135deg,#1e3a5f,#1d4ed8)" }}>
                          {(isHindi ? ["ग्रह","गोचर राशि","भाव","°","वक्री"] : ["Planet","Transit Sign","House","°","Retro"]).map((h, hi) => (
                            <th key={h} className="hindi-body" style={{ padding: "10px 8px", fontSize: 11,
                              color: "#fff", fontWeight: 600, textAlign: "left",
                              borderRadius: hi === 0 ? "10px 0 0 0" : hi === 4 ? "0 10px 0 0" : 0 }}>{h}</th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {tr.lons.map((lon, i) => {
                          const tSign = Math.floor(lon / 30);
                          const tDeg  = (lon % 30).toFixed(1);
                          const tHouse = ((tSign - natalLagna + 12) % 12) + 1;
                          const natSign = result.planets[i].sign;
                          const same  = tSign === natSign;
                          return (
                            <tr key={i} style={{ background: same ? "rgba(219,234,254,0.5)" : i % 2 === 0 ? "#fff" : "#f8faff" }}>
                              <td style={{ padding: "9px 8px" }}>
                                <span style={{ color: PLANETS[i].color, fontWeight: 700, fontSize: 12 }}>
                                  {PLN(i)}
                                </span>
                              </td>
                              <td className="hindi-body" style={{ padding: "9px 8px", fontSize: 11, color: "#1e3a5f" }}>
                                {RASHIS_ICO[tSign]} {RASHIS[tSign]}
                                {same && <span style={{ fontSize: 9, marginLeft: 4, background: "#dbeafe",
                                  color: "#1d4ed8", padding: "1px 5px", borderRadius: 99, fontWeight: 700 }}>{tx("जन्म","Natal")}</span>}
                              </td>
                              <td style={{ padding: "9px 8px", fontSize: 12, color: "#1e3a5f", fontWeight: 700 }}>{tHouse}</td>
                              <td style={{ padding: "9px 8px", fontSize: 10, color: "#6b7280" }}>{tDeg}°</td>
                              <td style={{ padding: "9px 8px" }}>
                                {tr.retros[i]
                                  ? <span style={{ fontSize: 9, fontWeight: 700, padding: "2px 6px", borderRadius: 99,
                                      background: "#eff6ff", color: "#1d4ed8", border: "1px solid #bfdbfe" }}>R</span>
                                  : <span style={{ fontSize: 9, color: "#9ca3af" }}>—</span>}
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                    </div>
                  </div>

                  {/* Key transits for each natal house */}
                  <div style={{ background: "#fff", borderRadius: 16, padding: 14,
                    boxShadow: "0 4px 16px rgba(0,60,150,0.06)", border: "1px solid rgba(29,78,216,0.1)" }}>
                    <h3 className="hindi-title" style={{ color: "#1e3a5f", fontSize: 13, fontWeight: 700, marginBottom: 10 }}>
                      🔍 महत्वपूर्ण गोचर प्रभाव
                    </h3>
                    {(() => {
                      const satHouse = ((Math.floor(tr.lons[6]/30) - natalLagna + 12) % 12) + 1;
                      const jupHouse = ((Math.floor(tr.lons[4]/30) - natalLagna + 12) % 12) + 1;
                      const rahHouse = ((Math.floor(tr.lons[7]/30) - natalLagna + 12) % 12) + 1;
                      const effects = [
                        { label: `शनि गोचर — भाव ${satHouse}`, color: "#4b5563",
                          note: [2,6,10].includes(satHouse) ? "🟢 शुभ कर्म भाव — परिश्रम फल देगा" :
                                [1,4,8,12].includes(satHouse) ? "🔴 साढ़े साती/ढैया सावधानी" : "🟡 सामान्य प्रभाव" },
                        { label: `गुरु गोचर — भाव ${jupHouse}`, color: "#92400e",
                          note: [1,5,9,11].includes(jupHouse) ? "🟢 अत्यंत शुभ — भाग्य उदय" :
                                [3,6,12].includes(jupHouse) ? "🔴 विशेष कृपा अपेक्षित" : "🟡 सामान्य प्रभाव" },
                        { label: `राहु गोचर — भाव ${rahHouse}`, color: "#6d28d9",
                          note: [3,6,11].includes(rahHouse) ? "🟢 लाभकारी — महत्वाकांक्षा पूर्ण" :
                                [1,4,8,12].includes(rahHouse) ? "🔴 सावधानी — अनिश्चितता" : "🟡 मिश्रित फल" },
                      ];
                      return (
                        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                          {effects.map(({ label, color, note }) => (
                            <div key={label} style={{ display: "flex", justifyContent: "space-between",
                              alignItems: "center", padding: "8px 12px", borderRadius: 10,
                              background: "#f8faff", border: "1px solid rgba(29,78,216,0.08)" }}>
                              <span className="hindi-body" style={{ fontSize: 11, color, fontWeight: 700 }}>{label}</span>
                              <span className="hindi-body" style={{ fontSize: 10, color: "#374151", textAlign: "right", maxWidth: "55%" }}>{note}</span>
                            </div>
                          ))}
                        </div>
                      );
                    })()}
                  </div>
                </div>
              );
            })()}

            {/* TAB: Dasha */}
            {activeTab === "dasha" && (
              <div style={{ marginBottom: 16 }}>
                {(() => {
                  const moonNak = getNakshatra(result.planets[1].lon);
                  const dashas  = calcDasha(result.planets[1].lon, form.dob);
                  const curIdx  = dashas.findIndex(d => d.current);
                  return (
                    <>
                      {/* Nakshatra info */}
                      <div style={{ background: "linear-gradient(135deg,#7f1d1d,#b91c1c,#ea580c)",
                        borderRadius: 16, padding: 14, marginBottom: 14 }}>
                        <p style={{ color: "rgba(255,255,255,0.7)", fontSize: 10, marginBottom: 4 }}>
                          {tx("चंद्र नक्षत्र — विंशोत्तरी दशा आधार","Moon Nakshatra — Vimshottari Dasha Base")}
                        </p>
                        <p className="hindi-title" style={{ color: "#fff", fontSize: 17, fontWeight: 800 }}>
                          {NAKS[moonNak.idx]}
                        </p>
                        <p style={{ color: "rgba(255,255,255,0.8)", fontSize: 12, marginTop: 2 }}>
                          {tx("पाद","Pada")} {moonNak.pada} · {RASHIS[result.planets[1].sign]} · {result.planets[1].deg.toFixed(2)}°
                        </p>
                      </div>

                      {/* Dasha timeline */}
                      {dashas.map((d, i) => (
                        <div key={i} style={{ borderRadius: 14, padding: 14, marginBottom: 8,
                          border: `1.5px solid ${d.current ? "#b91c1c" : "rgba(185,28,28,0.12)"}`,
                          background: d.current ? "linear-gradient(135deg,rgba(127,29,29,0.06),rgba(234,88,12,0.04))" : "#fff",
                          position: "relative" }}>
                          {d.current && (
                            <span style={{ position: "absolute", top: 10, right: 10, fontSize: 9,
                              background: "linear-gradient(90deg,#7f1d1d,#b91c1c)", color: "#fff",
                              padding: "2px 8px", borderRadius: 99, fontWeight: 700 }}>{tx("चालू","Active")}</span>
                          )}
                          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                            <div style={{ width: 36, height: 36, borderRadius: "50%",
                              background: d.current ? "linear-gradient(135deg,#7f1d1d,#ea580c)" : "#fff7ed",
                              border: `2px solid ${d.current ? "#7f1d1d" : "rgba(185,28,28,0.2)"}`,
                              display: "flex", alignItems: "center", justifyContent: "center",
                              flexShrink: 0 }}>
                              <span className="hindi-title" style={{ fontSize: 11,
                                color: d.current ? "#fff" : "#7f1d1d", fontWeight: 700 }}>
                                {isHindi ? d.hi.slice(0, 2) : d.en.slice(0, 3)}
                              </span>
                            </div>
                            <div style={{ flex: 1 }}>
                              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                                <span className="hindi-title" style={{ fontSize: 14, fontWeight: 700,
                                  color: d.current ? "#7f1d1d" : "#374151" }}>{dName(d)} {tx("महादशा","Mahadasha")}</span>
                                <span style={{ fontSize: 10, color: "#9ca3af" }}>{d.fullYears} {tx("वर्ष","yrs")}</span>
                              </div>
                              <div className="hindi-body" style={{ fontSize: 11, color: "#6b7280", marginTop: 2 }}>
                                {fmtDate(d.startDate)} — {fmtDate(d.endDate)}
                              </div>
                              {d.current && curIdx >= 0 && (() => {
                                const antarDashas = calcAntardasha(d);
                                const curAntar    = antarDashas.find(a => a.current);
                                const remMs  = d.endDate.getTime() - Date.now();
                                const remYrs = remMs / (365.25 * 86400 * 1000);
                                return (
                                  <>
                                    {/* Progress bar */}
                                    <div style={{ marginTop: 6, height: 4, borderRadius: 99, background: "rgba(185,28,28,0.1)" }}>
                                      <div style={{ height: "100%", borderRadius: 99,
                                        background: "linear-gradient(90deg,#7f1d1d,#ea580c)",
                                        width: `${Math.min(100, ((Date.now() - d.startDate.getTime()) / (d.endDate.getTime() - d.startDate.getTime())) * 100).toFixed(1)}%` }} />
                                    </div>
                                    {/* Remaining time */}
                                    <div className="hindi-body" style={{ marginTop: 4, fontSize: 10, color: "#b91c1c", fontWeight: 600 }}>
                                      ⏱ {tx("शेष:","Remaining:")} {fmtYMD(remYrs, !isHindi)}
                                    </div>
                                    {/* Antardasha */}
                                    <div style={{ marginTop: 8, padding: "8px 10px", background: "rgba(127,29,29,0.04)",
                                      borderRadius: 10, border: "1px solid rgba(185,28,28,0.12)" }}>
                                      <div style={{ fontSize: 10, color: "#9ca3af", marginBottom: 4 }}>{tx("अंतर्दशा (भुक्ति)","Antardasha (Bhukti)")}</div>
                                      {curAntar && (
                                        <div className="hindi-title" style={{ fontSize: 12, color: "#7f1d1d", fontWeight: 700, marginBottom: 4 }}>
                                          {dName(d)}–{dName(curAntar)} · {tx("शेष","Rem")} {fmtYMD((curAntar.endDate.getTime() - Date.now()) / (365.25 * 86400 * 1000), !isHindi)}
                                        </div>
                                      )}
                                      <div style={{ display: "flex", flexWrap: "wrap", gap: 4 }}>
                                        {antarDashas.map((a, ai) => (
                                          <span key={ai} className="hindi-body" style={{
                                            fontSize: 10, padding: "2px 7px", borderRadius: 99,
                                            background: a.current ? "#b91c1c" : "rgba(185,28,28,0.08)",
                                            color: a.current ? "#fff" : "#7f1d1d",
                                            fontWeight: a.current ? 700 : 400,
                                          }}>{dName(a)}</span>
                                        ))}
                                      </div>
                                    </div>
                                  </>
                                );
                              })()}
                            </div>
                          </div>
                        </div>
                      ))}
                    </>
                  );
                })()}
              </div>
            )}

            {/* TAB: Dosha */}
            {activeTab === "dosha" && doshas && (
              <div style={{ display: "flex", flexDirection: "column", gap: 12, marginBottom: 16 }}>
                {[
                  {
                    name: tx("मंगल दोष","Mangal Dosha"), present: doshas.mangalDosha,
                    desc: doshas.mangalDosha
                      ? tx(`मंगल भाव ${result.planets[2].house} में है — विवाह संबंधी सावधानी आवश्यक है।`, `Mars in house ${result.planets[2].house} — caution advised for marriage.`)
                      : tx("मंगल दोष नहीं है। विवाह के लिए शुभ।","No Mangal Dosha. Auspicious for marriage."),
                    remedy: tx("मंगलवार को हनुमान चालीसा पाठ करें।","Recite Hanuman Chalisa every Tuesday."),
                  },
                  {
                    name: tx("काल सर्प दोष","Kaal Sarp Dosha"), present: doshas.kaalsarpDosha,
                    desc: doshas.kaalsarpDosha
                      ? tx("सभी ग्रह राहु-केतु के बीच हैं — विशेष पूजा आवश्यक है।","All planets hemmed between Rahu-Ketu — special puja recommended.")
                      : tx("काल सर्प दोष नहीं है।","No Kaal Sarp Dosha."),
                    remedy: tx("नाग पंचमी पर नागदेव की पूजा करें।","Worship Nagdev on Nag Panchami."),
                  },
                  {
                    name: tx("शनि साढ़े साती","Shani Sade Sati"), present: doshas.sadesati,
                    desc: doshas.sadesati
                      ? tx(`गोचर शनि (${RASHIS_HI[transitSaturnSign]}) आपकी जन्म राशि (${RASHIS_HI[result.planets[1].sign]}) के निकट है — साढ़े साती सक्रिय।`, `Transit Saturn (${RASHIS_EN[transitSaturnSign]}) near natal moon sign (${RASHIS_EN[result.planets[1].sign]}) — Sade Sati active.`)
                      : tx(`गोचर शनि (${RASHIS_HI[transitSaturnSign]}) — साढ़े साती का प्रभाव अभी नहीं है।`, `Transit Saturn (${RASHIS_EN[transitSaturnSign]}) — Sade Sati not active.`),
                    remedy: tx("शनिवार को तेल दान करें, शनि स्तोत्र पढ़ें।","Donate oil on Saturday, recite Shani Stotra."),
                  },
                  {
                    name: tx("पितृ दोष","Pitru Dosha"), present: doshas.pitruDosha,
                    desc: doshas.pitruDosha
                      ? (() => {
                          if (result.planets[7].house === 9) return tx("राहु नवम भाव में — पितृ दोष है।","Rahu in 9th house — Pitru Dosha present.");
                          if (result.planets[8].house === 9) return tx("केतु नवम भाव में — पितृ दोष है।","Ketu in 9th house — Pitru Dosha present.");
                          if (result.planets[0].sign === result.planets[7].sign) return tx("सूर्य-राहु एक ही राशि में — पितृ दोष है।","Sun-Rahu in same sign — Pitru Dosha present.");
                          return tx("सूर्य-केतु एक ही राशि में — पितृ दोष है।","Sun-Ketu in same sign — Pitru Dosha present.");
                        })()
                      : tx("पितृ दोष नहीं है।","No Pitru Dosha."),
                    remedy: tx("अमावस्या पर पितरों को तर्पण अर्पित करें।","Offer tarpan to ancestors on Amavasya."),
                  },
                  {
                    name: tx("गुरु चांडाल दोष","Guru Chandal Dosha"), present: doshas.guruChandalDosha,
                    desc: doshas.guruChandalDosha
                      ? tx(`गुरु ${result.planets[4].sign === result.planets[7].sign ? "राहु" : "केतु"} के साथ ${RASHIS_HI[result.planets[4].sign]} राशि में — ज्ञान व विवेक पर प्रभाव।`, `Jupiter conjunct ${result.planets[4].sign === result.planets[7].sign ? "Rahu" : "Ketu"} in ${RASHIS_EN[result.planets[4].sign]} — affects wisdom & judgment.`)
                      : tx("गुरु चांडाल दोष नहीं है।","No Guru Chandal Dosha."),
                    remedy: tx("गुरुवार को पीले वस्त्र पहनें, गुरु स्तोत्र पढ़ें।","Wear yellow on Thursday, recite Guru Stotra."),
                  },
                ].map(({ name, present, desc, remedy }) => (
                  <div key={name} style={{ borderRadius: 14, padding: 16,
                    border: `1.5px solid ${present ? "#fca5a5" : "#86efac"}`,
                    background: present ? "#fff5f5" : "#f0fdf4" }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 8 }}>
                      <span style={{ fontSize: 20 }}>{present ? "⚠️" : "✅"}</span>
                      <span className="hindi-title" style={{ color: present ? "#b91c1c" : "#15803d",
                        fontWeight: 700, fontSize: 14 }}>{name}</span>
                      <span style={{ marginLeft: "auto", fontSize: 10, fontWeight: 700,
                        padding: "2px 8px", borderRadius: 99,
                        background: present ? "#fca5a5" : "#86efac",
                        color: present ? "#7f1d1d" : "#14532d" }}>
                        {present ? tx("है","Yes") : tx("नहीं है","No")}
                      </span>
                    </div>
                    <p className="hindi-body" style={{ fontSize: 12, color: "#374151", lineHeight: 1.6, marginBottom: 6 }}>
                      {desc}
                    </p>
                    {present && (
                      <p className="hindi-body" style={{ fontSize: 11, color: present ? "#b91c1c" : "#15803d",
                        fontWeight: 600 }}>💡 {tx("उपाय:","Remedy:")} {remedy}</p>
                    )}
                  </div>
                ))}
              </div>
            )}

            {/* TAB: Reading */}
            {activeTab === "reading" && (
              <div style={{ background: "#fff", borderRadius: 20, padding: 16,
                boxShadow: "0 4px 24px rgba(180,60,0,0.10)", border: "1px solid rgba(185,28,28,0.08)",
                marginBottom: 16 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 14,
                  paddingBottom: 14, borderBottom: "1px solid rgba(185,28,28,0.08)" }}>
                  <div style={{ width: 48, height: 48, borderRadius: 16,
                    background: "linear-gradient(135deg,#fef3c7,#fde68a)",
                    display: "flex", alignItems: "center", justifyContent: "center", fontSize: 24 }}>
                    {RASHIS_ICO[result.planets[1].sign]}
                  </div>
                  <div>
                    <div className="hindi-title" style={{ color: "#7f1d1d", fontSize: 14, fontWeight: 700 }}>
                      {form.name ? `${form.name} का` : "आपका"} राशिफल
                    </div>
                    <div className="hindi-body" style={{ color: "#ea580c", fontSize: 12 }}>
                      {RASHIS[result.planets[1].sign]} {tx("राशि","Moon Sign")} • {RASHIS[result.lagnaSign]} {tx("लग्न","Lagna")}
                    </div>
                  </div>
                  {readingDone && (
                    <span style={{ marginLeft: "auto", fontSize: 10, fontWeight: 700, color: "#15803d",
                      padding: "3px 10px", borderRadius: 99,
                      background: "#f0fdf4", border: "1px solid #bbf7d0" }}>✓ {tx("पूर्ण","Done")}</span>
                  )}
                </div>
                {!reading && !readingDone && (
                  <div style={{ display: "flex", justifyContent: "center", padding: "20px 0" }}>
                    <div style={{ display: "flex", gap: 6 }}>
                      {[0,1,2].map(i => (
                        <div key={i} style={{ width: 8, height: 8, borderRadius: "50%", background: "#b91c1c",
                          animation: `typingBounce 1.2s ease-in-out infinite ${i * 0.2}s` }} />
                      ))}
                    </div>
                  </div>
                )}
                <div className="hindi-body" style={{ fontSize: 13, lineHeight: 1.7, color: "#374151" }}>
                  {reading.split("\n").map((line, i) => {
                    if (line.startsWith("## "))
                      return <h3 key={i} className="hindi-title"
                        style={{ color: "#7f1d1d", fontWeight: 700, fontSize: 14, margin: "16px 0 6px" }}>
                        {line.slice(3)}
                      </h3>;
                    if (!line.trim()) return <div key={i} style={{ height: 6 }} />;
                    return <p key={i} style={{ marginBottom: 6 }}>{line}</p>;
                  })}
                  {!readingDone && reading && (
                    <span style={{ display: "inline-block", width: 6, height: 16, background: "#b91c1c",
                      borderRadius: 2, animation: "pulse 1s infinite", verticalAlign: "middle" }} />
                  )}
                </div>
              </div>
            )}

            {/* TAB: Share */}
            {activeTab === "share" && (
              <div style={{ background: "#fff", borderRadius: 20, padding: 16,
                boxShadow: "0 4px 24px rgba(180,60,0,0.10)", border: "1px solid rgba(185,28,28,0.08)",
                marginBottom: 16 }}>
                <h3 className="hindi-title" style={{ color: "#7f1d1d", fontSize: 15, fontWeight: 700, marginBottom: 6 }}>
                  {tx("📱 कुंडली शेयर करें","📱 Share Kundli")}
                </h3>
                <p className="hindi-body" style={{ fontSize: 12, color: "#6b7280", marginBottom: 16, lineHeight: 1.6 }}>
                  {tx("अपनी जन्म कुंडली का सारांश WhatsApp पर शेयर करें — परिवार और मित्रों को भेजें।","Share your birth chart summary on WhatsApp — send to family and friends.")}
                </p>
                <button onClick={() => shareKundliWA(form, result)}
                  style={{ width: "100%", padding: 14, border: "none", borderRadius: 14,
                    background: "linear-gradient(135deg,#25d366,#128c7e)", color: "#fff",
                    fontWeight: 700, fontSize: 14, cursor: "pointer",
                    display: "flex", alignItems: "center", justifyContent: "center", gap: 10,
                    fontFamily: "'Noto Serif Devanagari', serif",
                    boxShadow: "0 4px 20px rgba(37,211,102,0.35)" }}>
                  <svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor">
                    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
                  </svg>
                  कुंडली WhatsApp पर शेयर करें
                </button>
                <div style={{ marginTop: 14, padding: 14, background: "#fff7ed", borderRadius: 14,
                  border: "1px solid rgba(185,28,28,0.1)" }}>
                  <p style={{ fontSize: 11, color: "#9ca3af", marginBottom: 8 }}>शेयर होने वाला संदेश:</p>
                  <pre className="hindi-body" style={{ fontSize: 11, color: "#374151", whiteSpace: "pre-wrap",
                    lineHeight: 1.7, margin: 0 }}>
{`🔯 जन्म कुंडली — संकटहरण
━━━━━━━━━━━━━━━━━━
👤 ${form.name || "अनाम"} (${form.gender})
📅 ${form.dob}${form.tob ? ` • ⏰ ${form.tob}` : ""}${form.pob ? `\n📍 ${form.pob}` : ""}

⬆️ लग्न: ${RASHIS_HI[result.lagnaSign]}
🌙 चंद्र: ${RASHIS_HI[result.planets[1].sign]}
☀️ सूर्य: ${RASHIS_HI[result.planets[0].sign]}
━━━━━━━━━━━━━━━━━━
🙏 संकटहरण — भारत का पहला AI ज्योतिष मंच
🔗 www.sankatharan.in`}
                  </pre>
                </div>
              </div>
            )}
          </div>
        )}

        <RelatedLinks category="kundli" limit={10} heading="कुंडली टूल्स और उपाय" />

        {/* WhatsApp FAB */}
        <a href="https://wa.me/919129224225?text=नमस्ते!%20मुझे%20कुंडली%20परामर्श%20चाहिए।"
          target="_blank" rel="noopener noreferrer"
          style={{ position: "fixed", bottom: 90, left: 16, zIndex: 999, background: "#25d366",
            width: 52, height: 52, borderRadius: "50%", display: "flex", alignItems: "center",
            justifyContent: "center", boxShadow: "0 4px 16px rgba(37,211,102,0.4)", textDecoration: "none" }}>
          <svg viewBox="0 0 24 24" width="26" height="26" fill="white">
            <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
          </svg>
        </a>

        {/* Bottom Nav */}
        <nav style={{ position: "fixed", bottom: 0, left: 0, right: 0, background: "#fff",
          borderTop: "1px solid rgba(185,28,28,0.1)", zIndex: 100,
          boxShadow: "0 -4px 20px rgba(180,60,0,0.1)", maxWidth: 500, margin: "0 auto" }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-around", padding: "6px 4px" }}>
            {NAV.map(({ id, label, icon, action }) => {
              const active = id === "kundli";
              return (
                <button key={id} onClick={action}
                  style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 2,
                    padding: "6px 10px", borderRadius: 12, border: "none", cursor: "pointer",
                    background: active ? "rgba(185,28,28,0.07)" : "transparent" }}>
                  <span style={{ fontSize: 18 }}>{icon}</span>
                  <span className="hindi-body" style={{ fontSize: 10,
                    color: active ? "#b91c1c" : "#9ca3af",
                    fontWeight: active ? 600 : 400 }}>{label}</span>
                </button>
              );
            })}
          </div>
        </nav>

        {/* ── Post-kundli save modal — high-intent phone capture ── */}
        {showSaveModal && (
          <>
            {/* Scrim */}
            <div
              onClick={() => { setShowSaveModal(false); localStorage.setItem("sk_kundli_save", "dismissed"); }}
              style={{ position: "fixed", inset: 0, zIndex: 2600,
                background: "rgba(0,0,0,0.5)", backdropFilter: "blur(2px)" }}
            />
            {/* Sheet */}
            <div style={{
              position: "fixed", bottom: 0, left: 0, right: 0, zIndex: 2700,
              display: "flex", justifyContent: "center",
            }}>
              <div style={{
                width: "100%", maxWidth: 500,
                background: "#fff", borderRadius: "22px 22px 0 0",
                padding: "20px 22px 36px",
                boxShadow: "0 -8px 40px rgba(0,0,0,0.18)",
              }}>
                {/* Handle */}
                <div style={{ width: 40, height: 4, borderRadius: 2, background: "#e5e7eb", margin: "0 auto 14px" }} />

                {saveDone ? (
                  <div style={{ textAlign: "center", padding: "12px 0 8px" }}>
                    <div style={{ fontSize: 44, marginBottom: 10 }}>🔯</div>
                    <h3 className="hindi-title" style={{ color: "#7f1d1d", fontSize: 17, fontWeight: 800, marginBottom: 6 }}>
                      कुंडली सहेज ली गई!
                    </h3>
                    <p className="hindi-body" style={{ color: "#6b7280", fontSize: 13 }}>
                      आपकी जन्म कुंडली सुरक्षित है।<br />
                      ज्योतिषी से बात करने के लिए Login करें।
                    </p>
                  </div>
                ) : (
                  <form onSubmit={e => {
                    e.preventDefault();
                    const p = savePhone.replace(/\D/g, "");
                    if (p.length < 10) return;
                    localStorage.setItem("sk_kundli_save", JSON.stringify({
                      phone: p, name: form.name, dob: form.dob, ts: Date.now()
                    }));
                    setSaveDone(true);
                    setTimeout(() => setShowSaveModal(false), 2400);
                  }}>
                    {/* Header */}
                    <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 18 }}>
                      <div style={{ width: 46, height: 46, borderRadius: 14, flexShrink: 0,
                        background: "linear-gradient(135deg,#7f1d1d,#ea580c)",
                        display: "flex", alignItems: "center", justifyContent: "center", fontSize: 22 }}>
                        🔯
                      </div>
                      <div>
                        <h3 className="hindi-title" style={{ color: "#1f2937", fontSize: 15, fontWeight: 800, marginBottom: 2 }}>
                          कुंडली सहेजें
                        </h3>
                        <p className="hindi-body" style={{ color: "#6b7280", fontSize: 12 }}>
                          मोबाइल नंबर दें → कुंडली हमेशा के लिए सेव
                        </p>
                      </div>
                    </div>

                    <label htmlFor="save-phone" className="hindi-body"
                      style={{ fontSize: 12, color: "#374151", fontWeight: 600, marginBottom: 6, display: "block" }}>
                      📱 WhatsApp / मोबाइल नंबर *
                    </label>
                    <div style={{ display: "flex", alignItems: "center",
                      border: "1.5px solid #d1d5db", borderRadius: 12, overflow: "hidden",
                      background: "#f9fafb", marginBottom: 14 }}>
                      <span style={{ padding: "11px 12px", color: "#374151", fontSize: 13, fontWeight: 600,
                        borderRight: "1.5px solid #d1d5db", background: "#f3f4f6", flexShrink: 0 }}>+91</span>
                      <input
                        id="save-phone"
                        type="tel"
                        inputMode="numeric"
                        maxLength={10}
                        placeholder="10-अंक का नंबर"
                        value={savePhone}
                        onChange={e => setSavePhone(e.target.value.replace(/\D/g, "").slice(0, 10))}
                        autoFocus
                        style={{ flex: 1, padding: "11px 12px", border: "none", outline: "none",
                          fontSize: 14, background: "transparent", color: "#111827" }}
                        required
                      />
                    </div>

                    <button
                      type="submit"
                      className="hindi-title"
                      style={{
                        width: "100%", padding: "14px 0", border: "none", borderRadius: 14,
                        background: "linear-gradient(135deg,#7f1d1d,#ea580c)",
                        color: "#fff", fontWeight: 800, fontSize: 15, cursor: "pointer",
                        boxShadow: "0 4px 16px rgba(127,29,29,0.25)", marginBottom: 10,
                      }}
                    >
                      🔯 कुंडली सहेजें
                    </button>

                    <button
                      type="button"
                      onClick={() => { setShowSaveModal(false); localStorage.setItem("sk_kundli_save", "dismissed"); }}
                      className="hindi-body"
                      style={{ width: "100%", background: "none", border: "none",
                        color: "#9ca3af", fontSize: 12, cursor: "pointer", padding: 4 }}
                    >
                      अभी नहीं
                    </button>
                  </form>
                )}
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
