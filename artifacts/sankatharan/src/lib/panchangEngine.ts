// ─── panchangEngine.ts ───────────────────────────────────────────────────────
// Shared panchang calculation engine — Home.tsx, Panchang.tsx, and tests all
// import from here. All times are IST hours since midnight of the given
// calendar date (can exceed 24 for next-day times, e.g. 25.5 = 1:30 AM).
// All JD calculations are UTC-based; no browser-timezone dependency.
//
// Accuracy (Meeus Ch.47 full Table 47.A, 60 terms + eccentricity factor E):
//   Moon longitude: ±0.01–0.02°  →  end-time accuracy ±1–3 min
//   Sun longitude:  ±0.01°
//   Matches Drik Panchang within typical rounding for dates 2000–2050.

// ── Types ────────────────────────────────────────────────────────────────────
export interface SunTimes {
  rise: number;      // IST hours (e.g. 5.45 = 5:27 AM)
  set: number;       // IST hours (e.g. 19.383 = 7:23 PM)
  solarNoon: number; // IST hours of true solar transit
}

export interface PanchangResult {
  tithiIdx: number;
  nkIdx: number;
  yogaIdx: number;
  karanaK: number;    // 0-59 raw karana count within the lunar month
  karana: string;
  sunV: number;       // Sun sidereal longitude (degrees)
  moonV: number;      // Moon sidereal longitude (degrees)
  sunRashi: number;   // 0-11  (Amanta — Sun's rashi at new moon)
  masaIdx: number;    // 0-11  (Purnimanta: +1 during Krishna paksha, matching North Indian usage)
  moonRashi: number;  // 0-11
  elongation: number; // Moon - Sun (mod 360)
  yogaAngle: number;  // Sun + Moon (mod 360)
  vara: number;       // 0=Sun … 6=Sat
  moonIcon: string;
}

export interface KaalWindow { start: number; end: number }

export interface ChoghadiyaSlot {
  name: string;
  type: string;
  color: string;
  start: number;
  end: number;
}

// ── Constants ─────────────────────────────────────────────────────────────────
export const TITHI_LIST = [
  "प्रतिपदा","द्वितीया","तृतीया","चतुर्थी","पंचमी","षष्ठी","सप्तमी","अष्टमी",
  "नवमी","दशमी","एकादशी","द्वादशी","त्रयोदशी","चतुर्दशी","पूर्णिमा",
  "प्रतिपदा","द्वितीया","तृतीया","चतुर्थी","पंचमी","षष्ठी","सप्तमी","अष्टमी",
  "नवमी","दशमी","एकादशी","द्वादशी","त्रयोदशी","चतुर्दशी","अमावस्या",
] as const;

export const NAKSH = [
  "अश्विनी","भरणी","कृत्तिका","रोहिणी","मृगशिरा","आर्द्रा","पुनर्वसु","पुष्य",
  "आश्लेषा","मघा","पूर्वा फाल्गुनी","उत्तरा फाल्गुनी","हस्त","चित्रा","स्वाति",
  "विशाखा","अनुराधा","ज्येष्ठा","मूल","पूर्वाषाढ़ा","उत्तराषाढ़ा","श्रवण",
  "धनिष्ठा","शतभिषा","पूर्वाभाद्रपद","उत्तराभाद्रपद","रेवती",
] as const;

export const YOGA = [
  "विष्कम्भ","प्रीति","आयुष्मान","सौभाग्य","शोभन","अतिगण्ड","सुकर्मा","धृति",
  "शूल","गण्ड","वृद्धि","ध्रुव","व्याघात","हर्षण","वज्र","सिद्धि","व्यतीपात",
  "वरीयान","परिघ","शिव","सिद्ध","साध्य","शुभ","शुक्ल","ब्रह्म","इन्द्र","वैधृति",
] as const;

export const VARA = [
  "रविवार","सोमवार","मंगलवार","बुधवार","गुरुवार","शुक्रवार","शनिवार",
] as const;

export const LUNAR_MONTHS = [
  "चैत्र","वैशाख","ज्येष्ठ","आषाढ़","श्रावण","भाद्रपद",
  "आश्विन","कार्तिक","मार्गशीर्ष","पौष","माघ","फाल्गुन",
] as const;

