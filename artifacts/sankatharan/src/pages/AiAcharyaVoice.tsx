import { useState, useRef, useCallback, useEffect, useMemo } from "react";
import { useLocation } from "wouter";
import { useLang } from "../hooks/useLang";
import { ArrowLeft, Mic, MicOff, Volume2, Play, Pause, SkipForward, SkipBack, Trash2 } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { useMeta } from "@/hooks/useMeta";

// ─── Types ────────────────────────────────────────────────────────────────────
type AppMode   = "home" | "puja" | "ai-chat";
type VoiceStatus = "idle" | "listening" | "processing" | "checking" | "speaking" | "error";
interface PujaStep { title: string; instruction: string; mantra: string; }
interface PujaItem { id: string; emoji: string; name: string; desc: string; duration: string; gradient: string; steps: PujaStep[]; }
interface ChatMsg  { role: "user" | "assistant"; text: string; }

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

interface LiveTimings {
  varaName: string; dateStr: string;
  riseStr: string;  setStr: string;
  braStart: string; braEnd: string;
  rahuStart: string; rahuEnd: string;
  yamaStart: string; yamaEnd: string;
  gulikStart: string; gulikEnd: string;
  abStart: string; abEnd: string; abWed: boolean;
  godStart: string; godEnd: string;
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
  };
}

function buildPanchaangContext(lat: number, lon: number): string {
  const t = computeLiveTimings(lat, lon);
  return [
    `तिथि: ${t.dateStr} (${t.varaName})`,
    `सूर्योदय: ${t.riseStr} | सूर्यास्त: ${t.setStr}`,
    `ब्रह्म मुहूर्त: ${t.braStart}–${t.braEnd}`,
    `राहुकाल: ${t.rahuStart}–${t.rahuEnd}`,
    `यमघंट काल: ${t.yamaStart}–${t.yamaEnd}`,
    `गुलिक काल: ${t.gulikStart}–${t.gulikEnd}`,
    `अभिजित मुहूर्त: ${t.abStart}–${t.abEnd}${t.abWed ? " (बुधवार — वर्जित)" : ""}`,
    `गोधूलि मुहूर्त: ${t.godStart}–${t.godEnd}`,
  ].join("\n");
}

