// ─── Vedic Kundli Engine (server-side) ────────────────────────────────────────
// Ported from artifacts/sankatharan/src/pages/Horoscope.tsx
// Used to compute actual planetary positions so the AI gets real chart data
// instead of hallucinating based on only name/DOB strings.

const RASHIS_HI = ["मेष","वृषभ","मिथुन","कर्क","सिंह","कन्या","तुला","वृश्चिक","धनु","मकर","कुम्भ","मीन"];
const PLANETS = [
  {hi:"सूर्य",  abbr:"सू", exalt:0,  debil:6  },
  {hi:"चंद्र", abbr:"चं", exalt:1,  debil:7  },
  {hi:"मंगल",  abbr:"मं", exalt:9,  debil:3  },
  {hi:"बुध",   abbr:"बु", exalt:5,  debil:11 },
  {hi:"गुरु",  abbr:"गु", exalt:3,  debil:9  },
  {hi:"शुक्र", abbr:"शु", exalt:11, debil:5  },
  {hi:"शनि",   abbr:"श",  exalt:6,  debil:0  },
  {hi:"राहु",  abbr:"रा", exalt:-1, debil:-1 },
  {hi:"केतु",  abbr:"के", exalt:-1, debil:-1 },
];
const NAKSHATRAS_HI = [
  "अश्विनी","भरणी","कृत्तिका","रोहिणी","मृगशिरा","आर्द्रा","पुनर्वसु","पुष्य","आश्लेषा",
  "मघा","पूर्वाफाल्गुनी","उत्तराफाल्गुनी","हस्त","चित्रा","स्वाति","विशाखा","अनुराधा","ज्येष्ठा",
  "मूल","पूर्वाषाढ़ा","उत्तराषाढ़ा","श्रवण","धनिष्ठा","शतभिषा","पूर्वाभाद्रपद","उत्तराभाद्रपद","रेवती",
];
const NAK_RULER  = [8,5,0,1,2,7,4,6,3, 8,5,0,1,2,7,4,6,3, 8,5,0,1,2,7,4,6,3];
const NAK_SPAN   = 360 / 27;
const DASHA_SEQ: {pi:number; hi:string; years:number}[] = [
  {pi:8,hi:"केतु",years:7},{pi:5,hi:"शुक्र",years:20},{pi:0,hi:"सूर्य",years:6},
  {pi:1,hi:"चंद्र",years:10},{pi:2,hi:"मंगल",years:7},{pi:7,hi:"राहु",years:18},
  {pi:4,hi:"गुरु",years:16},{pi:6,hi:"शनि",years:19},{pi:3,hi:"बुध",years:17},
];
const COMBUST_ORB = [0, 12, 17, 14, 11, 10, 15, Infinity, Infinity];
const TITHI_HI = ["प्रतिपदा","द्वितीया","तृतीया","चतुर्थी","पंचमी","षष्ठी","सप्तमी","अष्टमी","नवमी","दशमी","एकादशी","द्वादशी","त्रयोदशी","चतुर्दशी","पूर्णिमा","प्रतिपदा","द्वितीया","तृतीया","चतुर्थी","पंचमी","षष्ठी","सप्तमी","अष्टमी","नवमी","दशमी","एकादशी","द्वादशी","त्रयोदशी","चतुर्दशी","अमावस्या"];

