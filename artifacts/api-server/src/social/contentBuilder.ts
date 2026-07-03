// ─── contentBuilder.ts ───────────────────────────────────────────────────────
// Builds today's panchang content for the daily social media poster.
// Ported from panchangEngine.ts (frontend) — kept self-contained so the API
// server has no dependency on the Vite frontend package.

const D2R = Math.PI / 180;
const sinD = (d: number) => Math.sin(d * D2R);
const cosD = (d: number) => Math.cos(d * D2R);
const norm = (x: number) => ((x % 360) + 360) % 360;

function toJD(ms: number) { return ms / 86400000 + 2440587.5; }

function ayanamsa(T: number) {
  return 23.85472 + T * 1.3966 - 0.000308 * T * T;
}

function sunTropical(T: number): number {
  const L0 = norm(280.46646 + 36000.76983 * T + 0.0003032 * T * T);
  const M  = norm(357.52911 + 35999.05029 * T - 0.0001537 * T * T);
  const C  = (1.914602 - 0.004817*T - 0.000014*T*T)*sinD(M)
           + (0.019993 - 0.000101*T)*sinD(2*M)
           + 0.000289*sinD(3*M);
  const omega = norm(125.04 - 1934.136 * T);
  return norm(L0 + C - 0.00569 - 0.00478 * sinD(omega));
}

function moonTropical(T: number): number {
  const Lm = norm(218.3164477 + 481267.88123421*T - 0.0015786*T*T + T*T*T/538841 - T*T*T*T/65194000);
  const Dm = norm(297.8501921 + 445267.1114034*T  - 0.0018819*T*T + T*T*T/545868 - T*T*T*T/113065000);
  const Ms = norm(357.5291092 + 35999.0502909*T   - 0.0001536*T*T + T*T*T/24490000);
  const Mm = norm(134.9633964 + 477198.8675055*T  + 0.0087414*T*T + T*T*T/69699 - T*T*T*T/14712000);
  const F  = norm( 93.2720950 + 483202.0175233*T  - 0.0036539*T*T - T*T*T/3526000 + T*T*T*T/863310000);
  const E  = 1 - 0.002516*T - 0.0000074*T*T;
  const E2 = E * E;
  return norm(Lm
    + 6.288774*sinD(Mm)
    + 1.274027*sinD(2*Dm - Mm)
    + 0.658314*sinD(2*Dm)
    + 0.213618*sinD(2*Mm)
    - 0.185116*E *sinD(Ms)
    - 0.114332*sinD(2*F)
    + 0.058793*sinD(2*Dm - 2*Mm)
    + 0.057066*E *sinD(2*Dm - Ms - Mm)
    + 0.053322*sinD(2*Dm + Mm)
    + 0.045758*E *sinD(2*Dm - Ms)
    - 0.040923*E *sinD(Ms - Mm)
    - 0.034720*sinD(Dm)
    - 0.030383*E *sinD(Ms + Mm)
    + 0.015327*sinD(2*Dm - 2*F)
    - 0.012528*sinD(Mm + 2*F)
    + 0.010980*sinD(Mm - 2*F)
    + 0.010675*sinD(4*Dm - Mm)
    + 0.010034*sinD(3*Mm)
    + 0.008548*sinD(4*Dm - 2*Mm)
    - 0.007888*E *sinD(2*Dm + Ms - Mm)
    - 0.006766*E *sinD(2*Dm + Ms)
    - 0.005163*sinD(Dm - Mm)
    + 0.004987*E *sinD(Dm + Ms)
    + 0.004036*E *sinD(2*Dm - Ms + Mm)
    + 0.003994*sinD(2*Dm + 2*Mm)
    + 0.003861*sinD(4*Dm)
    + 0.003665*sinD(2*Dm - 3*Mm)
    - 0.002696*E *sinD(Ms - 2*Mm)
    + 0.002602*sinD(2*Dm + Mm - 2*F)
    + 0.002396*E *sinD(2*Dm - Ms - 2*Mm)
    - 0.002349*sinD(Dm + Mm)
    + 0.002249*E2*sinD(2*Dm - 2*Ms)
    - 0.002125*E *sinD(Ms + 2*Mm)
    - 0.002079*E2*sinD(2*Ms)
    + 0.002059*E *sinD(2*Dm - Ms - Mm + 2*F)
    - 0.001773*sinD(2*Dm - Mm + 2*F)
    - 0.001595*sinD(2*Dm + 2*F)
    + 0.001220*E *sinD(4*Dm - Ms - Mm)
    - 0.001110*sinD(2*Mm + 2*F)
    + 0.001176*sinD(3*Dm - Mm)
    - 0.001115*E *sinD(4*Dm - Ms - 2*Mm)
    + 0.001034*sinD(2*Mm - 2*F)
    + 0.000835*sinD(4*Dm + Mm)
    - 0.000774*sinD(2*Dm - 2*Mm + 2*F)
    + 0.000763*sinD(2*Dm - Mm - 2*F)
    + 0.000749*E *sinD(4*Dm - Ms)
    + 0.000723*E *sinD(2*Dm + Ms - 2*Mm)
    + 0.000694*E *sinD(2*Dm + Ms + Mm)
    - 0.000598*E *sinD(2*Dm - Ms - 2*F)
    + 0.000537*sinD(4*Mm)
    + 0.000486*sinD(2*Mm - Dm)
    + 0.000431*E *sinD(Ms - 2*Dm)
    + 0.000405*E *sinD(Ms + 2*Mm - 2*Dm)
    + 0.000383*sinD(2*Dm - 5*Mm)
    + 0.000358*E *sinD(2*Dm + Ms - 2*F)
    - 0.000300*sinD(Mm + 2*F - 2*Dm)
    - 0.000252*E2*sinD(2*Ms - Mm)
    + 0.000243*sinD(2*Dm + 3*Mm)
    + 0.000230*E *sinD(4*Dm - Ms + Mm)
    - 0.000220*E2*sinD(2*Ms + Mm)
    - 0.000197*sinD(Dm + 2*Mm)
    + 0.000194*E *sinD(2*Dm - Ms + 2*F)
    - 0.000175*sinD(3*Dm + Mm)
    - 0.000166*E *sinD(2*Dm + Ms - 3*Mm)
    + 0.000149*E *sinD(4*Dm + Ms - Mm)
    - 0.000147*sinD(2*Dm - 4*Mm)
    - 0.000140*E *sinD(2*Dm + Ms + 2*F)
    - 0.000133*sinD(4*Dm - 3*Mm)
    + 0.000129*E *sinD(6*Dm - Ms - Mm)
  );
}

