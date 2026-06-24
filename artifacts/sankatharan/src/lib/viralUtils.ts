// ── Shared data + utilities for all 5 viral features ─────────────────────────

export interface RashiInfo {
  id: string;
  hi: string;
  en: string;
  emoji: string;
  element: string;
  lord: string;
  symbol: string;
  color: string;
  gradient: [string, string, string];
}

export const RASHIS: RashiInfo[] = [
  { id:"Mesh",      hi:"मेष",      en:"Aries",       emoji:"♈", element:"अग्नि",  lord:"मंगल",   symbol:"🐏", color:"#dc2626", gradient:["#450a0a","#7f1d1d","#92400e"] },
  { id:"Vrishabh",  hi:"वृषभ",    en:"Taurus",      emoji:"♉", element:"पृथ्वी", lord:"शुक्र",   symbol:"🐂", color:"#059669", gradient:["#022c22","#065f46","#14532d"] },
  { id:"Mithun",    hi:"मिथुन",   en:"Gemini",      emoji:"♊", element:"वायु",   lord:"बुध",    symbol:"👫", color:"#d97706", gradient:["#451a03","#78350f","#92400e"] },
  { id:"Kark",      hi:"कर्क",    en:"Cancer",      emoji:"♋", element:"जल",    lord:"चंद्र",   symbol:"🦀", color:"#0891b2", gradient:["#082f49","#0c4a6e","#075985"] },
  { id:"Simha",     hi:"सिंह",    en:"Leo",         emoji:"♌", element:"अग्नि",  lord:"सूर्य",   symbol:"🦁", color:"#f59e0b", gradient:["#451a03","#92400e","#78350f"] },
  { id:"Kanya",     hi:"कन्या",   en:"Virgo",       emoji:"♍", element:"पृथ्वी", lord:"बुध",    symbol:"🌾", color:"#65a30d", gradient:["#1a2e05","#3f6212","#4d7c0f"] },
  { id:"Tula",      hi:"तुला",    en:"Libra",       emoji:"♎", element:"वायु",   lord:"शुक्र",   symbol:"⚖️", color:"#7c3aed", gradient:["#2e1065","#4c1d95","#5b21b6"] },
  { id:"Vrishchik", hi:"वृश्चिक", en:"Scorpio",     emoji:"♏", element:"जल",    lord:"मंगल",   symbol:"🦂", color:"#be123c", gradient:["#4c0519","#9f1239","#881337"] },
  { id:"Dhanu",     hi:"धनु",     en:"Sagittarius", emoji:"♐", element:"अग्नि",  lord:"बृहस्पति",symbol:"🏹", color:"#b45309", gradient:["#431407","#7c2d12","#9a3412"] },
  { id:"Makar",     hi:"मकर",     en:"Capricorn",   emoji:"♑", element:"पृथ्वी", lord:"शनि",    symbol:"🐐", color:"#374151", gradient:["#111827","#1f2937","#374151"] },
  { id:"Kumbh",     hi:"कुंभ",    en:"Aquarius",    emoji:"♒", element:"वायु",   lord:"शनि",    symbol:"🏺", color:"#0284c7", gradient:["#082f49","#0369a1","#0c4a6e"] },
  { id:"Meen",      hi:"मीन",     en:"Pisces",      emoji:"♓", element:"जल",    lord:"बृहस्पति",symbol:"🐟", color:"#6d28d9", gradient:["#2e1065","#5b21b6","#4c1d95"] },
];