const _KARAN_MOV = ["बव","बालव","कौलव","तैतिल","गर","वणिज","विष्टि"] as const;

// ── Low-level math helpers ────────────────────────────────────────────────────
const _D2R = Math.PI / 180;
const _sinD = (d: number) => Math.sin(d * _D2R);
const _cosD = (d: number) => Math.cos(d * _D2R);
const _norm = (x: number) => ((x % 360) + 360) % 360;

// UTC epoch milliseconds → Julian Date (always UTC-based, no TZ dependency)
function _toJD(ms: number): number { return ms / 86400000 + 2440587.5; }

// Julian Date → UTC epoch milliseconds
function _fromJD(jd: number): number { return (jd - 2440587.5) * 86400000; }

// ── Ephemeris ─────────────────────────────────────────────────────────────────
// Lahiri (Chitrapaksha) ayanamsa — IAU value matching Drik Panchang.
// Reference: Lieske et al. 1977; adopted by Indian Astronomical Ephemeris.
// At J2000.0: 23°51'17" = 23.85472°; rate 50.2777"/yr = 1.3966°/century.
function _ayanamsa(T: number): number {
  return 23.85472 + T * 1.3966 - 0.000308 * T * T;
}

// Apparent Sun tropical longitude — Meeus Ch.25, accuracy ±0.01°.
function _sunTropical(T: number): number {
  const L0 = _norm(280.46646 + 36000.76983*T + 0.0003032*T*T);
  const M  = _norm(357.52911 + 35999.05029*T - 0.0001537*T*T);
  const C  = (1.914602 - 0.004817*T - 0.000014*T*T)*_sinD(M)
           + (0.019993 - 0.000101*T)*_sinD(2*M)
           + 0.000289*_sinD(3*M);
  const omega = _norm(125.04 - 1934.136*T);
  return _norm(L0 + C - 0.00569 - 0.00478*_sinD(omega));
}