// NOAA sunrise helper for Delhi (default) — accuracy ±1 min
function sunApparent(jd: number): { dec: number; eotH: number } {
  const T   = (jd - 2451545.0) / 36525;
  const L0  = norm(280.46646 + 36000.76983*T);
  const M   = norm(357.52911 + 35999.05029*T);
  const C   = (1.914602 - 0.004817*T)*sinD(M) + 0.019993*sinD(2*M);
  const omega = norm(125.04 - 1934.136*T);
  const lam   = norm(L0 + C - 0.00569 - 0.00478*sinD(omega));
  const eps0  = 23.439291111 - 0.013004167*T;
  const eps   = (eps0 + 0.00256*cosD(omega)) * D2R;
  const dec   = Math.asin(Math.sin(eps) * sinD(lam));
  const e     = 0.016708634 - T*(0.000042037);
  const y     = Math.tan(eps/2)**2;
  const L0r   = L0*D2R, Mr = M*D2R;
  const eotH  = (4/60)*(180/Math.PI)*(
    y*Math.sin(2*L0r) - 2*e*Math.sin(Mr)
    + 4*e*y*Math.sin(Mr)*Math.cos(2*L0r)
    - 0.5*y*y*Math.sin(4*L0r)
    - 1.25*e*e*Math.sin(2*Mr)
  );
  return { dec, eotH };
}