export function rashiFromDob(dob: string): RashiInfo {
  const [, m, d] = dob.split("-").map(Number);
  if ((m===3&&d>=21)||(m===4&&d<=19)) return RASHIS[0];
  if ((m===4&&d>=20)||(m===5&&d<=20)) return RASHIS[1];
  if ((m===5&&d>=21)||(m===6&&d<=20)) return RASHIS[2];
  if ((m===6&&d>=21)||(m===7&&d<=22)) return RASHIS[3];
  if ((m===7&&d>=23)||(m===8&&d<=22)) return RASHIS[4];
  if ((m===8&&d>=23)||(m===9&&d<=22)) return RASHIS[5];
  if ((m===9&&d>=23)||(m===10&&d<=22)) return RASHIS[6];
  if ((m===10&&d>=23)||(m===11&&d<=21)) return RASHIS[7];
  if ((m===11&&d>=22)||(m===12&&d<=21)) return RASHIS[8];
  if ((m===12&&d>=22)||(m===1&&d<=19)) return RASHIS[9];
  if ((m===1&&d>=20)||(m===2&&d<=18)) return RASHIS[10];
  return RASHIS[11];
}

// ── Numerology ────────────────────────────────────────────────────────────────
export function reduceToDigit(n: number): number {
  while (n > 9 && n !== 11 && n !== 22 && n !== 33) {
    n = String(n).split("").reduce((a, d) => a + +d, 0);
  }
  return n;
}

export function lifePathNumber(dob: string): number {
  return reduceToDigit(
    dob.replace(/-/g, "").split("").reduce((a, d) => a + +d, 0)
  );
}

export function luckyNumberToday(dob: string): number {
  const lp = lifePathNumber(dob);
  const today = new Date().toISOString().slice(0, 10).replace(/-/g, "");
  const ts = reduceToDigit(today.split("").reduce((a, d) => a + +d, 0));
  return reduceToDigit(lp + ts);
}

// ── Lucky number metadata ─────────────────────────────────────────────────────
export const LUCKY_META: Record<number, { colorName: string; stone: string; direction: string; deity: string; mantra: string; colorHex: string }> = {
  1: { colorName:"लाल",      stone:"माणिक",    direction:"पूर्व",        deity:"सूर्य",       mantra:"ॐ सूर्याय नमः",       colorHex:"#dc2626" },
  2: { colorName:"सफेद",     stone:"मोती",     direction:"उत्तर-पश्चिम", deity:"चंद्र",       mantra:"ॐ चंद्राय नमः",        colorHex:"#e2e8f0" },
  3: { colorName:"पीला",     stone:"पुखराज",   direction:"उत्तर-पूर्व",  deity:"बृहस्पति",    mantra:"ॐ गुरवे नमः",          colorHex:"#fef08a" },
  4: { colorName:"नीला",     stone:"गोमेद",    direction:"दक्षिण",       deity:"राहु",        mantra:"ॐ राहवे नमः",          colorHex:"#6366f1" },
  5: { colorName:"हरा",      stone:"पन्ना",    direction:"उत्तर",        deity:"बुध",         mantra:"ॐ बुधाय नमः",          colorHex:"#22c55e" },
  6: { colorName:"गुलाबी",   stone:"हीरा",     direction:"दक्षिण-पूर्व", deity:"शुक्र",       mantra:"ॐ शुक्राय नमः",        colorHex:"#f9a8d4" },
  7: { colorName:"बैंगनी",   stone:"लहसुनिया", direction:"दक्षिण-पश्चिम",deity:"केतु",        mantra:"ॐ केतवे नमः",          colorHex:"#a78bfa" },
  8: { colorName:"काला",     stone:"नीलम",     direction:"पश्चिम",       deity:"शनि",         mantra:"ॐ शनिदेवाय नमः",       colorHex:"#1e293b" },
  9: { colorName:"लाल",      stone:"मूंगा",    direction:"दक्षिण",       deity:"मंगल",        mantra:"ॐ मंगलाय नमः",         colorHex:"#ef4444" },
  11:{ colorName:"चांदी",    stone:"मोती",     direction:"उत्तर",        deity:"चंद्र-बुध",   mantra:"ॐ चंद्र-बुधाय नमः",   colorHex:"#cbd5e1" },
  22:{ colorName:"सोना",     stone:"नीलम",     direction:"पश्चिम",       deity:"शनि-गुरु",    mantra:"ॐ शनि-गुरवे नमः",     colorHex:"#f59e0b" },
  33:{ colorName:"गुलाबी",   stone:"हीरा",     direction:"दक्षिण-पूर्व", deity:"शुक्र-गुरु",  mantra:"ॐ शुक्र-गुरवे नमः",   colorHex:"#ec4899" },
};

