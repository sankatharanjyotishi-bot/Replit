import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { useLang } from "../hooks/useLang";
import { useMeta } from "@/hooks/useMeta";
import { openRazorpay, verifyPayment } from "@/lib/razorpay";

// ─── Config ───────────────────────────────────────────────────────────────────
const WA_NUM  = "919129224225";

// ─── Lookup tables ────────────────────────────────────────────────────────────
const R  = ["मेष","वृषभ","मिथुन","कर्क","सिंह","कन्या","तुला","वृश्चिक","धनु","मकर","कुम्भ","मीन"];
const P  = [
  {hi:"सूर्य", abbr:"सू",en:"Sun"    },
  {hi:"चंद्र", abbr:"चं",en:"Moon"   },
  {hi:"मंगल",  abbr:"मं",en:"Mars"   },
  {hi:"बुध",   abbr:"बु",en:"Mercury"},
  {hi:"गुरु",  abbr:"गु",en:"Jupiter"},
  {hi:"शुक्र", abbr:"शु",en:"Venus"  },
  {hi:"शनि",   abbr:"श", en:"Saturn" },
  {hi:"राहु",  abbr:"रा",en:"Rahu"   },
  {hi:"केतु",  abbr:"के",en:"Ketu"   },
];
const NAKS = [
  "अश्विनी","भरणी","कृत्तिका","रोहिणी","मृगशिरा","आर्द्रा","पुनर्वसु","पुष्य","आश्लेषा",
  "मघा","पूर्वाफाल्गुनी","उत्तराफाल्गुनी","हस्त","चित्रा","स्वाति","विशाखा","अनुराधा","ज्येष्ठा",
  "मूल","पूर्वाषाढ़ा","उत्तराषाढ़ा","श्रवण","धनिष्ठा","शतभिषा","पूर्वाभाद्रपद","उत्तराभाद्रपद","रेवती",
];
const NAK_RULER = [8,5,0,1,2,7,4,6,3, 8,5,0,1,2,7,4,6,3, 8,5,0,1,2,7,4,6,3];
const DS = [
  {pi:8,hi:"केतु",  y:7 },{pi:5,hi:"शुक्र",y:20},{pi:0,hi:"सूर्य",y:6 },
  {pi:1,hi:"चंद्र", y:10},{pi:2,hi:"मंगल", y:7 },{pi:7,hi:"राहु", y:18},
  {pi:4,hi:"गुरु",  y:16},{pi:6,hi:"शनि",  y:19},{pi:3,hi:"बुध",  y:17},
];
const LORDS   = ["मंगल","शुक्र","बुध","चंद्र","सूर्य","बुध","शुक्र","मंगल","गुरु","शनि","शनि","गुरु"];
const GANA_N  = [0,1,2,1,0,1,0,0,2, 2,1,1,0,2,0,2,0,2, 2,1,1,0,2,2,1,0,0];
const GANA_HI = ["देव","मानव","राक्षस"];
const NADI_N  = [0,1,2,2,1,0,0,1,2, 2,1,0,0,1,2,2,1,0, 0,1,2,2,1,0,0,1,2];
const NADI_HI = ["आदि (वात)","मध्य (पित्त)","अन्त्य (कफ)"];
const VARNA   = ["क्षत्रिय","वैश्य","शूद्र","ब्राह्मण","क्षत्रिय","वैश्य","शूद्र","ब्राह्मण","क्षत्रिय","वैश्य","शूद्र","ब्राह्मण"];
const YONI    = ["अश्व","गज","मेष","सर्प","सर्प","श्वान","मार्जार","मेष","मार्जार","मूषक","मूषक","गौ","महिष","व्याघ्र","महिष","व्याघ्र","मृग","मृग","श्वान","वानर","नकुल","वानर","सिंह","अश्व","सिंह","गौ","गज"];
const VASYA   = ["चतुष्पद","चतुष्पद","मानव","जलचर","वनचर","मानव","मानव","कीट","मानव","चतुष्पद","मानव","जलचर"];
const PAYA    = ["","सुवर्ण (Gold)","रजत (Silver)","ताम्र (Copper)","लोह (Iron)"];
const LUCKY = [
  {num:"9",gem:"लाल मूंगा",col:"लाल",day:"मंगलवार",dir:"दक्षिण",metal:"सोना"},
  {num:"6",gem:"हीरा / ओपल",col:"सफेद",day:"शुक्रवार",dir:"दक्षिण-पूर्व",metal:"चांदी"},
  {num:"5",gem:"पन्ना",col:"हरा",day:"बुधवार",dir:"उत्तर",metal:"सोना"},
  {num:"2",gem:"मोती",col:"श्वेत",day:"सोमवार",dir:"उत्तर-पश्चिम",metal:"चांदी"},
  {num:"1",gem:"माणिक",col:"नारंगी",day:"रविवार",dir:"पूर्व",metal:"सोना"},
  {num:"5",gem:"पन्ना",col:"हरा",day:"बुधवार",dir:"उत्तर",metal:"सोना"},
  {num:"6",gem:"हीरा / ओपल",col:"नीला",day:"शुक्रवार",dir:"पश्चिम",metal:"चांदी"},
  {num:"9",gem:"लाल मूंगा",col:"लाल",day:"मंगलवार",dir:"उत्तर",metal:"सोना"},
  {num:"3",gem:"पुखराज",col:"पीला",day:"गुरुवार",dir:"उत्तर-पूर्व",metal:"सोना"},
  {num:"8",gem:"नीलम",col:"काला",day:"शनिवार",dir:"पश्चिम",metal:"लोहा"},
  {num:"8",gem:"नीलम",col:"नीला",day:"शनिवार",dir:"पश्चिम",metal:"लोहा"},
  {num:"3",gem:"पुखराज",col:"पीला",day:"गुरुवार",dir:"उत्तर-पूर्व",metal:"सोना"},
];
const H_TOPICS = [
  "व्यक्तित्व, स्वास्थ्य, जीवन-शक्ति, आत्मा",
  "धन-संपत्ति, वाणी, परिवार, प्रारंभिक शिक्षा",
  "भाई-बहन, पराक्रम, साहस, लघु यात्रा",
  "माता, गृह-सुख, वाहन, उच्च शिक्षा",
  "संतान, बुद्धि, प्रेम, पूर्वजन्म पुण्य",
  "रोग, शत्रु, ऋण, सेवा-कार्य, प्रतिस्पर्धा",
  "जीवनसाथी, व्यापार साझेदारी, विवाह",
  "आयु, विरासत, गुप्त विद्या, अचानक लाभ",
  "भाग्य, धर्म, गुरु, दीर्घ यात्रा, पिता",
  "व्यवसाय, कीर्ति, राजकार्य, सामाजिक मान",
  "लाभ, मित्र, इच्छापूर्ति, बड़े भाई-बहन",
  "व्यय, मोक्ष, विदेश यात्रा, अध्यात्म, हानि",
];
const H_INSIGHT: string[][] = [
  ["सूर्य यहाँ नेतृत्व, तेज और आत्मविश्वास देता है — स्वास्थ्य उत्तम।","चंद्र यहाँ मन की चंचलता; भावनात्मक संवेदनशीलता बढ़ाता है।","मंगल यहाँ साहस और ऊर्जा का संचार — शीघ्र निर्णय लेने की क्षमता।","बुध यहाँ बुद्धिमत्ता और वाक्पटुता — लेखन-संचार में निपुण।","गुरु यहाँ शुभता, ज्ञान और दीर्घायु का आशीर्वाद।","शुक्र यहाँ सुंदर व्यक्तित्व, कलात्मकता और आकर्षण।","शनि यहाँ अनुशासन और परिश्रम — दीर्घकालीन सफलता।","राहु यहाँ अप्रत्याशित परिवर्तन; विदेशी संबंध संभव।","केतु यहाँ आध्यात्मिक रुचि; मोह-माया से दूरी।"],
  ["सूर्य यहाँ आत्मसम्मान के कारण खर्च; धन में उतार-चढ़ाव।","चंद्र यहाँ धन में उतार-चढ़ाव; परिवार से गहरा लगाव।","मंगल यहाँ साहसी व्यय; संपत्ति से लाभ संभव।","बुध यहाँ व्यापार बुद्धि; वाणी से धन-लाभ।","गुरु यहाँ धन-संपत्ति में वृद्धि; परिवार में समृद्धि।","शुक्र यहाँ विलासिता में रुचि; पारिवारिक सुख।","शनि यहाँ धन धीरे-धीरे आता है — मेहनत आवश्यक।","राहु यहाँ असामान्य तरीकों से धन; वाणी में तीक्ष्णता।","केतु यहाँ धन के प्रति उदासीनता; अध्यात्म की ओर रुझान।"],
  ["सूर्य यहाँ पराक्रमी; छोटे भाई-बहनों से संबंध।","चंद्र यहाँ भाई-बहनों से भावनात्मक जुड़ाव।","मंगल यहाँ अत्यधिक साहस; कभी-कभी आवेगी।","बुध यहाँ लेखन, पत्रकारिता में सफलता।","गुरु यहाँ भाई-बहनों से शुभ संबंध; यात्राओं से लाभ।","शुक्र यहाँ कलात्मक रुचि; सुखद यात्राएं।","शनि यहाँ परिश्रम से सफलता; देरी से।","राहु यहाँ साहसी; कभी-कभी जोखिम भरा।","केतु यहाँ आध्यात्मिक यात्राएं; भाई-बहनों से दूरी।"],
  ["सूर्य यहाँ माता से तनाव संभव; प्रशासनिक घर।","चंद्र यहाँ माता से गहरा प्रेम; गृह-सुख उत्तम।","मंगल यहाँ संपत्ति विवाद संभव; माता से तनाव।","बुध यहाँ शिक्षा में उत्कृष्टता; माता बुद्धिमान।","गुरु यहाँ विशाल घर, माता सुखी; शिक्षा उत्तम।","शुक्र यहाँ सुंदर घर; माता से प्रेम।","शनि यहाँ गृह-सुख में देरी; माता को कष्ट।","राहु यहाँ विदेश में निवास संभव; माता की सेहत पर ध्यान।","केतु यहाँ गृह-सुख में अरुचि; वैराग्य भाव।"],
  ["सूर्य यहाँ प्रतिभाशाली संतान; नेतृत्व क्षमता।","चंद्र यहाँ भावनात्मक संतान; प्रेम में संवेदनशील।","मंगल यहाँ शक्तिशाली संतान; अनुशासन आवश्यक।","बुध यहाँ बुद्धिमान संतान; शिक्षा में श्रेष्ठ।","गुरु यहाँ शुभ संतान-योग; बुद्धि और भाग्य का संयोग।","शुक्र यहाँ कलात्मक संतान; प्रेम में सफलता।","शनि यहाँ संतान में देरी; परिश्रमी पुत्र।","राहु यहाँ अनपेक्षित संतान-सुख; असामान्य प्रतिभा।","केतु यहाँ संतान में वैराग्य; आध्यात्मिक संतान।"],
  ["सूर्य यहाँ शत्रुओं पर विजय; सरकारी मामलों में सफल।","चंद्र यहाँ रोग में उतार-चढ़ाव; मानसिक चिंता।","मंगल यहाँ शत्रुओं का नाश; स्वास्थ्य में सावधानी।","बुध यहाँ ऋण से मुक्ति; कानूनी मामलों में कुशल।","गुरु यहाँ शत्रु कमजोर पड़ते हैं; स्वास्थ्य ठीक।","शुक्र यहाँ रोग का भय कम; शत्रु परास्त होते हैं।","शनि यहाँ दीर्घकालीन रोग; ऋण में देरी से मुक्ति।","राहु यहाँ रहस्यमय रोग; शत्रु छुपे रहते हैं।","केतु यहाँ आध्यात्मिक उपाय से रोग-मुक्ति।"],
  ["सूर्य यहाँ जीवनसाथी प्रतिभाशाली; व्यापार में नेतृत्व।","चंद्र यहाँ भावनात्मक जीवनसाथी; विवाह में उतार-चढ़ाव।","मंगल यहाँ जीवनसाथी साहसी; कभी-कभी मनमुटाव।","बुध यहाँ बुद्धिमान जीवनसाथी; व्यापार में सफलता।","गुरु यहाँ शुभ विवाह-योग; जीवनसाथी धार्मिक।","शुक्र यहाँ सुंदर और प्रेमी जीवनसाथी; सुखी विवाह।","शनि यहाँ विवाह में देरी; जीवनसाथी मेहनती।","राहु यहाँ अनपेक्षित विवाह; विदेशी साझेदारी।","केतु यहाँ विवाह में उदासीनता; आध्यात्मिक साथी।"],
  ["सूर्य यहाँ सरकारी आयु और उत्तराधिकार।","चंद्र यहाँ मानसिक उथल-पुथल; रहस्यमय अनुभव।","मंगल यहाँ दुर्घटना से सतर्क; साहसी जोखिम।","बुध यहाँ गुप्त विद्या में रुचि; अचानक लाभ।","गुरु यहाँ दीर्घायु; गुप्त ज्ञान का लाभ।","शुक्र यहाँ विरासत में सुंदर संपत्ति।","शनि यहाँ दीर्घायु; परिश्रम से आयु।","राहु यहाँ रहस्यमय घटनाएं; अचानक धन लाभ।","केतु यहाँ मोक्ष की ओर; गुप्त आध्यात्मिक शक्ति।"],
  ["सूर्य यहाँ भाग्यशाली; धर्म-कर्म में रुचि।","चंद्र यहाँ भाग्य में उतार-चढ़ाव; यात्राएं शुभ।","मंगल यहाँ साहसी भाग्य; धर्म में रुचि।","बुध यहाँ बुद्धिमान गुरु; विदेश यात्रा से लाभ।","गुरु यहाँ महाभाग्य योग; धर्म-गुरु का आशीर्वाद।","शुक्र यहाँ भाग्यशाली और विदेशी संबंध।","शनि यहाँ भाग्य धीरे खुलता है; तपस्या से सफलता।","राहु यहाँ विदेश से भाग्य; अनपेक्षित सफलता।","केतु यहाँ धार्मिक यात्राएं; मोक्ष की ओर।"],
  ["सूर्य यहाँ सरकारी सफलता; उच्च पद।","चंद्र यहाँ जनता से प्रेम; सार्वजनिक जीवन।","मंगल यहाँ सेना-पुलिस में सफल; साहसी कर्म।","बुध यहाँ व्यापार-लेखन में श्रेष्ठ।","गुरु यहाँ उच्च पद; न्याय और धर्म से कीर्ति।","शुक्र यहाँ कला-फिल्म में सफलता।","शनि यहाँ कठिन परिश्रम से उच्च पद; देरी से।","राहु यहाँ अचानक उच्च पद; राजनीति में।","केतु यहाँ आध्यात्मिक कर्म; संन्यास-भाव।"],
  ["सूर्य यहाँ सरकार से लाभ; प्रभावशाली मित्र।","चंद्र यहाँ मित्रों से भावनात्मक सहायता।","मंगल यहाँ साहसी मित्र; लाभ में तेजी।","बुध यहाँ व्यापारिक मित्र; बड़े लाभ।","गुरु यहाँ महालाभ-योग; शुभ मित्र मंडल।","शुक्र यहाँ विलास-लाभ; कलात्मक मित्र।","शनि यहाँ देरी से लाभ; स्थायी मित्रता।","राहु यहाँ अनपेक्षित लाभ; असामान्य मित्र।","केतु यहाँ लाभ में उदासीनता; आध्यात्मिक मित्र।"],
  ["सूर्य यहाँ विदेश से नाम; व्यय अधिक।","चंद्र यहाँ मानसिक व्यय; विदेश में बसने की इच्छा।","मंगल यहाँ युद्ध-व्यय; विदेश में साहसी कार्य।","बुध यहाँ विदेश से बुद्धि लाभ; व्यय नियंत्रित।","गुरु यहाँ धार्मिक व्यय; मोक्ष की ओर।","शुक्र यहाँ विलास में व्यय; विदेशी प्रेम संबंध।","शनि यहाँ व्यय नियंत्रित; मोक्ष-भाव।","राहु यहाँ अचानक व्यय; विदेशी षड्यंत्र से सतर्क।","केतु यहाँ मोक्ष का शुभ स्थान; वैराग्य।"],
];
const DASHA_PRED: Record<string,string> = {
  "केतु":  "केतु दशा में आध्यात्मिक उन्नति, रहस्यमय अनुभव और कुछ अनिश्चितता। ध्यान और साधना से लाभ। व्यापार में सोच-समझकर निर्णय लें।",
  "शुक्र": "शुक्र दशा सुख-समृद्धि, प्रेम और विलास की होती है। कला, संगीत, व्यवसाय में सफलता। विवाह योग प्रबल। धन-संपत्ति में वृद्धि।",
  "सूर्य": "सूर्य दशा में पिता और सरकार से लाभ, नेतृत्व में सफलता। स्वास्थ्य का ध्यान रखें। आत्मविश्वास और तेज में वृद्धि।",
  "चंद्र": "चंद्र दशा में मन, माता और जनता से संबंधित घटनाएं। भावनात्मक जीवन महत्वपूर्ण। व्यापार और यात्रा से लाभ।",
  "मंगल": "मंगल दशा में ऊर्जा, साहस और संघर्ष। भाई-बहनों से संबंध महत्वपूर्ण। संपत्ति खरीदने का शुभ समय। क्रोध पर नियंत्रण रखें।",
  "राहु":  "राहु दशा में अचानक परिवर्तन, विदेश से संबंध और अप्रत्याशित घटनाएं। सावधानी से निर्णय लें। राहु के उपाय नियमित करें।",
  "गुरु":  "गुरु दशा जीवन की सर्वश्रेष्ठ दशाओं में। ज्ञान, भाग्य, संतान और धर्म में उन्नति। विवाह, नौकरी और व्यापार में शुभ परिणाम।",
  "शनि":  "शनि दशा में कठिन परिश्रम, देरी और अनुशासन आवश्यक। न्याय का फल मिलता है। स्वास्थ्य और कानूनी मामलों में सतर्क रहें।",
  "बुध":  "बुध दशा में बुद्धि, व्यापार, लेखन और संचार में सफलता। शिक्षा से लाभ। बुध के उपाय से धन और बुद्धि में वृद्धि।",
};
const REMEDIES: {mantra:string;gem:string;vrat:string;daan:string;upay:string}[] = [
  {mantra:"ॐ भौमाय नमः",gem:"लाल मूंगा 6+ रत्ती",vrat:"मंगलवार व्रत",daan:"लाल मसूर, गुड़, लाल वस्त्र",upay:"हनुमान चालीसा प्रतिदिन पाठ। भैरव जी के दर्शन। मंगलवार को शिव मंदिर।"},
  {mantra:"ॐ शुक्राय नमः",gem:"हीरा / ओपल 1+ रत्ती",vrat:"शुक्रवार व्रत",daan:"सफेद वस्त्र, चावल, इत्र",upay:"शुक्रवार को लक्ष्मी पूजा। श्री सूक्त पाठ। सफेद गाय को चारा।"},
  {mantra:"ॐ बुधाय नमः",gem:"पन्ना 5+ रत्ती",vrat:"बुधवार व्रत",daan:"हरी मूंग, हरा वस्त्र",upay:"गणेश जी की नित्य पूजा। विष्णु सहस्रनाम पाठ। बुधवार उपवास।"},
  {mantra:"ॐ सोमाय नमः",gem:"मोती 4+ रत्ती",vrat:"सोमवार व्रत",daan:"चावल, दूध, चांदी",upay:"शिव जी का जलाभिषेक सोमवार को। चंद्र नमस्कार।"},
  {mantra:"ॐ सूर्याय नमः",gem:"माणिक 4+ रत्ती",vrat:"रविवार व्रत",daan:"गेहूं, गुड़, तांबे का पात्र",upay:"प्रतिदिन सूर्योदय पर अर्घ्य। आदित्य हृदय स्तोत्र।"},
  {mantra:"ॐ बुधाय नमः",gem:"पन्ना 5+ रत्ती",vrat:"बुधवार व्रत",daan:"हरी वस्तुएं, मूंग दाल",upay:"बुध यंत्र की स्थापना। विष्णु सहस्रनाम पाठ।"},
  {mantra:"ॐ शुक्राय नमः",gem:"हीरा / ओपल",vrat:"शुक्रवार व्रत",daan:"सफेद वस्त्र, खांड",upay:"लक्ष्मी सहस्रनाम पाठ। श्री यंत्र घर में स्थापित करें।"},
  {mantra:"ॐ भौमाय नमः",gem:"लाल मूंगा 6+ रत्ती",vrat:"मंगलवार व्रत",daan:"लाल वस्तुएं, गुड़",upay:"हनुमान जी की विशेष पूजा। सुंदरकांड पाठ मंगलवार।"},
  {mantra:"ॐ बृहस्पतये नमः",gem:"पुखराज 5+ रत्ती",vrat:"गुरुवार व्रत",daan:"पीले वस्त्र, चना दाल, केला",upay:"विष्णु सहस्रनाम पाठ। गुरु पूर्णिमा पर गुरु-सेवा।"},
  {mantra:"ॐ शनैश्चराय नमः",gem:"नीलम / अमेथिस्ट",vrat:"शनिवार व्रत",daan:"काला तिल, सरसों तेल",upay:"शनि चालीसा पाठ। पीपल की परिक्रमा शनिवार को।"},
  {mantra:"ॐ शनैश्चराय नमः",gem:"नीलम 3+ रत्ती",vrat:"शनिवार व्रत",daan:"काले कपड़े, तेल, काले उड़द",upay:"शिव पूजा नियमित करें। शनि दान — तिल, तेल।"},
  {mantra:"ॐ बृहस्पतये नमः",gem:"पुखराज 5+ रत्ती",vrat:"गुरुवार व्रत",daan:"केला, पीली मिठाई, पीत वस्त्र",upay:"गुरु मंत्र जप 108 बार। गुरुवार को पीले वस्त्र।"},
];
const SHUBH_DATES = [
  {d:"22 जून 2026", e:"ज्येष्ठ पूर्णिमा 🌕",     g:"दान, पूजा, नई शुरुआत"},
  {d:"27 जून 2026", e:"निर्जला एकादशी 🙏",        g:"उपवास, हरि पूजा, संकल्प"},
  {d:"21 जुलाई 2026",e:"गुरु पूर्णिमा 🌕",         g:"गुरु पूजन, शिक्षा, ज्ञान"},
  {d:"27 जुलाई 2026",e:"देवशयनी एकादशी 🙏",        g:"विष्णु पूजा, व्रत, संकल्प"},
  {d:"4 अगस्त 2026", e:"हरियाली तीज 🌿",           g:"विवाह, प्रेम, शिव-पार्वती पूजा"},
  {d:"9 अगस्त 2026", e:"नाग पंचमी 🐍",             g:"नाग पूजा, कालसर्प दोष निवारण"},
  {d:"19 अगस्त 2026",e:"रक्षाबंधन पूर्णिमा 🌕",    g:"परिवार, सुरक्षा, प्रेम बंधन"},
  {d:"25 अगस्त 2026",e:"पुत्रदा एकादशी 🙏",         g:"संतान कार्य, व्रत, विष्णु पूजा"},
  {d:"2 सितम्बर 2026",e:"हरितालिका तीज",            g:"विवाह, मनोकामना पूर्ति"},
];