const CITY_COORDS: [string, number, number][] = [
  ["new delhi",28.61,77.21],["delhi",28.61,77.21],
  ["mumbai",19.08,72.88],["bombay",19.08,72.88],
  ["kolkata",22.57,88.37],["calcutta",22.57,88.37],
  ["chennai",13.08,80.27],["madras",13.08,80.27],
  ["bengaluru",12.97,77.59],["bangalore",12.97,77.59],
  ["hyderabad",17.38,78.49],["ahmedabad",23.03,72.58],
  ["pune",18.52,73.86],["varanasi",25.32,82.97],["banaras",25.32,82.97],
  ["lucknow",26.85,80.95],["jaipur",26.91,75.79],["patna",25.60,85.13],
  ["indore",22.72,75.86],["bhopal",23.26,77.41],["chandigarh",30.74,76.79],
  ["amritsar",31.63,74.87],["nagpur",21.15,79.09],["surat",21.17,72.83],
  ["kochi",9.93,76.26],["cochin",9.93,76.26],
  ["thiruvananthapuram",8.52,76.94],["trivandrum",8.52,76.94],
  ["coimbatore",11.02,76.96],["visakhapatnam",17.69,83.22],["vizag",17.69,83.22],
  ["agra",27.18,78.01],["prayagraj",25.45,81.84],["allahabad",25.45,81.84],
  ["kanpur",26.45,80.33],["jodhpur",26.29,73.01],["udaipur",24.58,73.69],
  ["guwahati",26.18,91.75],["ranchi",23.35,85.33],["bhubaneswar",20.30,85.84],
  ["raipur",21.25,81.63],["dehradun",30.32,78.03],["shimla",31.10,77.17],
  ["srinagar",34.09,74.80],["jammu",32.73,74.87],["haridwar",29.95,78.16],
  ["rishikesh",30.09,78.29],["mathura",27.49,77.67],["vrindavan",27.58,77.70],
  ["jabalpur",23.18,79.95],["ajmer",26.45,74.64],["ujjain",23.18,75.78],
  ["nashik",19.99,73.79],["aurangabad",19.88,75.33],["gwalior",26.23,78.17],
  ["kathmandu",27.70,85.32],["lahore",31.55,74.34],["karachi",24.86,67.01],
  ["colombo",6.93,79.85],["london",51.51,-0.13],["new york",40.71,-74.01],["dubai",25.20,55.27],
];

function getCityCoords(pob: string): [number, number] {
  const key = pob.toLowerCase().trim();
  for (const [name, lat, lon] of CITY_COORDS) {
    if (key.includes(name)) return [lat, lon];
  }
  const nums = key.match(/([-\d.]+)\s*[,/]\s*([-\d.]+)/);
  if (nums) return [parseFloat(nums[1]), parseFloat(nums[2])];
  return [22.5, 82.5];
}

function m360(x: number) { return ((x % 360) + 360) % 360; }
const R = Math.PI / 180;

function toJD(y: number, m: number, d: number, h = 12) {
  const a = Math.floor((14 - m) / 12), Y = y + 4800 - a, M = m + 12 * a - 3;
  return d + Math.floor((153*M+2)/5) + 365*Y
    + Math.floor(Y/4) - Math.floor(Y/100) + Math.floor(Y/400) - 32045 + (h-12)/24;
}

function lahiriAyanamsha(jd: number): number {
  // T is in Julian centuries; rate is 50.2772"/yr = 1.3966°/century
  const T = (jd - 2451545.0) / 36525;
  return 23.85472 + T * (1.3966 - 0.000308 * T);
}

function eoc(M: number, e: number): number {
  return (2*e*Math.sin(M*R) + 1.25*e*e*Math.sin(2*M*R) + (13/12)*e*e*e*Math.sin(3*M*R)) / R;
}

function velRetro(lon0: number, lon1: number): boolean {
  let d = lon1 - lon0;
  if (d > 180) d -= 360;
  if (d < -180) d += 360;
  return d < 0;
}