// ── Personality profiles by Life Path number ──────────────────────────────────
export const PERSONALITY: Record<number, { title: string; traits: string[]; strengths: string[]; planet: string; symbol: string; bg: string }> = {
  1:  { title:"नेता",            traits:["आत्मनिर्भर","महत्वाकांक्षी","अग्रणी"],        strengths:["नेतृत्व","साहस","निर्णय"],        planet:"सूर्य", symbol:"👑", bg:"#7f1d1d" },
  2:  { title:"शांतिदूत",        traits:["सहयोगी","संवेदनशील","सौहार्दपूर्ण"],           strengths:["धैर्य","सहानुभूति","सद्भाव"],     planet:"चंद्र", symbol:"🕊️", bg:"#1e3a5f" },
  3:  { title:"कलाकार",          traits:["रचनात्मक","अभिव्यक्तिशील","उत्साही"],          strengths:["रचनात्मकता","वाणी","मौलिकता"],    planet:"बृहस्पति", symbol:"🎨", bg:"#78350f" },
  4:  { title:"निर्माता",        traits:["व्यवस्थित","मेहनती","विश्वसनीय"],             strengths:["अनुशासन","व्यावहारिकता","दृढ़ता"], planet:"राहु", symbol:"🏗️", bg:"#14532d" },
  5:  { title:"स्वतंत्र आत्मा",  traits:["साहसी","स्वतंत्र","जिज्ञासु"],               strengths:["अनुकूलता","ऊर्जा","उत्साह"],      planet:"बुध", symbol:"🌊", bg:"#0c4a6e" },
  6:  { title:"देखभाल करने वाला",traits:["जिम्मेदार","प्रेमपूर्ण","सेवाभावी"],          strengths:["करुणा","जिम्मेदारी","सद्गुण"],    planet:"शुक्र", symbol:"💗", bg:"#9f1239" },
  7:  { title:"ज्ञानी",          traits:["बौद्धिक","विश्लेषणात्मक","आध्यात्मिक"],       strengths:["बुद्धि","अंतर्ज्ञान","ज्ञान"],     planet:"केतु", symbol:"🔮", bg:"#3b0764" },
  8:  { title:"शक्तिशाली",       traits:["महत्वाकांक्षी","व्यावहारिक","सफल"],           strengths:["धन","शक्ति","प्रभाव"],            planet:"शनि", symbol:"⚡", bg:"#1c1917" },
  9:  { title:"मानवतावादी",      traits:["दयालु","उदार","आदर्शवादी"],                   strengths:["करुणा","त्याग","प्रेरणा"],         planet:"मंगल", symbol:"🌸", bg:"#7f1d1d" },
  11: { title:"प्रकाशदूत",       traits:["अहसासी","प्रेरक","दिव्य"],                    strengths:["दूरदर्शिता","अध्यात्म","प्रेरणा"],  planet:"चंद्र-बुध", symbol:"✨", bg:"#2e1065" },
  22: { title:"मास्टर निर्माता", traits:["दूरदृष्टा","व्यावहारिक","असाधारण"],           strengths:["दक्षता","शक्ति","सृजन"],          planet:"शनि-बुध", symbol:"🏛️", bg:"#134e4a" },
  33: { title:"मास्टर शिक्षक",   traits:["प्रेमपूर्ण","ज्ञानवान","दयालु"],              strengths:["शिक्षण","उपचार","सेवा"],           planet:"शुक्र-बृहस्पति", symbol:"🙏", bg:"#831843" },
};

