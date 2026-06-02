import { useState } from "react";
import { useLocation } from "wouter";
import { ArrowLeft, ArrowRight, Clock } from "lucide-react";
import { useAuth } from "@/context/AuthContext";

// ─── Data ────────────────────────────────────────────────────────────────────
interface Article {
  emoji: string; title: string; excerpt: string;
  cat: string; catBg: string; catColor: string;
  time: string; content: string[];
}

const FEATURED: Article = {
  emoji: "🔯",
  title: "कुंडली क्या होती है? — शुरुआत से पूरी जानकारी",
  excerpt: "जन्म कुंडली — या जन्मपत्री — वैदिक ज्योतिष का आधार है। यह जन्म के समय ग्रहों की स्थिति का एक नक्शा होती है।",
  cat: "Featured", catBg: "#fbbf24", catColor: "#78350f",
  time: "5 मिनट",
  content: [
    "कुंडली — जिसे जन्मपत्री या जन्मकुंडली भी कहते हैं — वैदिक ज्योतिष का सबसे महत्वपूर्ण दस्तावेज़ है।",
    "जब कोई बच्चा जन्म लेता है, उस ठीक समय आकाश में सूर्य, चंद्रमा और अन्य ग्रह जिन स्थानों पर होते हैं — उनका चित्र ही कुंडली है।",
    "**कुंडली में 12 भाव (घर) होते हैं** — प्रत्येक भाव जीवन के एक पहलू को दर्शाता है:\n• पहला भाव — व्यक्तित्व\n• दूसरा भाव — धन\n• सातवाँ भाव — विवाह\n• दसवाँ भाव — करियर",
    "**नौ ग्रह** — सूर्य, चंद्रमा, मंगल, बुध, गुरु, शुक्र, शनि, राहु और केतु — इन भावों में विराजमान होते हैं।",
    "संकटहरण पर आप अपनी Vedic कुंडली मुफ़्त में बना सकते हैं — बस जन्म तिथि, समय और स्थान चाहिए।",
  ],
};

