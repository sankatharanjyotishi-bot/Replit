import { useEffect } from "react";
import Horoscope from "./Horoscope";

export default function FreeKundli() {
  useEffect(() => {
    const title = "Free Kundli Online | मुफ्त जन्म कुंडली ऑनलाइन — संकटहरण";
    const desc  = "भारत में सबसे सटीक मुफ्त कुंडली ऑनलाइन बनाएं — जन्म तिथि, समय और स्थान डालें। Vedic birth chart, ग्रह स्थिति, दशा, नवांश और AI विश्लेषण बिल्कुल मुफ्त।";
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
