import { useLocation } from "wouter";
import { ChevronRight } from "lucide-react";

export type LinkCategory =
  | "kundli" | "rashifal" | "puja" | "vrat" | "dosha" | "gyan" | "all";

interface RelatedLink {
  href: string;
  emoji: string;
  label: string;
  cats: LinkCategory[];
}

const ALL_LINKS: RelatedLink[] = [
  { href: "/free-kundli",              emoji: "♈",  label: "जन्म कुंडली बनाएं",      cats: ["kundli"] },
  { href: "/matching",                 emoji: "💑",  label: "गुण मिलान",              cats: ["kundli", "dosha"] },
  { href: "/kundali-milaan",           emoji: "💍",  label: "कुंडली मिलान",            cats: ["kundli", "dosha"] },
  { href: "/grah-dasha-calculator",    emoji: "⏳",  label: "ग्रह दशा कैलकुलेटर",     cats: ["kundli"] },
  { href: "/numerology",               emoji: "🔢",  label: "अंकज्योतिष",              cats: ["kundli"] },
  { href: "/love-calculator",          emoji: "❤️", label: "प्रेम कैलकुलेटर",        cats: ["kundli", "rashifal"] },
  { href: "/gemstone-guide",           emoji: "💎",  label: "रत्न गाइड",              cats: ["kundli", "dosha"] },
  { href: "/mangal-dosha",             emoji: "🔴",  label: "मंगल दोष जाँच",          cats: ["dosha", "kundli"] },
  { href: "/sade-sati-2026",           emoji: "🪐",  label: "साढ़ेसाती कैलकुलेटर",     cats: ["dosha", "kundli"] },
  { href: "/kaal-sarp-dosh",           emoji: "🐍",  label: "काल सर्प दोष",           cats: ["dosha", "kundli"] },
  { href: "/pitra-dosha",              emoji: "🕊️", label: "पितृ दोष उपाय",          cats: ["dosha", "kundli"] },
  { href: "/upay",                     emoji: "🧿",  label: "ज्योतिष उपाय",            cats: ["dosha"] },
  { href: "/rashifal",                 emoji: "🌟",  label: "आज का राशिफल",           cats: ["rashifal"] },
  { href: "/aaj-ka-rashifal",          emoji: "☀️", label: "राशिफल (विस्तृत)",       cats: ["rashifal"] },
  { href: "/rashifal-2026",            emoji: "🔮",  label: "2026 राशिफल",             cats: ["rashifal"] },
  { href: "/mesh-rashi-today",         emoji: "🐏",  label: "मेष राशि आज",            cats: ["rashifal"] },
  { href: "/vrishabh-rashi-today",     emoji: "🐂",  label: "वृषभ राशि आज",          cats: ["rashifal"] },
  { href: "/mesh-rashi-2026",          emoji: "♈",  label: "मेष राशि 2026",           cats: ["rashifal"] },
  { href: "/panchang",                 emoji: "📅",  label: "पंचांग & राहुकाल",        cats: ["vrat", "rashifal"] },
  { href: "/ganesh-puja-vidhi",        emoji: "🐘",  label: "गणेश पूजा विधि",        cats: ["puja", "vrat"] },
  { href: "/shiv-puja-vidhi",          emoji: "🔱",  label: "शिव पूजा विधि",         cats: ["puja", "vrat"] },
  { href: "/lakshmi-puja-vidhi",       emoji: "🪔",  label: "लक्ष्मी पूजा विधि",     cats: ["puja"] },
  { href: "/ai-acharya-voice",         emoji: "🤖",  label: "AI आचार्य पूजा गाइड",   cats: ["puja"] },
  { href: "/navagraha-mantra",         emoji: "🪐",  label: "नवग्रह मंत्र",           cats: ["puja", "dosha"] },
  { href: "/ekadashi-2026",            emoji: "🙏",  label: "एकादशी 2026",            cats: ["vrat", "puja"] },
  { href: "/sankashti-chaturthi-2026", emoji: "🐘",  label: "संकष्टी चतुर्थी 2026",  cats: ["vrat", "puja"] },
  { href: "/pradosh-vrat-2026",        emoji: "🔱",  label: "प्रदोष व्रत 2026",       cats: ["vrat", "puja"] },
  { href: "/marriage-muhurat-2026",    emoji: "💍",  label: "विवाह मुहूर्त 2026",     cats: ["vrat", "kundli"] },
  { href: "/festival-calendar",        emoji: "🎊",  label: "त्योहार कैलेंडर",        cats: ["vrat"] },
  { href: "/gyan",                     emoji: "📖",  label: "ज्ञान केंद्र",             cats: ["gyan"] },
  { href: "/career-astrology",         emoji: "💼",  label: "करियर ज्योतिष",          cats: ["gyan", "kundli"] },
  { href: "/student-success",          emoji: "📚",  label: "विद्यार्थी ज्योतिष",      cats: ["gyan", "kundli"] },
  { href: "/baby-names",               emoji: "👶",  label: "नक्षत्र अनुसार नाम",      cats: ["gyan", "kundli"] },
];

interface Props {
  exclude?:  string[];
  limit?:    number;
  heading?:  string;
  category?: LinkCategory;
}

export default function RelatedLinks({
  exclude  = [],
  limit    = 8,
  heading  = "यह भी देखें",
  category = "all",
}: Props) {
  const [, navigate] = useLocation();

  const available = ALL_LINKS.filter(l => !exclude.includes(l.href));

  const links =
    category === "all"
      ? available
      : [
          ...available.filter(l => l.cats.includes(category)),
          ...available.filter(l => !l.cats.includes(category)),
        ];

  const visible = links.slice(0, limit);

  return (
    <div style={{ margin: "24px 0 8px", padding: "0 16px" }}>
      <h2
        className="hindi-body"
        style={{
          fontSize: 13, fontWeight: 700, color: "#7f1d1d",
          marginBottom: 10, letterSpacing: "0.02em",
          textTransform: "uppercase", opacity: 0.75,
        }}
      >
        {heading}
      </h2>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
        {visible.map(link => (
          <button
            key={link.href}
            onClick={() => navigate(link.href as never)}
            style={{
              display: "flex", alignItems: "center", gap: 5,
              background: "#fff8f0", border: "1px solid #fde8d0",
              borderRadius: 20, padding: "6px 12px", cursor: "pointer",
              fontSize: 12, color: "#7f1d1d", fontWeight: 600,
              fontFamily: "inherit",
            }}
          >
            <span>{link.emoji}</span>
            <span className="hindi-body">{link.label}</span>
            <ChevronRight className="w-3 h-3" style={{ opacity: 0.5 }} />
          </button>
        ))}
      </div>
    </div>
  );
}