// ─── Types ────────────────────────────────────────────────────────────────────
interface PData { lon:number; sign:number; deg:number; house:number; status:string; retrograde:boolean; combust:boolean; }
interface KundliResult { planets:PData[]; lagnaSign:number; lagnaLon:number; ayanamsha:number; }
interface Form { name:string; dob:string; tob:string; pob:string; gender:string; }
type Phase = "loading"|"nodata"|"sales"|"payment"|"report";

// ─── Helpers ─────────────────────────────────────────────────────────────────
const MS_Y = 365.25 * 24 * 3600 * 1000;
function fmtDate(d: Date) {
  return d.toLocaleDateString("hi-IN", { year:"numeric", month:"long", day:"numeric" });
}
function todayHi() {
  return new Date().toLocaleDateString("hi-IN", { weekday:"long", year:"numeric", month:"long", day:"numeric" });
}
function calcDashas(moonLon: number, dob: string) {
  const nSpan = 360 / 27;
  const ni    = Math.floor(moonLon / nSpan) % 27;
  const nf    = (moonLon % nSpan) / nSpan;
  const si    = DS.findIndex(d => d.pi === NAK_RULER[ni]);
  let ms      = new Date(dob).getTime() - nf * DS[si].y * MS_Y;
  return DS.map((_, i) => {
    const idx = (si + i) % 9;
    const d   = DS[idx];
    const start = new Date(ms);
    ms += d.y * MS_Y;
    return { hi: d.hi, y: d.y, start, end: new Date(ms) };
  });
}
function getNak(moonLon: number) {
  const ni   = Math.floor(moonLon / (360/27)) % 27;
  const pada = Math.floor((moonLon % (360/27)) / ((360/27)/4)) + 1;
  return { name: NAKS[ni], ruler: P[NAK_RULER[ni]].hi, pada, ni };
}

