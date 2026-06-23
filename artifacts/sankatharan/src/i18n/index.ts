import i18next from "i18next";
import { initReactI18next } from "react-i18next";

export type LangCode = "hi" | "en" | "gu" | "mr" | "te" | "ta" | "ml";

export const LANG_OPTIONS: { code: LangCode; label: string; script: string }[] = [
  { code: "hi", label: "हिन्दी",  script: "हि" },
  { code: "en", label: "English", script: "EN" },
  { code: "gu", label: "ગુજરાતી",script: "ગ"  },
  { code: "mr", label: "मराठी",   script: "म"  },
  { code: "te", label: "తెలుగు",  script: "తె" },
  { code: "ta", label: "தமிழ்",   script: "த"  },
  { code: "ml", label: "മലയാളം", script: "മ"  },
];

// ── Panchang arrays per language ──────────────────────────────────────────────

const TITHI: Record<LangCode, string[]> = {
  hi: ["प्रतिपदा","द्वितीया","तृतीया","चतुर्थी","पंचमी","षष्ठी","सप्तमी","अष्टमी","नवमी","दशमी","एकादशी","द्वादशी","त्रयोदशी","चतुर्दशी","पूर्णिमा","प्रतिपदा","द्वितीया","तृतीया","चतुर्थी","पंचमी","षष्ठी","सप्तमी","अष्टमी","नवमी","दशमी","एकादशी","द्वादशी","त्रयोदशी","चतुर्दशी","अमावस्या"],
  en: ["Pratipada","Dvitiya","Tritiya","Chaturthi","Panchami","Shashthi","Saptami","Ashtami","Navami","Dashami","Ekadashi","Dvadashi","Trayodashi","Chaturdashi","Purnima","Pratipada","Dvitiya","Tritiya","Chaturthi","Panchami","Shashthi","Saptami","Ashtami","Navami","Dashami","Ekadashi","Dvadashi","Trayodashi","Chaturdashi","Amavasya"],
  gu: ["પ્રતિપદા","દ્વિતીયા","તૃતીયા","ચતુર્થી","પંચમી","ષષ્ઠી","સપ્તમી","અષ્ટમી","નવમી","દશમી","એકાદશી","દ્વાદશી","ત્રયોદશી","ચૌદ","પૂર્ણિમા","પ્રતિપદા","દ્વિતીયા","તૃતીયા","ચતુર્થી","પંચમી","ષષ્ઠી","સપ્તમી","અષ્ટમી","નવમી","દશમી","એકાદશી","દ્વાદશી","ત્રયોદશી","ચૌદ","અમાવસ"],
  mr: ["प्रतिपदा","द्वितीया","तृतीया","चतुर्थी","पंचमी","षष्ठी","सप्तमी","अष्टमी","नवमी","दशमी","एकादशी","द्वादशी","त्रयोदशी","चतुर्दशी","पौर्णिमा","प्रतिपदा","द्वितीया","तृतीया","चतुर्थी","पंचमी","षष्ठी","सप्तमी","अष्टमी","नवमी","दशमी","एकादशी","द्वादशी","त्रयोदशी","चतुर्दशी","अमावस्या"],
  te: ["పాడ్యమి","విదియ","తదియ","చవితి","పంచమి","షష్టి","సప్తమి","అష్టమి","నవమి","దశమి","ఏకాదశి","ద్వాదశి","త్రయోదశి","చతుర్దశి","పౌర్ణమి","పాడ్యమి","విదియ","తదియ","చవితి","పంచమి","షష్టి","సప్తమి","అష్టమి","నవమి","దశమి","ఏకాదశి","ద్వాదశి","త్రయోదశి","చతుర్దశి","అమావాస్య"],
  ta: ["பிரதமை","துவிதியை","திருதியை","சதுர்த்தி","பஞ்சமி","சஷ்டி","சப்தமி","அஷ்டமி","நவமி","தசமி","ஏகாதசி","துவாதசி","திரயோதசி","சதுர்தசி","பௌர்ணமி","பிரதமை","துவிதியை","திருதியை","சதுர்த்தி","பஞ்சமி","சஷ்டி","சப்தமி","அஷ்டமி","நவமி","தசமி","ஏகாதசி","துவாதசி","திரயோதசி","சதுர்தசி","அமாவாசை"],
  ml: ["പ്രതിപദ","ദ്വിതീയ","തൃതീയ","ചതുർത്ഥി","പഞ്ചമി","ഷഷ്ഠി","സപ്തമി","അഷ്ടമി","നവമി","ദശമി","ഏകാദശി","ദ്വാദശി","ത്രയോദശി","ചതുർദശി","പൗർണമി","പ്രതിപദ","ദ്വിതീയ","തൃതീയ","ചതുർത്ഥി","പഞ്ചമി","ഷഷ്ഠി","സപ്തമി","അഷ്ടമി","നവമി","ദശമി","ഏകാദശി","ദ്വാദശി","ത്രയോദശി","ചതുർദശി","അമാവാസ്യ"],
};

