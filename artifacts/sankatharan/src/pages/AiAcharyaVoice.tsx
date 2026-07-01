import { useState, useRef, useCallback, useEffect, useMemo } from "react";
import { useLocation } from "wouter";
import { useLang } from "../hooks/useLang";
import { ArrowLeft, Mic, MicOff, Volume2, Play, Pause, SkipForward, SkipBack, Trash2, Send } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { useMeta } from "@/hooks/useMeta";

// ─── Types ────────────────────────────────────────────────────────────────────
type AppMode   = "home" | "puja" | "ai-chat";
type VoiceStatus = "idle" | "listening" | "processing" | "checking" | "speaking" | "error";
interface PujaStep { title: string; instruction: string; mantra: string; }
interface PujaItem { id: string; emoji: string; name: string; desc: string; duration: string; gradient: string; steps: PujaStep[]; }
interface ChatMsg  { role: "user" | "assistant"; text: string; ts: string; }
interface ChogSlot { name: string; time: string; type: "शुभ" | "अशुभ" | "सामान्य"; }

const BASE = import.meta.env.BASE_URL.replace(/\/$/, "");

// ─── Panchang helpers (NOAA sunrise/sunset) ───────────────────────────────────

function noaaSunTimes(lat: number, lon: number, date: Date): { rise: number; set: number } {
  const JD = date.getTime() / 86400000 + 2440587.5;
  const n  = JD - 2451545.0;
  const L  = (280.46 + 0.9856474 * n) % 360;
  const g  = ((357.528 + 0.9856003 * n) % 360) * Math.PI / 180;
  const lambda = (L + 1.915 * Math.sin(g) + 0.02 * Math.sin(2 * g)) * Math.PI / 180;
  const epsilon = (23.439 - 0.0000004 * n) * Math.PI / 180;
  const sinDec = Math.sin(epsilon) * Math.sin(lambda);
  const dec = Math.asin(sinDec);
  const B = ((360 / 365) * (n - 81)) * Math.PI / 180;
  const eotMin = 9.87 * Math.sin(2 * B) - 7.53 * Math.cos(B) - 1.5 * Math.sin(B);
  const latR = lat * Math.PI / 180;
  const cosH = (Math.cos(90.833 * Math.PI / 180) - Math.sin(latR) * sinDec) /
               (Math.cos(latR) * Math.cos(dec));
  if (Math.abs(cosH) > 1) return { rise: 6, set: 18 };
  const H = Math.acos(cosH) * 180 / Math.PI;
  const noon = 12.0 + (82.5 - lon) / 15 - eotMin / 60;
  return { rise: noon - H / 15, set: noon + H / 15 };
}

// Approximate tithi from mean lunation (±1 tithi accuracy)
function computeTithiName(now: Date): string {
  const REF = new Date(2025, 2, 29, 10, 36); // March 29 2025 new moon ~10:36 UTC
  const SYNODIC = 29.530589;
  const elapsed = (now.getTime() - REF.getTime()) / (1000 * 60 * 60 * 24);
  const pos = ((elapsed % SYNODIC) + SYNODIC) % SYNODIC;
  const idx = Math.min(29, Math.floor(pos / SYNODIC * 30));
  const NAMES = [
    "प्रतिपदा","द्वितीया","तृतीया","चतुर्थी","पंचमी",
    "षष्ठी","सप्तमी","अष्टमी","नवमी","दशमी",
    "एकादशी","द्वादशी","त्रयोदशी","चतुर्दशी","पूर्णिमा",
    "प्रतिपदा","द्वितीया","तृतीया","चतुर्थी","पंचमी",
    "षष्ठी","सप्तमी","अष्टमी","नवमी","दशमी",
    "एकादशी","द्वादशी","त्रयोदशी","चतुर्दशी","अमावस्या",
  ];
  return NAMES[idx] ?? "—";
}

interface LiveTimings {
  varaName: string; dateStr: string;
  riseStr: string;  setStr: string;
  braStart: string; braEnd: string;
  rahuStart: string; rahuEnd: string;
  yamaStart: string; yamaEnd: string;
  gulikStart: string; gulikEnd: string;
  abStart: string; abEnd: string; abWed: boolean;
  godStart: string; godEnd: string;
  tithiName: string;
  chog: ChogSlot[];
  // 12-hour formatted versions for display strips
  abStart12: string; abEnd12: string;
  rahuStart12: string; rahuEnd12: string;
}

function computeLiveTimings(lat: number, lon: number): LiveTimings {
  const now  = new Date();
  const vara = now.getDay();
  const { rise, set } = noaaSunTimes(lat, lon, now);
  const dayLen = set - rise;
  const slot   = dayLen / 8;

  const fmt = (h: number) => {
    const adj = ((h % 24) + 24) % 24;
    const hh = Math.floor(adj), mm = Math.round((adj - hh) * 60);
    return `${String(hh).padStart(2,"0")}:${String(mm >= 60 ? 59 : mm).padStart(2,"0")}`;
  };
  const fmt12 = (h: number) => {
    const adj = ((h % 24) + 24) % 24;
    const hh = Math.floor(adj);
    const mm = Math.min(59, Math.round((adj - hh) * 60));
    const h12 = hh % 12 || 12;
    return `${h12}:${String(mm).padStart(2,"0")} ${hh < 12 ? "AM" : "PM"}`;
  };

  const VARA   = ["रविवार","सोमवार","मंगलवार","बुधवार","गुरुवार","शुक्रवार","शनिवार"];
  const RAHU   = [7,1,6,4,5,3,2];
  const YAMA   = [5,4,3,2,1,7,6];
  const GULIK  = [7,6,5,4,3,2,1];
  const muhLen = dayLen / 15;
  const noon   = (rise + set) / 2;
  const rS = rise + (RAHU[vara]  - 1) * slot;
  const yS = rise + (YAMA[vara]  - 1) * slot;
  const gS = rise + (GULIK[vara] - 1) * slot;
  const aS = noon - muhLen / 2;
  const aE = noon + muhLen / 2;

  // Choghadiya day sequence (matches Panchang.tsx daySeq)
  const CHOG_NAMES = ["उद्वेग","चर","लाभ","अमृत","काल","शुभ","रोग"];
  const CHOG_TYPE: Record<string, ChogSlot["type"]> = {
    "उद्वेग":"सामान्य","चर":"शुभ","लाभ":"शुभ","अमृत":"शुभ","काल":"अशुभ","शुभ":"शुभ","रोग":"सामान्य"
  };
  const daySeq: Record<number, number[]> = {
    0:[0,1,2,3,4,5,6,0], 1:[3,4,5,6,0,1,2,3], 2:[6,0,1,2,3,4,5,6],
    3:[2,3,4,5,6,0,1,2], 4:[5,6,0,1,2,3,4,5], 5:[1,2,3,4,5,6,0,1],
    6:[4,5,6,0,1,2,3,4],
  };
  const chog: ChogSlot[] = (daySeq[vara] ?? daySeq[0]).map((ni, si) => {
    const name = CHOG_NAMES[ni] ?? "—";
    const s = rise + si * slot;
    const e = rise + (si + 1) * slot;
    return { name, time: `${fmt12(s)}–${fmt12(e)}`, type: CHOG_TYPE[name] ?? "सामान्य" };
  });

  return {
    varaName: VARA[vara],
    dateStr: now.toLocaleDateString("hi-IN", { day:"numeric", month:"long", year:"numeric" }),
    riseStr: fmt(rise),      setStr: fmt(set),
    braStart: fmt(rise-1.6), braEnd: fmt(rise-0.8),
    rahuStart: fmt(rS),      rahuEnd: fmt(rS+slot),
    yamaStart: fmt(yS),      yamaEnd: fmt(yS+slot),
    gulikStart: fmt(gS),     gulikEnd: fmt(gS+slot),
    abStart: fmt(aS),        abEnd: fmt(aE), abWed: vara===3,
    godStart: fmt(set-0.4),  godEnd: fmt(set+0.4),
    tithiName: computeTithiName(now),
    chog,
    abStart12: fmt12(aS),    abEnd12: fmt12(aE),
    rahuStart12: fmt12(rS),  rahuEnd12: fmt12(rS+slot),
  };
}

function buildPanchaangContext(lat: number, lon: number): string {
  const t = computeLiveTimings(lat, lon);
  const chogList = t.chog.map(c => `${c.name} (${c.time}, ${c.type})`).join(" | ");
  const actGuide = [
    `विवाह: अभिजित ${t.abStart}–${t.abEnd}${t.abWed?" (बुध—वर्जित)":""} उत्तम; राहुकाल ${t.rahuStart}–${t.rahuEnd} वर्जित।`,
    `गृह प्रवेश: अभिजित (${t.abStart}–${t.abEnd}) व गोधूलि (${t.godStart}–${t.godEnd}) शुभ; राहुकाल व गुलिक वर्जित।`,
    `व्यापार आरंभ: ब्रह्म मुहूर्त (${t.braStart}–${t.braEnd}) या अभिजित (${t.abStart}–${t.abEnd}) श्रेष्ठ।`,
    `यात्रा: अभिजित (${t.abStart}–${t.abEnd}) में प्रस्थान; राहुकाल (${t.rahuStart}–${t.rahuEnd}) व गुलिक (${t.gulikStart}–${t.gulikEnd}) में न करें।`,
    `वाहन खरीद: अभिजित (${t.abStart}–${t.abEnd}${t.abWed?" — आज बुध, वर्जित":""}) सर्वश्रेष्ठ।`,
    `नामकरण: अभिजित (${t.abStart}–${t.abEnd}) व गोधूलि (${t.godStart}–${t.godEnd}); राहुकाल/यमघंट/गुलिक वर्जित।`,
  ].join("\n");
  return [
    `तिथि: ${t.tithiName} | वार: ${t.varaName} | ${t.dateStr}`,
    `सूर्योदय: ${t.riseStr} | सूर्यास्त: ${t.setStr}`,
    `ब्रह्म मुहूर्त: ${t.braStart}–${t.braEnd}`,
    `अभिजित मुहूर्त: ${t.abStart}–${t.abEnd}${t.abWed?" (बुध—आज वर्जित)":""}`,
    `गोधूलि मुहूर्त: ${t.godStart}–${t.godEnd}`,
    `राहुकाल: ${t.rahuStart}–${t.rahuEnd}`,
    `यमघंट काल: ${t.yamaStart}–${t.yamaEnd}`,
    `गुलिक काल: ${t.gulikStart}–${t.gulikEnd}`,
    `\nचौघड़िया: ${chogList}`,
    `\nकार्यानुसार मुहूर्त:\n${actGuide}`,
  ].join("\n");
}