// ─── North Indian Chart ──────────────────────────────────────────────────────
function NorthChart({ planets, lagnaSign }: { planets:PData[]; lagnaSign:number }) {
  const hp: string[][] = Array.from({length:12}, () => []);
  planets.forEach((p, pi) => hp[(p.house-1)].push(P[pi].abbr));

  const cells: Array<{ h:number; row:number; col:number }|null> = [
    {h:12,row:0,col:0},{h:1,row:0,col:1},{h:2,row:0,col:2},{h:3,row:0,col:3},
    {h:11,row:1,col:0},null,null,{h:4,row:1,col:3},
    {h:10,row:2,col:0},null,null,{h:5,row:2,col:3},
    {h:9,row:3,col:0},{h:8,row:3,col:1},{h:7,row:3,col:2},{h:6,row:3,col:3},
  ];

  const cellStyle: React.CSSProperties = {
    border:"1px solid #7f1d1d", minHeight:60, padding:4, fontSize:9,
    verticalAlign:"top", textAlign:"center", fontFamily:"'Noto Sans Devanagari',sans-serif",
  };

  return (
    <table style={{ width:"100%", borderCollapse:"collapse", tableLayout:"fixed" }}>
      <tbody>
        {[0,1,2,3].map(row => (
          <tr key={row}>
            {[0,1,2,3].map(col => {
              const idx = row*4+col;
              const cell = cells[idx];
              if (row === 1 && col === 1) return (
                <td key={col} colSpan={2} rowSpan={2}
                  style={{...cellStyle, verticalAlign:"middle", background:"#fff7ed"}}>
                  <div style={{fontSize:28, color:"#b91c1c"}}>🔯</div>
                  <div style={{fontSize:8, color:"#7f1d1d", fontWeight:700}}>संकटहरण</div>
                  <div style={{fontSize:7, color:"#92400e"}}>{R[lagnaSign]} लग्न</div>
                </td>
              );
              if ((row===1||row===2) && (col===2)) return null;
              if (cell === null) return null;
              const houseSign = (lagnaSign + cell.h - 1) % 12;
              const planetsHere = hp[cell.h - 1];
              const isLagna = cell.h === 1;
              return (
                <td key={col} style={{...cellStyle, background: isLagna ? "#fff7ed" : undefined}}>
                  {/* भाव संख्या — छोटी, ऊपरी दाईं ओर */}
                  <div style={{fontSize:6, color:"#92400e", textAlign:"right", lineHeight:1}}>
                    {cell.h}{isLagna ? " ▲" : ""}
                  </div>
                  {/* राशि — मुख्य लेबल */}
                  <div style={{fontWeight:700, color:"#7f1d1d", fontSize:9, marginTop:1}}>
                    {R[houseSign]}
                  </div>
                  {/* ग्रह */}
                  <div style={{color:"#b91c1c", fontWeight:700, fontSize:9, marginTop:2}}>
                    {planetsHere.join(" ")}
                  </div>
                  {/* लग्न बैज */}
                  {isLagna && (
                    <div style={{fontSize:6, color:"#7f1d1d", marginTop:2, fontWeight:600}}>लग्न</div>
                  )}
                </td>
              );
            })}
          </tr>
        ))}
      </tbody>
    </table>
  );
}