function getSunriseSunset(date: Date, lat = 28.6139, lon = 77.209): { rise: string; set: string } {
  const yr = date.getFullYear(), mo = date.getMonth()+1, da = date.getDate();
  const jd0 = toJD(Date.UTC(yr, mo-1, da, 6, 30, 0));
  const s0  = sunApparent(jd0);
  const noon0 = 12.0 + (82.5 - lon)/15 - s0.eotH;
  const latR  = lat * D2R;
  const cosHA0 = (cosD(90.8333) - Math.sin(latR)*Math.sin(s0.dec)) / (Math.cos(latR)*Math.cos(s0.dec));
  if (Math.abs(cosHA0) > 1) return { rise: "6:00 AM", set: "6:00 PM" };
  const HA0 = Math.acos(cosHA0) / D2R / 15;
  const istH_rise = noon0 - HA0;
  const istH_set  = noon0 + HA0;
  const fmt = (h: number) => {
    const t = h < 0 ? h + 24 : h > 24 ? h - 24 : h;
    const hh = Math.floor(t);
    const mm = Math.round((t - hh) * 60);
    const ampm = hh >= 12 ? "PM" : "AM";
    return `${hh > 12 ? hh - 12 : hh || 12}:${mm.toString().padStart(2, "0")} ${ampm}`;
  };
  return { rise: fmt(istH_rise), set: fmt(istH_set) };
}

// ── Constants ─────────────────────────────────────────────────────────────────
const TITHI_LIST = [
  "प्रतिपदा","द्वितीया","तृतीया","चतुर्थी","पंचमी","षष्ठी","सप्तमी","अष्टमी",
  "नवमी","दशमी","एकादशी","द्वादशी","त्रयोदशी","चतुर्दशी","पूर्णिमा",
  "प्रतिपदा","द्वितीया","तृतीया","चतुर्थी","पंचमी","षष्ठी","सप्तमी","अष्टमी",
  "नवमी","दशमी","एकादशी","द्वादशी","त्रयोदशी","चतुर्दशी","अमावस्या",
];
const NAKSH = [
  "अश्विनी","भरणी","कृत्तिका","रोहिणी","मृगशिरा","आर्द्रा","पुनर्वसु","पुष्य",
  "आश्लेषा","मघा","पूर्वाफाल्गुनी","उत्तराफाल्गुनी","हस्त","चित्रा","स्वाति",
  "विशाखा","अनुराधा","ज्येष्ठा","मूल","पूर्वाषाढ़ा","उत्तराषाढ़ा","श्रवण",
  "धनिष्ठा","शतभिषा","पूर्वाभाद्रपद","उत्तराभाद्रपद","रेवती",
];
const YOGA = [
  "विष्कम्भ","प्रीति","आयुष्मान","सौभाग्य","शोभन","अतिगण्ड","सुकर्मा","धृति",
  "शूल","गण्ड","वृद्धि","ध्रुव","व्याघात","हर्षण","वज्र","सिद्धि","व्यतीपात",
  "वरीयान","परिघ","शिव","सिद्ध","साध्य","शुभ","शुक्ल","ब्रह्म","इन्द्र","वैधृति",
];
const LUNAR_MONTHS = [
  "चैत्र","वैशाख","ज्येष्ठ","आषाढ़","श्रावण","भाद्रपद",
  "आश्विन","कार्तिक","मार्गशीर्ष","पौष","माघ","फाल्गुन",
];
const VARA_HI = ["रविवार","सोमवार","मंगलवार","बुधवार","गुरुवार","शुक्रवार","शनिवार"];
const KARAN_MOV = ["बव","बालव","कौलव","तैतिल","गर","वणिज","विष्टि"];
const LUCKY_COLORS = ["लाल","सफेद","गुलाबी","हरा","पीला","नीला","काला","नारंगी","बैंगनी"];
const HINDI_MONTHS = ["जनवरी","फरवरी","मार्च","अप्रैल","मई","जून","जुलाई","अगस्त","सितम्बर","अक्टूबर","नवम्बर","दिसम्बर"];
const HINDI_DIGITS = ["०","१","२","३","४","५","६","७","८","९"];

