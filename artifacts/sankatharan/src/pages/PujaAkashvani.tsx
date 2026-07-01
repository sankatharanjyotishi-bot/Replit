import { useState, useRef, useCallback, useEffect } from "react";
import { useLocation } from "wouter";
import { useLang } from "../hooks/useLang";
import { ArrowLeft, Play, Pause, SkipForward, SkipBack, Volume2, VolumeX } from "lucide-react";

// ─── Types ────────────────────────────────────────────────────────────────────
type Category = "all" | "pratah" | "dev" | "vrat" | "sayam";
interface PujaStep { title: string; instruction: string; mantra: string; }
interface PujaItem {
  id: string; emoji: string; name: string; desc: string;
  duration: string; gradient: string; category: Category; steps: PujaStep[];
  src?: string;
}

// ─── Puja Library — Nitya Karm Prakash ───────────────────────────────────────
const PUJAS: PujaItem[] = [
  // ── प्रातःकाल ──────────────────────────────────────────────────────────────
  {
    id: "pratah", emoji: "🌅", name: "प्रातः स्मरण", desc: "प्रभात-जागरण मंत्र",
    duration: "5 मि", category: "pratah",
    gradient: "linear-gradient(135deg,#ea580c,#f97316)",
    steps: [
      { title: "करावलोकन", instruction: "जागते ही दोनों हथेलियाँ देखें।", mantra: "कराग्रे वसते लक्ष्मीः कर-मध्ये सरस्वती।\nकर-मूले तु गोविन्दः प्रभाते कर-दर्शनम्॥" },
      { title: "पृथ्वी प्रणाम", instruction: "बिस्तर से उतरते समय धरती माता को प्रणाम करें।", mantra: "समुद्रवसने देवि पर्वतस्तनमण्डले।\nविष्णुपत्नि नमस्तुभ्यं पादस्पर्शं क्षमस्व मे॥" },
      { title: "ऋषि स्मरण", instruction: "सात महर्षियों का स्मरण करें।", mantra: "अत्रि-वशिष्ठ-कश्यप-अगस्त्य-पुलस्त्य-अङ्गिरस्-भारद्वाज —\nसप्तर्षिभ्यो नमः।" },
      { title: "तीर्थ स्मरण", instruction: "स्नान से पहले पवित्र नदियों का स्मरण करें।", mantra: "गङ्गे च यमुने चैव गोदावरि सरस्वति।\nनर्मदे सिन्धु कावेरि जलेऽस्मिन् संनिधिं कुरु॥" },
    ],
  },
  {
    id: "sandhya", emoji: "☀️", name: "संध्या-वन्दन", desc: "त्रिकाल संध्या विधि",
    duration: "15 मि", category: "pratah",
    gradient: "linear-gradient(135deg,#c2410c,#fb923c)",
    steps: [
      { title: "आचमन", instruction: "दाहिने हाथ में जल लेकर तीन बार आचमन करें।", mantra: "ॐ केशवाय स्वाहा। ॐ नारायणाय स्वाहा।\nॐ माधवाय स्वाहा। ॐ गोविन्दाय नमः।" },
      { title: "मार्जन", instruction: "जल से शरीर का मार्जन करें।", mantra: "ॐ आपो हिष्ठा मयोभुवः। ता न ऊर्जे दधातन।\nमहे रणाय चक्षसे। यो वः शिवतमो रसः।\nतस्य भाजयतेह नः॥" },
      { title: "प्राणायाम", instruction: "नासिका बंद कर धीरे-धीरे श्वास लें और छोड़ें।", mantra: "ॐ भूः। ॐ भुवः। ॐ स्वः। ॐ महः।\nॐ जनः। ॐ तपः। ॐ सत्यम्॥" },
      { title: "अघमर्षण", instruction: "पापनाशन के लिए जल स्पर्श करें।", mantra: "ॐ ऋतञ्च सत्यञ्च अभीद्धात्तपसो\nअध्यजायत। ततो रात्र्यजायत\nततः समुद्रो अर्णवः॥" },
      { title: "गायत्री जप", instruction: "गायत्री मंत्र का मन में दस बार जप करें।", mantra: "ॐ भूर्भुवः स्वः\nतत् सवितुर्वरेण्यं\nभर्गो देवस्य धीमहि\nधियो यो नः प्रचोदयात्॥" },
      { title: "सूर्यार्घ्य", instruction: "सूर्य की ओर मुख कर जल अर्पित करें।", mantra: "ॐ सूर्याय नमः — एष अर्घ्यः।\nआदित्यस्य नमस्कारान् ये कुर्वन्ति दिने दिने।\nजन्मान्तरसहस्रेषु दारिद्र्यं नोपजायते॥" },
    ],
  },
  {
    id: "surya", emoji: "🌞", name: "सूर्य उपासना", desc: "आदित्य हृदय स्तोत्र सहित",
    duration: "10 मि", category: "pratah",
    gradient: "linear-gradient(135deg,#d97706,#fbbf24)",
    steps: [
      { title: "सूर्य नमस्कार संकल्प", instruction: "पूर्व दिशा में मुख करके खड़े हों।", mantra: "ॐ मित्राय नमः। ॐ रवये नमः। ॐ सूर्याय नमः।\nॐ भानवे नमः। ॐ खगाय नमः। ॐ पूष्णे नमः।\nॐ हिरण्यगर्भाय नमः। ॐ मरीचये नमः। ॐ आदित्याय नमः।\nॐ सवित्रे नमः। ॐ अर्काय नमः। ॐ भास्कराय नमः॥" },
      { title: "अर्घ्य अर्पण", instruction: "जल से भरे तांबे के पात्र से अर्घ्य दें।", mantra: "एहि सूर्य सहस्रांशो तेजोराशे जगत्पते।\nअनुकम्पय मां देव गृहाणार्घ्यं दिवाकर॥" },
      { title: "आदित्य हृदय पाठ", instruction: "आदित्य हृदय स्तोत्र का पाठ करें।", mantra: "ततो युद्धपरिश्रान्तं समरे चिन्तया स्थितम्।\nरावणं चाग्रतो दृष्ट्वा युद्धाय समुपस्थितम्॥\nदैवतैश्च समागम्य द्रष्टुमभ्यागतो रणम्।\nउपागम्याब्रवीद् रामं अगस्त्यो भगवानृषिः॥" },
      { title: "सूर्य स्तुति", instruction: "सूर्य देव की स्तुति करें।", mantra: "जय जय जगत-कारण भानु-भगवान।\nजय जय अघ-हरण सूर्य-नारायण॥\nप्रातः काल उठकर तेरा ध्यान धरता।\nतेरी कृपा से मेरा जीवन सँवरता॥" },
    ],
  },
  {
    id: "gayatri", emoji: "🕉️", name: "गायत्री जप", desc: "माँ गायत्री का विधिपूर्वक जप",
    duration: "30 मि", category: "pratah",
    gradient: "linear-gradient(135deg,#6d28d9,#8b5cf6)",
    steps: [
      { title: "विनियोग", instruction: "हाथ में जल लेकर विनियोग करें।", mantra: "ॐ अस्य श्री गायत्री-महामन्त्रस्य\nविश्वामित्र ऋषिः, गायत्री छन्दः,\nसविता देवता — धर्मार्थकाममोक्षार्थे\nजपे विनियोगः।" },
      { title: "कर-न्यास", instruction: "दोनों हाथों को शुद्ध करें।", mantra: "ॐ — अँगुष्ठाभ्यां नमः।\nॐ — तर्जनीभ्यां नमः।\nॐ — मध्यमाभ्यां नमः।\nॐ — अनामिकाभ्यां नमः।\nॐ — कनिष्ठिकाभ्यां नमः।\nॐ — करतलकरपृष्ठाभ्यां नमः।" },
      { title: "माला वन्दना", instruction: "जप माला को प्रणाम करें।", mantra: "मां माले महामाये सर्वशक्ति-स्वरूपिणि।\nचतुर्वर्गस्त्वयि न्यस्तः\nतस्मान्मे सिद्धिदा भव॥" },
      { title: "गायत्री जप 108", instruction: "शांतचित्त से गायत्री मंत्र का 108 बार जप करें।", mantra: "ॐ भूर्भुवः स्वः\nतत् सवितुर्वरेण्यं\nभर्गो देवस्य धीमहि\nधियो यो नः प्रचोदयात्॥\n\n(108 आवृत्ति — माला पर गिनें)" },
      { title: "जप समर्पण", instruction: "जप का फल भगवान को समर्पित करें।", mantra: "कायेन वाचा मनसेन्द्रियैर्वा\nबुद्ध्यात्मना वानुसृतस्वभावात्।\nकरोमि यद्यत् सकलं परस्मै\nनारायणायेति समर्पयामि॥" },
    ],
  },
  // ── देव पूजन ─────────────────────────────────────────────────────────────────
  {
    id: "ganesh", emoji: "🐘", name: "गणेश पूजन", desc: "षोडशोपचार गणेश पूजा",
    src: "https://cdn.sankatharan.in/audio/ganesh-puja.mp3",
    duration: "20 मि", category: "dev",
    gradient: "linear-gradient(135deg,#d97706,#fbbf24)",
    steps: [
      { title: "संकल्प", instruction: "हाथ में जल लेकर संकल्प करें।", mantra: "ॐ गणेशाय नमः। श्री गणेशजी का षोडशोपचार पूजन संकल्पयामि।" },
      { title: "आवाहन", instruction: "गणेशजी को आमंत्रित करें।", mantra: "ॐ गणानां त्वा गणपतिं हवामहे\nकविं कवीनामुपमश्रवस्तमम्।\nज्येष्ठराजं ब्रह्मणां ब्रह्मणस्पत\nआ नः शृण्वन्नूतिभिः सीद सादनम्॥" },
      { title: "पाद्य-अर्घ्य", instruction: "जल से पाद और अर्घ्य अर्पित करें।", mantra: "ॐ गणपतये नमः — पाद्यं समर्पयामि।\nॐ गणपतये नमः — अर्घ्यं समर्पयामि।\nॐ गणपतये नमः — आचमनीयं समर्पयामि।" },
      { title: "पंचामृत स्नान", instruction: "दूध, दही, घी, शहद, शक्कर से स्नान कराएं।", mantra: "दुग्धेन स्नपयामि — दध्ना स्नपयामि\nघृतेन — मधुना — शर्करेण स्नपयामि॥" },
      { title: "वस्त्र-गन्ध-पुष्प", instruction: "लाल वस्त्र, चंदन और पुष्प अर्पित करें।", mantra: "ॐ गणपतये नमः — वस्त्रं समर्पयामि।\nॐ गणपतये नमः — गन्धं समर्पयामि।\nॐ गणपतये नमः — पुष्पाणि समर्पयामि।" },
      { title: "दूर्वा अर्पण", instruction: "इक्कीस दूर्वा (दूब घास) चढ़ाएं।", mantra: "गणेशाय नमो नित्यं गौरीपुत्राय धीमहि।\nॐ गणपतये नमः — दूर्वाङ्कुरान् समर्पयामि।" },
      { title: "धूप-दीप-नैवेद्य", instruction: "धूप-दीपक जलाएं, मोदक चढ़ाएं।", mantra: "ॐ गणपतये नमः — धूपं दीपं नैवेद्यं समर्पयामि।\nमोदकं प्रियनैवेद्यं गृह्यतां गजानन।" },
      { title: "आरती", instruction: "गणेशजी की आरती करें।", mantra: "जय गणेश जय गणेश जय गणेश देवा।\nमाता जाकी पार्वती पिता महादेवा॥\nएकदन्त दयावन्त चार भुजाधारी।\nमाथे सिन्दूर सोहे मूसे की सवारी॥" },
    ],
  },
  {
    id: "shiv", emoji: "🔱", name: "शिव पूजन", desc: "जलाभिषेक व महामृत्युञ्जय",
    duration: "25 मि", category: "dev",
    gradient: "linear-gradient(135deg,#1d4ed8,#3b82f6)",
    steps: [
      { title: "शिव आवाहन", instruction: "शिवलिंग के सामने बैठकर प्रणाम करें।", mantra: "ॐ नमः शिवाय शान्ताय कारणत्रयहेतवे।\nनिवेदयामि चात्मानं त्वं गतिः परमेश्वर॥" },
      { title: "जल-अभिषेक", instruction: "शिवलिंग पर जल चढ़ाते हुए मंत्र बोलें।", mantra: "ॐ त्र्यम्बकं यजामहे सुगन्धिं पुष्टिवर्धनम्।\nउर्वारुकमिव बन्धनान् मृत्योर्मुक्षीय मामृतात्॥" },
      { title: "दूध-दही अभिषेक", instruction: "दूध और दही से अभिषेक करें।", mantra: "दुग्धाभिषेकं करोमि — दध्यभिषेकं करोमि।\nशिवाय शर्वाय रुद्राय ते नमः।" },
      { title: "बेलपत्र अर्पण", instruction: "तीन पत्तियों वाला बेलपत्र चढ़ाएं।", mantra: "त्रिदलं त्रिगुणाकारं त्रिनेत्रं च त्रयायुधम्।\nत्रिजन्मपापसंहारं बिल्वपत्रं शिवार्पणम्॥" },
      { title: "पञ्चाक्षर जप", instruction: "नमः शिवाय का 108 बार जप करें।", mantra: "ॐ नमः शिवाय\nॐ नमः शिवाय\nॐ नमः शिवाय\n\n(108 बार — माला पर गिनें)" },
      { title: "शिव स्तुति", instruction: "शिव स्तुति का पाठ करें।", mantra: "कर्पूरगौरं करुणावतारं\nसंसारसारं भुजगेन्द्रहारम्।\nसदावसन्तं हृदयारविन्दे\nभवं भवानीसहितं नमामि॥" },
      { title: "आरती", instruction: "शिव की आरती करें।", mantra: "ॐ जय शिव ओंकारा स्वामी जय शिव ओंकारा।\nब्रह्मा विष्णु सदाशिव अर्धांगी धारा॥\nएकानन चतुरानन पञ्चानन राजे।\nहंसासन गरुड़ासन वृषवाहन साजे॥" },
      { title: "प्रदक्षिणा", instruction: "शिवलिंग की परिक्रमा करें।", mantra: "यानि कानि च पापानि जन्मान्तरकृतानि च।\nतानि तानि विनश्यन्ति प्रदक्षिणे पदे पदे॥" },
    ],
  },
  {
    id: "vishnu", emoji: "🪷", name: "विष्णु पूजन", desc: "अष्टोत्तर नाम पूजा",
    duration: "20 मि", category: "dev",
    gradient: "linear-gradient(135deg,#0f766e,#14b8a6)",
    steps: [
      { title: "ध्यान", instruction: "भगवान विष्णु का ध्यान करें।", mantra: "शान्ताकारं भुजगशयनं पद्मनाभं सुरेशम्।\nविश्वाधारं गगनसदृशं मेघवर्णं शुभाङ्गम्।\nलक्ष्मीकान्तं कमलनयनं योगिभिर्ध्यानगम्यम्।\nवन्दे विष्णुं भवभयहरं सर्वलोकैकनाथम्॥" },
      { title: "संकल्प-आवाहन", instruction: "हाथ में जल लेकर संकल्प करें।", mantra: "ॐ नमो भगवते वासुदेवाय।\nविष्णवे परमात्मने — आवाहनं समर्पयामि।" },
      { title: "पञ्चामृत अभिषेक", instruction: "पंचामृत से अभिषेक करें।", mantra: "दुग्धेन स्नपयामि — दध्ना स्नपयामि\nघृतेन — मधुना — शर्करेण स्नपयामि।\nॐ नमो भगवते वासुदेवाय॥" },
      { title: "तुलसी-पुष्प अर्पण", instruction: "तुलसी दल और पुष्प चढ़ाएं।", mantra: "तुलस्यमृतजन्मासि सदा त्वं केशव-प्रिया।\nकेशवार्थे सम्प्राप्ता पाहि मां प्रसीद ते॥" },
      { title: "विष्णु सहस्रनाम पाठ", instruction: "श्री विष्णु सहस्रनाम का संक्षिप्त पाठ करें।", mantra: "विश्वं विष्णुर्वषट्कारो भूतभव्यभवत्प्रभुः।\nभूतकृत् भूतभृत् भावो भूतात्मा भूतभावनः॥\nसर्वमङ्गलमङ्गल्यो नमस्ते नारायण॥" },
      { title: "आरती", instruction: "भगवान विष्णु की आरती करें।", mantra: "ॐ जय जगदीश हरे स्वामी जय जगदीश हरे।\nभक्त जनों के संकट दास जनों के संकट।\nक्षण में दूर करे॥\nजो ध्यावे फल पावे दुख विनसे मन का।\nसुख सम्पति घर आवे कष्ट मिटे तन का॥" },
    ],
  },
  {
    id: "durga", emoji: "🌸", name: "दुर्गा पूजन", desc: "माँ दुर्गा की आराधना",
    duration: "25 मि", category: "dev",
    gradient: "linear-gradient(135deg,#9d174d,#ec4899)",
    steps: [
      { title: "माँ दुर्गा आवाहन", instruction: "माँ दुर्गा को आमंत्रित करें।", mantra: "ॐ जयन्ती मंगला काली भद्रकाली कपालिनी।\nदुर्गा क्षमा शिवा धात्री स्वाहा स्वधा नमोऽस्तु ते॥" },
      { title: "कुंकुम-सिंदूर", instruction: "माँ को कुंकुम और सिंदूर अर्पित करें।", mantra: "ॐ दुर्गायै नमः — कुंकुमं समर्पयामि।\nॐ दुर्गायै नमः — सिन्दूरं समर्पयामि।" },
      { title: "पुष्पांजलि", instruction: "दोनों हाथों में लाल पुष्प लेकर अर्पित करें।", mantra: "सर्वमंगलमांगल्ये शिवे सर्वार्थसाधिके।\nशरण्ये त्र्यम्बके गौरि नारायणि नमोऽस्तु ते॥" },
      { title: "दुर्गा स्तुति", instruction: "माँ की स्तुति करें।", mantra: "नमो देव्यै महादेव्यै शिवायै सततं नमः।\nनमः प्रकृत्यै भद्रायै नियताः प्रणताः स्म ताम्॥\nया देवी सर्वभूतेषु शक्तिरूपेण संस्थिता।\nनमस्तस्यै नमस्तस्यै नमस्तस्यै नमो नमः॥" },
      { title: "हवन-आहुति", instruction: "हवन कुण्ड में घी की आहुति दें।", mantra: "ॐ दुर्गायै नमः स्वाहा।\nॐ महादुर्गायै नमः स्वाहा।\nॐ भवानीयै नमः स्वाहा। इदं न मम।" },
      { title: "आरती", instruction: "माँ दुर्गा की आरती करें।", mantra: "जय अम्बे गौरी मैया जय श्यामा गौरी।\nतुमको निशदिन ध्यावत हरि ब्रह्मा शिवजी॥\nमाँग सुहागिन भवानी जय जय जग-जननी।\nभक्तन को सुख देती दुखियन को हरणी॥" },
    ],
  },
  {
    id: "lakshmi", emoji: "💛", name: "लक्ष्मी पूजन", desc: "श्री सूक्त व षोडशोपचार",
    duration: "25 मि", category: "dev",
    gradient: "linear-gradient(135deg,#92400e,#f59e0b)",
    steps: [
      { title: "माँ लक्ष्मी आवाहन", instruction: "दीपक जलाकर माँ लक्ष्मी को आमंत्रित करें।", mantra: "ॐ महालक्ष्म्यै नमः — आवाहयामि।\nनमस्ते सर्वदेवानां वरदासि हरिप्रिये।\nया गतिस्त्वत्प्रपन्नानां सा मे भूयात्त्वदर्चनात्॥" },
      { title: "स्नान-वस्त्र", instruction: "माँ को स्नान और पीत वस्त्र अर्पित करें।", mantra: "ॐ महालक्ष्म्यै नमः — स्नानीयं समर्पयामि।\nॐ महालक्ष्म्यै नमः — वस्त्रं समर्पयामि।" },
      { title: "श्री सूक्त", instruction: "श्री सूक्त का पाठ करें।", mantra: "हिरण्यवर्णां हरिणीं सुवर्णरजतस्रजाम्।\nचन्द्रां हिरण्मयीं लक्ष्मीं जातवेदो म आवह॥\nतां म आवह जातवेदो लक्ष्मीमनपगामिनीम्।\nयस्यां हिरण्यं विन्देयं गामश्वं पुरुषानहम्॥" },
      { title: "कमल-गन्ध-पुष्प", instruction: "कमल के फूल और चंदन अर्पित करें।", mantra: "ॐ महालक्ष्म्यै नमः — गन्धं पुष्पाणि समर्पयामि।\nपद्मालया पद्मवक्त्रा पद्माक्षी पद्मसम्भवा।\nतन्मे भजतु पद्माढ्या पद्मविभ्रमा॥" },
      { title: "खीर-नैवेद्य", instruction: "खीर और मिठाई का नैवेद्य अर्पित करें।", mantra: "ॐ महालक्ष्म्यै नमः — नैवेद्यं निवेदयामि।\nखीरं मिष्टान्नं फलानि च समर्पयामि।" },
      { title: "आरती", instruction: "माँ लक्ष्मी की आरती करें।", mantra: "ॐ जय लक्ष्मी माता मैया जय लक्ष्मी माता।\nतुमको निशदिन सेवत हर विष्णु विधाता॥\nउमा रमा ब्रह्माणी तुम ही जग-माता।\nसूर्य-चन्द्रमा ध्यावत नारद ऋषि गाता॥" },
    ],
  },
  {
    id: "hanuman", emoji: "🐒", name: "हनुमान पूजन", desc: "श्री हनुमान चालीसा सहित",
    duration: "20 मि", category: "dev",
    gradient: "linear-gradient(135deg,#b45309,#f97316)",
    steps: [
      { title: "हनुमान आवाहन", instruction: "हनुमानजी की प्रतिमा या चित्र के सामने बैठें।", mantra: "ॐ हनुमते नमः।\nआञ्जनेयाय विद्महे वायुपुत्राय धीमहि।\nतन्नो हनुमत् प्रचोदयात्॥" },
      { title: "सिन्दूर-चोला", instruction: "सिन्दूर और चमेली के तेल से अभिषेक करें।", mantra: "ॐ हनुमते नमः — सिन्दूरं समर्पयामि।\nचोला सिन्दूर को अर्पण करूँ।\nसंकट-मोचन महाबलीर॥" },
      { title: "चालीसा पाठ", instruction: "हनुमान चालीसा का पाठ करें।", mantra: "श्रीगुरु चरन सरोज रज निज मन मुकुर सुधारि।\nबरनउँ रघुबर बिमल जसु जो दायकु फल चारि॥\nजय हनुमान ज्ञान गुन सागर।\nजय कपीस तिहुँ लोक उजागर॥\nराम दूत अतुलित बल धामा।\nअञ्जनि-पुत्र पवनसुत नामा॥" },
      { title: "बजरंग बाण", instruction: "बजरंग बाण का पाठ करें।", mantra: "निश्चय प्रेम प्रतीति ते, विनय करें सनमान।\nतेहि के कारज सकल शुभ, सिद्ध करें हनुमान॥" },
      { title: "प्रसाद-आरती", instruction: "प्रसाद चढ़ाएं और आरती करें।", mantra: "आरती कीजे हनुमान लला की।\nदुष्ट दलन रघुनाथ कला की॥\nजाके बल से गिरिवर काँपे।\nरोग-दोष जाके निकट न झाँके॥" },
    ],
  },
  {
    id: "tulsi", emoji: "🌿", name: "तुलसी पूजन", desc: "तुलसी माता का नित्य अर्चन",
    duration: "10 मि", category: "dev",
    gradient: "linear-gradient(135deg,#15803d,#22c55e)",
    steps: [
      { title: "तुलसी स्तुति", instruction: "तुलसी के पौधे के सामने खड़े होकर स्तुति करें।", mantra: "तुलस्यमृतजन्मासि सदा त्वं केशवप्रिया।\nकेशवार्थे सम्प्राप्ता पाहि मां प्रसीद ते॥\nनमस्तुलसि कल्याणि नमो विष्णुप्रिये शुभे।\nनमो मोक्षप्रदे देवि नमः सम्पत्प्रदायिके॥" },
      { title: "जल-चढ़ावा", instruction: "तुलसी जी को जल चढ़ाएं।", mantra: "ॐ तुलस्यै नमः — जलं समर्पयामि।\nतुलसी जल ग्रहण करो माँ, दूर करो संताप।\nविष्णु-प्रिया तुम जग-माता, नाशो मेरे पाप॥" },
      { title: "रोली-सिन्दूर अर्पण", instruction: "रोली और सिन्दूर अर्पित करें।", mantra: "ॐ तुलस्यै नमः — रोलीं सिन्दूरं समर्पयामि।\nहरि-भक्ति प्रदायिनि, पाप-विनाशिनि माते।" },
      { title: "दीपक", instruction: "तुलसी के पास दीपक जलाएं।", mantra: "ॐ तुलस्यै नमः — दीपं दर्शयामि।\nतुलसीं शालग्राममलां नित्यं पूजयेत्।\nसौभाग्यं सन्ततिं धन्यं सर्वाभीष्टं प्रयच्छति॥" },
      { title: "परिक्रमा", instruction: "तुलसी के पौधे की 3 या 7 बार परिक्रमा करें।", mantra: "तुलस्या रक्षितो विष्णुः तुलस्या रक्षितं जगत्।\nतुलसी रक्षते नित्यं तस्मात् तुलसीं नमामि॥" },
    ],
  },
  {
    id: "navgrah", emoji: "🌟", name: "नवग्रह पूजन", desc: "नौ ग्रहों की शांति पूजा",
    duration: "30 मि", category: "dev",
    gradient: "linear-gradient(135deg,#1e3a8a,#6366f1)",
    steps: [
      { title: "संकल्प", instruction: "हाथ में जल-फूल लेकर संकल्प करें।", mantra: "ॐ नवग्रह-शान्त्यर्थे, पूजनं करिष्ये।\nनमस्कुर्याद् ग्रहानेतान् सर्वकार्यार्थसिद्धये।" },
      { title: "सूर्य पूजन", instruction: "सूर्य देव को प्रणाम करें।", mantra: "ॐ सूर्याय नमः। जपाकुसुमसंकाशं काश्यपेयं महाद्युतिम्।\nतमोऽरिं सर्वपापघ्नं प्रणतोऽस्मि दिवाकरम्॥" },
      { title: "चन्द्र-मंगल पूजन", instruction: "चन्द्र और मंगल को प्रणाम करें।", mantra: "ॐ चन्द्राय नमः। दधिशंखतुषाराभं क्षीरोदार्णवसम्भवम्।\nनमामि शशिनं सोमं शम्भोर्मुकुटभूषणम्॥\nॐ अंगारकाय नमः।" },
      { title: "बुध-बृहस्पति पूजन", instruction: "बुध और गुरु को प्रणाम करें।", mantra: "ॐ बुधाय नमः। प्रियंगुकलिकाश्यामं रूपेणाप्रतिमं बुधम्।\nसौम्यं सौम्यगुणोपेतं तं बुधं प्रणमाम्यहम्॥\nॐ बृहस्पतये नमः।" },
      { title: "शुक्र-शनि पूजन", instruction: "शुक्र और शनि को प्रणाम करें।", mantra: "ॐ शुक्राय नमः। हिमकुन्दमृणालाभं दैत्यानां परमं गुरुम्।\nसर्वशास्त्रप्रवक्तारं भार्गवं प्रणमाम्यहम्॥\nॐ शनैश्चराय नमः।" },
      { title: "राहु-केतु पूजन", instruction: "राहु और केतु को प्रणाम करें।", mantra: "ॐ राहवे नमः। अर्धकायं महावीर्यं चन्द्रादित्यविमर्दनम्।\nसिंहिकागर्भसंभूतं तं राहुं प्रणमाम्यहम्॥\nॐ केतवे नमः।" },
      { title: "आरती-प्रदक्षिणा", instruction: "नवग्रह की आरती और परिक्रमा करें।", mantra: "ब्रह्मा मुरारि त्रिपुरान्तकारि\nभानुः शशी भूमिसुतो बुधश्च।\nगुरुश्च शुक्रः शनिराहुकेतवः\nसर्वे ग्रहाः शान्तिकराः भवन्तु॥" },
    ],
  },
  // ── व्रत-विधि ─────────────────────────────────────────────────────────────────
  {
    id: "satyanarayan", emoji: "🏺", name: "सत्यनारायण", desc: "व्रत-कथा पूजन",
    duration: "45 मि", category: "vrat",
    gradient: "linear-gradient(135deg,#0e7490,#06b6d4)",
    steps: [
      { title: "कलश स्थापना", instruction: "कलश में जल भर, आम के पत्ते और नारियल रखें।", mantra: "ॐ कलशे वरुणं देवं सपत्नीकं सवाहनम्।\nयागेऽस्मिन् पूजयिष्यामि ह्यावाहयाम्यहम्॥" },
      { title: "गणेश पूजन", instruction: "सर्वप्रथम श्री गणेशजी का संक्षिप्त पूजन करें।", mantra: "ॐ गं गणपतये नमः।\nविघ्नेश्वर नमस्तुभ्यं सर्वविघ्नं निवारय॥" },
      { title: "आवाहन", instruction: "भगवान सत्यनारायण को आमंत्रित करें।", mantra: "ॐ नमो भगवते वासुदेवाय।\nॐ सत्यनारायणाय नमः।\nआवाहनं — आसनं — पाद्यं — अर्घ्यं समर्पयामि।" },
      { title: "पंचामृत", instruction: "पंचामृत से अभिषेक करें।", mantra: "दुग्धेन — दध्ना — घृतेन\nमधुना — शर्करेण स्नपयामि।\nॐ सत्यनारायणाय नमः।" },
      { title: "पञ्जिरी नैवेद्य", instruction: "पंजीरी और पंचामृत का नैवेद्य अर्पित करें।", mantra: "ॐ सत्यनारायणाय नमः —\nनैवेद्यं निवेदयामि।\nपञ्जिरीं फलानि च समर्पयामि।" },
      { title: "कथा श्रवण", instruction: "सत्यनारायण कथा का पाठ सुनें।", mantra: "श्री विष्णु उवाच —\nसत्यनारायणव्रतं सर्वश्रेष्ठं\nसर्वपापप्रशमनं सर्वाभीष्टप्रदम्।\nभक्तिश्रद्धासमायुक्तः पूजयेत् परमेश्वरम्॥" },
      { title: "आरती", instruction: "सत्यनारायण भगवान की आरती करें।", mantra: "जय लक्ष्मीरमणा स्वामी जय लक्ष्मीरमणा।\nसत्यनारायण स्वामी जनपातक हरणा॥\nरत्नजड़ित सिंहासन अद्भुत छवि राजे।\nनारद करत निरंजन घण्टाध्वनि बाजे॥" },
    ],
  },
  {
    id: "ekadashi", emoji: "🌙", name: "एकादशी व्रत", desc: "हरि-पूजन एकादशी विधि",
    duration: "20 मि", category: "vrat",
    gradient: "linear-gradient(135deg,#4338ca,#818cf8)",
    steps: [
      { title: "व्रत संकल्प", instruction: "प्रातः स्नान के बाद संकल्प करें।", mantra: "ॐ विष्णवे नमः।\nममाखिल-पापक्षयपूर्वक-सर्वाभीष्टसिद्धये\nश्री विष्णु-प्रीत्यर्थे एकादशी-व्रतं करिष्ये।" },
      { title: "विष्णु पूजन", instruction: "भगवान विष्णु की विधिपूर्वक पूजा करें।", mantra: "शान्ताकारं भुजगशयनं पद्मनाभं सुरेशम्।\nविश्वाधारं गगनसदृशं मेघवर्णं शुभाङ्गम्।\nलक्ष्मीकान्तं कमलनयनं योगिभिर्ध्यानगम्यम्।\nवन्दे विष्णुं भवभयहरं सर्वलोकैकनाथम्॥" },
      { title: "विष्णु सहस्रनाम", instruction: "विष्णु सहस्रनाम का पाठ करें।", mantra: "विश्वं विष्णुर्वषट्कारो भूतभव्यभवत्प्रभुः।\nभूतकृत् भूतभृत् भावो भूतात्मा भूतभावनः।\nपूतात्मा परमात्मा च मुक्तानां परमागतिः॥" },
      { title: "जागरण-भजन", instruction: "रात्रि में भजन-कीर्तन करें।", mantra: "हरे राम हरे राम राम राम हरे हरे।\nहरे कृष्ण हरे कृष्ण कृष्ण कृष्ण हरे हरे॥" },
      { title: "द्वादशी पारण", instruction: "द्वादशी को पारण (व्रत तोड़ना) करें।", mantra: "अज्ञानतिमिरान्धस्य ज्ञानाञ्जनशलाकया।\nचक्षुरुन्मीलितं येन तस्मै श्री गुरवे नमः॥\nव्रत सम्पन्नं — हरिः ॐ।" },
    ],
  },
  {
    id: "mondayvrat", emoji: "🔱", name: "सोमवार व्रत", desc: "शिव-पार्वती पूजा व उपवास",
    duration: "20 मि", category: "vrat",
    gradient: "linear-gradient(135deg,#334155,#64748b)",
    steps: [
      { title: "व्रत संकल्प", instruction: "सोमवार सूर्योदय से पूर्व स्नान करके संकल्प लें।", mantra: "ॐ नमः शिवाय।\nममाखिलपापक्षयार्थे सोमवारव्रतं करिष्ये।\nशिव-पार्वती-प्रीत्यर्थे उपवासं आचरिष्ये।" },
      { title: "रुद्राभिषेक", instruction: "शिवलिंग पर जल-दूध का अभिषेक करें।", mantra: "ॐ त्र्यम्बकं यजामहे सुगन्धिं पुष्टिवर्धनम्।\nउर्वारुकमिव बन्धनान् मृत्योर्मुक्षीय मामृतात्॥\n(21 बार जप करें)" },
      { title: "बेलपत्र-धतूरा", instruction: "बेलपत्र और धतूरे का फूल चढ़ाएं।", mantra: "बिल्वाष्टकं पठेन्नित्यं शिवलिंगस्य चान्तिके।\nशिवलोकमवाप्नोति शिवेन सह मोदते॥" },
      { title: "शिव चालीसा", instruction: "श्री शिव चालीसा का पाठ करें।", mantra: "जय गणेश गिरिजा सुवन, मंगल मूल सुजान।\nकहत अयोध्यादास तुम, देहु अभय वरदान॥\nजय गिरिजापति दीनदयाला। सदा करत सन्तन प्रतिपाला॥" },
      { title: "व्रत-कथा पारण", instruction: "सोमवार कथा सुनकर पारण करें।", mantra: "ॐ नमः शिवाय — व्रत सम्पन्नम्।\nशिवाय नमः शिवाय नमः शिवाय नमः।" },
    ],
  },
  // ── सायंकाल ──────────────────────────────────────────────────────────────────
  {
    id: "sayam", emoji: "🌇", name: "सायंकालीन आरती", desc: "सायं पूजन व दीप-आरती",
    duration: "10 मि", category: "sayam",
    gradient: "linear-gradient(135deg,#7c3aed,#a855f7)",
    steps: [
      { title: "दीप-प्रज्ज्वलन", instruction: "सायं सूर्यास्त के समय दीपक जलाएं।", mantra: "शुभं करोति कल्याणं आरोग्यं धनसम्पदाम्।\nशत्रुबुद्धिविनाशाय दीपज्योतिर्नमोऽस्तु ते॥" },
      { title: "तुलसी दीप", instruction: "तुलसी के पास दीपक रखकर प्रणाम करें।", mantra: "तुलसी श्री सखि शुभे पापहारिणि पुण्यदे।\nनमस्ते नारदनुते नारायणमनःप्रिये॥" },
      { title: "सायं प्रार्थना", instruction: "परिवार के साथ सायंकालीन प्रार्थना करें।", mantra: "त्वमेव माता च पिता त्वमेव\nत्वमेव बन्धुश्च सखा त्वमेव।\nत्वमेव विद्या द्रविणं त्वमेव\nत्वमेव सर्वं मम देवदेव॥" },
      { title: "शयन प्रार्थना", instruction: "सोने से पहले भगवान को प्रणाम करें।", mantra: "कर-चरण कृतं वाक्-कायजं कर्मजं वा\nश्रवण-नयन-जं वा मानसं वापराधम्।\nविहितमविहितं वा सर्वमेतत् क्षमस्व\nजय जय करुणाब्धे श्री-महादेव शम्भो॥" },
    ],
  },
  {
    id: "aarti_sham", emoji: "🪔", name: "संध्या आरती", desc: "देव-पूजन सायंकालीन आरती",
    duration: "10 मि", category: "sayam",
    gradient: "linear-gradient(135deg,#9a3412,#ea580c)",
    steps: [
      { title: "धूप-दीप", instruction: "मंदिर में धूप-दीप जलाएं।", mantra: "ॐ — धूपं समर्पयामि। ॐ — दीपं दर्शयामि।\nआनन्दं कुरु देव त्वं भक्तानां हृदयेषु च।" },
      { title: "घंटा-नाद", instruction: "मंदिर की घंटी बजाएं।", mantra: "आगमार्थं तु देवानां गमनार्थं तु रक्षसाम्।\nकुर्वे घण्टारवं तत्र देवताह्वान-लक्षणम्॥" },
      { title: "विश्वदेव आरती", instruction: "सभी देवताओं की संयुक्त आरती करें।", mantra: "ॐ जय जगदीश हरे स्वामी जय जगदीश हरे।\nभक्त जनों के संकट क्षण में दूर करे॥\nजो ध्यावे फल पावे दुख विनसे मन का।\nसुख सम्पति घर आवे कष्ट मिटे तन का॥" },
      { title: "शांति-पाठ", instruction: "शांति पाठ से संध्या पूजन समाप्त करें।", mantra: "ॐ द्यौः शान्तिरन्तरिक्षं शान्तिः\nपृथिवी शान्तिरापः शान्तिरोषधयः शान्तिः।\nवनस्पतयः शान्तिर्विश्वे देवाः शान्तिः\nब्रह्म शान्तिः सर्वं शान्तिः शान्तिरेव शान्तिः\nसा मा शान्तिरेधि॥\nॐ शान्तिः शान्तिः शान्तिः॥" },
    ],
  },
];