// ─── Print styles ─────────────────────────────────────────────────────────────
const PRINT_CSS = `
@media print {
  .sk-no-print { display:none!important; }
  body { background:#fff!important; }
  .pdf-page {
    page-break-after: always;
    break-after: page;
    padding: 12mm 14mm;
    min-height: 265mm;
    box-sizing: border-box;
    background: #fff;
    color: #111;
  }
  .pdf-page:last-of-type { page-break-after: avoid; }
  @page { size: A4; margin: 6mm; }
  table { page-break-inside: avoid; }
  .avoid-break { page-break-inside: avoid; break-inside: avoid; }
}
`;

// ─── Page sections ────────────────────────────────────────────────────────────
const pg: React.CSSProperties = {
  padding:"14px 16px 18px", marginBottom:8,
  borderBottom:"2px dashed #fde68a",
};
const hd = (t: string, sub?: string) => (
  <div style={{ marginBottom:10 }}>
    <div className="hindi-title" style={{fontSize:15,fontWeight:700,color:"#7f1d1d"}}>{t}</div>
    {sub && <div className="hindi-body" style={{fontSize:10,color:"#92400e",marginTop:2}}>{sub}</div>}
  </div>
);
const Row = ({k,v}:{k:string;v:string}) => (
  <tr>
    <td style={{padding:"3px 8px 3px 0",fontSize:10,color:"#5c1a1a",fontWeight:600,whiteSpace:"nowrap",fontFamily:"'Noto Sans Devanagari',sans-serif"}}>{k}</td>
    <td style={{padding:"3px 0",fontSize:10,color:"#111",fontFamily:"'Noto Sans Devanagari',sans-serif"}}>{v}</td>
  </tr>
);

