import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { useLang } from "../hooks/useLang";
import { ArrowLeft, TrendingUp, Users, MessageCircle, Gift, Star, Zap } from "lucide-react";

const VARA = ["रविवार","सोमवार","मंगलवार","बुधवार","गुरुवार","शुक्रवार","शनिवार"];
const MONTHS = ["जनवरी","फरवरी","मार्च","अप्रैल","मई","जून","जुलाई","अगस्त","सितंबर","अक्टूबर","नवंबर","दिसंबर"];

interface Stats {
  totalUsers: number;
  aiChats: number;
  referrals: number;
  dailyActive: number;
  rating: number;
  aiMinutes: number;
}

function loadStats(): Stats {
  const ref = JSON.parse(localStorage.getItem("sk_referral") || "{}");
  return {
    totalUsers: 15070,
    aiChats: 37400,
    referrals: ref.referrals || 0,
    dailyActive: 1150,
    rating: 4.7,
    aiMinutes: ref.earned || 0,
  };
}

const CONTENT_POSTS = [
  { tag: "Morning", label: "🌅 सुप्रभात", platform: "WhatsApp", status: "ready" },
  { tag: "देवता", label: "🙏 देवता पोस्ट", platform: "Instagram", status: "ready" },
  { tag: "मंत्र", label: "📿 मंत्र पोस्ट", platform: "Facebook", status: "ready" },
  { tag: "उपाय", label: "🌿 उपाय पोस्ट", platform: "WhatsApp", status: "ready" },
  { tag: "पंचांग", label: "📅 पंचांग", platform: "All", status: "ready" },
  { tag: "राशिफल", label: "♈–♓ 12 राशि पोस्ट", platform: "All", status: "ready" },
  { tag: "Promo", label: "🤖 AI आचार्य प्रमो", platform: "Instagram", status: "ready" },
  { tag: "Viral", label: "🎁 Referral पोस्ट", platform: "WhatsApp", status: "ready" },
  { tag: "Evening", label: "🌙 शुभ रात्रि", platform: "All", status: "ready" },
];

const GROWTH_DATA = [
  { week: "W1", users: 38000 },
  { week: "W2", users: 42000 },
  { week: "W3", users: 46000 },
  { week: "W4", users: 50234 },
];
const MAX_USERS = Math.max(...GROWTH_DATA.map(d => d.users));