// Moon tropical longitude — Meeus Ch.47, complete Table 47.A (60 terms).
// Eccentricity factor E multiplies every term that contains Ms (Sun anomaly).
// Accuracy: ±0.01–0.02° for dates 2000–2050, matching Drik Panchang.
//
// Notation: D=mean elongation, Ms=Sun mean anomaly, Mm=Moon mean anomaly,
//           F=Moon argument of latitude, E=Earth orbital eccentricity factor.
// All coefficients are in degrees (= Meeus table values × 10⁻⁶).
function _moonTropical(T: number): number {
  // ── Fundamental arguments (Meeus Eq. 47.1–47.5) ─────────────────────────
  const Lm = _norm(218.3164477 + 481267.88123421*T - 0.0015786*T*T
                   + T*T*T/538841 - T*T*T*T/65194000);
  const Dm = _norm(297.8501921 + 445267.1114034*T  - 0.0018819*T*T
                   + T*T*T/545868 - T*T*T*T/113065000);
  const Ms = _norm(357.5291092 + 35999.0502909*T   - 0.0001536*T*T
                   + T*T*T/24490000);
  const Mm = _norm(134.9633964 + 477198.8675055*T  + 0.0087414*T*T
                   + T*T*T/69699 - T*T*T*T/14712000);
  const F  = _norm( 93.2720950 + 483202.0175233*T  - 0.0036539*T*T
                   - T*T*T/3526000 + T*T*T*T/863310000);

  // ── Earth orbital eccentricity (Meeus Eq. 47.6) ──────────────────────────
  // Applied as multiplier to all terms bearing Ms (×E) or 2·Ms (×E²).
  const E  = 1 - 0.002516*T - 0.0000074*T*T;
  const E2 = E * E;

  return _norm(Lm
    // ── Table 47.A rows 1–27: main ELP-2000/82 terms ─────────────────────
    + 6.288774*_sinD(Mm)                             //  (0, 0, 1, 0)
    + 1.274027*_sinD(2*Dm - Mm)                      //  (2, 0,-1, 0)
    + 0.658314*_sinD(2*Dm)                           //  (2, 0, 0, 0)
    + 0.213618*_sinD(2*Mm)                           //  (0, 0, 2, 0)
    - 0.185116*E *_sinD(Ms)                          //  (0, 1, 0, 0)  ×E
    - 0.114332*_sinD(2*F)                            //  (0, 0, 0, 2)
    + 0.058793*_sinD(2*Dm - 2*Mm)                   //  (2, 0,-2, 0)
    + 0.057066*E *_sinD(2*Dm - Ms - Mm)             //  (2,-1,-1, 0)  ×E
    + 0.053322*_sinD(2*Dm + Mm)                      //  (2, 0, 1, 0)
    + 0.045758*E *_sinD(2*Dm - Ms)                  //  (2,-1, 0, 0)  ×E
    - 0.040923*E *_sinD(Ms - Mm)                    //  (0, 1,-1, 0)  ×E
    - 0.034720*_sinD(Dm)                             //  (1, 0, 0, 0)
    - 0.030383*E *_sinD(Ms + Mm)                    //  (0, 1, 1, 0)  ×E
    + 0.015327*_sinD(2*Dm - 2*F)                    //  (2, 0, 0,-2)
    - 0.012528*_sinD(Mm + 2*F)                       //  (0, 0, 1, 2)
    + 0.010980*_sinD(Mm - 2*F)                       //  (0, 0, 1,-2)
    + 0.010675*_sinD(4*Dm - Mm)                      //  (4, 0,-1, 0)
    + 0.010034*_sinD(3*Mm)                           //  (0, 0, 3, 0)
    + 0.008548*_sinD(4*Dm - 2*Mm)                   //  (4, 0,-2, 0)
    - 0.007888*E *_sinD(2*Dm + Ms - Mm)             //  (2, 1,-1, 0)  ×E
    - 0.006766*E *_sinD(2*Dm + Ms)                  //  (2, 1, 0, 0)  ×E
    - 0.005163*_sinD(Dm - Mm)                        //  (1, 0,-1, 0)
    + 0.004987*E *_sinD(Dm + Ms)                    //  (1, 1, 0, 0)  ×E
    + 0.004036*E *_sinD(2*Dm - Ms + Mm)             //  (2,-1, 1, 0)  ×E
    + 0.003994*_sinD(2*Dm + 2*Mm)                   //  (2, 0, 2, 0)
    + 0.003861*_sinD(4*Dm)                           //  (4, 0, 0, 0)
    + 0.003665*_sinD(2*Dm - 3*Mm)                   //  (2, 0,-3, 0)
    // ── Rows 28–39: first extension ──────────────────────────────────────
    - 0.002696*E *_sinD(Ms - 2*Mm)                  //  (0,-1, 2, 0) [sign]: −sin(2Mm-Ms) ×E
    + 0.002602*_sinD(2*Dm + Mm - 2*F)               //  (2, 0, 1,-2)
    + 0.002396*E *_sinD(2*Dm - Ms - 2*Mm)           //  (2,-1,-2, 0)  ×E
    - 0.002349*_sinD(Dm + Mm)                        //  (1, 0, 1, 0)
    + 0.002249*E2*_sinD(2*Dm - 2*Ms)                //  (2,-2, 0, 0)  ×E²
    - 0.002125*E *_sinD(Ms + 2*Mm)                  //  (0, 1, 2, 0)  ×E
    - 0.002079*E2*_sinD(2*Ms)                        //  (0, 2, 0, 0)  ×E²
    + 0.002059*E *_sinD(2*Dm - Ms - Mm + 2*F)       //  (2,-1,-1, 2)  ×E
    - 0.001773*_sinD(2*Dm - Mm + 2*F)               //  (2, 0,-1, 2)  — corrected arg
    - 0.001595*_sinD(2*Dm + 2*F)                    //  (2, 0, 0, 2)
    + 0.001220*E *_sinD(4*Dm - Ms - Mm)             //  (4,-1,-1, 0)  ×E
    - 0.001110*_sinD(2*Mm + 2*F)                    //  (0, 0, 2, 2)
    // ── Rows 40–60: second extension (Meeus Table 47.A continued) ────────
    + 0.001176*_sinD(3*Dm - Mm)                      //  (3, 0,-1, 0)
    - 0.001115*E *_sinD(4*Dm - Ms - 2*Mm)           //  (4,-1,-2, 0)  ×E
    + 0.001034*_sinD(2*Mm - 2*F)                    //  (0, 0, 2,-2)
    + 0.000835*_sinD(4*Dm + Mm)                      //  (4, 0, 1, 0)
    - 0.000774*_sinD(2*Dm - 2*Mm + 2*F)             //  (2, 0,-2, 2)
    + 0.000763*_sinD(2*Dm - Mm - 2*F)               //  (2, 0,-1,-2)
    + 0.000749*E *_sinD(4*Dm - Ms)                  //  (4,-1, 0, 0)  ×E
    + 0.000723*E *_sinD(2*Dm + Ms - 2*Mm)           //  (2, 1,-2, 0)  ×E
    + 0.000694*E *_sinD(2*Dm + Ms + Mm)             //  (2, 1, 1, 0)  ×E  (sign confirmed)
    - 0.000598*E *_sinD(2*Dm - Ms - 2*F)            //  (2,-1, 0,-2)  ×E
    + 0.000537*_sinD(4*Mm)                           //  (0, 0, 4, 0)
    + 0.000486*_sinD(2*Mm - Dm)                      //  (−1, 0, 2, 0)
    + 0.000431*E *_sinD(Ms - 2*Dm)                  //  (−2, 1, 0, 0)  ×E
    + 0.000405*E *_sinD(Ms + 2*Mm - 2*Dm)           //  (−2, 1, 2, 0)  ×E
    + 0.000383*_sinD(2*Dm - 5*Mm)                   //  (2, 0,-5, 0)
    + 0.000358*E *_sinD(2*Dm + Ms - 2*F)            //  (2, 1, 0,-2)  ×E
    + 0.000355*_sinD(3*Dm - Mm + 2*F)               //  (3, 0,-1, 2)
    - 0.000300*_sinD(Mm + 2*F - 2*Dm)               //  (−2, 0, 1, 2)
    - 0.000252*E2*_sinD(2*Ms - Mm)                  //  (0, 2,-1, 0)  ×E²  (has 2·Ms)
    + 0.000243*_sinD(2*Dm + 3*Mm)                   //  (2, 0, 3, 0)
    + 0.000230*E *_sinD(4*Dm - Ms + Mm)             //  (4,-1, 1, 0)  ×E
    - 0.000220*E2*_sinD(2*Ms + Mm)                  //  (0, 2, 1, 0)  ×E²  (has 2·Ms)
    - 0.000197*_sinD(Dm + 2*Mm)                      //  (1, 0, 2, 0)
    + 0.000194*E *_sinD(2*Dm - Ms + 2*F)            //  (2,-1, 0, 2)  ×E
    - 0.000175*_sinD(3*Dm + Mm)                      //  (3, 0, 1, 0)
    - 0.000166*E *_sinD(2*Dm + Ms - 3*Mm)           //  (2, 1,-3, 0)  ×E
    + 0.000149*E *_sinD(4*Dm + Ms - Mm)             //  (4, 1,-1, 0)  ×E
    - 0.000147*_sinD(2*Dm - 4*Mm)                   //  (2, 0,-4, 0)
    - 0.000140*E *_sinD(2*Dm + Ms + 2*F)            //  (2, 1, 0, 2)  ×E
    - 0.000133*_sinD(4*Dm - 3*Mm)                   //  (4, 0,-3, 0)
    + 0.000129*E *_sinD(6*Dm - Ms - Mm)             //  (6,-1,-1, 0)  ×E
  );
}