function getDemoResponse(q: string, t: LiveTimings): string | null {
  if (q.includes("विवाह"))
    return `🙏 आज ${t.varaName} को विवाह मुहूर्त के लिए — अभिजित मुहूर्त (${t.abStart}–${t.abEnd}${t.abWed ? ", किन्तु बुधवार होने के कारण आज यह वर्जित है" : ""}) सर्वोत्तम है। ब्रह्म मुहूर्त (${t.braStart}–${t.braEnd}) भी अत्यंत पवित्र है। राहुकाल (${t.rahuStart}–${t.rahuEnd}) और यमघंट (${t.yamaStart}–${t.yamaEnd}) में कोई भी शुभ कार्य न करें। 🌸`;
  if (q.includes("गृह प्रवेश"))
    return `🏡 आज ${t.varaName} को गृह प्रवेश के लिए — अभिजित मुहूर्त (${t.abStart}–${t.abEnd}) और गोधूलि बेला (${t.godStart}–${t.godEnd}) अत्यंत शुभ हैं। राहुकाल (${t.rahuStart}–${t.rahuEnd}) और गुलिक काल (${t.gulikStart}–${t.gulikEnd}) में प्रवेश सर्वथा वर्जित है। 🙏`;
  if (q.includes("व्यापार"))
    return `💼 आज ${t.varaName} को व्यापार आरंभ के लिए — अभिजित मुहूर्त (${t.abStart}–${t.abEnd}${t.abWed ? " — परंतु बुधवार को यह वर्जित है" : ""}) सबसे उत्तम है। ब्रह्म मुहूर्त (${t.braStart}–${t.braEnd}) में संकल्प लेना भी फलदायी है। 🙏`;
  if (q.includes("यात्रा"))
    return `🚗 आज ${t.varaName} को यात्रा के लिए — अभिजित मुहूर्त (${t.abStart}–${t.abEnd}) में प्रस्थान सबसे शुभ है। राहुकाल (${t.rahuStart}–${t.rahuEnd}) और गुलिक काल (${t.gulikStart}–${t.gulikEnd}) में यात्रा न करें। 🙏`;
  if (q.includes("वाहन"))
    return `🚙 आज ${t.varaName} को वाहन खरीद के लिए — अभिजित मुहूर्त (${t.abStart}–${t.abEnd}${t.abWed ? " — बुधवार को यह वर्जित है" : ""}) सर्वश्रेष्ठ है। राहुकाल (${t.rahuStart}–${t.rahuEnd}) में चाबी न लें। 🙏`;
  if (q.includes("नामकरण"))
    return `👶 आज ${t.varaName} को नामकरण संस्कार के लिए — अभिजित मुहूर्त (${t.abStart}–${t.abEnd}) और गोधूलि बेला (${t.godStart}–${t.godEnd}) सर्वश्रेष्ठ हैं। राहुकाल (${t.rahuStart}–${t.rahuEnd}), यमघंट (${t.yamaStart}–${t.yamaEnd}) और गुलिक काल (${t.gulikStart}–${t.gulikEnd}) में संस्कार सर्वथा वर्जित है। 🌸`;
  if (q.includes("राहुकाल"))
    return `⛔ आज ${t.varaName} को राहुकाल ${t.rahuStart}–${t.rahuEnd} है। इस समय कोई भी नया शुभ कार्य आरंभ न करें। यमघंट (${t.yamaStart}–${t.yamaEnd}) और गुलिक (${t.gulikStart}–${t.gulikEnd}) भी अशुभ हैं। शुभ कार्य के लिए अभिजित मुहूर्त (${t.abStart}–${t.abEnd}) का उपयोग करें। 🙏`;
  return null;
}

