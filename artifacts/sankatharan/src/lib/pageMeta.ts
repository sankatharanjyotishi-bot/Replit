const BASE = "https://www.sankatharan.in";

export interface RouteMeta {
  title: string;
  description: string;
}

const DEFAULT: RouteMeta = {
  title: "मुफ्त कुंडली • राशिफल • AI पंडित जी — Sankatharan | Hindi Jyotish",
  description: "Free जन्म कुंडली बनाएं • आज का राशिफल देखें • AI पंडित जी से हिंदी में बात करें। 50,000+ users। 24/7 free।",
};

export const PAGE_META: Record<string, RouteMeta> = {
  "/": DEFAULT,

  "/free-kundli": {
    title: "Free जन्म कुंडली बनाएं — Vedic Kundli Online | Sankatharan",
    description: "जन्म तिथि, समय और स्थान से Vedic कुंडली बनाएं — 9 ग्रह, 12 भाव, दोष विश्लेषण, और AI पंडित जी का फलादेश। बिल्कुल मुफ्त।",
  },
  "/rashifal": {
    title: "आज का राशिफल 2026 हिंदी में — 12 राशियाँ Daily Horoscope | Sankatharan",
    description: "आज का राशिफल — 12 राशियों का दैनिक राशिफल हिंदी में। मेष से मीन — प्रेम, करियर, स्वास्थ्य और धन भविष्यफल। Free Vedic horoscope in Hindi, 24/7।",
  },
  "/aaj-ka-rashifal": {
    title: "आज का राशिफल — सभी 12 राशियाँ | Sankatharan",
    description: "आज का राशिफल हिंदी में — तिथि, नक्षत्र और ग्रह स्थिति के आधार पर। Sankatharan.in पर 24/7 Free।",
  },
  "/panchang": {
    title: "आज का पंचांग 2026 — शुभ मुहूर्त, राहुकाल, तिथि, नक्षत्र | Sankatharan",
    description: "आज का पंचांग — तिथि, नक्षत्र, योग, करण, राहुकाल और शुभ मुहूर्त हिंदी में। Aaj ka choghadiya, panchang today और Hindu calendar 2026। बिल्कुल मुफ्त।",
  },
  "/horoscope": {
    title: "जन्म कुंडली होरोस्कोप 2026 — Vedic Birth Chart Hindi | Sankatharan",
    description: "जन्म कुंडली होरोस्कोप — Vedic birth chart से 2026 का सम्पूर्ण वार्षिक राशिफल। प्रेम, करियर, स्वास्थ्य और धन भविष्यफल। AI-powered — बिल्कुल मुफ्त।",
  },
  "/matching": {
    title: "कुंडली मिलान फ्री ऑनलाइन — Kundli Milan | 36 Gun Milan | Sankatharan",
    description: "कुंडली मिलान ऑनलाइन फ्री — जन्म तिथि से वर-वधू का अष्टकूट 36 गुण मिलान। नक्षत्र, राशि, मंगल दोष, नाड़ी दोष जाँच। Free Kundli Milan Vedic — बिल्कुल मुफ्त।",
  },
  "/kundali-milaan": {
    title: "कुंडली मिलान — Marriage Compatibility | Sankatharan",
    description: "वर और वधू की कुंडली मिलान — AI अष्टकूट गुण मिलान, मंगल दोष, नाड़ी दोष। विवाह से पहले जरूर करें।",
  },
  "/love-calculator": {
    title: "Love Calculator — प्रेम अनुकूलता | Sankatharan",
    description: "नाम और जन्म तिथि से प्रेम अनुकूलता जानें। Vedic ज्योतिष पर आधारित Love Compatibility Calculator।",
  },
  "/numerology": {
    title: "अंकज्योतिष फ्री — Numerology in Hindi | मूलांक भाग्यांक | Sankatharan",
    description: "अंकज्योतिष फ्री — जन्म तिथि और नाम से मूलांक, भाग्यांक और नामांक जानें। Vedic Numerology in Hindi — करियर, प्रेम और भाग्य। Free online calculator।",
  },
  "/tarot": {
    title: "टैरो कार्ड रीडिंग फ्री ऑनलाइन — Tarot Card Reading in Hindi | Sankatharan",
    description: "टैरो कार्ड रीडिंग फ्री — AI Tarot Reading Online in Hindi। प्रेम, करियर, स्वास्थ्य का भविष्य जानें। 78 Major & Minor Arcana। अभी शुरू करें — बिल्कुल मुफ्त।",
  },
  "/palmistry": {
    title: "हस्तरेखा विज्ञान — हाथ की रेखाएं | Sankatharan",
    description: "हस्तरेखा से भाग्य जानें — जीवन रेखा, हृदय रेखा, मस्तक रेखा और भाग्य रेखा का विश्लेषण हिंदी में।",
  },
  "/vastu": {
    title: "वास्तु शास्त्र — घर और ऑफिस | Sankatharan",
    description: "वास्तु दोष और उपाय — घर, ऑफिस, दिशा और कमरों का वास्तु विश्लेषण। AI पंडित जी से Free वास्तु परामर्श।",
  },
  "/gemstone": {
    title: "रत्न परामर्श — Gemstone Recommender | Sankatharan",
    description: "कुंडली के अनुसार शुभ रत्न जानें — माणिक, नीलम, पन्ना, मोती, मूंगा। AI Gemstone Recommender।",
  },
  "/gemstone-guide": {
    title: "Gemstone Guide — रत्नों का सम्पूर्ण मार्गदर्शन | Sankatharan",
    description: "9 ग्रहों के 9 रत्न — कौन सा रत्न कब और कैसे पहनें। रत्नों के फायदे, सावधानियां और शुभ मुहूर्त।",
  },
  "/upay": {
    title: "ज्योतिष उपाय — धन, प्रेम, स्वास्थ्य, करियर | Sankatharan",
    description: "Vedic ज्योतिष उपाय — मंत्र, रत्न, व्रत और दान। धन, प्रेम, स्वास्थ्य और करियर के लिए सरल उपाय।",
  },
  "/muhurat": {
    title: "शुभ मुहूर्त कैलकुलेटर — Auspicious Time | Sankatharan",
    description: "विवाह, गृह प्रवेश, व्यापार और यात्रा के लिए शुभ मुहूर्त जानें। 2026 का Complete मुहूर्त कैलेंडर।",
  },
  "/festival-calendar": {
    title: "2026 हिंदू त्योहार Calendar | Sankatharan",
    description: "2026 के सभी हिंदू त्योहार, व्रत और पर्व — तिथि, नक्षत्र और मुहूर्त के साथ। Complete Festival Calendar।",
  },
  "/puja-akashvani": {
    title: "AI पूजा आकाशवाणी — पूजा विधि हिंदी में | Sankatharan",
    description: "AI पंडित जी से पूजा विधि जानें — गणेश पूजा, शिव पूजा, लक्ष्मी पूजा। Step-by-step हिंदी में।",
  },
  "/ai-acharya-voice": {
    title: "AI पंडित जी — Voice Consultation | Sankatharan",
    description: "AI पंडित जी से आवाज में बात करें — कुंडली, राशिफल, उपाय — 24/7 हिंदी में। पहली बात बिल्कुल मुफ्त।",
  },
  "/gyan": {
    title: "ज्योतिष ज्ञान — Vedic Astrology Hindi | Sankatharan",
    description: "Vedic ज्योतिष का ज्ञान हिंदी में — ग्रह, राशि, नक्षत्र, योग और दशा। AI पंडित जी की सरल भाषा में।",
  },
  "/personalized": {
    title: "Personalized Kundli — व्यक्तिगत ज्योतिष | Sankatharan",
    description: "अपनी जन्म कुंडली का विस्तृत AI विश्लेषण — ग्रह दशा, गोचर, योग और व्यक्तिगत उपाय।",
  },
  "/consult": {
    title: "ज्योतिषाचार्य से बात करें — Live Consultation | Sankatharan",
    description: "अनुभवी ज्योतिषाचार्यों से Live परामर्श — ₹10/मिनट से। Chat, Call या Video — 24/7 उपलब्ध।",
  },
  "/experts": {
    title: "विशेषज्ञ ज्योतिषाचार्य — Astrologers | Sankatharan",
    description: "Sankatharan के विशेषज्ञ ज्योतिषाचार्य — 10+ वर्षों का अनुभव, Vedic और KP ज्योतिष विशेषज्ञ।",
  },

  // SEO long-tail pages
  "/mangal-dosha": {
    title: "मंगल दोष — पहचान, प्रभाव और उपाय | Sankatharan",
    description: "मंगल दोष क्या है? कुंडली में कैसे देखें? मंगल दोष के प्रभाव और Vedic उपाय — AI पंडित जी से जानें।",
  },
  "/kaal-sarp-dosh": {
    title: "काल सर्प दोष — प्रकार, प्रभाव और उपाय | Sankatharan",
    description: "काल सर्प दोष कुंडली में कब बनता है? 12 प्रकार के काल सर्प दोष और उनके उपाय। AI विश्लेषण।",
  },
  "/pitra-dosha": {
    title: "पितृ दोष — कारण, प्रभाव और उपाय | Sankatharan",
    description: "पितृ दोष क्या होता है? कुंडली में पितृ दोष कैसे देखें? पितृ दोष शांति के उपाय और मंत्र।",
  },
  "/sade-sati-2026": {
    title: "शनि साढ़े साती 2026 — कौन सी राशि? | Sankatharan",
    description: "2026 में शनि की साढ़े साती किस राशि पर है? साढ़े साती के प्रभाव और उपाय — AI ज्योतिष विश्लेषण।",
  },
  "/rashifal-2026": {
    title: "2026 वार्षिक राशिफल — सभी 12 राशियाँ | Sankatharan",
    description: "2026 का वार्षिक राशिफल — धन, प्रेम, करियर, स्वास्थ्य। शनि, गुरु और राहु-केतु का प्रभाव।",
  },
  "/mesh-rashi-2026": {
    title: "मेष राशि 2026 राशिफल | Sankatharan",
    description: "मेष राशि 2026 — पूरे साल का राशिफल। करियर, प्रेम, धन और स्वास्थ्य। शनि और गुरु का प्रभाव।",
  },
  "/mesh-rashi-today": {
    title: "आज मेष राशि का राशिफल | Sankatharan",
    description: "आज मेष राशि (Aries) का दैनिक राशिफल — ग्रह गोचर, शुभ समय, रंग और सावधानियां।",
  },
  "/vrishabh-rashi-today": {
    title: "आज वृषभ राशि का राशिफल | Sankatharan",
    description: "आज वृषभ राशि (Taurus) का दैनिक राशिफल — ग्रह गोचर, शुभ समय, रंग और सावधानियां।",
  },
  "/grah-dasha-calculator": {
    title: "ग्रह दशा Calculator — महादशा, अंतर्दशा | Sankatharan",
    description: "जन्म कुंडली से वर्तमान महादशा और अंतर्दशा जानें। Vimshottari Dasha Calculator — Free।",
  },
  "/marriage-muhurat-2026": {
    title: "विवाह मुहूर्त 2026 — Shubh Vivah Muhurat | Sankatharan",
    description: "2026 के शुभ विवाह मुहूर्त — तिथि, नक्षत्र, लग्न और राशि के अनुसार। Complete Marriage Muhurat Calendar।",
  },
  "/ekadashi-2026": {
    title: "2026 एकादशी Calendar — तिथि और व्रत | Sankatharan",
    description: "2026 की सभी एकादशी तिथियां, व्रत विधि और पारण का समय। Complete Ekadashi Calendar 2026।",
  },
  "/sankashti-chaturthi-2026": {
    title: "2026 संकष्टी चतुर्थी Calendar | Sankatharan",
    description: "2026 की सभी संकष्टी चतुर्थी तिथियां और चंद्रोदय समय। गणेश व्रत के लिए Complete Calendar।",
  },
  "/pradosh-vrat-2026": {
    title: "2026 प्रदोष व्रत Calendar | Sankatharan",
    description: "2026 के सभी प्रदोष व्रत — तिथि, समय और पूजा विधि। शिव प्रदोष व्रत का Complete Calendar।",
  },
  "/navagraha-mantra": {
    title: "नवग्रह मंत्र — 9 ग्रहों के मंत्र | Sankatharan",
    description: "सूर्य, चंद्र, मंगल, बुध, गुरु, शुक्र, शनि, राहु और केतु के मंत्र। नवग्रह शांति पूजा विधि।",
  },

  // Puja vidhi pages
  "/ganesh-puja-vidhi": {
    title: "गणेश पूजा विधि — Step by Step | Sankatharan",
    description: "गणेश जी की पूजा कैसे करें — सामग्री, विधि, मंत्र और आरती। संकट चतुर्थी और बुधवार पूजा विधि।",
  },
  "/shiv-puja-vidhi": {
    title: "शिव पूजा विधि — Somvar Puja | Sankatharan",
    description: "भगवान शिव की पूजा विधि — अभिषेक, बेलपत्र, मंत्र और आरती। सोमवार और महाशिवरात्रि पूजा।",
  },
  "/lakshmi-puja-vidhi": {
    title: "लक्ष्मी पूजा विधि — Shukravar Puja | Sankatharan",
    description: "माँ लक्ष्मी की पूजा विधि — सामग्री, मंत्र, आरती। शुक्रवार और दीवाली लक्ष्मी पूजा विधि।",
  },

  // Viral features
  "/lucky-number": {
    title: "आज का भाग्यांक — Daily Lucky Number | Sankatharan",
    description: "जन्म तिथि से आज का भाग्यांक जानें — शुभ रंग, रत्न, दिशा और मंत्र। WhatsApp Status Card बनाएं!",
  },
  "/celebrity-kundli": {
    title: "Celebrity Kundli Match — किस Star से मिलती है राशि? | Sankatharan",
    description: "Virat Kohli, Amitabh Bachchan, AR Rahman — किस Celebrity से मिलती है आपकी राशि? Match करें और Share करें!",
  },
  "/birth-personality": {
    title: "जन्म तिथि से Personality Card | Sankatharan",
    description: "जन्म तिथि से जीवन पथ संख्या और Personality जानें। Canvas Card बनाएं और दोस्तों को Share करें!",
  },
  "/prediction-2026": {
    title: "2026 Prediction Poster — Instagram Story | Sankatharan",
    description: "अपनी राशि का 2026 Prediction Poster बनाएं — Sankatharan watermark के साथ। Instagram Story पर Share करें!",
  },
  "/challenge": {
    title: "#SankaTaranChallenge — Viral Astrology Challenge | Sankatharan",
    description: "अपनी 2026 राशि भाग्य card बनाओ, 3 दोस्तों को Tag करो! #SankaTaranChallenge viral chain में शामिल हों।",
  },

  // Career / life
  "/career-astrology": {
    title: "Career Astrology — नौकरी और व्यवसाय | Sankatharan",
    description: "कुंडली से करियर जानें — किस क्षेत्र में सफलता मिलेगी? नौकरी, व्यवसाय या सरकारी? AI विश्लेषण।",
  },
  "/student-success": {
    title: "Student Success Kundli — पढ़ाई में सफलता | Sankatharan",
    description: "कुंडली से शिक्षा योग जानें — कौन सा विषय, कौन सा कॉलेज? परीक्षा में सफलता के उपाय।",
  },
  "/baby-names": {
    title: "Baby Names — राशि के अनुसार नाम | Sankatharan",
    description: "राशि और नक्षत्र के अनुसार बच्चे का नाम चुनें। Hindi और Sanskrit नाम — Vedic परंपरा के अनुसार।",
  },
  "/kundli-report": {
    title: "Kundli Report — विस्तृत जन्म कुंडली | Sankatharan",
    description: "आपकी जन्म कुंडली की पूरी रिपोर्ट — 9 ग्रह, 12 भाव, योग, दोष और AI फलादेश। PDF में Download करें।",
  },

  // App/account pages
  "/plans": {
    title: "Pricing Plans — Sankatharan | AI ज्योतिष",
    description: "Sankatharan के Premium Plans — AI पंडित जी, ज्योतिषाचार्य, Kundli Reports। पहली AI चैट Free।",
  },
  "/about": {
    title: "हमारे बारे में | Sankatharan",
    description: "Sankatharan — भारत का AI ज्योतिष मंच। हमारी टीम, मिशन और Vedic ज्योतिष के प्रति हमारी प्रतिबद्धता।",
  },
  "/refer": {
    title: "Refer करें और Earn करें | Sankatharan",
    description: "दोस्तों को Sankatharan Refer करें और दोनों को Reward पाएं। Referral Code share करें।",
  },
  "/privacy": {
    title: "Privacy Policy | Sankatharan",
    description: "Sankatharan की Privacy Policy — आपका डेटा सुरक्षित है। Phone, Kundli और Chat Data की Privacy।",
  },
  "/terms": {
    title: "Terms of Service | Sankatharan",
    description: "Sankatharan के Terms of Service — सेवा की शर्तें, उपयोग नीति और विवाद समाधान।",
  },
  "/login": {
    title: "Login — Sankatharan",
    description: "Sankatharan में Login करें — Phone OTP से। AI पंडित जी, Free Kundli, Panchang सब एक जगह।",
  },
  "/profile": {
    title: "मेरा Profile | Sankatharan",
    description: "अपनी Profile देखें — कुंडली, Wallet, सहेजे गए Upay और AI Chat History।",
  },
  "/wallet": {
    title: "Wallet — Balance और Transactions | Sankatharan",
    description: "Sankatharan Wallet — Balance देखें, Recharge करें और Transactions की History।",
  },
};

export function getRouteMeta(path: string): RouteMeta {
  // strip query string / hash
  const clean = path.split("?")[0].split("#")[0];
  // strip trailing slash (except root)
  const normalized = clean !== "/" ? clean.replace(/\/$/, "") : clean;
  return PAGE_META[normalized] ?? DEFAULT;
}

export function getCanonical(path: string): string {
  const clean = path.split("?")[0].split("#")[0];
  const normalized = clean !== "/" ? clean.replace(/\/$/, "") : "";
  return `${BASE}${normalized}`;
}