function getDemoResponse(q: string, t: LiveTimings): string | null {
  if (q.includes("विवाह"))
    return `🙏 आज ${t.varaName} को विवाह मुहूर्त के लिए — अभिजित मुहूर्त (${t.abStart}–${t.abEnd}${t.abWed ? ", किन्तु बुधवार होने के कारण आज यह वर्जित है" : ""}) सर्वोत्तम है। ब्रह्म मुहूर्त (${t.braStart}–${t.braEnd}) भी अत्यंत पवित्र है। राहुकाल (${t.rahuStart}–${t.rahuEnd}) और यमघंट (${t.yamaStart}–${t.yamaEnd}) में कोई भी शुभ कार्य न करें। विवाह की तिथि और लग्न का अंतिम निर्धारण दोनों पक्षों की जन्म-कुंडली मिलान के बाद ही करें — कुंडली मिलान के लिए अपनी जन्म-जानकारी दर्ज करें। 🌸`;
  if (q.includes("गृह प्रवेश"))
    return `🏡 आज ${t.varaName} को गृह प्रवेश के लिए — अभिजित मुहूर्त (${t.abStart}–${t.abEnd}) और गोधूलि बेला (${t.godStart}–${t.godEnd}) अत्यंत शुभ हैं। राहुकाल (${t.rahuStart}–${t.rahuEnd}) और गुलिक काल (${t.gulikStart}–${t.gulikEnd}) में प्रवेश सर्वथा वर्जित है। द्वार पर गणपति वंदन, गोमूत्र से शुद्धिकरण और मंगल-कलश स्थापना अवश्य करें। "ॐ गं गणपतये नमः" का 108 बार जप करने से गृह में सुख-समृद्धि आती है। 🙏`;
  if (q.includes("व्यापार"))
    return `💼 आज ${t.varaName} को व्यापार आरंभ के लिए — अभिजित मुहूर्त (${t.abStart}–${t.abEnd}${t.abWed ? " — परंतु बुधवार को यह वर्जित है" : ""}) सबसे उत्तम है, क्योंकि यह सूर्य का उच्च-काल है। ब्रह्म मुहूर्त (${t.braStart}–${t.braEnd}) में संकल्प लेना भी फलदायी है। राहुकाल (${t.rahuStart}–${t.rahuEnd}) और यमघंट (${t.yamaStart}–${t.yamaEnd}) में कोई भी नया कार्य न प्रारंभ करें। श्री गणेशजी को नारियल और मोदक चढ़ाकर, "श्री गणेशाय नमः" से आरंभ करें — धन-लाभ और व्यापार-वृद्धि होगी। 🙏`;
  if (q.includes("यात्रा"))
    return `🚗 आज ${t.varaName} को यात्रा के लिए — अभिजित मुहूर्त (${t.abStart}–${t.abEnd}) में प्रस्थान सबसे शुभ है। सूर्योदय (${t.riseStr}) के बाद और गोधूलि (${t.godStart}) से पहले का समय भी उत्तम है। राहुकाल (${t.rahuStart}–${t.rahuEnd}) और गुलिक काल (${t.gulikStart}–${t.gulikEnd}) में यात्रा न करें। प्रस्थान से पहले श्री हनुमानजी का स्मरण करें और "ॐ नमो भगवते वासुदेवाय" का 7 बार जप करें — यात्रा निर्विघ्न होगी। 🙏`;
  if (q.includes("वाहन"))
    return `🚙 आज ${t.varaName} को वाहन खरीद के लिए — अभिजित मुहूर्त (${t.abStart}–${t.abEnd}${t.abWed ? " — बुधवार को यह वर्जित है" : ""}) सर्वश्रेष्ठ है। ब्रह्म मुहूर्त (${t.braStart}–${t.braEnd}) में संकल्प करना भी फलदायी है। राहुकाल (${t.rahuStart}–${t.rahuEnd}) में चाबी न लें, यमघंट (${t.yamaStart}–${t.yamaEnd}) में वाहन न चलाएं। वाहन की पूजा में नारियल, पुष्प और "ॐ गं गणपतये नमः" का जप अवश्य करें — वाहन सदैव सुरक्षित रहेगा। 🙏`;
  if (q.includes("नामकरण"))
    return `👶 आज ${t.varaName} को नामकरण संस्कार के लिए — अभिजित मुहूर्त (${t.abStart}–${t.abEnd}) और गोधूलि बेला (${t.godStart}–${t.godEnd}) सर्वश्रेष्ठ हैं। ब्रह्म मुहूर्त (${t.braStart}–${t.braEnd}) में जप-ध्यान कर शुभारंभ करें। राहुकाल (${t.rahuStart}–${t.rahuEnd}), यमघंट (${t.yamaStart}–${t.yamaEnd}) और गुलिक काल (${t.gulikStart}–${t.gulikEnd}) में संस्कार सर्वथा वर्जित है। पिता पहले शिशु के दाहिने कान में नाम का उच्चारण करें, फिर ब्राह्मण से जप और आशीर्वाद कराएं। 🌸`;
  if (q.includes("राहुकाल"))
    return `⛔ आज ${t.varaName} को राहुकाल ${t.rahuStart}–${t.rahuEnd} बजे तक है। इस समय विवाह, व्यापार, यात्रा, गृह-प्रवेश जैसे कोई भी नए शुभ कार्य आरंभ न करें। यमघंट काल (${t.yamaStart}–${t.yamaEnd}) और गुलिक काल (${t.gulikStart}–${t.gulikEnd}) भी अशुभ हैं। राहुकाल में भगवान शिव का ध्यान और "ॐ नमः शिवाय" का जप राहु के दुष्प्रभाव को शांत करता है। शुभ कार्य के लिए अभिजित मुहूर्त (${t.abStart}–${t.abEnd}) का उपयोग करें। 🙏`;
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
      { title:"आरती",         instruction:"शिव की आरती करें।",                           mantra:"ॐ जय शिव ओंकारा स्वामी जय शिव ओंकारा।\nब्रह्मा विष्णु सदाशिव अर्धांगी धारा॥\nएकानन चतुरानन पञ्चानन राजे।\nहंसासन गरुड़ासन वृषवाहन साजे॥" },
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
      { title:"आरती",             instruction:"माँ दुर्गा की आरती करें।",                  mantra:"जय अम्बे गौरी मैया जय श्यामा गौरी।\nतुमको निशदिन ध्यावत हरि ब्रह्मा शिवजी॥\nमाँग सुहागिन भवानी जय जय जग-जननी।\nभक्तन को सुख देती दुखियन को हरणी॥" },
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
// Primary: OpenAI TTS (onyx — deep baritone, authoritative male)
// Fallback: Web Speech API with lowered pitch if the API is unavailable

let _currentAudio: HTMLAudioElement | null = null;

function ttsCancelCurrent() {
  if (_currentAudio) {
    _currentAudio.pause();
    _currentAudio.src = "";
    _currentAudio = null;
  }
  window.speechSynthesis?.cancel();
}

function ttsFallback(text: string, onEnd?: () => void) {
  const synth = window.speechSynthesis;
  synth.cancel();
  const utt = new SpeechSynthesisUtterance(text);
  utt.lang   = "hi-IN";
  utt.rate   = 0.78;
  utt.pitch  = 0.45;   // aggressively low pitch → male-sounding regardless of voice
  utt.volume = 1.0;
  const applyVoice = () => {
    const voices = synth.getVoices();
    // prefer an explicitly male Hindi voice
    const hiMale = voices.find(v =>
      v.lang.startsWith("hi") && /male|man|deepak|hemant|rajan|kalpana/i.test(v.name)
    );
    // fall back to any Hindi, then en-IN, then en-US — pitch will still force bass
    const hi = hiMale
      ?? voices.find(v => v.lang.startsWith("hi"))
      ?? voices.find(v => v.lang.startsWith("en-IN"))
      ?? voices.find(v => v.lang.startsWith("en-US") && /male|man/i.test(v.name))
      ?? voices.find(v => v.lang.startsWith("en"));
    if (hi) utt.voice = hi;
  };
  applyVoice();
  if (!synth.getVoices().length) synth.addEventListener("voiceschanged", applyVoice, { once: true });
  utt.onend   = onEnd ?? null;
  utt.onerror = (e: SpeechSynthesisErrorEvent) => { if (e.error !== "interrupted" && onEnd) onEnd(); };
  synth.speak(utt);
}

// Puja steps use the public /tts-puja endpoint (no auth needed, 400-char cap).
// AI-chat responses use /tts which requires a bearer token.
async function acharyaSpeak(text: string, token: string, onEnd?: () => void, pujaMode = false) {
  ttsCancelCurrent();
  const endpoint = pujaMode ? `${BASE}/api/openai/tts-puja` : `${BASE}/api/openai/tts`;
  const headers: Record<string, string> = { "Content-Type": "application/json" };
  if (!pujaMode && token) headers["Authorization"] = `Bearer ${token}`;
  try {
    const resp = await fetch(endpoint, {
      method: "POST",
      headers,
      body: JSON.stringify({ text }),
    });
    if (!resp.ok) throw new Error("tts_api_fail");
    const blob = await resp.blob();
    const url  = URL.createObjectURL(blob);
    const audio = new Audio(url);
    _currentAudio = audio;
    audio.onended = () => {
      URL.revokeObjectURL(url);
      _currentAudio = null;
      onEnd?.();
    };
    audio.onerror = () => {
      URL.revokeObjectURL(url);
      _currentAudio = null;
      ttsFallback(text, onEnd);
    };
    await audio.play();
  } catch {
    ttsFallback(text, onEnd);
  }
}

// ─── Main Component ────────────────────────────────────────────────────────────
export default function AiAcharyaVoice() {
  useMeta(
    "AI Astrology in Hindi — Claude Voice Puja Guide | 100% Free | Sankatharan",
    "Claude AI-powered voice puja guide — step-by-step audio पूजा विधि हिंदी में। डर नहीं, शिक्षाप्रद — ज्योतिष, मंत्र और उपाय 100% मुफ्त। 24/7 AI आचार्य।",
    "/ai-acharya-voice"
  );
  const [, navigate]  = useLocation();
  const { tx }        = useLang();
  const { token }     = useAuth();

  // ── shared mode ────────────────────────────────────────────────────────────
  const [mode, setMode]           = useState<AppMode>("home");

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

  // ── geolocation (for panchang context) ────────────────────────────────────
  const locRef = useRef<{ lat: number; lon: number }>({ lat: 28.6139, lon: 77.209 }); // Delhi default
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

  useEffect(() => {
    chatScrollRef.current?.scrollTo({ top: chatScrollRef.current.scrollHeight, behavior: "smooth" });
  }, [chatMsgs, chatStatus]);

  // ── puja TTS chain ─────────────────────────────────────────────────────────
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
    }, true);   // pujaMode → uses public /tts-puja, no auth needed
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
    if (isPlaying) {
      synth.pause();
      setIsPlaying(false);
    } else if (synth.paused) {
      synth.resume();
      setIsPlaying(true);
    } else if (puja) {
      speakStep(puja, stepIdx);
    }
  };

  const goToStep = (idx: number) => {
    if (!puja || idx < 0 || idx >= puja.steps.length) return;
    window.speechSynthesis.cancel();
    stepIdxRef.current = idx;
    setStepIdx(idx);
    setIsDone(false);
    if (autoAdvRef.current) speakStep(puja, idx);
    else setIsPlaying(false);
  };

  const toggleAutoAdv = () => {
    const next = !autoAdvRef.current;
    autoAdvRef.current = next;
    setAutoAdv(next);
  };

  const exitPuja = () => {
    ttsCancelCurrent();
    setIsPlaying(false);
    setMode("home");
    setPuja(null);
    setIsDone(false);
  };

  // ── AI chat logic ──────────────────────────────────────────────────────────
  const ensureConv = useCallback(async (): Promise<number> => {
    if (convIdRef.current) return convIdRef.current;
    const r = await fetch(`${BASE}/api/openai/conversations`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
      body: JSON.stringify({ title: "Voice Chat" }),
    });
    if (!r.ok) throw new Error("conv_fail");
    const data = await r.json() as { id: number };
    convIdRef.current = data.id;
    return data.id;
  }, [token]);

  const sendText = useCallback(async (text: string) => {
    setCS("processing");
    setChatMsgs(prev => [...prev, { role: "user", text }]);

    // Build live panchang context from NOAA calculation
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
            const d = JSON.parse(part.slice(6)) as {
              content?: string;
              done?: boolean;
              error?: string;
              checking?: boolean;
              correction?: string;
            };
            if (d.error) throw new Error(d.error);
            if (d.checking) { setCS("checking"); continue; }
            if (d.correction) { full += "\n\n" + d.correction; continue; }
            if (d.content)    { full += d.content; continue; }
            if (d.done) break outer;
          } catch { /* skip malformed chunk */ }
        }
      }
      const reply = full || "उत्तर नहीं मिला।";
      setChatMsgs(prev => [...prev, { role: "assistant", text: reply }]);
      setCS("speaking");
      acharyaSpeak(reply, token ?? "", () => setCS("idle"));
    } catch {
      const demo = getDemoResponse(text, computeLiveTimings(locRef.current.lat, locRef.current.lon));
      if (demo) {
        setChatMsgs(prev => [...prev, { role: "assistant", text: demo }]);
        setCS("speaking");
        acharyaSpeak(demo, token ?? "", () => setCS("idle"));
      } else {
        setChatMsgs(prev => [...prev, { role: "assistant", text: "सेवा उपलब्ध नहीं। पुनः प्रयास करें।" }]);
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
    if      (s === "listening") { recRef.current?.stop(); setInterim(""); }
    else if (s === "speaking" || s === "checking") { window.speechSynthesis.cancel(); setCS("idle"); }
    else if (s === "idle" || s === "error") startListening();
  };

  // ─── Views ──────────────────────────────────────────────────────────────────

  // Login wall for AI chat
  if (mode === "ai-chat" && !token) return (
    <div style={{ minHeight:"100dvh", display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center", background:"linear-gradient(180deg,#1e0a3c,#4c0519)", padding:28 }}>
      <div style={{ fontSize:72, marginBottom:16, animation:"omFloat 4s ease-in-out infinite" }}>🕉️</div>
      <h2 className="hindi-title" style={{ color:"#fbbf24", fontSize:22, textAlign:"center", marginBottom:8 }}>AI आचार्य</h2>
      <p className="hindi-body" style={{ color:"#fca5a5", textAlign:"center", marginBottom:24, fontSize:14, lineHeight:1.8 }}>
        {tx("वॉइस परामर्श के लिए पहले लॉगिन करें", "Please log in for voice consultation")}
      </p>
      <button onClick={() => navigate("/login")} style={{ background:"#fbbf24", color:"#7f1d1d", border:"none", borderRadius:14, padding:"13px 40px", fontWeight:700, fontSize:15, cursor:"pointer", fontFamily:"'Noto Serif Devanagari',serif" }}>
        {tx("लॉगिन करें", "Log In")}
      </button>
      <button onClick={() => setMode("home")} style={{ background:"transparent", color:"#9ca3af", border:"none", marginTop:16, cursor:"pointer", fontSize:13 }}>
        {tx("← वापस जाएं", "← Go Back")}
      </button>
    </div>
  );

  // ── 1. Home screen ─────────────────────────────────────────────────────────
  if (mode === "home") return (
    <div style={{ maxWidth:480, margin:"0 auto", minHeight:"100dvh", background:"linear-gradient(180deg,#1e0a3c 0%,#2d1b47 100%)", display:"flex", flexDirection:"column" }}>
      <div style={{ padding:"18px 16px 12px", background:"rgba(0,0,0,0.2)", borderBottom:"1px solid rgba(255,255,255,0.06)", flexShrink:0 }}>
        <button onClick={() => navigate("/")} aria-label="होम पर वापस जाएं" style={{ background:"rgba(255,255,255,0.1)", border:"none", borderRadius:10, width:34, height:34, display:"flex", alignItems:"center", justifyContent:"center", cursor:"pointer", color:"#fff", marginBottom:10 }}>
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
              <div style={{ width:44, height:44, borderRadius:"50%", background:p.gradient, display:"flex", alignItems:"center", justifyContent:"center", fontSize:20, boxShadow:"0 4px 12px rgba(0,0,0,0.35)" }}>
                {p.emoji}
              </div>
              <span className="hindi-title" style={{ color:"#e9d5ff", fontSize:10, fontWeight:700, lineHeight:1.3, textAlign:"center", display:"block" }}>{p.name}</span>
              <span style={{ color:"#6b7280", fontSize:9 }}>{p.duration}</span>
            </button>
          ))}

          <button onClick={() => setMode("ai-chat")}
            style={{ background:"rgba(124,58,237,0.12)", border:"1px solid rgba(124,58,237,0.3)", borderRadius:14, padding:"12px 6px", cursor:"pointer", display:"flex", flexDirection:"column", alignItems:"center", gap:7 }}>
            <div style={{ width:44, height:44, borderRadius:"50%", background:"linear-gradient(135deg,#5b21b6,#7c3aed)", display:"flex", alignItems:"center", justifyContent:"center", fontSize:20, boxShadow:"0 4px 12px rgba(0,0,0,0.35)" }}>
              🤖
            </div>
            <span className="hindi-title" style={{ color:"#c4b5fd", fontSize:10, fontWeight:700, lineHeight:1.3, textAlign:"center" }}>{tx("AI परामर्श", "AI Consultation")}</span>
            <span style={{ color:"#6b7280", fontSize:9 }}>{tx("वॉइस चैट", "Voice Chat")}</span>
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
            <h2 className="hindi-title" style={{ flex:1, color:"#fbbf24", fontSize:16, fontWeight:700, margin:0, overflow:"hidden", textOverflow:"ellipsis", whiteSpace:"nowrap" }}>
              {puja.emoji} {puja.name}
            </h2>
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
              <button onClick={exitPuja} style={{ background:puja.gradient, border:"none", borderRadius:14, padding:"12px 28px", color:"#fff", fontWeight:700, fontSize:14, cursor:"pointer", marginTop:8 }}>
                {tx("मुख्य मेनू", "Main Menu")}
              </button>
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
              <span style={{ color:isPlaying?"#34d399":"#6b7280", fontSize:11 }}>
                {isPlaying ? tx("🔊 बोल रहा है", "🔊 Speaking") : tx("⏸ रुका है", "⏸ Paused")}
              </span>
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

  // ── 3. AI Voice Chat ────────────────────────────────────────────────────────
  const btnGrad   = chatStatus === "listening" ? "linear-gradient(135deg,#b91c1c,#ef4444)"
                  : chatStatus === "speaking"  ? "linear-gradient(135deg,#b45309,#f59e0b)"
                  : "linear-gradient(135deg,#5b21b6,#7c3aed)";
  const btnShadow = chatStatus === "listening"
    ? "0 0 0 14px rgba(220,38,38,0.18),0 0 0 28px rgba(220,38,38,0.07),0 6px 28px rgba(220,38,38,0.5)"
    : chatStatus === "speaking"
    ? "0 0 0 12px rgba(180,83,9,0.2),0 6px 28px rgba(180,83,9,0.4)"
    : "0 0 0 10px rgba(124,58,237,0.18),0 6px 28px rgba(124,58,237,0.45)";
  const statusText = chatStatus === "listening"  ? tx("🎙️ सुन रहा हूँ…", "🎙️ Listening…")
                   : chatStatus === "processing" ? tx("🤔 विचार कर रहा हूँ…", "🤔 Thinking…")
                   : chatStatus === "checking"   ? tx("🔍 तथ्य-जाँच हो रही है…", "🔍 Fact-checking…")
                   : chatStatus === "speaking"   ? tx("🔊 बोल रहा हूँ…", "🔊 Speaking…")
                   : chatStatus === "error"      ? tx("❌ Chrome में खोलें", "❌ Open in Chrome")
                   : tx("माइक दबाएँ और बोलें", "Press mic and speak");

  return (
    <div style={{ maxWidth:480, margin:"0 auto", height:"100dvh", background:"linear-gradient(180deg,#1e0a3c 0%,#4c0519 55%,#1c1917 100%)", display:"flex", flexDirection:"column" }}>
      <div style={{ padding:"14px 14px 10px", display:"flex", alignItems:"center", gap:12, flexShrink:0, background:"rgba(0,0,0,0.2)", borderBottom:"1px solid rgba(255,255,255,0.06)" }}>
        <button onClick={() => { window.speechSynthesis.cancel(); setMode("home"); }}
          style={{ background:"rgba(255,255,255,0.1)", border:"none", borderRadius:10, width:36, height:36, display:"flex", alignItems:"center", justifyContent:"center", cursor:"pointer", color:"#fff" }}>
          <ArrowLeft size={18} />
        </button>
        <div style={{ flex:1 }}>
          <h1 className="hindi-title" style={{ color:"#fbbf24", fontSize:17, fontWeight:700, margin:0 }}>AI आचार्य</h1>
          <p style={{ color:"#c084fc", fontSize:11, margin:0 }}>{tx("वॉइस ज्योतिष परामर्श • कुंडली-सचेत", "Voice Astrology Consultation • Kundli-aware")}</p>
        </div>
        {chatMsgs.length > 0 && (
          <button onClick={() => { window.speechSynthesis.cancel(); setChatMsgs([]); convIdRef.current = null; setCS("idle"); }}
            style={{ background:"rgba(255,255,255,0.08)", border:"none", borderRadius:8, width:32, height:32, display:"flex", alignItems:"center", justifyContent:"center", cursor:"pointer", color:"#9ca3af" }}>
            <Trash2 size={14} />
          </button>
        )}
      </div>

      <div ref={chatScrollRef} style={{ flex:1, overflowY:"auto", padding:"12px 14px", display:"flex", flexDirection:"column", gap:12 }}>
        {chatMsgs.length === 0 && (
          <div style={{ display:"flex", flexDirection:"column", alignItems:"center", gap:14, paddingTop:16 }}>

            {/* ── Today's muhurat strip ───────────────────────────────────── */}
            <div style={{ width:"100%", background:"rgba(0,0,0,0.35)", border:"1px solid rgba(251,191,36,0.22)", borderRadius:16, padding:"10px 14px" }}>
              <p style={{ color:"#fbbf24", fontSize:10, fontWeight:700, margin:"0 0 9px", fontFamily:"'Noto Serif Devanagari',serif", letterSpacing:0.4 }}>
                🗓 आज का मुहूर्त — {liveTimings.varaName}
              </p>
              <div style={{ display:"flex", gap:12, overflowX:"auto", paddingBottom:2, scrollbarWidth:"none" }}>
                {([
                  { icon:"🌅", label:"ब्रह्म मुहूर्त", time:`${liveTimings.braStart}–${liveTimings.braEnd}`, color:"#a78bfa" },
                  { icon:"✦",  label:"अभिजित",          time:`${liveTimings.abStart}–${liveTimings.abEnd}${liveTimings.abWed?" ✗":""}`, color: liveTimings.abWed ? "#fb923c" : "#34d399" },
                  { icon:"⛔", label:"राहुकाल",          time:`${liveTimings.rahuStart}–${liveTimings.rahuEnd}`, color:"#f87171" },
                  { icon:"⚠️", label:"यमघंट",            time:`${liveTimings.yamaStart}–${liveTimings.yamaEnd}`, color:"#fb923c" },
                  { icon:"🌇", label:"गोधूलि",           time:`${liveTimings.godStart}–${liveTimings.godEnd}`, color:"#fbbf24" },
                ] as const).map(item => (
                  <div key={item.label} style={{ flexShrink:0, textAlign:"center", minWidth:68 }}>
                    <div style={{ fontSize:15 }}>{item.icon}</div>
                    <div style={{ color:item.color, fontSize:9, fontFamily:"'Noto Sans Devanagari',sans-serif", marginTop:2, whiteSpace:"nowrap" }}>{item.label}</div>
                    <div style={{ color:"#f3f4f6", fontSize:10, fontWeight:700, fontFamily:"'Noto Sans Devanagari',sans-serif", marginTop:1, whiteSpace:"nowrap" }}>{item.time}</div>
                  </div>
                ))}
              </div>
            </div>

            <div style={{ fontSize:58, animation:"omFloat 4s ease-in-out infinite" }}>🕉️</div>
            <p className="hindi-body" style={{ color:"#e9d5ff", fontSize:14, textAlign:"center", lineHeight:1.85, margin:0 }}>
              {tx("नमस्ते! मुहूर्त, ज्योतिष, मंत्र — कुछ भी पूछें।", "Namaste! Ask about muhurat, astrology, mantras.")}
            </p>

            {/* ── 7 muhurat chips ─────────────────────────────────────────── */}
            <div style={{ width:"100%", display:"flex", flexWrap:"wrap", gap:8, justifyContent:"center" }}>
              {([
                { icon:"💍", label:"विवाह मुहूर्त",   q:"आज विवाह मुहूर्त कब है?" },
                { icon:"🏡", label:"गृह प्रवेश",       q:"आज गृह प्रवेश का मुहूर्त बताइए" },
                { icon:"💼", label:"व्यापार शुरुआत",   q:"व्यापार शुरुआत का मुहूर्त" },
                { icon:"🚗", label:"यात्रा",            q:"आज यात्रा के लिए शुभ मुहूर्त" },
                { icon:"🚙", label:"वाहन खरीद",        q:"वाहन खरीद का शुभ समय" },
                { icon:"👶", label:"नामकरण",            q:"नामकरण संस्कार का मुहूर्त" },
                { icon:"⛔", label:"आज राहुकाल",       q:"आज राहुकाल कब है?" },
              ] as const).map(({ icon, label, q }) => (
                <button key={label} onClick={() => sendText(q)}
                  style={{ background:"rgba(124,58,237,0.13)", border:"1px solid rgba(124,58,237,0.32)", borderRadius:20, padding:"7px 13px", color:"#c4b5fd", fontSize:12, cursor:"pointer", fontFamily:"'Noto Sans Devanagari',sans-serif", display:"flex", alignItems:"center", gap:5, whiteSpace:"nowrap" }}>
                  {icon} {label}
                </button>
              ))}
            </div>
          </div>
        )}
        {chatMsgs.map((msg, i) => (
          <div key={i} style={{ display:"flex", justifyContent:msg.role==="user"?"flex-end":"flex-start", alignItems:"flex-end", gap:8 }}>
            {msg.role === "assistant" && (
              <div style={{ width:28, height:28, borderRadius:"50%", background:"linear-gradient(135deg,#7c3aed,#b91c1c)", display:"flex", alignItems:"center", justifyContent:"center", fontSize:13, flexShrink:0 }}>🕉</div>
            )}
            <div style={{ maxWidth:"78%", background:msg.role==="user"?"linear-gradient(135deg,#991b1b,#dc2626)":"rgba(255,255,255,0.07)", border:msg.role==="assistant"?"1px solid rgba(124,58,237,0.28)":"none", borderRadius:msg.role==="user"?"18px 18px 4px 18px":"18px 18px 18px 4px", padding:"10px 14px" }}>
              <p className="hindi-body" style={{ color:"#f3f4f6", fontSize:13, margin:0, lineHeight:1.7 }}>{msg.text}</p>
            </div>
          </div>
        ))}
        {(chatStatus === "processing" || chatStatus === "checking") && (
          <div style={{ display:"flex", alignItems:"flex-end", gap:8 }}>
            <div style={{ width:28, height:28, borderRadius:"50%", background:"linear-gradient(135deg,#7c3aed,#b91c1c)", display:"flex", alignItems:"center", justifyContent:"center", fontSize:13 }}>🕉</div>
            <div style={{ background:"rgba(255,255,255,0.07)", border:"1px solid rgba(124,58,237,0.28)", borderRadius:"18px 18px 18px 4px", padding:"12px 16px", display:"flex", gap:5, alignItems:"center" }}>
              {chatStatus === "checking"
                ? <span style={{ color:"#a78bfa", fontSize:12 }}>{tx("🔍 तथ्य-जाँच…", "🔍 Fact-checking…")}</span>
                : [0,1,2].map(i => <div key={i} style={{ width:6, height:6, borderRadius:"50%", background:"#c4b5fd", animation:`typingBounce 1.2s ease-in-out ${i*0.2}s infinite` }} />)
              }
            </div>
          </div>
        )}
        {interim && <div style={{ textAlign:"right" }}><span style={{ color:"#a5f3fc", fontSize:12, fontStyle:"italic" }}>"{interim}"</span></div>}
      </div>

      <div style={{ padding:"8px 18px 26px", display:"flex", flexDirection:"column", alignItems:"center", gap:10, flexShrink:0, background:"rgba(0,0,0,0.35)", backdropFilter:"blur(14px)", borderTop:"1px solid rgba(255,255,255,0.06)" }}>
        <p className="hindi-body" style={{ margin:0, fontSize:13, textAlign:"center", color:chatStatus==="listening"?"#34d399":chatStatus==="speaking"?"#fbbf24":chatStatus==="processing"||chatStatus==="checking"?"#a78bfa":chatStatus==="error"?"#f87171":"#6b7280" }}>
          {statusText}
        </p>
        <button onClick={handleMic}
          aria-label={chatStatus === "listening" ? "माइक बंद करें" : chatStatus === "speaking" ? "बोलना रोकें" : "माइक से बोलें"}
          style={{ width:70, height:70, borderRadius:"50%", border:"none", cursor:"pointer", background:btnGrad, boxShadow:btnShadow, display:"flex", alignItems:"center", justifyContent:"center", transition:"all 0.25s ease", animation:chatStatus==="listening"?"voiceRipple 1.8s ease-out infinite":"none" }}>
          {chatStatus==="listening" ? <MicOff size={28} color="#fff" /> : chatStatus==="speaking" ? <Volume2 size={28} color="#fff" /> : <Mic size={28} color="#fff" />}
        </button>
      </div>
    </div>
  );
}
