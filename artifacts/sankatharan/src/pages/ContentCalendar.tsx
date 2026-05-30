import { useState } from "react";
import { useLocation } from "wouter";
import { ArrowLeft, Copy, Check } from "lucide-react";

const VARA = ["रविवार","सोमवार","मंगलवार","बुधवार","गुरुवार","शुक्रवार","शनिवार"];
const MONTHS = ["जनवरी","फरवरी","मार्च","अप्रैल","मई","जून","जुलाई","अगस्त","सितंबर","अक्टूबर","नवंबर","दिसंबर"];

const DAILY = [
  { devta: "सूर्य देव",  mantra: "ॐ सूर्याय नमः",             upay: "सूर्य को जल दें",       rashi: "सिंह",  emoji: "☀️", color: "#f97316" },
  { devta: "शिव जी",    mantra: "ॐ नमः शिवाय",               upay: "शिवलिंग पर जल चढ़ाएं",  rashi: "वृषभ",  emoji: "🔱", color: "#6366f1" },
  { devta: "हनुमान जी", mantra: "ॐ हनुमते नमः",              upay: "हनुमान चालीसा पढ़ें",    rashi: "मेष",   emoji: "🚩", color: "#ef4444" },
  { devta: "गणेश जी",   mantra: "ॐ गं गणपतये नमः",           upay: "दूर्वा चढ़ाएं",          rashi: "मिथुन", emoji: "🐘", color: "#10b981" },
  { devta: "बृहस्पति",  mantra: "ॐ गुरवे नमः",               upay: "पीले वस्त्र पहनें",      rashi: "धनु",   emoji: "🌕", color: "#f59e0b" },
  { devta: "माँ लक्ष्मी",mantra:"ॐ श्रीं महालक्ष्म्यै नमः", upay: "लाल फूल चढ़ाएं",        rashi: "तुला",  emoji: "🪷", color: "#ec4899" },
  { devta: "शनि देव",   mantra: "ॐ शं शनिचराय नमः",          upay: "काले तिल दान करें",     rashi: "मकर",   emoji: "⚫", color: "#374151" },
];

const RASHIS = [
  { name: "मेष", symbol: "♈", lines: ["साहस और ऊर्जा से भरा दिन। नई शुरुआत के लिए शुभ।", "कार्यस्थल पर सफलता मिलेगी।"] },
  { name: "वृषभ", symbol: "♉", lines: ["आर्थिक मामलों में सतर्क रहें। परिवार के साथ समय बिताएं।", "स्वास्थ्य का ध्यान रखें।"] },
  { name: "मिथुन", symbol: "♊", lines: ["संचार और व्यापार में अच्छे अवसर। मित्रों से मिलें।", "नई जानकारी मिलेगी।"] },
  { name: "कर्क", symbol: "♋", lines: ["भावनात्मक संतुलन बनाए रखें। घर में शांति रहेगी।", "माँ का आशीर्वाद लें।"] },
  { name: "सिंह", symbol: "♌", lines: ["नेतृत्व क्षमता निखरेगी। आत्मविश्वास उच्च रहेगा।", "रचनात्मक कार्यों में सफलता।"] },
  { name: "कन्या", symbol: "♍", lines: ["विवरण पर ध्यान दें। स्वास्थ्य और दिनचर्या पर focus करें।", "सेवा कार्य शुभ।"] },
  { name: "तुला", symbol: "♎", lines: ["संबंधों में मधुरता रहेगी। न्याय और संतुलन बनाएं।", "कलात्मक कार्यों में रुचि।"] },
  { name: "वृश्चिक", symbol: "♏", lines: ["गहन अनुसंधान में सफलता। रहस्यों का उद्घाटन।", "परिवर्तन का समय शुभ।"] },
  { name: "धनु", symbol: "♐", lines: ["यात्रा और शिक्षा के लिए शुभ दिन। आशावाद बनाए रखें।", "गुरु का मार्गदर्शन लें।"] },
  { name: "मकर", symbol: "♑", lines: ["कठिन परिश्रम का फल मिलेगा। व्यावसायिक लक्ष्य पूरे होंगे।", "अनुशासन बनाए रखें।"] },
  { name: "कुंभ", symbol: "♒", lines: ["नवाचार और तकनीक में रुचि। समाज सेवा से लाभ।", "मित्र मंडली में प्रसिद्धि।"] },
  { name: "मीन", symbol: "♓", lines: ["आध्यात्मिक उन्नति का समय। कला और संगीत में मन लगे।", "स्वप्न सकारात्मक रहेंगे।"] },
];

