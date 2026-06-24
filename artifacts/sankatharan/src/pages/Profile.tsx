import { useLang } from "@/hooks/useLang";
import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { ArrowLeft, ChevronRight, Plus, Trash2, X, LogOut, Copy, Check, Share2 } from "lucide-react";
import { useAuth } from "@/context/AuthContext";

const BASE = import.meta.env.BASE_URL.replace(/\/$/, "");

interface Kundli {
  id: number; name: string; dob: string;
  birthTime: string; birthPlace: string; createdAt: string;
}

interface LocalProfile {
  dob: string; time: string; place: string; rashi: string;
}

async function apiFetch(path: string, token: string, opts?: RequestInit) {
  const res = await fetch(`${BASE}${path}`, {
    ...opts,
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
      ...(opts?.headers ?? {}),
    },
  });
  return res.json();
}

const RASHIS = ["मेष","वृषभ","मिथुन","कर्क","सिंह","कन्या","तुला","वृश्चिक","धनु","मकर","कुम्भ","मीन"];

const FIELD_STYLE: React.CSSProperties = {
  width: "100%", border: "1.5px solid rgba(185,28,28,0.2)", borderRadius: 12,
  padding: "11px 14px", fontSize: 13, outline: "none", background: "#fff7ed",
  fontFamily: "'Noto Sans Devanagari', 'Calibri','Carlito', sans-serif", color: "#3b1a08",
  boxSizing: "border-box",
};