// ── Celebrity database ────────────────────────────────────────────────────────
export interface Celebrity { name: string; nameHi: string; rashi: string; emoji: string; trait: string; known: string }
export const CELEBRITIES: Celebrity[] = [
  { name:"Alia Bhatt",          nameHi:"आलिया भट्ट",       rashi:"Mesh",      emoji:"🎬", trait:"Dynamic & Bold",          known:"फिल्म अभिनेत्री" },
  { name:"Akshay Kumar",        nameHi:"अक्षय कुमार",       rashi:"Mesh",      emoji:"💪", trait:"Energetic & Fearless",    known:"एक्शन सुपरस्टार" },
  { name:"Anushka Sharma",      nameHi:"अनुष्का शर्मा",     rashi:"Vrishabh",  emoji:"🌸", trait:"Determined & Graceful",   known:"अभिनेत्री" },
  { name:"Madhuri Dixit",       nameHi:"माधुरी दीक्षित",    rashi:"Vrishabh",  emoji:"💃", trait:"Charming & Timeless",     known:"डांस क्वीन" },
  { name:"Ranveer Singh",       nameHi:"रणवीर सिंह",        rashi:"Mithun",    emoji:"🔥", trait:"Versatile & Expressive",  known:"बॉलीवुड स्टार" },
  { name:"Sonam Kapoor",        nameHi:"सोनम कपूर",         rashi:"Mithun",    emoji:"👗", trait:"Creative & Trendy",       known:"फैशन आइकन" },
  { name:"Priyanka Chopra",     nameHi:"प्रियंका चोपड़ा",   rashi:"Kark",      emoji:"👑", trait:"Intuitive & Ambitious",   known:"वर्ल्ड स्टार" },
  { name:"Katrina Kaif",        nameHi:"कैटरीना कैफ",       rashi:"Kark",      emoji:"🌺", trait:"Caring & Resilient",      known:"बॉलीवुड स्टार" },
  { name:"Salman Khan",         nameHi:"सलमान खान",         rashi:"Simha",     emoji:"🦁", trait:"Charismatic & Generous",  known:"भाई जान" },
  { name:"Hrithik Roshan",      nameHi:"ऋतिक रोशन",         rashi:"Simha",     emoji:"⭐", trait:"Royal & Passionate",      known:"ग्रीक गॉड" },
  { name:"Deepika Padukone",    nameHi:"दीपिका पादुकोण",    rashi:"Kanya",     emoji:"💎", trait:"Precise & Elegant",       known:"बॉलीवुड क्वीन" },
  { name:"Kareena Kapoor",      nameHi:"करीना कपूर",        rashi:"Kanya",     emoji:"✨", trait:"Analytical & Stylish",    known:"बेबो" },
  { name:"Amitabh Bachchan",    nameHi:"अमिताभ बच्चन",      rashi:"Tula",      emoji:"🎭", trait:"Diplomatic & Iconic",     known:"सदी के महानायक" },
  { name:"Ranbir Kapoor",       nameHi:"रणबीर कपूर",        rashi:"Tula",      emoji:"🌟", trait:"Charming & Balanced",     known:"बॉलीवुड हार्टथ्रोब" },
  { name:"Virat Kohli",         nameHi:"विराट कोहली",       rashi:"Vrishchik", emoji:"🏏", trait:"Intense & Determined",    known:"क्रिकेट किंग" },
  { name:"Shah Rukh Khan",      nameHi:"शाहरुख खान",        rashi:"Vrishchik", emoji:"❤️", trait:"Magnetic & Passionate",   known:"किंग खान" },
  { name:"Narendra Modi",       nameHi:"नरेंद्र मोदी",      rashi:"Vrishchik", emoji:"🇮🇳", trait:"Powerful & Transformative",known:"प्रधानमंत्री" },
  { name:"Rajkumar Rao",        nameHi:"राजकुमार राव",      rashi:"Dhanu",     emoji:"🎥", trait:"Adventurous & Versatile", known:"बेहतरीन अभिनेता" },
  { name:"A.R. Rahman",         nameHi:"ए.आर. रहमान",       rashi:"Kumbh",     emoji:"🎵", trait:"Innovative & Spiritual",  known:"संगीत के भगवान" },
  { name:"Aamir Khan",          nameHi:"आमिर खान",          rashi:"Meen",      emoji:"🎬", trait:"Imaginative & Perfectionist",known:"Mr. Perfectionist" },
  { name:"Aishwarya Rai",       nameHi:"ऐश्वर्या राय",      rashi:"Makar",     emoji:"🌹", trait:"Ambitious & Timeless",    known:"मिस वर्ल्ड" },
  { name:"Sachin Tendulkar",    nameHi:"सचिन तेंदुलकर",     rashi:"Mesh",      emoji:"🏏", trait:"Dedicated & Legendary",   known:"क्रिकेट के भगवान" },
  { name:"MS Dhoni",            nameHi:"एम.एस. धोनी",       rashi:"Kark",      emoji:"🏆", trait:"Calm & Strategic",        known:"कैप्टन कूल" },
  { name:"Rohit Sharma",        nameHi:"रोहित शर्मा",       rashi:"Mesh",      emoji:"💥", trait:"Explosive & Dependable",  known:"हिटमैन" },
];

