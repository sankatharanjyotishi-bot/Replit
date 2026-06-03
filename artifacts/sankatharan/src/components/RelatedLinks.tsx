import { useLocation } from "wouter";
import { ChevronRight } from "lucide-react";

interface RelatedLink {
  href: string;
  emoji: string;
  label: string;
}

const ALL_LINKS: RelatedLink[] = [
  { href: "/free-kundli",            emoji: "♈", label: "जन्म कुंडली बनाएं"         },
  { href: "/rashifal",               emoji: "🌟", label: "आज का राशिफल"             },
  { href: "/panchang",               emoji: "📅", label: "पंचांग & राहुकाल"          },
  { href: "/aaj-ka-rashifal",        emoji: "☀️", label: "आज का राशिफल (विस्तृत)"   },
  { href: "/rashifal-2026",          emoji: "🔮", label: "2026 राशिफल"               },
  { href: "/kundali-milaan",         emoji: "💑", label: "कुंडली मिलान"              },
  { href: "/mangal-dosha",           emoji: "🔴", label: "मंगल दोष जाँच"             },
  { href: "/sade-sati-2026",         emoji: "🪐", label: "साढ़ेसाती कैलकुलेटर"        },
  { href: "/marriage-muhurat-2026",  emoji: "💍", label: "विवाह मुहूर्त 2026"         },
  { href: "/baby-names",             emoji: "👶", label: "नक्षत्र अनुसार नाम"         },
  { href: "/career-astrology",       emoji: "💼", label: "करियर ज्योतिष"             },
  { href: "/student-success",        emoji: "📚", label: "विद्यार्थी ज्योतिष"         },
  { href: "/grah-dasha-calculator",  emoji: "⏳", label: "ग्रह दशा कैलकुलेटर"        },
  { href: "/gemstone-guide",         emoji: "💎", label: "रत्न गाइड"                  },
  { href: "/festival-calendar",      emoji: "🪔", label: "त्योहार कैलेंडर 2026"       },
  { href: "/upay",                   emoji: "🧿", label: "ज्योतिष उपाय"               },
  { href: "/gyan",                   emoji: "📖", label: "ज्ञान केंद्र"                },
  { href: "/numerology",             emoji: "🔢", label: "अंकज्योतिष"                 },
  { href: "/love-calculator",        emoji: "❤️", label: "प्रेम कैलकुलेटर"           },
  { href: "/matching",               emoji: "🤝", label: "गुण मिलान"                  },
];

interface Props {
  exclude?: string[];
  limit?: number;
  heading?: string;
}

export default function RelatedLinks({ exclude = [], limit = 6, heading = "यह भी देखें" }: Props) {
  const [, navigate] = useLocation();

  const links = ALL_LINKS
    .filter(l => !exclude.includes(l.href))
    .slice(0, limit);

  return (
    <div style={{ margin: "24px 0 8px", padding: "0 16px" }}>
      <h2 className="hindi-body" style={{
        fontSize: 13, fontWeight: 700, color: "#7f1d1d",
        marginBottom: 10, letterSpacing: "0.02em",
        textTransform: "uppercase", opacity: 0.75,
      }}>
        {heading}
      </h2>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
        {links.map(link => (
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