// Nakshatra-based rashifal headlines — short, 1-line, shareable (one per nakshatra)
const NK_RASHIFAL = [
  "आज नई शुरुआत के लिए शुभ दिन — हिम्मत रखें, सफलता पास है।",
  "धैर्य आपकी सबसे बड़ी शक्ति है — रुकें नहीं, बढ़ते रहें।",
  "परिवार और रिश्तों में आज विशेष मधुरता आएगी।",
  "प्रेम और विश्वास से हर बाधा पार होती है।",
  "बुद्धि और विवेक से आज के निर्णय सफल होंगे।",
  "जीवन में नए बदलाव का स्वागत करें — राह खुलेगी।",
  "दूसरों की मदद करने से आज आपको विशेष लाभ होगा।",
  "शांत और स्थिर मन से लिया निर्णय सफल होगा।",
  "पुराने विवाद छोड़ें, आज माफी में शक्ति है।",
  "आत्मविश्वास से भरे रहें — आपकी मेहनत रंग लाएगी।",
  "सृजन और कला में आज विशेष ऊर्जा मिलेगी।",
  "सेवा का भाव ही आज का सबसे बड़ा धर्म है।",
  "कार्यक्षेत्र में आज महत्वपूर्ण अवसर मिल सकता है।",
  "रचनात्मक सोच से आज की समस्याओं का हल निकलेगा।",
  "संतुलन बनाए रखें — मन और तन दोनों को सुकून मिलेगा।",
  "ईमानदारी और स्पष्टता से संबंध मजबूत होंगे।",
  "भक्ति में मन लगाएं — आज ईश्वर की विशेष कृपा है।",
  "ज्ञान अर्जन आज आपके भविष्य की नींव रखेगा।",
  "बदलाव से न डरें — यह नई शुरुआत की ओर इशारा है।",
  "उत्साह और परिश्रम से आज हर काम में सफलता मिलेगी।",
  "दृढ़ संकल्प ही आज आपकी सबसे बड़ी पूंजी है।",
  "दूसरों की बात सुनें — आज संवाद में समाधान छुपा है।",
  "ऊर्जा और उमंग से भरा रहे आपका पूरा दिन।",
  "ध्यान और योग अपनाएं — मन की शांति मिलेगी।",
  "समर्पण और त्याग से जीवन में सुख-समृद्धि आती है।",
  "करुणा और दया ही आज आपका सबसे बड़ा रक्षक है।",
  "सत्य और प्रेम के मार्ग पर चलें — मोक्ष निकट है।",
];

// Nakshatra-based daily affirmations (one per star)
const NK_AFFIRMATION = [
  "आज का दिन नए आरंभ का है — साहस से कदम बढ़ाएं।",
  "धैर्य रखें, आज की मेहनत कल का फल देगी।",
  "रिश्तों में मिठास लाएं, परिवार के साथ समय बिताएं।",
  "प्रेम और विश्वास से हर मुश्किल आसान होती है।",
  "बुद्धि का सदुपयोग करें, आज नई जानकारी मिलेगी।",
  "बदलाव को स्वीकारें, नई राह खुलेगी।",
  "खुशी बाँटें, जो देते हैं वो पाते हैं।",
  "शांत मन से लिया निर्णय सफल होता है।",
  "अतीत छोड़ें, वर्तमान में जीएं।",
  "मन की शक्ति असीमित है — आत्मविश्वास रखें।",
  "कला और सौंदर्य में आनंद खोजें।",
  "सेवा और परोपकार से आत्मा तृप्त होती है।",
  "कार्यकुशलता से आज का कार्य सफल होगा।",
  "रचनात्मकता को उड़ान दें, नया सोचें।",
  "संतुलन बनाए रखें — सुख और शांति मिलेगी।",
  "संबंधों में ईमानदारी रखें।",
  "भक्ति और श्रद्धा से मन को शांति मिलती है।",
  "ज्ञान और अनुभव से जीवन समृद्ध होता है।",
  "परिवर्तन स्वीकारें, नई शुरुआत करें।",
  "साहस और उत्साह से कठिनाइयाँ दूर होती हैं।",
  "दृढ़ संकल्प से हर लक्ष्य प्राप्त होता है।",
  "सुनने की शक्ति से संबंध मजबूत होते हैं।",
  "ऊर्जा और उत्साह से भरपूर दिन बिताएं।",
  "ध्यान और योग से मन प्रसन्न रहेगा।",
  "त्याग और समर्पण से जीवन सार्थक होता है।",
  "करुणा और दया से ईश्वर प्रसन्न होते हैं।",
  "मोक्ष की ओर बढ़ें — सत्य और प्रेम के साथ।",
];