const ARTICLES: Article[] = [
  {
    emoji: "🌙",
    title: "राहुकाल में क्या नहीं करना चाहिए?",
    excerpt: "राहुकाल वह समय होता है जब राहु ग्रह का प्रभाव सबसे अधिक होता है...",
    cat: "पंचांग", catBg: "#fee2e2", catColor: "#b91c1c",
    time: "3 मिनट",
    content: [
      "राहुकाल प्रत्येक दिन 90 मिनट का वह समय होता है जब राहु ग्रह का प्रभाव सर्वाधिक होता है।",
      "इस काल में कोई नया शुभ कार्य — यात्रा, व्यापार, विवाह वार्ता — प्रारंभ नहीं करना चाहिए।",
      "**राहुकाल का समय हर दिन बदलता है:**\n• रविवार: शाम 4:30 – 6:00\n• सोमवार: सुबह 7:30 – 9:00\n• मंगलवार: दोपहर 3:00 – 4:30\n• बुधवार: दोपहर 12:00 – 1:30\n• गुरुवार: दोपहर 1:30 – 3:00\n• शुक्रवार: सुबह 10:30 – 12:00\n• शनिवार: सुबह 9:00 – 10:30",
      "आज का राहुकाल देखने के लिए संकटहरण का पंचांग सेक्शन देखें।",
    ],
  },
  {
    emoji: "🔴",
    title: "मंगल दोष क्या है और उपाय कैसे करें?",
    excerpt: "मंगल दोष तब होता है जब कुंडली में मंगल ग्रह 1, 2, 4, 7, 8 या 12वें भाव में हो...",
    cat: "उपाय", catBg: "#fff7ed", catColor: "#ea580c",
    time: "4 मिनट",
    content: [
      "मंगल दोष — जिसे कुज दोष या मांगलिक दोष भी कहते हैं — वैदिक ज्योतिष का एक महत्वपूर्ण योग है।",
      "यह दोष तब बनता है जब जन्म कुंडली में मंगल ग्रह 1, 2, 4, 7, 8 या 12वें भाव में स्थित हो।",
      "**मुख्य उपाय:**\n• मंगलवार का व्रत रखें\n• हनुमान जी की पूजा करें\n• लाल मूंगा धारण करें (ज्योतिषी की सलाह से)\n• मंगलवार को हनुमान चालीसा पढ़ें",
      "याद रखें — मंगल दोष को आधुनिक ज्योतिषी इतना घातक नहीं मानते। एक योग्य ज्योतिषी से परामर्श लें।",
    ],
  },
  {
    emoji: "💑",
    title: "कुंडली मिलान में 36 गुण क्यों जरूरी हैं?",
    excerpt: "विवाह से पहले कुंडली मिलान की परंपरा सदियों पुरानी है। जानें गुण मिलान का रहस्य...",
    cat: "विवाह", catBg: "#fdf4ff", catColor: "#7e22ce",
    time: "5 मिनट",
    content: [
      "36 गुण मिलान — अष्टकूट मिलान — वैदिक विवाह ज्योतिष की आधारशिला है।",
      "अष्टकूट में 8 कूट होते हैं जो वर-वधू की अनुकूलता के विभिन्न पहलुओं को मापते हैं।",
      "**8 कूट और उनके अंक:**\n• वर्ण — 1 अंक\n• वश्य — 2 अंक\n• तारा — 3 अंक\n• योनि — 4 अंक\n• ग्रह मैत्री — 5 अंक\n• गण — 6 अंक\n• भकूट — 7 अंक\n• नाड़ी — 8 अंक",
      "**18 से अधिक गुण** — विवाह योग्य। **24+ गुण** — उत्तम विवाह। **36 गुण** — आदर्श जोड़ी।",
      "संकटहरण पर ज्योतिषाचार्य से विस्तृत गुण मिलान करवाएं।",
    ],
  },
  {
    emoji: "🪐",
    title: "शनि साढ़ेसाती: 7.5 साल का असर और उपाय",
    excerpt: "शनि की साढ़ेसाती — यह नाम सुनते ही लोग घबरा जाते हैं। लेकिन सच क्या है?",
    cat: "ग्रह दोष", catBg: "#eff6ff", catColor: "#1e40af",
    time: "6 मिनट",
    content: [
      "शनि साढ़ेसाती तब शुरू होती है जब शनि ग्रह आपकी जन्म राशि से 12वीं राशि में आता है और 2वीं राशि से निकलने तक चलती है।",
      "शनि एक राशि में लगभग ढाई वर्ष रहता है — तीन राशियों × ढाई वर्ष = साढ़े सात वर्ष।",
      "**साढ़ेसाती के तीन चरण:**\n• पहला चरण — मानसिक परेशानी\n• दूसरा चरण (जन्म राशि) — सबसे कठिन\n• तीसरा चरण — स्थिरता की ओर",
      "**प्रभावी उपाय:**\n• शनिवार को काले तिल और सरसों के तेल का दान\n• शनि चालीसा का पाठ\n• पीपल के पेड़ को जल अर्पण\n• हनुमान जी की उपासना",
      "साढ़ेसाती सबके लिए समान नहीं होती — लग्न और ग्रह स्थिति के अनुसार प्रभाव बदलता है।",
    ],
  },
  {
    emoji: "🌞",
    title: "सूर्य को जल चढ़ाने का सही तरीका और मंत्र",
    excerpt: "प्रतिदिन सूर्य को जल चढ़ाना — यह सरल उपाय जीवन में बड़े परिवर्तन ला सकता है...",
    cat: "उपाय", catBg: "#fff7ed", catColor: "#ea580c",
    time: "3 मिनट",
    content: [
      "सूर्य देव को जल अर्पण — अर्घ्य — हिंदू धर्म की सबसे पुरानी और प्रभावशाली परंपराओं में से एक है।",
      "**सही विधि:**\n1. सूर्योदय के समय (6-7 बजे) उठें\n2. स्नान करें और स्वच्छ वस्त्र पहनें\n3. ताँबे के लोटे में जल, लाल फूल और लाल चंदन मिलाएं\n4. पूर्व दिशा में खड़े होकर धीरे-धीरे जल अर्पित करें\n5. जल की धारा के बीच सूर्य को देखें",
      "**मंत्र:** ॐ सूर्याय नमः — 12 बार जपें",
      "**लाभ:** आत्मविश्वास, स्वास्थ्य, नेतृत्व क्षमता और जीवन में ऊर्जा में वृद्धि होती है।",
    ],
  },
  {
    emoji: "🏠",
    title: "घर की उत्तर दिशा क्यों है सबसे शुभ?",
    excerpt: "वास्तु शास्त्र में उत्तर दिशा को कुबेर देव की दिशा माना जाता है...",
    cat: "वास्तु", catBg: "#f0fdf4", catColor: "#15803d",
    time: "4 मिनट",
    content: [
      "वास्तु शास्त्र — प्राचीन भारतीय स्थापत्य विज्ञान — दिशाओं की ऊर्जा और उनके प्रभाव पर आधारित है।",
      "उत्तर दिशा को **कुबेर देव** की दिशा माना गया है — कुबेर धन और समृद्धि के देवता हैं।",
      "**उत्तर दिशा के वास्तु नियम:**\n• तिजोरी/धन उत्तर में रखें (उत्तर की ओर मुँह)\n• उत्तर में बड़ी खिड़कियाँ शुभ\n• उत्तर दिशा भारी सामान से खाली रखें\n• बेडरूम उत्तर में न बनाएं",
      "**दिशाओं के देवता:**\n• उत्तर — कुबेर (धन)\n• पूर्व — सूर्य (ऊर्जा)\n• दक्षिण — यम (अनुशासन)\n• पश्चिम — वरुण (जल)",
      "वास्तु परामर्श के लिए संकटहरण पर विशेषज्ञ से बात करें।",
    ],
  },
  {
    emoji: "💍",
    title: "विवाह मुहूर्त 2026 — शुभ तिथियाँ और नियम",
    excerpt: "2026 में विवाह की योजना है? जानें कौन-से महीने और तिथियाँ सबसे शुभ हैं...",
    cat: "विवाह", catBg: "#fdf4ff", catColor: "#7e22ce",
    time: "4 मिनट",
    content: [
      "विवाह मुहूर्त वह शुभ समय होता है जब ग्रह-नक्षत्र की स्थिति दांपत्य जीवन के लिए सर्वोत्तम होती है।",
      "**2026 के प्रमुख विवाह मुहूर्त माह:**\n• जनवरी — 15 से 28 जनवरी\n• फरवरी — 2 से 22 फरवरी\n• अप्रैल — 18 से 30 अप्रैल\n• नवम्बर — 15 से 30 नवम्बर\n• दिसम्बर — 1 से 15 दिसम्बर",
      "**मुहूर्त देखते समय ध्यान रखें:**\n• लग्न शुद्धि — विवाह लग्न में पाप ग्रह न हों\n• सप्तमेश बलवान हो\n• चंद्रमा शुभ नक्षत्र में हो\n• राहुकाल और भद्रा से बचें",
      "**अमंगल समय:**\n• अधिकमास में विवाह वर्जित\n• श्राद्ध पक्ष में विवाह न करें\n• शनि और राहु एक ही राशि में हों तो विशेष सावधानी",
      "व्यक्तिगत मुहूर्त निकालने के लिए संकटहरण पर ज्योतिषाचार्य से परामर्श लें।",
    ],
  },
  {
    emoji: "🪐",
    title: "नवग्रह — नौ ग्रहों के मंत्र और उपाय",
    excerpt: "हर ग्रह का अपना मंत्र, रत्न और उपाय है। जानें कौन-सा ग्रह क्या असर करता है...",
    cat: "ग्रह दोष", catBg: "#eff6ff", catColor: "#1e40af",
    time: "5 मिनट",
    content: [
      "वैदिक ज्योतिष में नौ ग्रह (नवग्रह) हमारे जीवन के हर पहलू को प्रभावित करते हैं।",
      "**नवग्रह और उनके मंत्र:**\n• सूर्य — ॐ सूर्याय नमः (रविवार)\n• चंद्र — ॐ सोमाय नमः (सोमवार)\n• मंगल — ॐ मंगलाय नमः (मंगलवार)\n• बुध — ॐ बुधाय नमः (बुधवार)\n• गुरु — ॐ गुरवे नमः (गुरुवार)\n• शुक्र — ॐ शुक्राय नमः (शुक्रवार)\n• शनि — ॐ शनैश्चराय नमः (शनिवार)\n• राहु — ॐ रां राहवे नमः\n• केतु — ॐ कें केतवे नमः",
      "**नवग्रह शांति के उपाय:**\n• प्रत्येक ग्रह के दिन उस ग्रह का मंत्र जपें\n• संबंधित देवता की पूजा करें\n• ग्रह के रंग के वस्त्र पहनें\n• ग्रह की धातु या रत्न धारण करें",
      "नवग्रह पूजा और जप के लिए AI आचार्य से मार्गदर्शन लें।",
    ],
  },
  {
    emoji: "💎",
    title: "राशि के अनुसार रत्न — कौन-सा पत्थर पहनें?",
    excerpt: "सही रत्न ग्रहों की ऊर्जा को संतुलित करता है। जानें अपनी राशि का रत्न...",
    cat: "रत्न", catBg: "#f5f3ff", catColor: "#6d28d9",
    time: "4 मिनट",
    content: [
      "रत्न चिकित्सा — जेमोलॉजी — वैदिक ज्योतिष का एक महत्वपूर्ण अंग है। रत्न ग्रहों की ऊर्जा के वाहक होते हैं।",
      "**राशि और उनके रत्न:**\n• मेष / वृश्चिक — मूंगा (Red Coral)\n• वृषभ / तुला — हीरा (Diamond)\n• मिथुन / कन्या — पन्ना (Emerald)\n• कर्क — मोती (Pearl)\n• सिंह — माणिक (Ruby)\n• धनु / मीन — पुखराज (Yellow Sapphire)\n• मकर / कुम्भ — नीलम (Blue Sapphire)",
      "**रत्न पहनने के नियम:**\n• ज्योतिषी की सलाह के बिना रत्न न पहनें\n• असली और प्रमाणित रत्न ही पहनें\n• रत्न त्वचा से स्पर्श करना चाहिए\n• निर्धारित दिन और मंत्र के साथ धारण करें",
      "**सावधानी:** नीलम और राहु के रत्न बिना विशेषज्ञ परामर्श के न पहनें — इनका प्रभाव तीव्र होता है।",
      "अपनी कुंडली के अनुसार सही रत्न जानने के लिए संकटहरण पर परामर्श लें।",
    ],
  },
  {
    emoji: "❤️",
    title: "प्रेम विवाह और ज्योतिष — क्या कुंडली में दिखता है?",
    excerpt: "क्या कुंडली में प्रेम विवाह के योग होते हैं? जानें किन ग्रहों का क्या असर है...",
    cat: "विवाह", catBg: "#fdf4ff", catColor: "#7e22ce",
    time: "4 मिनट",
    content: [
      "वैदिक ज्योतिष में कुंडली के कई योग प्रेम विवाह की संभावना को दर्शाते हैं।",
      "**प्रेम विवाह के प्रमुख योग:**\n• पंचमेश और सप्तमेश का संबंध\n• शुक्र और मंगल की युति\n• सप्तम भाव में राहु या केतु\n• पंचम भाव में शुक्र की स्थिति",
      "**ग्रहों का प्रेम पर प्रभाव:**\n• शुक्र — प्रेम और आकर्षण का कारक\n• मंगल — जोश और साहस\n• चंद्र — भावनाएं और संवेदनशीलता\n• राहु — अपरंपरागत प्रेम संबंध",
      "**परिवार की स्वीकृति के उपाय:**\n• प्रत्येक शुक्रवार को माँ लक्ष्मी की पूजा\n• शुक्र के मंत्र का जप — ॐ शुक्राय नमः\n• माता-पिता के चरण स्पर्श और आशीर्वाद",
      "प्रेम विवाह की कुंडली मिलान के लिए AI आचार्य से परामर्श करें।",
    ],
  },
  {
    emoji: "💰",
    title: "कुंडली में धन योग — कैसे पहचानें?",
    excerpt: "कुंडली में धन योग देखकर जाना जा सकता है कि व्यक्ति को धन कहाँ से मिलेगा...",
    cat: "धन", catBg: "#fefce8", catColor: "#a16207",
    time: "5 मिनट",
    content: [
      "कुंडली में धन के कारक मुख्यतः दूसरा भाव (धन भाव) और ग्यारहवाँ भाव (लाभ भाव) होते हैं।",
      "**प्रमुख धन योग:**\n• लक्ष्मी योग — लग्नेश बलवान और नवमेश केंद्र-त्रिकोण में\n• धन योग — द्वितीयेश और एकादशेश का संबंध\n• राजयोग — केंद्राधिपति और त्रिकोणाधिपति का योग\n• महालक्ष्मी योग — शुक्र नवम भाव में",
      "**धन के ग्रह:**\n• गुरु (बृहस्पति) — सर्वश्रेष्ठ धन कारक\n• शुक्र — भोग और वैभव\n• बुध — व्यापार और वाणिज्य\n• सूर्य — सरकारी धन",
      "**धन वृद्धि के उपाय:**\n• गुरुवार को गुरु का मंत्र — ॐ गुरवे नमः\n• घर में उत्तर दिशा में धन रखें\n• माँ लक्ष्मी की नियमित पूजा\n• पीपल के पेड़ में जल",
      "अपनी कुंडली में धन योग जानने के लिए संकटहरण पर वैदिक कुंडली बनाएं।",
    ],
  },
  {
    emoji: "🌑",
    title: "सूर्य ग्रहण और चंद्र ग्रहण — क्या करें, क्या न करें",
    excerpt: "ग्रहण काल में किए गए कार्यों का फल कई गुना होता है — जानें सही और गलत क्या है...",
    cat: "पंचांग", catBg: "#fee2e2", catColor: "#b91c1c",
    time: "4 मिनट",
    content: [
      "ग्रहण — सूर्य या चंद्र ग्रहण — वैदिक ज्योतिष में अत्यंत महत्वपूर्ण खगोलीय घटनाएं हैं।",
      "**ग्रहण काल में क्या करें:**\n• मंत्र जप और ध्यान\n• देव पूजन\n• दान-पुण्य (ग्रहण काल में दान का फल अनेक गुना)\n• ग्रहण मोक्ष के बाद स्नान",
      "**ग्रहण काल में क्या न करें:**\n• भोजन न करें (विशेषतः गर्भवती महिलाएं)\n• तेज़ धार हथियार का प्रयोग न करें\n• नया काम शुरू न करें\n• सोएं नहीं",
      "**सूतक काल:**\n• सूर्य ग्रहण सूतक — 12 घंटे पहले\n• चंद्र ग्रहण सूतक — 9 घंटे पहले\n• सूतक में मंदिर के कपाट बंद रहते हैं",
      "ग्रहण के प्रभाव से बचाव के उपाय AI आचार्य से जानें।",
    ],
  },
  {
    emoji: "🏡",
    title: "गृह प्रवेश मुहूर्त 2026 — शुभ दिन और विधि",
    excerpt: "नए घर में प्रवेश शुभ मुहूर्त में करना अत्यंत महत्वपूर्ण है — जानें पूरी विधि...",
    cat: "मुहूर्त", catBg: "#f0fdf4", catColor: "#15803d",
    time: "4 मिनट",
    content: [
      "गृह प्रवेश — वास्तु प्रवेश — एक महत्वपूर्ण संस्कार है। सही मुहूर्त में प्रवेश घर में सुख-शांति और समृद्धि लाता है।",
      "**2026 में शुभ गृह प्रवेश माह:**\n• जनवरी 13 से 21\n• फरवरी 5 से 18\n• मार्च 14 से 31\n• अप्रैल 2 से 12\n• अक्टूबर 20 से 31\n• नवम्बर 1 से 20",
      "**गृह प्रवेश विधि:**\n• प्रवेश से पहले घर की शुद्धि — गंगाजल छिड़काव\n• नवग्रह पूजा और वास्तु शांति\n• गाय, बछड़े और ब्राह्मण के साथ प्रवेश\n• दाहिने पाँव से घर में प्रवेश\n• गृह प्रवेश के दिन नया अन्न पकाएं",
      "**वर्जित समय:**\n• सूर्य ग्रहण, चंद्र ग्रहण के दिन\n• श्राद्ध पक्ष में\n• विधवा स्त्री से भरे घर में प्रवेश न कराएं",
      "व्यक्तिगत गृह प्रवेश मुहूर्त के लिए संकटहरण के ज्योतिषाचार्य से परामर्श करें।",
    ],
  },
  {
    emoji: "⚡",
    title: "अभिजित मुहूर्त — दिन का सर्वश्रेष्ठ समय",
    excerpt: "अभिजित मुहूर्त वह 48 मिनट का समय है जब हर काम शुरू करना शुभ होता है...",
    cat: "पंचांग", catBg: "#fee2e2", catColor: "#b91c1c",
    time: "3 मिनट",
    content: [
      "अभिजित मुहूर्त — दोपहर का वह विशेष समय जब सूर्य सर्वोच्च स्थिति में होता है — अत्यंत शुभ माना जाता है।",
      "**अभिजित मुहूर्त का समय:**\nदोपहर 12 बजे से पहले और बाद के 24-24 मिनट — कुल लगभग 48 मिनट। यह स्थान और तिथि के अनुसार थोड़ा बदलता है।",
      "**अभिजित मुहूर्त में क्या करें:**\n• नई नौकरी शुरू करना\n• व्यापार का पहला लेन-देन\n• महत्वपूर्ण निर्णय लेना\n• यात्रा शुरू करना\n• बड़ी खरीदारी",
      "**विशेष:** बुधवार को अभिजित मुहूर्त नहीं होता — इस दिन यह मुहूर्त वर्जित माना जाता है।",
      "आज के अभिजित मुहूर्त की सटीक जानकारी संकटहरण पंचांग में देखें।",
    ],
  },
  {
    emoji: "🪐",
    title: "शनि की ढैया (अढ़ैया) — 2.5 साल का असर और बचाव",
    excerpt: "साढ़ेसाती के अलावा शनि की ढैया भी महत्वपूर्ण है। जानें कब, कैसे और क्या करें...",
    cat: "ग्रह दोष", catBg: "#eff6ff", catColor: "#1e40af",
    time: "4 मिनट",
    content: [
      "शनि की ढैया — या अढ़ैया — तब आती है जब शनि आपकी जन्म राशि से चौथी या आठवीं राशि में आता है।",
      "शनि एक राशि में ढाई वर्ष रहता है — इसीलिए इसे 'ढैया' कहते हैं।",
      "**ढैया के प्रभाव:**\n• चतुर्थ ढैया — घर, वाहन, माता पर असर\n• अष्टम ढैया — स्वास्थ्य, आयु, धन पर असर",
      "**ढैया के उपाय:**\n• शनिवार को शनिदेव को सरसों का तेल चढ़ाएं\n• काले तिल का दान\n• शनि चालीसा पाठ\n• पीपल में जल और तिल\n• गरीबों को काला कंबल दान",
      "**महत्वपूर्ण:** ढैया साढ़ेसाती से कम प्रभावशाली होती है, लेकिन सतर्कता जरूरी है।",
      "अपनी ढैया की स्थिति AI आचार्य से जानें।",
    ],
  },
];