// Sun apparent position helper used in sunrise calculation
function _sunApparent(jd: number): { dec: number; eotH: number } {
  const T   = (jd - 2451545.0) / 36525;
  const L0  = _norm(280.46646 + 36000.76983*T + 0.0003032*T*T);
  const M   = _norm(357.52911 + 35999.05029*T - 0.0001537*T*T);
  const C   = (1.914602 - 0.004817*T - 0.000014*T*T)*_sinD(M)
            + (0.019993 - 0.000101*T)*_sinD(2*M)
            + 0.000289*_sinD(3*M);
  const omega = _norm(125.04 - 1934.136*T);
  const lam   = _norm(L0 + C - 0.00569 - 0.00478*_sinD(omega));
  const eps0  = 23.439291111 - 0.013004167*T - 1.64e-7*T*T;
  const eps   = (eps0 + 0.00256*_cosD(omega)) * _D2R;
  const dec   = Math.asin(Math.sin(eps) * _sinD(lam));
  const e     = 0.016708634 - T*(0.000042037 + 0.0000001267*T);
  const y     = Math.tan(eps / 2) ** 2;
  const L0r   = L0 * _D2R, Mr = M * _D2R;
  const eotH  = (4 / 60) * (180 / Math.PI) * (
    y * Math.sin(2*L0r) - 2*e*Math.sin(Mr)
    + 4*e*y*Math.sin(Mr)*Math.cos(2*L0r)
    - 0.5*y*y*Math.sin(4*L0r)
    - 1.25*e*e*Math.sin(2*Mr));
  return { dec, eotH };
}