function tropLons8(jd: number): number[] {
  const T = (jd - 2451545) / 36525;
  const D = jd - 2451545;

  const sunM = m360(357.52911 + 0.98560028 * D);
  const sun  = m360(280.46646 + 0.98564736 * D + eoc(sunM, 0.016708634 - 0.000042037 * T));

  const mML = m360(218.3165 + 13.176396 * D);
  const mMA = m360(134.9634 + 13.064993 * D);
  const mE  = m360(mML - sun);
  // Moon's argument of latitude F = mean longitude − mean ascending node Ω
  const mOM = m360(125.045 - 1934.136 * T);
  const mF  = m360(mML - mOM);
  const moon = m360(mML
    + 6.2886*Math.sin(mMA*R) + 1.2740*Math.sin((2*mE-mMA)*R)
    + 0.6583*Math.sin(2*mE*R) + 0.2136*Math.sin(2*mMA*R)
    - 0.1851*Math.sin(sunM*R) - 0.1143*Math.sin(2*mF*R)        // FIX: 2F not 2*(D-M')
    + 0.0588*Math.sin((2*mE-2*mMA)*R) + 0.0572*Math.sin((2*mE+mMA-sunM)*R) // FIX: -sunM
    + 0.0533*Math.sin((2*mE+mMA)*R) + 0.0458*Math.sin((2*mE-sunM)*R)
    - 0.0409*Math.sin((sunM-mMA)*R) - 0.0347*Math.sin(mE*R)
    + 0.0323*Math.sin((2*mE+2*mMA)*R) - 0.0248*Math.sin((2*mE-sunM-mMA)*R));

  const jupL  = m360(34.35151  + 3034.9056606 * T);
  const jupOm = m360(14.33131  +    1.61268   * T);  // FIX: 1.6126352°/cy (Meeus Table 31.a)
  const jup   = m360(jupL + eoc(m360(jupL-jupOm), 0.048386 + 0.000163 * T));

  const satL  = m360(50.07744  + 1222.11379 * T);
  const satOm = m360(93.05713  +    1.96380 * T);   // FIX: 1.9637613°/cy (Meeus Table 31.a)
  const sat   = m360(satL + eoc(m360(satL-satOm), 0.055491 - 0.000346 * T));

  const marsL  = m360(355.43300 + 19141.6964746 * T);
  const marsOm = m360(336.06023 +     0.44385   * T);
  const marsRaw = m360(marsL + eoc(m360(marsL-marsOm), 0.093405 + 0.000119 * T));
  const mj1 = m360(2*jupL-marsL); const mj2 = m360(jupL-marsL);
  const mj3 = m360(4*jupL-2*marsL); const ms1 = m360(satL-marsL); const mj4 = m360(jupL+marsL);
  const mars = m360(marsRaw
    - 0.11440*Math.sin(mj1*R) + 0.06520*Math.cos(mj1*R)
    - 0.02960*Math.sin(mj2*R) - 0.02538*Math.cos(mj2*R)
    + 0.06070*Math.sin(mj3*R) - 0.01010*Math.cos(mj3*R)
    + 0.01800*Math.sin(ms1*R) + 0.01020*Math.sin(mj4*R));

  const mercL  = m360(252.25094 + 149472.67462 * T);
  const mercOm = m360( 77.45645 +     0.15893  * T);
  const merc   = m360(mercL + eoc(m360(mercL-mercOm), 0.205631 - 0.000020 * T));

  const venL  = m360(181.97973 + 58517.81560 * T);
  const venOm = m360(131.56370 +     0.00480 * T);
  const venM  = m360(venL - venOm);
  const earthL = m360(100.46645 + 36000.76983 * T);
  const veA = m360(venL-earthL); const veA2 = m360(2*veA); const veA3 = m360(3*veA);
  const vjA = m360(venL-jupL);
  const ven = m360(venL
    + eoc(venM, 0.006773 - 0.000014 * T)
    + 0.00770*Math.sin(veA*R) - 0.00430*Math.cos(veA2*R) + 0.00290*Math.sin(veA2*R)
    - 0.00208*Math.sin(vjA*R) + 0.00150*Math.sin(veA3*R) - 0.00100*Math.cos(veA3*R));

  const rahu = m360(125.045 - 1934.136*T + 0.002*Math.sin((jupL+satL)*R));
  return [sun, moon, mars, merc, jup, ven, sat, rahu];
}

export interface PlanetData {
  name: string; rashi: string; sign: number; deg: number;
  house: number; status: string; retrograde: boolean; combust: boolean;
}

export interface KundliComputed {
  lagnaRashi: string; lagnaSign: number;
  planets: PlanetData[];
  moonNakshatra: string; moonNakshatraPada: number;
  currentDasha: string; nextDasha: string;
  birthTithi: string; birthPaksha: string;
  mangalDosha: boolean; kaalSarpDosha: boolean;
}

