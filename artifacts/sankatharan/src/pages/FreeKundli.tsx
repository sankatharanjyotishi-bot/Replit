import { useEffect } from "react";
import Horoscope from "./Horoscope";
import { useSchema } from "@/hooks/useSchema";

export default function FreeKundli() {
  useSchema([
    {
      "@context": "https://schema.org",
      "@type": "WebPage",
      "url": "https://www.sankatharan.in/free-kundli",
      "name": "Free Kundli Online | मुफ्त जन्म कुंडली ऑनलाइन — संकटहरण",
      "description": "भारत की सबसे सटीक मुफ्त ऑनलाइन कुंडली — Vedic birth chart, 9 ग्रह, 12 भाव, दशा-अंतरदशा, नवांश और AI विश्लेषण।",
      "inLanguage": "hi",
      "breadcrumb": {
        "@type": "BreadcrumbList",
        "itemListElement": [
          { "@type": "ListItem", "position": 1, "name": "संकटहरण", "item": "https://www.sankatharan.in/" },
          { "@type": "ListItem", "position": 2, "name": "Free Kundli", "item": "https://www.sankatharan.in/free-kundli" }
        ]
      }
    },
    {
      "@context": "https://schema.org",
      "@type": "Service",
      "name": "मुफ्त जन्म कुंडली (Vedic Birth Chart)",
      "description": "AI-powered Vedic जन्म कुंडली — 9 ग्रह, 12 भाव, दशा, नवांश, मंगल दोष विश्लेषण। पहली कुंडली बिल्कुल मुफ्त।",
      "provider": { "@type": "Organization", "name": "Sankatharan", "url": "https://www.sankatharan.in" },
      "areaServed": "IN",
      "offers": { "@type": "Offer", "price": "0", "priceCurrency": "INR" }
    }
  ]);
  useEffect(() => {
    const title = "Free Kundli Online — Kundli in Hindi Free | Lagna Calculator | Sankatharan";
    const desc  = "Free Kundli online (Kundli in Hindi) बनाएं — lagna kundli calculator, vimshottari dasha calculator, 9 ग्रह और AI विश्लेषण। 15,000+ कुंडलियां — बिल्कुल मुफ्त।";
    document.title = title;
    const setMeta = (sel: string, val: string, attr = "content") => {
      const el = document.querySelector<HTMLMetaElement>(sel);
      if (el) el.setAttribute(attr, val);
    };
    setMeta('meta[name="description"]', desc);
    setMeta('meta[property="og:title"]', title);
    setMeta('meta[property="og:description"]', desc);
    setMeta('meta[name="twitter:title"]', title);
    setMeta('meta[name="twitter:description"]', desc);

    const canonical = document.createElement("link");
    canonical.rel  = "canonical";
    canonical.href = "https://www.sankatharan.in/free-kundli";
    document.head.appendChild(canonical);

    const ld = document.createElement("script");
    ld.type = "application/ld+json";
    ld.text = JSON.stringify({
      "@context": "https://schema.org",
      "@type": "SoftwareApplication",
      "name": "Free Kundli Online — संकटहरण",
      "operatingSystem": "Web",
      "applicationCategory": "LifestyleApplication",
      "offers": { "@type": "Offer", "price": "0", "priceCurrency": "INR" },
      "description": "Vedic birth chart calculator — free kundli online in Hindi with planetary positions, dasha, navamsa, and transit analysis.",
      "url": "https://www.sankatharan.in/free-kundli",
      "inLanguage": "hi-IN"
    });
    document.head.appendChild(ld);

    return () => {
      document.title = "संकटहरण — AI पंडित जी से अभी बात करें — हिंदी में, मुफ्त, 24/7";
      canonical.remove();
      ld.remove();
    };
  }, []);

  return <Horoscope />;
}