// ─── Article Content Renderer ────────────────────────────────────────────────
function ArticleReader({ article, onBack }: { article: Article; onBack: () => void }) {
  return (
    <div>
      <button onClick={onBack}
        style={{ display: "flex", alignItems: "center", gap: 6, background: "none", border: "none",
          cursor: "pointer", color: "#7f1d1d", marginBottom: 16, padding: 0 }}>
        <ArrowLeft className="w-4 h-4" />
        <span className="hindi-body" style={{ fontSize: 13, fontWeight: 600 }}>वापस जाएं</span>
      </button>

      {/* Article header */}
      <div style={{ background: "linear-gradient(135deg,#7f1d1d,#ea580c)",
        borderRadius: 20, padding: 20, marginBottom: 16, position: "relative", overflow: "hidden" }}>
        <div style={{ position: "absolute", right: 12, bottom: 8,
          fontSize: 56, opacity: 0.15 }}>{article.emoji}</div>
        <span style={{ background: article.catBg, color: article.catColor,
          fontSize: 10, fontWeight: 700, padding: "3px 10px", borderRadius: 99,
          display: "inline-block", marginBottom: 10 }}>{article.cat}</span>
        <h1 className="hindi-title" style={{ color: "#fff", fontSize: 17,
          fontWeight: 700, lineHeight: 1.4, marginBottom: 8 }}>{article.title}</h1>
        <div style={{ display: "flex", alignItems: "center", gap: 6,
          color: "rgba(255,255,255,0.7)", fontSize: 11 }}>
          <Clock className="w-3 h-3" /> {article.time} पढ़ें
        </div>
      </div>

      {/* Article body */}
      <div style={{ background: "#fff", borderRadius: 20, padding: 20,
        border: "1px solid rgba(185,28,28,0.08)", boxShadow: "0 2px 16px rgba(180,60,0,0.08)",
        marginBottom: 16 }}>
        {article.content.map((para, i) => {
          const isBold = para.startsWith("**");
          const lines = para.split("\n");
          return (
            <div key={i} style={{ marginBottom: 16 }}>
              {lines.map((line, j) => {
                const isHeading = line.startsWith("**") && line.endsWith("**");
                const isBullet = line.startsWith("•");
                const text = line.replace(/\*\*/g, "");
                return (
                  <div key={j} style={{
                    fontSize: isHeading ? 13 : 13,
                    fontWeight: isHeading ? 700 : 400,
                    color: isHeading ? "#7f1d1d" : isBullet ? "#4b5563" : "#374151",
                    lineHeight: 1.8,
                    paddingLeft: isBullet ? 8 : 0,
                    marginTop: isBullet ? 2 : 0,
                  }} className="hindi-body">{text}</div>
                );
              })}
              {i < article.content.length - 1 && !isBold && (
                <div style={{ height: 1, background: "rgba(185,28,28,0.06)", marginTop: 16 }} />
              )}
            </div>
          );
        })}
      </div>

      {/* CTA */}
      <div style={{ background: "linear-gradient(135deg,#fff7ed,#fef3c7)",
        borderRadius: 20, padding: 16, border: "1px solid rgba(185,28,28,0.12)" }}>
        <div className="hindi-title" style={{ color: "#7f1d1d", fontSize: 14,
          fontWeight: 700, marginBottom: 6 }}>🔮 अपनी कुंडली से जानें</div>
        <div className="hindi-body" style={{ fontSize: 12, color: "#6b7280", marginBottom: 12 }}>
          AI आचार्य आपकी व्यक्तिगत स्थिति के अनुसार सलाह देंगे
        </div>
        <a href="/?chat=1"
          style={{ display: "block", textAlign: "center", padding: "12px 0",
            background: "linear-gradient(135deg,#7f1d1d,#ea580c)", borderRadius: 12,
            color: "#fff", fontWeight: 700, fontSize: 13, textDecoration: "none" }}
          className="hindi-title">
          🤖 AI आचार्य से पूछें — मुफ्त
        </a>
      </div>
    </div>
  );
}