export function getCelebsByRashi(rashiId: string): Celebrity[] {
  return CELEBRITIES.filter(c => c.rashi === rashiId);
}

// ── 2026 predictions per rashi ────────────────────────────────────────────────
export const PREDICTIONS_2026: Record<string, { summary: string; career: string; love: string; health: string; lucky: { num: number; color: string; month: string } }> = {
  Mesh:      { summary:"2026 आपके लिए परिवर्तन और नई शुरुआत का साल है। मंगल की दृष्टि आपको अपार ऊर्जा देगी।", career:"नई नौकरी या व्यापार में बड़ा मौका। मार्च-अप्रैल विशेष शुभ।", love:"प्रेम जीवन में मधुरता आएगी। जुलाई में कोई खास मुलाकात हो सकती है।",    health:"स्वास्थ्य अच्छा रहेगा, पर जनवरी में सावधानी बरतें।", lucky:{num:9, color:"लाल", month:"मार्च"} },
  Vrishabh:  { summary:"शुक्र की कृपा से 2026 आपके लिए समृद्धि और खुशहाली लेकर आएगा। धन-लाभ के योग हैं।", career:"व्यापार में स्थिरता और तरक्की। अप्रैल-मई में पदोन्नति संभव।", love:"प्रेम में स्थायित्व। विवाह के शुभ योग वर्ष के उत्तरार्ध में।",          health:"स्वास्थ्य ठीक रहेगा। नियमित योग से और बेहतर होगा।", lucky:{num:6, color:"सफेद", month:"अप्रैल"} },
  Mithun:    { summary:"बुध का प्रभाव 2026 में आपकी बुद्धि और संचार को तेज करेगा। नए अवसर द्वार पर हैं।", career:"संचार-सम्बंधी क्षेत्र में सफलता। मीडिया, शिक्षा, IT में शुभ।",        love:"प्रेम में नई ताजगी आएगी। जून-जुलाई में रोमांटिक पल।",               health:"मानसिक स्वास्थ्य पर ध्यान दें। ध्यान और प्राणायाम फायदेमंद।", lucky:{num:5, color:"हरा", month:"मई"} },
  Kark:      { summary:"चंद्रमा की कृपा से 2026 में परिवार और घर में सुख-शांति रहेगी। भावनात्मक समृद्धि होगी।", career:"गृह-आधारित व्यापार या रियल एस्टेट में सफलता। फरवरी शुभ।",       love:"परिवार में खुशी। प्रेम विवाह के योग हैं। सितंबर खास।",               health:"पेट संबंधी समस्याओं पर ध्यान दें। आयुर्वेद अपनाएं।", lucky:{num:2, color:"सफेद", month:"जुलाई"} },
  Simha:     { summary:"सूर्य की किरणें 2026 में आपको चमकाएंगी। नेतृत्व और प्रसिद्धि के नए मौके आएंगे।", career:"राजनीति, प्रशासन, या सेवा क्षेत्र में उन्नति। अगस्त-सितंबर शानदार।", love:"प्रेम में उत्साह और जुनून। जन्मदिन के आसपास विशेष खुशी।",           health:"हृदय और रीढ़ पर ध्यान दें। सूर्य नमस्कार लाभकारी।", lucky:{num:1, color:"सोना", month:"अगस्त"} },
  Kanya:     { summary:"बुध की शक्ति से 2026 में विश्लेषण और सेवा के क्षेत्र में बड़ी सफलता मिलेगी।", career:"स्वास्थ्य, वित्त, या शोध में कैरियर चमकेगा। मार्च-अप्रैल उत्कृष्ट।",   love:"साथी के साथ गहरी बातचीत से रिश्ता मजबूत होगा।",                      health:"पाचन तंत्र पर ध्यान दें। सात्विक आहार लें।", lucky:{num:5, color:"हरा", month:"सितंबर"} },
  Tula:      { summary:"शुक्र और शनि का संयोग 2026 में संतुलन और न्याय लाएगा। बड़े फैसले सफल होंगे।", career:"कला, फैशन, या कानून में विशेष सफलता। मई-जून में बड़ी डील।",            love:"विवाह के शुभ योग। अक्टूबर-नवंबर में प्रेम में नई उमंग।",              health:"गुर्दे और कमर का ख्याल रखें। शुगर से बचें।", lucky:{num:6, color:"नीला", month:"अक्टूबर"} },
  Vrishchik: { summary:"मंगल की शक्ति 2026 में आपको अदम्य बनाएगी। छुपे हुए खजाने और रहस्य उजागर होंगे।", career:"अनुसंधान, चिकित्सा, या वित्त में बड़ी उपलब्धि। नवंबर तक सफलता।", love:"गहरे और टिकाऊ रिश्ते बनेंगे। पुराना प्रेम वापस आ सकता है।",           health:"मानसिक तनाव से बचें। ध्यान और योग अपनाएं।", lucky:{num:9, color:"लाल", month:"नवंबर"} },
  Dhanu:     { summary:"बृहस्पति की कृपा 2026 में जीवन के हर क्षेत्र में विस्तार लाएगी। यात्रा और शिक्षा में लाभ।", career:"उच्च शिक्षा, यात्रा, या धार्मिक क्षेत्र में सफलता।",              love:"विदेशी सम्बंध या लंबी दूरी का प्रेम फले-फूलेगा।",                    health:"जांघ और यकृत पर ध्यान दें। विदेश यात्रा में सावधानी।", lucky:{num:3, color:"पीला", month:"दिसंबर"} },
  Makar:     { summary:"शनि की अनुग्रह दृष्टि 2026 में दीर्घकालिक मेहनत का फल देगी। स्थायित्व और सम्मान मिलेगा।", career:"सरकारी नौकरी या बड़ी कंपनी में पदोन्नति। जनवरी-फरवरी शुभ।",   love:"विवाह में स्थिरता और गहराई आएगी।",                                    health:"घुटनों और हड्डियों का ख्याल रखें। कैल्शियम लें।", lucky:{num:8, color:"काला-नीला", month:"जनवरी"} },
  Kumbh:     { summary:"शनि और यूरेनस का संयोग 2026 में नई तकनीक और समाज-सेवा में अवसर देगा।", career:"IT, समाज-सेवा, या वैज्ञानिक क्षेत्र में बड़ी सफलता। अप्रैल खास।",            love:"अपरंपरागत प्रेम या ऑनलाइन मिलन फलदायक होगा।",                        health:"मन की शांति जरूरी है। समाज-सेवा से सुख मिलेगा।", lucky:{num:4, color:"नीला", month:"फरवरी"} },
  Meen:      { summary:"बृहस्पति और नेपच्यून की कृपा 2026 में आध्यात्मिक उन्नति और कलात्मक सफलता देगी।", career:"कला, संगीत, अध्यात्म, या चिकित्सा में विशेष सफलता। मार्च-अप्रैल।",  love:"गहरे आध्यात्मिक प्रेम का अनुभव। सपनों में प्रियतम दिखेगा।",           health:"नींद और पैरों की देखभाल जरूरी। जल-तत्व चीजें लें।", lucky:{num:3, color:"बैंगनी", month:"मार्च"} },
};