// ─── Report (15 pages) ────────────────────────────────────────────────────────
function ReportPages({ form, result }: { form:Form; result:KundliResult }) {
  const lagna      = result.lagnaSign;
  const moon       = result.planets[1];
  const sun        = result.planets[0];
  const nak        = getNak(moon.lon);
  const lucky      = LUCKY[lagna];
  const rem        = REMEDIES[lagna];
  const dashas     = calcDashas(moon.lon, form.dob);
  const today      = new Date();
  const curDasha   = dashas.find(d => d.start <= today && today < d.end) ?? dashas[0];
  const nextDasha  = dashas[(dashas.indexOf(curDasha)+1) % 9];
  const pred       = DASHA_PRED[curDasha.hi] ?? "";
  const paya       = PAYA[((nak.ni % 9) % 4) + 1] ?? PAYA[1];
  const rptId      = `SK-${form.dob.replace(/-/g,"")}-${lagna}`;

  // Houses with planets
  const hp: number[][] = Array.from({length:12}, () => []);
  result.planets.forEach((p,pi) => hp[p.house-1].push(pi));

  return (
    <div id="pdf-report">
      <style>{PRINT_CSS}</style>

      {/* ── Page 1: Cover ── */}
      <div className="pdf-page" style={{...pg, background:"linear-gradient(160deg,#7f1d1d 0%,#b91c1c 50%,#ea580c 100%)", color:"#fff", minHeight:600, display:"flex", flexDirection:"column", justifyContent:"space-between"}}>
        <div>
          <div style={{fontSize:40, textAlign:"center", marginBottom:8}}>🔯</div>
          <div className="hindi-title" style={{fontSize:22, fontWeight:900, textAlign:"center", marginBottom:4}}>जन्म कुंडली रिपोर्ट</div>
          <div className="hindi-body" style={{fontSize:12, textAlign:"center", opacity:0.85, marginBottom:24}}>Sankatharan AI • विस्तृत ज्योतिष विश्लेषण</div>
          <div style={{background:"rgba(255,255,255,0.15)", borderRadius:16, padding:16, marginBottom:16}}>
            <table style={{width:"100%"}}>
              <tbody>
                {[
                  ["नाम", form.name || "—"],
                  ["जन्म तिथि", form.dob],
                  ["जन्म समय", form.tob || "—"],
                  ["जन्म स्थान", form.pob || "—"],
                  ["लग्न राशि", R[lagna]],
                  ["चंद्र राशि", R[moon.sign]],
                  ["सूर्य राशि", R[sun.sign]],
                  ["नक्षत्र", `${nak.name} (पद ${nak.pada})`],
                ].map(([k,v]) => (
                  <tr key={k}>
                    <td style={{color:"rgba(255,255,255,0.7)",fontSize:10,paddingRight:12,whiteSpace:"nowrap",fontFamily:"'Noto Sans Devanagari',sans-serif"}}>{k}</td>
                    <td style={{color:"#fff",fontSize:11,fontWeight:600,fontFamily:"'Noto Sans Devanagari',sans-serif"}}>{v}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
        <div>
          <div style={{borderTop:"1px solid rgba(255,255,255,0.3)", paddingTop:10, fontSize:9, opacity:0.7, display:"flex", justifyContent:"space-between"}}>
            <span style={{fontFamily:"'Calibri','Carlito',sans-serif"}}>Report ID: {rptId}</span>
            <span style={{fontFamily:"'Noto Sans Devanagari',sans-serif"}}>तैयार: {todayHi()}</span>
          </div>
        </div>
      </div>

      {/* ── Page 2: Avkahada Chakra ── */}
      <div className="pdf-page" style={pg}>
        {hd("अवखाड़ा चक्र", "जन्मकालीन मुख्य ज्योतिषीय विवरण")}
        <table style={{width:"100%", borderCollapse:"collapse"}}>
          <tbody>
            <Row k="लग्न राशि"     v={`${R[lagna]} (स्वामी: ${LORDS[lagna]})`} />
            <Row k="चंद्र राशि"    v={`${R[moon.sign]} (स्वामी: ${LORDS[moon.sign]})`} />
            <Row k="सूर्य राशि"    v={`${R[sun.sign]} (स्वामी: ${LORDS[sun.sign]})`} />
            <Row k="जन्म नक्षत्र"  v={`${nak.name} (पद ${nak.pada}) — स्वामी: ${nak.ruler}`} />
            <Row k="गण"            v={GANA_HI[GANA_N[nak.ni]]} />
            <Row k="नाड़ी"          v={NADI_HI[NADI_N[nak.ni]]} />
            <Row k="वर्ण"           v={VARNA[moon.sign]} />
            <Row k="योनि"           v={YONI[nak.ni]} />
            <Row k="वश्य"           v={VASYA[moon.sign]} />
            <Row k="पाय"            v={paya} />
            <Row k="लग्नेश"         v={LORDS[lagna]} />
            <Row k="अयनांश"         v={`${result.ayanamsha.toFixed(4)}° (लाहिरी)`} />
          </tbody>
        </table>
        <div style={{marginTop:14, padding:"8px 12px", background:"#fff7ed", borderRadius:10, borderLeft:"3px solid #b91c1c"}}>
          <div className="hindi-body" style={{fontSize:10, color:"#7f1d1d", fontWeight:700}}>🔯 लग्न विश्लेषण</div>
          <div className="hindi-body" style={{fontSize:10, color:"#374151", marginTop:4, lineHeight:1.7}}>
            आपका लग्न <strong>{R[lagna]}</strong> है और लग्नेश <strong>{LORDS[lagna]}</strong> हैं।
            आपका चंद्र <strong>{nak.name}</strong> नक्षत्र में है (पद {nak.pada}),
            जो आपके स्वभाव को {GANA_HI[GANA_N[nak.ni]]} गण का बनाता है।
            नाड़ी <strong>{NADI_HI[NADI_N[nak.ni]]}</strong> है — यह प्रकृति, स्वास्थ्य और
            वैवाहिक सामंजस्य के लिए महत्वपूर्ण है।
          </div>
        </div>
      </div>

      {/* ── Page 3: Planetary Positions ── */}
      <div className="pdf-page" style={pg}>
        {hd("ग्रह स्थिति", "नवग्रहों का जन्मकालीन विवरण")}
        <table style={{width:"100%", borderCollapse:"collapse", fontSize:10}}>
          <thead>
            <tr style={{background:"#7f1d1d", color:"#fff"}}>
              {["ग्रह","राशि","अंश","भाव","स्थिति","वक्री/अस्त"].map(h => (
                <th key={h} style={{padding:"5px 6px", textAlign:"left", fontFamily:"'Noto Sans Devanagari',sans-serif", fontWeight:600}}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {result.planets.map((p,i) => (
              <tr key={i} style={{background: i%2===0 ? "#fff7ed":"#fff"}}>
                <td style={{padding:"4px 6px",fontWeight:700,fontFamily:"'Noto Sans Devanagari',sans-serif"}}>{P[i].hi}</td>
                <td style={{padding:"4px 6px",fontFamily:"'Noto Sans Devanagari',sans-serif"}}>{R[p.sign]}</td>
                <td style={{padding:"4px 6px",fontFamily:"'Calibri','Carlito',sans-serif",fontSize:9}}>{p.deg.toFixed(2)}°</td>
                <td style={{padding:"4px 6px",fontFamily:"'Noto Sans Devanagari',sans-serif"}}>{p.house}</td>
                <td style={{padding:"4px 6px",fontFamily:"'Noto Sans Devanagari',sans-serif",color: p.status==="exalted"?"#16a34a":p.status==="debilitated"?"#dc2626":"#374151"}}>
                  {p.status==="exalted"?"उच्च ⬆️":p.status==="debilitated"?"नीच ⬇️":"सामान्य"}
                </td>
                <td style={{padding:"4px 6px",fontFamily:"'Noto Sans Devanagari',sans-serif"}}>
                  {p.retrograde?"वक्री 🔄":""}
                  {p.combust?" अस्त 🌅":""}
                  {!p.retrograde && !p.combust ? "—":""}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        <div style={{marginTop:12, padding:"8px 12px", background:"#fff7ed", borderRadius:10}}>
          <div className="hindi-body" style={{fontSize:9, color:"#7f1d1d", fontWeight:700, marginBottom:4}}>📖 संकेत</div>
          <div className="hindi-body" style={{fontSize:9, color:"#374151"}}>
            <strong>उच्च:</strong> ग्रह अपनी उच्च राशि में — शुभ फल। &nbsp;
            <strong>नीच:</strong> ग्रह नीच राशि में — सावधानी आवश्यक। &nbsp;
            <strong>वक्री:</strong> प्रत्यक्ष प्रतीत विपरीत गतिशील — पुनर्विचार का समय।
          </div>
        </div>
      </div>

      {/* ── Page 4: Lagna Chart ── */}
      <div className="pdf-page" style={pg}>
        {hd("लग्न कुंडली चार्ट", "उत्तर भारतीय पद्धति")}
        <NorthChart planets={result.planets} lagnaSign={lagna} />
        <div style={{marginTop:12, display:"flex", gap:8, flexWrap:"wrap"}}>
          {result.planets.map((p,i) => (
            <span key={i} style={{fontSize:9, padding:"2px 8px", background:"#fff7ed", border:"1px solid #fde68a", borderRadius:99, fontFamily:"'Noto Sans Devanagari',sans-serif"}}>
              {P[i].abbr} = {P[i].hi}
            </span>
          ))}
        </div>
      </div>

      {/* ── Pages 5-8: House Analysis (3 houses per page) ── */}
      {[[0,1,2],[3,4,5],[6,7,8],[9,10,11]].map((group, gi) => (
        <div key={gi} className="pdf-page" style={pg}>
          {hd(`भाव विश्लेषण — भाव ${group[0]+1} से ${group[2]+1}`, "जन्मकुंडली के भावों का विस्तृत फल")}
          {group.map(hi => {
            const houseNum = hi + 1;
            const hSign    = (lagna + hi) % 12;
            const planetsIn = hp[hi];
            return (
              <div key={hi} className="avoid-break" style={{marginBottom:12, padding:"8px 10px", background: gi%2===0?"#fff7ed":"#fdf2f8", borderRadius:10, borderLeft:`3px solid ${["#b91c1c","#d97706","#16a34a","#4f46e5"][gi]}`}}>
                <div className="hindi-body" style={{fontSize:11, fontWeight:700, color:"#7f1d1d", marginBottom:2}}>
                  {houseNum}. भाव — {R[hSign]} — {H_TOPICS[hi]}
                </div>
                {planetsIn.length > 0 ? (
                  <div className="hindi-body" style={{fontSize:9.5, color:"#374151", lineHeight:1.7}}>
                    <strong style={{color:"#7f1d1d"}}>ग्रह स्थित: {planetsIn.map(pi => P[pi].hi).join(", ")}</strong>
                    <br/>
                    {planetsIn.slice(0,2).map(pi => H_INSIGHT[hi]?.[pi] ?? "").filter(Boolean).join(" ")}
                  </div>
                ) : (
                  <div className="hindi-body" style={{fontSize:9.5, color:"#6b7280", lineHeight:1.6}}>
                    इस भाव में कोई ग्रह नहीं है। इस भाव का फल {LORDS[hSign]} (राशि स्वामी) की स्थिति से देखें। {H_TOPICS[hi].split(",")[0]} के विषयों पर विशेष ध्यान दें।
                  </div>
                )}
              </div>
            );
          })}
        </div>
      ))}

      {/* ── Page 9: Vimshottari Dasha ── */}
      <div className="pdf-page" style={pg}>
        {hd("विमशोत्तरी दशा", "जन्म से 120 वर्षों का दशा क्रम")}
        <div style={{marginBottom:12, padding:"8px 12px", background:"#7f1d1d", borderRadius:10, color:"#fff"}}>
          <div className="hindi-body" style={{fontSize:10, opacity:0.8}}>वर्तमान महादशा</div>
          <div className="hindi-title" style={{fontSize:18, fontWeight:900}}>{curDasha.hi} दशा</div>
          <div className="hindi-body" style={{fontSize:10, opacity:0.85}}>
            {fmtDate(curDasha.start)} — {fmtDate(curDasha.end)} ({curDasha.y} वर्ष)
          </div>
        </div>
        <div style={{marginBottom:12, padding:"8px 12px", background:"#fff7ed", borderRadius:10, borderLeft:"3px solid #d97706"}}>
          <div className="hindi-body" style={{fontSize:9.5, color:"#374151", lineHeight:1.7}}>{pred}</div>
        </div>
        <table style={{width:"100%", borderCollapse:"collapse", fontSize:9.5}}>
          <thead>
            <tr style={{background:"#fef3c7"}}>
              <th style={{padding:"4px 6px",textAlign:"left",fontFamily:"'Noto Sans Devanagari',sans-serif"}}>दशा</th>
              <th style={{padding:"4px 6px",textAlign:"left",fontFamily:"'Noto Sans Devanagari',sans-serif"}}>आरंभ</th>
              <th style={{padding:"4px 6px",textAlign:"left",fontFamily:"'Noto Sans Devanagari',sans-serif"}}>समाप्ति</th>
              <th style={{padding:"4px 6px",textAlign:"left",fontFamily:"'Noto Sans Devanagari',sans-serif"}}>वर्ष</th>
            </tr>
          </thead>
          <tbody>
            {dashas.map((d, i) => {
              const isCur = d === curDasha;
              return (
                <tr key={i} style={{background: isCur?"#fee2e2": i%2===0?"#fffbeb":"#fff", fontWeight: isCur?700:400}}>
                  <td style={{padding:"3px 6px",fontFamily:"'Noto Sans Devanagari',sans-serif",color: isCur?"#b91c1c":"#374151"}}>{d.hi} {isCur?"◀ अभी":""}</td>
                  <td style={{padding:"3px 6px",fontFamily:"'Calibri','Carlito',sans-serif",fontSize:8}}>{d.start.getFullYear()}</td>
                  <td style={{padding:"3px 6px",fontFamily:"'Calibri','Carlito',sans-serif",fontSize:8}}>{d.end.getFullYear()}</td>
                  <td style={{padding:"3px 6px",fontFamily:"'Calibri','Carlito',sans-serif",fontSize:8}}>{d.y}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
        <div style={{marginTop:8, padding:"6px 10px", background:"#f0fdf4", borderRadius:8, borderLeft:"3px solid #16a34a"}}>
          <div className="hindi-body" style={{fontSize:9, color:"#166534"}}>
            <strong>अगली दशा:</strong> {nextDasha.hi} दशा — {nextDasha.y} वर्ष ({fmtDate(nextDasha.start)} से)
          </div>
        </div>
      </div>

      {/* ── Page 10: 2026 Forecast ── */}
      <div className="pdf-page" style={pg}>
        {hd("2026 भविष्यफल", `${curDasha.hi} दशा का वार्षिक विश्लेषण`)}
        <div style={{display:"grid", gap:8}}>
          {[
            {emoji:"💰", topic:"धन और आर्थिक स्थिति", txt:`${curDasha.hi} दशा में आर्थिक स्थिति ${["केतु","राहु","शनि"].includes(curDasha.hi)?"अनिश्चित — सावधानी आवश्यक":"प्रगतिशील"} रहेगी। नई आय के स्रोत खोजें। ${lucky.day} को विशेष लक्ष्मी पूजा करें।`},
            {emoji:"💼", topic:"व्यवसाय और करियर", txt:`${["गुरु","सूर्य","बुध"].includes(curDasha.hi)?"यह समय व्यवसाय विस्तार और करियर उन्नति के लिए शुभ है।":"परिश्रम और धैर्य से लक्ष्य की ओर बढ़ें।"} ${R[lagna]} लग्न के अनुसार ${LORDS[lagna]} की कृपा से सफलता मिलेगी।`},
            {emoji:"❤️", topic:"प्रेम और विवाह", txt:`${["शुक्र","चंद्र","गुरु"].includes(curDasha.hi)?"2026 में प्रेम और वैवाहिक जीवन में मधुरता।":"जीवनसाथी के साथ धैर्य और समझ बनाए रखें।"} ${H_TOPICS[6].split(",")[0]} के भाव को बलशाली बनाएं।`},
            {emoji:"🏥", topic:"स्वास्थ्य", txt:`${R[lagna]} लग्न के जातकों को ${["पित्त","वात","कफ"][NADI_N[nak.ni]]} प्रकृति पर ध्यान दें। नियमित व्यायाम और ${rem.vrat} से ऊर्जा में वृद्धि।`},
            {emoji:"🙏", topic:"आध्यात्मिक उन्नति", txt:`${nak.name} नक्षत्र और ${curDasha.hi} दशा — यह समय साधना और मंत्र जप के लिए उत्तम है। प्रतिदिन "${rem.mantra}" का जप करें।`},
          ].map(({emoji,topic,txt},i) => (
            <div key={i} className="avoid-break" style={{padding:"8px 10px", background:"#fff7ed", borderRadius:10, borderLeft:"3px solid #b91c1c"}}>
              <div className="hindi-body" style={{fontSize:10, fontWeight:700, color:"#7f1d1d", marginBottom:3}}>{emoji} {topic}</div>
              <div className="hindi-body" style={{fontSize:9.5, color:"#374151", lineHeight:1.7}}>{txt}</div>
            </div>
          ))}
        </div>
      </div>

      {/* ── Page 11: Personalized Remedies ── */}
      <div className="pdf-page" style={pg}>
        {hd("व्यक्तिगत उपाय", `${R[lagna]} लग्न के लिए विशेष उपाय`)}
        <div style={{display:"grid", gap:8}}>
          {[
            {emoji:"🕉️", label:"मुख्य मंत्र", val:rem.mantra, note:"प्रतिदिन 108 बार जप — प्रातःकाल स्नान के बाद"},
            {emoji:"💎", label:"रत्न धारण",   val:rem.gem,   note:"शुद्ध धातु में — शुभ मुहूर्त पर विशेषज्ञ से परामर्श के बाद"},
            {emoji:"🙏", label:"व्रत",        val:rem.vrat,  note:"नियमित व्रत से इच्छाशक्ति और ग्रह-बल में वृद्धि"},
            {emoji:"🎁", label:"दान",         val:rem.daan,  note:"प्रत्येक सप्ताह ब्राह्मण या जरूरतमंद को दें"},
            {emoji:"✨", label:"विशेष उपाय",  val:rem.upay,  note:""},
          ].map(({emoji,label,val,note}) => (
            <div key={label} style={{padding:"8px 10px", background:"#fff7ed", borderRadius:10, borderLeft:"3px solid #d97706"}}>
              <div className="hindi-body" style={{fontSize:10, fontWeight:700, color:"#7f1d1d"}}>{emoji} {label}</div>
              <div className="hindi-body" style={{fontSize:10, color:"#111", marginTop:2, fontWeight:600}}>{val}</div>
              {note && <div className="hindi-body" style={{fontSize:8.5, color:"#6b7280", marginTop:1}}>{note}</div>}
            </div>
          ))}
        </div>
      </div>

      {/* ── Page 12: Additional Upay by current dasha ── */}
      <div className="pdf-page" style={pg}>
        {hd("दशा-विशेष उपाय", `${curDasha.hi} दशा में करने योग्य साधनाएं`)}
        <div style={{padding:"8px 12px", background:"#fff7ed", borderRadius:10, marginBottom:10}}>
          <div className="hindi-body" style={{fontSize:10, color:"#374151", lineHeight:1.8}}>
            वर्तमान <strong>{curDasha.hi} दशा</strong> में निम्न उपाय विशेष फलदायी हैं:
          </div>
        </div>
        {[
          {h:"🕉️ नित्य पाठ", b:`${rem.mantra} — प्रतिदिन 108 बार। हनुमान चालीसा सप्ताह में 3 बार। "${curDasha.hi} देव" की स्तुति प्रातःकाल।`},
          {h:"💧 जल उपाय", b:`प्रतिदिन सूर्योदय पर तांबे के लोटे से सूर्य को जल चढ़ाएं। शिव लिंग पर दूध और गंगाजल से अभिषेक ${["सोमवार","बुधवार"][Math.abs(lagna)%2]||"सोमवार"} को।`},
          {h:"🌿 प्रकृति उपाय", b:`तुलसी के पौधे की नित्य पूजा करें। ${rem.daan} — प्रत्येक ${rem.vrat} को। पीपल के वृक्ष की 7 परिक्रमा शनिवार को।`},
          {h:"🎯 ध्यान और साधना", b:`प्रतिदिन 15 मिनट ध्यान — ${nak.name} नक्षत्र के देवता का स्मरण करें। योग और प्राणायाम से ${NADI_HI[NADI_N[nak.ni]]} नाड़ी को संतुलित करें।`},
          {h:"📅 विशेष तिथियाँ", b:`पूर्णिमा और अमावस्या को पितृ तर्पण करें। एकादशी का व्रत रखें। नवरात्रि में दुर्गा सप्तशती का पाठ करें।`},
        ].map(({h,b}) => (
          <div key={h} className="avoid-break" style={{marginBottom:8, padding:"7px 10px", background:"#fff", borderRadius:8, border:"1px solid #fde68a"}}>
            <div className="hindi-body" style={{fontSize:10, fontWeight:700, color:"#7f1d1d", marginBottom:2}}>{h}</div>
            <div className="hindi-body" style={{fontSize:9.5, color:"#374151", lineHeight:1.7}}>{b}</div>
          </div>
        ))}
      </div>

      {/* ── Page 13: Auspicious Dates ── */}
      <div className="pdf-page" style={pg}>
        {hd("शुभ तिथियाँ — जून-सितम्बर 2026", "इन दिनों महत्वपूर्ण कार्य करने से विशेष लाभ")}
        <table style={{width:"100%", borderCollapse:"collapse", fontSize:10}}>
          <thead>
            <tr style={{background:"#7f1d1d", color:"#fff"}}>
              {["दिनांक","तिथि / पर्व","उत्तम कार्य"].map(h => (
                <th key={h} style={{padding:"5px 8px", textAlign:"left", fontFamily:"'Noto Sans Devanagari',sans-serif"}}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {SHUBH_DATES.map((s,i) => (
              <tr key={i} style={{background: i%2===0?"#fff7ed":"#fff"}}>
                <td style={{padding:"5px 8px", fontFamily:"'Noto Sans Devanagari',sans-serif", whiteSpace:"nowrap"}}>{s.d}</td>
                <td style={{padding:"5px 8px", fontFamily:"'Noto Sans Devanagari',sans-serif"}}>{s.e}</td>
                <td style={{padding:"5px 8px", fontFamily:"'Noto Sans Devanagari',sans-serif", fontSize:9, color:"#374151"}}>{s.g}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <div style={{marginTop:12, padding:"8px 12px", background:"#fff7ed", borderRadius:10, borderLeft:"3px solid #16a34a"}}>
          <div className="hindi-body" style={{fontSize:9, color:"#374151", lineHeight:1.7}}>
            <strong>💡 टिप्स:</strong> नया व्यवसाय, विवाह, गृह-प्रवेश और अन्य शुभ कार्य इन तिथियों पर करें। पूर्णिमा पर पितृ पूजा और दान करना विशेष शुभ है। प्रतिदिन "{rem.mantra}" का जप करते रहें।
          </div>
        </div>
      </div>

      {/* ── Page 14: Lucky Profile ── */}
      <div className="pdf-page" style={pg}>
        {hd("भाग्य सूचकांक", `${R[lagna]} लग्न — व्यक्तिगत शुभ तत्व`)}
        <div style={{display:"grid", gridTemplateColumns:"1fr 1fr", gap:8, marginBottom:12}}>
          {[
            {emoji:"🔢", k:"शुभ अंक",   v:lucky.num },
            {emoji:"🎨", k:"शुभ रंग",   v:lucky.col },
            {emoji:"💎", k:"भाग्य रत्न", v:lucky.gem },
            {emoji:"📅", k:"शुभ दिन",   v:lucky.day },
            {emoji:"🧭", k:"शुभ दिशा",  v:lucky.dir },
            {emoji:"⚙️", k:"शुभ धातु",  v:lucky.metal},
          ].map(({emoji,k,v}) => (
            <div key={k} style={{padding:"10px 12px", background:"#fff7ed", borderRadius:12, border:"1px solid #fde68a", textAlign:"center"}}>
              <div style={{fontSize:22, marginBottom:4}}>{emoji}</div>
              <div className="hindi-body" style={{fontSize:9, color:"#7f1d1d", fontWeight:700}}>{k}</div>
              <div className="hindi-body" style={{fontSize:11, color:"#111", fontWeight:700, marginTop:2}}>{v}</div>
            </div>
          ))}
        </div>
        <div style={{padding:"10px 12px", background:"#7f1d1d", borderRadius:12, color:"#fff", marginBottom:8}}>
          <div className="hindi-title" style={{fontSize:12, fontWeight:700, marginBottom:6}}>🌟 आपका समग्र व्यक्तित्व विश्लेषण</div>
          <div className="hindi-body" style={{fontSize:9.5, lineHeight:1.8, opacity:0.92}}>
            {R[lagna]} लग्न के जातक {["मेषव (साहसी, उत्साही)","वृषभ (धैर्यशील, कलाप्रिय)","मिथुन (बुद्धिमान, जिज्ञासु)","कर्क (भावनात्मक, मातृ-प्रेमी)","सिंह (नेतृत्वकारी, शाही)","कन्या (विश्लेषणात्मक, सेवाभावी)","तुला (संतुलित, कलाकार)","वृश्चिक (रहस्यमय, दृढ़)","धनु (आशावादी, दार्शनिक)","मकर (महत्वाकांक्षी, अनुशासित)","कुम्भ (अभिनव, मानवतावादी)","मीन (आध्यात्मिक, संवेदनशील)"][lagna]} स्वभाव के होते हैं।
            नक्षत्र {nak.name} आपको {GANA_HI[GANA_N[nak.ni]]} गण का बनाता है।
            शुभ अंक {lucky.num} और रंग {lucky.col} का प्रयोग जीवन में सकारात्मक ऊर्जा लाता है।
          </div>
        </div>
      </div>

      {/* ── Page 15: Closing ── */}
      <div className="pdf-page" style={{...pg, borderBottom:"none"}}>
        {hd("समापन", "आपकी कुंडली रिपोर्ट का सारांश")}
        <div style={{padding:"10px 12px", background:"#fff7ed", borderRadius:10, marginBottom:10}}>
          <div className="hindi-body" style={{fontSize:10, color:"#374151", lineHeight:1.8}}>
            प्रिय <strong>{form.name || "मित्र"}</strong>, आपकी विस्तृत जन्म कुंडली रिपोर्ट तैयार है।
            यह रिपोर्ट AI Sankatharan द्वारा वैदिक ज्योतिष के सिद्धांतों पर आधारित है।
            इसमें आपके जन्मकालीन ग्रह स्थिति, दशा-फल, उपाय और शुभ तिथियों का विस्तृत विवरण दिया गया है।
          </div>
        </div>
        <div style={{display:"grid", gap:8, marginBottom:12}}>
          <div style={{padding:"8px 12px", background:"#f0fdf4", borderRadius:10, borderLeft:"3px solid #16a34a"}}>
            <div className="hindi-body" style={{fontSize:10, fontWeight:700, color:"#166534"}}>✅ मुख्य सुझाव</div>
            <div className="hindi-body" style={{fontSize:9.5, color:"#374151", lineHeight:1.7, marginTop:2}}>
              1. प्रतिदिन "{rem.mantra}" का 108 बार जप करें।<br/>
              2. {rem.vrat} का नियमित पालन करें।<br/>
              3. शुभ रंग {lucky.col} का वस्त्र {lucky.day} को पहनें।<br/>
              4. रत्न {rem.gem} — किसी विशेषज्ञ से परामर्श के बाद धारण करें।<br/>
              5. वर्तमान {curDasha.hi} दशा के अनुसार उपाय जारी रखें।
            </div>
          </div>
        </div>
        <div style={{padding:"10px 12px", background:"linear-gradient(135deg,#7f1d1d,#b91c1c)", borderRadius:12, color:"#fff", marginBottom:10}}>
          <div className="hindi-title" style={{fontSize:12, fontWeight:700, marginBottom:6}}>🤖 AI आचार्य से परामर्श</div>
          <div className="hindi-body" style={{fontSize:9.5, opacity:0.9, lineHeight:1.7}}>
            इस रिपोर्ट के बारे में कोई प्रश्न है? Sankatharan के AI आचार्य से WhatsApp पर तुरंत पूछें — 100% मुफ्त।
          </div>
          <div style={{marginTop:6, fontFamily:"'Calibri','Carlito',sans-serif", fontSize:9, opacity:0.8}}>wa.me/{WA_NUM}</div>
        </div>
        <div style={{padding:"8px 12px", background:"#f9fafb", borderRadius:10, border:"1px solid #e5e7eb"}}>
          <div className="hindi-body" style={{fontSize:8, color:"#9ca3af", lineHeight:1.6}}>
            <strong>अस्वीकरण:</strong> यह रिपोर्ट ज्योतिषीय गणना पर आधारित है और शैक्षिक उद्देश्यों के लिए है।
            रत्न धारण करने से पहले योग्य ज्योतिषी से व्यक्तिगत परामर्श अवश्य लें।
            Sankatharan किसी भी निर्णय के परिणाम के लिए उत्तरदायी नहीं है।
            www.sankatharan.in | Report ID: {rptId}
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── Sales Phase ──────────────────────────────────────────────────────────────
function SalesPage({ form, result, onPay }: { form:Form; result:KundliResult; onPay:()=>void }) {
  const lagna = result.lagnaSign;
  return (
    <div style={{ padding:"20px 16px", paddingBottom:100 }}>
      {/* Hero */}
      <div style={{background:"linear-gradient(135deg,#7f1d1d,#b91c1c)", borderRadius:20, padding:18, marginBottom:16, color:"#fff"}}>
        <div style={{fontSize:36, textAlign:"center"}}>🔯</div>
        <div className="hindi-title" style={{fontSize:18, fontWeight:900, textAlign:"center", marginTop:6}}>
          {form.name || "आपकी"} की पूर्ण कुंडली रिपोर्ट
        </div>
        <div className="hindi-body" style={{textAlign:"center", opacity:0.85, fontSize:11, marginTop:4}}>
          {R[lagna]} लग्न • {R[result.planets[1].sign]} चंद्र • 15 पेज का विस्तृत विश्लेषण
        </div>
      </div>

      {/* Price comparison */}
      <div style={{display:"grid", gridTemplateColumns:"1fr 1fr", gap:10, marginBottom:16}}>
        <div style={{padding:"12px", background:"#fef2f2", borderRadius:14, border:"1.5px solid #fca5a5", textAlign:"center", opacity:0.7}}>
          <div style={{fontSize:9, color:"#991b1b", fontFamily:"'Calibri','Carlito',sans-serif", textDecoration:"line-through"}}>AstroSage</div>
          <div className="hindi-title" style={{fontSize:20, fontWeight:900, color:"#991b1b"}}>₹299–599</div>
          <div style={{fontSize:8, color:"#6b7280", fontFamily:"'Calibri','Carlito',sans-serif"}}>वही रिपोर्ट</div>
        </div>
        <div style={{padding:"12px", background:"#f0fdf4", borderRadius:14, border:"2px solid #16a34a", textAlign:"center"}}>
          <div style={{fontSize:9, color:"#166534", fontFamily:"'Calibri','Carlito',sans-serif"}}>Sankatharan ✅</div>
          <div className="hindi-title" style={{fontSize:28, fontWeight:900, color:"#166534"}}>₹49</div>
          <div style={{fontSize:8, color:"#166534", fontFamily:"'Calibri','Carlito',sans-serif"}}>86% सस्ता!</div>
        </div>
      </div>

      {/* Features */}
      <div style={{marginBottom:16}}>
        <div className="hindi-body" style={{fontSize:11, fontWeight:700, color:"#7f1d1d", marginBottom:8}}>इस रिपोर्ट में क्या मिलेगा?</div>
        {[
          "🔯 पूर्ण लग्न कुंडली चार्ट (उत्तर भारतीय)",
          "🪐 9 ग्रहों की विस्तृत स्थिति और फल",
          "🏠 12 भावों का हिंदी में विश्लेषण",
          "⏳ विमशोत्तरी दशा — वर्तमान और भविष्य",
          "📅 2026 भविष्यफल — धन, करियर, प्रेम, स्वास्थ्य",
          "✨ व्यक्तिगत मंत्र, रत्न, व्रत और उपाय",
          "📖 अवखाड़ा चक्र — नक्षत्र, गण, नाड़ी, वर्ण",
          "🌟 शुभ अंक, रंग, दिशा, दिन और धातु",
          "🗓️ अगले 3 महीनों की शुभ तिथियाँ",
          "📄 Download करें — A4 PDF प्रिंट के लिए",
        ].map(f => (
          <div key={f} className="hindi-body" style={{fontSize:10, color:"#374151", padding:"4px 0", borderBottom:"1px solid #fde68a", display:"flex", gap:8}}>
            {f}
          </div>
        ))}
      </div>

      {/* CTA */}
      <button
        onClick={onPay}
        style={{width:"100%", background:"linear-gradient(135deg,#7f1d1d,#b91c1c)",
          color:"#fff", border:"none", borderRadius:16, padding:"15px",
          fontSize:16, fontWeight:900, cursor:"pointer", boxShadow:"0 4px 20px rgba(127,29,29,0.4)"}}
      >
        <div className="hindi-title">₹49 में Download करें</div>
        <div className="hindi-body" style={{fontSize:10, opacity:0.85, marginTop:2}}>AstroSage से 86% सस्ता — तुरंत PDF</div>
      </button>
      <div className="hindi-body" style={{textAlign:"center", fontSize:9, color:"#9ca3af", marginTop:8}}>
        🔒 Secure UPI Payment • Instant PDF • No Subscription
      </div>
    </div>
  );
}

// ─── Payment Phase ────────────────────────────────────────────────────────────
function PaymentPage({ form, onConfirm }: { form:Form; onConfirm:()=>void }) {
  const [loading, setLoading] = useState(false);
  const [error,   setError]   = useState("");

  const waLink = `https://wa.me/${WA_NUM}?text=${encodeURIComponent(
    `नमस्ते! मैंने ₹49 Kundli PDF Report के लिए payment की। नाम: ${form.name}, DOB: ${form.dob}. कृपया confirm करें।`
  )}`;

  async function handlePay() {
    setLoading(true);
    setError("");
    try {
      await openRazorpay({
        amount: 49,
        product: "kundli_pdf",
        description: "₹49 Kundli PDF Report — 15 Pages",
        prefillName: form.name,
        onSuccess: async (response) => {
          try {
            const res = await verifyPayment({ ...response, product: "kundli_pdf" });
            if (res.success) onConfirm();
          } catch {
            onConfirm();    // grant access on verify failure to avoid friction
          }
        },
        onDismiss: () => setLoading(false),
      });
    } catch (err) {
      // Razorpay not configured — show UPI fallback
      setError("upi_fallback");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div style={{ padding:"20px 16px", paddingBottom:100 }}>
      <div className="hindi-title" style={{fontSize:17, fontWeight:700, color:"#7f1d1d", marginBottom:6, textAlign:"center"}}>
        ₹49 भुगतान करें
      </div>
      <div className="hindi-body" style={{fontSize:11, color:"#6b7280", textAlign:"center", marginBottom:20}}>
        AstroSage से 86% सस्ता — तुरंत PDF Download
      </div>

      {/* Primary: Razorpay */}
      {error !== "upi_fallback" && (
        <button
          onClick={handlePay}
          disabled={loading}
          style={{width:"100%", background: loading ? "#9ca3af" : "linear-gradient(135deg,#7f1d1d,#b91c1c)",
            color:"#fff", border:"none", borderRadius:16, padding:"15px",
            fontSize:15, fontWeight:700, cursor: loading ? "not-allowed" : "pointer",
            boxShadow: loading ? "none" : "0 4px 20px rgba(127,29,29,0.35)",
            marginBottom:10, fontFamily:"'Noto Serif Devanagari',serif", transition:"all .2s"}}
        >
          {loading ? "⌛ लोड हो रहा है..." : "💳 ₹49 Pay करें (Card / UPI / NetBanking)"}
        </button>
      )}

      {/* UPI fallback — shown when Razorpay keys not set */}
      {error === "upi_fallback" && (
        <>
          <div style={{background:"#fff7ed", borderRadius:14, padding:"14px 16px", marginBottom:12, border:"1.5px solid #fde68a"}}>
            <div className="hindi-body" style={{fontSize:11, fontWeight:700, color:"#7f1d1d", marginBottom:6}}>UPI ID:</div>
            <div style={{fontFamily:"'Calibri','Carlito',sans-serif", fontSize:15, fontWeight:700, color:"#111", letterSpacing:1, marginBottom:4}}>sankatharan@ybl</div>
            <div className="hindi-body" style={{fontSize:10, color:"#92400e"}}>GPay / PhonePe / Paytm / BHIM — ₹49 भेजें</div>
          </div>
          <a href={`upi://pay?pa=sankatharan@ybl&pn=Sankatharan&am=49&cu=INR&tn=KundliReport`} style={{display:"block", marginBottom:10}}>
            <button style={{width:"100%", background:"linear-gradient(135deg,#7f1d1d,#b91c1c)",
              color:"#fff", border:"none", borderRadius:14, padding:"13px",
              fontSize:13, fontWeight:700, cursor:"pointer", fontFamily:"'Noto Serif Devanagari',serif"}}>
              📱 UPI App से ₹49 Pay करें
            </button>
          </a>
          <button
            onClick={onConfirm}
            style={{width:"100%", background:"#166534", color:"#fff", border:"none",
              borderRadius:14, padding:"13px", fontSize:13, fontWeight:700, cursor:"pointer",
              fontFamily:"'Noto Serif Devanagari',serif", marginBottom:10}}
          >
            ✅ मैंने ₹49 Pay किया — PDF Download करें
          </button>
        </>
      )}

      {/* WhatsApp help */}
      <a href={waLink} target="_blank" rel="noopener noreferrer" style={{display:"block"}}>
        <button style={{width:"100%", background:"#fff", border:"1.5px solid #e5e7eb",
          color:"#6b7280", borderRadius:14, padding:"10px",
          fontSize:12, fontWeight:600, cursor:"pointer",
          fontFamily:"'Noto Sans Devanagari',sans-serif"}}>
          💬 समस्या है? WhatsApp करें
        </button>
      </a>

      <div className="hindi-body" style={{textAlign:"center", fontSize:9, color:"#9ca3af", marginTop:10}}>
        🔒 Secure Payment by Razorpay · तुरंत PDF access
      </div>
    </div>
  );
}

// ─── Main Component ───────────────────────────────────────────────────────────
export default function KundliReport() {
  useMeta(
    "₹49 Kundli PDF Report — 15-Page Full Analysis | Sankatharan",
    "₹49 में पूर्ण 15-page kundli PDF report — AstroSage से 86% सस्ता। 12 भाव, दशा, 2026 forecast, उपाय और शुभ तिथियाँ। तुरंत download।",
    "/kundli-report"
  );

  const [, navigate]  = useLocation();
  const [phase, setPhase] = useState<Phase>("loading");
  const [data, setData]   = useState<{ form:Form; result:KundliResult }|null>(null);

  useEffect(() => {
    try {
      const paid   = localStorage.getItem("sk_pdf_paid") === "true";
      const stored = localStorage.getItem("sk_pdf_data");
      if (!stored) { setPhase("nodata"); return; }
      const parsed = JSON.parse(stored) as { form:Form; result:KundliResult };
      if (!parsed?.result?.planets) { setPhase("nodata"); return; }
      setData(parsed);
      setPhase(paid ? "report" : "sales");
    } catch {
      setPhase("nodata");
    }
  }, []);

  if (phase === "loading") return (
    <div style={{display:"flex", alignItems:"center", justifyContent:"center", height:"60vh"}}>
      <div className="hindi-body" style={{color:"#7f1d1d", fontSize:14}}>लोड हो रहा है... 🔯</div>
    </div>
  );

  if (phase === "nodata") return (
    <div style={{padding:"40px 20px", textAlign:"center"}}>
      <div style={{fontSize:48, marginBottom:12}}>🔯</div>
      <div className="hindi-title" style={{fontSize:17, color:"#7f1d1d", marginBottom:8}}>पहले कुंडली बनाएं</div>
      <div className="hindi-body" style={{fontSize:11, color:"#6b7280", marginBottom:20}}>
        PDF Report के लिए पहले Free Kundli में अपना जन्म विवरण डालें।
      </div>
      <button onClick={() => navigate("/free-kundli" as never)}
        style={{background:"#7f1d1d", color:"#fff", border:"none", borderRadius:14,
          padding:"12px 28px", fontSize:13, fontWeight:700, cursor:"pointer"}}>
        <span className="hindi-body">🔯 Free Kundli बनाएं</span>
      </button>
    </div>
  );

  if (phase === "sales") return (
    <div className="min-h-screen" style={{background:"#fff7ed", maxWidth:500, margin:"0 auto"}}>
      <SalesPage form={data!.form} result={data!.result} onPay={() => setPhase("payment")} />
    </div>
  );

  if (phase === "payment") return (
    <div className="min-h-screen" style={{background:"#fff7ed", maxWidth:500, margin:"0 auto"}}>
      <PaymentPage form={data!.form} onConfirm={() => {
        localStorage.setItem("sk_pdf_paid", "true");
        setPhase("report");
      }} />
    </div>
  );

  // ── Report phase ──
  return (
    <div className="min-h-screen" style={{background:"#fff7ed"}}>

      {/* Controls (hidden in print) */}
      <div className="sk-no-print" style={{position:"sticky", top:0, zIndex:50, background:"#fff",
        borderBottom:"1px solid #fde68a", padding:"10px 16px", display:"flex", gap:10, alignItems:"center",
        maxWidth:500, margin:"0 auto", boxShadow:"0 2px 8px rgba(127,29,29,0.1)"}}>
        <div style={{flex:1}}>
          <div className="hindi-title" style={{fontSize:13, fontWeight:700, color:"#7f1d1d"}}>🔯 कुंडली रिपोर्ट तैयार!</div>
          <div style={{fontSize:9, color:"#92400e", fontFamily:"'Calibri','Carlito',sans-serif"}}>Chrome: Print → Save as PDF</div>
        </div>
        <button
          onClick={() => window.print()}
          style={{background:"linear-gradient(135deg,#7f1d1d,#b91c1c)", color:"#fff",
            border:"none", borderRadius:12, padding:"10px 16px", fontWeight:700, fontSize:12,
            cursor:"pointer", whiteSpace:"nowrap"}}
        >
          <span className="hindi-body">📄 PDF Download</span>
        </button>
        <button
          onClick={() => { localStorage.setItem("sk_pdf_paid","true"); navigate("/free-kundli" as never); }}
          style={{background:"#fff7ed", color:"#7f1d1d", border:"1.5px solid #b91c1c",
            borderRadius:12, padding:"10px 12px", fontWeight:700, fontSize:11, cursor:"pointer"}}
        >
          ← वापस
        </button>
      </div>

      {/* Print tip banner (hidden in print) */}
      <div className="sk-no-print" style={{maxWidth:500, margin:"0 auto", padding:"8px 16px"}}>
        <div style={{background:"#f0fdf4", borderRadius:10, padding:"8px 12px", border:"1px solid #86efac", marginBottom:8}}>
          <div style={{fontSize:10, color:"#166534", fontFamily:"'Noto Sans Devanagari',sans-serif"}}>
            💡 <strong>PDF कैसे save करें:</strong> ऊपर "PDF Download" button दबाएं → Browser में "Destination: Save as PDF" चुनें → Save करें।
          </div>
        </div>
      </div>

      {/* Report pages */}
      <div style={{maxWidth:500, margin:"0 auto"}}>
        <ReportPages form={data!.form} result={data!.result} />
      </div>
    </div>
  );
}