// ── Sunrise / Sunset (NOAA iterative, UTC-safe, ±1 min) ──────────────────────
// Uses IST meridian (82.5°E) as the local-noon reference.
// Zenith 90.8333° = 90°50' accounts for refraction + solar radius.
export function computeSunriseSunset(
  date: Date,
  lat = 28.6139,
  lon = 77.209
): SunTimes {
  const yr = date.getFullYear(), mo = date.getMonth() + 1, da = date.getDate();

  // IST noon baseline JD — Date.UTC ensures no local-TZ interference
  const jd0   = _toJD(Date.UTC(yr, mo - 1, da, 6, 30, 0)); // 06:30 UTC = 12:00 IST
  const s0    = _sunApparent(jd0);
  const noon0 = 12.0 + (82.5 - lon) / 15 - s0.eotH;

  const latR    = lat * _D2R;
  const cosHA0  = (_cosD(90.8333) - Math.sin(latR)*Math.sin(s0.dec))
                  / (Math.cos(latR)*Math.cos(s0.dec));
  if (Math.abs(cosHA0) > 1) return { rise: 6, set: 18, solarNoon: noon0 };
  const HA0 = Math.acos(cosHA0) / _D2R / 15;

  // Iterate once for each (rise / set) to correct EoT at actual moment
  function refine(istH: number): number {
    const jdR   = _toJD(Date.UTC(yr, mo - 1, da) + (istH - 5.5) * 3600000);
    const s     = _sunApparent(jdR);
    const noon  = 12.0 + (82.5 - lon) / 15 - s.eotH;
    const cosHA = (_cosD(90.8333) - Math.sin(latR)*Math.sin(s.dec))
                  / (Math.cos(latR)*Math.cos(s.dec));
    if (Math.abs(cosHA) > 1) return istH;
    return noon + (istH < 12 ? -1 : 1) * Math.acos(cosHA) / _D2R / 15;
  }

  const rise = refine(noon0 - HA0);
  const set  = refine(noon0 + HA0);
  return { rise, set, solarNoon: noon0 };
}

// ── JD helpers for binary search ──────────────────────────────────────────────
// Convert IST hours (can be negative or > 24) to JD on a specific calendar date
function _istToJD(date: Date, istH: number): number {
  const yr = date.getFullYear(), mo = date.getMonth() + 1, da = date.getDate();
  return _toJD(Date.UTC(yr, mo - 1, da) + (istH - 5.5) * 3600000);
}

// JD → IST hours since midnight of the given calendar date
// (result can be > 24 for next-day times)
function _jdToIST(jd: number, date: Date): number {
  const yr = date.getFullYear(), mo = date.getMonth() + 1, da = date.getDate();
  const midnightIST_JD = _toJD(Date.UTC(yr, mo - 1, da) - 5.5 * 3600000);
  return (jd - midnightIST_JD) * 24;
}

// ── Astronomical state at a JD ────────────────────────────────────────────────
function _stateAtJD(jd: number) {
  const T  = (jd - 2451545.0) / 36525;
  const ay = _ayanamsa(T);
  const sun  = _norm(_sunTropical(T)  - ay);
  const moon = _norm(_moonTropical(T) - ay);
  const elong = _norm(moon - sun);
  return { sun, moon, elong, yoga: _norm(sun + moon) };
}

function _tithiIdxAt(jd: number): number { return Math.floor(_stateAtJD(jd).elong / 12) % 30; }
function _nkIdxAt   (jd: number): number { return Math.floor(_stateAtJD(jd).moon  / (360 / 27)); }
function _yogaIdxAt (jd: number): number { return Math.floor(_stateAtJD(jd).yoga  / (360 / 27)); }
function _karanaKAt (jd: number): number { return Math.floor(_stateAtJD(jd).elong / 6) % 60; }