// ── Challenge destiny statements per rashi ────────────────────────────────────
export const CHALLENGE_DESTINY: Record<string, string> = {
  Mesh:      "🔥 2026 में मेष राशि वाले नया इतिहास रचेंगे। हिम्मत, मेहनत और भाग्य तीनों साथ हैं!",
  Vrishabh:  "💎 2026 में वृषभ राशि को धन-धान्य की वर्षा होगी। शुक्र की कृपा सदा बनी रहेगी!",
  Mithun:    "🌟 2026 में मिथुन राशि की बुद्धि से बड़े-बड़े काम सफल होंगे। ज्ञान ही शक्ति है!",
  Kark:      "🌙 2026 में कर्क राशि को परिवार और घर में अपार सुख मिलेगा। माँ का आशीर्वाद साथ है!",
  Simha:     "👑 2026 में सिंह राशि दुनिया पर राज करेगी। सूर्य की तरह चमकने का समय आ गया!",
  Kanya:     "🌿 2026 में कन्या राशि की मेहनत और लगन सफलता की नई ऊंचाइयां छुएगी!",
  Tula:      "⚖️ 2026 में तुला राशि को न्याय और संतुलन से जीवन में शांति और समृद्धि मिलेगी!",
  Vrishchik: "🦂 2026 में वृश्चिक राशि की शक्ति अजेय है। हर बाधा पार होगी, हर सपना पूरा होगा!",
  Dhanu:     "🏹 2026 में धनु राशि की तरक्की की कोई सीमा नहीं। बृहस्पति की कृपा से आसमान छुएंगे!",
  Makar:     "🏔️ 2026 में मकर राशि की मेहनत रंग लाएगी। शनि की कृपा से हर कठिनाई दूर होगी!",
  Kumbh:     "💫 2026 में कुंभ राशि का नवाचार और सोच दुनिया बदलेगी। तुम अलग हो, विशेष हो!",
  Meen:      "🐟 2026 में मीन राशि की आध्यात्मिक शक्ति और कला का जादू सबको मोहेगी!",
};