// ─── Puja Library (नित्यकर्म-पूजाप्रकाश) ─────────────────────────────────────
const PUJAS: PujaItem[] = [
  {
    id:"pratah", emoji:"🌅", name:"प्रातः स्मरण", desc:"प्रभात-जागरण मंत्र", duration:"5 मि",
    gradient:"linear-gradient(135deg,#ea580c,#f97316)",
    steps:[
      { title:"करावलोकन",   instruction:"जागते ही दोनों हथेलियाँ देखें।",                   mantra:"कराग्रे वसते लक्ष्मीः कर-मध्ये सरस्वती।\nकर-मूले तु गोविन्दः प्रभाते कर-दर्शनम्॥" },
      { title:"पृथ्वी प्रणाम",instruction:"बिस्तर से उतरते समय धरती माता को प्रणाम करें।",   mantra:"समुद्रवसने देवि पर्वतस्तनमण्डले।\nविष्णुपत्नि नमस्तुभ्यं पादस्पर्शं क्षमस्व मे॥" },
      { title:"ऋषि स्मरण",  instruction:"सात महर्षियों का स्मरण करें।",                      mantra:"अत्रि-वशिष्ठ-कश्यप-अगस्त्य-पुलस्त्य-अङ्गिरस्-भारद्वाज —\nसप्तर्षिभ्यो नमः।" },
      { title:"तीर्थ स्मरण",instruction:"स्नान से पहले पवित्र नदियों का स्मरण करें।",        mantra:"गङ्गे च यमुने चैव गोदावरि सरस्वति।\nनर्मदे सिन्धु कावेरि जलेऽस्मिन् संनिधिं कुरु॥" },
    ],
  },
  {
    id:"ganesh", emoji:"🐘", name:"गणेश पूजन", desc:"षोडशोपचार गणेश पूजा", duration:"20 मि",
    gradient:"linear-gradient(135deg,#d97706,#fbbf24)",
    steps:[
      { title:"संकल्प",            instruction:"हाथ में जल लेकर संकल्प करें।",                       mantra:"ॐ गणेशाय नमः। श्री गणेशजी का षोडशोपचार पूजन संकल्पयामि।" },
      { title:"आवाहन",             instruction:"गणेशजी को आमंत्रित करें।",                           mantra:"ॐ गणानां त्वा गणपतिं हवामहे\nकविं कवीनामुपमश्रवस्तमम्।\nज्येष्ठराजं ब्रह्मणां ब्रह्मणस्पत\nआ नः शृण्वन्नूतिभिः सीद सादनम्॥" },
      { title:"पाद्य-अर्घ्य",     instruction:"जल से पाद और अर्घ्य अर्पित करें।",                  mantra:"ॐ गणपतये नमः — पाद्यं समर्पयामि।\nॐ गणपतये नमः — अर्घ्यं समर्पयामि।\nॐ गणपतये नमः — आचमनीयं समर्पयामि।" },
      { title:"पंचामृत स्नान",    instruction:"दूध, दही, घी, शहद, शक्कर से स्नान कराएं।",           mantra:"दुग्धेन स्नपयामि — दध्ना स्नपयामि\nघृतेन — मधुना — शर्करेण स्नपयामि॥" },
      { title:"वस्त्र-गन्ध-पुष्प",instruction:"लाल वस्त्र, चंदन और पुष्प अर्पित करें।",             mantra:"ॐ गणपतये नमः — वस्त्रं समर्पयामि।\nॐ गणपतये नमः — गन्धं समर्पयामि।\nॐ गणपतये नमः — पुष्पाणि समर्पयामि।" },
      { title:"दूर्वा अर्पण",     instruction:"इक्कीस दूर्वा (दूब घास) चढ़ाएं।",                   mantra:"गणेशाय नमो नित्यं गौरीपुत्राय धीमहि।\nॐ गणपतये नमः — दूर्वाङ्कुरान् समर्पयामि।" },
      { title:"धूप-दीप-नैवेद्य", instruction:"धूप-दीपक जलाएं, मोदक चढ़ाएं।",                      mantra:"ॐ गणपतये नमः — धूपं दीपं नैवेद्यं समर्पयामि।\nमोदकं प्रियनैवेद्यं गृह्यतां गजानन।" },
      { title:"आरती",              instruction:"गणेशजी की आरती करें।",                               mantra:"जय गणेश जय गणेश जय गणेश देवा।\nमाता जाकी पार्वती पिता महादेवा॥\nएकदन्त दयावन्त चार भुजाधारी।\nमाथे सिन्दूर सोहे मूसे की सवारी॥" },
    ],
  },
  {
    id:"sandhya", emoji:"☀️", name:"संध्या-वन्दन", desc:"त्रिकाल संध्या विधि", duration:"15 मि",
    gradient:"linear-gradient(135deg,#c2410c,#fb923c)",
    steps:[
      { title:"आचमन",      instruction:"दाहिने हाथ में जल लेकर तीन बार आचमन करें।",     mantra:"ॐ केशवाय स्वाहा। ॐ नारायणाय स्वाहा।\nॐ माधवाय स्वाहा। ॐ गोविन्दाय नमः।" },
      { title:"मार्जन",     instruction:"जल से शरीर का मार्जन करें।",                    mantra:"ॐ आपो हिष्ठा मयोभुवः। ता न ऊर्जे दधातन।\nमहे रणाय चक्षसे। यो वः शिवतमो रसः।\nतस्य भाजयतेह नः॥" },
      { title:"प्राणायाम",  instruction:"नासिका बंद कर धीरे-धीरे श्वास लें और छोड़ें।", mantra:"ॐ भूः। ॐ भुवः। ॐ स्वः। ॐ महः।\nॐ जनः। ॐ तपः। ॐ सत्यम्॥" },
      { title:"अघमर्षण",  instruction:"पापनाशन के लिए जल स्पर्श करें।",               mantra:"ॐ ऋतञ्च सत्यञ्च अभीद्धात्तपसो\nअध्यजायत। ततो रात्र्यजायत\nततः समुद्रो अर्णवः॥" },
      { title:"गायत्री जप", instruction:"गायत्री मंत्र का मन में दस बार जप करें।",      mantra:"ॐ भूर्भुवः स्वः\nतत् सवितुर्वरेण्यं\nभर्गो देवस्य धीमहि\nधियो यो नः प्रचोदयात्॥" },
      { title:"सूर्यार्घ्य", instruction:"सूर्य की ओर मुख कर जल अर्पित करें।",           mantra:"ॐ सूर्याय नमः — एष अर्घ्यः।\nआदित्यस्य नमस्कारान् ये कुर्वन्ति दिने दिने।\nजन्मान्तरसहस्रेषु दारिद्र्यं नोपजायते॥" },
    ],
  },
  {
    id:"gayatri", emoji:"🕉️", name:"गायत्री जप", desc:"माँ गायत्री का विधिपूर्वक जप", duration:"30 मि",
    gradient:"linear-gradient(135deg,#6d28d9,#8b5cf6)",
    steps:[
      { title:"विनियोग",        instruction:"हाथ में जल लेकर विनियोग करें।",                    mantra:"ॐ अस्य श्री गायत्री-महामन्त्रस्य\nविश्वामित्र ऋषिः, गायत्री छन्दः,\nसविता देवता — धर्मार्थकाममोक्षार्थे\nजपे विनियोगः।" },
      { title:"कर-न्यास",      instruction:"दोनों हाथों को शुद्ध करें।",                        mantra:"ॐ — अँगुष्ठाभ्यां नमः।\nॐ — तर्जनीभ्यां नमः।\nॐ — मध्यमाभ्यां नमः।\nॐ — अनामिकाभ्यां नमः।\nॐ — कनिष्ठिकाभ्यां नमः।\nॐ — करतलकरपृष्ठाभ्यां नमः।" },
      { title:"माला वन्दना",   instruction:"जप माला को प्रणाम करें।",                           mantra:"मां माले महामाये सर्वशक्ति-स्वरूपिणि।\nचतुर्वर्गस्त्वयि न्यस्तः\nतस्मान्मे सिद्धिदा भव॥" },
      { title:"गायत्री जप 108", instruction:"शांतचित्त से गायत्री मंत्र का 108 बार जप करें।", mantra:"ॐ भूर्भुवः स्वः\nतत् सवितुर्वरेण्यं\nभर्गो देवस्य धीमहि\nधियो यो नः प्रचोदयात्॥\n\n(108 आवृत्ति — माला पर गिनें)" },
      { title:"जप समर्पण",     instruction:"जप का फल भगवान को समर्पित करें।",                  mantra:"कायेन वाचा मनसेन्द्रियैर्वा\nबुद्ध्यात्मना वानुसृतस्वभावात्।\nकरोमि यद्यत् सकलं परस्मै\nनारायणायेति समर्पयामि॥" },
    ],
  },
  {
    id:"satyanarayan", emoji:"🏺", name:"सत्यनारायण", desc:"व्रत-कथा पूजन", duration:"45 मि",
    gradient:"linear-gradient(135deg,#0e7490,#06b6d4)",
    steps:[
      { title:"कलश स्थापना", instruction:"कलश में जल भर, आम के पत्ते और नारियल रखें।",   mantra:"ॐ कलशे वरुणं देवं सपत्नीकं सवाहनम्।\nयागेऽस्मिन् पूजयिष्यामि ह्यावाहयाम्यहम्॥" },
      { title:"गणेश पूजन",   instruction:"सर्वप्रथम श्री गणेशजी का संक्षिप्त पूजन करें।",mantra:"ॐ गं गणपतये नमः।\nविघ्नेश्वर नमस्तुभ्यं सर्वविघ्नं निवारय॥" },
      { title:"आवाहन",        instruction:"भगवान सत्यनारायण को आमंत्रित करें।",            mantra:"ॐ नमो भगवते वासुदेवाय।\nॐ सत्यनारायणाय नमः।\nआवाहनं — आसनं — पाद्यं — अर्घ्यं समर्पयामि।" },
      { title:"पंचामृत",       instruction:"पंचामृत से अभिषेक करें।",                        mantra:"दुग्धेन — दध्ना — घृतेन\nमधुना — शर्करेण स्नपयामि।\nॐ सत्यनारायणाय नमः।" },
      { title:"वस्त्र-पुष्प",  instruction:"पीत वस्त्र और पुष्प अर्पित करें।",               mantra:"ॐ सत्यनारायणाय नमः —\nवस्त्रं गन्धं पुष्पाणि समर्पयामि।" },
      { title:"पञ्जिरी नैवेद्य",instruction:"पंजीरी और पंचामृत का नैवेद्य अर्पित करें।",    mantra:"ॐ सत्यनारायणाय नमः —\nनैवेद्यं निवेदयामि।\nपञ्जिरीं फलानि च समर्पयामि।" },
      { title:"कथा श्रवण",    instruction:"सत्यनारायण कथा का पाठ सुनें।",                   mantra:"श्री विष्णु उवाच —\nसत्यनारायणव्रतं सर्वश्रेष्ठं\nसर्वपापप्रशमनं सर्वाभीष्टप्रदम्।\nभक्तिश्रद्धासमायुक्तः पूजयेत् परमेश्वरम्॥" },
      { title:"आरती",          instruction:"सत्यनारायण भगवान की आरती करें।",                 mantra:"जय लक्ष्मीरमणा स्वामी जय लक्ष्मीरमणा।\nसत्यनारायण स्वामी जनपातक हरणा॥\nरत्नजड़ित सिंहासन अद्भुत छवि राजे।\nनारद करत निरंजन घण्टाध्वनि बाजे॥" },
    ],
  },
  {
    id:"shiv", emoji:"🔱", name:"शिव पूजन", desc:"जलाभिषेक व महामृत्युञ्जय", duration:"25 मि",
    gradient:"linear-gradient(135deg,#1d4ed8,#3b82f6)",
    steps:[
      { title:"शिव आवाहन",   instruction:"शिवलिंग के सामने बैठकर प्रणाम करें।",        mantra:"ॐ नमः शिवाय शान्ताय कारणत्रयहेतवे।\nनिवेदयामि चात्मानं त्वं गतिः परमेश्वर॥" },
      { title:"जल-अभिषेक",  instruction:"शिवलिंग पर जल चढ़ाते हुए मंत्र बोलें।",      mantra:"ॐ त्र्यम्बकं यजामहे सुगन्धिं पुष्टिवर्धनम्।\nउर्वारुकमिव बन्धनान् मृत्योर्मुक्षीय मामृतात्॥" },
      { title:"दूध-दही अभिषेक",instruction:"दूध और दही से अभिषेक करें।",               mantra:"दुग्धाभिषेकं करोमि — दध्यभिषेकं करोमि।\nशिवाय शर्वाय रुद्राय ते नमः।" },
      { title:"बेलपत्र अर्पण",instruction:"तीन पत्तियों वाला बेलपत्र चढ़ाएं।",         mantra:"त्रिदलं त्रिगुणाकारं त्रिनेत्रं च त्रयायुधम्।\nत्रिजन्मपापसंहारं बिल्वपत्रं शिवार्पणम्॥" },
      { title:"पञ्चाक्षर जप",instruction:"नमः शिवाय का 108 बार जप करें।",              mantra:"ॐ नमः शिवाय\nॐ नमः शिवाय\nॐ नमः शिवाय\n\n(108 बार — माला पर गिनें)" },
      { title:"शिव स्तुति",  instruction:"शिव स्तुति का पाठ करें।",                     mantra:"कर्पूरगौरं करुणावतारं\nसंसारसारं भुजगेन्द्रहारम्।\nसदावसन्तं हृदयारविन्दे\nभवं भवानीसहितं नमामि॥" },
      { title:"आरती",         instruction:"शिव की आरती करें।",                           mantra:"ॐ जय शिव ओंकारा स्वामी जय शिव ओंकारा।\nब्रह्मा विष्णु सदाशिव अर्धांगी धारा॥" },
      { title:"प्रदक्षिणा",  instruction:"शिवलिंग की परिक्रमा करें।",                   mantra:"यानि कानि च पापानि जन्मान्तरकृतानि च।\nतानि तानि विनश्यन्ति प्रदक्षिणे पदे पदे॥" },
    ],
  },
  {
    id:"durga", emoji:"🌸", name:"दुर्गा पूजन", desc:"माँ दुर्गा की आराधना", duration:"25 मि",
    gradient:"linear-gradient(135deg,#9d174d,#ec4899)",
    steps:[
      { title:"माँ दुर्गा आवाहन",instruction:"माँ दुर्गा को आमंत्रित करें।",               mantra:"ॐ जयन्ती मंगला काली भद्रकाली कपालिनी।\nदुर्गा क्षमा शिवा धात्री स्वाहा स्वधा नमोऽस्तु ते॥" },
      { title:"कुंकुम-सिंदूर",  instruction:"माँ को कुंकुम और सिंदूर अर्पित करें।",        mantra:"ॐ दुर्गायै नमः — कुंकुमं समर्पयामि।\nॐ दुर्गायै नमः — सिन्दूरं समर्पयामि।" },
      { title:"पुष्पांजलि",      instruction:"दोनों हाथों में लाल पुष्प लेकर अर्पित करें।",mantra:"सर्वमंगलमांगल्ये शिवे सर्वार्थसाधिके।\nशरण्ये त्र्यम्बके गौरि नारायणि नमोऽस्तु ते॥" },
      { title:"दुर्गा स्तुति",   instruction:"माँ की स्तुति करें।",                         mantra:"नमो देव्यै महादेव्यै शिवायै सततं नमः।\nनमः प्रकृत्यै भद्रायै नियताः प्रणताः स्म ताम्॥\nया देवी सर्वभूतेषु शक्तिरूपेण संस्थिता।\nनमस्तस्यै नमस्तस्यै नमस्तस्यै नमो नमः॥" },
      { title:"हवन-आहुति",       instruction:"हवन कुण्ड में घी की आहुति दें।",              mantra:"ॐ दुर्गायै नमः स्वाहा।\nॐ महादुर्गायै नमः स्वाहा।\nॐ भवानीयै नमः स्वाहा। इदं न मम।" },
      { title:"आरती",             instruction:"माँ दुर्गा की आरती करें।",                  mantra:"जय अम्बे गौरी मैया जय श्यामा गौरी।\nतुमको निशदिन ध्यावत हरि ब्रह्मा शिवजी॥" },
      { title:"प्रणाम",           instruction:"माँ के चरणों में प्रणाम करें।",              mantra:"नमस्ते शरण्ये शिवे सानुकम्पे\nनमस्ते जगद्व्यापिके विश्वरूपे।\nनमस्ते जगद्वन्द्यपादारविन्दे\nनमस्ते जगत्तारिणि त्राहि दुर्गे॥" },
    ],
  },
  {
    id:"lakshmi", emoji:"💛", name:"लक्ष्मी पूजन", desc:"श्री सूक्त व षोडशोपचार", duration:"25 मि",
    gradient:"linear-gradient(135deg,#92400e,#f59e0b)",
    steps:[
      { title:"माँ लक्ष्मी आवाहन",instruction:"दीपक जलाकर माँ लक्ष्मी को आमंत्रित करें।",  mantra:"ॐ महालक्ष्म्यै नमः — आवाहयामि।\nनमस्ते सर्वदेवानां वरदासि हरिप्रिये।\nया गतिस्त्वत्प्रपन्नानां सा मे भूयात्त्वदर्चनात्॥" },
      { title:"स्नान-वस्त्र",      instruction:"माँ को स्नान और पीत वस्त्र अर्पित करें।",   mantra:"ॐ महालक्ष्म्यै नमः — स्नानीयं समर्पयामि।\nॐ महालक्ष्म्यै नमः — वस्त्रं समर्पयामि।" },
      { title:"श्री सूक्त",        instruction:"श्री सूक्त का पाठ करें।",                    mantra:"हिरण्यवर्णां हरिणीं सुवर्णरजतस्रजाम्।\nचन्द्रां हिरण्मयीं लक्ष्मीं जातवेदो म आवह॥\nतां म आवह जातवेदो लक्ष्मीमनपगामिनीम्।\nयस्यां हिरण्यं विन्देयं गामश्वं पुरुषानहम्॥" },
      { title:"कमल-गन्ध-पुष्प",   instruction:"कमल के फूल और चंदन अर्पित करें।",            mantra:"ॐ महालक्ष्म्यै नमः — गन्धं पुष्पाणि समर्पयामि।\nपद्मालया पद्मवक्त्रा पद्माक्षी पद्मसम्भवा।\nतन्मे भजतु पद्माढ्या पद्मविभ्रमा॥" },
      { title:"धूप-दीप",           instruction:"धूप जलाएं और दीप अर्पित करें।",              mantra:"ॐ महालक्ष्म्यै नमः — धूपं आघ्रापयामि।\nॐ महालक्ष्म्यै नमः — दीपं दर्शयामि।" },
      { title:"खीर-नैवेद्य",       instruction:"खीर और मिठाई का नैवेद्य अर्पित करें।",       mantra:"ॐ महालक्ष्म्यै नमः — नैवेद्यं निवेदयामि।\nखीरं मिष्टान्नं फलानि च समर्पयामि।" },
      { title:"लक्ष्मी स्तोत्र",   instruction:"लक्ष्मी स्तोत्र का पाठ करें।",               mantra:"नमस्ते सर्वदेवानां वरदासि हरिप्रिये।\nया गतिस्त्वत्प्रपन्नानां सा मे भूयात्त्वदर्चनात्॥\nश्री लक्ष्मी नमस्तुभ्यं नमस्तुभ्यं सुरेश्वरि।\nहरिप्रिये नमस्तुभ्यं दयानिधे॥" },
      { title:"आरती",               instruction:"माँ लक्ष्मी की आरती करें।",                  mantra:"ॐ जय लक्ष्मी माता मैया जय लक्ष्मी माता।\nतुमको निशदिन सेवत हर विष्णु विधाता॥\nउमा रमा ब्रह्माणी तुम ही जग-माता।\nसूर्य-चन्द्रमा ध्यावत नारद ऋषि गाता॥" },
    ],
  },
];