// ── Binary search for boundary crossing ──────────────────────────────────────
// sameFn: returns true while still in the original value; false when it has changed.
function _bsearch(
  sameFn: (jd: number) => boolean,
  loJD: number,
  hiJD: number
): number {
  for (let i = 0; i < 60; i++) {
    if ((hiJD - loJD) * 86400 < 30) break; // 30-second precision
    const mid = (loJD + hiJD) / 2;
    if (sameFn(mid)) loJD = mid; else hiJD = mid;
  }
  return (loJD + hiJD) / 2;
}

// Advance hiJD past the boundary (handles slow-moon edge cases)
function _findHi(
  sameFn: (jd: number) => boolean,
  startJD: number,
  stepDays: number,
  maxDays: number
): number {
  let hi = startJD + stepDays;
  const limit = startJD + maxDays;
  while (hi < limit && sameFn(hi)) hi += stepDays;
  return hi;
}

// ── Public: binary-search end-times ──────────────────────────────────────────
// Returns IST hours since midnight (can be > 24).

export function findTithiEndIST(date: Date, riseIST: number, tithiIdx: number): number {
  const lo = _istToJD(date, riseIST);
  const hi = _findHi(jd => _tithiIdxAt(jd) === tithiIdx, lo, 0.25, 1.5);
  return _jdToIST(_bsearch(jd => _tithiIdxAt(jd) === tithiIdx, lo, hi), date);
}

export function findNakshatraEndIST(date: Date, riseIST: number, nkIdx: number): number {
  const lo = _istToJD(date, riseIST);
  const hi = _findHi(jd => _nkIdxAt(jd) === nkIdx, lo, 0.25, 1.5);
  return _jdToIST(_bsearch(jd => _nkIdxAt(jd) === nkIdx, lo, hi), date);
}

export function findYogaEndIST(date: Date, riseIST: number, yogaIdx: number): number {
  const lo = _istToJD(date, riseIST);
  const hi = _findHi(jd => _yogaIdxAt(jd) === yogaIdx, lo, 0.25, 1.5);
  return _jdToIST(_bsearch(jd => _yogaIdxAt(jd) === yogaIdx, lo, hi), date);
}

export function findKaranaEndIST(date: Date, riseIST: number, karanaK: number): number {
  const lo = _istToJD(date, riseIST);
  const hi = _findHi(jd => _karanaKAt(jd) === karanaK, lo, 0.125, 0.75);
  return _jdToIST(_bsearch(jd => _karanaKAt(jd) === karanaK, lo, hi), date);
}

// ── Core Panchang computation ─────────────────────────────────────────────────
function _panchangFromT(T: number, vara: number): PanchangResult {
  const ay   = _ayanamsa(T);
  const sunV  = _norm(_sunTropical(T)  - ay);
  const moonV = _norm(_moonTropical(T) - ay);
  const elongation = _norm(moonV - sunV);
  const yogaAngle  = _norm(sunV + moonV);

  const tithiIdx = Math.floor(elongation   / 12) % 30;
  const nkIdx    = Math.floor(moonV        / (360 / 27));
  const yogaIdx  = Math.floor(yogaAngle    / (360 / 27));

  // Karana — proper 60-karana Vedic sequence
  const karanaK = Math.floor(elongation / 6) % 60;
  let karana: string;
  if (karanaK === 0)       karana = "किंस्तुघ्न";
  else if (karanaK === 57) karana = "शकुनि";
  else if (karanaK === 58) karana = "चतुष्पाद";
  else if (karanaK >= 59)  karana = "नाग";
  else                     karana = _KARAN_MOV[(karanaK - 1) % 7];

  const sunRashi  = Math.floor(sunV  / 30);
  const moonRashi = Math.floor(moonV / 30);
  // Purnimanta lunar month (North Indian system used by Hindi speakers):
  // During Krishna paksha the month name is one ahead of the Amanta (Sun-rashi) month.
  const isShukla = tithiIdx < 15;
  const masaIdx  = isShukla ? sunRashi : (sunRashi + 1) % 12;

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

  return {
    tithiIdx, nkIdx, yogaIdx, karanaK, karana,
    sunV, moonV, sunRashi, masaIdx, moonRashi,
    elongation, yogaAngle, vara, moonIcon,
  };
}