const NAKSH: Record<LangCode, string[]> = {
  hi: ["अश्विनी","भरणी","कृत्तिका","रोहिणी","मृगशिरा","आर्द्रा","पुनर्वसु","पुष्य","आश्लेषा","मघा","पूर्वा फाल्गुनी","उत्तरा फाल्गुनी","हस्त","चित्रा","स्वाति","विशाखा","अनुराधा","ज्येष्ठा","मूल","पूर्वाषाढ़ा","उत्तराषाढ़ा","श्रवण","धनिष्ठा","शतभिषा","पूर्वाभाद्रपद","उत्तराभाद्रपद","रेवती"],
  en: ["Ashwini","Bharani","Krittika","Rohini","Mrigashira","Ardra","Punarvasu","Pushya","Ashlesha","Magha","Purva Phalguni","Uttara Phalguni","Hasta","Chitra","Swati","Vishakha","Anuradha","Jyeshtha","Mula","Purvashadha","Uttarashadha","Shravana","Dhanishtha","Shatabhisha","Purva Bhadrapada","Uttara Bhadrapada","Revati"],
  gu: ["અશ્વિની","ભરણી","કૃત્તિકા","રોહિણી","મૃગશિરા","આર્દ્રા","પુનર્વસુ","પુષ્ય","આશ્લેષા","મઘા","પૂર્વ ફાલ્ગુની","ઉત્તર ફાલ્ગુની","હસ્ત","ચિત્રા","સ્વાતિ","વિશાખા","અનુરાધા","જ્યેષ્ઠા","મૂળ","પૂર્વાષાઢ","ઉત્તરાષાઢ","શ્રવણ","ધનિષ્ઠા","શતભિષ","પૂર્વ ભાદ્રપદ","ઉત્તર ભાદ્રપદ","રેવતી"],
  mr: ["अश्विनी","भरणी","कृत्तिका","रोहिणी","मृगशिरा","आर्द्रा","पुनर्वसू","पुष्य","आश्लेषा","मघा","पूर्वा फाल्गुनी","उत्तरा फाल्गुनी","हस्त","चित्रा","स्वाती","विशाखा","अनुराधा","ज्येष्ठा","मूळ","पूर्वाषाढा","उत्तराषाढा","श्रवण","धनिष्ठा","शतभिषा","पूर्वाभाद्रपद","उत्तराभाद्रपद","रेवती"],
  te: ["అశ్విని","భరణి","కృత్తిక","రోహిణి","మృగశిర","ఆర్ద్ర","పునర్వసు","పుష్యమి","ఆశ్లేష","మఘ","పూర్వ ఫల్గుణి","ఉత్తర ఫల్గుణి","హస్త","చిత్ర","స్వాతి","విశాఖ","అనురాధ","జ్యేష్ఠ","మూల","పూర్వాషాఢ","ఉత్తరాషాఢ","శ్రవణం","ధనిష్ఠ","శతభిష","పూర్వ భాద్రపద","ఉత్తర భాద్రపద","రేవతి"],
  ta: ["அஸ்வினி","பரணி","கார்த்திகை","ரோகிணி","மிருகசீரிஷம்","திருவாதிரை","புனர்பூசம்","பூசம்","ஆயில்யம்","மகம்","பூரம்","உத்திரம்","அஸ்தம்","சித்திரை","சுவாதி","விசாகம்","அனுஷம்","கேட்டை","மூலம்","பூராடம்","உத்திராடம்","திருவோணம்","அவிட்டம்","சதயம்","பூரட்டாதி","உத்திரட்டாதி","ரேவதி"],
  ml: ["അശ്വതി","ഭരണി","കാർത്തിക","രോഹിണി","മകയിരം","തിരുവാതിര","പുണർതം","പൂയം","ആയില്യം","മകം","പൂരം","ഉത്രം","അത്തം","ചിത്ര","ചോതി","വിശാഖം","അനിഴം","കേട്ട","മൂലം","പൂരാടം","ഉത്രാടം","തിരുവോണം","അവിട്ടം","ചതയം","പൂരൂരുട്ടാതി","ഉത്രൃട്ടാതി","രേവതി"],
};

const YOGA: Record<LangCode, string[]> = {
  hi: ["विष्कम्भ","प्रीति","आयुष्मान","सौभाग्य","शोभन","अतिगण्ड","सुकर्मा","धृति","शूल","गण्ड","वृद्धि","ध्रुव","व्याघात","हर्षण","वज्र","सिद्धि","व्यतीपात","वरीयान","परिघ","शिव","सिद्ध","साध्य","शुभ","शुक्ल","ब्रह्म","इन्द्र","वैधृति"],
  en: ["Vishkambha","Priti","Ayushman","Saubhagya","Shobhana","Atiganda","Sukarma","Dhriti","Shula","Ganda","Vriddhi","Dhruva","Vyaghata","Harshana","Vajra","Siddhi","Vyatipata","Variyan","Parigha","Shiva","Siddha","Sadhya","Shubha","Shukla","Brahma","Indra","Vaidhrti"],
  gu: ["વિષ્કમ્ભ","પ્રીતિ","આયુષ્માન","સૌભાગ્ય","શોભન","અતિગ","સુ","ધ","શ","ગ","વ","ધ","વ","હ","વ","સ","વ","વ","પ","શ","સ","સ","શ","શ","બ","ઇ","વ"],
  mr: ["विष्कम्भ","प्रीति","आयुष्मान","सौभाग्य","शोभन","अतिगण्ड","सुकर्मा","धृति","शूल","गण्ड","वृद्धि","ध्रुव","व्याघात","हर्षण","वज्र","सिद्धि","व्यतीपात","वरीयान","परिघ","शिव","सिद्ध","साध्य","शुभ","शुक्ल","ब्रह्म","इन्द्र","वैधृति"],
  te: ["విష్కంభ","ప్రీతి","ఆయుష్మాన్","సౌభాగ్య","శోభన","అతిగండ","సుకర్మ","ధృతి","శూల","గండ","వృద్ధి","ధ్రువ","వ్యాఘాత","హర్షణ","వజ్ర","సిద్ధి","వ్యతీపాత","వరీయాన్","పరిఘ","శివ","సిద్ధ","సాధ్య","శుభ","శుక్ల","బ్రహ్మ","ఇంద్ర","వైధృతి"],
  ta: ["விஷ்கம்பம்","பிரீதி","ஆயுஷ்மான்","சௌபாக்யம்","சோபனம்","அதிகண்டம்","சுகர்மா","த்ருதி","சூலம்","கண்டம்","வ்ருத்தி","த்ருவம்","வ்யாகாதம்","ஹர்ஷணம்","வஜ்ரம்","சித்தி","வ்யதீபாதம்","வரீயான்","பரிகம்","சிவம்","சித்தம்","சாத்யம்","சுபம்","சுக்லம்","பிரம்மம்","இந்திரம்","வைத்ருதி"],
  ml: ["വിഷ്കംഭം","പ്രീതി","ആയുഷ്മാൻ","സൗഭാഗ്യം","ശോഭനം","അതിഗണ്ഡം","സുകർമ","ധൃതി","ശൂലം","ഗണ്ഡം","വൃദ്ധി","ധ്രുവം","വ്യാഘാതം","ഹർഷണം","വജ്രം","സിദ്ധി","വ്യതീപാതം","വരീയാൻ","പരിഘം","ശിവം","സിദ്ധം","സാധ്യം","ശുഭം","ശുക്ലം","ബ്രഹ്മം","ഇന്ദ്രം","വൈധൃതി"],
};

