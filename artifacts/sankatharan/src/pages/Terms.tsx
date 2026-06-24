import { useLocation } from "wouter";
import { ArrowLeft, Scale, ShieldCheck, AlertTriangle, Phone, Mail, MapPin, BookOpen, CreditCard, Lock, UserCheck, Gavel, HelpCircle } from "lucide-react";
import { useLang } from "../hooks/useLang";

const EFFECTIVE_DATE = "June 2026";
const COMPANY_NAME = "Sankatharan Digital Services";
const COMPANY_ADDRESS = "भारत";
const GRIEVANCE_EMAIL = "sankatharan.jyotishi@gmail.com";
const LEGAL_EMAIL = "sankatharan.jyotishi@gmail.com";
const SUPPORT_EMAIL = "sankatharan.jyotishi@gmail.com";
const GRIEVANCE_OFFICER = "संकटहरण शिकायत अधिकारी";
const RESPONSE_TIME_DAYS = 15;

interface Section {
  id: string;
  icon: React.ReactNode;
  titleHi: string;
  titleEn: string;
  content: Array<{ hi: string; en?: string; isWarning?: boolean; isBold?: boolean }>;
}

const SECTIONS: Section[] = [
  {
    id: "acceptance",
    icon: <Scale size={15} />,
    titleHi: "1. शर्तों की स्वीकृति",
    titleEn: "Acceptance of Terms",
    content: [
      {
        hi: "संकटहरण प्लेटफॉर्म (\"सेवा\") का उपयोग करके, ऐप डाउनलोड करके, या अकाउंट बनाकर आप इन उपयोग की शर्तों ('शर्तें') से कानूनी रूप से बाध्य होने के लिए सहमत हैं।",
        en: "By accessing or using the Sankatharan platform ('Service'), downloading the app, or creating an account, you agree to be legally bound by these Terms of Use ('Terms').",
      },
      {
        hi: "यदि आप इन शर्तों से सहमत नहीं हैं तो कृपया इस सेवा का उपयोग न करें।",
        en: "If you do not agree to these Terms, please do not use this Service.",
      },
      {
        hi: "ये शर्तें भारतीय अनुबंध अधिनियम, 1872 ('Indian Contract Act, 1872') के अंतर्गत एक वैध और बाध्यकारी अनुबंध बनाती हैं।",
        en: "These Terms constitute a valid and binding contract under the Indian Contract Act, 1872.",
      },
      {
        hi: "नाबालिगों (18 वर्ष से कम) के लिए माता-पिता या कानूनी अभिभावक की सहमति आवश्यक है। सेवा का उपयोग करने की न्यूनतम आयु 13 वर्ष है।",
        en: "Minors under 18 require consent of a parent or legal guardian. Minimum age to use the Service is 13 years.",
      },
    ],
  },
  {
    id: "definitions",
    icon: <BookOpen size={15} />,
    titleHi: "2. परिभाषाएं",
    titleEn: "Definitions",
    content: [
      { hi: "\"हम\", \"हमारी\", \"कंपनी\" — Sankatharan Digital Services और उसके अधिकृत प्रतिनिधि।", en: '"We", "Our", "Company" — Sankatharan Digital Services and its authorised representatives.' },
      { hi: "\"उपयोगकर्ता\", \"आप\" — कोई भी व्यक्ति जो सेवा का उपयोग करता है।", en: '"User", "You" — any person who accesses or uses the Service.' },
      { hi: "\"AI आचार्य\" — कंपनी द्वारा संचालित कृत्रिम बुद्धिमत्ता-आधारित ज्योतिष परामर्श प्रणाली।", en: '"AI Acharya" — the AI-powered Vedic astrology guidance system operated by the Company.' },
      { hi: "\"सामग्री\" — ऐप में प्रदर्शित सभी text, image, audio, video, कुंडली, राशिफल और ज्योतिष जानकारी।", en: '"Content" — all text, images, audio, video, kundli, horoscope, and astrology information displayed on the app.' },
      { hi: "\"प्रीमियम सेवाएं\" — शुल्क-आधारित परामर्श, वॉलेट रीचार्ज, विशेषज्ञ सत्र और सदस्यता योजनाएं।", en: '"Premium Services" — paid consultations, wallet recharges, expert sessions, and subscription plans.' },
    ],
  },
  {
    id: "services",
    icon: <ShieldCheck size={15} />,
    titleHi: "3. सेवाओं का विवरण",
    titleEn: "Description of Services",
    content: [
      { hi: "संकटहरण निम्नलिखित सेवाएं प्रदान करता है: AI-आधारित वैदिक ज्योतिष परामर्श, जन्म कुंडली, राशिफल, पंचांग, गुण मिलान, उपाय (टोटके), पूजा विधि मार्गदर्शन, AI आचार्य वॉयस और विशेषज्ञ ज्योतिषाचार्यों से परामर्श।" },
      { hi: "यह सेवा 'Information Technology Act, 2000' और 'Information Technology (Intermediary Guidelines and Digital Media Ethics Code) Rules, 2021' के अंतर्गत एक ऑनलाइन प्लेटफॉर्म के रूप में संचालित होती है।" },
      { hi: "कंपनी किसी भी समय बिना पूर्व सूचना के सेवाओं को संशोधित, निलंबित या बंद कर सकती है। हम इसके लिए उत्तरदायी नहीं होंगे।" },
      { hi: "सेवाओं की उपलब्धता भारतीय क्षेत्राधिकार में है। विदेश से उपयोग पर स्थानीय कानून लागू हो सकते हैं।" },
    ],
  },
  {
    id: "disclaimer",
    icon: <AlertTriangle size={15} />,
    titleHi: "4. ज्योतिष अस्वीकरण — अत्यंत महत्वपूर्ण",
    titleEn: "Astrology Disclaimer — CRITICAL",
    content: [
      {
        hi: "⚠️ संकटहरण पर दी गई सभी ज्योतिष, वास्तु, अंकज्योतिष, टैरो, हस्तरेखा और AI आचार्य की सलाह पूरी तरह से मनोरंजन, आध्यात्मिक मार्गदर्शन और सांस्कृतिक परंपरा के उद्देश्य से है।",
        en: "⚠️ All astrology, vastu, numerology, tarot, palmistry, and AI Acharya advice on Sankatharan is purely for entertainment, spiritual guidance, and cultural tradition.",
        isWarning: true,
        isBold: true,
      },
      {
        hi: "⚠️ ज्योतिष एक विश्वास-आधारित प्रथा है। इसकी भविष्यवाणियां वैज्ञानिक रूप से सिद्ध नहीं हैं और परिणामों की कोई गारंटी नहीं है।",
        isWarning: true,
      },
      {
        hi: "⚠️ AI आचार्य की सलाह किसी लाइसेंसप्राप्त चिकित्सक, वकील, मनोवैज्ञानिक, वित्तीय सलाहकार या किसी अन्य पेशेवर विशेषज्ञ की सलाह का विकल्प नहीं है।",
        en: "⚠️ AI Acharya's advice is NOT a substitute for advice from licensed medical, legal, psychological, or financial professionals.",
        isWarning: true,
      },
      { hi: "⚠️ स्वास्थ्य संबंधी समस्याओं के लिए कृपया पंजीकृत चिकित्सक से मिलें। कानूनी विवादों के लिए योग्य अधिवक्ता से परामर्श करें।", isWarning: true },
      { hi: "⚠️ ज्योतिष परामर्श के आधार पर लिए गए किसी भी निर्णय (वित्तीय निवेश, विवाह, नौकरी परिवर्तन, चिकित्सा उपचार आदि) के परिणामों के लिए Sankatharan किसी भी रूप में उत्तरदायी नहीं है।", isWarning: true },
      { hi: "यह सेवा Consumer Protection Act, 2019 की धारा 2(47) के अंतर्गत 'unfair trade practice' में नहीं आती क्योंकि इसकी सीमाएं स्पष्ट रूप से बताई गई हैं।" },
    ],
  },
  {
    id: "eligibility",
    icon: <UserCheck size={15} />,
    titleHi: "5. पात्रता और पंजीकरण",
    titleEn: "Eligibility & Registration",
    content: [
      { hi: "इस सेवा का उपयोग करने के लिए आपकी आयु 18 वर्ष या उससे अधिक होनी चाहिए (Indian Contract Act, 1872 की धारा 11 के अनुसार — 'सक्षम पक्ष')। 13-17 वर्ष के बच्चे माता-पिता की सहमति से उपयोग कर सकते हैं।" },
      { hi: "OTP-आधारित मोबाइल सत्यापन के माध्यम से पंजीकरण होता है। आप एक वैध भारतीय मोबाइल नंबर से एक अकाउंट बना सकते हैं।" },
      { hi: "आप अपने अकाउंट की सुरक्षा के लिए जिम्मेदार हैं। अकाउंट साझा न करें।" },
      { hi: "झूठी या भ्रामक जानकारी देकर अकाउंट बनाना 'Information Technology Act, 2000' की धारा 66C के अंतर्गत दंडनीय है।" },
      { hi: "कंपनी बिना कारण बताए किसी भी अकाउंट को निलंबित या बंद कर सकती है यदि इन शर्तों का उल्लंघन पाया जाए।" },
    ],
  },
  {
    id: "prohibited",
    icon: <AlertTriangle size={15} />,
    titleHi: "6. निषिद्ध गतिविधियां",
    titleEn: "Prohibited Activities",
    content: [
      { hi: "❌ दूसरे उपयोगकर्ताओं या ज्योतिषाचार्यों को परेशान करना, धमकाना या नुकसान पहुंचाना (IPC धारा 503, 506 और IT Act धारा 67 के अंतर्गत दंडनीय)।" },
      { hi: "❌ अश्लील, घृणास्पद, धार्मिक रूप से आपत्तिजनक या बच्चों के लिए हानिकारक सामग्री अपलोड करना (IT Act 2000 की धारा 67, 67A, 67B)।" },
      { hi: "❌ Bots, scrapers, automated tools या reverse engineering के माध्यम से सेवा का दुरुपयोग।" },
      { hi: "❌ कंपनी की बौद्धिक संपदा का उल्लंघन (Copyright Act, 1957 के अंतर्गत दंडनीय)।" },
      { hi: "❌ किसी दूसरे व्यक्ति का प्रतिरूपण (impersonation) करना या झूठी पहचान बनाना।" },
      { hi: "❌ सेवा के माध्यम से धोखाधड़ी, money laundering या किसी भी अवैध गतिविधि में संलग्न होना।" },
      { hi: "❌ ऐसी भविष्यवाणियां या उपाय मांगना जो किसी को नुकसान पहुंचाने के इरादे से हों (Black magic, curse आदि — यह सेवा इस प्रकार की सहायता प्रदान नहीं करती)।" },
    ],
  },
  {
    id: "payment",
    icon: <CreditCard size={15} />,
    titleHi: "7. भुगतान, वॉलेट और धनवापसी नीति",
    titleEn: "Payment, Wallet & Refund Policy",
    content: [
      { hi: "मुफ्त सेवाएं: पहली AI चैट, जन्म कुंडली, दैनिक राशिफल और पंचांग निःशुल्क हैं।" },
      { hi: "💳 Subscription: ₹49/month — सभी premium सुविधाओं तक असीमित पहुँच। सभी भुगतान Razorpay द्वारा सुरक्षित रूप से संसाधित किए जाते हैं।", isBold: true },
      { hi: "प्रीमियम सेवाओं के लिए वॉलेट रीचार्ज आवश्यक है। सभी लेनदेन INR (भारतीय रुपए) में होंगे और RBI-अनुमोदित payment gateways के माध्यम से प्रोसेस होंगे।" },
      { hi: "विशेषज्ञ परामर्श शुल्क प्रति मिनट के आधार पर काटा जाता है। कॉल कनेक्ट होने के बाद शुल्क प्रारंभ होता है।" },
      {
        hi: "धनवापसी नीति (Consumer Protection Act, 2019 के अनुरूप):",
        isBold: true,
      },
      { hi: "• वॉलेट में जोड़ा गया अप्रयुक्त बैलेंस: 7 दिनों के भीतर अनुरोध पर वापस।" },
      { hi: "• तकनीकी खराबी के कारण काटा गया शुल्क: पूर्ण वापसी, 48 घंटे में।" },
      { hi: "• पूर्ण हुई AI/विशेषज्ञ सत्र: सामान्यतः वापसी नहीं होती (digital service की प्रकृति के कारण)।" },
      { hi: "• गलत लेनदेन या तकनीकी त्रुटि: 72 घंटे के भीतर sankatharan.jyotishi@gmail.com पर शिकायत करें।" },
      { hi: "GST (Goods and Services Tax) सभी शुल्कों पर लागू होगा और invoice में दर्शाया जाएगा।" },
      { hi: "उपभोक्ता विवादों के लिए आप Consumer Protection Act, 2019 के अंतर्गत जिला उपभोक्ता फोरम से संपर्क कर सकते हैं।" },
    ],
  },
  {
    id: "data",
    icon: <Lock size={15} />,
    titleHi: "8. डेटा संरक्षण और गोपनीयता",
    titleEn: "Data Protection & Privacy",
    content: [
      { hi: "आपका डेटा Digital Personal Data Protection Act, 2023 ('DPDPA') और Information Technology (Reasonable Security Practices and Procedures and Sensitive Personal Data or Information) Rules, 2011 के अनुसार संसाधित किया जाता है।" },
      { hi: "हम एकत्र करते हैं: मोबाइल नंबर, जन्म तिथि/समय/स्थान (ज्योतिष गणना के लिए), AI chat history, और उपयोग डेटा।" },
      { hi: "आपका sensitive personal data (जन्म विवरण, ज्योतिष डेटा) encrypted servers पर संग्रहित है और तृतीय पक्षों के साथ बिना आपकी सहमति के साझा नहीं किया जाएगा।" },
      { hi: "डेटा हटाने का अधिकार: अकाउंट डिलीट करने पर 30 दिनों के भीतर आपका personal data हटा दिया जाएगा, सिवाय उन records के जिन्हें कानूनी आवश्यकता के कारण रखना जरूरी हो।" },
      { hi: "विस्तृत जानकारी के लिए हमारी गोपनीयता नीति (Privacy Policy) देखें जो इन शर्तों का अभिन्न अंग है।" },
    ],
  },
  {
    id: "ip",
    icon: <BookOpen size={15} />,
    titleHi: "9. बौद्धिक संपदा अधिकार",
    titleEn: "Intellectual Property Rights",
    content: [
      { hi: "संकटहरण का नाम, लोगो, ब्रांड, AI सिस्टम, सॉफ्टवेयर, सामग्री और सभी पेज कंपनी की संपत्ति हैं और Copyright Act, 1957 तथा Trade Marks Act, 1999 द्वारा संरक्षित हैं।" },
      { hi: "उपयोगकर्ता द्वारा अपलोड या साझा की गई सामग्री (जैसे कुंडली जानकारी) उपयोगकर्ता की रहती है। आप इसे उपयोग करने का सीमित, गैर-हस्तांतरणीय लाइसेंस हमें देते हैं।" },
      { hi: "प्लेटफॉर्म के किसी भी भाग को बिना लिखित अनुमति के copy, reproduce, distribute, या commercial उपयोग के लिए प्रकाशित नहीं किया जा सकता।" },
      { hi: "यदि आपको किसी copyright उल्लंघन की जानकारी है तो legal@sankatharan.in पर संपर्क करें।" },
    ],
  },
  {
    id: "liability",
    icon: <ShieldCheck size={15} />,
    titleHi: "10. देयता की सीमा",
    titleEn: "Limitation of Liability",
    content: [
      { hi: "सेवा 'as is' और 'as available' आधार पर प्रदान की जाती है। कंपनी किसी भी प्रकार की express या implied warranty नहीं देती।" },
      { hi: "किसी भी परिस्थिति में कंपनी की कुल देयता उपयोगकर्ता द्वारा पिछले 3 महीनों में भुगतान की गई राशि से अधिक नहीं होगी।" },
      { hi: "कंपनी निम्नलिखित के लिए उत्तरदायी नहीं होगी: ज्योतिष सलाह पर आधारित निर्णयों के परिणाम, तकनीकी व्यवधान, इंटरनेट कनेक्टिविटी समस्याएं, force majeure घटनाएं।" },
      { hi: "हालांकि, Consumer Protection Act, 2019 के अंतर्गत 'deficiency in service' के मामलों में उपभोक्ता के वैध अधिकार प्रभावित नहीं होते।" },
    ],
  },
  {
    id: "indemnity",
    icon: <Gavel size={15} />,
    titleHi: "11. क्षतिपूर्ति (Indemnification)",
    titleEn: "Indemnification",
    content: [
      { hi: "आप कंपनी, उसके निदेशकों, कर्मचारियों और भागीदारों को निम्नलिखित के विरुद्ध क्षतिपूर्ति करने और बेकसूर रखने के लिए सहमत हैं:" },
      { hi: "• इन शर्तों के आपके उल्लंघन से उत्पन्न दावे।" },
      { hi: "• किसी तृतीय पक्ष के अधिकारों का उल्लंघन।" },
      { hi: "• आपके द्वारा प्लेटफॉर्म पर दी गई गलत या भ्रामक जानकारी।" },
      { hi: "• भारतीय कानूनों का उल्लंघन।" },
    ],
  },
  {
    id: "grievance",
    icon: <Phone size={15} />,
    titleHi: "12. शिकायत निवारण — IT Rules 2021",
    titleEn: "Grievance Redressal (Mandatory under IT Rules 2021)",
    content: [
      {
        hi: "Information Technology (Intermediary Guidelines and Digital Media Ethics Code) Rules, 2021 के नियम 3(2) के अनुसार, हमने एक शिकायत अधिकारी नियुक्त किया है:",
        isBold: true,
      },
      { hi: `शिकायत अधिकारी: ${GRIEVANCE_OFFICER}` },
      { hi: `ईमेल: ${GRIEVANCE_EMAIL}` },
      { hi: `पता: ${COMPANY_ADDRESS}` },
      { hi: `शिकायत प्राप्ति की पावती: 24 घंटे के भीतर। निवारण अवधि: ${RESPONSE_TIME_DAYS} दिन।` },
      { hi: "किसी भी शिकायत (सामग्री हटाने, डेटा, भुगतान, व्यवहार) के लिए grievance@sankatharan.in पर लिखें।" },
      { hi: "यदि आप शिकायत निवारण से संतुष्ट नहीं हैं तो आप Appellate Committee (IT Rules 2021) से अपील कर सकते हैं।" },
    ],
  },
  {
    id: "governing",
    icon: <Gavel size={15} />,
    titleHi: "13. शासी कानून और क्षेत्राधिकार",
    titleEn: "Governing Law & Jurisdiction",
    content: [
      { hi: "ये शर्तें भारतीय कानून द्वारा शासित और उसी के अनुसार व्याख्यायित होंगी।" },
      { hi: "इन शर्तों से उत्पन्न किसी भी विवाद के लिए भारतीय न्यायालयों का विशेष क्षेत्राधिकार होगा। प्राथमिक क्षेत्राधिकार नई दिल्ली के सक्षम न्यायालयों का होगा।" },
      { hi: "विवाद समाधान प्रक्रिया — पहले mediation, फिर Arbitration and Conciliation Act, 1996 के अंतर्गत arbitration। Arbitration की भाषा हिंदी या अंग्रेजी होगी।" },
      { hi: "उपभोक्ता विवादों के लिए Consumer Protection Act, 2019 के अंतर्गत आप अपने जिले के उपभोक्ता आयोग (District Consumer Commission) से संपर्क कर सकते हैं।" },
    ],
  },
  {
    id: "amendments",
    icon: <HelpCircle size={15} />,
    titleHi: "14. शर्तों में संशोधन",
    titleEn: "Amendments to Terms",
    content: [
      { hi: "कंपनी किसी भी समय इन शर्तों को संशोधित कर सकती है। महत्वपूर्ण परिवर्तनों की सूचना app notification या ईमेल के माध्यम से 30 दिन पहले दी जाएगी।" },
      { hi: "संशोधन के बाद सेवा का उपयोग जारी रखना नई शर्तों की स्वीकृति माना जाएगा।" },
      { hi: "शर्तों का नवीनतम संस्करण हमेशा sankatharan.in/terms पर उपलब्ध रहेगा।" },
      { hi: "नवीनतम प्रभावी तिथि: " + EFFECTIVE_DATE, isBold: true },
    ],
  },
];