// ─── Main Page ────────────────────────────────────────────────────────────────
export default function Gyan() {
  const [, navigate] = useLocation();
  const { user } = useAuth();
  const [open, setOpen] = useState<Article | null>(null);

  const NAV = [
    { id: "home",     label: "होम",      icon: "🏠", action: () => navigate("/") },
    { id: "chat",     label: "AI",        icon: "🤖", action: () => navigate("/?chat=1") },
    { id: "kundli",   label: "कुंडली",   icon: "⭐", action: () => navigate("/horoscope") },
    { id: "panchang", label: "पंचांग",   icon: "📅", action: () => navigate("/panchang") },
    { id: "upay",     label: "उपाय",     icon: "🌿", action: () => navigate("/upay") },
    { id: "profile",  label: "प्रोफाइल", icon: "👤", action: () => navigate(user ? "/profile" : "/login") },
  ];

  return (
    <div className="min-h-screen" style={{ background: "#fff7ed", paddingBottom: 90 }}>
      <div className="w-full max-w-lg mx-auto">

        {/* Header */}
        <header style={{ position: "sticky", top: 0, zIndex: 100, background: "#fff",
          borderBottom: "1px solid rgba(185,28,28,0.1)",
          boxShadow: "0 2px 8px rgba(180,60,0,0.06)" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "12px 16px" }}>
            <button onClick={() => open ? setOpen(null) : navigate("/")}
              style={{ background: "none", border: "none", cursor: "pointer", color: "#7f1d1d", padding: 0 }}>
              <ArrowLeft className="w-5 h-5" />
            </button>
            <div>
              <div className="hindi-title" style={{ color: "#7f1d1d", fontWeight: 700, fontSize: 15 }}>
                {open ? open.title.substring(0, 28) + "…" : "ज्ञान केंद्र"}
              </div>
              <div style={{ fontSize: 9, color: "#ea580c", textTransform: "uppercase", fontWeight: 600 }}>
                {open ? `${open.time} पढ़ें` : "Articles & Guides"}
              </div>
            </div>
          </div>
        </header>

        <div style={{ padding: 16 }}>
          {open ? (
            <ArticleReader article={open} onBack={() => setOpen(null)} />
          ) : (
            <>
              {/* Featured */}
              <div onClick={() => setOpen(FEATURED)}
                style={{ background: "#fff", borderRadius: 20, overflow: "hidden",
                  border: "1px solid rgba(185,28,28,0.08)",
                  boxShadow: "0 2px 16px rgba(180,60,0,0.08)",
                  cursor: "pointer", marginBottom: 14,
                  transition: "transform .2s, box-shadow .2s" }}
                onMouseEnter={e => { e.currentTarget.style.transform = "translateY(-3px)"; e.currentTarget.style.boxShadow = "0 8px 24px rgba(180,60,0,0.15)"; }}
                onMouseLeave={e => { e.currentTarget.style.transform = ""; e.currentTarget.style.boxShadow = "0 2px 16px rgba(180,60,0,0.08)"; }}>
                <div style={{ background: "linear-gradient(135deg,#7f1d1d,#ea580c)",
                  padding: 20, position: "relative", overflow: "hidden" }}>
                  <div style={{ position: "absolute", right: 12, bottom: 8,
                    fontSize: 48, opacity: 0.2 }}>🔯</div>
                  <span style={{ background: "#fbbf24", color: "#78350f", fontSize: 10,
                    fontWeight: 700, padding: "3px 10px", borderRadius: 99,
                    display: "inline-block", marginBottom: 8 }}>Featured</span>
                  <h2 className="hindi-title" style={{ color: "#fff", fontSize: 17,
                    fontWeight: 700, marginBottom: 4, lineHeight: 1.3 }}>
                    {FEATURED.title}
                  </h2>
                  <div style={{ display: "flex", alignItems: "center", gap: 6,
                    color: "rgba(255,255,255,0.8)", fontSize: 12 }}>
                    <Clock className="w-3 h-3" /> {FEATURED.time} पढ़ें · ज्योतिष
                  </div>
                </div>
              </div>

              {/* Category counts */}
              <div style={{ display: "flex", gap: 8, overflowX: "auto",
                scrollbarWidth: "none", paddingBottom: 4, marginBottom: 14 }}>
                {[
                  { label: "सभी", count: ARTICLES.length + 1, active: true },
                  { label: "विवाह", count: 2 },
                  { label: "ग्रह दोष", count: 3 },
                  { label: "उपाय", count: 2 },
                  { label: "वास्तु", count: 1 },
                  { label: "रत्न", count: 1 },
                  { label: "पंचांग", count: 3 },
                ].map(c => (
                  <div key={c.label} style={{ flexShrink: 0, padding: "6px 14px",
                    borderRadius: 99, fontSize: 11, fontWeight: 600,
                    background: c.active ? "linear-gradient(135deg,#7f1d1d,#b91c1c)" : "#fff",
                    color: c.active ? "#fff" : "#7f1d1d",
                    border: c.active ? "none" : "1.5px solid rgba(185,28,28,0.2)" }}
                    className="hindi-body">
                    {c.label} ({c.count})
                  </div>
                ))}
              </div>

              {/* Article list */}
              <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                {ARTICLES.map((a, i) => (
                  <div key={i} onClick={() => setOpen(a)}
                    style={{ background: "#fff", borderRadius: 20, overflow: "hidden",
                      border: "1px solid rgba(185,28,28,0.08)",
                      boxShadow: "0 2px 16px rgba(180,60,0,0.08)",
                      cursor: "pointer", transition: "transform .2s, box-shadow .2s" }}
                    onMouseEnter={e => { e.currentTarget.style.transform = "translateY(-3px)"; e.currentTarget.style.boxShadow = "0 8px 24px rgba(180,60,0,0.15)"; }}
                    onMouseLeave={e => { e.currentTarget.style.transform = ""; e.currentTarget.style.boxShadow = "0 2px 16px rgba(180,60,0,0.08)"; }}>
                    <div style={{ padding: 14 }}>
                      <div style={{ display: "flex", alignItems: "flex-start", gap: 12 }}>
                        <div style={{ width: 56, height: 56, borderRadius: 14, flexShrink: 0,
                          background: "linear-gradient(135deg,#fff7ed,#fde68a)",
                          display: "flex", alignItems: "center", justifyContent: "center",
                          fontSize: 26 }}>{a.emoji}</div>
                        <div style={{ flex: 1, minWidth: 0 }}>
                          <span style={{ background: a.catBg, color: a.catColor,
                            fontSize: 10, fontWeight: 700, padding: "3px 10px",
                            borderRadius: 99, display: "inline-block", marginBottom: 6 }}>
                            {a.cat}
                          </span>
                          <h3 className="hindi-title" style={{ color: "#7f1d1d", fontSize: 13,
                            fontWeight: 700, lineHeight: 1.4, marginBottom: 4 }}>{a.title}</h3>
                          <p className="hindi-body" style={{ fontSize: 11, color: "#6b7280",
                            lineHeight: 1.5 }}>{a.excerpt.substring(0, 80)}…</p>
                          <div style={{ display: "flex", alignItems: "center",
                            justifyContent: "space-between", marginTop: 8 }}>
                            <span style={{ fontSize: 10, color: "#9ca3af",
                              display: "flex", alignItems: "center", gap: 4 }}>
                              <Clock className="w-3 h-3" /> {a.time} पढ़ें
                            </span>
                            <span style={{ fontSize: 11, color: "#ea580c", fontWeight: 600,
                              display: "flex", alignItems: "center", gap: 2 }}>
                              पढ़ें <ArrowRight className="w-3 h-3" />
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>

        {/* Bottom Nav */}
        <nav style={{ position: "fixed", bottom: 0, left: 0, right: 0, background: "#fff",
          borderTop: "1px solid rgba(185,28,28,0.1)", zIndex: 100,
          boxShadow: "0 -4px 20px rgba(180,60,0,0.1)", maxWidth: 500, margin: "0 auto" }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-around", padding: "6px 4px" }}>
            {NAV.map(({ id, label, icon, action }) => (
              <button key={id} onClick={action}
                style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 2,
                  padding: "6px 10px", borderRadius: 12, border: "none", cursor: "pointer",
                  background: "transparent" }}>
                <span style={{ fontSize: 18 }}>{icon}</span>
                <span className="hindi-body" style={{ fontSize: 10, color: "#9ca3af" }}>{label}</span>
              </button>
            ))}
          </div>
        </nav>
      </div>
    </div>
  );
}