// ─── Categories ────────────────────────────────────────────────────────────────
const CATS: { id: Category; label: string; emoji: string }[] = [
  { id: "all",    label: "सभी",       emoji: "🕉️" },
  { id: "pratah", label: "प्रातःकाल", emoji: "🌅" },
  { id: "dev",    label: "देव पूजन",  emoji: "🪔" },
  { id: "vrat",   label: "व्रत-विधि", emoji: "📿" },
  { id: "sayam",  label: "सायंकाल",   emoji: "🌇" },
];

// ─── TTS — "onyx" male voice via API (browser speech fallback) ───────────────
const BASE = import.meta.env.BASE_URL.replace(/\/$/, "");

// Web Audio API context — unlocked synchronously during user gesture so audio
// plays even after a slow network fetch (HTMLAudioElement.play() would be blocked
// by the browser autoplay policy once the gesture context expires after ~1 second).
let _audioCtx: AudioContext | null = null;
let _currentSource: AudioBufferSourceNode | null = null;

function ensureAudioCtx(): AudioContext {
  if (!_audioCtx) {
    _audioCtx = new (window.AudioContext ?? (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)();
  }
  if (_audioCtx.state === "suspended") void _audioCtx.resume();
  return _audioCtx;
}

let _ttsAbort: AbortController | null = null;

function ttsCancelCurrent() {
  if (_currentSource) {
    _currentSource.onended = null; // prevent stale onEnd firing auto-advance
    try { _currentSource.stop(); } catch { /* already ended */ }
    _currentSource = null;
  }
  // Abort any in-flight TTS fetch so it never returns and tries to play
  _ttsAbort?.abort();
  _ttsAbort = null;
  window.speechSynthesis?.cancel();
}

function ttsFallback(text: string, onEnd?: () => void) {
  const synth = window.speechSynthesis;
  synth.cancel();
  const utt = new SpeechSynthesisUtterance(text);
  utt.lang   = "hi-IN";
  utt.rate   = 0.72;
  utt.pitch  = 0.70;
  utt.volume = 1.0;
  const applyVoice = () => {
    const voices = synth.getVoices();
    const hiMale = voices.find(v => v.lang.startsWith("hi") && /male|man|deepak|hemant|rajan/i.test(v.name));
    const hi     = hiMale ?? voices.find(v => v.lang.startsWith("hi")) ?? voices.find(v => v.lang.startsWith("en-IN"));
    if (hi) utt.voice = hi;
  };
  applyVoice();
  if (!synth.getVoices().length) synth.addEventListener("voiceschanged", applyVoice, { once: true });
  utt.onend   = onEnd ?? null;
  utt.onerror = (e: SpeechSynthesisErrorEvent) => { if (e.error !== "interrupted" && onEnd) onEnd(); };
  synth.speak(utt);
}

async function ttsSpeak(text: string, onEnd?: () => void) {
  // ttsCancelCurrent() already aborts any previous _ttsAbort and nulls onended
  ttsCancelCurrent();
  // Unlock AudioContext immediately during the user gesture (synchronous).
  // This persists even while we await the slow network fetch below.
  const ctx = ensureAudioCtx();
  // Fresh abort controller for THIS request — stored so ttsCancelCurrent() can
  // kill it if the user navigates or taps a new step before it returns.
  const abort = new AbortController();
  _ttsAbort = abort;
  try {
    const resp = await fetch(`${BASE}/api/openai/tts-puja`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text }),
      signal: abort.signal,
    });
    if (!resp.ok) throw new Error("tts_api_fail");
    const arrayBuf = await resp.arrayBuffer();
    const decoded  = await ctx.decodeAudioData(arrayBuf);
    const src = ctx.createBufferSource();
    src.buffer = decoded;
    src.connect(ctx.destination);
    // Stop any source that won its own race while this fetch was in-flight.
    // Null onended FIRST so its auto-advance callback does not fire.
    if (_currentSource) {
      _currentSource.onended = null;
      try { _currentSource.stop(); } catch { /* already ended */ }
      _currentSource = null;
    }
    _currentSource = src;
    src.onended = () => { _currentSource = null; onEnd?.(); };
    src.start(0);
  } catch (e) {
    // AbortError = intentionally cancelled — do not fall back, do not call onEnd
    if ((e as { name?: string }).name === "AbortError") return;
    ttsFallback(text, onEnd);
  }
}