const sty = {
  page: { background: "#fff7ed", minHeight: "100vh", paddingBottom: 40 } as React.CSSProperties,
  wrap: { maxWidth: 500, margin: "0 auto" } as React.CSSProperties,
  header: { position: "sticky", top: 0, zIndex: 50, background: "#fff", borderBottom: "1px solid rgba(185,28,28,0.1)", boxShadow: "0 2px 8px rgba(180,60,0,0.06)" } as React.CSSProperties,
  headerInner: { display: "flex", alignItems: "center", gap: 12, padding: "12px 16px" } as React.CSSProperties,
  backBtn: { background: "none", border: "none", cursor: "pointer", color: "#7f1d1d", padding: 4 } as React.CSSProperties,
  hero: { background: "linear-gradient(135deg,#7f1d1d,#b91c1c,#ea580c)", borderRadius: 20, padding: "22px 18px", margin: "16px 16px 12px" } as React.CSSProperties,
  badge: { background: "rgba(255,255,255,0.15)", borderRadius: 99, padding: "4px 12px", color: "#fbbf24", fontSize: 10, fontWeight: 600, border: "1px solid rgba(255,255,255,0.2)", display: "inline-block", marginTop: 10 } as React.CSSProperties,
  legalBadge: { background: "rgba(255,255,255,0.12)", borderRadius: 8, padding: "3px 8px", color: "rgba(255,255,255,0.8)", fontSize: 9, fontWeight: 600, display: "inline-block", marginRight: 4, marginTop: 4 } as React.CSSProperties,
  pad: { padding: "0 16px" } as React.CSSProperties,
  card: { background: "#fff", borderRadius: 16, padding: "14px 16px", border: "1px solid rgba(185,28,28,0.08)", boxShadow: "0 1px 8px rgba(180,60,0,0.06)", marginBottom: 10 } as React.CSSProperties,
  warnCard: { background: "#fef2f2", borderRadius: 16, padding: "14px 16px", border: "1.5px solid #fca5a5", boxShadow: "0 1px 8px rgba(180,60,0,0.06)", marginBottom: 10 } as React.CSSProperties,
  cardHead: { display: "flex", alignItems: "center", gap: 8, marginBottom: 10 } as React.CSSProperties,
  rule: { width: 3, height: 18, background: "linear-gradient(#7f1d1d,#ea580c)", borderRadius: 2, flexShrink: 0 } as React.CSSProperties,
  ruleWarn: { width: 3, height: 18, background: "linear-gradient(#991b1b,#dc2626)", borderRadius: 2, flexShrink: 0 } as React.CSSProperties,
  item: { fontSize: 12, color: "#374151", lineHeight: 1.85, paddingBottom: 5 } as React.CSSProperties,
  itemWarn: { fontSize: 12, color: "#7f1d1d", lineHeight: 1.85, paddingBottom: 5, fontWeight: 500 } as React.CSSProperties,
  divider: { height: 1, background: "rgba(185,28,28,0.06)", margin: "4px 0 8px" } as React.CSSProperties,
  toc: { background: "#fff", borderRadius: 16, padding: "14px 16px", border: "1px solid rgba(185,28,28,0.1)", marginBottom: 12 } as React.CSSProperties,
  tocItem: { fontSize: 12, color: "#b91c1c", lineHeight: 1.9, display: "block" } as React.CSSProperties,
  contactCard: { background: "linear-gradient(135deg,#fef2f2,#fff7ed)", borderRadius: 16, padding: "16px", border: "1px solid rgba(185,28,28,0.12)", marginBottom: 10 } as React.CSSProperties,
};