const KARAN: Record<LangCode, string[]> = {
  hi: ["बव","बालव","कौलव","तैतिल","गर","वणिज","विष्टि","शकुनि","चतुष्पद","नाग","किंस्तुघ्न"],
  en: ["Bava","Balava","Kaulava","Taitila","Gara","Vanija","Vishti","Shakuni","Chatushpada","Naga","Kinstughna"],
  gu: ["બવ","બાલવ","કૌલવ","તૈ","ગ","વ","વ","શ","ચ","ન","કિ"],
  mr: ["बव","बालव","कौलव","तैतिल","गर","वणिज","विष्टि","शकुनि","चतुष्पद","नाग","किंस्तुघ्न"],
  te: ["బవ","బాలవ","కౌలవ","తైతిల","గర","వణిజ","విష్టి","శకుని","చతుష్పద","నాగ","కింస్తుఘ్న"],
  ta: ["பவம்","பாலவம்","கௌலவம்","தைதிலம்","கரம்","வணிஜம்","விஷ்டி","சகுனி","சதுஷ்பதம்","நாகம்","கிம்ஸ்துக்னம்"],
  ml: ["ബവ","ബാലവ","കൌലവ","തൈതില","ഗര","വണിജ","വിഷ്ടി","ശകുനി","ചതുഷ്പദ","നാഗ","കിംസ്തുഘ്ന"],
};

const VARA: Record<LangCode, string[]> = {
  hi: ["रविवार","सोमवार","मंगलवार","बुधवार","गुरुवार","शुक्रवार","शनिवार"],
  en: ["Sunday","Monday","Tuesday","Wednesday","Thursday","Friday","Saturday"],
  gu: ["રવિવાર","સોમવાર","મંગળવાર","બુધવાર","ગુરુવાર","શુક્રવાર","શનિવાર"],
  mr: ["रविवार","सोमवार","मंगळवार","बुधवार","गुरुवार","शुक्रवार","शनिवार"],
  te: ["ఆదివారం","సోమవారం","మంగళవారం","బుధవారం","గురువారం","శుక్రవారం","శనివారం"],
  ta: ["ஞாயிறு","திங்கள்","செவ்வாய்","புதன்","வியாழன்","வெள்ளி","சனி"],
  ml: ["ഞായർ","തിങ്കൾ","ചൊവ്വ","ബുധൻ","വ്യാഴം","വെള്ളി","ശനി"],
};

const PAKSHA: Record<LangCode, [string, string]> = {
  hi: ["शुक्ल", "कृष्ण"],
  en: ["Shukla", "Krishna"],
  gu: ["શુક્લ", "કૃષ્ણ"],
  mr: ["शुक्ल", "कृष्ण"],
  te: ["శుక్ల", "కృష్ణ"],
  ta: ["வளர்பிறை", "தேய்பிறை"],
  ml: ["വെളുത്തവാവ്", "കറുത്തവാവ്"],
};

const MONTHS: Record<LangCode, string[]> = {
  hi: ["जनवरी","फरवरी","मार्च","अप्रैल","मई","जून","जुलाई","अगस्त","सितंबर","अक्टूबर","नवंबर","दिसंबर"],
  en: ["January","February","March","April","May","June","July","August","September","October","November","December"],
  gu: ["જાન્યુઆરી","ફેબ્રુઆરી","માર્ચ","એપ્રિલ","મે","જૂન","જુલાઈ","ઑગસ્ટ","સપ્ટેમ્બર","ઑક્ટોબર","નવેમ્બર","ડિસેમ્બર"],
  mr: ["जानेवारी","फेब्रुवारी","मार्च","एप्रिल","मे","जून","जुलै","ऑगस्ट","सप्टेंबर","ऑक्टोबर","नोव्हेंबर","डिसेंबर"],
  te: ["జనవరి","ఫిబ్రవరి","మార్చి","ఏప్రిల్","మే","జూన్","జులై","ఆగస్టు","సెప్టెంబర్","అక్టోబర్","నవంబర్","డిసెంబర్"],
  ta: ["ஜனவரி","பிப்ரவரி","மார்ச்","ஏப்ரல்","மே","ஜூன்","ஜுலை","ஆகஸ்ட்","செப்டம்பர்","அக்டோபர்","நவம்பர்","டிசம்பர்"],
  ml: ["ജനുവരി","ഫെബ്രുവരി","മാർച്ച്","ഏപ്രിൽ","മേയ്","ജൂൺ","ജൂലൈ","ഓഗസ്റ്റ്","സെപ്റ്റംബർ","ഒക്ടോബർ","നവംബർ","ഡിസംബർ"],
};