// ─── TTS — AI Acharya "onyx" male voice ──────────────────────────────────────
const AUDIO_STATE: { instance: HTMLAudioElement | null } = { instance: null };

function destroyCurrentAudio() {
  const audio = AUDIO_STATE.instance;
  if (!audio) return;
  audio.pause();                   // 1. stop immediately
  audio.onended = null;            // 2. remove all event listeners (prevent stale callbacks + leaks)
  audio.onerror = null;
  audio.src     = "";              // 3. release the media resource
  audio.load();                    // 4. force browser to acknowledge the cleared src
  AUDIO_STATE.instance = null;     // 5. allow garbage collection
}

function ttsCancelCurrent() {
  destroyCurrentAudio();
  window.speechSynthesis?.cancel();
}

function ttsFallback(text: string, onEnd?: () => void) {
  const synth = window.speechSynthesis;
  synth.cancel();
  const utt = new SpeechSynthesisUtterance(text);
  utt.lang   = "hi-IN";
  utt.rate   = 0.82;
  utt.pitch  = 1.05;
  utt.volume = 1.0;
  const applyVoice = () => {
    const voices = synth.getVoices();
    const hi = voices.find(v => v.lang === "hi-IN" && /google/i.test(v.name))
      ?? voices.find(v => v.lang === "hi-IN")
      ?? voices.find(v => v.lang.startsWith("hi"))
      ?? null;
    if (hi) utt.voice = hi;
  };
  applyVoice();
  if (!synth.getVoices().length) synth.addEventListener("voiceschanged", applyVoice, { once: true });
  utt.onend   = onEnd ?? null;
  utt.onerror = (e: SpeechSynthesisErrorEvent) => { if (e.error !== "interrupted" && onEnd) onEnd(); };
  synth.speak(utt);
}

async function acharyaSpeak(text: string, token: string, onEnd?: () => void, pujaMode = false) {
  destroyCurrentAudio(); // always first — no exceptions
  const endpoint = pujaMode ? `${BASE}/api/openai/tts-puja` : `${BASE}/api/openai/tts`;
  const headers: Record<string, string> = { "Content-Type": "application/json" };
  if (!pujaMode && token) headers["Authorization"] = `Bearer ${token}`;
  try {
    const resp = await fetch(endpoint, { method: "POST", headers, body: JSON.stringify({ text }) });
    if (!resp.ok) throw new Error("tts_api_fail");
    const blob = await resp.blob();
    const url  = URL.createObjectURL(blob);
    // Destroy again right before new Audio() — closes the async race window
    // where a concurrent call may have created audio while fetch was in-flight.
    destroyCurrentAudio();
    const audio = new Audio(url);
    AUDIO_STATE.instance = audio;
    audio.onended = () => { URL.revokeObjectURL(url); AUDIO_STATE.instance = null; onEnd?.(); };
    audio.onerror = () => { URL.revokeObjectURL(url); AUDIO_STATE.instance = null; ttsFallback(text, onEnd); };
    await audio.play();
  } catch {
    ttsFallback(text, onEnd);
  }
}

// ─── Viz bars ─────────────────────────────────────────────────────────────────
const VIZ_BASE = [4,8,14,20,28,34,38,34,28,20,14,8,4];

