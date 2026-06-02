import { useEffect } from "react";
import GemstoneRecommender from "./GemstoneRecommender";
import { useSchema } from "@/hooks/useSchema";

export default function GemstoneGuide() {
  useSchema([
    {
      "@context": "https://schema.org",
      "@type": "WebPage",
      "url": "https://www.sankatharan.in/gemstone-guide",
      "name": "रत्न गाइड | Gemstone Guide — राशि अनुसार रत्न — संकटहरण",
      "description": "राशि के अनुसार रत्न कौन-सा पहनें? नवरत्न, मूंगा, माणिक, पुखराज, हीरा, नीलम — ज्योतिषीय रत्न गाइड हिंदी में।",
      "inLanguage": "hi"
    },
    {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      "mainEntity": [
        { "@type": "Question", "name": "मेष राशि को कौन-सा रत्न पहनना चाहिए?", "acceptedAnswer": { "@type": "Answer", "text": "मेष राशि के जातकों को मूंगा (Red Coral) पहनना शुभ होता है — यह मंगल ग्रह का रत्न है।" } },
        { "@type": "Question", "name": "कौन-सा रत्न सबसे शक्तिशाली है?", "acceptedAnswer": { "@type": "Answer", "text": "माणिक (Ruby), पुखराज (Yellow Sapphire) और मोती (Pearl) सबसे शुभ और प्रभावशाली रत्न माने जाते हैं।" } },
        { "@type": "Question", "name": "रत्न पहनने से पहले क्या करें?", "acceptedAnswer": { "@type": "Answer", "text": "किसी अनुभवी ज्योतिषी से परामर्श के बाद ही रत्न पहनें। बिना ज्योतिषीय सलाह के रत्न नुकसानदेह हो सकता है।" } }
      ]
    }
  ]);

  useEffect(() => {
    const title = "रत्न गाइड | Gemstone Guide — राशि अनुसार रत्न — संकटहरण";
    const desc  = "आपकी राशि के अनुसार कौन-सा रत्न पहनें? नवरत्न गाइड — माणिक, मोती, मूंगा, पन्ना, पुखराज, हीरा, नीलम, गोमेद, लहसुनिया — संकटहरण पर मुफ्त रत्न परामर्श।";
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
    if (existing) existing.setAttribute("href", "https://www.sankatharan.in/gemstone-guide");
    else {
      const c = document.createElement("link");
      c.rel = "canonical"; c.href = "https://www.sankatharan.in/gemstone-guide";
      document.head.appendChild(c);
    }
  }, []);

  return <GemstoneRecommender />;
}