// ── Canvas utilities ──────────────────────────────────────────────────────────
export async function ensureFonts() {
  if (!document.fonts) return;
  await document.fonts.ready;
  await Promise.allSettled([
    document.fonts.load("bold 120px 'Noto Serif Devanagari'"),
    document.fonts.load("600 72px 'Noto Sans Devanagari'"),
    document.fonts.load("700 60px 'Calibri','Carlito'"),
  ]);
}

function seededRng(seed: number) {
  let s = seed;
  return () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
}

export function roundedRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.arcTo(x + w, y, x + w, y + r, r);
  ctx.lineTo(x + w, y + h - r);
  ctx.arcTo(x + w, y + h, x + w - r, y + h, r);
  ctx.lineTo(x + r, y + h);
  ctx.arcTo(x, y + h, x, y + h - r, r);
  ctx.lineTo(x, y + r);
  ctx.arcTo(x, y, x + r, y, r);
  ctx.closePath();
}

export function drawCardBase(
  ctx: CanvasRenderingContext2D,
  W: number,
  H: number,
  gradient: [string, string, string] = ["#4c0519","#7f1d1d","#92400e"]
) {
  // BG gradient
  const bg = ctx.createLinearGradient(0, 0, W, H);
  bg.addColorStop(0, gradient[0]);
  bg.addColorStop(0.55, gradient[1]);
  bg.addColorStop(1, gradient[2]);
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  // Subtle mandala circles
  const rng = seededRng(77);
  ctx.save();
  ctx.globalAlpha = 0.07;
  const spots = [[0.15,0.1],[0.85,0.18],[0.5,0.52],[0.12,0.82],[0.88,0.78],[0.5,0.15]];
  for (const [rx,ry] of spots) {
    ctx.beginPath();
    ctx.arc(rx*W, ry*H, 340, 0, Math.PI*2);
    ctx.fillStyle = "#fbbf24";
    ctx.fill();
  }
  // Stars
  ctx.globalAlpha = 0.35;
  for (let i = 0; i < 80; i++) {
    const x = rng()*W, y = rng()*H, r = rng()*3.5+0.8;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI*2);
    ctx.fillStyle = "#fef3c7";
    ctx.fill();
  }
  ctx.restore();

  // Gold double border
  ctx.strokeStyle = "rgba(251,191,36,0.72)";
  ctx.lineWidth = 20;
  roundedRect(ctx, 44, 44, W-88, H-88, 40);
  ctx.stroke();
  ctx.strokeStyle = "rgba(251,191,36,0.28)";
  ctx.lineWidth = 6;
  roundedRect(ctx, 64, 64, W-128, H-128, 28);
  ctx.stroke();

  // OM symbol
  ctx.fillStyle = "rgba(251,191,36,0.88)";
  ctx.font = `bold ${Math.round(W*0.2)}px 'Noto Serif Devanagari', serif`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("ॐ", W/2, 320);

  // Watermark
  ctx.fillStyle = "rgba(251,191,36,0.82)";
  ctx.font = `bold ${Math.round(W*0.052)}px 'Noto Serif Devanagari', serif`;
  ctx.fillText("🪔 संकटहरण", W/2, H-190);
  ctx.fillStyle = "rgba(251,191,36,0.5)";
  ctx.font = `${Math.round(W*0.037)}px 'Calibri','Carlito', sans-serif`;
  ctx.fillText("sankatharan.in", W/2, H-112);
}