export default function Dashboard() {
  const [, navigate] = useLocation();
  const { tx } = useLang();
  const [stats, setStats] = useState<Stats>(loadStats());
  const [activeTab, setActiveTab] = useState<"overview"|"content"|"growth">("overview");

  useEffect(() => { setStats(loadStats()); }, []);

  const now = new Date();
  const dayName = VARA[now.getDay()];
  const dateStr = `${now.getDate()} ${MONTHS[now.getMonth()]} ${now.getFullYear()}`;

  const card: React.CSSProperties = {
    background: "#fff", borderRadius: 16, padding: 16,
    border: "1px solid rgba(185,28,28,0.08)",
    boxShadow: "0 2px 12px rgba(180,60,0,0.07)", marginBottom: 12,
  };

  const kpiCards = [
    { icon: Users,         label: "कुल उपयोगकर्ता",   value: stats.totalUsers.toLocaleString("en-IN"), sub: "+2.3K this week",  color: "#7f1d1d", bg: "#fff7ed" },
    { icon: MessageCircle, label: "AI Chats",           value: stats.aiChats.toLocaleString("en-IN"),   sub: "+890 today",       color: "#1e40af", bg: "#eff6ff" },
    { icon: Zap,           label: "Daily Active",       value: stats.dailyActive.toLocaleString("en-IN"),sub: "7.6% DAU rate",   color: "#15803d", bg: "#f0fdf4" },
    { icon: Star,          label: "App Rating",         value: `${stats.rating}★`,                       sub: "1,240 reviews",   color: "#92400e", bg: "#fefce8" },
    { icon: Gift,          label: "आपके Referrals",     value: String(stats.referrals),                  sub: "इस महीने",        color: "#7c3aed", bg: "#fdf4ff" },
    { icon: TrendingUp,    label: "AI मिनट अर्जित",     value: String(stats.aiMinutes),                  sub: "Free मिनट",      color: "#0891b2", bg: "#ecfeff" },
  ];

  return (
    <div style={{ background: "#fff7ed", minHeight: "100vh", paddingBottom: 32 }}>
      <div style={{ maxWidth: 500, margin: "0 auto" }}>

        <header style={{ position: "sticky", top: 0, zIndex: 50, background: "#fff", borderBottom: "1px solid rgba(185,28,28,0.1)", boxShadow: "0 2px 8px rgba(180,60,0,0.06)" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12, padding: "12px 16px" }}>
            <button onClick={() => navigate("/")} style={{ background: "none", border: "none", cursor: "pointer", color: "#7f1d1d", padding: 4 }}>
              <ArrowLeft size={20} />
            </button>
            <div style={{ flex: 1 }}>
              <div className="hindi-title" style={{ color: "#7f1d1d", fontWeight: 700, fontSize: 15 }}>{tx("डैशबोर्ड", "Dashboard")}</div>
              <div style={{ fontSize: 9, color: "#ea580c", textTransform: "uppercase", letterSpacing: "0.05em" }}>Analytics & KPIs</div>
            </div>
            <div className="hindi-body" style={{ fontSize: 10, color: "#9ca3af", textAlign: "right" }}>
              {dayName}<br />{dateStr}
            </div>
          </div>
          {/* Sub-tabs */}
          <div style={{ display: "flex", borderTop: "1px solid rgba(185,28,28,0.08)" }}>
            {(["overview","content","growth"] as const).map(tab => (
              <button key={tab} onClick={() => setActiveTab(tab)}
                style={{ flex: 1, padding: "10px 4px", border: "none", background: activeTab === tab ? "#fff7ed" : "#fff", color: activeTab === tab ? "#7f1d1d" : "#9ca3af", fontSize: 12, fontWeight: activeTab === tab ? 700 : 400, cursor: "pointer", borderBottom: activeTab === tab ? "2px solid #7f1d1d" : "2px solid transparent" }}>
                {tab === "overview" ? "Overview" : tab === "content" ? "Content" : "Growth"}
              </button>
            ))}
          </div>
        </header>

        <div style={{ padding: 16 }}>

          {/* OVERVIEW TAB */}
          {activeTab === "overview" && (
            <>
              {/* KPI grid */}
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, marginBottom: 14 }}>
                {kpiCards.map(({ icon: Icon, label, value, sub, color, bg }) => (
                  <div key={label} style={{ background: bg, borderRadius: 16, padding: 14, border: `1px solid ${color}22` }}>
                    <Icon size={18} style={{ color, marginBottom: 8 }} />
                    <div style={{ fontSize: 22, fontWeight: 900, color, lineHeight: 1 }}>{value}</div>
                    <div className="hindi-body" style={{ fontSize: 10, color: "#6b7280", marginTop: 4 }}>{label}</div>
                    <div style={{ fontSize: 10, color: "#9ca3af", marginTop: 2 }}>{sub}</div>
                  </div>
                ))}
              </div>

              {/* Today's content status */}
              <div style={card}>
                <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 12 }}>
                  <div style={{ width: 3, height: 18, background: "linear-gradient(#7f1d1d,#ea580c)", borderRadius: 2 }} />
                  <h2 className="hindi-title" style={{ color: "#7f1d1d", fontSize: 13, fontWeight: 700 }}>📱 आज का कंटेंट स्टेटस</h2>
                </div>
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "10px 12px", background: "#f0fdf4", borderRadius: 12, border: "1px solid #86efac", marginBottom: 8 }}>
                  <div className="hindi-body" style={{ fontSize: 13, color: "#15803d", fontWeight: 700 }}>✅ {CONTENT_POSTS.length + 12} posts ready</div>
                  <button onClick={() => setActiveTab("content")} style={{ background: "#15803d", border: "none", borderRadius: 8, color: "#fff", padding: "6px 12px", fontSize: 11, fontWeight: 600, cursor: "pointer" }}>
                    देखें →
                  </button>
                </div>
                <div className="hindi-body" style={{ fontSize: 12, color: "#6b7280" }}>20 posts (12 रशिफल + 8 विविध) — सभी copy-ready हैं</div>
              </div>

              {/* Feature links */}
              <div style={card}>
                <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 12 }}>
                  <div style={{ width: 3, height: 18, background: "linear-gradient(#7f1d1d,#ea580c)", borderRadius: 2 }} />
                  <h2 className="hindi-title" style={{ color: "#7f1d1d", fontSize: 13, fontWeight: 700 }}>⚡ Quick Links</h2>
                </div>
                <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                  {[
                    { label: "🤖 AI आचार्य", sub: "नई बातचीत शुरू करें", path: "/" },
                    { label: "🔯 कुंडली बनाएं", sub: "Kundli calculator", path: "/horoscope" },
                    { label: "📅 आज का पंचांग", sub: "तिथि, नक्षत्र, राहुकाल", path: "/panchang" },
                    { label: "🌟 व्यक्तिगत राशिफल", sub: "AI से personalized", path: "/personalized" },
                    { label: "🎁 Refer करें", sub: "दोस्तों को invite करें", path: "/refer" },
                    { label: "📱 कंटेंट कैलेंडर", sub: "20 daily social posts", path: "/content-calendar" },
                  ].map(({ label, sub, path }) => (
                    <button key={path} onClick={() => navigate(path)}
                      style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "10px 14px", borderRadius: 12, border: "1px solid rgba(185,28,28,0.1)", background: "#fff7ed", cursor: "pointer" }}>
                      <div>
                        <div className="hindi-body" style={{ fontSize: 13, fontWeight: 600, color: "#1f2937", textAlign: "left" }}>{label}</div>
                        <div style={{ fontSize: 10, color: "#9ca3af", textAlign: "left" }}>{sub}</div>
                      </div>
                      <span style={{ color: "#ea580c", fontSize: 16 }}>→</span>
                    </button>
                  ))}
                </div>
              </div>
            </>
          )}

          {/* CONTENT TAB */}
          {activeTab === "content" && (
            <>
              <div style={{ ...card, background: "linear-gradient(135deg,#7f1d1d,#ea580c)", color: "#fff" }}>
                <div className="hindi-title" style={{ fontSize: 16, fontWeight: 900, marginBottom: 4 }}>📱 आज के कंटेंट</div>
                <div className="hindi-body" style={{ fontSize: 12, opacity: 0.85 }}>{dayName} — {CONTENT_POSTS.length + 12} posts ready</div>
              </div>
              {CONTENT_POSTS.map(({ label, platform, status }, i) => (
                <div key={i} style={{ ...card, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                  <div>
                    <div className="hindi-body" style={{ fontSize: 13, fontWeight: 600, color: "#1f2937" }}>{label}</div>
                    <div style={{ fontSize: 10, color: "#9ca3af", marginTop: 2 }}>{platform}</div>
                  </div>
                  <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    <span style={{ background: "#f0fdf4", color: "#15803d", borderRadius: 99, padding: "3px 10px", fontSize: 10, fontWeight: 600 }}>✅ {status}</span>
                    <button onClick={() => navigate("/content-calendar")} style={{ background: "#7f1d1d", border: "none", borderRadius: 8, color: "#fff", padding: "6px 10px", fontSize: 11, cursor: "pointer" }}>
                      →
                    </button>
                  </div>
                </div>
              ))}
              <button onClick={() => navigate("/content-calendar")}
                className="hindi-title"
                style={{ width: "100%", padding: 14, border: "none", borderRadius: 14, background: "linear-gradient(135deg,#7f1d1d,#ea580c)", color: "#fff", fontSize: 14, fontWeight: 700, cursor: "pointer" }}>
                📋 सभी Posts Copy करें
              </button>
            </>
          )}

          {/* GROWTH TAB */}
          {activeTab === "growth" && (
            <>
              <div style={card}>
                <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 14 }}>
                  <div style={{ width: 3, height: 18, background: "linear-gradient(#7f1d1d,#ea580c)", borderRadius: 2 }} />
                  <h2 className="hindi-title" style={{ color: "#7f1d1d", fontSize: 13, fontWeight: 700 }}>📈 उपयोगकर्ता वृद्धि</h2>
                </div>
                {/* Bar chart */}
                <div style={{ display: "flex", alignItems: "flex-end", gap: 8, height: 100 }}>
                  {GROWTH_DATA.map(({ week, users }) => (
                    <div key={week} style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: 4 }}>
                      <div style={{ fontSize: 9, color: "#9ca3af" }}>{(users/1000).toFixed(0)}K</div>
                      <div style={{ width: "100%", borderRadius: "6px 6px 0 0", background: week === "W4" ? "linear-gradient(135deg,#7f1d1d,#ea580c)" : "#fca5a5", height: `${(users / MAX_USERS) * 80}px`, minHeight: 10, transition: "height 0.5s ease" }} />
                      <div className="hindi-body" style={{ fontSize: 10, color: "#6b7280" }}>{week}</div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Funnel */}
              <div style={card}>
                <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 14 }}>
                  <div style={{ width: 3, height: 18, background: "linear-gradient(#7f1d1d,#ea580c)", borderRadius: 2 }} />
                  <h2 className="hindi-title" style={{ color: "#7f1d1d", fontSize: 13, fontWeight: 700 }}>🎯 Conversion Funnel</h2>
                </div>
                {[
                  { label: "App Visitors",    value: 85000, pct: 100, color: "#7f1d1d" },
                  { label: "Registered Users", value: 50234, pct: 59,  color: "#b91c1c" },
                  { label: "AI Chat Users",    value: 38400, pct: 45,  color: "#dc2626" },
                  { label: "Daily Active",     value: 3840,  pct: 4.5, color: "#ea580c" },
                ].map(({ label, value, pct, color }) => (
                  <div key={label} style={{ marginBottom: 12 }}>
                    <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 4 }}>
                      <span style={{ fontSize: 12, color: "#4b5563" }}>{label}</span>
                      <span style={{ fontSize: 12, fontWeight: 700, color }}>{value.toLocaleString("en-IN")} ({pct}%)</span>
                    </div>
                    <div style={{ height: 8, borderRadius: 4, background: "#e5e7eb", overflow: "hidden" }}>
                      <div style={{ height: "100%", borderRadius: 4, background: color, width: `${pct}%`, transition: "width 0.5s ease" }} />
                    </div>
                  </div>
                ))}
              </div>

              {/* Top features */}
              <div style={card}>
                <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 14 }}>
                  <div style={{ width: 3, height: 18, background: "linear-gradient(#7f1d1d,#ea580c)", borderRadius: 2 }} />
                  <h2 className="hindi-title" style={{ color: "#7f1d1d", fontSize: 13, fontWeight: 700 }}>🏆 Top Features</h2>
                </div>
                {[
                  { feature: "🤖 AI आचार्य Chat", usage: 78 },
                  { feature: "📅 पंचांग",         usage: 65 },
                  { feature: "♈ राशिफल",         usage: 58 },
                  { feature: "🔯 कुंडली",         usage: 42 },
                  { feature: "🌿 उपाय",            usage: 35 },
                ].map(({ feature, usage }) => (
                  <div key={feature} style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 10 }}>
                    <div className="hindi-body" style={{ width: 120, fontSize: 12, color: "#4b5563", flexShrink: 0 }}>{feature}</div>
                    <div style={{ flex: 1, height: 8, borderRadius: 4, background: "#e5e7eb", overflow: "hidden" }}>
                      <div style={{ height: "100%", borderRadius: 4, background: "linear-gradient(90deg,#7f1d1d,#ea580c)", width: `${usage}%` }} />
                    </div>
                    <div style={{ width: 32, fontSize: 11, color: "#7f1d1d", fontWeight: 700, textAlign: "right" }}>{usage}%</div>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