const LUNAR_MONTHS: Record<LangCode, string[]> = {
  hi: ["चैत्र","वैशाख","ज्येष्ठ","आषाढ़","श्रावण","भाद्रपद","आश्विन","कार्तिक","मार्गशीर्ष","पौष","माघ","फाल्गुन"],
  en: ["Chaitra","Vaishakha","Jyeshtha","Ashadha","Shravana","Bhadrapada","Ashwin","Kartika","Margashirsha","Pausha","Magha","Phalguna"],
  gu: ["ચૈત્ર","વૈશાખ","જ્યેષ્ઠ","અષાઢ","શ્રાવણ","ભાદ્રપદ","આસો","કારતક","માગ","પોષ","મહા","ફાગ"],
  mr: ["चैत्र","वैशाख","ज्येष्ठ","आषाढ","श्रावण","भाद्रपद","आश्विन","कार्तिक","मार्गशीर्ष","पौष","माघ","फाल्गुन"],
  te: ["చైత్రం","వైశాఖం","జ్యేష్ఠం","ఆషాఢం","శ్రావణం","భాద్రపదం","ఆశ్వయుజం","కార్తీకం","మార్గశిరం","పుష్యం","మాఘం","ఫాల్గుణం"],
  ta: ["சித்திரை","வைகாசி","ஆனி","ஆடி","ஆவணி","புரட்டாசி","ஐப்பசி","கார்த்திகை","மார்கழி","தை","மாசி","பங்குனி"],
  ml: ["ചൈത്രം","വൈശാഖം","ജ്യേഷ്ഠം","ആഷാഢം","ശ്രാവണം","ഭാദ്രപദം","ആശ്വിനം","കാർത്തികം","മാർഗ്ഗശീർഷം","പൗഷം","മാഘം","ഫാൽഗുനം"],
};

export function getLangData(lang: string) {
  const l = (lang in TITHI ? lang : "hi") as LangCode;
  return {
    TITHI: TITHI[l],
    NAKSH: NAKSH[l],
    YOGA:  YOGA[l],
    KARAN: KARAN[l],
    VARA:  VARA[l],
    PAKSHA: PAKSHA[l],
    MONTHS: MONTHS[l],
    LUNAR_MONTHS: LUNAR_MONTHS[l],
  };
}

// ── UI translations ────────────────────────────────────────────────────────────