// ─── CDN / pre-recorded MP3 playback ─────────────────────────────────────────
let _cdnAudio: HTMLAudioElement | null = null;

function destroyCdnAudio() {
  if (!_cdnAudio) return;
  _cdnAudio.pause();
  _cdnAudio.onended = null;
  _cdnAudio.onerror = null;
  _cdnAudio.src     = "";
  _cdnAudio.load();
  _cdnAudio         = null;
}

function playCdnAudio(url: string, onEnd?: () => void) {
  destroyCdnAudio();
  const a = new Audio(url);
  _cdnAudio = a;
  a.onended = () => { _cdnAudio = null; onEnd?.(); };
  a.onerror = () => { _cdnAudio = null; onEnd?.(); };
  void a.play();
}

/** Stop everything — both AudioContext/TTS path AND CDN HTMLAudioElement. */
function cancelAll() {
  ttsCancelCurrent();
  destroyCdnAudio();
}

// ─── Main ────────────────────────────────────────────────────────────────────
export default function PujaAkashvani() {
  const [, navigate]  = useLocation();
  const { tx } = useLang();
  const [cat, setCat] = useState<Category>("all");
  const [puja, setPuja]           = useState<PujaItem | null>(null);
  const [stepIdx, setStepIdx]     = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isDone, setIsDone]       = useState(false);
  const [pujaRashi, setPujaRashi] = useState("");
  const [autoAdv, setAutoAdv]     = useState(true);
  const [muted, setMuted]         = useState(false);

  const autoAdvRef  = useRef(true);
  const mutedRef    = useRef(false);
  const pujaRef     = useRef<PujaItem | null>(null);
  const stepIdxRef  = useRef(0);

  const filtered = cat === "all" ? PUJAS : PUJAS.filter(p => p.category === cat);

  // ── Layer 1 helper — call before every navigate() ──────────────────────────
  const handlePageLeave = useCallback((dest: string) => {
    cancelAll();
    navigate(dest);
  }, [navigate]);

  // ── Layers 2, 3 & 4 — browser-level navigation + tab visibility ────────────
  useEffect(() => {
    const destroy = () => cancelAll();
    // CDN HTMLAudioElement: pause (can resume). AudioContext/TTS: stop (one-shot).
    // setIsPlaying setter is stable (React guarantee) so safe in empty-dep effect.
    const pauseOnHide = () => {
      if (document.visibilityState === "hidden") {
        _cdnAudio?.pause();   // keep alive so user can resume on return
        ttsCancelCurrent();   // AudioBufferSourceNode is one-shot — must stop
        setIsPlaying(false);
      }
    };
    window.addEventListener("pagehide",           destroy);
    window.addEventListener("beforeunload",       destroy);
    document.addEventListener("visibilitychange", pauseOnHide);
    return () => {
      window.removeEventListener("pagehide",           destroy);
      window.removeEventListener("beforeunload",       destroy);
      document.removeEventListener("visibilitychange", pauseOnHide);
      // Also cancel on React unmount (SPA route change)
      destroy();
    };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // ── TTS chain ───────────────────────────────────────────────────────────────
  const speakStep = useCallback((pi: PujaItem, idx: number) => {
    if (mutedRef.current) { setIsPlaying(false); return; }
    setIsPlaying(true);
    if (pi.src) {
      // CDN audio: start the full MP3 only on step 0.
      // Navigating to later steps keeps the same audio playing — no restart.
      if (idx === 0) {
        playCdnAudio(pi.src, () => { setIsPlaying(false); setIsDone(true); });
      }
      return;
    }
    const s = pi.steps[idx];
    ttsSpeak(`${s.title}। ${s.instruction} ${s.mantra}`, () => {
      setIsPlaying(false);
      if (autoAdvRef.current && !mutedRef.current) {
        if (idx < pi.steps.length - 1) {
          const next = idx + 1;
          stepIdxRef.current = next;
          setStepIdx(next);
          setTimeout(() => speakStep(pi, next), 800);
        } else {
          setIsDone(true);
        }
      }
    });
  }, []);

  const startPuja = useCallback((p: PujaItem) => {
    cancelAll();
    pujaRef.current    = p;
    stepIdxRef.current = 0;
    setIsDone(false);
    setIsPlaying(false);
    setStepIdx(0);
    setPuja(p);
    if (autoAdvRef.current && !mutedRef.current) speakStep(p, 0);
  }, [speakStep]);

  const goToStep = (idx: number) => {
    if (!puja || idx < 0 || idx >= puja.steps.length) return;
    // CDN items: let the full-MP3 keep playing while the user browses steps
    if (!puja.src) ttsCancelCurrent();
    stepIdxRef.current = idx;
    setStepIdx(idx);
    setIsDone(false);
    if (!puja.src && autoAdvRef.current && !mutedRef.current) speakStep(puja, idx);
    else if (!puja.src) setIsPlaying(false);
  };

  const handlePlayPause = () => {
    if (puja?.src) {
      // CDN HTMLAudioElement supports pause/resume
      if (isPlaying) {
        _cdnAudio?.pause();
        setIsPlaying(false);
      } else if (_cdnAudio) {
        void _cdnAudio.play();
        setIsPlaying(true);
      } else {
        speakStep(puja, 0); // no instance yet — (re)start from beginning
      }
      return;
    }
    if (isPlaying) {
      // Stop Web Audio source or browser speech
      ttsCancelCurrent();
      setIsPlaying(false);
    } else if (window.speechSynthesis?.paused) {
      window.speechSynthesis.resume();
      setIsPlaying(true);
    } else if (puja) {
      // Restart current step (AudioBufferSourceNode is one-shot, can't resume mid-play)
      speakStep(puja, stepIdx);
    }
  };

  const toggleMute = () => {
    const next = !mutedRef.current;
    mutedRef.current = next;
    setMuted(next);
    if (next) { cancelAll(); setIsPlaying(false); }
  };

  const toggleAutoAdv = () => {
    const next = !autoAdvRef.current;
    autoAdvRef.current = next;
    setAutoAdv(next);
  };

  const exitPuja = () => {
    cancelAll();
    setIsPlaying(false);
    setPuja(null);
    setIsDone(false);
  };

  const currentStep = puja ? puja.steps[stepIdx] : null;

  // ── Puja guide screen ───────────────────────────────────────────────────────
  if (puja) {
    return (
      <div className="min-h-screen" style={{ background: "#fff7ed" }}>
        {/* Header */}
        <div className="sticky top-0 z-30 px-4 py-3 flex items-center gap-3 bg-white border-b border-orange-100" style={{ boxShadow: "0 2px 10px rgba(180,60,0,0.08)" }}>
          <button onClick={exitPuja} aria-label="पूजा-सूची पर वापस जाएं" className="p-1.5 rounded-lg" style={{ background: "rgba(185,28,28,0.07)" }}>
            <ArrowLeft className="w-5 h-5" style={{ color: "#7f1d1d" }} />
          </button>
          <div>
            <p className="hindi-title font-bold text-sm" style={{ color: "#7f1d1d" }}>{puja.emoji} {puja.name}</p>
            <p className="hindi-body text-[10px] text-gray-400">{puja.steps.length} चरण · {puja.duration}</p>
          </div>
          <div className="ml-auto flex items-center gap-2">
            <button
              onClick={toggleMute}
              className="p-1.5 rounded-lg"
              aria-label={muted ? "ध्वनि चालू करें" : "ध्वनि बंद करें"}
              style={{ background: muted ? "rgba(185,28,28,0.07)" : "transparent" }}
            >
              {muted
                ? <VolumeX className="w-5 h-5" style={{ color: "#b91c1c" }} />
                : <Volume2 className="w-5 h-5" style={{ color: "#9ca3af" }} />}
            </button>
          </div>
        </div>

        <div className="max-w-lg mx-auto px-4 py-5 pb-24 space-y-4">
          {/* Progress bar */}
          <div className="rounded-2xl overflow-hidden bg-white border border-orange-100 p-4" style={{ boxShadow: "0 2px 12px rgba(180,60,0,0.06)" }}>
            <div className="flex items-center justify-between mb-2">
              <span className="hindi-body text-xs text-gray-500">प्रगति</span>
              <span className="hindi-body text-xs font-bold" style={{ color: "#7f1d1d" }}>{stepIdx + 1} / {puja.steps.length}</span>
            </div>
            <div className="h-2 rounded-full bg-orange-50 overflow-hidden">
              <div
                className="h-full rounded-full transition-all duration-500"
                style={{ width: `${((stepIdx + 1) / puja.steps.length) * 100}%`, background: puja.gradient }}
              />
            </div>
            {/* Step dots */}
            <div className="flex gap-1.5 mt-3 flex-wrap">
              {puja.steps.map((_, i) => (
                <button
                  key={i}
                  onClick={() => goToStep(i)}
                  className="rounded-full transition-all duration-300"
                  style={{
                    width: i === stepIdx ? 24 : 10,
                    height: 10,
                    background: i < stepIdx ? "#b91c1c" : i === stepIdx ? puja.gradient : "#fde8d8",
                    border: i === stepIdx ? "none" : "1.5px solid #fcd9c5",
                  }}
                />
              ))}
            </div>
          </div>

          {/* Current step card */}
          {currentStep && (
            <div
              className="rounded-2xl p-5 text-white"
              style={{ background: puja.gradient, boxShadow: "0 6px 24px rgba(180,60,0,0.2)" }}
            >
              <div className="flex items-center gap-2 mb-3">
                <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-white/20">चरण {stepIdx + 1}</span>
                {isPlaying && (
                  <span className="flex items-center gap-1 text-xs bg-white/20 px-2 py-0.5 rounded-full">
                    <span className="w-1.5 h-1.5 rounded-full bg-yellow-300 animate-pulse" />
                    आकाशवाणी
                  </span>
                )}
              </div>
              <h3 className="hindi-title font-bold text-xl mb-2">{currentStep.title}</h3>
              <p className="hindi-body text-sm opacity-90 leading-relaxed mb-4">{currentStep.instruction}</p>
              <div className="bg-white/15 rounded-xl p-3">
                <p className="hindi-body text-xs opacity-70 mb-1">मंत्र / पाठ</p>
                <p className="hindi-body text-sm leading-loose whitespace-pre-line">{currentStep.mantra}</p>
              </div>
            </div>
          )}

          {/* ── Mid-puja rashi personalization (shows after first step) ── */}
          {puja && stepIdx >= 1 && !isDone && (
            <div style={{ background: "linear-gradient(135deg,#fffbeb,#fff7ed)",
              border: "1.5px solid rgba(217,119,6,0.28)", borderRadius: 18, padding: 16 }}>
              {!pujaRashi ? (
                <>
                  <p className="hindi-title" style={{ color: "#92400e", fontSize: 14,
                    fontWeight: 700, marginBottom: 4 }}>✨ आपकी राशि के लिए विशेष मंत्र</p>
                  <p className="hindi-body" style={{ color: "#6b7280", fontSize: 12,
                    marginBottom: 12 }}>राशि चुनें — {puja.name} का व्यक्तिगत मंत्र पाएं</p>
                  <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 7 }}>
                    {["मेष","वृषभ","मिथुन","कर्क","सिंह","कन्या","तुला","वृश्चिक","धनु","मकर","कुंभ","मीन"].map(r => (
                      <button key={r} onClick={() => setPujaRashi(r)}
                        className="hindi-body"
                        style={{ padding: "7px 2px", borderRadius: 10,
                          border: "1.5px solid rgba(217,119,6,0.25)",
                          background: "#fff", color: "#7f1d1d",
                          fontSize: 11, fontWeight: 600, cursor: "pointer" }}>
                        {r}
                      </button>
                    ))}
                  </div>
                </>
              ) : (
                <>
                  <p className="hindi-title" style={{ color: "#92400e", fontSize: 14,
                    fontWeight: 700, marginBottom: 8 }}>✨ {pujaRashi} राशि — विशेष मंत्र</p>
                  <p className="hindi-body" style={{ color: "#374151", fontSize: 13,
                    lineHeight: 1.8, padding: "10px 12px",
                    background: "rgba(255,255,255,0.75)", borderRadius: 10 }}>
                    {({"मेष":"ॐ भौमाय नमः — शक्ति और साहस मिले।","वृषभ":"ॐ शुक्राय नमः — ऐश्वर्य और सुख मिले।","मिथुन":"ॐ बुधाय नमः — बुद्धि और विद्या मिले।","कर्क":"ॐ चंद्राय नमः — मन की शांति मिले।","सिंह":"ॐ सूर्याय नमः — यश और पद मिले।","कन्या":"ॐ बुधाय नमः — सफलता और कुशलता मिले।","तुला":"ॐ शुक्राय नमः — प्रेम और समृद्धि मिले।","वृश्चिक":"ॐ भौमाय नमः — रक्षा और विजय मिले।","धनु":"ॐ बृहस्पतये नमः — ज्ञान और गुरुकृपा मिले।","मकर":"ॐ शनये नमः — कर्म और धैर्य मिले।","कुंभ":"ॐ शनये नमः — न्याय और उन्नति मिले।","मीन":"ॐ बृहस्पतये नमः — भक्ति और मोक्ष मिले।"} as Record<string,string>)[pujaRashi]}
                  </p>
                  <button onClick={() => setPujaRashi("")}
                    style={{ marginTop: 8, background: "none", border: "none",
                      color: "#9ca3af", fontSize: 11, cursor: "pointer" }}>
                    राशि बदलें ×
                  </button>
                </>
              )}
            </div>
          )}

          {/* Done card */}
          {isDone && (
            <div className="rounded-2xl p-5 text-center bg-white border border-orange-100" style={{ boxShadow: "0 4px 16px rgba(180,60,0,0.1)" }}>
              <div className="text-4xl mb-2">🙏</div>
              <h3 className="hindi-title font-bold text-lg mb-1" style={{ color: "#7f1d1d" }}>पूजन सम्पन्न</h3>
              <p className="hindi-body text-xs text-gray-500 mb-4">
                आपकी {puja.name} सफलतापूर्वक पूर्ण हुई।<br />भगवान आपकी मनोकामना पूर्ण करें।
              </p>
              <div style={{ display: "flex", flexDirection: "column", gap: 10, marginBottom: 14 }}>
                <button
                  onClick={() => window.open(`https://wa.me/?text=${encodeURIComponent(`🙏 आज मैंने ${puja.name} पूरी की!\n\nSankatharan AI पर मुफ्त पूजा गाइड पाएं:\nhttps://www.sankatharan.in/puja-akashvani`)}`, "_blank")}
                  style={{ width: "100%", padding: "11px", borderRadius: 12,
                    border: "1.5px solid #25d366", background: "#f0fdf4",
                    color: "#15803d", fontSize: 13, fontWeight: 700, cursor: "pointer",
                    fontFamily: "'Noto Sans Devanagari',sans-serif" }}
                >
                  📱 दोस्त को पूजा का न्योता भेजें
                </button>
                <button
                  onClick={() => window.open(`https://wa.me/919129224225?text=${encodeURIComponent(`नमस्ते! मैंने आज ${puja.name} पूरी की। क्या आप मेरी राशि के अनुसार Full Puja Report दे सकते हैं?`)}`, "_blank")}
                  style={{ width: "100%", padding: "11px", borderRadius: 12,
                    border: "none", background: "linear-gradient(135deg,#7f1d1d,#ea580c)",
                    color: "#fff", fontSize: 13, fontWeight: 700, cursor: "pointer",
                    fontFamily: "'Noto Sans Devanagari',sans-serif" }}
                >
                  🔯 Full Puja Report WhatsApp पर पाएं
                </button>
              </div>
              <button
                onClick={exitPuja}
                style={{ background: "none", border: "none", cursor: "pointer",
                  color: "#9ca3af", fontSize: 13, fontFamily: "'Noto Sans Devanagari',sans-serif" }}
              >
                पूजा-सूची पर वापस जाएं →
              </button>
            </div>
          )}

          {/* Controls */}
          <div className="rounded-2xl p-4 bg-white border border-orange-100" style={{ boxShadow: "0 2px 12px rgba(180,60,0,0.06)" }}>
            <div className="flex items-center justify-center gap-4 mb-3">
              <button onClick={() => goToStep(stepIdx - 1)} disabled={stepIdx === 0} aria-label="पिछला चरण" className="p-2.5 rounded-xl disabled:opacity-30 transition-all" style={{ background: "rgba(185,28,28,0.07)" }}>
                <SkipBack className="w-5 h-5" style={{ color: "#7f1d1d" }} />
              </button>
              <button
                onClick={handlePlayPause}
                aria-label={isPlaying ? "रोकें" : "चलाएं"}
                className="w-14 h-14 rounded-full flex items-center justify-center transition-all active:scale-95"
                style={{ background: "linear-gradient(135deg,#7f1d1d,#ea580c)", boxShadow: "0 4px 16px rgba(185,28,28,0.35)" }}
              >
                {isPlaying
                  ? <Pause className="w-6 h-6 text-white" />
                  : <Play  className="w-6 h-6 text-white ml-0.5" />}
              </button>
              <button onClick={() => goToStep(stepIdx + 1)} disabled={stepIdx === puja.steps.length - 1} aria-label="अगला चरण" className="p-2.5 rounded-xl disabled:opacity-30 transition-all" style={{ background: "rgba(185,28,28,0.07)" }}>
                <SkipForward className="w-5 h-5" style={{ color: "#7f1d1d" }} />
              </button>
            </div>
            <div className="flex items-center justify-center gap-3">
              <button
                onClick={toggleAutoAdv}
                className="flex items-center gap-1.5 text-xs hindi-body px-3 py-1.5 rounded-full font-medium transition-all"
                style={{ background: autoAdv ? "rgba(185,28,28,0.1)" : "rgba(0,0,0,0.04)", color: autoAdv ? "#b91c1c" : "#9ca3af" }}
              >
                <span className="text-[10px]">{autoAdv ? "✓" : "○"}</span> स्वचालित
              </button>
              <span className="text-gray-200">|</span>
              <span className="hindi-body text-xs text-gray-400">{muted ? "🔇 मूक" : "🔊 आकाशवाणी"}</span>
            </div>
          </div>

          {/* All steps list */}
          <div className="rounded-2xl bg-white border border-orange-100 overflow-hidden" style={{ boxShadow: "0 2px 12px rgba(180,60,0,0.06)" }}>
            <div className="px-4 pt-4 pb-2">
              <p className="hindi-title font-bold text-sm" style={{ color: "#7f1d1d" }}>सभी चरण</p>
            </div>
            {puja.steps.map((s, i) => (
              <button
                key={i}
                onClick={() => goToStep(i)}
                className="w-full flex items-center gap-3 px-4 py-3 border-t border-orange-50 text-left transition-colors"
                style={{ background: i === stepIdx ? "rgba(185,28,28,0.05)" : "transparent" }}
              >
                <div
                  className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0"
                  style={{
                    background: i < stepIdx ? "#b91c1c" : i === stepIdx ? puja.gradient : "#fde8d8",
                    color: i <= stepIdx ? "#fff" : "#9ca3af",
                  }}
                >
                  {i < stepIdx ? "✓" : i + 1}
                </div>
                <div>
                  <p className="hindi-body text-sm font-semibold" style={{ color: i === stepIdx ? "#7f1d1d" : "#374151" }}>{s.title}</p>
                  <p className="hindi-body text-[10px] text-gray-400 line-clamp-1">{s.instruction}</p>
                </div>
              </button>
            ))}
          </div>
        </div>
      </div>
    );
  }

  // ── Puja list screen ────────────────────────────────────────────────────────
  return (
    <div className="min-h-screen" style={{ background: "#fff7ed" }}>
      {/* Header */}
      <div className="sticky top-0 z-30 bg-white border-b border-orange-100" style={{ boxShadow: "0 2px 10px rgba(180,60,0,0.08)" }}>
        <div className="max-w-lg mx-auto px-4 py-3 flex items-center gap-3">
          <button onClick={() => handlePageLeave("/")} aria-label="होम पर वापस जाएं" className="p-1.5 rounded-lg" style={{ background: "rgba(185,28,28,0.07)" }}>
            <ArrowLeft className="w-5 h-5" style={{ color: "#7f1d1d" }} />
          </button>
          <div>
            <p className="hindi-title font-bold text-base" style={{ color: "#7f1d1d" }}>🪔 {tx("पूजा आकाशवाणी", "Puja Akashvani")}</p>
            <p className="hindi-body text-[10px] text-gray-400">नित्यकर्म-पूजाप्रकाश — {PUJAS.length} पूजाएं</p>
          </div>
        </div>
        {/* Category tabs */}
        <div className="max-w-lg mx-auto px-4 pb-3">
          <div className="flex gap-2 overflow-x-auto scrollbar-hide pb-0.5">
            {CATS.map(c => (
              <button
                key={c.id}
                onClick={() => setCat(c.id)}
                className="flex-shrink-0 flex items-center gap-1 px-3 py-1.5 rounded-full text-xs hindi-body font-semibold transition-all"
                style={{
                  background: cat === c.id ? "linear-gradient(135deg,#7f1d1d,#ea580c)" : "#fff7ed",
                  color:      cat === c.id ? "#fff" : "#7f1d1d",
                  border:     cat === c.id ? "none" : "1.5px solid rgba(185,28,28,0.15)",
                }}
              >
                {c.emoji} {c.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="max-w-lg mx-auto px-4 py-4 pb-28 space-y-3">
        {/* Banner */}
        <div
          className="rounded-2xl px-4 py-4 flex items-center gap-3"
          style={{ background: "linear-gradient(135deg,#7f1d1d,#b91c1c,#ea580c)" }}
        >
          <div className="text-3xl">🔊</div>
          <div>
            <p className="hindi-title font-bold text-white text-sm">आकाशवाणी — वाणी मार्गदर्शन</p>
            <p className="hindi-body text-xs text-orange-100">पूजा चुनें → AI पंडित जी चरण-दर-चरण बताएंगे</p>
          </div>
        </div>

        {/* Puja cards */}
        <div className="grid grid-cols-2 gap-3">
          {filtered.map(p => (
            <button
              key={p.id}
              onClick={() => startPuja(p)}
              className="rounded-2xl overflow-hidden text-left transition-all active:scale-95"
              style={{ boxShadow: "0 4px 16px rgba(180,60,0,0.10)" }}
            >
              <div className="h-24 flex items-center justify-center text-4xl relative" style={{ background: p.gradient }}>
                {p.emoji}
                <div className="absolute bottom-0 left-0 right-0 h-8 bg-gradient-to-t from-black/20 to-transparent" />
              </div>
              <div className="bg-white px-3 py-2.5">
                <p className="hindi-title font-bold text-sm leading-tight" style={{ color: "#1f2937" }}>{p.name}</p>
                <p className="hindi-body text-[10px] text-gray-400 mt-0.5 line-clamp-1">{p.desc}</p>
                <div className="flex items-center gap-1.5 mt-1.5">
                  <span className="text-[10px] px-2 py-0.5 rounded-full hindi-body font-semibold" style={{ background: "rgba(185,28,28,0.07)", color: "#7f1d1d" }}>
                    ⏱ {p.duration}
                  </span>
                  <span className="text-[10px] text-gray-400 hindi-body">{p.steps.length} चरण</span>
                </div>
              </div>
            </button>
          ))}
        </div>

        {filtered.length === 0 && (
          <div className="text-center py-12">
            <div className="text-4xl mb-3">🙏</div>
            <p className="hindi-title font-bold text-base" style={{ color: "#7f1d1d" }}>जल्द आ रहा है</p>
            <p className="hindi-body text-xs text-gray-400 mt-1">इस श्रेणी में और पूजाएं जोड़ी जाएंगी</p>
          </div>
        )}
      </div>
    </div>
  );
}
