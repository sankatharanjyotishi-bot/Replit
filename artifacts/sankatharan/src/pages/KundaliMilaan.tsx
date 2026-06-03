import { useEffect } from "react";
import Matching from "./Matching";
import { useSchema } from "@/hooks/useSchema";

export default function KundaliMilaan() {
  useSchema([
    {
      "@context": "https://schema.org",
      "@type": "WebPage",
      "url": "https://www.sankatharan.in/kundali-milaan",
      "name": "कुंडली मिलान | Kundali Matching Free — 36 गुण मिलान — संकटहरण",
      "description": "मुफ्त कुंडली मिलान — अष्टकूट पद्धति से 36 गुण मिलान, मंगल दोष, नाड़ी दोष और विवाह अनुकूलता का पूर्ण विश्लेषण।",
      "inLanguage": "hi",
      "breadcrumb": {
        "@type": "BreadcrumbList",
        "itemListElement": [
          { "@type": "ListItem", "position": 1, "name": "संकटहरण", "item": "https://www.sankatharan.in/" },
          { "@type": "ListItem", "position": 2, "name": "कुंडली मिलान", "item": "https://www.sankatharan.in/kundali-milaan" }
        ]
      }
    },
    {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      "mainEntity": [
        { "@type": "Question", "name": "कुंडली मिलान में कितने गुण होने चाहिए?", "acceptedAnswer": { "@type": "Answer", "text": "18 से अधिक गुण विवाह योग्य, 24+ उत्तम और 36 में से 36 गुण आदर्श माना जाता है।" } },
        { "@type": "Question", "name": "कुंडली मिलान मुफ्त में कैसे करें?", "acceptedAnswer": { "@type": "Answer", "text": "संकटहरण पर राशि चुनकर तुरंत मुफ्त कुंडली मिलान करें — अष्टकूट विश्लेषण के साथ।" } },
        { "@type": "Question", "name": "क्या बिना पंडित के कुंडली मिलान हो सकती है?", "acceptedAnswer": { "@type": "Answer", "text": "हाँ, AI आचार्य से ऑनलाइन कुंडली मिलान हो सकती है। विस्तृत परामर्श के लिए हमारे विशेषज्ञ उपलब्ध हैं।" } }
      ]
    }
  ]);

  useEffect(() => {
    const title = "Kundli Milan — Free Kundali Matching | 36 गुण मिलान | Sankatharan";
    const desc  = "Kundli Milan मुफ्त — Free Kundali Matching for marriage। अष्टकूट 36 गुण मिलान, मंगल दोष, नाड़ी दोष और विवाह अनुकूलता का सम्पूर्ण विश्लेषण।";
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
    if (existing) existing.setAttribute("href", "https://www.sankatharan.in/kundali-milaan");
    else {
      const c = document.createElement("link");
      c.rel = "canonical"; c.href = "https://www.sankatharan.in/kundali-milaan";
      document.head.appendChild(c);
    }
  }, []);

  return <Matching />;
}