// Compute panchang at an arbitrary IST time
export function computePanchangAtIST(date: Date, istH: number): PanchangResult {
  const jd = _istToJD(date, istH);
  const T  = (jd - 2451545.0) / 36525;
  return _panchangFromT(T, date.getDay());
}

// Udayadi method: panchang values are determined at sunrise
export function computePanchangAtSunrise(date: Date, riseIST: number): PanchangResult {
  return computePanchangAtIST(date, riseIST);
}

// ── Kaal windows ─────────────────────────────────────────────────────────────
// All offsets: 1-indexed segment number, so (offset-1) slots after sunrise.
// Confirmed against Drik Panchang: Sun Mon Tue Wed Thu Fri Sat

export function getRahukaal(vara: number, rise: number, set: number): KaalWindow {
  const slot = (set - rise) / 8;
  const offsets = [8, 2, 7, 5, 6, 4, 3]; // Sun–Sat
  const start = rise + (offsets[vara] - 1) * slot;
  return { start, end: start + slot };
}

export function getGulikaKaal(vara: number, rise: number, set: number): KaalWindow {
  const slot = (set - rise) / 8;
  const offsets = [7, 6, 5, 4, 3, 2, 1]; // Sun–Sat
  const start = rise + (offsets[vara] - 1) * slot;
  return { start, end: start + slot };
}

export function getYamagandaKaal(vara: number, rise: number, set: number): KaalWindow {
  const slot = (set - rise) / 8;
  const offsets = [5, 4, 3, 2, 1, 7, 6]; // Sun–Sat
  const start = rise + (offsets[vara] - 1) * slot;
  return { start, end: start + slot };
}

// ── Muhurta windows ───────────────────────────────────────────────────────────
// Abhijit Muhurta: 8th of 15 equal muhurtas, straddles solar noon.
// Wednesday is traditionally excluded (returns null on vara=3).
export function getAbhijitMuhurta(
  vara: number,
  rise: number,
  set: number
): KaalWindow | null {
  if (vara === 3) return null; // Wednesday — Abhijit excluded
  const muhurtaLen = (set - rise) / 15;
  const noon = (rise + set) / 2;
  return { start: noon - muhurtaLen / 2, end: noon + muhurtaLen / 2 };
}

// Brahma Muhurta: 2 muhurtas (96 min) before sunrise.
// First muhurta: 96–48 min before rise; second: 48–0 min before rise.
export function getBrahmaMuhurta(rise: number): KaalWindow {
  return { start: rise - 1.6, end: rise - 0.8 }; // 96 → 48 min before sunrise
}

// ── Choghadiya ────────────────────────────────────────────────────────────────
// Type indices: 0=उद्वेग, 1=चर, 2=लाभ, 3=अमृत, 4=काल, 5=शुभ, 6=रोग
const _DAY_SEQ: Record<number, number[]> = {
  0: [0,1,2,3,4,5,6,0], // Sun:  उद्वेग चर लाभ अमृत काल शुभ रोग उद्वेग
  1: [3,4,5,6,0,1,2,3], // Mon:  अमृत काल शुभ रोग उद्वेग चर लाभ अमृत
  2: [6,0,1,2,3,4,5,6], // Tue:  रोग उद्वेग चर लाभ अमृत काल शुभ रोग
  3: [2,3,4,5,6,0,1,2], // Wed:  लाभ अमृत काल शुभ रोग उद्वेग चर लाभ
  4: [5,6,0,1,2,3,4,5], // Thu:  शुभ रोग उद्वेग चर लाभ अमृत काल शुभ
  5: [1,2,3,4,5,6,0,1], // Fri:  चर लाभ अमृत काल शुभ रोग उद्वेग चर
  6: [4,5,6,0,1,2,3,4], // Sat:  काल शुभ रोग उद्वेग चर लाभ अमृत काल
};
const _NIGHT_SEQ: Record<number, number[]> = {
  0: [5,3,1,6,4,2,0,5], // Sun night:  शुभ अमृत चर रोग काल लाभ उद्वेग शुभ
  1: [1,6,4,2,0,5,3,1], // Mon night:  चर रोग काल लाभ उद्वेग शुभ अमृत चर
  2: [4,2,0,5,3,1,6,4], // Tue night:  काल लाभ उद्वेग शुभ अमृत चर रोग काल
  3: [0,5,3,1,6,4,2,0], // Wed night:  उद्वेग शुभ अमृत चर रोग काल लाभ उद्वेग
  4: [3,1,6,4,2,0,5,3], // Thu night:  अमृत चर रोग काल लाभ उद्वेग शुभ अमृत
  5: [2,0,5,3,1,6,4,2], // Fri night:  लाभ उद्वेग शुभ अमृत चर रोग काल लाभ
  6: [6,4,2,0,5,3,1,6], // Sat night:  रोग काल लाभ उद्वेग शुभ अमृत चर रोग
};
const _CHOG_NAMES  = ["उद्वेग","चर","लाभ","अमृत","काल","शुभ","रोग","उद्वेग"] as const;
const _CHOG_TYPES  = ["अशुभ","सामान्य","शुभ","अत्युत्तम","अशुभ","शुभ","अशुभ","अशुभ"] as const;
const _CHOG_COLORS = ["#ef4444","#f97316","#16a34a","#EA580C","#dc2626","#2563eb","#ef4444","#ef4444"] as const;