// ─── Main Component ────────────────────────────────────────────────────────────
export default function AiAcharyaVoice() {
  useMeta(
    "मुहूर्त आचार्य — शुभ मुहूर्त परामर्श | Sankatharan",
    "विवाह, गृह प्रवेश, व्यापार, यात्रा — हर शुभ काम के लिए AI आचार्य से सही समय जानें। आज का पंचांग, राहुकाल, अभिजित मुहूर्त और चौघड़िया।",
    "/ai-acharya-voice"
  );
  const [, navigate]  = useLocation();
  const { tx }        = useLang();
  const { token }     = useAuth();

  // ── shared mode ────────────────────────────────────────────────────────────
  const [mode, setMode] = useState<AppMode>("home");

  // ── puja guide ─────────────────────────────────────────────────────────────
  const [puja, setPuja]           = useState<PujaItem | null>(null);
  const [stepIdx, setStepIdx]     = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [autoAdv, setAutoAdv]     = useState(true);
  const [isDone, setIsDone]       = useState(false);
  const autoAdvRef                = useRef(true);
  const pujaRef                   = useRef<PujaItem | null>(null);
  const stepIdxRef                = useRef(0);

  // ── AI chat ────────────────────────────────────────────────────────────────
  const [chatStatus, setChatStatus]   = useState<VoiceStatus>("idle");
  const chatStatusRef                 = useRef<VoiceStatus>("idle");
  const [chatMsgs, setChatMsgs]       = useState<ChatMsg[]>([]);
  const [interim, setInterim]         = useState("");
  const convIdRef                     = useRef<number | null>(null);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const recRef                        = useRef<any>(null);
  const chatScrollRef                 = useRef<HTMLDivElement>(null);

  // ── Muhurat Acharya UI state ───────────────────────────────────────────────
  const [hasStarted, setHasStarted]   = useState(false);
  const [sessionSecs, setSessionSecs] = useState(0);
  const [textInput, setTextInput]     = useState("");
  const [detailOpen, setDetailOpen]   = useState(false);
  const [vizBars, setVizBars]         = useState<number[]>(VIZ_BASE);
  const vizModeRef                    = useRef<string>("idle");
  const vizTimerRef                   = useRef<ReturnType<typeof setInterval> | null>(null);
  const sessionTimerRef               = useRef<ReturnType<typeof setInterval> | null>(null);

  // ── Stars (generated once) ─────────────────────────────────────────────────
  const stars = useMemo(() =>
    Array.from({ length: 120 }, (_, i) => ({
      id: i,
      size: Math.random() * 1.6 + 0.2,
      x: Math.random() * 100,
      y: Math.random() * 100,
      cls: `mach-t${(i % 3) + 1}`,
    }))
  , []);

  // ── Geolocation (for panchang context) ────────────────────────────────────
  const locRef = useRef<{ lat: number; lon: number }>({ lat: 28.6139, lon: 77.209 });
  const [coords, setCoords] = useState({ lat: 28.6139, lon: 77.209 });

  useEffect(() => {
    navigator.geolocation?.getCurrentPosition(
      (pos) => {
        const c = { lat: pos.coords.latitude, lon: pos.coords.longitude };
        locRef.current = c;
        setCoords(c);
      },
      () => {}
    );
  }, []);

  const liveTimings = useMemo(() => computeLiveTimings(coords.lat, coords.lon), [coords]);

  function setCS(s: VoiceStatus) { chatStatusRef.current = s; setChatStatus(s); }

  // ── Auto-scroll transcript ─────────────────────────────────────────────────
  useEffect(() => {
    chatScrollRef.current?.scrollTo({ top: chatScrollRef.current.scrollHeight, behavior: "smooth" });
  }, [chatMsgs, chatStatus]);

  // ── Viz animation ──────────────────────────────────────────────────────────
  const startViz = useCallback((vizMode: string) => {
    vizModeRef.current = vizMode;
    if (vizTimerRef.current) clearInterval(vizTimerRef.current);
    const interval = vizMode === "speaking" ? 70 : 100;
    vizTimerRef.current = setInterval(() => {
      const m = vizModeRef.current;
      setVizBars(VIZ_BASE.map((base, i) => {
        const now = Date.now();
        let h: number;
        if      (m === "speaking")  h = base * (0.4 + Math.random() * 1.5);
        else if (m === "listening") h = base * (0.3 + Math.random() * 0.9);
        else if (m === "thinking")  h = base * (0.3 + Math.sin(now / 400 + i * 0.5) * 0.25);
        else                        h = base * (0.1 + Math.sin(now / 900 + i * 0.6) * 0.08);
        return Math.max(3, Math.round(h));
      }));
    }, interval);
  }, []);

  useEffect(() => {
    if (mode !== "ai-chat") return;
    if      (chatStatus === "listening")                                   startViz("listening");
    else if (chatStatus === "processing" || chatStatus === "checking")     startViz("thinking");
    else if (chatStatus === "speaking")                                    startViz("speaking");
    else                                                                   startViz("idle");
  }, [chatStatus, mode, startViz]);

  // ── Layer 1 helper — call before every navigate() ─────────────────────────
  const handlePageLeave = useCallback((dest: string) => {
    ttsCancelCurrent();
    if (sessionTimerRef.current) clearInterval(sessionTimerRef.current);
    navigate(dest);
  }, [navigate]);

  // Cleanup timers on unmount
  useEffect(() => () => {
    if (vizTimerRef.current)     clearInterval(vizTimerRef.current);
    if (sessionTimerRef.current) clearInterval(sessionTimerRef.current);
  }, []);

  // ── Layers 2, 3 & 4 — browser-level navigation + tab visibility ────────────
  useEffect(() => {
    const destroy     = () => ttsCancelCurrent();
    // Pause (not destroy) on tab hide — user must tap Play to resume, so
    // there is never unexpected background audio. HTMLAudioElement supports
    // pause/resume so we keep the instance alive.
    const pauseOnHide = () => {
      if (document.visibilityState === "hidden") AUDIO_STATE.instance?.pause();
    };
    window.addEventListener("pagehide",           destroy);
    window.addEventListener("beforeunload",       destroy);
    document.addEventListener("visibilitychange", pauseOnHide);
    return () => {
      window.removeEventListener("pagehide",           destroy);
      window.removeEventListener("beforeunload",       destroy);
      document.removeEventListener("visibilitychange", pauseOnHide);
      // Also cancel on React unmount (SPA route change via wouter)
      destroy();
    };
  }, []);

  // Stop viz when leaving AI chat mode
  useEffect(() => {
    if (mode !== "ai-chat" && vizTimerRef.current) {
      clearInterval(vizTimerRef.current);
      vizTimerRef.current = null;
    }
  }, [mode]);

  // ── Puja TTS chain ─────────────────────────────────────────────────────────
  const speakStep = useCallback((pi: PujaItem, idx: number) => {
    const step = pi.steps[idx];
    setIsPlaying(true);
    acharyaSpeak(`${step.title}। ${step.instruction} ${step.mantra}`, token ?? "", () => {
      setIsPlaying(false);
      if (autoAdvRef.current) {
        if (idx < pi.steps.length - 1) {
          const next = idx + 1;
          stepIdxRef.current = next;
          setStepIdx(next);
          setTimeout(() => speakStep(pi, next), 900);
        } else {
          setIsDone(true);
        }
      }
    }, true);
  }, [token]);

  const startPuja = useCallback((p: PujaItem) => {
    ttsCancelCurrent();
    pujaRef.current   = p;
    stepIdxRef.current = 0;
    setIsDone(false);
    setIsPlaying(false);
    setStepIdx(0);
    setPuja(p);
    setMode("puja");
    if (autoAdvRef.current) speakStep(p, 0);
  }, [speakStep]);

  const handlePlayPause = () => {
    const synth = window.speechSynthesis;
    if (isPlaying) { synth.pause(); setIsPlaying(false); }
    else if (synth.paused) { synth.resume(); setIsPlaying(true); }
    else if (puja) { speakStep(puja, stepIdx); }
  };

  const goToStep = (idx: number) => {
    if (!puja || idx < 0 || idx >= puja.steps.length) return;
    window.speechSynthesis.cancel();
    stepIdxRef.current = idx; setStepIdx(idx); setIsDone(false);
    if (autoAdvRef.current) speakStep(puja, idx); else setIsPlaying(false);
  };

  const toggleAutoAdv = () => { const n = !autoAdvRef.current; autoAdvRef.current = n; setAutoAdv(n); };

  const exitPuja = () => {
    ttsCancelCurrent(); setIsPlaying(false); setMode("home"); setPuja(null); setIsDone(false);
  };

  // ── AI chat logic ──────────────────────────────────────────────────────────
  const ensureConv = useCallback(async (): Promise<number> => {
    if (convIdRef.current) return convIdRef.current;
    const r = await fetch(`${BASE}/api/openai/conversations`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
      body: JSON.stringify({ title: "मुहूर्त परामर्श" }),
    });
    if (!r.ok) throw new Error("conv_fail");
    const data = await r.json() as { id: number };
    convIdRef.current = data.id;
    return data.id;
  }, [token]);

  const sendText = useCallback(async (text: string) => {
    const now = new Date();
    const ts = `${String(now.getHours()).padStart(2,"0")}:${String(now.getMinutes()).padStart(2,"0")}`;
    setCS("processing");
    setChatMsgs(prev => [...prev, { role: "user", text, ts }]);
    const panchaangContext = buildPanchaangContext(locRef.current.lat, locRef.current.lon);
    try {
      const id = await ensureConv();
      const res = await fetch(`${BASE}/api/openai/conversations/${id}/messages`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ content: text, panchaangContext }),
      });
      if (!res.ok || !res.body) throw new Error("api_fail");
      const reader = res.body.getReader();
      const dec = new TextDecoder();
      let buf = "", full = "";
      outer: while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buf += dec.decode(value, { stream: true });
        const parts = buf.split("\n\n"); buf = parts.pop() ?? "";
        for (const part of parts) {
          if (!part.startsWith("data: ")) continue;
          try {
            const d = JSON.parse(part.slice(6)) as { content?: string; done?: boolean; error?: string; checking?: boolean; correction?: string; };
            if (d.error) throw new Error(d.error);
            if (d.checking) { setCS("checking"); continue; }
            if (d.correction) { full += "\n\n" + d.correction; continue; }
            if (d.content)    { full += d.content; continue; }
            if (d.done) break outer;
          } catch { /* skip malformed */ }
        }
      }
      const reply = full || "उत्तर नहीं मिला।";
      const rTs = `${String(new Date().getHours()).padStart(2,"0")}:${String(new Date().getMinutes()).padStart(2,"0")}`;
      setChatMsgs(prev => [...prev, { role: "assistant", text: reply, ts: rTs }]);
      setCS("speaking");
      acharyaSpeak(reply, token ?? "", () => setCS("idle"));
    } catch {
      const demo = getDemoResponse(text, computeLiveTimings(locRef.current.lat, locRef.current.lon));
      const rTs = `${String(new Date().getHours()).padStart(2,"0")}:${String(new Date().getMinutes()).padStart(2,"0")}`;
      if (demo) {
        setChatMsgs(prev => [...prev, { role: "assistant", text: demo, ts: rTs }]);
        setCS("speaking");
        acharyaSpeak(demo, token ?? "", () => setCS("idle"));
      } else {
        setChatMsgs(prev => [...prev, { role: "assistant", text: "सेवा उपलब्ध नहीं। पुनः प्रयास करें।", ts: rTs }]);
        setCS("idle");
      }
    }
  }, [ensureConv, token]);

  const startListening = useCallback(() => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const w = window as any;
    const SR = w.SpeechRecognition ?? w.webkitSpeechRecognition;
    if (!SR) { setCS("error"); return; }
    const rec = new SR();
    rec.lang = "hi-IN"; rec.continuous = false; rec.interimResults = true;
    recRef.current = rec;
    rec.onstart  = () => setCS("listening");
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    rec.onresult = (e: any) => {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const t = Array.from(e.results as any[]).map((r: any) => r[0].transcript).join("");
      if (e.results[e.results.length - 1].isFinal) { setInterim(""); rec.stop(); sendText(t); }
      else setInterim(t);
    };
    rec.onerror  = () => { setInterim(""); setCS("idle"); };
    rec.onend    = () => { if (chatStatusRef.current === "listening") setCS("idle"); };
    rec.start();
  }, [sendText]);

  const handleMic = () => {
    const s = chatStatusRef.current;
    if (s === "listening") { recRef.current?.stop(); setInterim(""); }
    else if (s === "speaking" || s === "checking") { ttsCancelCurrent(); setCS("idle"); }
    else if (s === "idle" || s === "error") startListening();
  };

  // ── Start session (dismiss intro overlay, send welcome) ───────────────────
  const startSession = useCallback(() => {
    setHasStarted(true);
    if (sessionTimerRef.current) clearInterval(sessionTimerRef.current);
    sessionTimerRef.current = setInterval(() => setSessionSecs(s => s + 1), 1000);
    const t = liveTimings;
    const welcome = `🙏 नमस्ते! मैं मुहूर्त आचार्य हूं। आज ${t.varaName} है। अभिजित मुहूर्त ${t.abStart}–${t.abEnd}${t.abWed ? " (बुधवार होने से आज वर्जित)" : " शुभ है"}। राहुकाल ${t.rahuStart}–${t.rahuEnd} में नया काम न करें। विवाह, गृह प्रवेश, यात्रा — किस बारे में जानना है? 🙏`;
    const ts = `${String(new Date().getHours()).padStart(2,"0")}:${String(new Date().getMinutes()).padStart(2,"0")}`;
    setChatMsgs([{ role: "assistant", text: welcome, ts }]);
    chatStatusRef.current = "speaking"; setChatStatus("speaking");
    acharyaSpeak(welcome, token ?? "", () => { chatStatusRef.current = "idle"; setChatStatus("idle"); });
  }, [liveTimings, token]);

  // ── Text input send ────────────────────────────────────────────────────────
  const handleTextSend = useCallback(() => {
    const text = textInput.trim();
    if (!text) return;
    setTextInput("");
    if (!hasStarted) {
      setHasStarted(true);
      if (sessionTimerRef.current) clearInterval(sessionTimerRef.current);
      sessionTimerRef.current = setInterval(() => setSessionSecs(s => s + 1), 1000);
    }
    sendText(text);
  }, [textInput, hasStarted, sendText]);

  // ── Quick topic chip ───────────────────────────────────────────────────────
  const handleTopic = useCallback((q: string) => {
    if (!hasStarted) {
      setHasStarted(true);
      if (sessionTimerRef.current) clearInterval(sessionTimerRef.current);
      sessionTimerRef.current = setInterval(() => setSessionSecs(s => s + 1), 1000);
    }
    sendText(q);
  }, [hasStarted, sendText]);

  // ── Derived values ─────────────────────────────────────────────────────────
  const omCoreClass = chatStatus === "listening"  ? "listening"
    : (chatStatus === "processing" || chatStatus === "checking") ? "thinking"
    : chatStatus === "speaking" ? "speaking"
    : "";

  const isVoiceActive = chatStatus === "listening";

  const agentStatusText =
    chatStatus === "listening"  ? "🎤 सुन रहे हैं... बोलें"
    : chatStatus === "processing" ? "🤔 मुहूर्त देख रहे हैं..."
    : chatStatus === "checking"   ? "🔍 तथ्य-जाँच हो रही है..."
    : chatStatus === "speaking"   ? "🔊 बोल रहे हैं..."
    : chatStatus === "error"      ? "⚠️ Chrome में voice काम करती है"
    : hasStarted ? "🙏 Ready — Tap mic या type करें" : "नमस्ते 🙏 शुभ मुहूर्त के लिए बात करें";

  const sessionTime = `${Math.floor(sessionSecs / 60)}:${String(sessionSecs % 60).padStart(2, "0")}`;

  const t = liveTimings;

  // ── OM core glow colors by state ──────────────────────────────────────────
  const omCoreBoxShadow = chatStatus === "listening"
    ? "0 0 40px rgba(220,38,38,.95),0 0 80px rgba(220,38,38,.5),0 0 120px rgba(220,38,38,.2)"
    : chatStatus === "processing" || chatStatus === "checking"
    ? "0 0 30px rgba(245,158,11,.7),0 0 60px rgba(245,158,11,.3)"
    : chatStatus === "speaking"
    ? "0 0 50px rgba(74,222,128,.6),0 0 80px rgba(74,222,128,.3),0 0 30px rgba(139,24,24,.6)"
    : "0 0 30px rgba(139,24,24,.9),0 0 60px rgba(139,24,24,.4),0 0 90px rgba(201,160,50,.15)";

  // ─── Views ──────────────────────────────────────────────────────────────────

  // Login wall — cosmos themed
  if (mode === "ai-chat" && !token) return (
    <div style={{ position:"relative", height:"100dvh", overflow:"hidden", background:"#060409", display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center", padding:28, textAlign:"center", maxWidth:480, margin:"0 auto" }}>
      <div style={{ position:"absolute", inset:0, zIndex:0, pointerEvents:"none" }}>
        <div style={{ position:"absolute", width:380, height:380, top:-100, left:-100, borderRadius:"50%", background:"radial-gradient(circle,rgba(139,24,24,.18),transparent 70%)" }} />
      </div>
      <div style={{ position:"relative", zIndex:1 }}>
        <div className="mach-intro-om" style={{ fontSize:72, color:"#c9a032", marginBottom:16, fontFamily:"'Noto Serif Devanagari',serif" }}>ॐ</div>
        <h2 style={{ color:"#c9a032", fontSize:22, fontFamily:"'Noto Serif Devanagari',serif", marginBottom:8 }}>मुहूर्त आचार्य</h2>
        <p style={{ color:"#a09070", fontSize:13, lineHeight:1.8, marginBottom:24, fontFamily:"'Noto Sans Devanagari',sans-serif" }}>
          {tx("वॉइस परामर्श के लिए पहले लॉगिन करें", "Please log in for voice consultation")}
        </p>
        <button onClick={() => navigate("/login")} style={{ background:"linear-gradient(135deg,#c9a032,#e8c45a)", color:"#060409", border:"none", borderRadius:14, padding:"13px 40px", fontWeight:700, fontSize:15, cursor:"pointer", fontFamily:"'Noto Serif Devanagari',serif", marginBottom:12 }}>
          {tx("लॉगिन करें", "Log In")}
        </button>
        <br/>
        <button onClick={() => setMode("home")} style={{ background:"transparent", color:"#a09070", border:"none", cursor:"pointer", fontSize:13 }}>
          ← {tx("वापस जाएं", "Go Back")}
        </button>
      </div>
    </div>
  );

  // ── 1. Home screen ─────────────────────────────────────────────────────────
  if (mode === "home") return (
    <div style={{ maxWidth:480, margin:"0 auto", minHeight:"100dvh", background:"linear-gradient(180deg,#1e0a3c 0%,#2d1b47 100%)", display:"flex", flexDirection:"column" }}>
      <div style={{ padding:"18px 16px 12px", background:"rgba(0,0,0,0.2)", borderBottom:"1px solid rgba(255,255,255,0.06)", flexShrink:0 }}>
        <button onClick={() => handlePageLeave("/")} aria-label="होम पर वापस जाएं" style={{ background:"rgba(255,255,255,0.1)", border:"none", borderRadius:10, width:34, height:34, display:"flex", alignItems:"center", justifyContent:"center", cursor:"pointer", color:"#fff", marginBottom:10 }}>
          <ArrowLeft size={16} />
        </button>
        <div style={{ display:"flex", alignItems:"center", gap:12 }}>
          <span style={{ fontSize:34, animation:"omFloat 4s ease-in-out infinite" }}>🕉️</span>
          <div>
            <h1 className="hindi-title" style={{ color:"#fbbf24", fontSize:19, fontWeight:700, margin:0 }}>नित्यकर्म पूजा-प्रकाश</h1>
            <p style={{ color:"#c084fc", fontSize:11, margin:0 }}>{tx("AI आचार्य — वॉइस गाइड", "AI Acharya — Voice Guide")}</p>
          </div>
        </div>
      </div>
      <div style={{ flex:1, overflowY:"auto", padding:"14px 12px 24px" }}>
        <p className="hindi-body" style={{ color:"#a78bfa", fontSize:12, marginBottom:12, textAlign:"center" }}>
          {tx("पूजा चुनें — AI आचार्य मंत्र बोलेंगे 🙏", "Choose a puja — AI Acharya will chant the mantras 🙏")}
        </p>
        <div style={{ display:"grid", gridTemplateColumns:"repeat(3,1fr)", gap:10 }}>
          {PUJAS.map(p => (
            <button key={p.id} onClick={() => startPuja(p)}
              style={{ background:"rgba(255,255,255,0.05)", border:"1px solid rgba(255,255,255,0.08)", borderRadius:14, padding:"12px 6px", cursor:"pointer", display:"flex", flexDirection:"column", alignItems:"center", gap:7, transition:"background 0.15s" }}>
              <div style={{ width:44, height:44, borderRadius:"50%", background:p.gradient, display:"flex", alignItems:"center", justifyContent:"center", fontSize:20, boxShadow:"0 4px 12px rgba(0,0,0,0.35)" }}>{p.emoji}</div>
              <span className="hindi-title" style={{ color:"#e9d5ff", fontSize:10, fontWeight:700, lineHeight:1.3, textAlign:"center", display:"block" }}>{p.name}</span>
              <span style={{ color:"#6b7280", fontSize:9 }}>{p.duration}</span>
            </button>
          ))}
          <button onClick={() => setMode("ai-chat")}
            style={{ background:"rgba(139,24,24,0.15)", border:"1px solid rgba(201,160,50,0.3)", borderRadius:14, padding:"12px 6px", cursor:"pointer", display:"flex", flexDirection:"column", alignItems:"center", gap:7 }}>
            <div style={{ width:44, height:44, borderRadius:"50%", background:"linear-gradient(135deg,#8b1818,#c42424)", display:"flex", alignItems:"center", justifyContent:"center", fontSize:20, boxShadow:"0 4px 12px rgba(0,0,0,0.35)", fontFamily:"'Noto Serif Devanagari',serif", color:"#c9a032" }}>ॐ</div>
            <span className="hindi-title" style={{ color:"#e8c45a", fontSize:10, fontWeight:700, lineHeight:1.3, textAlign:"center" }}>मुहूर्त आचार्य</span>
            <span style={{ color:"#6b7280", fontSize:9 }}>शुभ समय</span>
          </button>
        </div>
      </div>
    </div>
  );

  // ── 2. Puja Guide ──────────────────────────────────────────────────────────
  if (mode === "puja" && puja) {
    const step     = puja.steps[stepIdx];
    const progress = ((stepIdx + 1) / puja.steps.length) * 100;
    return (
      <div style={{ maxWidth:480, margin:"0 auto", height:"100dvh", background:"linear-gradient(180deg,#1c1917 0%,#1e0a3c 100%)", display:"flex", flexDirection:"column", overflow:"hidden" }}>
        <div style={{ padding:"12px 14px 8px", flexShrink:0, background:"rgba(0,0,0,0.3)", borderBottom:"1px solid rgba(255,255,255,0.06)" }}>
          <div style={{ display:"flex", alignItems:"center", gap:10, marginBottom:7 }}>
            <button onClick={exitPuja} style={{ background:"rgba(255,255,255,0.1)", border:"none", borderRadius:8, width:32, height:32, display:"flex", alignItems:"center", justifyContent:"center", cursor:"pointer", color:"#fff", flexShrink:0 }}>
              <ArrowLeft size={16} />
            </button>
            <h2 className="hindi-title" style={{ flex:1, color:"#fbbf24", fontSize:16, fontWeight:700, margin:0, overflow:"hidden", textOverflow:"ellipsis", whiteSpace:"nowrap" }}>{puja.emoji} {puja.name}</h2>
            <span style={{ color:"#9ca3af", fontSize:11, flexShrink:0 }}>{stepIdx+1}/{puja.steps.length}</span>
          </div>
          <div style={{ height:3, background:"rgba(255,255,255,0.1)", borderRadius:2, overflow:"hidden" }}>
            <div style={{ width:`${progress}%`, height:"100%", background:puja.gradient, transition:"width 0.4s ease", borderRadius:2 }} />
          </div>
        </div>
        <div style={{ flex:1, overflowY:"auto", padding:"16px 14px 8px" }}>
          {isDone ? (
            <div style={{ display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center", minHeight:"60dvh", gap:16 }}>
              <div style={{ fontSize:64 }}>🙏</div>
              <h3 className="hindi-title" style={{ color:"#fbbf24", fontSize:20, textAlign:"center", margin:0 }}>{tx("पूजा संपन्न", "Puja Complete")}</h3>
              <p className="hindi-body" style={{ color:"#a78bfa", textAlign:"center", fontSize:14, margin:0 }}>{puja.name} {tx("पूर्ण हुई।", "completed.")}<br/>हरि ॐ तत्सत्।</p>
              <button onClick={exitPuja} style={{ background:puja.gradient, border:"none", borderRadius:14, padding:"12px 28px", color:"#fff", fontWeight:700, fontSize:14, cursor:"pointer", marginTop:8 }}>{tx("मुख्य मेनू", "Main Menu")}</button>
            </div>
          ) : (
            <>
              <h3 className="hindi-title" style={{ color:"#fbbf24", fontSize:18, margin:"0 0 8px" }}>{step.title}</h3>
              <p className="hindi-body" style={{ color:"#c4b5fd", fontSize:13, lineHeight:1.75, margin:"0 0 14px" }}>{step.instruction}</p>
              <div style={{ background:"rgba(255,255,255,0.05)", border:"1px solid rgba(255,255,255,0.1)", borderRadius:16, padding:"16px 14px", whiteSpace:"pre-wrap" }}>
                <p className="hindi-body" style={{ color:"#f1f5f9", fontSize:14, lineHeight:2.1, margin:0 }}>{step.mantra}</p>
              </div>
            </>
          )}
        </div>
        {!isDone && (
          <div style={{ padding:"10px 16px 24px", flexShrink:0, background:"rgba(0,0,0,0.4)", backdropFilter:"blur(12px)", borderTop:"1px solid rgba(255,255,255,0.06)" }}>
            <div style={{ display:"flex", alignItems:"center", justifyContent:"center", gap:10, marginBottom:12 }}>
              <span style={{ color:"#6b7280", fontSize:11 }}>{tx("स्वतः आगे बढ़ें", "Auto-advance")}</span>
              <div onClick={toggleAutoAdv} style={{ width:40, height:22, borderRadius:11, background:autoAdv?"#7c3aed":"rgba(255,255,255,0.1)", cursor:"pointer", position:"relative", transition:"background 0.2s", flexShrink:0 }}>
                <div style={{ width:16, height:16, borderRadius:"50%", background:"#fff", position:"absolute", top:3, left:autoAdv?21:3, transition:"left 0.2s" }} />
              </div>
              <span style={{ color:isPlaying?"#34d399":"#6b7280", fontSize:11 }}>{isPlaying ? tx("🔊 बोल रहा है", "🔊 Speaking") : tx("⏸ रुका है", "⏸ Paused")}</span>
            </div>
            <div style={{ display:"flex", alignItems:"center", justifyContent:"center", gap:18 }}>
              <button onClick={() => goToStep(stepIdx - 1)} disabled={stepIdx === 0}
                style={{ width:44, height:44, borderRadius:"50%", background:stepIdx===0?"rgba(255,255,255,0.05)":"rgba(255,255,255,0.12)", border:"none", cursor:stepIdx===0?"default":"pointer", color:stepIdx===0?"#374151":"#fff", display:"flex", alignItems:"center", justifyContent:"center" }}>
                <SkipBack size={20} />
              </button>
              <button onClick={handlePlayPause}
                style={{ width:62, height:62, borderRadius:"50%", background:puja.gradient, border:"none", cursor:"pointer", color:"#fff", display:"flex", alignItems:"center", justifyContent:"center", boxShadow:"0 4px 20px rgba(0,0,0,0.45)" }}>
                {isPlaying ? <Pause size={26} /> : <Play size={26} />}
              </button>
              <button onClick={() => goToStep(stepIdx + 1)} disabled={stepIdx === puja.steps.length - 1}
                style={{ width:44, height:44, borderRadius:"50%", background:stepIdx===puja.steps.length-1?"rgba(255,255,255,0.05)":"rgba(255,255,255,0.12)", border:"none", cursor:stepIdx===puja.steps.length-1?"default":"pointer", color:stepIdx===puja.steps.length-1?"#374151":"#fff", display:"flex", alignItems:"center", justifyContent:"center" }}>
                <SkipForward size={20} />
              </button>
            </div>
          </div>
        )}
      </div>
    );
  }

  // ── 3. Muhurat Acharya AI Chat ──────────────────────────────────────────────
  return (
    <div style={{
      position: "relative", height: "100dvh", overflow: "hidden",
      background: "#060409", color: "#f0e8d0",
      display: "flex", flexDirection: "column",
      maxWidth: 480, margin: "0 auto",
    }}>

      {/* ── Cosmos background ── */}
      <div style={{ position:"absolute", inset:0, zIndex:0, overflow:"hidden", pointerEvents:"none" }}>
        {stars.map(s => (
          <div key={s.id} className={`mach-star ${s.cls}`} style={{
            position:"absolute", borderRadius:"50%", background:"#fff",
            width: s.size, height: s.size, left:`${s.x}%`, top:`${s.y}%`,
          }} />
        ))}
        <div className="mach-nebula" style={{ position:"absolute", width:380, height:380, top:-100, left:-100, borderRadius:"50%", background:"radial-gradient(circle,rgba(139,24,24,.18),transparent 70%)", opacity:.7 }} />
        <div className="mach-nebula" style={{ position:"absolute", width:280, height:280, bottom:0, right:-50, borderRadius:"50%", background:"radial-gradient(circle,rgba(201,160,50,.1),transparent 70%)", opacity:.5, animationDelay:"4s" }} />
      </div>

      {/* ── Header ── */}
      <header style={{
        position:"relative", zIndex:20, flexShrink:0,
        display:"flex", alignItems:"center", justifyContent:"space-between",
        padding:"14px 18px",
        background:"linear-gradient(180deg,rgba(6,4,9,.97),transparent)",
      }}>
        <div style={{ display:"flex", alignItems:"center", gap:10 }}>
          <button onClick={() => { ttsCancelCurrent(); if (sessionTimerRef.current) clearInterval(sessionTimerRef.current); setMode("home"); }}
            style={{ width:34, height:34, borderRadius:10, background:"rgba(255,255,255,.06)", border:"1px solid rgba(201,160,50,.18)", display:"flex", alignItems:"center", justifyContent:"center", color:"#c9a032", cursor:"pointer", flexShrink:0 }}>
            <ArrowLeft size={14} />
          </button>
          <div style={{ display:"flex", alignItems:"center", gap:8 }}>
            <div style={{ width:36, height:36, borderRadius:10, background:"linear-gradient(135deg,#8b1818,#c42424)", display:"flex", alignItems:"center", justifyContent:"center", fontFamily:"'Noto Serif Devanagari',serif", fontSize:19, color:"#fff", boxShadow:"0 0 18px rgba(196,36,36,.4)", flexShrink:0 }}>ॐ</div>
            <div>
              <div style={{ fontFamily:"'Noto Serif Devanagari',serif", fontSize:14, fontWeight:700, color:"#c9a032" }}>मुहूर्त आचार्य</div>
              <div style={{ fontSize:9, color:"#5a5040", letterSpacing:".06em", textTransform:"uppercase" }}>शुभ समय परामर्श</div>
            </div>
          </div>
        </div>
        <div style={{ display:"flex", alignItems:"center", gap:8 }}>
          {chatMsgs.length > 1 && (
            <button onClick={() => { ttsCancelCurrent(); setChatMsgs([]); convIdRef.current = null; setCS("idle"); setHasStarted(false); if(sessionTimerRef.current) clearInterval(sessionTimerRef.current); setSessionSecs(0); }}
              style={{ width:30, height:30, borderRadius:"50%", background:"rgba(255,255,255,.06)", border:"1px solid rgba(201,160,50,.12)", display:"flex", alignItems:"center", justifyContent:"center", cursor:"pointer", color:"#5a5040" }}>
              <Trash2 size={12} />
            </button>
          )}
          <div style={{ display:"flex", alignItems:"center", gap:6, background:"rgba(34,197,94,.12)", border:"1px solid rgba(34,197,94,.28)", borderRadius:99, padding:"5px 12px" }}>
            <div className="mach-live-dot" style={{ width:7, height:7, borderRadius:"50%", background:"#4ade80" }} />
            <span style={{ fontSize:10, fontWeight:700, color:"#4ade80" }}>Live</span>
          </div>
        </div>
      </header>

      {/* ── Main scroll container ── */}
      <div style={{ flex:1, overflow:"hidden", display:"flex", flexDirection:"column", alignItems:"center", position:"relative", zIndex:10, padding:"0 18px" }}>

        {/* Muhurat strip */}
        <div style={{ width:"100%", maxWidth:480, background:"rgba(255,255,255,.04)", border:"1px solid rgba(201,160,50,.18)", borderRadius:14, padding:"10px 14px", margin:"8px auto 4px", display:"flex", alignItems:"center", justifyContent:"space-between", gap:8, flexShrink:0 }}>
          <div style={{ textAlign:"center", flex:1 }}>
            <div style={{ fontFamily:"'Noto Serif Devanagari',serif", fontSize:12, fontWeight:700, color:"#f5d97a" }}>{t.abStart12}</div>
            <div style={{ fontSize:8, color:"#5a5040", marginTop:2, letterSpacing:".04em" }}>अभिजित मुहूर्त</div>
          </div>
          <div style={{ width:1, height:24, background:"rgba(201,160,50,.18)" }} />
          <div style={{ textAlign:"center", flex:1 }}>
            <div style={{ fontFamily:"'Noto Serif Devanagari',serif", fontSize:12, fontWeight:700, color:"#f87171" }}>{t.rahuStart12}–{t.rahuEnd12}</div>
            <div style={{ fontSize:8, color:"#5a5040", marginTop:2, letterSpacing:".04em" }}>राहुकाल (अशुभ)</div>
          </div>
          <div style={{ width:1, height:24, background:"rgba(201,160,50,.18)" }} />
          <div style={{ textAlign:"center", flex:1 }}>
            <div style={{ fontFamily:"'Noto Serif Devanagari',serif", fontSize:12, fontWeight:700, color:"#f5d97a" }}>{t.tithiName}</div>
            <div style={{ fontSize:8, color:"#5a5040", marginTop:2, letterSpacing:".04em" }}>आज की तिथि</div>
          </div>
        </div>

        {/* Choghadiya mini-strip */}
        <div style={{ width:"100%", maxWidth:480, margin:"6px auto 0", flexShrink:0 }}>
          <div style={{ fontSize:9, color:"#5a5040", textTransform:"uppercase", letterSpacing:".06em", marginBottom:6, paddingLeft:2 }}>🕐 आज का चौघड़िया</div>
          <div style={{ display:"flex", gap:6, overflowX:"auto", paddingBottom:2, scrollbarWidth:"none" }}>
            {t.chog.map((c, i) => {
              const bg = c.type === "शुभ" ? "rgba(34,197,94,.08)" : c.type === "अशुभ" ? "rgba(220,38,38,.06)" : "rgba(255,255,255,.03)";
              const border = c.type === "शुभ" ? "rgba(34,197,94,.25)" : c.type === "अशुभ" ? "rgba(220,38,38,.2)" : "rgba(201,160,50,.18)";
              return (
                <div key={i} style={{ flexShrink:0, borderRadius:10, padding:"6px 10px", textAlign:"center", border:`1px solid ${border}`, background:bg, minWidth:64 }}>
                  <span style={{ display:"block", fontFamily:"'Noto Serif Devanagari',serif", fontSize:10, fontWeight:700, color:"#f0e8d0" }}>{c.name}</span>
                  <span style={{ display:"block", fontSize:8, color:"#5a5040", marginTop:1 }}>{c.time}</span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Expandable panchang detail card */}
        <div style={{ width:"100%", maxWidth:480, margin:"6px auto 0", background:"rgba(255,255,255,.04)", border:"1px solid rgba(201,160,50,.18)", borderRadius:14, overflow:"hidden", flexShrink:0 }}>
          <div onClick={() => setDetailOpen(o => !o)} style={{ display:"flex", alignItems:"center", justifyContent:"space-between", padding:"9px 14px", cursor:"pointer", userSelect:"none" }}>
            <span style={{ fontFamily:"'Noto Serif Devanagari',serif", fontSize:11, color:"#f5d97a", fontWeight:700 }}>📜 पूरा पंचांग विवरण देखें</span>
            <span style={{ fontSize:11, color:"#5a5040", transition:"transform .25s ease", transform: detailOpen ? "rotate(180deg)" : "rotate(0deg)", display:"inline-block" }}>▼</span>
          </div>
          {detailOpen && (
            <div style={{ padding:"0 14px 12px", borderTop:"1px solid rgba(201,160,50,.08)" }}>
              {([
                { k:"सूर्योदय / सूर्यास्त", v:`${t.riseStr} / ${t.setStr}`, cls:"" },
                { k:"तिथि", v:t.tithiName, cls:"shubh" },
                { k:"ब्रह्म मुहूर्त", v:`${t.braStart}–${t.braEnd}`, cls:"shubh" },
                { k:"अभिजित मुहूर्त", v:`${t.abStart}–${t.abEnd}${t.abWed?" (वर्जित)":""}`, cls:t.abWed?"ashubh":"shubh" },
                { k:"गोधूलि बेला", v:`${t.godStart}–${t.godEnd}`, cls:"shubh" },
                { k:"राहुकाल", v:`${t.rahuStart}–${t.rahuEnd}`, cls:"ashubh" },
                { k:"यमघंट काल", v:`${t.yamaStart}–${t.yamaEnd}`, cls:"ashubh" },
                { k:"गुलिक काल", v:`${t.gulikStart}–${t.gulikEnd}`, cls:"ashubh" },
              ] as const).map(row => (
                <div key={row.k} style={{ display:"flex", alignItems:"center", justifyContent:"space-between", padding:"6px 0", fontSize:11, borderBottom:"1px solid rgba(201,160,50,.05)" }}>
                  <span style={{ color:"#a09070", fontFamily:"'Noto Sans Devanagari',sans-serif" }}>{row.k}</span>
                  <span style={{ fontWeight:600, fontFamily:"'Noto Serif Devanagari',serif", textAlign:"right", color: row.cls === "ashubh" ? "#f87171" : row.cls === "shubh" ? "#86efac" : "#f0e8d0" }}>{row.v}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* OM scene */}
        <div style={{ width:200, height:200, flexShrink:0, display:"flex", alignItems:"center", justifyContent:"center", position:"relative", margin:"6px auto" }}>
          <div className="mach-ring or5" style={{ position:"absolute", width:200, height:200, borderRadius:"50%", border:"1px solid rgba(201,160,50,.2)" }} />
          <div className="mach-ring or4" style={{ position:"absolute", width:168, height:168, borderRadius:"50%", border:"1px solid rgba(201,160,50,.2)" }} />
          <div className="mach-ring or3" style={{ position:"absolute", width:138, height:138, borderRadius:"50%", border:"1px solid rgba(201,160,50,.2)" }} />
          <div className="mach-ring or2" style={{ position:"absolute", width:108, height:108, borderRadius:"50%", border:"1px solid rgba(139,24,24,.35)" }} />
          <div className="mach-ring or1" style={{ position:"absolute", width:82, height:82, borderRadius:"50%", border:"1px solid rgba(201,160,50,.5)" }} />
          {chatStatus === "listening" && <>
            <div className="mach-lwave"    style={{ position:"absolute", width:82, height:82, borderRadius:"50%", border:"2px solid rgba(220,38,38,.5)" }} />
            <div className="mach-lwave lw2" style={{ position:"absolute", width:82, height:82, borderRadius:"50%", border:"2px solid rgba(220,38,38,.5)" }} />
            <div className="mach-lwave lw3" style={{ position:"absolute", width:82, height:82, borderRadius:"50%", border:"2px solid rgba(220,38,38,.5)" }} />
          </>}
          <div
            className={`mach-core${omCoreClass ? " " + omCoreClass : ""}`}
            onClick={handleMic}
            style={{
              width:66, height:66, borderRadius:"50%", zIndex:5,
              background:"radial-gradient(circle at 38% 35%,#2e1208,#160606)",
              display:"flex", alignItems:"center", justifyContent:"center",
              fontFamily:"'Noto Serif Devanagari',serif", fontSize:33, color:"#c9a032",
              boxShadow: omCoreBoxShadow,
              transition:"all .4s ease", cursor:"pointer", userSelect:"none", position:"relative",
            }}
          >ॐ</div>
        </div>

        {/* Agent name + status */}
        <div style={{ fontFamily:"'Noto Serif Devanagari',serif", fontSize:18, fontWeight:900, color:"#c9a032", textAlign:"center", marginTop:8, letterSpacing:".03em", textShadow:"0 0 20px rgba(201,160,50,.4)", flexShrink:0 }}>मुहूर्त आचार्य</div>
        <div style={{ fontFamily:"'Noto Sans Devanagari',sans-serif", fontSize:12, color:"#a09070", textAlign:"center", marginTop:5, minHeight:18, transition:"all .3s ease", flexShrink:0 }}>{agentStatusText}</div>

        {/* Viz bars */}
        <div style={{ display:"flex", alignItems:"center", justifyContent:"center", gap:3, height:38, margin:"8px 0 4px", transition:"opacity .3s ease", flexShrink:0, opacity: chatStatus === "idle" ? 0.3 : 0.9 }}>
          {vizBars.map((h, i) => (
            <div key={i} style={{ width:3, borderRadius:2, background:"linear-gradient(to top,#8b1818,#c9a032)", transition:"height .08s ease", minHeight:3, height: h }} />
          ))}
        </div>

        {/* Transcript */}
        <div ref={chatScrollRef} style={{
          width:"100%", maxWidth:480, background:"rgba(255,255,255,.04)", borderRadius:16,
          border:"1px solid rgba(201,160,50,.18)", overflowY:"auto", flex:1,
          scrollbarWidth:"thin", scrollbarColor:"rgba(201,160,50,.2) transparent",
          marginBottom:8,
        }}>
          {chatMsgs.map((msg, i) => (
            <div key={i} className="mach-msg" style={{ display:"flex", gap:10, padding:"11px 14px", borderBottom:"1px solid rgba(201,160,50,.06)", flexDirection: msg.role === "user" ? "row-reverse" : "row" }}>
              <div style={{ width:30, height:30, borderRadius:"50%", flexShrink:0, display:"flex", alignItems:"center", justifyContent:"center", marginTop:2,
                background: msg.role === "assistant" ? "radial-gradient(circle,#2e1208,#160606)" : "rgba(255,255,255,.08)",
                fontFamily: msg.role === "assistant" ? "'Noto Serif Devanagari',serif" : "inherit",
                fontSize: msg.role === "assistant" ? 16 : 14,
                color: msg.role === "assistant" ? "#c9a032" : undefined,
                boxShadow: msg.role === "assistant" ? "0 0 10px rgba(139,24,24,.5)" : "none",
              }}>{msg.role === "assistant" ? "ॐ" : "🧑"}</div>
              <div style={{ flex:1 }}>
                <div style={{ fontSize:10, color:"#5a5040", fontWeight:600, marginBottom:4, textTransform:"uppercase", letterSpacing:".04em", textAlign: msg.role === "user" ? "right" : "left" }}>
                  {msg.role === "assistant" ? "मुहूर्त आचार्य" : "आप"}
                </div>
                <div style={{ fontFamily:"'Noto Sans Devanagari',sans-serif", fontSize:13, color: msg.role === "assistant" ? "#f0e0c0" : "rgba(255,255,255,.75)", lineHeight:1.75, textAlign: msg.role === "user" ? "right" : "left" }}>{msg.text}</div>
                <div style={{ fontSize:9, color:"#5a5040", marginTop:4, textAlign: msg.role === "user" ? "right" : "left" }}>{msg.ts}</div>
              </div>
            </div>
          ))}
          {(chatStatus === "processing" || chatStatus === "checking") && (
            <div style={{ display:"flex", gap:10, padding:"11px 14px", alignItems:"center" }}>
              <div style={{ width:30, height:30, borderRadius:"50%", background:"radial-gradient(circle,#2e1208,#160606)", display:"flex", alignItems:"center", justifyContent:"center", fontFamily:"'Noto Serif Devanagari',serif", fontSize:16, color:"#c9a032", flexShrink:0 }}>ॐ</div>
              <div style={{ display:"flex", gap:4, alignItems:"center" }}>
                {chatStatus === "checking"
                  ? <span style={{ color:"#a09070", fontSize:12, fontFamily:"'Noto Sans Devanagari',sans-serif" }}>🔍 तथ्य-जाँच…</span>
                  : [0,1,2].map(j => <div key={j} className="mach-tdot" style={{ width:7, height:7, borderRadius:"50%", background:"#c9a032" }} />)
                }
                <span style={{ fontSize:10, color:"#5a5040", marginLeft:6, fontFamily:"'Noto Sans Devanagari',sans-serif" }}>मुहूर्त आचार्य सोच रहे हैं...</span>
              </div>
            </div>
          )}
          {interim && (
            <div style={{ textAlign:"right", padding:"4px 14px" }}>
              <span style={{ color:"#a09070", fontSize:12, fontStyle:"italic" }}>"{interim}"</span>
            </div>
          )}
        </div>
      </div>

      {/* ── Controls ── */}
      <div style={{ position:"relative", zIndex:20, width:"100%", maxWidth:480, margin:"0 auto", padding:"8px 18px 16px", flexShrink:0 }}>

        {/* Session timer bar */}
        <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", marginBottom:8, padding:"0 2px" }}>
          <span style={{ fontSize:11, fontWeight:600, color:"#5a5040" }}>{sessionTime}</span>
          <span style={{ fontSize:10, color:"#5a5040" }}>• Free Session</span>
        </div>

        {/* Topic chips */}
        <div style={{ display:"flex", gap:7, overflowX:"auto", padding:"4px 0 8px", scrollbarWidth:"none" }}>
          {([
            { icon:"💍", label:"विवाह मुहूर्त",  q:"विवाह का शुभ मुहूर्त बताएं" },
            { icon:"🏠", label:"गृह प्रवेश",      q:"गृह प्रवेश के लिए कौन सा दिन शुभ है" },
            { icon:"🏢", label:"व्यापार शुरुआत",  q:"नया व्यापार शुरू करने का मुहूर्त" },
            { icon:"✈️", label:"यात्रा मुहूर्त",  q:"यात्रा के लिए शुभ समय" },
            { icon:"🚗", label:"वाहन खरीद",       q:"वाहन खरीदने का शुभ मुहूर्त" },
            { icon:"👶", label:"नामकरण",           q:"नामकरण संस्कार का मुहूर्त" },
            { icon:"⚠️", label:"आज राहुकाल",      q:"आज राहुकाल कब है" },
          ] as const).map(chip => (
            <button key={chip.label} onClick={() => handleTopic(chip.q)}
              style={{ flexShrink:0, background:"rgba(255,255,255,.07)", border:"1px solid rgba(201,160,50,.18)", borderRadius:99, padding:"7px 14px", fontSize:11, fontWeight:600, color:"rgba(255,255,255,.75)", cursor:"pointer", fontFamily:"'Noto Sans Devanagari',sans-serif", whiteSpace:"nowrap" }}>
              {chip.icon} {chip.label}
            </button>
          ))}
        </div>

        {/* Text input row */}
        <div style={{ display:"flex", gap:8, alignItems:"center", marginBottom:10 }}>
          <input
            value={textInput}
            onChange={e => setTextInput(e.target.value)}
            onKeyDown={e => e.key === "Enter" && handleTextSend()}
            placeholder="मुहूर्त के बारे में पूछें..."
            style={{ flex:1, background:"rgba(255,255,255,.05)", border:"1px solid rgba(201,160,50,.2)", borderRadius:14, padding:"11px 14px", color:"#f0e8d0", fontSize:13, outline:"none", fontFamily:"'Noto Sans Devanagari',sans-serif", caretColor:"#c9a032" }}
          />
          <button onClick={handleTextSend}
            style={{ width:42, height:42, borderRadius:12, border:"none", cursor:"pointer", background:"linear-gradient(135deg,#8b1818,#c42424)", color:"#fff", fontSize:15, flexShrink:0, display:"flex", alignItems:"center", justifyContent:"center" }}>
            <Send size={16} />
          </button>
        </div>

        {/* Voice button */}
        <button
          onClick={isVoiceActive ? () => { recRef.current?.stop(); setInterim(""); } : handleMic}
          className={isVoiceActive ? "mach-vbtn-active" : ""}
          style={{
            width:"100%", padding:15, border:"none", borderRadius:16, cursor:"pointer",
            fontFamily:"'Noto Serif Devanagari',serif", fontSize:16, fontWeight:700,
            display:"flex", alignItems:"center", justifyContent:"center", gap:10,
            letterSpacing:".02em", position:"relative", overflow:"hidden",
            background: isVoiceActive
              ? "linear-gradient(135deg,#8b1818,#c42424,#e84040)"
              : "linear-gradient(135deg,#c9a032,#e8c45a)",
            color: isVoiceActive ? "#fff" : "#060409",
            boxShadow: isVoiceActive
              ? "0 6px 28px rgba(220,38,38,.5),0 2px 8px rgba(0,0,0,.3)"
              : "0 6px 28px rgba(201,160,50,.35),0 2px 8px rgba(0,0,0,.3)",
          }}
        >
          {isVoiceActive ? <MicOff size={20} /> : chatStatus === "speaking" ? <Volume2 size={20} /> : <Mic size={20} />}
          <span>{isVoiceActive ? "⏹ बातचीत रोकें" : chatStatus === "speaking" ? "🔊 बोल रहे हैं..." : "🎤 मुहूर्त आचार्य से बात करें"}</span>
        </button>
      </div>

      {/* ── Intro overlay ── */}
      {!hasStarted && (
        <div style={{
          position:"absolute", inset:0, zIndex:50,
          background:"rgba(6,4,9,.96)",
          display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center",
          padding:"30px 24px", textAlign:"center",
          backdropFilter:"blur(4px)",
        }}>
          <div className="mach-intro-om" style={{ fontSize:64, color:"#c9a032", marginBottom:14, fontFamily:"'Noto Serif Devanagari',serif" }}>ॐ</div>
          <div style={{ fontFamily:"'Noto Serif Devanagari',serif", fontSize:24, fontWeight:900, color:"#fff", marginBottom:8 }}>मुहूर्त आचार्य</div>
          <p style={{ fontFamily:"'Noto Sans Devanagari',sans-serif", fontSize:13, color:"#a09070", lineHeight:1.8, marginBottom:18, maxWidth:320 }}>
            विवाह, गृह प्रवेश, व्यापार, यात्रा — हर शुभ काम के लिए सही समय जानें
          </p>

          {/* Muhurat card */}
          <div style={{ background:"rgba(255,255,255,.07)", border:"1px solid rgba(201,160,50,.18)", borderRadius:14, padding:"14px 16px", marginBottom:20, width:"100%", maxWidth:320 }}>
            {([
              { icon:"✅", label:"अभिजित मुहूर्त", val:`${t.abStart12}–${t.abEnd12}`, red:false },
              { icon:"⚠️", label:"राहुकाल (अशुभ)", val:`${t.rahuStart12}–${t.rahuEnd12}`, red:true },
              { icon:"🌙", label:"आज की तिथि",      val:t.tithiName, red:false },
            ] as const).map((row, i) => (
              <div key={i} style={{ display:"flex", alignItems:"center", justifyContent:"space-between", padding:"6px 0", fontSize:12, borderTop: i > 0 ? "1px solid rgba(201,160,50,.08)" : "none" }}>
                <span style={{ color:"#a09070", fontFamily:"'Noto Sans Devanagari',sans-serif" }}>{row.icon} {row.label}</span>
                <span style={{ color: row.red ? "#f87171" : "#f5d97a", fontWeight:700, fontFamily:"'Noto Serif Devanagari',serif" }}>{row.val}</span>
              </div>
            ))}
          </div>

          <button onClick={startSession}
            style={{ width:"100%", maxWidth:320, padding:16, border:"none", borderRadius:16, cursor:"pointer", background:"linear-gradient(135deg,#c9a032,#e8c45a)", color:"#060409", fontWeight:700, fontSize:15, fontFamily:"'Noto Serif Devanagari',serif", boxShadow:"0 6px 28px rgba(201,160,50,.4)", letterSpacing:".03em", marginBottom:10 }}>
            🙏 परामर्श शुरू करें
          </button>
          <div style={{ fontSize:10, color:"#5a5040" }}>3 free sessions • फिर ₹11/minute से</div>
        </div>
      )}
    </div>
  );
}
