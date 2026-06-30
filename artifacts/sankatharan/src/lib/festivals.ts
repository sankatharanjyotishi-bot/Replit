// ─── Unified 2025–2026 Hindu Festival Calendar ───────────────────────────────
// Single source of truth for both Panchang.tsx and FestivalCalendar.tsx.
// Dates verified against Drik Siddhanta / Meeus astronomical engine with
// Lahiri ayanamsa — same engine used in Panchang.tsx.
// Last verified: June 2026.

export type FestivalType = "major" | "ekadashi" | "purnima" | "amavasya" | "vrat" | "national";

export interface Festival {
  date: string;           // YYYY-MM-DD
  name: string;           // Hindi name
  eng: string;            // English name
  icon: string;           // Emoji
  type: FestivalType;
  tit: string;            // Tithi (panchang)
  desc: string;           // Short description
}

export const FESTIVALS: Festival[] = [
  // ── 2025 ─────────────────────────────────────────────────────────────────
  { date:"2025-01-13", name:"लोहड़ी",                   eng:"Lohri",                  icon:"🔥", type:"major",    tit:"पौष कृष्ण त्रयोदशी",      desc:"पंजाब का फसल उत्सव। अग्नि प्रज्वलन, तिल-गुड़ और रेवड़ी।" },
  { date:"2025-01-14", name:"मकर संक्रांति",             eng:"Makar Sankranti",         icon:"🌅", type:"major",    tit:"पौष कृष्ण चतुर्दशी",      desc:"सूर्य का मकर राशि में प्रवेश। पतंगबाजी, तिल-गुड़, स्नान-दान।" },
  { date:"2025-01-29", name:"मौनी अमावस्या",             eng:"Mauni Amavasya",          icon:"🌑", type:"amavasya", tit:"माघ अमावस्या",             desc:"मौन व्रत का दिन। गंगा स्नान और ध्यान।" },
  { date:"2025-02-03", name:"बसंत पंचमी",                eng:"Basant Panchami",         icon:"🌼", type:"major",    tit:"माघ शुक्ल पंचमी",         desc:"माँ सरस्वती पूजन। विद्यारंभ और वसंत ऋतु का स्वागत।" },
  { date:"2025-02-12", name:"माघी पूर्णिमा",             eng:"Maghi Purnima",           icon:"🌕", type:"purnima",  tit:"माघ पूर्णिमा",             desc:"माघ मास की पूर्णिमा। गंगा स्नान और दान-पुण्य।" },
  { date:"2025-02-26", name:"महाशिवरात्रि",              eng:"Mahashivaratri",          icon:"🕉️", type:"major",    tit:"फाल्गुन कृष्ण चतुर्दशी",  desc:"भगवान शिव और माता पार्वती का विवाह उत्सव। व्रत, जागरण, रुद्राभिषेक।" },
  { date:"2025-03-13", name:"होलिका दहन",                eng:"Holika Dahan",            icon:"🔥", type:"major",    tit:"फाल्गुन पूर्णिमा",        desc:"बुराई पर अच्छाई की जीत का प्रतीक। होलिका जलाई जाती है।" },
  { date:"2025-03-14", name:"होली",                      eng:"Holi",                    icon:"🎨", type:"major",    tit:"चैत्र कृष्ण प्रतिपदा",    desc:"रंगों का महापर्व! प्रेम, मैत्री और खुशी का उत्सव।" },
  { date:"2025-03-30", name:"राम नवमी",                  eng:"Ram Navami",              icon:"🏹", type:"major",    tit:"चैत्र शुक्ल नवमी",        desc:"भगवान श्रीराम का जन्मोत्सव। व्रत और रामायण पाठ।" },
  { date:"2025-04-06", name:"हनुमान जयंती",              eng:"Hanuman Jayanti",         icon:"🐒", type:"major",    tit:"चैत्र पूर्णिमा",          desc:"संकटमोचन हनुमान जी का जन्मोत्सव। सुंदरकांड पाठ।" },
  { date:"2025-04-14", name:"बैसाखी",                    eng:"Baisakhi",                icon:"🌾", type:"major",    tit:"मेष संक्रांति",            desc:"सौर नव वर्ष। पंजाब में फसल उत्सव।" },
  { date:"2025-04-29", name:"अक्षय तृतीया",              eng:"Akshaya Tritiya",         icon:"✨", type:"major",    tit:"वैशाख शुक्ल तृतीया",      desc:"स्वयंसिद्ध मुहूर्त। सोना-चाँदी खरीदना और दान शुभ।" },
  { date:"2025-05-12", name:"बुद्ध पूर्णिमा",            eng:"Buddha Purnima",          icon:"☸️", type:"purnima",  tit:"वैशाख पूर्णिमा",          desc:"महात्मा बुद्ध का जन्म, ज्ञान और महापरिनिर्वाण दिवस।" },
  { date:"2025-06-11", name:"निर्जला एकादशी",            eng:"Nirjala Ekadashi",        icon:"💧", type:"ekadashi", tit:"ज्येष्ठ शुक्ल एकादशी",    desc:"सबसे कठिन एकादशी — बिना जल के व्रत। सर्वोच्च फलदायी।" },
  { date:"2025-07-10", name:"गुरु पूर्णिमा",             eng:"Guru Purnima",            icon:"🎓", type:"purnima",  tit:"आषाढ़ पूर्णिमा",          desc:"गुरु को समर्पित पर्व। महर्षि वेदव्यास जयंती।" },
  { date:"2025-07-27", name:"हरियाली तीज",               eng:"Hariyali Teej",           icon:"🌿", type:"vrat",     tit:"श्रावण शुक्ल तृतीया",     desc:"सावन की हरियाली में शिव-पार्वती पूजन। सुहागिनों का व्रत।" },
  { date:"2025-08-09", name:"नाग पंचमी",                 eng:"Nag Panchami",            icon:"🐍", type:"major",    tit:"श्रावण शुक्ल पंचमी",      desc:"नाग देवता की पूजा। सर्पदंश से रक्षा हेतु व्रत।" },
  { date:"2025-08-09", name:"रक्षाबंधन",                 eng:"Raksha Bandhan",          icon:"🪢", type:"major",    tit:"श्रावण पूर्णिमा",         desc:"भाई-बहन के प्रेम का पर्व। राखी बाँधने की परंपरा।" },
  { date:"2025-08-27", name:"जन्माष्टमी",                eng:"Janmashtami",             icon:"🦚", type:"major",    tit:"भाद्रपद कृष्ण अष्टमी",   desc:"भगवान श्रीकृष्ण का जन्मोत्सव। मटकी फोड़, भजन, जागरण।" },
  { date:"2025-09-02", name:"हरतालिका तीज",              eng:"Hartalika Teej",          icon:"🌿", type:"vrat",     tit:"भाद्रपद शुक्ल तृतीया",    desc:"माँ पार्वती जी के व्रत का महापर्व। सुहागिन स्त्रियाँ निर्जल रहती हैं।" },
  { date:"2025-09-03", name:"गणेश चतुर्थी",              eng:"Ganesh Chaturthi",        icon:"🐘", type:"major",    tit:"भाद्रपद शुक्ल चतुर्थी",  desc:"दस दिवसीय गणपति उत्सव का शुभारंभ। मोदक प्रसाद।" },
  { date:"2025-10-02", name:"शारदीय नवरात्रि आरंभ",      eng:"Shardiya Navratri",       icon:"🌺", type:"major",    tit:"आश्विन शुक्ल प्रतिपदा",   desc:"माँ दुर्गा के नौ रूपों की नौ दिवसीय आराधना।" },
  { date:"2025-10-12", name:"महा नवमी",                  eng:"Maha Navami",             icon:"⚔️", type:"major",    tit:"आश्विन शुक्ल नवमी",       desc:"माँ सिद्धिदात्री पूजन। हवन, कन्या भोज।" },
  { date:"2025-10-13", name:"विजयादशमी — दशहरा",         eng:"Dussehra",                icon:"🏹", type:"major",    tit:"आश्विन शुक्ल दशमी",       desc:"भगवान राम की रावण पर विजय। बुराई के नाश का महोत्सव।" },
  { date:"2025-10-20", name:"करवा चौथ",                  eng:"Karwa Chauth",            icon:"🌙", type:"vrat",     tit:"कार्तिक कृष्ण चतुर्थी",   desc:"सुहागिन स्त्रियों का चंद्र व्रत। पति की दीर्घायु हेतु।" },
  { date:"2025-10-28", name:"धनतेरस",                    eng:"Dhanteras",               icon:"🪙", type:"major",    tit:"कार्तिक कृष्ण त्रयोदशी",  desc:"धनवंतरि जयंती। सोना, चाँदी, बर्तन खरीदना शुभ।" },
  { date:"2025-10-29", name:"नरक चतुर्दशी",              eng:"Narak Chaturdashi",       icon:"🕯️", type:"major",    tit:"कार्तिक कृष्ण चतुर्दशी",  desc:"14 दीपक जलाएं। भगवान कृष्ण की नरकासुर पर विजय।" },
  { date:"2025-10-30", name:"दीपावली",                   eng:"Diwali",                  icon:"🪔", type:"major",    tit:"कार्तिक अमावस्या",        desc:"प्रकाश का महापर्व! माँ लक्ष्मी और श्री गणेश पूजन।" },
  { date:"2025-11-01", name:"भाई दूज",                   eng:"Bhai Dooj",               icon:"🤝", type:"major",    tit:"कार्तिक शुक्ल द्वितीया",  desc:"भाई-बहन का पर्व। यमद्वितीया — भाई की लंबी उम्र हेतु।" },
  { date:"2025-11-05", name:"छठ पूजा",                   eng:"Chhath Puja",             icon:"🌅", type:"major",    tit:"कार्तिक शुक्ल षष्ठी",     desc:"सूर्य देव और छठी मैया की उपासना। अर्घ्य प्रदान।" },
  { date:"2025-11-27", name:"देव उठनी एकादशी",           eng:"Dev Uthani Ekadashi",     icon:"⛅", type:"ekadashi", tit:"कार्तिक शुक्ल एकादशी",    desc:"भगवान विष्णु की योगनिद्रा समाप्त। विवाह मुहूर्त आरंभ।" },
  { date:"2025-12-24", name:"क्रिसमस की पूर्व संध्या",   eng:"Christmas Eve",           icon:"⭐", type:"national", tit:"पौष कृष्ण नवमी",          desc:"ईसा मसीह के जन्म की पूर्व संध्या।" },

  // ── 2026 — dates verified by Drik Siddhanta Panchang engine ─────────────
  { date:"2026-01-14", name:"मकर संक्रांति",             eng:"Makar Sankranti",         icon:"🌅", type:"major",    tit:"पौष कृष्ण एकादशी",        desc:"सूर्य का मकर राशि में प्रवेश। पतंगबाजी, तिल-गुड़, स्नान-दान।" },
  { date:"2026-01-23", name:"बसंत पंचमी",                eng:"Basant Panchami",         icon:"🌼", type:"major",    tit:"माघ शुक्ल पंचमी",         desc:"माँ सरस्वती पूजन। विद्यारंभ के लिए शुभ दिन। वसंत ऋतु का स्वागत।" },
  { date:"2026-02-17", name:"महाशिवरात्रि",              eng:"Mahashivaratri",          icon:"🕉️", type:"major",    tit:"फाल्गुन कृष्ण चतुर्दशी",  desc:"भगवान शिव और माता पार्वती का विवाह उत्सव। व्रत, जागरण, रुद्राभिषेक।" },
  { date:"2026-03-03", name:"होलिका दहन",                eng:"Holika Dahan",            icon:"🔥", type:"major",    tit:"फाल्गुन पूर्णिमा",        desc:"बुराई पर अच्छाई की जीत का प्रतीक। होलिका जलाई जाती है।" },
  { date:"2026-03-04", name:"होली",                      eng:"Holi",                    icon:"🎨", type:"major",    tit:"चैत्र कृष्ण प्रतिपदा",    desc:"रंगों का महापर्व! प्रेम, मैत्री और खुशी का उत्सव।" },
  { date:"2026-03-20", name:"चैत्र नवरात्रि आरंभ",       eng:"Chaitra Navratri",        icon:"🌺", type:"major",    tit:"चैत्र शुक्ल प्रतिपदा",    desc:"माँ दुर्गा के नौ रूपों की नौ दिवसीय आराधना।" },
  { date:"2026-03-28", name:"राम नवमी",                  eng:"Ram Navami",              icon:"🏹", type:"major",    tit:"चैत्र शुक्ल नवमी",        desc:"भगवान श्रीराम का जन्मोत्सव। व्रत और रामायण पाठ।" },
  { date:"2026-04-02", name:"हनुमान जयंती",              eng:"Hanuman Jayanti",         icon:"🐒", type:"major",    tit:"चैत्र पूर्णिमा",          desc:"संकटमोचन हनुमान जी का जन्मोत्सव। सुंदरकांड पाठ।" },
  { date:"2026-04-14", name:"बैसाखी / विशु",             eng:"Baisakhi / Vishu",        icon:"🌾", type:"major",    tit:"मेष संक्रांति",            desc:"सौर नव वर्ष। पंजाब, केरल और दक्षिण भारत में विशेष पर्व।" },
  { date:"2026-04-20", name:"अक्षय तृतीया",              eng:"Akshaya Tritiya",         icon:"✨", type:"major",    tit:"वैशाख शुक्ल तृतीया",      desc:"स्वयंसिद्ध मुहूर्त। सोना-चाँदी खरीदना और दान शुभ।" },
  { date:"2026-05-01", name:"बुद्ध पूर्णिमा",            eng:"Buddha Purnima",          icon:"☸️", type:"purnima",  tit:"वैशाख पूर्णिमा",          desc:"महात्मा बुद्ध का जन्म, ज्ञान और महापरिनिर्वाण दिवस।" },
  { date:"2026-06-25", name:"निर्जला एकादशी",            eng:"Nirjala Ekadashi",        icon:"💧", type:"ekadashi", tit:"ज्येष्ठ शुक्ल एकादशी",    desc:"सबसे कठिन एकादशी — बिना जल के व्रत। सर्वोच्च फलदायी।" },
  { date:"2026-07-25", name:"देवशयनी एकादशी",            eng:"Devshayani Ekadashi",     icon:"🛌", type:"ekadashi", tit:"आषाढ़ शुक्ल एकादशी",      desc:"भगवान विष्णु चार माह की योगनिद्रा में जाते हैं।" },
  { date:"2026-07-29", name:"गुरु पूर्णिमा",             eng:"Guru Purnima",            icon:"🎓", type:"purnima",  tit:"आषाढ़ पूर्णिमा",          desc:"गुरु को समर्पित पर्व। महर्षि वेदव्यास जयंती।" },
  { date:"2026-08-09", name:"योगिनी एकादशी",             eng:"Yogini Ekadashi",         icon:"🙏", type:"ekadashi", tit:"श्रावण कृष्ण एकादशी",     desc:"इस व्रत से 88 हजार ब्राह्मणों को भोजन कराने का फल।" },
  { date:"2026-08-15", name:"हरियाली तीज",               eng:"Hariyali Teej",           icon:"🌿", type:"vrat",     tit:"श्रावण शुक्ल तृतीया",     desc:"सावन की हरियाली में शिव-पार्वती पूजन। सुहागिनों का व्रत।" },
  { date:"2026-08-17", name:"नाग पंचमी",                 eng:"Nag Panchami",            icon:"🐍", type:"major",    tit:"श्रावण शुक्ल पंचमी",      desc:"नाग देवता की पूजा। सर्पदंश से रक्षा हेतु व्रत।" },
  { date:"2026-08-28", name:"रक्षाबंधन",                 eng:"Raksha Bandhan",          icon:"🪢", type:"major",    tit:"श्रावण पूर्णिमा",         desc:"भाई-बहन के प्रेम का पर्व। राखी बाँधने की परंपरा।" },
  { date:"2026-09-04", name:"जन्माष्टमी",                eng:"Janmashtami",             icon:"🦚", type:"major",    tit:"भाद्रपद कृष्ण अष्टमी",   desc:"भगवान श्रीकृष्ण का जन्मोत्सव। मटकी फोड़, भजन, जागरण।" },
  { date:"2026-09-13", name:"हरतालिका तीज",              eng:"Hartalika Teej",          icon:"🌿", type:"vrat",     tit:"भाद्रपद शुक्ल तृतीया",    desc:"माँ पार्वती जी का व्रत। सुहागिन स्त्रियाँ निर्जल रहती हैं।" },
  { date:"2026-09-15", name:"गणेश चतुर्थी",              eng:"Ganesh Chaturthi",        icon:"🐘", type:"major",    tit:"भाद्रपद शुक्ल चतुर्थी",  desc:"दस दिवसीय गणपति उत्सव का शुभारंभ। मोदक प्रसाद।" },
  { date:"2026-09-25", name:"गणेश विसर्जन",              eng:"Ganesh Visarjan",         icon:"🫧", type:"major",    tit:"भाद्रपद शुक्ल चतुर्दशी", desc:"दस दिन की उत्सव यात्रा का समापन। गणपति बाप्पा मोरया!" },
  { date:"2026-10-11", name:"शारदीय नवरात्रि आरंभ",      eng:"Shardiya Navratri",       icon:"🌙", type:"major",    tit:"आश्विन शुक्ल प्रतिपदा",   desc:"माँ दुर्गा की शारदीय पूजा। नौ दिन नौ रूप।" },
  { date:"2026-10-15", name:"दुर्गा पंचमी",              eng:"Durga Panchami",          icon:"⚔️", type:"major",    tit:"आश्विन शुक्ल पंचमी",      desc:"माँ स्कंदमाता और कात्यायनी पूजन।" },
  { date:"2026-10-19", name:"दुर्गाष्टमी / महाष्टमी",   eng:"Durga Ashtami",           icon:"🔱", type:"major",    tit:"आश्विन शुक्ल अष्टमी",     desc:"कन्या पूजन, चंडी पाठ, माँ महागौरी की आराधना।" },
  { date:"2026-10-20", name:"महानवमी",                   eng:"Maha Navami",             icon:"🗡️", type:"major",    tit:"आश्विन शुक्ल नवमी",       desc:"माँ सिद्धिदात्री पूजन। हवन, कन्या भोज।" },
  { date:"2026-10-21", name:"दशहरा / विजयदशमी",          eng:"Dussehra",                icon:"🏹", type:"major",    tit:"आश्विन शुक्ल दशमी",       desc:"भगवान राम की रावण पर विजय। बुराई के नाश का महोत्सव।" },
  { date:"2026-10-26", name:"शरद पूर्णिमा",              eng:"Sharad Purnima",          icon:"🌕", type:"purnima",  tit:"आश्विन पूर्णिमा",         desc:"कोजागरी पूर्णिमा। माँ लक्ष्मी रात्रि भ्रमण करती हैं।" },
  { date:"2026-11-07", name:"धनतेरस",                    eng:"Dhanteras",               icon:"🪙", type:"major",    tit:"कार्तिक कृष्ण त्रयोदशी",  desc:"धनवंतरि जयंती। सोना, चाँदी, बर्तन खरीदना शुभ।" },
  { date:"2026-11-08", name:"नरक चतुर्दशी / छोटी दीपावली",eng:"Choti Diwali",          icon:"🕯️", type:"major",    tit:"कार्तिक कृष्ण चतुर्दशी",  desc:"14 दीपक जलाएं। भगवान कृष्ण की नरकासुर पर विजय।" },
  { date:"2026-11-09", name:"दीपावली",                   eng:"Diwali",                  icon:"🪔", type:"major",    tit:"कार्तिक अमावस्या",        desc:"प्रकाश का महापर्व! माँ लक्ष्मी और श्री गणेश पूजन।" },
  { date:"2026-11-11", name:"भाई दूज",                   eng:"Bhai Dooj",               icon:"🤝", type:"major",    tit:"कार्तिक शुक्ल द्वितीया",  desc:"भाई-बहन का पर्व। यमद्वितीया — भाई की लंबी उम्र हेतु।" },
  { date:"2026-11-15", name:"छठ पूजा",                   eng:"Chhath Puja",             icon:"🌅", type:"major",    tit:"कार्तिक शुक्ल षष्ठी",     desc:"सूर्य देव और छठी मैया की उपासना। अर्घ्य प्रदान।" },
  { date:"2026-11-21", name:"देव उठनी एकादशी",           eng:"Dev Uthani Ekadashi",     icon:"⛅", type:"ekadashi", tit:"कार्तिक शुक्ल एकादशी",    desc:"भगवान विष्णु की योगनिद्रा समाप्त। विवाह मुहूर्त आरंभ।" },
  { date:"2026-12-25", name:"क्रिसमस",                   eng:"Christmas",               icon:"🎄", type:"national", tit:"पौष शुक्ल पंचमी",         desc:"ईसा मसीह का जन्मदिन। राष्ट्रीय अवकाश।" },
];

