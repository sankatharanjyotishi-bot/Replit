import { useLocation } from "wouter";
import { ArrowLeft, Home, Star, Moon, User } from "lucide-react";

export default function About() {
  const [, navigate] = useLocation();

  const navItems = [
    { id: "home",     label: "होम",      Icon: Home,  path: "/" },
    { id: "kundli",   label: "कुंडली",   Icon: Star,  path: "/horoscope" },
    { id: "about",    label: "परिचय",    Icon: null,  path: "/about" },
    { id: "rashifal", label: "राशिफल",  Icon: Moon,  path: "/rashifal" },
    { id: "profile",  label: "प्रोफाइल", Icon: User,  path: "/profile" },
  ];

  const testimonials = [
    {
      name: "राहुल शर्मा", city: "दिल्ली",
      avatar: "👨", bg: "linear-gradient(135deg,#fef3c7,#fde68a)",
      text: "\"AI आचार्य से बात करके लगा जैसे सच में किसी पंडित जी से मिल रहा हूँ। हिंदी में इतना सटीक जवाब मिला!\"",
    },
    {
      name: "प्रिया वर्मा", city: "लखनऊ",
      avatar: "👩", bg: "linear-gradient(135deg,#fce7f3,#fbcfe8)",
      text: "\"कुंडली बिल्कुल सटीक बनी। AI का विवरण पढ़कर दंग रह गई। पैसे नहीं लगे और जानकारी एकदम सही।\"",
    },
    {
      name: "सुरेश पाटिल", city: "पुणे",
      avatar: "👨", bg: "linear-gradient(135deg,#dcfce7,#bbf7d0)",
      text: "\"दूसरे apps डर दिखाते हैं। यहाँ कोई डर नहीं — सिर्फ सकारात्मक मार्गदर्शन। रोज़ पंचांग देखता हूँ।\"",
    },
  ];

  const methods = [
    {
      n: 1, title: "वैदिक ज्योतिष",
      desc: "लाहिरी अयनांश, परशर होरा शास्त्र और नित्यकर्म-पूजाप्रकाश ग्रंथ पर आधारित",
    },
    {
      n: 2, title: "Swiss Ephemeris",
      desc: "ग्रहों की सटीक स्थिति के लिए विश्व-मान्य Swiss Ephemeris algorithm का उपयोग",
    },
    {
      n: 3, title: "Claude AI",
      desc: "Anthropic का सर्वश्रेष्ठ AI मॉडल जो हिंदी में सटीक और शिक्षाप्रद उत्तर देता है",
    },
    {
      n: 4, title: "Expert समीक्षा",
      desc: "AI उत्तरों की नियमित समीक्षा अनुभवी ज्योतिषाचार्यों द्वारा की जाती है",
    },
  ];

  const differences = [
    {
      icon: "🤖",
      title: "AI आचार्य — पहले हम",
      desc: "कोई अन्य प्लेटफॉर्म हिंदी में conversational AI नहीं देता",
      bg: "#f0fdf4", border: "#86efac", titleColor: "#15803d", descColor: "#16a34a",
    },
    {
      icon: "📚",
      title: "शास्त्रीय आधार",
      desc: "नित्यकर्म-पूजाप्रकाश और परशर होरा शास्त्र पर आधारित",
      bg: "#fff7ed", border: "rgba(185,28,28,0.12)", titleColor: "#7f1d1d", descColor: "#6b7280",
    },
    {
      icon: "🆓",
      title: "निःशुल्क पहले",
      desc: "पहली chat, कुंडली, राशिफल, पंचांग — सब Free",
      bg: "#eff6ff", border: "#93c5fd", titleColor: "#1e40af", descColor: "#2563eb",
    },
    {
      icon: "🛡️",
      title: "भय-मुक्त मार्गदर्शन",
      desc: "हम डर नहीं दिखाते — शिक्षाप्रद और सकारात्मक दृष्टिकोण",
      bg: "#fdf4ff", border: "#d8b4fe", titleColor: "#7e22ce", descColor: "#9333ea",
    },
  ];

  const sectionHeader = (title: string) => (
    <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 14 }}>
      <div style={{ width: 4, height: 22, background: "linear-gradient(#7f1d1d,#ea580c)", borderRadius: 2 }} />
      <h2 className="hindi-title" style={{ color: "#7f1d1d", fontSize: 15, fontWeight: 700 }}>{title}</h2>
    </div>
  );

  const card = { background: "#fff", borderRadius: 20, padding: 20, border: "1px solid rgba(185,28,28,0.08)", boxShadow: "0 2px 16px rgba(180,60,0,0.08)", marginBottom: 14 } as const;

  return (
    <div style={{ background: "#fff7ed", minHeight: "100vh", paddingBottom: 80 }}>
      <div style={{ maxWidth: 500, margin: "0 auto" }}>

        {/* Header */}
        <header style={{ position: "sticky", top: 0, zIndex: 50, background: "#fff", borderBottom: "1px solid rgba(185,28,28,0.1)", boxShadow: "0 2px 8px rgba(180,60,0,0.06)" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12, padding: "12px 16px" }}>
            <button onClick={() => navigate("/")} style={{ background: "none", border: "none", cursor: "pointer", color: "#7f1d1d", fontSize: 18, lineHeight: 1, padding: 4 }}>
              <ArrowLeft size={20} />
            </button>
            <div>
              <div className="hindi-title" style={{ color: "#7f1d1d", fontWeight: 700, fontSize: 15 }}>हमारे बारे में</div>
              <div style={{ fontSize: 9, color: "#ea580c", textTransform: "uppercase", letterSpacing: "0.05em" }}>About Sankatharan</div>
            </div>
          </div>
        </header>

        <div style={{ padding: 16 }}>

          {/* Hero */}
          <div style={{ background: "linear-gradient(135deg,#7f1d1d,#b91c1c,#ea580c)", borderRadius: 24, padding: 24, marginBottom: 16, textAlign: "center", position: "relative", overflow: "hidden" }}>
            <div style={{ position: "absolute", right: 16, top: 16, fontSize: 60, opacity: 0.1, fontFamily: "'Noto Serif Devanagari',serif", lineHeight: 1 }}>ॐ</div>
            <div style={{ fontSize: 52, marginBottom: 12 }}>🙏</div>
            <h1 className="hindi-title" style={{ color: "#fff", fontSize: 22, fontWeight: 900, marginBottom: 8 }}>संकटहरण</h1>
            <p className="hindi-body" style={{ color: "rgba(255,255,255,0.85)", fontSize: 13, lineHeight: 1.7 }}>
              AI पंडित जी से अभी बात करें — हिंदी में, मुफ्त, 24/7<br />
              जहाँ प्राचीन वेदिक ज्ञान और<br />
              आधुनिक कृत्रिम बुद्धिमत्ता का संगम है
            </p>
            <div style={{ display: "flex", gap: 12, justifyContent: "center", marginTop: 16, flexWrap: "wrap" }}>
              <span className="hindi-body" style={{ background: "rgba(255,255,255,0.15)", borderRadius: 99, padding: "6px 16px", color: "#fff", fontSize: 11, fontWeight: 600 }}>
                📅 2024 में स्थापित
              </span>
              <span style={{ background: "rgba(255,255,255,0.15)", borderRadius: 99, padding: "6px 16px", color: "#fbbf24", fontSize: 11, fontWeight: 600 }}>
                🤖 AI Powered
              </span>
            </div>
          </div>

          {/* Stats */}
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 10, marginBottom: 16 }}>
            {[
              { value: "50K+", label: "उपयोगकर्ता" },
              { value: "1L+",  label: "AI चैट" },
              { value: "4.9★", label: "रेटिंग" },
            ].map(({ value, label }) => (
              <div key={label} style={{ background: "#fff7ed", borderRadius: 14, padding: 14, textAlign: "center", border: "1px solid rgba(185,28,28,0.1)" }}>
                <div style={{ fontSize: 20, fontWeight: 900, color: "#7f1d1d" }}>{value}</div>
                <div className="hindi-body" style={{ fontSize: 10, color: "#9ca3af" }}>{label}</div>
              </div>
            ))}
          </div>

          {/* Mission */}
          <div style={card}>
            {sectionHeader("हमारा उद्देश्य")}
            <p className="hindi-body" style={{ fontSize: 13, color: "#4b5563", lineHeight: 1.8 }}>
              भारत में ज्योतिष और आध्यात्मिक मार्गदर्शन को{" "}
              <strong>सुलभ, सटीक और सम्मानजनक</strong> बनाना।
              हम मानते हैं कि प्राचीन वैदिक ज्ञान हर व्यक्ति
              तक पहुँचना चाहिए — बिना किसी शुल्क के, बिना किसी
              भय के, बिना किसी धोखे के।
            </p>
            <div style={{ background: "#fff7ed", borderRadius: 12, padding: 14, marginTop: 12, border: "1px solid rgba(185,28,28,0.1)" }}>
              <div className="hindi-title" style={{ color: "#7f1d1d", fontSize: 13, fontWeight: 700, marginBottom: 6 }}>🎯 हमारी प्रतिज्ञा</div>
              <div className="hindi-body" style={{ fontSize: 12, color: "#4b5563", lineHeight: 1.8 }}>
                ✅ कोई डर नहीं दिखाएंगे<br />
                ✅ कोई झूठी भविष्यवाणी नहीं<br />
                ✅ पारदर्शी और शिक्षाप्रद<br />
                ✅ AI + Expert का संतुलन
              </div>
            </div>
          </div>

          {/* Methodology */}
          <div style={card}>
            {sectionHeader("हमारी पद्धति")}
            {methods.map(({ n, title, desc }, i) => (
              <div key={n} style={{ display: "flex", gap: 12, alignItems: "flex-start", padding: "12px 0", borderBottom: i < methods.length - 1 ? "1px solid rgba(185,28,28,0.07)" : "none" }}>
                <div style={{ width: 32, height: 32, borderRadius: "50%", background: "linear-gradient(135deg,#7f1d1d,#ea580c)", color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 13, fontWeight: 700, flexShrink: 0 }}>
                  {n}
                </div>
                <div>
                  <div className="hindi-title" style={{ fontSize: 13, fontWeight: 700, color: "#3b1a08" }}>{title}</div>
                  <div className="hindi-body" style={{ fontSize: 11, color: "#6b7280", marginTop: 3, lineHeight: 1.6 }}>{desc}</div>
                </div>
              </div>
            ))}
          </div>

          {/* Why Different */}
          <div style={card}>
            {sectionHeader("हम क्यों अलग हैं?")}
            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              {differences.map(({ icon, title, desc, bg, border, titleColor, descColor }) => (
                <div key={title} style={{ display: "flex", alignItems: "flex-start", gap: 10, background: bg, borderRadius: 12, padding: 12, border: `1px solid ${border}` }}>
                  <span style={{ fontSize: 20 }}>{icon}</span>
                  <div>
                    <div className="hindi-title" style={{ fontSize: 12, fontWeight: 700, color: titleColor }}>{title}</div>
                    <div className="hindi-body" style={{ fontSize: 11, color: descColor, marginTop: 2 }}>{desc}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Testimonials */}
          <div style={card}>
            {sectionHeader("उपयोगकर्ताओं की राय")}
            {testimonials.map(({ name, city, avatar, bg, text }) => (
              <div key={name} style={{ background: "#fff", borderRadius: 16, padding: 14, border: "1px solid rgba(185,28,28,0.08)", marginBottom: 10 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 6 }}>
                  <div style={{ width: 36, height: 36, borderRadius: "50%", background: bg, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 18 }}>
                    {avatar}
                  </div>
                  <div>
                    <div className="hindi-title" style={{ fontSize: 12, fontWeight: 700, color: "#3b1a08" }}>{name}</div>
                    <div style={{ fontSize: 10, color: "#9ca3af" }}>{city}</div>
                  </div>
                  <div style={{ marginLeft: "auto", color: "#f59e0b", fontSize: 13 }}>★★★★★</div>
                </div>
                <p className="hindi-body" style={{ fontSize: 12, color: "#4b5563", lineHeight: 1.7 }}>{text}</p>
              </div>
            ))}
          </div>

          {/* Contact */}
          <div style={{ ...card, textAlign: "center" }}>
            <div style={{ fontSize: 32, marginBottom: 10 }}>📞</div>
            <h3 className="hindi-title" style={{ color: "#7f1d1d", fontSize: 14, fontWeight: 700, marginBottom: 6 }}>संपर्क करें</h3>
            <p className="hindi-body" style={{ fontSize: 12, color: "#6b7280", marginBottom: 14 }}>किसी भी सहायता के लिए</p>
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              <a
                href="https://wa.me/919999999999"
                style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 8, background: "linear-gradient(135deg,#25d366,#128c7e)", borderRadius: 12, padding: 11, color: "#fff", textDecoration: "none", fontWeight: 600, fontSize: 13 }}
                className="hindi-title"
              >
                <svg viewBox="0 0 24 24" width="18" height="18" fill="white" style={{ flexShrink: 0 }}>
                  <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
                </svg>
                WhatsApp पर संपर्क करें
              </a>
              <a
                href="mailto:help@sankatharan.in"
                style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 8, background: "#fff7ed", border: "1px solid rgba(185,28,28,0.2)", borderRadius: 12, padding: 11, color: "#7f1d1d", textDecoration: "none", fontWeight: 600, fontSize: 13 }}
              >
                ✉️ help@sankatharan.in
              </a>
            </div>
          </div>

          {/* Legal links */}
          <div style={{ display: "flex", gap: 16, justifyContent: "center", padding: 8, flexWrap: "wrap" }}>
            {[
              { label: "Privacy Policy", path: "/privacy" },
              { label: "Terms of Use", path: "/terms" },
              { label: "Refund Policy", path: "/refund" },
            ].map(({ label, path }) => (
              <button key={label} onClick={() => navigate(path)} style={{ background: "none", border: "none", cursor: "pointer", fontSize: 11, color: "#9ca3af", textDecoration: "none" }}>
                {label}
              </button>
            ))}
          </div>

        </div>

        {/* Bottom Nav */}
        <nav style={{ position: "fixed", bottom: 0, left: 0, right: 0, maxWidth: 500, margin: "0 auto", background: "#fff", borderTop: "1px solid rgba(185,28,28,0.1)", zIndex: 40, boxShadow: "0 -4px 16px rgba(180,60,0,0.08)" }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-around", padding: "8px 4px" }}>
            {navItems.map(({ id, label, Icon, path }) => {
              const isActive = id === "about";
              return (
                <button
                  key={id}
                  onClick={() => navigate(path)}
                  style={{ background: isActive ? "rgba(185,28,28,0.07)" : "none", border: "none", cursor: "pointer", display: "flex", flexDirection: "column", alignItems: "center", gap: 2, borderRadius: 12, padding: "6px 12px" }}
                >
                  {Icon
                    ? <Icon size={18} style={{ color: isActive ? "#b91c1c" : "#9ca3af" }} />
                    : <span style={{ fontSize: 18, lineHeight: 1 }}>ℹ️</span>
                  }
                  <span className="hindi-body" style={{ fontSize: 10, color: isActive ? "#b91c1c" : "#9ca3af", fontWeight: isActive ? 600 : 400 }}>{label}</span>
                </button>
              );
            })}
          </div>
        </nav>

      </div>
    </div>
  );
}