export default function Profile() {
  const [, navigate] = useLocation();
  const { user, token, logout, setUser } = useAuth();
  const { tx } = useLang();

  // ── Wallet balance (from localStorage) ──────────────────────────────────
  const [walletBal, setWalletBal] = useState<number>(() => {
    try { return JSON.parse(localStorage.getItem("sk_wallet") ?? "{}").balance ?? 0; }
    catch { return 0; }
  });

  // ── Kundlis ─────────────────────────────────────────────────────────────
  const [kundlis, setKundlis]         = useState<Kundli[]>([]);
  const [loadingK, setLoadingK]       = useState(true);
  const [showAdd, setShowAdd]         = useState(false);
  const [addForm, setAddForm]         = useState({ name:"", dob:"", birthTime:"", birthPlace:"" });
  const [addLoading, setAddLoading]   = useState(false);
  const [addError, setAddError]       = useState("");

  // ── Local profile form ──────────────────────────────────────────────────
  const [pName,  setPName]  = useState(user?.name ?? "");
  const [pPhone, setPPhone] = useState(user?.phone ?? "");
  const [pDob,   setPDob]   = useState("");
  const [pTime,  setPTime]  = useState("");
  const [pPlace, setPPlace] = useState("");
  const [pRashi, setPRashi] = useState("");
  const [saving, setSaving] = useState(false);
  const [saved,  setSaved]  = useState(false);
  const [copied, setCopied] = useState(false);

  // Referral code — REF + last 4 digits of phone, fallback SANKAT10
  const refCode = user?.phone ? `REF${String(user.phone).slice(-4)}` : "SANKAT10";

  function copyCode() {
    navigator.clipboard.writeText(refCode).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }).catch(() => {/* ignore on http */});
  }

  function shareAndEarn() {
    const msg =
`🪔 *संकटहरण — भारत का पहला AI ज्योतिष*

मैं इस amazing astrology app use कर रहा हूँ!

✨ *Free में मिलता है:*
• 🤖 AI आचार्य से हिंदी chat
• 🔯 जन्म कुंडली + AI विवरण
• 📅 रोज का पंचांग
• 🌙 राशिफल सभी 12 राशियों का
• 🌿 उपाय और मंत्र

💰 *मेरे referral code से join करें:*
Code: *${refCode}*
और पाएं ₹30 free wallet balance!

👇 अभी join करें:
🔗 *www.sankatharan.in*

🙏 दिव्य मार्गदर्शन अब आपकी मुट्ठी में!`;
    window.open(`https://wa.me/?text=${encodeURIComponent(msg)}`, "_blank");
  }

  // Refresh wallet balance whenever tab regains focus
  useEffect(() => {
    function refreshWallet() {
      try {
        const bal = JSON.parse(localStorage.getItem("sk_wallet") ?? "{}").balance ?? 0;
        setWalletBal(bal);
      } catch { /* ignore */ }
    }
    document.addEventListener("visibilitychange", refreshWallet);
    return () => document.removeEventListener("visibilitychange", refreshWallet);
  }, []);

  useEffect(() => {
    if (!token) { navigate("/login"); return; }
    // Load local profile extras
    try {
      const lp: LocalProfile = JSON.parse(localStorage.getItem("sk_profile") ?? "{}");
      if (lp.dob)   setPDob(lp.dob);
      if (lp.time)  setPTime(lp.time);
      if (lp.place) setPPlace(lp.place);
      if (lp.rashi) setPRashi(lp.rashi);
    } catch { /* ignore */ }
    fetchKundlis();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]);

  async function fetchKundlis() {
    setLoadingK(true);
    try {
      const data = await apiFetch("/api/profile/kundlis", token!);
      setKundlis(data.kundlis ?? []);
    } finally { setLoadingK(false); }
  }

  async function saveProfile() {
    setSaving(true);
    // Save extended fields to localStorage
    localStorage.setItem("sk_profile", JSON.stringify({ dob: pDob, time: pTime, place: pPlace, rashi: pRashi }));
    // Sync name to API if changed
    if (pName.trim() && pName.trim() !== (user?.name ?? "")) {
      try {
        const data = await apiFetch("/api/profile", token!, {
          method: "PUT", body: JSON.stringify({ name: pName.trim() }),
        });
        if (data.user) setUser(data.user);
      } catch { /* ignore */ }
    }
    setSaving(false);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  }

  async function addKundli() {
    const { name, dob, birthTime, birthPlace } = addForm;
    if (!name || !dob || !birthTime || !birthPlace) { setAddError("सभी फ़ील्ड भरें"); return; }
    setAddLoading(true); setAddError("");
    try {
      const data = await apiFetch("/api/profile/kundlis", token!, {
        method: "POST", body: JSON.stringify({ name, dob, birthTime, birthPlace }),
      });
      if (data.kundli) {
        setKundlis(prev => [...prev, data.kundli]);
        setShowAdd(false);
        setAddForm({ name:"", dob:"", birthTime:"", birthPlace:"" });
      }
    } finally { setAddLoading(false); }
  }

  async function deleteKundli(id: number) {
    await apiFetch(`/api/profile/kundlis/${id}`, token!, { method: "DELETE" });
    setKundlis(prev => prev.filter(k => k.id !== id));
  }

  function doLogout() { logout(); navigate("/"); }

  if (!user) return null;

  const avatarLetter = (user.name ?? "अ")[0];
  const displayRashi = pRashi || "अज्ञात";

  const NAV = [
    { id:"home",     label:"होम",      icon:"🏠", action:() => navigate("/") },
    { id:"chat",     label:"AI",        icon:"🤖", action:() => navigate("/?chat=1") },
    { id:"kundli",   label:"कुंडली",   icon:"⭐", action:() => navigate("/horoscope") },
    { id:"panchang", label:"पंचांग",   icon:"📅", action:() => navigate("/panchang") },
    { id:"upay",     label:"उपाय",     icon:"🌿", action:() => navigate("/upay") },
    { id:"profile",  label:"प्रोफाइल", icon:"👤", action:() => window.scrollTo({ top:0, behavior:"smooth" }) },
  ];

  return (
    <div className="min-h-screen" style={{ background:"#fff7ed", paddingBottom:90 }}>
      <div className="w-full max-w-lg mx-auto">

        {/* Header */}
        <header style={{ position:"sticky", top:0, zIndex:100, background:"#fff",
          borderBottom:"1px solid rgba(185,28,28,0.1)", boxShadow:"0 2px 8px rgba(180,60,0,0.06)" }}>
          <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", padding:"12px 16px" }}>
            <div style={{ display:"flex", alignItems:"center", gap:10 }}>
              <button onClick={() => navigate("/")}
                style={{ background:"none", border:"none", cursor:"pointer", color:"#7f1d1d", padding:0 }}>
                <ArrowLeft className="w-5 h-5" />
              </button>
              <div className="hindi-title" style={{ color:"#7f1d1d", fontWeight:700, fontSize:16 }}>{tx("मेरी प्रोफाइल", "My Profile")}</div>
            </div>
            <div style={{ display:"flex", gap:8, alignItems:"center" }}>
              <button onClick={saveProfile}
                style={{ background:"linear-gradient(135deg,#7f1d1d,#ea580c)", border:"none", borderRadius:10,
                  color:"#fff", fontSize:12, padding:"6px 14px", cursor:"pointer",
                  fontFamily:"'Noto Serif Devanagari',serif", fontWeight:700 }}>
                {saving ? "..." : saved ? tx("✅ सहेजा", "✅ Saved") : tx("सहेजें", "Save")}
              </button>
            </div>
          </div>
        </header>

        <div style={{ padding:16 }}>

          {/* Profile card */}
          <div style={{ background:"#fff", borderRadius:20, padding:20, textAlign:"center",
            boxShadow:"0 2px 16px rgba(180,60,0,0.08)", border:"1px solid rgba(185,28,28,0.08)", marginBottom:12 }}>
            <div style={{ width:80, height:80, borderRadius:"50%", margin:"0 auto 12px",
              background:"linear-gradient(135deg,#7f1d1d,#ea580c)",
              display:"flex", alignItems:"center", justifyContent:"center",
              fontSize:34, fontWeight:700, color:"#fff",
              border:"3px solid rgba(185,28,28,0.2)", fontFamily:"'Noto Serif Devanagari',serif" }}>
              {avatarLetter}
            </div>
            <div className="hindi-title" style={{ color:"#7f1d1d", fontSize:18, fontWeight:700 }}>
              {user.name ?? "अतिथि उपयोगकर्ता"}
            </div>
            <div style={{ fontSize:12, color:"#9ca3af", marginTop:4 }}>
              📱 +91 {user.phone} &nbsp;·&nbsp; ♈ {tx("राशि:", "Zodiac:")} {displayRashi}
            </div>
            <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr 1fr", gap:10, marginTop:16 }}>
              {[
                { val: String(kundlis.length), label:"कुंडली", action: undefined },
                { val:"0",                     label:"चैट",    action: undefined },
                { val:`₹${walletBal}`,         label:"वॉलेट", action: () => navigate("/wallet") },
              ].map(s => (
                <div key={s.label}
                  onClick={s.action}
                  style={{ background:"#fff7ed", borderRadius:12, padding:12,
                    textAlign:"center", border:"1px solid rgba(185,28,28,0.1)",
                    cursor: s.action ? "pointer" : "default" }}>
                  <div style={{ fontSize:18, fontWeight:700, color:"#7f1d1d" }}>{s.val}</div>
                  <div className="hindi-body" style={{ fontSize:10, color:"#9ca3af", marginTop:2 }}>{s.label}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Edit form */}
          <div style={{ background:"#fff", borderRadius:20, padding:20,
            boxShadow:"0 2px 16px rgba(180,60,0,0.08)", border:"1px solid rgba(185,28,28,0.08)", marginBottom:12 }}>
            <div style={{ display:"flex", alignItems:"center", gap:8, marginBottom:16 }}>
              <div style={{ width:4, height:20, background:"linear-gradient(180deg,#7f1d1d,#ea580c)", borderRadius:2 }} />
              <h3 className="hindi-title" style={{ color:"#7f1d1d", fontSize:14, fontWeight:700 }}>{tx("व्यक्तिगत जानकारी", "Personal Info")}</h3>
            </div>
            <div style={{ display:"flex", flexDirection:"column", gap:12 }}>
              <div>
                <label htmlFor="profile-name" className="hindi-body" style={{ fontSize:12, color:"#7f1d1d", fontWeight:600, marginBottom:5, display:"block" }}>👤 {tx("पूरा नाम", "Full Name")}</label>
                <input id="profile-name" style={FIELD_STYLE} type="text" placeholder={tx("आपका नाम", "Your name")}
                  value={pName} onChange={e => setPName(e.target.value)} />
              </div>
              <div>
                <label htmlFor="profile-phone" className="hindi-body" style={{ fontSize:12, color:"#7f1d1d", fontWeight:600, marginBottom:5, display:"block" }}>📱 {tx("मोबाइल नंबर", "Mobile Number")}</label>
                <input id="profile-phone" style={{ ...FIELD_STYLE, background:"#f3f4f6", color:"#9ca3af" }} type="tel"
                  value={pPhone} readOnly placeholder={tx("मोबाइल नंबर", "Mobile Number")} aria-readonly="true" />
              </div>
              <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:10 }}>
                <div>
                  <label htmlFor="profile-dob" className="hindi-body" style={{ fontSize:12, color:"#7f1d1d", fontWeight:600, marginBottom:5, display:"block" }}>📅 {tx("जन्म तिथि", "Date of Birth")}</label>
                  <input id="profile-dob" style={FIELD_STYLE} type="date" value={pDob} onChange={e => setPDob(e.target.value)} />
                </div>
                <div>
                  <label htmlFor="profile-time" className="hindi-body" style={{ fontSize:12, color:"#7f1d1d", fontWeight:600, marginBottom:5, display:"block" }}>⏰ {tx("जन्म समय", "Birth Time")}</label>
                  <input id="profile-time" style={FIELD_STYLE} type="time" value={pTime} onChange={e => setPTime(e.target.value)} />
                </div>
              </div>
              <div>
                <label htmlFor="profile-place" className="hindi-body" style={{ fontSize:12, color:"#7f1d1d", fontWeight:600, marginBottom:5, display:"block" }}>📍 {tx("जन्म स्थान", "Birth Place")}</label>
                <input id="profile-place" style={FIELD_STYLE} type="text" placeholder={tx("शहर का नाम", "City name")}
                  value={pPlace} onChange={e => setPPlace(e.target.value)} />
              </div>
              <div>
                <label htmlFor="profile-rashi" className="hindi-body" style={{ fontSize:12, color:"#7f1d1d", fontWeight:600, marginBottom:5, display:"block" }}>♈ राशि</label>
                <select id="profile-rashi" style={FIELD_STYLE} value={pRashi} onChange={e => setPRashi(e.target.value)}>
                  <option value="">राशि चुनें</option>
                  {RASHIS.map(r => <option key={r} value={r}>{r}</option>)}
                </select>
              </div>
              <button onClick={saveProfile}
                className="hindi-title"
                style={{ width:"100%", padding:13, border:"none", borderRadius:14,
                  background:"linear-gradient(135deg,#7f1d1d,#ea580c)", color:"#fff",
                  fontWeight:700, fontSize:14, cursor:"pointer" }}>
                {saving ? tx("सहेज रहे हैं...", "Saving...") : saved ? tx("✅ प्रोफाइल सहेज ली गई!", "✅ Profile Saved!") : tx("💾 प्रोफाइल सहेजें", "💾 Save Profile")}
              </button>
            </div>
          </div>

          {/* Saved Kundlis */}
          <div style={{ background:"#fff", borderRadius:20, padding:16,
            boxShadow:"0 2px 16px rgba(180,60,0,0.08)", border:"1px solid rgba(185,28,28,0.08)", marginBottom:12 }}>
            <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", marginBottom:12 }}>
              <h3 className="hindi-title" style={{ color:"#7f1d1d", fontSize:14, fontWeight:700 }}>⭐ {tx("सहेजी गई कुंडलियाँ", "Saved Kundlis")}</h3>
              <button onClick={() => setShowAdd(true)}
                className="hindi-body"
                style={{ display:"flex", alignItems:"center", gap:4, fontSize:10, fontWeight:700,
                  padding:"6px 12px", borderRadius:10, border:"none", cursor:"pointer",
                  background:"linear-gradient(135deg,#7f1d1d,#ea580c)", color:"#fff" }}>
                <Plus className="w-3 h-3" /> {tx("नई कुंडली", "New Kundli")}
              </button>
            </div>

            {loadingK ? (
              <div style={{ textAlign:"center", padding:24, fontSize:28 }} className="animate-spin">⭐</div>
            ) : kundlis.length === 0 ? (
              <div style={{ textAlign:"center", padding:24 }}>
                <div style={{ fontSize:36, marginBottom:8 }}>📜</div>
                <div className="hindi-body" style={{ fontSize:13, color:"#9ca3af" }}>{tx("अभी कोई कुंडली नहीं", "No kundlis yet")}</div>
                <button onClick={() => setShowAdd(true)}
                  className="hindi-body"
                  style={{ marginTop:10, fontSize:12, padding:"8px 20px", borderRadius:10, border:"none",
                    cursor:"pointer", background:"#fff7ed", color:"#b91c1c", fontWeight:600 }}>
                  + {tx("अभी जोड़ें", "Add Now")}
                </button>
              </div>
            ) : (
              <div style={{ display:"flex", flexDirection:"column", gap:10 }}>
                {kundlis.map(k => (
                  <div key={k.id} style={{ display:"flex", alignItems:"center", gap:12, borderRadius:14,
                    padding:12, background:"#fff7ed", border:"1px solid rgba(185,28,28,0.08)" }}>
                    <div style={{ width:40, height:40, borderRadius:12, flexShrink:0, fontSize:20,
                      display:"flex", alignItems:"center", justifyContent:"center",
                      background:"linear-gradient(135deg,#fef3c7,#fde68a)" }}>♈</div>
                    <div style={{ flex:1, minWidth:0 }}>
                      <div className="hindi-title" style={{ fontWeight:700, fontSize:13, color:"#1f2937" }}>{k.name}</div>
                      <div className="hindi-body" style={{ fontSize:11, color:"#9ca3af", marginTop:2 }}>
                        {new Date(k.dob).toLocaleDateString("en-IN")} · {k.birthTime} · {k.birthPlace}
                      </div>
                    </div>
                    <div style={{ display:"flex", gap:6, flexShrink:0 }}>
                      <button onClick={() => navigate("/horoscope")}
                        style={{ width:32, height:32, borderRadius:10, border:"none", cursor:"pointer",
                          background:"#fff7ed", display:"flex", alignItems:"center", justifyContent:"center" }}>
                        <ChevronRight className="w-4 h-4" style={{ color:"#ea580c" }} />
                      </button>
                      <button onClick={() => deleteKundli(k.id)}
                        style={{ width:32, height:32, borderRadius:10, border:"none", cursor:"pointer",
                          background:"#fee2e2", display:"flex", alignItems:"center", justifyContent:"center" }}>
                        <Trash2 className="w-4 h-4" style={{ color:"#b91c1c" }} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Tier 3 — Settings / Account / Legal */}
          <div style={{ background:"#fff", borderRadius:20, overflow:"hidden",
            boxShadow:"0 2px 16px rgba(180,60,0,0.08)", border:"1px solid rgba(185,28,28,0.08)", marginBottom:12 }}>
            {[
              { icon:"⚙️",  title:"सेटिंग्स",            sub:"भाषा, नोटिफिकेशन",          action:() => {} },
              { icon:"🎁",  title:"रेफर करें & कमाएं",   sub:"दोस्त को जोड़ें, ₹30 पाएं", action: shareAndEarn },
              { icon:"💰",  title:"मेरा वॉलेट",          sub:"बैलेंस और रिचार्ज",          action:() => navigate("/wallet") },
              { icon:"ℹ️",  title:"हमारे बारे में",        sub:"संकटहरण v1.0 · sankatharan.in", action:() => {} },
              { icon:"🔒", title:"Privacy Policy",       sub:"डेटा और गोपनीयता नीति",      action:() => window.open("https://www.sankatharan.in/privacy", "_blank") },
              { icon:"📜", title:"Terms of Use",         sub:"सेवा की शर्तें",              action:() => window.open("https://www.sankatharan.in/terms", "_blank") },
              { icon:"💬", title:"WhatsApp सहायता",      sub:"सहायता और अपडेट",            action:() => window.open("https://wa.me/919129224225?text=नमस्ते! संकटहरण से जुड़ना चाहता/चाहती हूँ।", "_blank") },
              { icon:"🚪", title:"लॉगआउट",               sub:"खाते से बाहर निकलें",         action:doLogout, danger:true },
            ].map((item, i, arr) => (
              <button key={item.title} onClick={item.action}
                style={{ display:"flex", alignItems:"center", justifyContent:"space-between",
                  padding:"14px 16px", cursor:"pointer", width:"100%", border:"none", background:"#fff",
                  borderBottom: i < arr.length - 1 ? "1px solid rgba(185,28,28,0.07)" : "none",
                  textAlign:"left" }}
                onMouseEnter={e => (e.currentTarget.style.background = "#fff7ed")}
                onMouseLeave={e => (e.currentTarget.style.background = "#fff")}>
                <div style={{ display:"flex", alignItems:"center", gap:10 }}>
                  <span style={{ width:36, height:36, borderRadius:10,
                    background: item.danger ? "#fee2e2" : "#fff7ed",
                    display:"flex", alignItems:"center", justifyContent:"center", fontSize:18 }}>
                    {item.icon}
                  </span>
                  <div>
                    <div className="hindi-title" style={{ fontSize:13, fontWeight:600,
                      color: item.danger ? "#b91c1c" : "#3b1a08" }}>{item.title}</div>
                    <div style={{ fontSize:11, color:"#9ca3af" }}>{item.sub}</div>
                  </div>
                </div>
                {item.danger
                  ? <LogOut className="w-4 h-4" style={{ color:"#b91c1c", flexShrink:0 }} />
                  : <ChevronRight className="w-4 h-4" style={{ color:"#b91c1c", flexShrink:0 }} />}
              </button>
            ))}
          </div>

          {/* Referral card */}
          <div style={{ background:"linear-gradient(135deg,#7f1d1d,#b91c1c)", borderRadius:20,
            padding:20, marginBottom:12, position:"relative", overflow:"hidden" }}>
            <div style={{ position:"absolute", right:12, top:10, fontSize:52, opacity:0.12, lineHeight:1 }}>🎁</div>
            <div style={{ position:"relative", zIndex:1 }}>
              <span style={{ background:"#fbbf24", color:"#78350f", fontSize:10, fontWeight:700,
                padding:"3px 10px", borderRadius:99, display:"inline-block", marginBottom:10 }}>
                Referral Program
              </span>
              <h3 className="hindi-title" style={{ color:"#fff", fontSize:15, fontWeight:700, marginBottom:4 }}>
                दोस्त को जोड़ें, ₹30 कमाएं!
              </h3>
              <p className="hindi-body" style={{ color:"rgba(255,255,255,0.75)", fontSize:12, marginBottom:16, lineHeight:1.6 }}>
                हर referral पर आपको और आपके दोस्त को — दोनों को ₹30 wallet bonus मिलेगा।
              </p>

              {/* Code display */}
              <div style={{ background:"rgba(255,255,255,0.12)", borderRadius:14, padding:"12px 14px",
                display:"flex", alignItems:"center", justifyContent:"space-between", marginBottom:12 }}>
                <div>
                  <div className="hindi-body" style={{ color:"rgba(255,255,255,0.6)", fontSize:10, marginBottom:2 }}>
                    आपका Referral Code
                  </div>
                  <div style={{ color:"#fbbf24", fontSize:18, fontWeight:700,
                    letterSpacing:3, fontFamily:"'Calibri','Carlito',sans-serif" }}>{refCode}</div>
                </div>
                <button onClick={copyCode}
                  style={{ background: copied ? "#22c55e" : "rgba(255,255,255,0.2)",
                    border:"none", borderRadius:10, padding:"8px 12px", cursor:"pointer",
                    display:"flex", alignItems:"center", gap:6, color:"#fff",
                    fontSize:12, fontWeight:600, transition:"background .2s" }}>
                  {copied
                    ? <><Check className="w-3.5 h-3.5" /> Copied!</>
                    : <><Copy className="w-3.5 h-3.5" /> Copy</>}
                </button>
              </div>

              {/* Share button */}
              <button onClick={shareAndEarn}
                style={{ width:"100%", padding:"13px 0", border:"none", borderRadius:14,
                  background:"linear-gradient(135deg,#25d366,#128c7e)",
                  color:"#fff", fontWeight:700, fontSize:13, cursor:"pointer",
                  display:"flex", alignItems:"center", justifyContent:"center", gap:8 }}
                className="hindi-title">
                <Share2 className="w-4 h-4" />
                WhatsApp पर शेयर करें
              </button>
            </div>
          </div>

          {/* App info */}
          <div style={{ textAlign:"center", padding:16, color:"#9ca3af", fontSize:11 }}>
            <div className="hindi-title" style={{ fontSize:16, color:"#7f1d1d", fontWeight:700, marginBottom:4 }}>संकटहरण</div>
            <div>AI पंडित जी से अभी बात करें — हिंदी में, मुफ्त, 24/7</div>
            <div style={{ marginTop:4 }}>Version 1.0 &nbsp;·&nbsp; www.sankatharan.in</div>
            <div style={{ marginTop:10, display:"flex", justifyContent:"center", gap:16 }}>
              {[
                { label:"Privacy Policy", color:"#ea580c", href:"#" },
                { label:"Terms of Use",   color:"#ea580c", href:"#" },
                { label:"Support",        color:"#25d366", href:"https://wa.me/919129224225" },
              ].map(l => (
                <a key={l.label} href={l.href} target={l.href.startsWith("http") ? "_blank" : undefined}
                  rel="noopener noreferrer"
                  style={{ color:l.color, fontSize:11, textDecoration:"none" }}>{l.label}</a>
              ))}
            </div>
          </div>
        </div>

        {/* WhatsApp FAB */}
        <a href="https://wa.me/919129224225?text=नमस्ते!%20संकटहरण%20से%20ज्योतिष%20परामर्श%20चाहिए।"
          target="_blank" rel="noopener noreferrer"
          style={{ position:"fixed", bottom:90, left:16, zIndex:999, background:"#25d366",
            width:52, height:52, borderRadius:"50%", display:"flex", alignItems:"center",
            justifyContent:"center", boxShadow:"0 4px 16px rgba(37,211,102,0.4)", textDecoration:"none" }}>
          <svg viewBox="0 0 24 24" width="26" height="26" fill="white">
            <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
          </svg>
        </a>

        {/* Bottom Nav */}
        <nav style={{ position:"fixed", bottom:0, left:0, right:0, background:"#fff",
          borderTop:"1px solid rgba(185,28,28,0.1)", zIndex:100,
          boxShadow:"0 -4px 20px rgba(180,60,0,0.1)", maxWidth:500, margin:"0 auto" }}>
          <div style={{ display:"flex", alignItems:"center", justifyContent:"space-around", padding:"6px 4px" }}>
            {NAV.map(({ id, label, icon, action }) => {
              const active = id === "profile";
              return (
                <button key={id} onClick={action}
                  style={{ display:"flex", flexDirection:"column", alignItems:"center", gap:2,
                    padding:"6px 10px", borderRadius:12, border:"none", cursor:"pointer",
                    background: active ? "rgba(185,28,28,0.07)" : "transparent" }}>
                  <span style={{ fontSize:18 }}>{icon}</span>
                  <span className="hindi-body" style={{ fontSize:10,
                    color: active ? "#b91c1c" : "#9ca3af",
                    fontWeight: active ? 600 : 400 }}>{label}</span>
                </button>
              );
            })}
          </div>
        </nav>

        {/* Add Kundli modal */}
        {showAdd && (
          <div onClick={e => e.target === e.currentTarget && setShowAdd(false)}
            style={{ position:"fixed", inset:0, zIndex:200, display:"flex", alignItems:"flex-end",
              justifyContent:"center", background:"rgba(0,0,0,0.4)", backdropFilter:"blur(4px)" }}>
            <div style={{ background:"#fff", borderRadius:"24px 24px 0 0", width:"100%",
              maxWidth:500, padding:"20px 20px 36px", boxShadow:"0 -8px 40px rgba(0,0,0,0.15)" }}>
              <div style={{ width:40, height:4, borderRadius:2, background:"#e5e7eb", margin:"0 auto 16px" }} />
              <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", marginBottom:16 }}>
                <h3 className="hindi-title" style={{ color:"#7f1d1d", fontSize:15, fontWeight:700 }}>⭐ नई कुंडली जोड़ें</h3>
                <button onClick={() => setShowAdd(false)}
                  style={{ width:32, height:32, borderRadius:"50%", border:"none", cursor:"pointer",
                    background:"#f3f4f6", display:"flex", alignItems:"center", justifyContent:"center" }}>
                  <X className="w-4 h-4 text-gray-500" />
                </button>
              </div>
              <div style={{ display:"flex", flexDirection:"column", gap:12 }}>
                {[
                  { key:"name",       label:"नाम *",        type:"text", placeholder:"जैसे: राहुल कुमार" },
                  { key:"dob",        label:"जन्म तिथि *",  type:"date", placeholder:"" },
                  { key:"birthTime",  label:"जन्म समय *",   type:"time", placeholder:"" },
                  { key:"birthPlace", label:"जन्म स्थान *", type:"text", placeholder:"जैसे: Delhi, Varanasi" },
                ].map(f => (
                  <div key={f.key}>
                    <label className="hindi-body" style={{ display:"block", fontSize:12, fontWeight:600,
                      color:"#6b7280", marginBottom:6 }}>{f.label}</label>
                    <input type={f.type} placeholder={f.placeholder}
                      value={addForm[f.key as keyof typeof addForm]}
                      onChange={e => { setAddForm(p => ({ ...p, [f.key]: e.target.value })); setAddError(""); }}
                      style={{ ...FIELD_STYLE, background:"#fff" }} />
                  </div>
                ))}
                {addError && <p className="hindi-body" style={{ fontSize:12, color:"#dc2626" }}>{addError}</p>}
                <button onClick={addKundli} disabled={addLoading}
                  className="hindi-title"
                  style={{ width:"100%", padding:"13px 0", border:"none", borderRadius:14,
                    background:"linear-gradient(135deg,#7f1d1d,#b91c1c,#ea580c)",
                    color:"#fff", fontWeight:700, fontSize:14, cursor:"pointer",
                    boxShadow:"0 4px 16px rgba(185,28,28,0.25)" }}>
                  {addLoading ? "सहेज रहे हैं..." : "कुंडली सहेजें ⭐"}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