// Wrap text helper — returns lines drawn
export function wrapText(ctx: CanvasRenderingContext2D, text: string, x: number, y: number, maxW: number, lineH: number): number {
  const words = text.split(" ");
  let line = "";
  let lines = 0;
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxW && line) {
      ctx.fillText(line, x, y + lines * lineH);
      line = word;
      lines++;
    } else {
      line = test;
    }
  }
  if (line) { ctx.fillText(line, x, y + lines * lineH); lines++; }
  return lines;
}

// ── Share helper ──────────────────────────────────────────────────────────────
export function canvasToBlob(canvas: HTMLCanvasElement): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob(blob => {
      if (blob) resolve(blob);
      else reject(new Error("Canvas toBlob returned null"));
    }, "image/png");
  });
}

export async function shareCanvas(canvas: HTMLCanvasElement, fileName: string): Promise<"shared"|"downloaded"> {
  return new Promise(resolve => {
    canvas.toBlob(async blob => {
      if (!blob) { resolve("downloaded"); return; }
      const file = new File([blob], `${fileName}.png`, { type:"image/png" });
      if (navigator.share && (navigator as unknown as { canShare?: (d: object)=>boolean }).canShare?.({ files:[file] })) {
        try { await navigator.share({ title:"संकटहरण", files:[file] }); resolve("shared"); return; } catch {}
      }
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a"); a.href = url; a.download = `${fileName}.png`; a.click();
      URL.revokeObjectURL(url);
      resolve("downloaded");
    }, "image/png");
  });
}

export function whatsappShareUrl(text: string) {
  return `https://wa.me/?text=${encodeURIComponent(text)}`;
}

// Hindi date helpers
const HI_MONTHS = ["जनवरी","फरवरी","मार्च","अप्रैल","मई","जून","जुलाई","अगस्त","सितंबर","अक्टूबर","नवंबर","दिसंबर"];
export function todayHindi() {
  const t = new Date();
  return `${t.getDate()} ${HI_MONTHS[t.getMonth()]} ${t.getFullYear()}`;
}