export default function Terms() {
  const [, navigate] = useLocation();
  const { tx } = useLang();

  const isWarningSection = (id: string) => id === "disclaimer";

  return (
    <div style={sty.page}>
      <div style={sty.wrap}>

        {/* Sticky header */}
        <header style={sty.header}>
          <div style={sty.headerInner}>
            <button onClick={() => navigate(-1 as never)} style={sty.backBtn} aria-label="वापस जाएं">
              <ArrowLeft size={20} />
            </button>
            <div>
              <div className="hindi-title" style={{ color: "#7f1d1d", fontWeight: 700, fontSize: 15 }}>{tx("उपयोग की शर्तें व अस्वीकरण", "Terms & Disclaimer")}</div>
              <div style={{ fontSize: 9, color: "#ea580c", textTransform: "uppercase", letterSpacing: "0.06em" }}>Terms of Use & Disclaimer · Indian Law</div>
            </div>
          </div>
        </header>

        {/* Hero */}
        <div style={sty.hero}>
          <div style={{ fontSize: 34, marginBottom: 6 }}>⚖️</div>
          <h1 className="hindi-title" style={{ color: "#fff", fontSize: 17, fontWeight: 900, marginBottom: 6, lineHeight: 1.4 }}>
            सेवा उपयोग की शर्तें एवं अस्वीकरण
          </h1>
          <p className="hindi-body" style={{ color: "rgba(255,255,255,0.85)", fontSize: 11, lineHeight: 1.7 }}>
            कृपया सेवा का उपयोग करने से पहले इन शर्तों को ध्यान से पढ़ें।
            सेवा का उपयोग करके आप इनसे सहमत होते हैं।
          </p>
          <div>
            <span style={sty.legalBadge}>IT Act 2000</span>
            <span style={sty.legalBadge}>DPDPA 2023</span>
            <span style={sty.legalBadge}>Consumer Protection Act 2019</span>
            <span style={sty.legalBadge}>IT Rules 2021</span>
          </div>
          <div style={sty.badge}>📅 प्रभावी तिथि: {EFFECTIVE_DATE}</div>
        </div>

        <div style={sty.pad}>

          {/* Critical disclaimer box */}
          <div style={{ ...sty.warnCard, border: "2px solid #dc2626", marginBottom: 14 }}>
            <div style={{ display: "flex", alignItems: "flex-start", gap: 10 }}>
              <AlertTriangle size={18} color="#dc2626" style={{ flexShrink: 0, marginTop: 2 }} />
              <div>
                <div className="hindi-title" style={{ color: "#991b1b", fontSize: 13, fontWeight: 800, marginBottom: 6 }}>
                  महत्वपूर्ण अस्वीकरण (Disclaimer)
                </div>
                <div className="hindi-body" style={{ fontSize: 12, color: "#7f1d1d", lineHeight: 1.8, fontWeight: 500 }}>
                  संकटहरण पर दी गई ज्योतिष, AI आचार्य, वास्तु, टैरो और आध्यात्मिक सलाह <strong>मनोरंजन और सांस्कृतिक मार्गदर्शन के उद्देश्य से है — यह किसी लाइसेंसप्राप्त पेशेवर की सलाह नहीं है।</strong> चिकित्सा, कानूनी या वित्तीय निर्णयों के लिए योग्य विशेषज्ञ से मिलें।
                </div>
              </div>
            </div>
          </div>

          {/* Table of Contents */}
          <div style={sty.toc}>
            <div className="hindi-title" style={{ color: "#7f1d1d", fontSize: 12, fontWeight: 700, marginBottom: 8 }}>सामग्री सूची (Table of Contents)</div>
            {SECTIONS.map((s) => (
              <a key={s.id} href={`#section-${s.id}`}
                style={sty.tocItem} className="hindi-body">
                {s.titleHi} <span style={{ color: "#9ca3af", fontSize: 10 }}>— {s.titleEn}</span>
              </a>
            ))}
          </div>

          {/* Sections */}
          {SECTIONS.map((section) => {
            const isWarn = isWarningSection(section.id);
            return (
              <div key={section.id} id={`section-${section.id}`}
                style={isWarn ? sty.warnCard : sty.card}>
                <div style={sty.cardHead}>
                  <div style={isWarn ? sty.ruleWarn : sty.rule} />
                  <div style={{ color: isWarn ? "#991b1b" : "#7f1d1d", display: "flex", alignItems: "center", gap: 5 }}>
                    {section.icon}
                    <h2 className="hindi-title" style={{ fontSize: 13, fontWeight: 700, margin: 0, color: "inherit" }}>
                      {section.titleHi}
                    </h2>
                  </div>
                </div>
                <div style={sty.divider} />
                <ul style={{ listStyle: "none", padding: 0, margin: 0 }}>
                  {section.content.map((item, i) => (
                    <li key={i} className="hindi-body"
                      style={item.isWarning ? sty.itemWarn : { ...sty.item, fontWeight: item.isBold ? 600 : 400 }}>
                      {item.hi}
                      {item.en && (
                        <span style={{ display: "block", color: "#6b7280", fontSize: 10.5, marginTop: 2, fontStyle: "italic" }}>
                          {item.en}
                        </span>
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            );
          })}

          {/* Grievance contact card */}
          <div style={sty.contactCard}>
            <div className="hindi-title" style={{ color: "#7f1d1d", fontSize: 13, fontWeight: 700, marginBottom: 10 }}>
              📬 संपर्क करें
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              <a href={`mailto:${GRIEVANCE_EMAIL}`} style={{ display: "flex", alignItems: "center", gap: 8, textDecoration: "none" }}>
                <Mail size={14} color="#b91c1c" />
                <span className="hindi-body" style={{ fontSize: 12, color: "#374151" }}>
                  शिकायत अधिकारी: <strong>{GRIEVANCE_EMAIL}</strong>
                </span>
              </a>
              <a href={`mailto:${LEGAL_EMAIL}`} style={{ display: "flex", alignItems: "center", gap: 8, textDecoration: "none" }}>
                <Scale size={14} color="#b91c1c" />
                <span className="hindi-body" style={{ fontSize: 12, color: "#374151" }}>
                  कानूनी: <strong>{LEGAL_EMAIL}</strong>
                </span>
              </a>
              <a href={`mailto:${SUPPORT_EMAIL}`} style={{ display: "flex", alignItems: "center", gap: 8, textDecoration: "none" }}>
                <HelpCircle size={14} color="#b91c1c" />
                <span className="hindi-body" style={{ fontSize: 12, color: "#374151" }}>
                  सहायता: <strong>{SUPPORT_EMAIL}</strong>
                </span>
              </a>
              <div style={{ display: "flex", alignItems: "flex-start", gap: 8 }}>
                <MapPin size={14} color="#b91c1c" style={{ marginTop: 2, flexShrink: 0 }} />
                <span className="hindi-body" style={{ fontSize: 12, color: "#374151" }}>
                  {COMPANY_NAME}, {COMPANY_ADDRESS}
                </span>
              </div>
            </div>
          </div>

          {/* Severability note */}
          <div style={{ ...sty.card, background: "#f9fafb" }}>
            <div className="hindi-body" style={{ fontSize: 11, color: "#6b7280", lineHeight: 1.8 }}>
              <strong style={{ color: "#374151" }}>विभाज्यता (Severability):</strong> यदि इन शर्तों का कोई प्रावधान किसी सक्षम न्यायालय द्वारा अमान्य पाया जाए तो शेष शर्तें प्रभावी रहेंगी।
              <br /><br />
              <strong style={{ color: "#374151" }}>संपूर्ण अनुबंध (Entire Agreement):</strong> ये शर्तें और हमारी गोपनीयता नीति मिलकर आपके और Sankatharan के बीच संपूर्ण अनुबंध का निर्माण करती हैं।
              <br /><br />
              <strong style={{ color: "#374151" }}>भाषा:</strong> हिंदी और अंग्रेजी संस्करणों में विरोधाभास की स्थिति में हिंदी संस्करण मान्य होगा।
            </div>
          </div>

          <div className="hindi-body" style={{ textAlign: "center", fontSize: 11, color: "#9ca3af", marginTop: 8, lineHeight: 1.7 }}>
            © 2026 {COMPANY_NAME}. सर्वाधिकार सुरक्षित।<br />
            संचालित: भारत | शासी कानून: भारतीय कानून
          </div>

        </div>
      </div>
    </div>
  );
}
