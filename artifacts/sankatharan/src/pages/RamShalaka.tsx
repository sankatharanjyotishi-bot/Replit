import { useLang } from "@/hooks/useLang";
import { useState, useEffect, useRef } from "react";
import { useLocation } from "wouter";
import { ArrowLeft, RefreshCw, Share2 } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

/* ─── 25 Dohas from Ramcharitmanas ─────────────────────────────────────────── */
const PRASHNA_ANSWERS = [
  {
    doha: "मंगल भवन अमंगल हारी। द्रवहु सु दसरथ अजिर बिहारी॥",
    src: "बालकाण्ड",
    meaning: "वह परमात्मा जो मंगलों का घर है और अमंगलों का नाश करता है — दशरथ के आँगन में विहरने वाले श्रीराम सब कष्ट दूर करेंगे।",
    answer: "✅ शुभ संकेत है। आपके कार्य में मंगल होगा, बाधाएँ दूर होंगी। विश्वास के साथ आगे बढ़ें।",
    mood: "positive",
  },
  {
    doha: "होइहि सोइ जो राम रुचि राखा। को करि तर्क बढ़ावइ साखा॥",
    src: "अरण्यकाण्ड",
    meaning: "जो श्रीराम को प्रिय लगेगा वही होगा — व्यर्थ तर्क करके शाखाएँ मत बढ़ाइए।",
    answer: "🙏 ईश्वर की इच्छा पर भरोसा रखें। जो होना है वह होगा — मन को शांत करें और प्रभु को सौंप दें।",
    mood: "surrender",
  },
  {
    doha: "करम प्रधान विश्व करि राखा। जो जस करइ सो तस फल चाखा॥",
    src: "अयोध्याकाण्ड",
    meaning: "विधाता ने कर्म को प्रधान बनाया है — जो जैसा करता है वैसा ही फल पाता है।",
    answer: "💪 अभी कार्य करने का समय है। जितना परिश्रम, उतना फल। मेहनत जारी रखें — सफलता अवश्य मिलेगी।",
    mood: "action",
  },
  {
    doha: "सकल पदारथ एहि जग माहीं। करम हीन नर पावत नाहीं॥",
    src: "उत्तरकाण्ड",
    meaning: "इस संसार में सभी पदार्थ उपलब्ध हैं, परंतु कर्महीन व्यक्ति उन्हें नहीं पाता।",
    answer: "⚡ आलस्य त्यागें। सफलता प्रतीक्षा कर रही है — केवल सक्रिय होने की आवश्यकता है।",
    mood: "action",
  },
  {
    doha: "जेहिं पर कृपा करहिं जनु जानी। कबि उर अजिर नचावहिं बानी॥",
    src: "बालकाण्ड",
    meaning: "जिस पर प्रभु की कृपा होती है, उसके हृदय में वाणी स्वयं नृत्य करती है।",
    answer: "🌟 ईश्वर की कृपा आप पर है। आपकी बुद्धि और वाणी आपका मार्गदर्शन करेगी — आत्मविश्वास रखें।",
    mood: "positive",
  },
  {
    doha: "राम नाम मणि दीप धरु जीह देहरीं द्वार। तुलसी भीतर बाहेरहुँ जौं चाहसि उजिआर॥",
    src: "दोहावली",
    meaning: "तुलसीदास कहते हैं — यदि भीतर-बाहर उजाला चाहते हो तो जीभ-रूपी देहरी पर राम-नाम रूपी मणि-दीपक रखो।",
    answer: "🙏 राम-नाम जपें। इस समय मन्त्र-जाप, पूजा या ध्यान सर्वोत्तम है। आपका मार्ग प्रकाशमान होगा।",
    mood: "spiritual",
  },
  {
    doha: "भय बिनु होइ न प्रीति। नहिं रिपु जीत कोउ बिनु जीति॥",
    src: "अरण्यकाण्ड",
    meaning: "भय के बिना प्रेम नहीं होता, और शत्रु को जीते बिना उस पर विजय नहीं होती।",
    answer: "⚠️ सतर्क रहें। परिस्थिति में कुछ चुनौतियाँ हैं — धैर्य से काम लें, विवेक से निर्णय करें।",
    mood: "caution",
  },
  {
    doha: "सुनहु भरत भावी प्रबल, बिलखि कहेउ मुनिनाथ। हानि-लाभ जीवन-मरन, यश-अपयश बिधि हाथ॥",
    src: "अयोध्याकाण्ड",
    meaning: "भविष्य बलवान होता है — हानि-लाभ, जीवन-मृत्यु और यश-अपयश सब विधाता के हाथ में है।",
    answer: "🌿 परिणाम की चिंता छोड़ें। जो विधाता की इच्छा होगी वही होगा — शांत चित्त से अपना कर्तव्य निभाएँ।",
    mood: "surrender",
  },
  {
    doha: "तुलसी इस संसार में, भाँति-भाँति के लोग। सबसे हँस-मिल बोलिए, नदी नाव संयोग॥",
    src: "दोहावली",
    meaning: "इस संसार में तरह-तरह के लोग हैं — नाव और नदी के संयोग की तरह सबसे हँसकर मिलें।",
    answer: "🤝 सामाजिक व्यवहार से सफलता मिलेगी। किसी मित्र, सहयोगी या बड़े की सहायता लाभकारी रहेगी।",
    mood: "social",
  },
  {
    doha: "बिनु सत्संग विवेक न होई। राम कृपा बिनु सुलभ न सोई॥",
    src: "मानस",
    meaning: "सत्संग के बिना विवेक नहीं होता और राम की कृपा के बिना सत्संग सुलभ नहीं।",
    answer: "📿 किसी विद्वान, गुरु या अनुभवी व्यक्ति से मार्गदर्शन लें। अकेले निर्णय न करें — सलाह लाभकारी होगी।",
    mood: "guidance",
  },
  {
    doha: "जेहि पर बिपति सो पावहि आई। चहत हों एहि ते छल न लाई॥",
    src: "किष्किंधाकाण्ड",
    meaning: "विपत्ति उसी पर आती है जिसे वह मिलनी चाहिए — प्रकृति बिना कारण किसी को नहीं सताती।",
    answer: "🌱 कठिन समय अस्थायी है। यह परीक्षा की घड़ी है — धैर्य रखें, यह विपत्ति शीघ्र टलेगी।",
    mood: "patience",
  },
  {
    doha: "जग में सुंदर हैं दो नाम, चाहे हरि रख लो, चाहे राम।",
    src: "दोहावली",
    meaning: "इस संसार में दो नाम सबसे सुंदर हैं — हरि और राम। इनका स्मरण सब कष्ट हरता है।",
    answer: "🕉️ मन को प्रभु के नाम में लगाएँ। इस समय आध्यात्मिक साधना सर्वाधिक फलदायी है।",
    mood: "spiritual",
  },
  {
    doha: "कामिहि नारि पिआरी जिमि लोभिहि प्रिय जिमि दाम। तिमि रघुनाथ निरंतर प्रिय लागहु मोहि राम॥",
    src: "बालकाण्ड",
    meaning: "जैसे कामुक को स्त्री और लोभी को धन प्रिय होता है, वैसे ही राम निरंतर मुझे प्रिय हों।",
    answer: "❤️ आपकी इच्छा पूरी होगी। मन में जो चाहत है, वह श्रीराम की कृपा से अवश्य फलीभूत होगी।",
    mood: "positive",
  },
  {
    doha: "धीरज धर्म मित्र अरु नारी। आपद काल परखिए चारी॥",
    src: "अरण्यकाण्ड",
    meaning: "धैर्य, धर्म, मित्र और पत्नी — इन चारों की परख विपत्तिकाल में होती है।",
    answer: "💎 सच्चे मित्र और परिवार पर भरोसा करें। इस समय रिश्तों की कसौटी हो सकती है — विवेक से काम लें।",
    mood: "caution",
  },
  {
    doha: "रघुकुल रीति सदा चली आई। प्राण जाय पर वचन न जाई॥",
    src: "अयोध्याकाण्ड",
    meaning: "रघुकुल की यह परंपरा सदा से चली आ रही है — प्राण जाए पर दिया वचन न जाए।",
    answer: "🤝 अपना वचन निभाएँ। किया हुआ वादा पूरा करें — सत्यनिष्ठा से आपकी प्रतिष्ठा बढ़ेगी।",
    mood: "integrity",
  },
  {
    doha: "हरि अनंत हरि कथा अनंता। कहहिं सुनहिं बहुबिधि सब संता॥",
    src: "बालकाण्ड",
    meaning: "हरि अनंत हैं, हरि की कथा भी अनंत है — संत लोग उसे अनेक प्रकार से कहते-सुनते हैं।",
    answer: "🌊 यह कार्य बड़ा और दीर्घकालिक है। धैर्य रखें — एक-एक कदम बढ़ाते रहें, सफलता अंत में मिलेगी।",
    mood: "patience",
  },
  {
    doha: "सुनु सिय सत्य असीस हमारी। पूजिहि मन कामना तुम्हारी॥",
    src: "बालकाण्ड",
    meaning: "सुनो सीता, हमारा यह सत्य आशीर्वाद है — तुम्हारे मन की कामना पूरी होगी।",
    answer: "🌟 आपकी मनोकामना पूर्ण होगी। श्रीराम का यह आशीर्वाद आपके लिए है — शुभ होगा।",
    mood: "positive",
  },
  {
    doha: "नहिं कलि करम न भगति बिबेकू। राम नाम अवलंबन एकू॥",
    src: "उत्तरकाण्ड",
    meaning: "कलियुग में न कर्म है, न भक्ति, न विवेक — केवल राम-नाम ही एकमात्र आश्रय है।",
    answer: "🙏 किसी भी उलझन में राम-नाम सहारा है। मन में राम को बसाएँ — सब ठीक होगा।",
    mood: "spiritual",
  },
  {
    doha: "बरषहिं जलद भूमि नियराए। जथा नवहिं बुध बिद्या पाए॥",
    src: "किष्किंधाकाण्ड",
    meaning: "जैसे बादल पृथ्वी के पास आने पर बरसते हैं, वैसे ज्ञानी विद्या मिलने पर नम्र होते हैं।",
    answer: "🎓 विनम्रता और ज्ञान से काम लें। घमंड त्यागें — नम्र व्यक्ति को ही सच्ची सफलता मिलती है।",
    mood: "guidance",
  },
  {
    doha: "तुलसी जे कीरति चाहिं, पर की कीरति खोइ। तिनके मुख मसि लागहै, मिटिहि न मरिहैं धोइ॥",
    src: "दोहावली",
    meaning: "जो दूसरों की निंदा करके स्वयं की प्रतिष्ठा चाहते हैं, उनके मुख पर कालिमा लगती है।",
    answer: "⚠️ दूसरों की निंदा या उनके खिलाफ षड्यंत्र से बचें। ईमानदारी से अपना काम करें।",
    mood: "caution",
  },
  {
    doha: "सिया राम मय सब जग जानी। करउँ प्रनाम जोरि जुग पानी॥",
    src: "बालकाण्ड",
    meaning: "सम्पूर्ण जगत को सीताराममय जानकर मैं दोनों हाथ जोड़कर प्रणाम करता हूँ।",
    answer: "🌍 सबमें ईश्वर देखें। आसपास के लोगों में आपका सहयोगी है — उनसे प्रेमपूर्वक मिलें।",
    mood: "social",
  },
  {
    doha: "गो सेवा, गुरु सेवा, श्रीहरि भजन। तीनों मिलकर देंगे तुझे अमिय धन।",
    src: "मानस",
    meaning: "गाय की सेवा, गुरु की सेवा और ईश्वर का भजन — ये तीनों मिलकर अमृत-धन देते हैं।",
    answer: "🐄 सेवा और भक्ति का मार्ग अपनाएँ। किसी बड़े-बुजुर्ग या गुरु की सेवा करें — शुभ फल मिलेगा।",
    mood: "spiritual",
  },
  {
    doha: "जड़ चेतन गुण दोषमय, बिस्व कीन्ह करतार। संत हंस गुण गहहिं पय, परिहरि बारि बिकार॥",
    src: "बालकाण्ड",
    meaning: "ईश्वर ने जड़-चेतन, गुण-दोषयुक्त सृष्टि बनाई — संत-रूपी हंस उसमें से गुण ग्रहण कर दोष छोड़ देता है।",
    answer: "🦢 अच्छाई देखें। परिस्थिति में सकारात्मक पहलुओं पर ध्यान दें — नकारात्मकता छोड़ें।",
    mood: "positive",
  },
  {
    doha: "प्रभु भल कीन्ह मोहि सिख दीन्हीं। मरजादा पुनि तुम्हरी कीन्हीं॥",
    src: "सुंदरकाण्ड",
    meaning: "प्रभु ने अच्छा किया जो मुझे शिक्षा दी — मर्यादा भी आपकी ही है।",
    answer: "📚 अनुभव से सीखें। यदि कोई कठिनाई हो रही है तो उसमें भी एक शिक्षा छिपी है — ग्रहण करें।",
    mood: "guidance",
  },
  {
    doha: "एहि बिधि सकल जीव जग रोगी। सोक हरष भय प्रीति बियोगी॥",
    src: "उत्तरकाण्ड",
    meaning: "इस प्रकार इस जगत के सभी जीव रोगग्रस्त हैं — शोक, हर्ष, भय, प्रेम और वियोग से पीड़ित।",
    answer: "🌿 मन को स्थिर रखें। सुख-दुख, लाभ-हानि में समभाव रखें — यही सबसे बड़ी विजय है।",
    mood: "patience",
  },
];