function buildPosts(day: number, dayName: string, dateStr: string, d: typeof DAILY[0]) {
  const BASE = "🔗 www.sankatharan.in | #Sankatharan #AIAcharya";
  const rashiPosts = RASHIS.map(r => ({
    category: `${r.symbol} ${r.name} राशिफल`,
    tag: "राशिफल",
    color: "#6366f1",
    text: `${r.symbol} *${r.name} राशि — ${dayName} ${dateStr}*\n\n${r.lines.join("\n")}\n\n💫 विस्तृत राशिफल के लिए:\n${BASE}`,
  }));

  return [
    {
      category: "🌅 सुप्रभात",
      tag: "Morning",
      color: "#f97316",
      text: `🙏 *सुप्रभात! ${dayName} ${dateStr}*\n\n${d.emoji} आज ${d.devta} की कृपा आप पर बनी रहे\n\n📿 मंत्र: *${d.mantra}*\n\n🌿 आज का उपाय: *${d.upay}*\n\nॐ नमः शिवाय 🙏\n${BASE}`,
    },
    {
      category: `${d.emoji} ${d.devta} — दैनिक पोस्ट`,
      tag: "देवता",
      color: d.color,
      text: `${d.emoji} *${dayName} को ${d.devta} की पूजा*\n\nआज ${dayName} को ${d.devta} की आराधना विशेष फलदायी होती है।\n\n📿 *मंत्र:*\n*${d.mantra}*\n\n🌿 *उपाय:* ${d.upay}\n\n♈ *शुभ राशि:* ${d.rashi}\n\n${BASE}`,
    },
    {
      category: "📿 मंत्र पोस्ट",
      tag: "मंत्र",
      color: "#7f1d1d",
      text: `📿 *आज का शक्तिशाली मंत्र*\n\n✨ *${d.mantra}* ✨\n\nयह मंत्र ${d.devta} को प्रसन्न करता है।\nआज ${dayName} को 108 बार जपें।\n\n🙏 मंत्र जाप के लाभ:\n• मन की शांति\n• कार्यों में सफलता\n• बाधाओं का नाश\n\n${BASE}`,
    },
    {
      category: "🌿 उपाय पोस्ट",
      tag: "उपाय",
      color: "#16a34a",
      text: `🌿 *${dayName} का विशेष उपाय*\n\n✅ *${d.upay}*\n\nयह उपाय ${d.devta} को समर्पित है।\nआज इसे करने से विशेष फल मिलता है।\n\n🤖 अपना व्यक्तिगत उपाय जानने के लिए:\nAI आचार्य से पूछें → ${BASE}`,
    },
    {
      category: "📅 पंचांग स्निपेट",
      tag: "पंचांग",
      color: "#0891b2",
      text: `📅 *आज का पंचांग — ${dateStr}*\n\n${dayName} | ${d.devta} दिवस\n\n📿 आज का मंत्र: ${d.mantra}\n♈ शुभ राशि: ${d.rashi}\n🌿 उपाय: ${d.upay}\n\n⏰ संपूर्ण पंचांग (तिथि, नक्षत्र, राहुकाल):\n${BASE}`,
    },
    ...rashiPosts,
    {
      category: "🤖 AI आचार्य प्रमो",
      tag: "Promo",
      color: "#7f1d1d",
      text: `🤖 *भारत का पहला AI ज्योतिषाचार्य*\n\nअब पंडित जी से मिलने की ज़रूरत नहीं!\n\n✨ AI आचार्य से पूछें:\n🔯 कुंडली विश्लेषण\n♈ व्यक्तिगत राशिफल\n🌿 उपाय और मंत्र\n📅 पंचांग\n\n💰 *पहली चैट बिल्कुल Free!*\n\n👇 अभी join करें:\n${BASE}`,
    },
    {
      category: "🎁 Referral पोस्ट",
      tag: "Viral",
      color: "#25d366",
      text: `🎁 *दोस्तों को बुलाएं, पुरस्कार पाएं!*\n\nसंकटहरण पर अपने दोस्तों को invite करें और पाएं:\n\n🥉 5 दोस्त → 25 AI मिनट Free\n🥈 25 दोस्त → Premium पंचांग\n🥇 100 दोस्त → Free Consultation\n\nआज ही join करें:\n${BASE}`,
    },
    {
      category: "🌙 शुभ रात्रि",
      tag: "Evening",
      color: "#4f46e5",
      text: `🌙 *शुभ रात्रि! ${dayName} ${dateStr}*\n\nआज का दिन ${d.devta} की कृपा से भरा रहा।\n\n🙏 रात्रि प्रार्थना:\n*${d.mantra}*\n\nकल भी ऐसे ही आशीर्वाद के साथ जागें।\n\nॐ शांति शांति शांति 🙏\n${BASE}`,
    },
  ];
}

