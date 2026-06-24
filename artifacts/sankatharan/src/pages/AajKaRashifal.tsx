import { useLang } from "@/hooks/useLang";
import { useEffect } from "react";
import Rashifal from "./Rashifal";
import { useSchema } from "@/hooks/useSchema";

export default function AajKaRashifal() {
  useSchema([
    {
      "@context": "https://schema.org",
      "@type": "WebPage",
      "url": "https://www.sankatharan.in/aaj-ka-rashifal",
      "name": "आज का राशिफल 2026 | Aaj Ka Rashifal Today — मेष से मीन — संकटहरण",
      "description": "आज का राशिफल हिंदी में — 12 राशियों का दैनिक राशिफल 2026। मेष, वृषभ, मिथुन, कर्क, सिंह, कन्या, तुला, वृश्चिक, धनु, मकर, कुम्भ, मीन।",
      "inLanguage": "hi",
      "breadcrumb": {
        "@type": "BreadcrumbList",
        "itemListElement": [
          { "@type": "ListItem", "position": 1, "name": "संकटहरण", "item": "https://www.sankatharan.in/" },
          { "@type": "ListItem", "position": 2, "name": "आज का राशिफल", "item": "https://www.sankatharan.in/aaj-ka-rashifal" }
        ]
      }
    },
    {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      "mainEntity": [
        { "@type": "Question", "name": "आज मेष राशि का राशिफल क्या है?", "acceptedAnswer": { "@type": "Answer", "text": "आज मेष राशि के जातकों के लिए करियर में नए अवसर आ सकते हैं। AI आचार्य से व्यक्तिगत राशिफल जानें।" } },
        { "@type": "Question", "name": "आज का सबसे शुभ समय कौन-सा है?", "acceptedAnswer": { "@type": "Answer", "text": "अभिजित मुहूर्त (दोपहर 12 बजे के आसपास) प्रत्येक दिन का सर्वश्रेष्ठ समय होता है। पंचांग में आज का शुभ मुहूर्त देखें।" } },
        { "@type": "Question", "name": "राशिफल कितना सटीक होता है?", "acceptedAnswer": { "@type": "Answer", "text": "AI-powered व्यक्तिगत राशिफल जन्म कुंडली के आधार पर सबसे सटीक होता है। संकटहरण पर अपनी कुंडली बनाएं।" } }
      ]
    }
  ]);

  useEffect(() => {
    const title = "आज का राशिफल | Today Rashifal in Hindi 2026 — Sankatharan";
    const desc  = "आज का राशिफल हिंदी में — today rashifal for all 12 zodiac signs। मेष से मीन — प्रेम, करियर, स्वास्थ्य और धन का पूर्ण दैनिक विश्लेषण। Free, 24/7।";
    document.title = title;
    const setMeta = (sel: string, val: string) => {
      const el = document.querySelector<HTMLMetaElement>(sel);
      if (el) el.setAttribute("content", val);
    };
    setMeta('meta[name="description"]', desc);
    setMeta('meta[property="og:title"]', title);
    setMeta('meta[property="og:description"]', desc);
    setMeta('meta[name="twitter:title"]', title);
    setMeta('meta[name="twitter:description"]', desc);
    const existing = document.querySelector('link[rel="canonical"]');
    if (existing) existing.setAttribute("href", "https://www.sankatharan.in/aaj-ka-rashifal");
    else {
      const c = document.createElement("link");
      c.rel = "canonical"; c.href = "https://www.sankatharan.in/aaj-ka-rashifal";
      document.head.appendChild(c);
    }
  }, []);

  return <Rashifal />;
}