/* ─── Devanagari syllables for the 15×15 grid ──────────────────────────────── */
const SYLLABLES = [
  "र","ा","म","क","थ","ा","म","ं","ग","ल","भ","व","न","अ","म",
  "न","ा","म","ज","प","त","ा","र","ा","म","न","ा","म","ज","प",
  "ज","ा","न","क","ी","र","ा","म","ण","ौ","व","न","द","े","ह",
  "स","ी","त","ा","र","ा","म","ज","य","र","ा","म","ह","र","े",
  "भ","ज","म","न","र","ा","म","क","ो","भ","ज","म","न","र","ा",
  "म","न","ग","ल","र","ा","म","र","ा","म","र","ा","म","र","ा",
  "ज","य","श","्","र","ी","र","ा","म","ज","य","ह","न","ु","म",
  "ह","र","े","र","ा","म","ह","र","े","क","ृ","ष","्","ण","म",
  "र","ा","म","न","ा","म","त","ा","र","क","म","ं","त","्","र",
  "ब","ो","ल","ो","स","ी","त","ा","र","ा","म","क","ी","ज","य",
  "त","ु","ल","स","ी","द","ा","स","क","ृ","त","म","ा","न","स",
  "प","व","न","स","ु","त","ह","न","ु","म","ा","न","भ","ज","न",
  "श","्","र","ी","र","ा","म","च","ं","द","्","र","क","ृ","प",
  "क","र","ह","ु","क","ृ","प","ा","म","ो","ह","ि","ह","र","ि",
  "र","ा","म","द","ू","त","अ","त","ु","ल","ि","त","ब","ल","म",
];