export default function ContentCalendar() {
  const [, navigate] = useLocation();
  const [copiedIdx, setCopiedIdx] = useState<number | null>(null);
  const [filter, setFilter] = useState("सभी");

  const now = new Date();
  const dayIdx = now.getDay();
  const dayName = VARA[dayIdx];
  const dateStr = `${now.getDate()} ${MONTHS[now.getMonth()]} ${now.getFullYear()}`;
  const d = DAILY[dayIdx];
  const posts = buildPosts(dayIdx, dayName, dateStr, d);

  const tags = ["सभी", "Morning", "देवता", "मंत्र", "उपाय", "पंचांग", "राशिफल", "Promo", "Viral", "Evening"];
  const filtered = filter === "सभी" ? posts : posts.filter(p => p.tag === filter);

  const copy = (text: string, idx: number) => {
    navigator.clipboard.writeText(text).then(() => {
      setCopiedIdx(idx);
      setTimeout(() => setCopiedIdx(null), 2000);
    });
  };

  const shareWA = (text: string) => window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, "_blank");

  const card: React.CSSProperties = {
    background: "#fff", borderRadius: 16, padding: 16,
    border: "1px solid rgba(185,28,28,0.08)",
    boxShadow: "0 2px 12px rgba(180,60,0,0.07)", marginBottom: 12,
  };

  return (
    <div style={{ background: "#fff7ed", minHeight: "100vh", paddingBottom: 32 }}>
      <div style={{ maxWidth: 500, margin: "0 auto" }}>

        <header style={{ position: "sticky", top: 0, zIndex: 50, background: "#fff", borderBottom: "1px solid rgba(185,28,28,0.1)", boxShadow: "0 2px 8px rgba(180,60,0,0.06)" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12, padding: "12px 16px" }}>
            <button onClick={() => navigate("/")} style={{ background: "none", border: "none", cursor: "pointer", color: "#7f1d1d", padding: 4 }}>
              <ArrowLeft size={20} />
            </button>
            <div>
              <div className="hindi-title" style={{ color: "#7f1d1d", fontWeight: 700, fontSize: 15 }}>कंटेंट कैलेंडर</div>
              <div style={{ fontSize: 9, color: "#ea580c", textTransform: "uppercase", letterSpacing: "0.05em" }}>Daily {posts.length} Content Assets</div>
            </div>
          </div>
        </header>

        <div style={{ padding: 16 }}>

          {/* Hero */}
          <div style={{ background: "linear-gradient(135deg,#7f1d1d,#b91c1c,#ea580c)", borderRadius: 20, padding: "18px 16px", marginBottom: 14, display: "flex", alignItems: "center", gap: 14 }}>
            <div style={{ fontSize: 40 }}>📱</div>
            <div>
              <div className="hindi-title" style={{ color: "#fff", fontSize: 16, fontWeight: 900, marginBottom: 4 }}>आज के {posts.length} कंटेंट</div>
              <div className="hindi-body" style={{ color: "rgba(255,255,255,0.85)", fontSize: 12 }}>{d.emoji} {dayName} — {d.devta} दिवस</div>
              <div className="hindi-body" style={{ color: "#fbbf24", fontSize: 11, marginTop: 2 }}>{dateStr}</div>
            </div>
          </div>

          {/* Stats */}
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 8, marginBottom: 14 }}>
            {[
              { v: `${posts.length}`, l: "कुल पोस्ट" },
              { v: "12", l: "राशि पोस्ट" },
              { v: "8", l: "अन्य पोस्ट" },
            ].map(({ v, l }) => (
              <div key={l} style={{ background: "#fff", borderRadius: 12, padding: "10px 8px", textAlign: "center", border: "1px solid rgba(185,28,28,0.08)" }}>
                <div style={{ fontSize: 20, fontWeight: 900, color: "#7f1d1d" }}>{v}</div>
                <div className="hindi-body" style={{ fontSize: 10, color: "#9ca3af" }}>{l}</div>
              </div>
            ))}
          </div>

          {/* Filter tabs */}
          <div style={{ display: "flex", gap: 6, overflowX: "auto", paddingBottom: 10, marginBottom: 6 }}>
            {tags.map(t => (
              <button key={t} onClick={() => setFilter(t)}
                className="hindi-body"
                style={{ flexShrink: 0, padding: "6px 12px", borderRadius: 99, border: `1.5px solid ${filter === t ? "#7f1d1d" : "rgba(185,28,28,0.15)"}`, background: filter === t ? "#7f1d1d" : "#fff", color: filter === t ? "#fff" : "#7f1d1d", fontSize: 11, fontWeight: filter === t ? 700 : 400, cursor: "pointer" }}>
                {t}
              </button>
            ))}
          </div>

          {/* Posts */}
          {filtered.map((post, i) => {
            const globalIdx = posts.indexOf(post);
            return (
              <div key={i} style={card}>
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 10 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    <div style={{ width: 8, height: 8, borderRadius: "50%", background: post.color, flexShrink: 0 }} />
                    <span className="hindi-body" style={{ fontSize: 12, fontWeight: 700, color: "#374151" }}>{post.category}</span>
                  </div>
                  <span style={{ background: post.color + "20", color: post.color, borderRadius: 99, padding: "2px 8px", fontSize: 10, fontWeight: 600 }}>
                    {post.tag}
                  </span>
                </div>
                <div className="hindi-body" style={{ fontSize: 12, color: "#4b5563", lineHeight: 1.7, background: "#f9fafb", borderRadius: 10, padding: "10px 12px", whiteSpace: "pre-wrap", marginBottom: 10, border: "1px solid #f3f4f6" }}>
                  {post.text}
                </div>
                <div style={{ display: "flex", gap: 8 }}>
                  <button onClick={() => copy(post.text, globalIdx)}
                    style={{ flex: 1, padding: "8px", borderRadius: 10, border: "1.5px solid rgba(185,28,28,0.2)", background: copiedIdx === globalIdx ? "#f0fdf4" : "#fff", color: copiedIdx === globalIdx ? "#16a34a" : "#7f1d1d", fontSize: 12, fontWeight: 600, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: 5 }}>
                    {copiedIdx === globalIdx ? <Check size={13} /> : <Copy size={13} />}
                    {copiedIdx === globalIdx ? "Copied!" : "Copy"}
                  </button>
                  <button onClick={() => shareWA(post.text)}
                    style={{ flex: 1, padding: "8px", borderRadius: 10, border: "none", background: "linear-gradient(135deg,#25d366,#128c7e)", color: "#fff", fontSize: 12, fontWeight: 600, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: 5 }}>
                    <svg viewBox="0 0 24 24" width="12" height="12" fill="white"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/></svg>
                    WhatsApp
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