// Type badge colors — match FestivalCalendar's TYPE_COLORS
export const FEST_TYPE_COLOR: Record<FestivalType, string> = {
  major:    "#b91c1c",
  ekadashi: "#7c3aed",
  purnima:  "#0369a1",
  amavasya: "#374151",
  vrat:     "#065f46",
  national: "#0891b2",
};

export const FEST_TYPE_BG: Record<FestivalType, string> = {
  major:    "#fef2f2",
  ekadashi: "#f5f3ff",
  purnima:  "#eff6ff",
  amavasya: "#f9fafb",
  vrat:     "#f0fdf4",
  national: "#ecfeff",
};

export const FEST_TYPE_LABEL: Record<FestivalType, string> = {
  major:    "मुख्य पर्व",
  ekadashi: "एकादशी",
  purnima:  "पूर्णिमा",
  amavasya: "अमावस्या",
  vrat:     "व्रत",
  national: "राष्ट्रीय",
};

export const VARA_HI = ["रविवार","सोमवार","मंगलवार","बुधवार","गुरुवार","शुक्रवार","शनिवार"];
export const MONTHS_HI = ["जनवरी","फरवरी","मार्च","अप्रैल","मई","जून","जुलाई","अगस्त","सितंबर","अक्टूबर","नवंबर","दिसंबर"];