type Stage = "intro" | "grid" | "result";

export default function RamShalaka() {
  const [, navigate] = useLocation();
  const { tx } = useLang();
  const [stage, setStage] = useState<Stage>("intro");
  const [selected, setSelected] = useState<number | null>(null);
  const [answer, setAnswer] = useState<typeof PRASHNA_ANSWERS[0] | null>(null);
  const [glowing, setGlowing] = useState<number | null>(null);
  const [countdown, setCountdown] = useState(3);
  const [focusDone, setFocusDone] = useState(false);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    if (stage !== "intro") return;
    setFocusDone(false);
    setCountdown(3);
  }, [stage]);

  function startFocus() {
    setFocusDone(false);
    setCountdown(3);
    let c = 3;
    intervalRef.current = setInterval(() => {
      c--;
      setCountdown(c);
      if (c <= 0) {
        clearInterval(intervalRef.current!);
        setFocusDone(true);
        setStage("grid");
      }
    }, 1000);
  }

  function handleCellClick(idx: number) {
    if (selected !== null) return;
    setSelected(idx);
    setGlowing(idx);
    const answerIdx = Math.floor(idx / 9) % PRASHNA_ANSWERS.length;
    setTimeout(() => {
      setAnswer(PRASHNA_ANSWERS[answerIdx]);
      setStage("result");
      setGlowing(null);
    }, 900);
  }

  function reset() {
    setStage("intro");
    setSelected(null);
    setAnswer(null);
    setGlowing(null);
    setCountdown(3);
    setFocusDone(false);
  }

  const moodColor: Record<string, string> = {
    positive: "#16A34A",
    action: "#EA580C",
    spiritual: "#C2410C",
    surrender: "#F97316",
    caution: "#D97706",
    patience: "#0369A1",
    social: "#7C3AED",
    guidance: "#059669",
    integrity: "#B45309",
  };

  const moodBg: Record<string, string> = {
    positive: "#f0fdf4",
    action: "#fff7ed",
    spiritual: "#fff7ed",
    surrender: "#fffbeb",
    caution: "#fffbeb",
    patience: "#eff6ff",
    social: "#faf5ff",
    guidance: "#ecfdf5",
    integrity: "#fef3c7",
  };

  return (
    <div className="min-h-screen pb-12" style={{ background: "#fff7ed" }}>
      {/* Header */}
      <header className="sticky top-0 z-40 bg-white border-b border-orange-100" style={{ boxShadow: "0 2px 12px rgba(180,60,0,0.08)" }}>
        <div className="max-w-lg mx-auto flex items-center justify-between px-4 py-3">
          <div className="flex items-center gap-3">
            <button onClick={() => navigate("/")} className="w-8 h-8 flex items-center justify-center rounded-full border-none bg-transparent cursor-pointer" style={{ color: "#C2410C" }}>
              <ArrowLeft className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-2">
              <div className="w-9 h-9 rounded-xl flex items-center justify-center" style={{ background: "linear-gradient(135deg,#EA580C,#F97316)" }}>
                <span className="text-white text-base" style={{ fontFamily: "'Noto Serif Devanagari', serif" }}>ॐ</span>
              </div>
              <div>
                <div className="font-bold text-sm" style={{ color: "#C2410C", fontFamily: "'Noto Serif Devanagari', serif" }}>{tx("राम शलाका प्रश्नावली", "Ram Shalaka Oracle")}</div>
                <div className="text-[9px] font-medium uppercase tracking-wide" style={{ color: "#EA580C", fontFamily: "'Calibri','Carlito'" }}>Ram Shalaka Prashnavali</div>
              </div>
            </div>
          </div>
          {stage === "result" && (
            <button onClick={reset} className="flex items-center gap-1 text-xs font-semibold border-none bg-transparent cursor-pointer" style={{ color: "#EA580C" }}>
              <RefreshCw className="w-4 h-4" /> {tx("पुनः", "Again")}
            </button>
          )}
        </div>
      </header>

      <div className="max-w-lg mx-auto px-4">
        <AnimatePresence mode="wait">

          {/* ── STAGE 1: INTRO ── */}
          {stage === "intro" && (
            <motion.div key="intro" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }} transition={{ duration: 0.4 }}>

              {/* Hero gradient banner */}
              <div className="relative overflow-hidden rounded-2xl mt-4 mb-5" style={{ background: "linear-gradient(135deg,#C2410C 0%,#EA580C 45%,#F97316 80%,#FB923C 100%)", padding: "28px 24px 24px" }}>
                <div className="absolute right-4 top-4 text-[72px] pointer-events-none select-none" style={{ color: "rgba(255,255,255,0.10)", fontFamily: "'Noto Serif Devanagari', serif" }}>ॐ</div>
                <div className="relative z-10 text-center">
                  <div className="text-[48px] mb-2" style={{ fontFamily: "'Noto Serif Devanagari', serif", color: "#fbbf24", lineHeight: 1.1 }}>श्री राम</div>
                  <div className="font-bold text-white text-xl mb-1" style={{ fontFamily: "'Noto Serif Devanagari', serif" }}>शलाका प्रश्नावली</div>
                  <div className="text-[11px] font-medium tracking-wider" style={{ color: "rgba(255,255,255,0.8)", fontFamily: "'Calibri','Carlito'" }}>RAMCHARITMANAS DIVINATION</div>
                </div>
              </div>

              {/* What is this */}
              <div className="bg-white rounded-2xl p-4 mb-4 border border-orange-100" style={{ boxShadow: "0 3px 20px rgba(180,60,0,0.09)" }}>
                <div className="flex items-center gap-2 mb-3">
                  <span className="text-xl">📖</span>
                  <div className="font-bold text-sm" style={{ color: "#C2410C", fontFamily: "'Noto Serif Devanagari', serif" }}>{tx("राम शलाका क्या है?", "What is Ram Shalaka?")}</div>
                </div>
                <p className="text-xs leading-relaxed mb-3" style={{ color: "#374151", fontFamily: "'Noto Sans Devanagari', sans-serif" }}>
                  गोस्वामी तुलसीदास जी द्वारा रचित <strong>रामचरितमानस</strong> पर आधारित यह प्राचीन प्रश्नावली पद्धति है।
                  जब मन में कोई प्रश्न हो, मन को श्रीराम में लगाकर इस शलाका में किसी एक वर्ण पर अँगुली रखें —
                  श्रीराम स्वयं उत्तर देते हैं।
                </p>
                <div className="rounded-xl p-3 border-l-4" style={{ background: "#fff7ed", borderLeftColor: "#F97316" }}>
                  <p className="text-[11px] leading-relaxed" style={{ color: "#92400E", fontFamily: "'Noto Serif Devanagari', serif" }}>
                    "मंगल भवन अमंगल हारी। द्रवहु सु दसरथ अजिर बिहारी॥"
                  </p>
                </div>
              </div>

              {/* How to use */}
              <div className="bg-white rounded-2xl p-4 mb-5 border border-orange-100" style={{ boxShadow: "0 3px 20px rgba(180,60,0,0.09)" }}>
                <div className="flex items-center gap-2 mb-3">
                  <span className="text-xl">🙏</span>
                  <div className="font-bold text-sm" style={{ color: "#C2410C", fontFamily: "'Noto Serif Devanagari', serif" }}>{tx("विधि (कैसे करें?)", "Method (How to use?)")}</div>
                </div>
                {[
                  { n: "१", text: "मन में अपना प्रश्न सुनिश्चित करें।" },
                  { n: "२", text: "आँखें बंद करें और 'श्री राम' का स्मरण करें।" },
                  { n: "३", text: "मन ही मन अपना प्रश्न तीन बार दोहराएँ।" },
                  { n: "४", text: "शलाका पर बिना सोचे किसी एक वर्ण पर अँगुली रखें।" },
                  { n: "५", text: "श्रीराम का उत्तर पढ़ें और मन में धारण करें।" },
                ].map(s => (
                  <div key={s.n} className="flex items-start gap-3 mb-2.5 last:mb-0">
                    <span className="flex-shrink-0 w-6 h-6 rounded-full flex items-center justify-center text-[11px] font-bold text-white" style={{ background: "linear-gradient(135deg,#EA580C,#F97316)", fontFamily: "'Noto Serif Devanagari', serif" }}>{s.n}</span>
                    <span className="text-xs leading-relaxed" style={{ color: "#374151", fontFamily: "'Noto Sans Devanagari', sans-serif" }}>{s.text}</span>
                  </div>
                ))}
              </div>

              <button
                onClick={startFocus}
                className="w-full py-4 rounded-2xl font-bold text-white text-base border-none cursor-pointer"
                style={{ background: "linear-gradient(135deg,#C2410C,#EA580C,#F97316)", fontFamily: "'Noto Serif Devanagari', serif", boxShadow: "0 6px 24px rgba(234,88,12,0.4)", letterSpacing: "0.02em" }}
              >
                {countdown < 3 && !focusDone ? `श्रीराम... ${countdown}` : tx("🙏 प्रश्नावली आरंभ करें", "🙏 Begin the Oracle")}
              </button>
              <p className="text-center text-[10px] mt-3 mb-6" style={{ color: "#9CA3AF", fontFamily: "'Calibri','Carlito'" }}>
                Powered by Ramcharitmanas · Goswami Tulsidas
              </p>
            </motion.div>
          )}

          {/* ── STAGE 2: GRID ── */}
          {stage === "grid" && (
            <motion.div key="grid" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.35 }}>
              <div className="text-center mt-5 mb-4">
                <div className="inline-block rounded-2xl px-5 py-3" style={{ background: "linear-gradient(135deg,#C2410C,#F97316)" }}>
                  <div className="font-bold text-white text-base" style={{ fontFamily: "'Noto Serif Devanagari', serif" }}>मन में प्रश्न लेकर</div>
                  <div className="font-bold text-yellow-200 text-lg" style={{ fontFamily: "'Noto Serif Devanagari', serif" }}>किसी एक वर्ण पर अँगुली रखें</div>
                </div>
              </div>

              {/* The Shalaka Grid */}
              <div className="bg-white rounded-2xl overflow-hidden border border-orange-100 mb-5" style={{ boxShadow: "0 4px 24px rgba(180,60,0,0.12)" }}>
                {/* top border */}
                <div className="h-2" style={{ background: "linear-gradient(90deg,#C2410C,#EA580C,#F97316,#EA580C,#C2410C)" }} />
                <div className="p-2">
                  <div style={{ display: "grid", gridTemplateColumns: "repeat(15, 1fr)", gap: "2px" }}>
                    {SYLLABLES.map((syl, idx) => {
                      const isGlowing = glowing === idx;
                      const isSelected = selected === idx;
                      return (
                        <motion.button
                          key={idx}
                          onClick={() => handleCellClick(idx)}
                          whileTap={{ scale: 0.85 }}
                          animate={isGlowing ? { scale: [1, 1.4, 1], backgroundColor: ["#fff7ed", "#F97316", "#fff7ed"] } : {}}
                          transition={{ duration: 0.7 }}
                          className="rounded-sm flex items-center justify-center border-none cursor-pointer"
                          style={{
                            height: "30px",
                            fontSize: "13px",
                            fontFamily: "'Noto Serif Devanagari', serif",
                            color: isSelected ? "#fff" : "#C2410C",
                            background: isSelected ? "#EA580C" : "#fff7ed",
                            fontWeight: 600,
                            lineHeight: 1,
                            userSelect: "none",
                            WebkitUserSelect: "none",
                          }}
                        >
                          {syl}
                        </motion.button>
                      );
                    })}
                  </div>
                </div>
                <div className="h-2" style={{ background: "linear-gradient(90deg,#C2410C,#EA580C,#F97316,#EA580C,#C2410C)" }} />
              </div>

              {/* ornamental lines */}
              <div className="flex items-center gap-3 mb-2">
                <div className="h-px flex-1" style={{ background: "linear-gradient(90deg,transparent,#F97316)" }} />
                <span className="text-[11px] font-bold" style={{ color: "#EA580C", fontFamily: "'Noto Serif Devanagari', serif" }}>श्री रामचरितमानस</span>
                <div className="h-px flex-1" style={{ background: "linear-gradient(90deg,#F97316,transparent)" }} />
              </div>
            </motion.div>
          )}

          {/* ── STAGE 3: RESULT ── */}
          {stage === "result" && answer && (
            <motion.div key="result" initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.5 }}>
              <div className="text-center mt-5 mb-4">
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ type: "spring", stiffness: 260, damping: 20 }}
                  className="inline-flex items-center justify-center w-16 h-16 rounded-full mb-3"
                  style={{ background: "linear-gradient(135deg,#C2410C,#F97316)", boxShadow: "0 6px 24px rgba(234,88,12,0.4)" }}
                >
                  <span className="text-3xl text-white" style={{ fontFamily: "'Noto Serif Devanagari', serif" }}>ॐ</span>
                </motion.div>
                <div className="font-bold text-base" style={{ color: "#C2410C", fontFamily: "'Noto Serif Devanagari', serif" }}>श्रीराम का उत्तर</div>
              </div>

              {/* Doha card */}
              <div className="rounded-2xl p-5 mb-4 relative overflow-hidden" style={{ background: "linear-gradient(135deg,#C2410C 0%,#EA580C 50%,#F97316 100%)", boxShadow: "0 6px 30px rgba(194,65,12,0.35)" }}>
                <div className="absolute right-3 top-2 text-[64px] pointer-events-none select-none" style={{ opacity: 0.10, fontFamily: "'Noto Serif Devanagari', serif", color: "#fff" }}>ॐ</div>
                <div className="relative z-10">
                  <div className="text-[9px] font-bold tracking-widest uppercase mb-3" style={{ color: "rgba(255,255,255,0.75)", fontFamily: "'Calibri','Carlito'" }}>
                    📜 {answer.src} · रामचरितमानस
                  </div>
                  <div className="font-bold text-lg leading-relaxed mb-2" style={{ color: "#fef3c7", fontFamily: "'Noto Serif Devanagari', serif" }}>
                    {answer.doha}
                  </div>
                  <div className="h-px mb-3" style={{ background: "rgba(255,255,255,0.25)" }} />
                  <div className="text-[11px] leading-relaxed" style={{ color: "rgba(255,255,255,0.9)", fontFamily: "'Noto Sans Devanagari', sans-serif" }}>
                    {answer.meaning}
                  </div>
                </div>
              </div>

              {/* Answer interpretation */}
              <div className="rounded-2xl p-4 mb-4 border" style={{ background: moodBg[answer.mood] ?? "#fff7ed", borderColor: "rgba(234,88,12,0.15)", boxShadow: "0 3px 16px rgba(180,60,0,0.08)" }}>
                <div className="flex items-center gap-2 mb-2">
                  <span className="text-lg">🔮</span>
                  <div className="font-bold text-sm" style={{ color: "#C2410C", fontFamily: "'Noto Serif Devanagari', serif" }}>प्रश्न का उत्तर</div>
                </div>
                <p className="text-sm leading-relaxed font-semibold" style={{ color: moodColor[answer.mood] ?? "#C2410C", fontFamily: "'Noto Serif Devanagari', sans-serif" }}>
                  {answer.answer}
                </p>
              </div>

              {/* Note */}
              <div className="rounded-xl p-3 mb-5 flex items-start gap-2" style={{ background: "#fff", border: "1px solid #fed7aa" }}>
                <span className="text-base flex-shrink-0">💡</span>
                <p className="text-[10px] leading-relaxed" style={{ color: "#6B7280", fontFamily: "'Noto Sans Devanagari', sans-serif" }}>
                  यह उत्तर आपके मन की स्थिति और प्रश्न के भाव पर आधारित है। श्रीराम की कृपा से सही निर्णय लें।
                  किसी महत्वपूर्ण निर्णय के लिए विशेषज्ञ ज्योतिषाचार्य से परामर्श अवश्य करें।
                </p>
              </div>

              {/* Action buttons */}
              <div className="flex gap-3 mb-4">
                <button
                  onClick={reset}
                  className="flex-1 py-3 rounded-xl font-bold text-sm border-2 cursor-pointer"
                  style={{ color: "#EA580C", borderColor: "#EA580C", background: "#fff", fontFamily: "'Noto Serif Devanagari', serif" }}
                >
                  🔄 दूसरा प्रश्न
                </button>
                <button
                  onClick={() => {
                    const text = `🙏 राम शलाका प्रश्नावली\n\n"${answer.doha}"\n— ${answer.src}, रामचरितमानस\n\n${answer.answer}\n\nसंकटहरण ऐप पर पाएँ`;
                    if (navigator.share) navigator.share({ title: "राम शलाका उत्तर", text }).catch(() => {});
                    else navigator.clipboard.writeText(text);
                  }}
                  className="flex-1 py-3 rounded-xl font-bold text-sm text-white border-none cursor-pointer"
                  style={{ background: "linear-gradient(135deg,#EA580C,#F97316)", fontFamily: "'Noto Serif Devanagari', serif" }}
                >
                  <Share2 className="w-4 h-4 inline mr-1" />
                  शेयर करें
                </button>
              </div>

              {/* CTA */}
              <div className="rounded-2xl p-4 mb-6 border" style={{ background: "linear-gradient(135deg,#fff7ed,#fef3c7)", borderColor: "rgba(234,88,12,0.15)" }}>
                <div className="flex items-center gap-2.5 mb-2">
                  <span className="text-2xl">🧘</span>
                  <div className="font-bold text-sm" style={{ color: "#C2410C", fontFamily: "'Noto Serif Devanagari', serif" }}>विशेषज्ञ से मार्गदर्शन लें</div>
                </div>
                <p className="text-xs mb-3" style={{ color: "#6B7280", fontFamily: "'Noto Sans Devanagari', sans-serif", lineHeight: 1.6 }}>
                  राम शलाका के साथ किसी अनुभवी ज्योतिषाचार्य से विस्तृत परामर्श लें।
                </p>
                <button onClick={() => navigate("/")} className="w-full py-2.5 rounded-xl font-bold text-sm text-white border-none cursor-pointer" style={{ background: "linear-gradient(135deg,#EA580C,#F97316)", fontFamily: "'Noto Serif Devanagari', serif" }}>
                  🔮 ज्योतिषाचार्य से बात करें →
                </button>
              </div>
            </motion.div>
          )}

        </AnimatePresence>
      </div>
    </div>
  );
}