export function computeKundli(dob: string, tob: string, pob: string): KundliComputed | null {
  try {
    const [yr, mo, da] = dob.split("-").map(Number);
    const [hh, mm] = (tob || "12:00").split(":").map(Number);
    const ut  = hh + mm / 60 - 5.5;
    const jd  = toJD(yr, mo, da, ut);
    const T   = (jd - 2451545) / 36525;
    const D   = jd - 2451545;
    const ayanamsha = lahiriAyanamsha(jd);

    const trop0 = tropLons8(jd);
    const trop1 = tropLons8(jd + 1);
    const sid0  = trop0.map(l => m360(l - ayanamsha));
    const sid1  = trop1.map(l => m360(l - ayanamsha));
    const allLons = [...sid0, m360(sid0[7] + 180)]; // Ketu

    const retrogrades = [false,false,
      velRetro(sid0[2],sid1[2]),velRetro(sid0[3],sid1[3]),velRetro(sid0[4],sid1[4]),
      velRetro(sid0[5],sid1[5]),velRetro(sid0[6],sid1[6]),true,true];

    const sunSid = sid0[0];
    const combusts = allLons.map((lon, i) => {
      if (i===0||i===7||i===8) return false;
      let orb = COMBUST_ORB[i] ?? Infinity;
      // Retrograde planets have tighter combustion orbs (Parashara Hora Shastra 3.20)
      if (i===3 && retrogrades[3]) orb = 12;  // Mercury retro: 12° (vs 14° direct)
      if (i===5 && retrogrades[5]) orb = 8;   // Venus retro:   8° (vs 10° direct)
      let diff = Math.abs(lon - sunSid);
      if (diff > 180) diff = 360 - diff;
      return diff <= orb;
    });

    const [birthLat, birthLon] = getCityCoords(pob);
    const GMST = m360(280.46061837 + 360.98564736629 * D);
    const LST  = m360(GMST + birthLon);
    const eps  = 23.439 - 0.013 * T;
    const RAMC = LST * R;
    const E    = eps * R;
    const lat  = birthLat * R;
    // Standard ascendant formula: atan2(cos RAMC, –sin RAMC·cos ε – tan φ·sin ε)
    const yx   = Math.cos(RAMC);
    const xx   = -(Math.sin(RAMC)*Math.cos(E) + Math.tan(lat)*Math.sin(E));
    const lagnaLon  = m360(Math.atan2(yx, xx) / R - ayanamsha);
    const lagnaSign = Math.floor(lagnaLon / 30);

    const planets: PlanetData[] = allLons.map((lon, i) => {
      const sign  = Math.floor(lon / 30);
      const house = ((sign - lagnaSign + 12) % 12) + 1;
      const deg   = lon % 30;
      let status  = "सामान्य";
      const p = PLANETS[i];
      if (p.exalt >= 0 && p.exalt === sign) status = "उच्च";
      else if (p.debil >= 0 && p.debil === sign) status = "नीच";
      return { name: p.hi, rashi: RASHIS_HI[sign], sign, deg, house, status, retrograde: retrogrades[i], combust: combusts[i] };
    });

    // Moon nakshatra & pada
    const moonLon  = allLons[1];
    const nakIdx   = Math.floor(moonLon / NAK_SPAN) % 27;
    const nakFrac  = (moonLon % NAK_SPAN) / NAK_SPAN;
    const nakPada  = Math.floor(nakFrac * 4) + 1;

    // Vimshottari dasha
    const seqStart  = DASHA_SEQ.findIndex(d => d.pi === NAK_RULER[nakIdx]);
    const MS         = 365.25 * 86400 * 1000;
    const [y0,m0,d0] = dob.split("-").map(Number);
    let ms = new Date(y0, m0-1, d0).getTime() - nakFrac * DASHA_SEQ[seqStart].years * MS;
    const today = Date.now();
    let curIdx = seqStart;
    let nextIdx = (seqStart + 1) % 9;
    for (let i = 0; i < 18; i++) {
      const di = (seqStart + i) % 9;
      const end = ms + DASHA_SEQ[di].years * MS;
      if (ms <= today && today < end) { curIdx = di; nextIdx = (di+1)%9; break; }
      ms = end;
    }

    // Birth tithi
    const sunLonSid = allLons[0];
    const diff = ((moonLon - sunLonSid) % 360 + 360) % 360;
    const tithiIdx = Math.floor(diff / 12);
    const paksha   = tithiIdx < 15 ? "शुक्ल" : "कृष्ण";

    // Doshas
    const marsHouse = planets[2].house;
    const mangalDosha = [1,2,4,7,8,12].includes(marsHouse);
    const rahuLon = allLons[7]; const ketuLon = allLons[8];
    const inner = planets.slice(0, 7);
    const kaalSarpDosha = inner.every(p => {
      if (rahuLon < ketuLon) return p.sign * 30 + p.deg > rahuLon && p.sign * 30 + p.deg < ketuLon;
      return p.sign * 30 + p.deg > rahuLon || p.sign * 30 + p.deg < ketuLon;
    });

    return {
      lagnaRashi: RASHIS_HI[lagnaSign], lagnaSign,
      planets,
      moonNakshatra: NAKSHATRAS_HI[nakIdx], moonNakshatraPada: nakPada,
      currentDasha: DASHA_SEQ[curIdx].hi, nextDasha: DASHA_SEQ[nextIdx].hi,
      birthTithi: TITHI_HI[tithiIdx], birthPaksha: paksha,
      mangalDosha, kaalSarpDosha,
    };
  } catch {
    return null;
  }
}