const resources = {
  hi: {
    translation: {
      panchang: { title:"आज का पंचांग", detail:"विस्तार से →", sunrise:"सूर्योदय", sunset:"सूर्यास्त", nakshatra:"नक्षत्र", yoga:"योग", karan:"करण", shubh:"शुभ मुहूर्त", rahukaal:"राहुकाल", avoid:"बचें इस समय", active:"⚠ अभी चल रहा है", share:"आज का पंचांग WhatsApp पर शेयर करें", today:"Today" },
      hero: { headline:"हर संकट का समाधान,", headline_gold:"हर प्रश्न का उत्तर!", subline:"राशिफल · कुंडली · पूजा · उपाय", cta:"🤖 AI पंडित जी से बात करें — मुफ्त", kundli:"🔯 Free कुंडली", puja:"🪔 आज की पूजा", panchang:"📅 पंचांग", consult:"परामर्श हुए — अभी जुड़ें 🔴 Live", ask:"AI पंडित जी से पूछें — मुफ्त — हिंदी में — अभी", live:"AI पंडित जी live हैं — अभी पूछें 🤖", users:"अभी {{count}} बात कर रहे हैं", bullet1:"5 मिनट में Vedic जन्म कुंडली", bullet2:"12 राशियों का आज का भविष्यफल", bullet3:"AI पंडित जी से सीधे पूछें — Free", free_kundli:"मुफ़्त कुंडली बनाएं", talk_ai:"AI से बात करें", download:"ऐप डाउनलोड" },
      stats: { users:"परिवार", rating:"रेटिंग", available:"उपलब्ध", free:"पहली बात" },
      services: { title:"हमारी सेवाएं", show_all:"सभी देखें →", show_less:"कम दिखाएं ↑" },
      ai: { available:"अभी आपसे बात कर सकते हैं 🙏", text:"🤖 टेक्स्ट चैट", voice:"🎙️ Voice चैट", desc:"पूजा विधि, मंत्र, उपाय, राशिफल — सब हिंदी में", welcome:"🙏 नमस्ते! मैं AI पंडित जी हूँ। पूजा, राशिफल, उपाय — जो मन में आए, बेझिझक पूछें। 🙏", placeholder:"कुछ भी पूछें..." },
      nav: { home:"होम", panchang:"पंचांग", rashifal:"राशिफल", profile:"प्रोफाइल", more:"अधिक", kundli:"कुंडली", more_short:"और▾", consult:"परामर्श", gyan:"ज्ञान केंद्र", puja:"पूजा" },
      g: { namaste:"नमस्ते", ji:" जी", online:"अभी ऑनलाइन", rating:"रेटिंग", users_lbl:"उपयोगकर्ता", panchang_btn:"पंचांग →", suggest1:"आज कौन सी पूजा करें?", suggest2:"मेरा राशिफल बताएं", suggest3:"धन प्राप्ति का उपाय", suggest4:"घर में शांति के मंत्र", rahu_active:"राहुकाल समाप्त होने में:", rahu_starts:"आज राहुकाल शुरू होने में:", rahu_done:"आज राहुकाल समाप्त ✓", ek_on:"🌟 एकादशी शुरू हो गई!", ek_starts:"एकादशी शुरू होने में:", ek_h:"घं", ek_m:"मि", ek_s:"से", guidance_pill:"आज का मार्गदर्शन पाएं — AI पंडित जी से पूछें" },
      qs: { kundli_ai:"Kundli AI", horoscope:"राशिफल", tarot:"टैरो", numerology:"अंक ज्योतिष", ram_shalaka:"राम शलाका", vastu:"वास्तु", palmistry:"हस्त रेखा", muhurat:"मुहूर्त" },
      s: { ashirvad:"का आशीर्वाद", ashirvad_sub:"देवता · मंत्र · उपाय", deity:"देवता", lucky_sign:"शुभ राशि", todays_mantra:"📿 आज का मंत्र", todays_upay:"🌿 आज का उपाय", upay_title:"🌿 आज का उपाय", see_more:"और देखें →", upay_dhan:"धन प्राप्ति उपाय", upay_dhan_sub:"लक्ष्मी कृपा का उपाय", upay_dhan_badge:"लक्ष्मी उपाय", upay_prem:"प्रेम संबंध उपाय", upay_prem_sub:"वीनस की कृपा पाएं", upay_prem_badge:"शुक्र उपाय", upay_career:"करियर सफलता", upay_career_sub:"शनि के उपाय", upay_career_badge:"शनि उपाय", upay_health:"स्वास्थ्य उपाय", upay_health_sub:"सूर्य की कृपा से", upay_health_badge:"सूर्य उपाय", puja_vrat:"🪔 पूजा विधि & व्रत 2026", see_panchang:"पंचांग देखें →", puja_ganesh:"गणेश पूजा विधि", puja_shiv:"शिव पूजा विधि", puja_lakshmi:"लक्ष्मी पूजा विधि", puja_ekadashi:"एकादशी 2026", puja_sankashti:"संकष्टी चतुर्थी", puja_pradosh:"प्रदोष व्रत 2026", puja_navagraha:"नवग्रह मंत्र", puja_ai:"AI पंडित जी गाइड", chat_title:"AI पंडित जी से पूजा की तैयारी 🙏", chat_sub:"कोई भी पूजा, कहीं भी — AI पंडित जी हर कदम पर आपके साथ हैं", start_puja:"🪔 पूजा शुरू करें", book_pandit:"पंडित बुक करें", visheshagya:"AI विशेषज्ञ", visheshagya_sub:"5 AI विशेषज्ञ · Voice Call · २४/७ उपलब्ध", voice_ai_btn:"🎤 VOICE AI", voice_cta:"🎙️ अभी Voice Call करें — पहले ५ मिनट मुफ्त", voice_call:"Voice Call →", agent_kundli:"कुंडली विशेषज्ञ AI", agent_vivah:"विवाह परामर्श AI", agent_career:"करियर मार्गदर्शन AI", agent_puja:"पूजा विधि AI", viral_title:"🔥 Viral — Share करें, Fame पाएं", trending:"TRENDING", muft_title:"मुफ़्त उपकरण", muft_love:"प्रेम कैलकुलेटर", muft_gem:"रत्न परामर्श", muft_fest:"त्योहार कैलेंडर", muft_muhurat:"शुभ मुहूर्त" },
      sb: { login:"Login करें", login_sub:"अपना अकाउंट देखें", default_user:"संकटहरण उपयोगकर्ता", subscription_sub:"प्लान और ऑफर देखें", refer_sub:"दोस्तों को जोड़ें, पाएं इनाम", whatsapp_sub:"हमसे जुड़ें — updates पाएं", language:"Language बदलें", follow:"Follow us", login_menu:"Login करें", feedback_msg:"नमस्ते! संकटहरण के बारे में मेरा feedback:" },
    },
  },
  en: {
    translation: {
      panchang: { title:"Today's Panchang", detail:"Details →", sunrise:"Sunrise", sunset:"Sunset", nakshatra:"Nakshatra", yoga:"Yoga", karan:"Karan", shubh:"Auspicious Time", rahukaal:"Rahukaal", avoid:"Avoid this time", active:"⚠ Active now", share:"Share Panchang on WhatsApp", today:"Today" },
      hero: { headline:"Kundli · Horoscope · Puja", headline_gold:"— AI-powered, Free, in Your Language", subline:"Horoscope · Kundli · Puja · Remedies", cta:"🤖 Talk to AI Pandit Ji — Free", kundli:"🔯 Free Kundli", puja:"🪔 Today's Puja", panchang:"📅 Panchang", consult:"consultations today — Join 🔴 Live", ask:"Ask AI Pandit Ji — Free — Now", live:"AI Pandit Ji is Live — Ask Now 🤖", users:"{{count}} chatting now", bullet1:"Vedic Birth Kundli in 5 minutes", bullet2:"Today's horoscope for all 12 signs", bullet3:"Ask AI Pandit Ji directly — Free", free_kundli:"Get Free Kundli", talk_ai:"Chat with AI", download:"Download App" },
      stats: { users:"Families", rating:"Rating", available:"Available", free:"1st Chat" },
      services: { title:"Our Services", show_all:"See All →", show_less:"Show Less ↑" },
      ai: { available:"Available to talk now 🙏", text:"🤖 Text Chat", voice:"🎙️ Voice Chat", desc:"Puja, Mantras, Remedies, Horoscope — all in your language", welcome:"🙏 Hello! I am AI Pandit Ji. Puja, horoscope, remedies — ask me anything! 🙏", placeholder:"Ask anything..." },
      nav: { home:"Home", panchang:"Panchang", rashifal:"Horoscope", profile:"Profile", more:"More", kundli:"Kundli", more_short:"More▾", consult:"Consult", gyan:"Knowledge", puja:"Puja" },
      g: { namaste:"Hello", ji:"", online:"Online Now", rating:"Rating", users_lbl:"Users", panchang_btn:"Panchang →", suggest1:"Which puja to do today?", suggest2:"Tell me my horoscope", suggest3:"Remedy for wealth", suggest4:"Mantras for peace at home", rahu_active:"Rahukaal ends in:", rahu_starts:"Rahukaal starts in:", rahu_done:"Today's Rahukaal is over ✓", ek_on:"🌟 Ekadashi has begun!", ek_starts:"Ekadashi starts in:", ek_h:"h", ek_m:"m", ek_s:"s", guidance_pill:"Get today's guidance — Ask AI Pandit Ji" },
      qs: { kundli_ai:"Kundli AI", horoscope:"Horoscope", tarot:"Tarot", numerology:"Numerology", ram_shalaka:"Ram Shalaka", vastu:"Vastu", palmistry:"Palmistry", muhurat:"Muhurat" },
      s: { ashirvad:"'s Blessing", ashirvad_sub:"Deity · Mantra · Remedy", deity:"Deity", lucky_sign:"Lucky Sign", todays_mantra:"📿 Today's Mantra", todays_upay:"🌿 Today's Remedy", upay_title:"🌿 Today's Remedy", see_more:"See More →", upay_dhan:"Wealth Remedy", upay_dhan_sub:"Lakshmi blessing remedy", upay_dhan_badge:"Lakshmi Upay", upay_prem:"Love Remedy", upay_prem_sub:"Venus blessing", upay_prem_badge:"Venus Upay", upay_career:"Career Success", upay_career_sub:"Saturn remedies", upay_career_badge:"Saturn Upay", upay_health:"Health Remedy", upay_health_sub:"Sun's grace", upay_health_badge:"Sun Upay", puja_vrat:"🪔 Puja Guide & Fasting 2026", see_panchang:"See Panchang →", puja_ganesh:"Ganesh Puja Guide", puja_shiv:"Shiv Puja Guide", puja_lakshmi:"Lakshmi Puja Guide", puja_ekadashi:"Ekadashi 2026", puja_sankashti:"Sankashti Chaturthi", puja_pradosh:"Pradosh Vrat 2026", puja_navagraha:"Navagraha Mantra", puja_ai:"AI Pandit Ji Guide", chat_title:"Prepare Puja with AI Pandit Ji 🙏", chat_sub:"Any puja, anywhere — AI Pandit Ji guides every step", start_puja:"🪔 Start Puja", book_pandit:"Book Pandit", visheshagya:"AI Experts", visheshagya_sub:"5 AI Experts · Voice Call · 24/7 Available", voice_ai_btn:"🎤 VOICE AI", voice_cta:"🎙️ Voice Call Now — First 5 Min Free", voice_call:"Voice Call →", agent_kundli:"Kundli Expert AI", agent_vivah:"Marriage Counselor AI", agent_career:"Career Guidance AI", agent_puja:"Puja Vidhi AI", viral_title:"🔥 Viral — Share & Get Famous", trending:"TRENDING", muft_title:"Free Tools", muft_love:"Love Calculator", muft_gem:"Gemstone Guide", muft_fest:"Festival Calendar", muft_muhurat:"Auspicious Timing" },
      sb: { login:"Login", login_sub:"View your account", default_user:"Sankatharan User", subscription_sub:"View plans & offers", refer_sub:"Invite friends, earn rewards", whatsapp_sub:"Join us — get updates", language:"Change Language", follow:"Follow us", login_menu:"Login", feedback_msg:"Hello! My feedback about Sankatharan:" },
    },
  },
  gu: {
    translation: {
      panchang: { title:"આજનું પંચાંગ", detail:"વિગત →", sunrise:"સૂર્યોદય", sunset:"સૂર્યાસ્ત", nakshatra:"નક્ષત્ર", yoga:"યોગ", karan:"કરણ", shubh:"શુભ મુહૂર્ત", rahukaal:"રાહુકાળ", avoid:"આ સમય ટાળો", active:"⚠ હમણાં ચાલુ", share:"WhatsApp પર શેર કરો", today:"આજ" },
      hero: { headline:"કુંડળી · રાશિફળ · પૂજા", headline_gold:"— AI સાથે, મફત, ગુજરાતીમાં", subline:"રાશિફળ · કુંડળી · પૂજા · ઉપાય", cta:"🤖 AI પંડિત જી સાથે વાત — મફત", kundli:"🔯 Free કુંડળી", puja:"🪔 આજની પૂજા", panchang:"📅 પંચાંગ", consult:"સલ્લાહ — અત્યારે જોડાઓ 🔴 Live", ask:"AI પંડિત જી ને પૂછો — મફત — ગુજરાતીમાં — અત્યારે", live:"AI પંડિત જી Live છે — હમણાં પૂછો 🤖", users:"{{count}} વ્યક્તિ હમણાં વાત કરી રહ્યા છે", bullet1:"5 મિનિટમાં Vedic જન્મ કુંડળી", bullet2:"12 રાશિઓનું આજનું ભવિષ્ય", bullet3:"AI પંડિત જી ને સીધા પૂછો — Free", free_kundli:"મફત કુંડળી બનાવો", talk_ai:"AI સાથે વાત", download:"ઍપ ડાઉનલોડ" },
      stats: { users:"પરિવારો", rating:"રેટિંગ", available:"ઉપલબ્ધ", free:"પ્રથમ વાત" },
      services: { title:"આપણી સેવાઓ", show_all:"બધું જુઓ →", show_less:"ઓછું જુઓ ↑" },
      ai: { available:"હમણાં આપની સાથે વાત કરી શકે છે 🙏", text:"🤖 ટેક્સ્ટ ચેટ", voice:"🎙️ વૉઇસ ચેટ", desc:"પૂજા, મંત્ર, ઉપાય — બધું ગુજરાતીમાં" },
      nav: { home:"હોમ", panchang:"પંચાંગ", rashifal:"રાશિફળ", profile:"પ્રોફાઇલ", more:"વધુ", kundli:"કુંડળી", more_short:"વધુ▾" },
    },
  },
  mr: {
    translation: {
      panchang: { title:"आजचे पंचांग", detail:"सविस्तर →", sunrise:"सूर्योदय", sunset:"सूर्यास्त", nakshatra:"नक्षत्र", yoga:"योग", karan:"करण", shubh:"शुभ मुहूर्त", rahukaal:"राहुकाळ", avoid:"हा वेळ टाळा", active:"⚠ आता चालू", share:"WhatsApp वर शेअर करा", today:"आज" },
      hero: { headline:"कुंडली · राशीभविष्य · पूजा", headline_gold:"— AI सोबत, मोफत, मराठीत", subline:"राशीभविष्य · कुंडली · पूजा · उपाय", cta:"🤖 AI पंडित जींशी बोला — मोफत", kundli:"🔯 Free कुंडली", puja:"🪔 आजची पूजा", panchang:"📅 पंचांग", consult:"सल्लामसलत आज — लाइव्ह जोडा 🔴", ask:"AI पंडित जींना विचारा — मोफत — आत्ता", live:"AI पंडित जी Live आहेत — आत्ता विचारा 🤖", users:"{{count}} लोक आत्ता बोलत आहेत", bullet1:"5 मिनिटात Vedic जन्म कुंडली", bullet2:"12 राशींचे आजचे भविष्य", bullet3:"AI पंडित जींना थेट विचारा — Free", free_kundli:"मोफत कुंडली बनवा", talk_ai:"AI शी बोला", download:"ऍप डाउनलोड" },
      stats: { users:"कुटुंबे", rating:"रेटिंग", available:"उपलब्ध", free:"पहिली बात" },
      services: { title:"आमच्या सेवा", show_all:"सर्व पहा →", show_less:"कमी दाखवा ↑" },
      ai: { available:"आत्ता तुमच्याशी बोलू शकतात 🙏", text:"🤖 टेक्स्ट चॅट", voice:"🎙️ व्हॉइस चॅट", desc:"पूजा, मंत्र, उपाय — सर्व मराठीत" },
      nav: { home:"होम", panchang:"पंचांग", rashifal:"राशीभविष्य", profile:"प्रोफाइल", more:"अधिक", kundli:"कुंडली", more_short:"आणखी▾" },
    },
  },
  te: {
    translation: {
      panchang: { title:"నేటి పంచాంగం", detail:"వివరాలు →", sunrise:"సూర్యోదయం", sunset:"సూర్యాస్తమయం", nakshatra:"నక్షత్రం", yoga:"యోగం", karan:"కరణం", shubh:"శుభముహూర్తం", rahukaal:"రాహుకాలం", avoid:"ఈ సమయం మానండి", active:"⚠ ఇప్పుడు ఉంది", share:"WhatsApp లో షేర్ చేయి", today:"నేడు" },
      hero: { headline:"కుండలి · రాశిఫలం · పూజ", headline_gold:"— AI తో, ఉచితంగా, తెలుగులో", subline:"రాశిఫలం · కుండలి · పూజ · పరిహారాలు", cta:"🤖 AI పండిత్ జీతో మాట్లాడు — ఉచితం", kundli:"🔯 Free కుండలి", puja:"🪔 నేటి పూజ", panchang:"📅 పంచాంగం", consult:"సంప్రదింపులు — ఇప్పుడు చేరండి 🔴 Live", ask:"AI పండిత్ జీని అడగండి — ఉచితంగా — ఇప్పుడే", live:"AI పండిత్ జీ Live లో ఉన్నారు — ఇప్పుడు అడగండి 🤖", users:"{{count}} మంది ఇప్పుడు మాట్లాడుతున్నారు", bullet1:"5 నిమిషాల్లో Vedic జన్మ కుండలి", bullet2:"12 రాశుల నేటి భవిష్యత్తు", bullet3:"AI పండిత్ జీని నేరుగా అడగండి — Free", free_kundli:"ఉచిత కుండలి పొందండి", talk_ai:"AI తో మాట్లాడండి", download:"యాప్ డౌన్లోడ్" },
      stats: { users:"కుటుంబాలు", rating:"రేటింగ్", available:"అందుబాటు", free:"మొదటి మాట" },
      services: { title:"మా సేవలు", show_all:"అన్నీ చూడు →", show_less:"తక్కువ చూపు ↑" },
      ai: { available:"ఇప్పుడు మీతో మాట్లాడగలరు 🙏", text:"🤖 టెక్స్ట్ చాట్", voice:"🎙️ వాయిస్ చాట్", desc:"పూజ, మంత్రాలు, పరిహారాలు — అన్నీ తెలుగులో" },
      nav: { home:"హోమ్", panchang:"పంచాంగం", rashifal:"రాశిఫలం", profile:"ప్రొఫైల్", more:"మరిన్ని", kundli:"కుండలి", more_short:"మరిన్ని▾" },
    },
  },
  ta: {
    translation: {
      panchang: { title:"இன்றைய பஞ்சாங்கம்", detail:"விவரங்கள் →", sunrise:"சூரிய உதயம்", sunset:"சூரிய அஸ்தமனம்", nakshatra:"நட்சத்திரம்", yoga:"யோகம்", karan:"கரணம்", shubh:"சுப முகூர்த்தம்", rahukaal:"ராகு காலம்", avoid:"இந்த நேரம் தவிர்க்கவும்", active:"⚠ இப்போது நடக்கிறது", share:"WhatsApp இல் பகிர்", today:"இன்று" },
      hero: { headline:"ஜாதகம் · ராசிபலன் · பூஜை", headline_gold:"— AI உடன், இலவசமாக, தமிழில்", subline:"ராசிபலன் · ஜாதகம் · பூஜை · தீர்வுகள்", cta:"🤖 AI பண்டித் ஜியிடம் பேசுங்கள் — இலவசம்", kundli:"🔯 Free ஜாதகம்", puja:"🪔 இன்றைய பூஜை", panchang:"📅 பஞ்சாங்கம்", consult:"ஆலோசனைகள் — இப்போது இணை 🔴 Live", ask:"AI பண்டித் ஜியிடம் கேளுங்கள் — இலவசம் — இப்போதே", live:"AI பண்டித் ஜி Live-ல் உள்ளார் — இப்போதே கேளுங்கள் 🤖", users:"{{count}} பேர் இப்போது பேசுகிறார்கள்", bullet1:"5 நிமிடத்தில் Vedic ஜாதகம்", bullet2:"12 ராசிகளின் இன்றைய பலன்", bullet3:"AI பண்டித் ஜியிடம் நேரடியாக கேளுங்கள் — Free", free_kundli:"இலவச ஜாதகம் பெறுங்கள்", talk_ai:"AI உடன் பேசுங்கள்", download:"ஆப் பதிவிறக்கம்" },
      stats: { users:"குடும்பங்கள்", rating:"மதிப்பீடு", available:"கிடைக்கிறது", free:"முதல் உரை" },
      services: { title:"எங்கள் சேவைகள்", show_all:"அனைத்தும் காண →", show_less:"குறைவாக காட்டு ↑" },
      ai: { available:"இப்போது உங்களிடம் பேசலாம் 🙏", text:"🤖 உரை அரட்டை", voice:"🎙️ குரல் அரட்டை", desc:"பூஜை, மந்திரங்கள் — அனைத்தும் தமிழில்" },
      nav: { home:"முகப்பு", panchang:"பஞ்சாங்கம்", rashifal:"ராசிபலன்", profile:"சுயவிவரம்", more:"மேலும்", kundli:"ஜாதகம்", more_short:"மேலும்▾" },
    },
  },
  ml: {
    translation: {
      panchang: { title:"ഇന്നത്തെ പഞ്ചാംഗം", detail:"വിശദാംശങ്ങൾ →", sunrise:"സൂര്യോദയം", sunset:"സൂര്യാസ്തമനം", nakshatra:"നക്ഷത്രം", yoga:"യോഗം", karan:"കരണം", shubh:"ശുഭ മുഹൂർത്തം", rahukaal:"രാഹുകാലം", avoid:"ഈ സമയം ഒഴിവാക്കുക", active:"⚠ ഇപ്പോൾ ഉണ്ട്", share:"WhatsApp ൽ ഷെയർ ചെയ്യൂ", today:"ഇന്ന്" },
      hero: { headline:"കുണ്ഡലി · രാശിഫലം · പൂജ", headline_gold:"— AI ഉപയോഗിച്ച്, സൗജന്യം, മലയാളത്തിൽ", subline:"രാശിഫലം · കുണ്ഡലി · പൂജ · പരിഹാരങ്ങൾ", cta:"🤖 AI പണ്ഡിത് ജിയോട് സംസാരിക്കൂ — സൗജന്യം", kundli:"🔯 Free കുണ്ഡലി", puja:"🪔 ഇന്നത്തെ പൂജ", panchang:"📅 പഞ്ചാംഗം", consult:"കൂടിയാലോചനകൾ — ഇപ്പോൾ ചേരൂ 🔴 Live", ask:"AI പണ്ഡിത് ജിയോട് ചോദിക്കൂ — സൗജന്യം — ഇപ്പോൾ", live:"AI പണ്ഡിത് ജി Live-ൽ ഉണ്ട് — ഇപ്പോൾ ചോദിക്കൂ 🤖", users:"{{count}} പേർ ഇപ്പോൾ സംസാരിക്കുന്നു", bullet1:"5 മിനിറ്റിൽ Vedic ജന്മ കുണ്ഡലി", bullet2:"12 രാശികളുടെ ഇന്നത്തെ ഫലം", bullet3:"AI പണ്ഡിത് ജിയോട് നേരിട്ട് ചോദിക്കൂ — Free", free_kundli:"സൗജന്യ കുണ്ഡലി നേടൂ", talk_ai:"AI-യോട് സംസാരിക്കൂ", download:"ആപ്പ് ഡൗൺലോഡ്" },
      stats: { users:"കുടുംബങ്ങൾ", rating:"റേറ്റിംഗ്", available:"ലഭ്യം", free:"ആദ്യ സംഭാഷണം" },
      services: { title:"ഞങ്ങളുടെ സേവനങ്ങൾ", show_all:"എല്ലാം കാണൂ →", show_less:"കുറവ് കാണൂ ↑" },
      ai: { available:"ഇപ്പോൾ നിങ്ങളോട് സംസാരിക്കാം 🙏", text:"🤖 ടെക്സ്റ്റ് ചാറ്റ്", voice:"🎙️ വോയ്സ് ചാറ്റ്", desc:"പൂജ, മന്ത്രങ്ങൾ — എല്ലാം മലയാളത്തിൽ" },
      nav: { home:"ഹോം", panchang:"പഞ്ചാംഗം", rashifal:"രാശിഫലം", profile:"പ്രൊഫൈൽ", more:"കൂടുതൽ", kundli:"കുണ്ഡലി", more_short:"കൂടുതൽ▾" },
    },
  },
};

i18next.use(initReactI18next).init({
  resources,
  lng: (typeof localStorage !== "undefined" && localStorage.getItem("sk_lang")) || "hi",
  fallbackLng: "hi",
  interpolation: { escapeValue: false },
});

export default i18next;