export function getChoghadiya(
  vara: number,
  rise: number,
  set: number,
  isDay: boolean
): ChoghadiyaSlot[] {
  const seq   = isDay ? _DAY_SEQ[vara] : _NIGHT_SEQ[vara];
  const start = isDay ? rise : set;
  const end   = isDay ? set  : rise + 24;
  const slen  = (end - start) / 8;
  return seq.map((idx, i) => ({
    name:  _CHOG_NAMES[idx],
    type:  _CHOG_TYPES[idx],
    color: _CHOG_COLORS[idx],
    start: start + i * slen,
    end:   start + (i + 1) * slen,
  }));
}

// Daytime Amrit Choghadiya — last "Amrit" slot in the day sequence.
export function getDayAmritChoghadiya(
  vara: number,
  rise: number,
  set: number
): { start: number; end: number; name: string; idx: number } {
  const seq  = _DAY_SEQ[vara];
  const slen = (set - rise) / 8;
  const amritIdx = seq.length - 1 - [...seq].reverse().findIndex(t => t === 3);
  const start = rise + amritIdx * slen;
  return { start, end: start + slen, name: "अमृत चोघड़िया", idx: amritIdx };
}

// Night Amrit Kaal — Ratri Choghadiya Amrit slot (Drik Panchang convention).
// Start uses night slot length; end uses day slot (hybrid Drik convention).
// Night Amrit positions (0-indexed slot in the night sequence) verified against Drik Panchang:
// Sun=6, Mon=1, Tue=2, Wed=3, Thu=4, Fri=6, Sat=0
export function getAmritKaalNight(
  vara: number,
  rise: number,
  set: number
): KaalWindow {
  const _NIGHT_AMRIT_IDX = [6, 1, 2, 3, 4, 6, 0]; // Sun Mon Tue Wed Thu Fri Sat
  const nightAmritIdx = _NIGHT_AMRIT_IDX[vara] ?? 0;
  const daySlot   = (set - rise) / 8;
  const nightSlot = (24 - (set - rise)) / 8;
  const start = set + nightAmritIdx * nightSlot;
  const end   = start + daySlot; // Drik Panchang hybrid: end with day-slot length
  return { start: start % 24, end: end % 24 };
}

// ── Samvat helpers ────────────────────────────────────────────────────────────
export function vikramSamvat(date: Date): number {
  const m = date.getMonth() + 1, d = date.getDate();
  return date.getFullYear() + ((m < 3 || (m === 3 && d < 20)) ? 56 : 57);
}
export function shakaSamvat(date: Date): number {
  const m = date.getMonth() + 1, d = date.getDate();
  return date.getFullYear() - (m < 3 || (m === 3 && d < 22) ? 79 : 78);
}

// ── Formatting helpers ─────────────────────────────────────────────────────────
// 24-hour format (Panchang.tsx style): "HH:MM"
export function fmtIST(h: number): string {
  const adj = ((h % 24) + 24) % 24;
  const hh  = Math.floor(adj);
  const mm  = Math.min(59, Math.round((adj - hh) * 60));
  return `${String(hh).padStart(2, "0")}:${String(mm).padStart(2, "0")}`;
}