function toHindi(n: number): string {
  return String(n).split("").map(c => HINDI_DIGITS[parseInt(c)] ?? c).join("");
}

export interface DailyContent {
  dateHindi: string;
  masa: string;
  paksha: string;
  tithi: string;
  nakshatra: string;
  yoga: string;
  karana: string;
  vara: string;
  luckyNumber: number;
  luckyColor: string;
  rashifalHeadline: string;
  affirmation: string;
  caption: string;
  sunrise: string;
  sunset: string;
}

export function buildDailyContent(date?: Date): DailyContent {
  const today = date ?? new Date();
  // IST calendar date
  const ist = new Date(today.getTime() + 5.5 * 60 * 60 * 1000);
  const yr = ist.getUTCFullYear(), mo = ist.getUTCMonth(), da = ist.getUTCDate();
  const dayOfWeek = ist.getUTCDay();

  // Compute panchang at IST 6:30 AM (approximate sunrise for Delhi)
  const jd = toJD(Date.UTC(yr, mo, da, 1, 0, 0)); // 06:30 IST = 01:00 UTC
  const T  = (jd - 2451545.0) / 36525;
  const ay = ayanamsa(T);
  const sunV  = norm(sunTropical(T)  - ay);
  const moonV = norm(moonTropical(T) - ay);
  const elong = norm(moonV - sunV);

  const tithiIdx = Math.floor(elong / 12) % 30;
  const nkIdx    = Math.floor(moonV / (360 / 27));
  const yogaIdx  = Math.floor(norm(sunV + moonV) / (360 / 27));
  const karanaK  = Math.floor(elong / 6) % 60;
  const isShukla = tithiIdx < 15;
  const sunRashi = Math.floor(sunV / 30);
  const masaIdx  = isShukla ? sunRashi : (sunRashi + 1) % 12;

  let karana: string;
  if (karanaK === 0)       karana = "किंस्तुघ्न";
  else if (karanaK === 57) karana = "शकुनि";
  else if (karanaK === 58) karana = "चतुष्पाद";
  else if (karanaK >= 59)  karana = "नाग";
  else                     karana = KARAN_MOV[(karanaK - 1) % 7];

  // Lucky number: deterministic from yoga+nakshatra+day (1–9)
  const luckyNumber = ((nkIdx + yogaIdx + dayOfWeek) % 9) + 1;
  const luckyColor  = LUCKY_COLORS[(nkIdx + dayOfWeek) % LUCKY_COLORS.length];

  // Date string in Hindi
  const dateHindi = `${VARA_HI[dayOfWeek]}, ${toHindi(da)} ${HINDI_MONTHS[mo]} ${toHindi(yr)}`;

  const { rise, set } = getSunriseSunset(ist);

  const nakshatra = NAKSH[nkIdx];
  const yoga = YOGA[yogaIdx];
  const tithi = TITHI_LIST[tithiIdx];
  const masa = LUNAR_MONTHS[masaIdx];
  const paksha = isShukla ? "शुक्ल" : "कृष्ण";
  const vara = VARA_HI[dayOfWeek];
  const rashifalHeadline = NK_RASHIFAL[nkIdx];
  const affirmation = NK_AFFIRMATION[nkIdx];

  const caption =
    `🌸 आज का दिव्य पंचांग 🌸\n\n` +
    `📅 ${dateHindi}\n` +
    `📿 तिथि: ${paksha} ${tithi}\n` +
    `⭐ नक्षत्र: ${nakshatra}\n` +
    `🧘 योग: ${yoga}\n` +
    `🌙 मास: ${masa}\n\n` +
    `🔮 राशिफल: ${rashifalHeadline}\n\n` +
    `🍀 शुभ अंक: ${luckyNumber} | शुभ रंग: ${luckyColor}\n\n` +
    `💫 ${affirmation}\n\n` +
    `🌐 www.sankatharan.in\n` +
    `#पंचांग #ज्योतिष #राशिफल #हिंदी #Sankatharan #DailyHoroscope #Panchang #Jyotish`;

  return { dateHindi, masa, paksha, tithi, nakshatra, yoga, karana, vara, luckyNumber, luckyColor, rashifalHeadline, affirmation, caption, sunrise: rise, sunset: set };
}
