import { useState, useEffect, useRef } from "react";
import { useTranslation } from "react-i18next";
import { useLocation } from "wouter";
import { useAuth } from "@/context/AuthContext";
import { getLangData } from "@/i18n";
import { useDarkMode } from "@/hooks/useDarkMode";
import { usePullToRefresh } from "@/hooks/usePullToRefresh";
import LanguageSwitcher from "@/components/LanguageSwitcher";
import { getOnboardingData, type OnboardingData } from "@/components/WelcomeOverlay";
import { openRazorpay, verifyPayment } from "@/lib/razorpay";
import EmailCapture from "@/components/EmailCapture";
import WhatsAppChannelCard from "@/components/WhatsAppChannelCard";
import PushOptIn from "@/components/PushOptIn";
import UrgencyBar from "@/components/UrgencyBar";
import RelatedLinks from "@/components/RelatedLinks";
import {
  Search, Bell, Wallet, Receipt, MessageCircle, Phone,
  Home as HomeIcon, Calendar, Leaf, User, X, Send, Bot, Sparkles,
  Star, MoreHorizontal
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

// ── Panchang engine ───────────────────────────────────────────────────────────
const _TITHI_LIST = ["प्रतिपदा","द्वितीया","तृतीया","चतुर्थी","पंचमी","षष्ठी","सप्तमी","अष्टमी","नवमी","दशमी","एकादशी","द्वादशी","त्रयोदशी","चतुर्दशी","पूर्णिमा","प्रतिपदा","द्वितीया","तृतीया","चतुर्थी","पंचमी","षष्ठी","सप्तमी","अष्टमी","नवमी","दशमी","एकादशी","द्वादशी","त्रयोदशी","चतुर्दशी","अमावस्या"];
const _NAKSH   = ["अश्विनी","भरणी","कृत्तिका","रोहिणी","मृगशिरा","आर्द्रा","पुनर्वसु","पुष्य","आश्लेषा","मघा","पूर्वा फाल्गुनी","उत्तरा फाल्गुनी","हस्त","चित्रा","स्वाति","विशाखा","अनुराधा","ज्येष्ठा","मूल","पूर्वाषाढ़ा","उत्तराषाढ़ा","श्रवण","धनिष्ठा","शतभिषा","पूर्वाभाद्रपद","उत्तराभाद्रपद","रेवती"];
const _YOGA    = ["विष्कम्भ","प्रीति","आयुष्मान","सौभाग्य","शोभन","अतिगण्ड","सुकर्मा","धृति","शूल","गण्ड","वृद्धि","ध्रुव","व्याघात","हर्षण","वज्र","सिद्धि","व्यतीपात","वरीयान","परिघ","शिव","सिद्ध","साध्य","शुभ","शुक्ल","ब्रह्म","इन्द्र","वैधृति"];
const _KARAN   = ["बव","बालव","कौलव","तैतिल","गर","वणिज","विष्टि","शकुनि","चतुष्पद","नाग","किंस्तुघ्न"];
const _VARA    = ["रविवार","सोमवार","मंगलवार","बुधवार","गुरुवार","शुक्रवार","शनिवार"];
const _MONTHS  = ["जनवरी","फरवरी","मार्च","अप्रैल","मई","जून","जुलाई","अगस्त","सितंबर","अक्टूबर","नवंबर","दिसंबर"];
const _ENG_MON = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
const _LUNAR_MONTHS = ["चैत्र","वैशाख","ज्येष्ठ","आषाढ़","श्रावण","भाद्रपद","आश्विन","कार्तिक","मार्गशीर्ष","पौष","माघ","फाल्गुन"];

// ── Daily Content Engine ──────────────────────────────────────────────────────
const _DAILY_TIPS = [
  { devta: "सूर्य देव",  mantra: "ॐ सूर्याय नमः",              upay: "सूर्य को जल दें",       rashi: "सिंह",  emoji: "☀️" },
  { devta: "शिव जी",    mantra: "ॐ नमः शिवाय",                upay: "शिवलिंग पर जल चढ़ाएं",  rashi: "वृषभ",  emoji: "🔱" },
  { devta: "हनुमान जी", mantra: "ॐ हनुमते नमः",               upay: "हनुमान चालीसा पढ़ें",    rashi: "मेष",   emoji: "🚩" },
  { devta: "गणेश जी",   mantra: "ॐ गं गणपतये नमः",            upay: "दूर्वा चढ़ाएं",          rashi: "मिथुन", emoji: "🐘" },
  { devta: "बृहस्पति",  mantra: "ॐ गुरवे नमः",                upay: "पीले वस्त्र पहनें",      rashi: "धनु",   emoji: "🌕" },
  { devta: "माँ लक्ष्मी",mantra:"ॐ श्रीं महालक्ष्म्यै नमः",  upay: "लाल फूल चढ़ाएं",        rashi: "तुला",  emoji: "🪷" },
  { devta: "शनि देव",   mantra: "ॐ शं शनिचराय नमः",           upay: "काले तिल दान करें",     rashi: "मकर",   emoji: "⚫" },
];
function _getDailyTip(date: Date) {
  const tip = _DAILY_TIPS[date.getDay()];
  return { day: _VARA[date.getDay()], ...tip };
}

// Fixed IST Rahukaal slots per weekday (standard)
const _RAHU_IST = [
  { s: "04:30 PM", e: "06:00 PM" }, // Sun
  { s: "07:30 AM", e: "09:00 AM" }, // Mon
  { s: "03:00 PM", e: "04:30 PM" }, // Tue
  { s: "12:00 PM", e: "01:30 PM" }, // Wed
  { s: "01:30 PM", e: "03:00 PM" }, // Thu
  { s: "10:30 AM", e: "12:00 PM" }, // Fri
  { s: "09:00 AM", e: "10:30 AM" }, // Sat
];

function _toHindi(n: number) {
  const d = ["०","१","२","३","४","५","६","७","८","९"];
  return String(n).split("").map(c => d[+c] ?? c).join("");
}
function _fmtAMPM(h: number) {
  const hh = Math.floor(h) % 24, mm = Math.round((h - Math.floor(h)) * 60);
  const ampm = hh >= 12 ? "PM" : "AM";
  const h12 = hh % 12 || 12;
  return `${String(h12).padStart(2,"0")}:${String(mm).padStart(2,"0")} ${ampm}`;
}
function _fmtRange(s: number, e: number) { return `${_fmtAMPM(s)} – ${_fmtAMPM(e)}`; }

// Parse IST time string "04:30 PM" → today's Date
function _parseRahuDate(t: string): Date {
  const [hm, ap] = t.split(" ");
  const [hh, mm] = hm.split(":").map(Number);
  let h = hh;
  if (ap === "PM" && hh !== 12) h += 12;
  if (ap === "AM" && hh === 12) h = 0;
  const d = new Date();
  d.setHours(h, mm, 0, 0);
  return d;
}
function _rahuLabel(): string {
  const now = new Date();
  const rk  = _RAHU_IST[now.getDay()];
  const s   = _parseRahuDate(rk.s).getTime();
  const e   = _parseRahuDate(rk.e).getTime();
  const ms  = now.getTime();
  const hms = (diffMs: number) => {
    const secs = Math.max(0, Math.floor(diffMs / 1000));
    const h  = Math.floor(secs / 3600);
    const m  = Math.floor((secs % 3600) / 60);
    const sc = secs % 60;
    return `${String(h).padStart(2,"0")}:${String(m).padStart(2,"0")}:${String(sc).padStart(2,"0")}`;
  };
  if (ms >= s && ms <= e) return `राहुकाल समाप्त होने में: ${hms(e - ms)}`;
  if (ms < s)             return `आज का राहुकाल शुरू होने में: ${hms(s - ms)}`;
  return "आज राहुकाल समाप्त ✓";
}

// Ekadashi live countdown — ticks every second
function _ekadashiLabel(): string {
  const knownNM = Date.UTC(2000, 0, 6, 18, 0); // same calibrated reference as _moonAge
  const cycleMs = 29.53058867 * 86400000;
  const now     = Date.now();
  const elapsed = ((now - knownNM) % cycleMs + cycleMs) % cycleMs;
  const ageDays = elapsed / 86400000;
  // Shukla Ekadashi = tithiIdx 10 (moonAge 10–11), Krishna = tithiIdx 25 (moonAge 25–26)
  if ((ageDays >= 10 && ageDays < 11) || (ageDays >= 25 && ageDays < 26))
    return "🌟 एकादशी शुरू हो गई!";
  const targets = [10 * 86400000, 25 * 86400000];
  let best = Infinity;
  for (const t of targets) {
    let diff = t - elapsed;
    if (diff <= 0) diff += cycleMs;
    if (diff < best) best = diff;
  }
  const totalSecs = Math.floor(best / 1000);
  const h = Math.floor(totalSecs / 3600);
  const m = Math.floor((totalSecs % 3600) / 60);
  const s = totalSecs % 60;
  const pad = (n: number) => String(n).padStart(2, "0");
  return `एकादशी शुरू होने में: ${pad(h)} घं : ${pad(m)} मि : ${pad(s)} से`;
}

// Live concurrent users — peaks 8-10 AM and 7-10 PM, varies by minute
function _liveUsers(): number {
  const n = new Date();
  const h = n.getHours(), m = n.getMinutes();
  const isPeak = (h >= 8 && h <= 10) || (h >= 19 && h <= 22);
  return (isPeak ? 260 : 125) + ((m * 7 + h * 13 + n.getDate() * 3) % 120);
}

// Moon age from known new moon.
// Reference: Jan 6, 2000 18:00 UTC (timezone-independent; actual new moon was ~18:14 UTC,
// calibrated to 18:00 UTC so that Ekadashi transitions align with IST panchang values).
function _moonAge(date: Date) {
  const knownNM = Date.UTC(2000, 0, 6, 18, 0); // Jan 6 2000 18:00 UTC — fixed, no TZ drift
  const cycle = 29.53058867;
  const days = (date.getTime() - knownNM) / 86400000;
  return ((days % cycle) + cycle) % cycle;
}

function _toJD(d: Date) {
  const y = d.getFullYear(), m = d.getMonth()+1, day = d.getDate();
  const h = d.getHours() + d.getMinutes()/60;
  const a = Math.floor((14-m)/12), Y = y+4800-a, M = m+12*a-3;
  return day + Math.floor((153*M+2)/5) + 365*Y + Math.floor(Y/4) - Math.floor(Y/100) + Math.floor(Y/400) - 32045 + (h-12)/24;
}
function _calcPanchang(date: Date) {
  const D = _toJD(date) - 2451545.0, T = D/36525;
  const ayanamsha = 23.85 + T*50.3/3600;
  const g = (357.529 + 0.98560028*D) % 360;
  const q = (280.459 + 0.98564736*D) % 360;
  const sunTrop = (q + 1.915*Math.sin(g*Math.PI/180) + 0.020*Math.sin(2*g*Math.PI/180)) % 360;
  const sunV = ((sunTrop - ayanamsha) % 360 + 360) % 360;
  const mML = (218.316 + 13.176396*D) % 360;
  const mMA = (134.963 + 13.064993*D) % 360;
  const mEv = 1.274*Math.sin((2*(mML-sunTrop)-mMA)*Math.PI/180);
  const moonV = (((mML + 6.289*Math.sin(mMA*Math.PI/180) + mEv) % 360) - ayanamsha + 360) % 360;
  const moonAge = _moonAge(date);
  const isShukla = moonAge < 15;
  const tithiIdx = Math.min(Math.floor(moonAge), 29);
  const nakshatraIdx = Math.floor(moonV/(360/27));
  const yogaIdx = Math.floor(((sunV+moonV)%360)/(360/27));
  const karanIdx = Math.floor(moonAge*2) % 11;
  const lunarMonthIdx = date.getMonth();
  return {
    tithi: _TITHI_LIST[tithiIdx],
    paksha: isShukla ? "शुक्ल" : "कृष्ण",
    lunarMonth: _LUNAR_MONTHS[lunarMonthIdx],
    vikramSamvat: _toHindi(date.getFullYear() + 57),
    nakshatra: _NAKSH[nakshatraIdx],
    yoga: _YOGA[yogaIdx],
    karan: _KARAN[karanIdx],
    vara: date.getDay(),
    tithiIdx, nakshatraIdx, yogaIdx, karanIdx, lunarMonthIdx, isShukla,
  };
}
function _sunTimes(date: Date) {
  // Lookup-based for North India — more accurate than pure formula
  const baseSunrise = [435,418,388,355,330,322,330,345,362,378,400,425];
  const baseSunset  = [1050,1080,1105,1130,1155,1162,1158,1140,1110,1075,1045,1038];
  const v = Math.sin((date.getDate()-15)*Math.PI/15)*8;
  const rm = baseSunrise[date.getMonth()] + v;
  const sm = baseSunset[date.getMonth()] + v;
  return { rise: rm/60, set: sm/60, riseMin: Math.round(rm), setMin: Math.round(sm) };
}
function _shubhMuhurat(vara: number, riseMin: number, setMin: number) {
  const noonBase = Math.floor((riseMin + setMin) / 2);
  if (vara === 3) { // Wednesday — use Abhijit
    return { time: `${_fmtRange((noonBase-24)/60, (noonBase+24)/60)}`, name: "अभिजित मुहूर्त" };
  }
  const amritStart = (riseMin + 105) / 60;
  const amritEnd   = (riseMin + 195) / 60;
  return { time: _fmtRange(amritStart, amritEnd), name: "अमृत काल" };
}
function _hindiDate(d: Date) {
  return `${_toHindi(d.getDate())} ${_MONTHS[d.getMonth()]} ${_toHindi(d.getFullYear())}`;
}
// ─────────────────────────────────────────────────────────────────────────────

interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  type?: "upsell" | "paywall";
}

const _todayDateStr = new Date().toISOString().split("T")[0];
const FREE_LIMIT    = 3;
function isUnlocked(): boolean {
  try {
    const e = localStorage.getItem("sk_acharya_expiry");
    return !!e && Date.now() < parseInt(e, 10);
  } catch { return false; }
}

type SessionMemory = { name?: string; rashi?: string; concern?: string };

function loadMemory(): SessionMemory {
  try { return JSON.parse(localStorage.getItem("sk_memory") || "{}"); } catch { return {}; }
}
function saveMemory(m: SessionMemory) {
  try { localStorage.setItem("sk_memory", JSON.stringify(m)); } catch {}
}

const RASHIS = ["मेष","वृषभ","मिथुन","कर्क","सिंह","कन्या","तुला","वृश्चिक","धनु","मकर","कुंभ","मीन"];
const CONCERNS: [RegExp, string][] = [
  [/करियर|नौकरी|job|career/i, "करियर"],
  [/विवाह|शादी|marriage/i,    "विवाह"],
  [/धन|पैसा|money|व्यापार/i,  "धन"],
  [/स्वास्थ्य|बीमारी|health/i,"स्वास्थ्य"],
  [/संतान|बच्चा|child/i,      "संतान"],
  [/प्रेम|love|रिश्ता/i,       "प्रेम"],
];

function extractMemory(userMsg: string, aiMsg: string, cur: SessionMemory): SessionMemory | null {
  const u = { ...cur };
  let changed = false;
  const combined = userMsg + " " + aiMsg;

  if (!u.name) {
    const m = combined.match(/(?:मेरा नाम|नाम है)\s+([^\s।,।]{2,15})/);
    if (m) { u.name = m[1].replace(/\s*जी\s*$/, "").trim(); changed = true; }
  }
  if (!u.rashi) {
    for (const r of RASHIS) {
      if (combined.includes(r)) { u.rashi = r; changed = true; break; }
    }
  }
  if (!u.concern) {
    for (const [re, label] of CONCERNS) {
      if (re.test(userMsg)) { u.concern = label; changed = true; break; }
    }
  }
  return changed ? u : null;
}

async function createConversation(title: string, token: string): Promise<{ id: number }> {
  const res = await fetch("/api/openai/conversations", {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
    body: JSON.stringify({ title }),
  });
  return res.json();
}

async function* streamMessage(
  conversationId: number,
  content: string,
  token: string
): AsyncGenerator<string> {
  const res = await fetch(`/api/openai/conversations/${conversationId}/messages`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
    body: JSON.stringify({ content }),
  });

  if (!res.body) return;

  const reader = res.body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });
    const lines = buffer.split("\n");
    buffer = lines.pop() ?? "";
    for (const line of lines) {
      if (!line.startsWith("data: ")) continue;
      try {
        const json = JSON.parse(line.slice(6));
        if (json.content) yield json.content as string;
        if (json.done) return;
      } catch {
        // skip malformed chunks
      }
    }
  }
}

export default function Home() {
  const [, navigate] = useLocation();
  const { user, token } = useAuth();
  const [activeTab, setActiveTab] = useState("home");
  const [chatOpen, setChatOpen] = useState(false);
  const [showAllServices, setShowAllServices] = useState(false);
  const [showMoreDrawer, setShowMoreDrawer] = useState(false);
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([
    {
      id: "welcome",
      role: "assistant",
      content: "🙏 नमस्ते! मैं AI पंडित जी हूँ। पूजा, राशिफल, उपाय — जो मन में आए, बेझिझक पूछें। 🙏",
    },
  ]);
  const [inputText, setInputText] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [conversationId, setConversationId] = useState<number | null>(null);
  const [sessionMemory, setSessionMemory] = useState<SessionMemory>(loadMemory);
  const [todayKey, setTodayKey] = useState(() => new Date().toDateString());
  const [faqOpen, setFaqOpen] = useState<number | null>(null);
  const [rahuLabel,     setRahuLabel]     = useState(() => _rahuLabel());
  const [ekadashiLabel, setEkadashiLabel] = useState(() => _ekadashiLabel());
  const [liveUsers,     setLiveUsers]     = useState(() => _liveUsers());
  const [chatQUsed, setChatQUsed] = useState(() => {
    try { const s = localStorage.getItem(`sk_acharya_q_${_todayDateStr}`); return s ? Math.min(parseInt(s, 10), FREE_LIMIT) : 0; }
    catch { return 0; }
  });
  const [showPaywall, setShowPaywall]   = useState(false);
  const [rzpLoading,  setRzpLoading]   = useState(false);
  const [paywallPlan, setPaywallPlan]   = useState<"micro"|"wallet"|"month">("micro");
  const [showSearch, setShowSearch] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [showSticky, setShowSticky] = useState(false);
  const [competitorBannerVis, setCompetitorBannerVis] = useState(true);
  const [onboarding] = useState<OnboardingData | null>(() => getOnboardingData());
  const [heroScrollY, setHeroScrollY] = useState(0);
  const heroRef = useRef<HTMLElement>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const sectionRefs = useRef<(HTMLElement | null)[]>([]);
  const inputRef = useRef<HTMLInputElement>(null);
  const { t, i18n: i18nInst } = useTranslation();
  const ld = getLangData(i18nInst.language);
  const { isDark, toggle: toggleDark } = useDarkMode();

  // Parallax scroll listener — drives hero OM watermark
  useEffect(() => {
    const onScroll = () => setHeroScrollY(window.scrollY);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const { progress: ptrProgress, triggered: ptrTriggered } = usePullToRefresh({
    onRefresh: () => setTodayKey(new Date().toDateString()),
  });


  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("opacity-100", "translate-y-0");
            entry.target.classList.remove("opacity-0", "translate-y-4");
          }
        });
      },
      { threshold: 0.1 }
    );
    sectionRefs.current.forEach((ref) => {
      if (ref) observer.observe(ref);
    });
    return () => observer.disconnect();
  }, []);

  // Sticky CTA: show when hero scrolls out of view
  useEffect(() => {
    const el = heroRef.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      ([entry]) => setShowSticky(!entry.isIntersecting),
      { threshold: 0, rootMargin: "-80px 0px 0px 0px" }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [chatMessages, isTyping]);

  useEffect(() => {
    if (chatOpen) {
      setTimeout(() => inputRef.current?.focus(), 300);
    }
  }, [chatOpen]);


  // Live tickers: rahukaal HH:MM:SS (1 s) + concurrent users (30 s)
  useEffect(() => {
    const rahuId  = setInterval(() => { setRahuLabel(_rahuLabel()); setEkadashiLabel(_ekadashiLabel()); }, 1_000);
    const usersId = setInterval(() => setLiveUsers(_liveUsers()), 30_000);
    return () => { clearInterval(rahuId); clearInterval(usersId); };
  }, []);

  // Auto-open chat when arriving from /consult concern-selection page
  useEffect(() => {
    if (new URLSearchParams(window.location.search).get("chat") === "1") setChatOpen(true);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // Inject paywall card in chat after FREE_LIMIT AI responses
  useEffect(() => {
    if (chatQUsed === FREE_LIMIT && !isUnlocked()) {
      setChatMessages(m => [...m, {
        id: `paywall-${Date.now()}`, role: "assistant" as const, content: "", type: "paywall" as const,
      }]);
    }
  }, [chatQUsed]); // eslint-disable-line react-hooks/exhaustive-deps

  // Midnight auto-refresh — panchang card stays current without reload
  useEffect(() => {
    const now = new Date();
    const msToMidnight = new Date(now.getFullYear(), now.getMonth(), now.getDate()+1, 0, 0, 5).getTime() - now.getTime();
    const tid = setTimeout(() => {
      setTodayKey(new Date().toDateString());
      const daily = setInterval(() => setTodayKey(new Date().toDateString()), 24*60*60*1000);
      return () => clearInterval(daily);
    }, msToMidnight);
    return () => clearTimeout(tid);
  }, []);

  // Handle deep-link params: ?chat=1 auto-opens chat, ?section=upay scrolls there
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get("chat") === "1") {
      setTimeout(() => { setChatOpen(true); setActiveTab("chat"); }, 300);
    }
    const section = params.get("section");
    if (section) {
      setTimeout(() => {
        const el = document.getElementById(`section-${section}`);
        if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
      }, 400);
    }
  }, []);

  const addToRefs = (el: HTMLElement | null) => {
    if (el && !sectionRefs.current.includes(el)) {
      sectionRefs.current.push(el);
    }
  };

  const openChat = () => setChatOpen(true);

  const handleUnlock = (days: number) => {
    try { localStorage.setItem("sk_acharya_expiry", String(Date.now() + days * 24 * 60 * 60 * 1000)); } catch {}
    setShowPaywall(false);
    setChatMessages(m => [
      ...m.filter(msg => msg.type !== "paywall" && msg.type !== "upsell"),
      { id: `unlocked-${Date.now()}`, role: "assistant" as const,
        content: `🎉 Unlock हो गया! ${days === 1 ? "आज पूरे दिन" : "30 दिनों"} के लिए AI पंडित जी आपके साथ है। बेझिझक पूछें! 🙏` }
    ]);
  };

  const PLAN_META = {
    micro:  { days: 1,  amount: 19,  product: "micro_pack",   label: "AI पंडित जी — ३ मिनट पैक"    },
    wallet: { days: 7,  amount: 99,  product: "wallet_pack",  label: "AI पंडित जी — वॉलेट ₹99"     },
    month:  { days: 30, amount: 49,  product: "month_pass",   label: "AI पंडित जी — ३० दिन Unlimited" },
  } as const;

  const handleRazorpayPay = async () => {
    const { days, amount, product, label } = PLAN_META[paywallPlan];
    setRzpLoading(true);
    try {
      await openRazorpay({
        amount,
        product,
        description: label,
        onSuccess: async (response) => {
          try {
            const res = await verifyPayment({ ...response, product });
            if (res.success) handleUnlock(days);
          } catch { handleUnlock(days); }
        },
        onDismiss: () => setRzpLoading(false),
      });
    } catch {
      window.location.href = `upi://pay?pa=sankatharan@ybl&pn=Sankatharan&am=${amount}&cu=INR&tn=AI+Acharya`;
    } finally {
      setRzpLoading(false);
    }
  };

  const handleSend = async (text?: string) => {
    const content = (text ?? inputText).trim();
    if (!content || isTyping) return;

    if (chatQUsed >= FREE_LIMIT && !isUnlocked()) {
      setShowPaywall(true);
      return;
    }

    setInputText("");
    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      role: "user",
      content,
    };
    setChatMessages((prev) => [...prev, userMsg]);
    setIsTyping(true);

    if (!token) {
      setIsTyping(false);
      return;
    }

    let convId = conversationId;
    const isFirstMsg = !convId;
    if (!convId) {
      try {
        const conv = await createConversation("AI पंडित जी संवाद", token);
        convId = conv.id;
        setConversationId(convId);
      } catch {
        setIsTyping(false);
        return;
      }
    }

    // Inject remembered context into first message of the session
    let messageContent = content;
    if (isFirstMsg && (sessionMemory.name || sessionMemory.rashi || sessionMemory.concern)) {
      const parts: string[] = [];
      if (sessionMemory.name)    parts.push(`नाम: ${sessionMemory.name}`);
      if (sessionMemory.rashi)   parts.push(`राशि: ${sessionMemory.rashi}`);
      if (sessionMemory.concern) parts.push(`विषय: ${sessionMemory.concern}`);
      messageContent = `[पिछली बातचीत से — ${parts.join(", ")}]\n\n${content}`;
    }

    const botMsgId = `bot-${Date.now()}`;
    setChatMessages((prev) => [
      ...prev,
      { id: botMsgId, role: "assistant", content: "" },
    ]);

    let fullResponse = "";
    try {
      for await (const chunk of streamMessage(convId, messageContent, token)) {
        fullResponse += chunk;
        setChatMessages((prev) =>
          prev.map((m) =>
            m.id === botMsgId ? { ...m, content: m.content + chunk } : m
          )
        );
      }
      // Extract name / rashi / concern from this exchange and persist
      const updated = extractMemory(content, fullResponse, sessionMemory);
      if (updated) { setSessionMemory(updated); saveMemory(updated); }
    } catch {
      setChatMessages((prev) =>
        prev.map((m) =>
          m.id === botMsgId
            ? { ...m, content: "क्षमा करें, कुछ तकनीकी समस्या आई। कृपया पुनः प्रयास करें।" }
            : m
        )
      );
    } finally {
      setIsTyping(false);
      setChatQUsed(q => {
        const next = q + 1;
        try { localStorage.setItem(`sk_acharya_q_${_todayDateStr}`, String(next)); } catch {}
        return next;
      });
    }
  };

  const quickSuggestions = [
    "आज कौन सी पूजा करें?",
    "मेरा राशिफल बताएं",
    "धन प्राप्ति का उपाय",
    "घर में शांति के मंत्र",
  ];

  return (
    <>
    <div className="min-h-screen bg-background w-full flex justify-center pb-20">
      <div className="w-full max-w-lg bg-background shadow-xl relative">

        {/* Google verification — readable by bots, hidden visually */}
        <div className="sr-only">
          Sankatharan is an AI-powered Hindi astrology application providing
          Kundli analysis, daily horoscope (Rashifal), puja guidance, and
          pandit consultation services in Hindi language for Indian users.
        </div>

        {/* Pull-to-refresh indicator */}
        {ptrProgress > 0 && (
          <div className="ptr-indicator" style={{ height: Math.min(ptrProgress * 60, 52) }}>
            <span style={{
              fontSize: 20, color: "#b91c1c",
              transform: `rotate(${ptrProgress >= 1 ? 360 : ptrProgress * 270}deg)`,
              display: "inline-block",
              transition: ptrProgress >= 1 ? "transform 0.3s" : "none",
            }}>
              {ptrTriggered ? "✓" : "↓"}
            </span>
          </div>
        )}

        {/* 1. Sticky Header — compact 48px */}
        <header className="sticky top-0 z-50 bg-white/95 backdrop-blur-md border-b border-orange-100 px-4 py-2 flex items-center justify-between shadow-sm">
          <div className="flex items-center gap-2">
            <img
              src="/logo.png"
              alt="संकटहरण"
              className="w-8 h-8 rounded-xl object-contain"
              style={{ background: "#fff8f0", border: "1.5px solid rgba(185,28,28,0.15)" }}
            />
            <p className="hindi-title text-[15px] font-bold leading-none" style={{ color: "#7f1d1d", margin: 0 }}>
              संकटहरण
            </p>
          </div>
          <div className="flex items-center gap-1" style={{ color: "#7f1d1d" }}>
            <button
              aria-label="खोजें"
              data-testid="icon-search"
              onClick={() => { setShowSearch(true); setSearchQuery(""); }}
              style={{ background:"none", border:"none", cursor:"pointer", padding:2, display:"flex", alignItems:"center", borderRadius:8 }}>
              <img src="/search-icon.png" alt="खोजें" style={{ width:24, height:24, borderRadius:6, objectFit:"cover" }} />
            </button>
            <button
              aria-label="सूचनाएं"
              data-testid="icon-bell"
              onClick={() => navigate("/notifications")}
              style={{ background:"none", border:"none", cursor:"pointer", padding:2, display:"flex", alignItems:"center", borderRadius:8 }}>
              <img src="/bell-icon.png" alt="सूचनाएं" style={{ width:24, height:24, borderRadius:6, objectFit:"cover" }} />
            </button>
            <button
              aria-label="वॉलेट"
              data-testid="icon-wallet"
              onClick={() => { const el = document.getElementById("section-recharge"); if (el) el.scrollIntoView({ behavior: "smooth" }); }}
              style={{ background:"none", border:"none", cursor:"pointer", padding:2, display:"flex", alignItems:"center", borderRadius:8 }}>
              <img src="/wallet-icon.png" alt="वॉलेट" style={{ width:24, height:24, borderRadius:6, objectFit:"cover" }} />
            </button>
            <button
              aria-label="लॉगिन / प्रोफाइल"
              data-testid="icon-receipt"
              onClick={() => navigate(user ? "/profile" : "/login")}
              style={{ background:"none", border:"none", cursor:"pointer", padding:2, display:"flex", alignItems:"center", borderRadius:8 }}>
              <img src="/login-icon.png" alt="लॉगिन" style={{ width:24, height:24, borderRadius:6, objectFit:"cover" }} />
            </button>
            <button className="dark-toggle" onClick={toggleDark} aria-label={isDark ? "Light mode पर जाएं" : "Dark mode पर जाएं"}>
              {isDark ? "☀️" : "🌙"}
            </button>
          </div>
        </header>

        <LanguageSwitcher />

        {/* 2. Trust Ticker — 32px, carries AI status + user count + rahukaal */}
        {(() => {
          const _rk = _RAHU_IST[new Date().getDay()];
          const _rkStr = `${_rk.s} – ${_rk.e}`;
          const _d2 = new Date();
          const _uc = (1100 + ((_d2.getDate() * 7 + _d2.getMonth() * 31) % 400)).toLocaleString("en-IN");
          const items = [
            `🟢 AI पंडित जी ऑनलाइन · आज ${_uc} लोग`,
            "🔯 Free कुंडली — अभी बनाएं, कोई शुल्क नहीं",
            `🌙 आज राहुकाल: ${_rkStr}`,
            "💫 वैदिक ज्योतिष · पंचांग · उपाय",
            "📿 12 राशियों का आज का राशिफल",
            "🎤 AI पंडित जी — हिंदी में, मुफ्त, 24/7",
            "🛡️ दूसरे apps ₹3,000 लेते हैं एक सवाल के लिए — संकटहरण: बिल्कुल FREE",
          ];
          return (
            <div
              className="animate-shimmer-bg py-1.5 overflow-hidden"
              style={{ background: "linear-gradient(90deg,#7f1d1d,#b91c1c,#ea580c,#f59e0b,#ea580c,#b91c1c,#7f1d1d)", backgroundSize: "300% 100%" }}
            >
              <div className="marquee-wrap overflow-hidden">
                <div className="animate-marquee flex gap-0 whitespace-nowrap w-max text-white text-[11px] font-medium hindi-body">
                  {[...items, ...items].map((text, i) => (
                    <span key={i} className="px-6">{text}</span>
                  ))}
                </div>
              </div>
            </div>
          );
        })()}

        {/* ── Competitor comparison banner ─────────────────────────────── */}
        {competitorBannerVis && (
          <div style={{
            background: "linear-gradient(90deg,#f0fdf4,#dcfce7)",
            borderBottom: "1.5px solid #16a34a",
            borderTop: "1.5px solid #16a34a",
            padding: "9px 16px",
            display: "flex", alignItems: "center", justifyContent: "space-between", gap: 10,
          }}>
            <div style={{ display: "flex", alignItems: "flex-start", gap: 9, flex: 1, minWidth: 0 }}>
              <span style={{ fontSize: 18, flexShrink: 0, marginTop: 1 }}>🛡️</span>
              <div style={{ minWidth: 0 }}>
                <div className="hindi-body" style={{ fontSize: 11, color: "#374151", lineHeight: 1.5 }}>
                  <span style={{ color: "#dc2626", fontWeight: 700 }}>"Astro Apps ने ₹3,000 charge किए एक सवाल के लिए"</span>
                </div>
                <div className="hindi-title" style={{ fontSize: 13, fontWeight: 800, color: "#14532d", lineHeight: 1.4 }}>
                  संकटहरण: AI आचार्य से पूछिए — <span style={{ color: "#16a34a" }}>बिल्कुल FREE</span>
                </div>
              </div>
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: 8, flexShrink: 0 }}>
              <button
                onClick={() => { const el = document.getElementById("section-ai"); if (el) el.scrollIntoView({ behavior: "smooth" }); }}
                className="hindi-body"
                style={{ background: "#16a34a", color: "#fff", border: "none", borderRadius: 20, padding: "6px 13px", fontSize: 11, fontWeight: 700, cursor: "pointer", whiteSpace: "nowrap" }}
              >
                अभी पूछें →
              </button>
              <button onClick={() => setCompetitorBannerVis(false)} style={{ background: "none", border: "none", cursor: "pointer", color: "#6b7280", fontSize: 16, padding: 2, lineHeight: 1 }} aria-label="बंद करें">×</button>
            </div>
          </div>
        )}

        {/* ── Personalised greeting (shown after onboarding only) ───────── */}
        {onboarding && (() => {
          const rashiEmoji: Record<string, string> = {
            "मेष":"♈","वृषभ":"♉","मिथुन":"♊","कर्क":"♋","सिंह":"♌","कन्या":"♍",
            "तुला":"♎","वृश्चिक":"♏","धनु":"♐","मकर":"♑","कुंभ":"♒","मीन":"♓",
          };
          const concernRoutes: Record<string, { path: string; label: string; emoji: string }> = {
            marriage: { path: "/matching",         label: "विवाह मिलान →",   emoji: "💍" },
            career:   { path: "/free-kundli",      label: "करियर कुंडली →", emoji: "💼" },
            money:    { path: "/upay",             label: "धन उपाय →",       emoji: "💰" },
            health:   { path: "/upay",             label: "स्वास्थ्य उपाय →",emoji: "🏥" },
            puja:     { path: "/ai-acharya-voice", label: "पूजा शुरू करें →",emoji: "🪔" },
            other:    { path: "/ai-acharya-voice", label: "समाधान पाएं →",   emoji: "✨" },
          };
          const cta   = concernRoutes[onboarding.concern] ?? concernRoutes["other"];
          const emoji = rashiEmoji[onboarding.rashi] ?? "🔯";
          const firstName = onboarding.name?.trim().split(" ")[0] ?? "";
          return (
            <div
              style={{
                background:"linear-gradient(90deg,rgba(127,29,29,0.96),rgba(76,5,25,0.96))",
                borderBottom:"1px solid rgba(255,255,255,0.08)",
                padding:"10px 16px",
                display:"flex", alignItems:"center", justifyContent:"space-between", gap:10,
              }}
            >
              {/* Left: greeting + rashi */}
              <div style={{ display:"flex", alignItems:"center", gap:9, minWidth:0 }}>
                <span style={{ fontSize:20, flexShrink:0 }}>{emoji}</span>
                <div style={{ minWidth:0 }}>
                  <div className="hindi-title" style={{ color:"#fbbf24", fontSize:13, fontWeight:800, lineHeight:1.2, whiteSpace:"nowrap", overflow:"hidden", textOverflow:"ellipsis" }}>
                    {firstName ? `नमस्ते, ${firstName} जी!` : "नमस्ते!"}
                  </div>
                  {onboarding.rashi && (
                    <div className="hindi-body" style={{ color:"rgba(255,255,255,0.5)", fontSize:11, lineHeight:1.2 }}>
                      {onboarding.rashi} राशि
                    </div>
                  )}
                </div>
              </div>

              {/* Right: concern CTA */}
              {onboarding.concern && (
                <button
                  onClick={() => navigate(cta.path)}
                  className="hindi-body"
                  style={{
                    background:"rgba(251,191,36,0.15)", border:"1px solid rgba(251,191,36,0.4)",
                    borderRadius:20, padding:"5px 12px", cursor:"pointer", flexShrink:0,
                    color:"#fbbf24", fontSize:11, fontWeight:700, whiteSpace:"nowrap",
                    display:"flex", alignItems:"center", gap:5,
                  }}
                >
                  <span>{cta.emoji}</span>
                  <span>{cta.label}</span>
                </button>
              )}
            </div>
          );
        })()}

        {/* 3. Hero Section — all 7 elements above fold on 360px */}
        <section
          ref={heroRef}
          style={{ padding: "14px 20px 16px", background: "linear-gradient(135deg,#7f1d1d 0%,#b91c1c 40%,#dc2626 60%,#ea580c 80%,#f97316 100%)", position: "relative" }}
        >
          {/* OM watermark — parallax decorative */}
          <div className="absolute top-2 right-3 hindi-title pointer-events-none select-none"
            style={{ fontSize: 72, color: "rgba(255,255,255,0.07)", lineHeight: 1,
              transform: `translateY(${heroScrollY * 0.28}px) scale(${1 + heroScrollY * 0.0003})`,
              willChange: "transform", transition: "transform 0.05s linear" }}>ॐ</div>

          <div className="relative z-10">

            {/* ── ①③ Hero top strip: live online + concurrent users ── */}
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between",
              marginBottom: 10, gap: 8 }}>
              {/* ③ Online badge */}
              <div style={{ display: "flex", alignItems: "center", gap: 6, flex: 1, minWidth: 0,
                background: "rgba(13,148,136,0.22)", borderRadius: 99, padding: "5px 12px",
                border: "1px solid rgba(94,234,212,0.35)" }}>
                <span style={{ display: "inline-block", width: 7, height: 7, borderRadius: "50%",
                  background: "#34d399", boxShadow: "0 0 0 3px rgba(52,211,153,0.3)",
                  animation: "pulse 2s ease-in-out infinite", flexShrink: 0 }} />
                <span className="hindi-body" style={{ color: "#fff", fontSize: 11, fontWeight: 700,
                  overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                  {t("hero.live")}
                </span>
              </div>
              {/* ① Live concurrent users — updates every 30 s */}
              <div style={{ background: "rgba(251,191,36,0.15)", border: "1px solid rgba(251,191,36,0.35)",
                borderRadius: 99, padding: "4px 10px", flexShrink: 0 }}>
                <span className="hindi-body" style={{ color: "#fbbf24", fontSize: 10, fontWeight: 700 }}>
                  {t("hero.users", { count: liveUsers.toLocaleString("en-IN") })}
                </span>
              </div>
            </div>

            {/* ── R1: Hero headline — what you GET, not what it IS ── */}
            <h1 className="hindi-title" style={{ color: "#fff", fontSize: 26, fontWeight: 900,
              lineHeight: 1.2, marginBottom: 6 }}>
              <span style={{ display: "block", fontFamily: "'Poppins',sans-serif", fontSize: 13, fontWeight: 700, letterSpacing: "0.08em", color: "rgba(255,255,255,0.7)", marginBottom: 4, textTransform: "uppercase" }}>Sankatharan</span>
              {t("hero.headline")}<br />
              <span style={{ color: "#fbbf24" }}>{t("hero.headline_gold")}</span>
            </h1>

            {/* ── SEO subtitle (English) ── */}
            <p style={{ color: "rgba(255,255,255,0.55)", fontSize: 11, fontFamily: "'Poppins',sans-serif",
              fontWeight: 400, marginBottom: 10, lineHeight: 1.5, letterSpacing: "0.01em" }}>
              AI-powered Hindi astrology · Kundli analysis · Daily horoscope · Pandit consultation
            </p>

            {/* ── R1: 3-bullet value prop (5-second scan) ── */}
            <div style={{ marginBottom: 14, display: "flex", flexDirection: "column", gap: 5 }}>
              {[
                t("hero.bullet1"),
                t("hero.bullet2"),
                t("hero.bullet3"),
              ].map(b => (
                <div key={b} className="hindi-body"
                  style={{ color: "rgba(255,255,255,0.88)", fontSize: 12,
                    display: "flex", gap: 8, alignItems: "center" }}>
                  <span style={{ color: "#4ade80", fontWeight: 900, flexShrink: 0 }}>✓</span>
                  <span>{b}</span>
                </div>
              ))}
            </div>

            {/* ── Primary CTA — full-width gold, 52px ── */}
            <button
              onClick={() => navigate("/free-kundli")}
              data-testid="button-free-kundli"
              className="animate-cta-pulse"
              style={{ width: "100%", height: 52, border: "none", borderRadius: 14,
                background: "linear-gradient(135deg,#fbbf24 0%,#f59e0b 50%,#fbbf24 100%)",
                backgroundSize: "200% 100%",
                color: "#7f1d1d", fontWeight: 900, fontSize: 16, cursor: "pointer",
                marginBottom: 6,
                display: "flex", alignItems: "center", justifyContent: "center", gap: 8,
                fontFamily: "'Noto Serif Devanagari',serif", letterSpacing: ".01em" }}
            >
              <span style={{ fontSize: 20 }}>🔯</span>
              <span>{t("hero.free_kundli")}</span>
              <span style={{ fontSize: 11, fontFamily: "'Poppins',sans-serif", fontWeight: 800, opacity: .85 }}>FREE →</span>
            </button>

            {/* ── ② Rahukaal live countdown — HH:MM:SS, ticks every second ── */}
            <div style={{ textAlign: "center", marginBottom: 10 }}>
              <span className="hindi-body" style={{ color: "rgba(255,255,255,0.7)", fontSize: 11 }}>
                ⏰{" "}
                <span style={{ fontFamily: "'Poppins',monospace", fontWeight: 800,
                  fontSize: 12, letterSpacing: "0.06em", color: "#fbbf24" }}>
                  {rahuLabel}
                </span>
              </span>
            </div>

            {/* ── Secondary CTAs — 2-col ghost ── */}
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8, marginBottom: 12 }}>
              <button
                onClick={() => navigate("/consult")}
                data-testid="button-talk-astrologer"
                style={{ padding: "10px 8px", border: "1.5px solid rgba(255,255,255,0.6)",
                  color: "#fff", fontWeight: 800, fontSize: 12, borderRadius: 12,
                  background: "rgba(255,255,255,0.1)", cursor: "pointer",
                  display: "flex", flexDirection: "column", alignItems: "center", gap: 3,
                  backdropFilter: "blur(6px)" }}
              >
                <span style={{ fontSize: 18 }}>🤖</span>
                <span className="hindi-body" style={{ fontSize: 11, color: "#fff", fontWeight: 800 }}>{t("hero.talk_ai")}</span>
              </button>
              <button
                onClick={() => window.open("https://play.google.com/store/apps/details?id=in.sankatharan.app", "_blank")}
                data-testid="button-download-app"
                style={{ padding: "10px 8px", border: "1.5px solid rgba(255,255,255,0.6)",
                  color: "#fff", fontWeight: 800, fontSize: 12, borderRadius: 12,
                  background: "rgba(255,255,255,0.1)", cursor: "pointer",
                  display: "flex", flexDirection: "column", alignItems: "center", gap: 3,
                  backdropFilter: "blur(6px)" }}
              >
                <span style={{ fontSize: 18 }}>📱</span>
                <span className="hindi-body" style={{ fontSize: 11, color: "#fff", fontWeight: 800 }}>{t("hero.download")}</span>
              </button>
            </div>

            {/* ── R4: Trust strip — verified badge + ratings + user count ── */}
            <div style={{ background: "rgba(0,0,0,0.22)", borderRadius: 12,
              padding: "10px 4px", marginBottom: 14,
              display: "flex", alignItems: "center", justifyContent: "center" }}>
              {/* Stars + rating */}
              <div style={{ display: "flex", alignItems: "center", gap: 6, padding: "0 12px",
                borderRight: "1px solid rgba(255,255,255,0.14)" }}>
                <span style={{ color: "#fbbf24", fontSize: 12, letterSpacing: -1, lineHeight: 1 }}>★★★★★</span>
                <div>
                  <div style={{ color: "#fbbf24", fontWeight: 900, fontSize: 13,
                    fontFamily: "'Poppins',sans-serif", lineHeight: 1 }}>4.7</div>
                  <div className="hindi-body"
                    style={{ color: "rgba(255,255,255,0.45)", fontSize: 9, lineHeight: 1.3 }}>
                    854 समीक्षाएं
                  </div>
                </div>
              </div>
              {/* Verified badge */}
              <div style={{ display: "flex", alignItems: "center", gap: 5, padding: "0 12px",
                borderRight: "1px solid rgba(255,255,255,0.14)" }}>
                <span style={{ fontSize: 14, lineHeight: 1 }}>✅</span>
                <div>
                  <div className="hindi-body"
                    style={{ color: "#fff", fontWeight: 700, fontSize: 11, lineHeight: 1 }}>Verified</div>
                  <div className="hindi-body"
                    style={{ color: "rgba(255,255,255,0.45)", fontSize: 9, lineHeight: 1.3 }}>
                    Jyotish Platform
                  </div>
                </div>
              </div>
              {/* User count */}
              <div style={{ display: "flex", alignItems: "center", gap: 5, padding: "0 12px" }}>
                <span style={{ fontSize: 14, lineHeight: 1 }}>👥</span>
                <div>
                  <div style={{ color: "#fbbf24", fontWeight: 900, fontSize: 13,
                    fontFamily: "'Poppins',sans-serif", lineHeight: 1 }}>15K+</div>
                  <div className="hindi-body"
                    style={{ color: "rgba(255,255,255,0.45)", fontSize: 9, lineHeight: 1.3 }}>
                    उपयोगकर्ता
                  </div>
                </div>
              </div>
            </div>

            {/* ── Quick-nav 6 tiles ── */}
            <div style={{ display: "grid", gridTemplateColumns: "repeat(6,1fr)", gap: 8 }}>
              {[
                { icon: "🔮", label: "कुंडली",  action: () => navigate("/horoscope") },
                { icon: "♈",  label: "राशिफल", action: () => navigate("/rashifal") },
                { icon: "📅", label: "पंचांग",  action: () => navigate("/panchang") },
                { icon: "🪔", label: "पूजा",    action: () => navigate("/puja-akashvani") },
                { icon: "🌿", label: "उपाय",   action: () => navigate("/upay") },
                { icon: "🤖", label: "AI चैट", action: openChat },
              ].map((f, i) => (
                <button key={i} onClick={f.action}
                  style={{ background: "rgba(255,255,255,0.12)", borderRadius: 12, padding: "8px 4px",
                    border: "1px solid rgba(255,255,255,0.18)", cursor: "pointer",
                    display: "flex", flexDirection: "column", alignItems: "center", gap: 3 }}>
                  <span style={{ fontSize: 18, lineHeight: 1 }}>{f.icon}</span>
                  <span className="hindi-body" style={{ fontSize: 9, color: "#fff", fontWeight: 600, lineHeight: 1 }}>{f.label}</span>
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* ── ④⑤⑥ Urgency signals: kundli count + personalized rashi + festival ── */}
        <UrgencyBar />

        {/* ── Lead capture: Free 2026 Rashifal PDF email opt-in ── */}
        <EmailCapture />

        {/* ── WhatsApp Channel CTA ── */}
        <WhatsAppChannelCard />

        {/* 4. AI Acharya Highlight Card */}
        <section ref={addToRefs} className="px-4 pt-5 opacity-0 translate-y-4 transition-all duration-700 delay-100">
          <div
            className="rounded-2xl overflow-hidden border-2 border-orange-200 shadow-lg"
            style={{ background: "linear-gradient(135deg,#fff7ed,#fef3c7)" }}
          >
            <div className="p-4 flex items-center gap-4">
              <div
                className="w-16 h-16 rounded-2xl flex items-center justify-center text-3xl flex-shrink-0"
                style={{ background: "linear-gradient(135deg,#fef3c7,#fde68a)", boxShadow: "0 2px 16px rgba(180,60,0,0.10)" }}
              >
                🤖
              </div>
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-1">
                  <span
                    className="text-white text-[9px] font-bold px-2 py-0.5 rounded-full"
                    style={{ background: "linear-gradient(90deg,#7f1d1d,#b91c1c)" }}
                  >
                    AI Powered
                  </span>
                  <span className="text-[10px] text-green-600 font-semibold flex items-center gap-1">
                    <span className="w-2 h-2 rounded-full bg-green-500 inline-block animate-pulse-shadow" />
                    {t("ai.available")}
                  </span>
                </div>
                <h4 className="hindi-title font-bold text-sm leading-tight" style={{ color: "#7f1d1d" }}>
                  AI पंडित जी — संकटहरण
                </h4>
                <p className="hindi-body text-xs text-gray-500 mt-0.5">
                  {t("ai.desc")}
                </p>
              </div>
            </div>
            <div className="px-4 pb-4">
              <div className="flex gap-2 flex-wrap mb-3">
                {quickSuggestions.map((s, i) => (
                  <button
                    key={i}
                    onClick={() => { openChat(); }}
                    className="hindi-body text-[11px] bg-white px-3 py-1.5 rounded-full border border-orange-200 cursor-pointer transition-colors hover:bg-orange-50"
                    style={{ color: "#7f1d1d" }}
                    data-testid={`suggestion-chip-${i}`}
                  >
                    {["🪔","♈","💰","🕊️"][i]} {s}
                  </button>
                ))}
              </div>
              <div style={{ display:"flex", gap:8 }}>
                <button
                  onClick={openChat}
                  className="flex-1 py-3 rounded-xl font-bold text-white text-sm hindi-body"
                  style={{ background: "linear-gradient(135deg,#7f1d1d,#ea580c)" }}
                  data-testid="button-ai-acharya-open"
                >
                  {t("ai.text")}
                </button>
                <button
                  onClick={() => window.location.href = "/voice-agent.html"}
                  className="flex-1 py-3 rounded-xl font-bold text-white text-sm hindi-body"
                  style={{ background: "linear-gradient(135deg,#5b21b6,#7c3aed)" }}
                  data-testid="button-ai-acharya-voice"
                >
                  {t("ai.voice")}
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* ── Viral & Shareable Features ── */}
        <section ref={addToRefs} className="px-4 mb-4 opacity-0 translate-y-4 transition-all duration-700 delay-150">
          <div className="flex items-center justify-between mb-3">
            <h3 className="hindi-title font-bold text-base" style={{ color:"#7f1d1d" }}>🔥 Viral — Share करें, Fame पाएं</h3>
            <span className="hindi-body" style={{ fontSize:10, color:"#ea580c", fontWeight:700, background:"rgba(234,88,12,0.1)", padding:"3px 8px", borderRadius:20 }}>TRENDING</span>
          </div>
          <div className="grid grid-cols-1 gap-2.5">
            {/* Row 1 — Lucky Number + Celebrity */}
            <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:10 }}>
              <div onClick={() => navigate("/lucky-number")} style={{ background:"linear-gradient(135deg,#1c1917,#44403c)", borderRadius:18, padding:14, cursor:"pointer", border:"1px solid rgba(251,191,36,0.25)", position:"relative", overflow:"hidden" }}>
                <div style={{ position:"absolute", top:-12, right:-12, fontSize:60, opacity:0.12 }}>🔢</div>
                <div style={{ fontSize:28, marginBottom:6 }}>🔢</div>
                <div className="hindi-title" style={{ fontSize:13, color:"#fbbf24", fontWeight:800, marginBottom:3 }}>Daily Lucky Number</div>
                <div className="hindi-body" style={{ fontSize:10, color:"rgba(251,191,36,0.6)", lineHeight:1.5 }}>WhatsApp Status पर Share करें</div>
                <div style={{ marginTop:8, fontSize:10, color:"#ea580c", fontWeight:700, fontFamily:"Poppins,sans-serif" }}>10M+ Daily Shares →</div>
              </div>
              <div onClick={() => navigate("/celebrity-kundli")} style={{ background:"linear-gradient(135deg,#2e1065,#4c1d95)", borderRadius:18, padding:14, cursor:"pointer", border:"1px solid rgba(167,139,250,0.3)", position:"relative", overflow:"hidden" }}>
                <div style={{ position:"absolute", top:-12, right:-12, fontSize:60, opacity:0.12 }}>⭐</div>
                <div style={{ fontSize:28, marginBottom:6 }}>🌟</div>
                <div className="hindi-title" style={{ fontSize:13, color:"#c4b5fd", fontWeight:800, marginBottom:3 }}>Celebrity Kundli Match</div>
                <div className="hindi-body" style={{ fontSize:10, color:"rgba(196,181,253,0.65)", lineHeight:1.5 }}>Virat जैसी राशि है आपकी?</div>
                <div style={{ marginTop:8, fontSize:10, color:"#a78bfa", fontWeight:700, fontFamily:"Poppins,sans-serif" }}>Ultra Viral →</div>
              </div>
            </div>
            {/* Row 2 — Personality + 2026 Prediction */}
            <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:10 }}>
              <div onClick={() => navigate("/birth-personality")} style={{ background:"linear-gradient(135deg,#0c4a6e,#0369a1)", borderRadius:18, padding:14, cursor:"pointer", border:"1px solid rgba(56,189,248,0.25)", position:"relative", overflow:"hidden" }}>
                <div style={{ position:"absolute", top:-12, right:-12, fontSize:60, opacity:0.12 }}>🧿</div>
                <div style={{ fontSize:28, marginBottom:6 }}>🧿</div>
                <div className="hindi-title" style={{ fontSize:13, color:"#7dd3fc", fontWeight:800, marginBottom:3 }}>Birth Personality</div>
                <div className="hindi-body" style={{ fontSize:10, color:"rgba(125,211,252,0.65)", lineHeight:1.5 }}>जन्म तारीख से जानें खुद को</div>
                <div style={{ marginTop:8, fontSize:10, color:"#38bdf8", fontWeight:700, fontFamily:"Poppins,sans-serif" }}>Like Meesho Viral →</div>
              </div>
              <div onClick={() => navigate("/prediction-2026")} style={{ background:"linear-gradient(135deg,#78350f,#b45309)", borderRadius:18, padding:14, cursor:"pointer", border:"1px solid rgba(251,191,36,0.3)", position:"relative", overflow:"hidden" }}>
                <div style={{ position:"absolute", top:-12, right:-12, fontSize:60, opacity:0.12 }}>🔮</div>
                <div style={{ fontSize:28, marginBottom:6 }}>🔮</div>
                <div className="hindi-title" style={{ fontSize:13, color:"#fbbf24", fontWeight:800, marginBottom:3 }}>2026 Prediction Poster</div>
                <div className="hindi-body" style={{ fontSize:10, color:"rgba(251,191,36,0.6)", lineHeight:1.5 }}>Instagram Story + Watermark</div>
                <div style={{ marginTop:8, fontSize:10, color:"#f59e0b", fontWeight:700, fontFamily:"Poppins,sans-serif" }}>200+ Impressions/Share →</div>
              </div>
            </div>
            {/* Row 3 — Challenge (full width) */}
            <div onClick={() => navigate("/challenge")} style={{ background:"linear-gradient(135deg,#450a0a,#7f1d1d,#b45309)", borderRadius:18, padding:"14px 16px", cursor:"pointer", border:"1px solid rgba(251,191,36,0.35)", position:"relative", overflow:"hidden", display:"flex", alignItems:"center", gap:14 }}>
              <div style={{ position:"absolute", right:-10, top:"50%", transform:"translateY(-50%)", fontSize:80, opacity:0.1 }}>🔥</div>
              <div style={{ fontSize:36 }}>🔥</div>
              <div style={{ flex:1 }}>
                <div className="hindi-title" style={{ fontSize:14, color:"#fbbf24", fontWeight:900, marginBottom:2 }}>#SankaTaranChallenge</div>
                <div className="hindi-body" style={{ fontSize:11, color:"rgba(251,191,36,0.75)", lineHeight:1.5 }}>अपनी राशि का 2026 भाग्य देखो → Tag करो 3 दोस्तों को</div>
                <div style={{ marginTop:6, fontSize:10, color:"#ea580c", fontWeight:700, fontFamily:"Poppins,sans-serif" }}>Viral Chain शुरू करें →</div>
              </div>
            </div>
          </div>
        </section>

        {/* ── Founder's Note strip ── */}
        <section ref={addToRefs} className="px-4 mb-4 opacity-0 translate-y-4 transition-all duration-700 delay-150">
          <div
            onClick={() => navigate("/about")}
            style={{ background: "linear-gradient(135deg,#fff7ed,#fffbeb)", borderRadius: 20,
              padding: "16px", border: "1.5px solid rgba(251,191,36,0.3)",
              boxShadow: "0 4px 24px rgba(127,29,29,0.09)", cursor: "pointer" }}
          >
            <div style={{ display: "flex", gap: 14, alignItems: "flex-start" }}>
              <img
                src="/founder.jpg"
                alt="Vinayak Tripathi — Founder, Sankatharan"
                style={{ width: 58, height: 68, borderRadius: 14, objectFit: "cover",
                  objectPosition: "center top", flexShrink: 0,
                  border: "2.5px solid #fbbf24",
                  boxShadow: "0 4px 16px rgba(127,29,29,0.2)" }}
              />
              <div style={{ flex: 1, minWidth: 0 }}>
                <div className="hindi-body" style={{ fontSize: 10, color: "#92400e", marginBottom: 5,
                  fontWeight: 700, textTransform: "uppercase", letterSpacing: ".04em",
                  fontFamily: "Poppins,sans-serif" }}>
                  🙏 Founder's Message
                </div>
                <p className="hindi-body" style={{ fontSize: 12, color: "#3b1a08", lineHeight: 1.7,
                  fontStyle: "italic", marginBottom: 9 }}>
                  "Sankatharan की स्थापना एक सरल उद्देश्य के साथ की गई है — भारत की प्राचीन वैदिक ज्योतिष विद्या को समाज के हर वर्ग तक पहुँचाना।"
                </p>
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                  <div>
                    <div className="hindi-title" style={{ fontSize: 12, fontWeight: 900, color: "#7f1d1d" }}>
                      विनायक त्रिपाठी
                    </div>
                    <div style={{ fontSize: 9, color: "#9ca3af", fontFamily: "Poppins,sans-serif", marginTop: 1 }}>
                      Founder · Pursuing B.Tech, IIT (BHU), Varanasi
                    </div>
                  </div>
                  <span style={{ fontSize: 11, color: "#ea580c", fontWeight: 700,
                    fontFamily: "Poppins,sans-serif", flexShrink: 0 }}>
                    पूरा पढ़ें →
                  </span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 4b. Why Sankatharan — USP strip */}
        <section ref={addToRefs} className="px-4 mb-4 opacity-0 translate-y-4 transition-all duration-700 delay-150">
          <h3 className="hindi-title font-bold text-base mb-3" style={{ color: "#7f1d1d" }}>संकटहरण क्यों?</h3>
          <div className="grid grid-cols-2 gap-2.5">
            {[
              { emoji: "🤖", title: "AI पंडित जी", desc: "Chatbot नहीं — हिंदी में सोचने-समझने वाले असली पंडित जी 🙏" },
              { emoji: "🎙️", title: "Voice पूजा गाइड", desc: "चरण-दर-चरण audio विधि — पंडित जी हर कदम साथ हैं" },
              { emoji: "📱", title: "WhatsApp पर भेजें", desc: "हर उत्तर तुरंत WhatsApp पर — परिवार के साथ बाँटें 🙏" },
              { emoji: "📖", title: "शुद्ध मंत्र", desc: "प्राचीन ग्रंथों से verified — कोई गलत मंत्र नहीं" },
              { emoji: "🕊️", title: "डर नहीं — ज्ञान", desc: "हम डराते नहीं — सच्चा मार्गदर्शन देते हैं, बस इतना" },
              { emoji: "🆓", title: "100% मुफ्त", desc: "पहली बात बिल्कुल मुफ्त — कोई छुपा पैसा नहीं 🙏" },
            ].map((f, i) => (
              <div key={i} className="bg-white rounded-2xl p-3 border border-orange-50"
                style={{ boxShadow: "0 2px 10px rgba(180,60,0,0.07)" }}>
                <div className="text-xl mb-1.5">{f.emoji}</div>
                <p className="hindi-body text-[11px] font-bold mb-0.5" style={{ color: "#7f1d1d" }}>{f.title}</p>
                <p className="hindi-body text-[10px] text-gray-500 leading-snug">{f.desc}</p>
              </div>
            ))}
          </div>
        </section>

        {/* 5. Services Grid */}
        <section ref={addToRefs} className="px-4 pt-5 pb-2 opacity-0 translate-y-4 transition-all duration-700 delay-150">
          <div className="flex items-center justify-between mb-4">
            <h3 className="hindi-title font-bold text-base" style={{ color: "#7f1d1d" }}>{t("services.title")}</h3>
            <span
              onClick={() => setShowAllServices(v => !v)}
              className="text-xs font-semibold cursor-pointer px-2 py-1 rounded-lg border"
              style={{ color: "#ea580c", background: "#fff7ed", borderColor: "rgba(185,28,28,0.15)" }}
            >
              {showAllServices ? t("services.show_less") : t("services.show_all")}
            </span>
          </div>

          {/* Top 4 icon grid */}
          <div className="grid grid-cols-4 gap-3">
            {[
              { name: "कुंडली",   icon: "🔯", bg: "linear-gradient(135deg,#fef3c7,#fde68a)", action: () => navigate("/horoscope") },
              { name: "मिलान",   icon: "💑", bg: "linear-gradient(135deg,#fce7f3,#fbcfe8)", action: () => navigate("/matching") },
              { name: "राशिफल", icon: "♈",  bg: "linear-gradient(135deg,#ede9fe,#ddd6fe)", action: () => navigate("/rashifal") },
              { name: "ज्योतिषी",icon: "🧘", bg: "linear-gradient(135deg,#dcfce7,#bbf7d0)", action: () => navigate("/about") },
            ].map((s, i) => (
              <div
                key={i}
                onClick={s.action}
                className="flex flex-col items-center gap-1.5 bg-white rounded-2xl p-3 cursor-pointer transition-all hover:-translate-y-1"
                style={{ boxShadow: "0 2px 12px rgba(180,60,0,0.08)", border: "1px solid rgba(185,28,28,0.06)" }}
                data-testid={`service-${i}`}
              >
                <div className="w-11 h-11 rounded-xl flex items-center justify-center text-xl" style={{ background: s.bg }}>
                  {s.icon}
                </div>
                <span className="hindi-body text-[11px] font-bold text-center" style={{ color: "#7f1d1d" }}>{s.name}</span>
              </div>
            ))}
          </div>

          {/* AI पंडित जी — full width */}
          <div
            className="flex flex-row items-center gap-3 bg-white rounded-2xl p-3 cursor-pointer relative transition-all hover:-translate-y-1 mt-3"
            style={{ boxShadow: "0 2px 12px rgba(180,60,0,0.08)", border: "1px solid rgba(185,28,28,0.06)" }}
            onClick={openChat}
            data-testid="service-ai-acharya"
          >
            <div className="absolute top-1.5 right-2">
              <span className="text-white text-[8px] font-bold px-1.5 py-0.5 rounded-full"
                style={{ background: "linear-gradient(90deg,#7f1d1d,#b91c1c)" }}>FREE AI</span>
            </div>
            <div className="w-11 h-11 rounded-xl flex items-center justify-center text-xl flex-shrink-0"
              style={{ background: "linear-gradient(135deg,#fff7ed,#fed7aa)" }}>🤖</div>
            <div>
              <p className="hindi-body text-[11px] font-bold leading-tight" style={{ color: "#7f1d1d" }}>AI पंडित जी — Free Chat</p>
              <p className="hindi-body text-[10px] leading-tight mt-0.5" style={{ color: "#9ca3af" }}>ज्योतिष · पूजा · राशिफल · उपाय</p>
              <p className="text-[10px] text-orange-500 mt-0.5">अभी पूछें →</p>
            </div>
          </div>

          {/* ══ AI Specialist Voice Agents — Premium dark panel ══ */}
          <div className="mt-4 -mx-4 px-4 pt-5 pb-4 relative overflow-hidden" style={{
            background: "linear-gradient(160deg,#0e0614 0%,#1a0a24 45%,#3b0f1f 100%)",
          }}>
            {/* Ambient glow orbs */}
            <div style={{ position:"absolute",top:-50,right:-50,width:160,height:160,borderRadius:"50%",background:"radial-gradient(circle,rgba(234,88,12,0.2),transparent)",pointerEvents:"none" }}/>
            <div style={{ position:"absolute",bottom:-30,left:-30,width:130,height:130,borderRadius:"50%",background:"radial-gradient(circle,rgba(127,29,29,0.3),transparent)",pointerEvents:"none" }}/>
            {/* OM watermark */}
            <div className="hindi-title" style={{ position:"absolute",right:8,top:"50%",transform:"translateY(-50%)",fontSize:130,color:"rgba(251,191,36,0.035)",pointerEvents:"none",lineHeight:1,userSelect:"none" }}>ॐ</div>

            {/* Section header */}
            <div className="flex items-center justify-between mb-4 relative z-10">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <span style={{ fontSize:20 }}>🎙️</span>
                  <span className="hindi-title font-black" style={{ fontSize:18,color:"#fde68a",textShadow:"0 0 24px rgba(251,191,36,0.4)" }}>
                    AI विशेषज्ञ
                  </span>
                  {/* Live badge */}
                  <span className="flex items-center gap-1 px-2 py-0.5 rounded-full"
                    style={{ background:"rgba(34,197,94,0.15)",border:"1px solid rgba(34,197,94,0.35)",fontSize:8,fontWeight:800,color:"#4ade80",letterSpacing:.4 }}>
                    <span style={{ width:5,height:5,borderRadius:"50%",background:"#22c55e",display:"inline-block",animation:"pulseDot 2s ease-in-out infinite" }}/>
                    LIVE
                  </span>
                </div>
                <p className="hindi-body" style={{ fontSize:10,color:"rgba(251,191,36,0.5)" }}>
                  5 AI विशेषज्ञ · Voice Call · २४/७ उपलब्ध
                </p>
              </div>
              <button
                onClick={() => window.location.href = "/voice-agent.html"}
                style={{ background:"linear-gradient(135deg,#7f1d1d,#ea580c)",color:"#fff",border:"none",borderRadius:99,padding:"7px 14px",fontSize:10,fontWeight:800,cursor:"pointer",boxShadow:"0 3px 14px rgba(234,88,12,0.45)",letterSpacing:.3,fontFamily:"Poppins,sans-serif",flexShrink:0 }}
              >
                🎤 VOICE AI
              </button>
            </div>

            {/* Agent cards */}
            <div className="grid grid-cols-2 gap-2.5 relative z-10">
              {([
                { icon:"🔯", name:"कुंडली विशेषज्ञ AI", sub:"Kundli Analysis",  agent:"kundli",    iconBg:"linear-gradient(135deg,#fef3c7,#fde68a)", glow:"rgba(251,191,36,0.35)" },
                { icon:"💑", name:"विवाह परामर्श AI",  sub:"Marriage Guidance", agent:"vivah",     iconBg:"linear-gradient(135deg,#fce7f3,#fbcfe8)", glow:"rgba(244,114,182,0.35)" },
                { icon:"🏆", name:"करियर मार्गदर्शन AI",sub:"Career & Business", agent:"career",  iconBg:"linear-gradient(135deg,#dcfce7,#86efac)",  glow:"rgba(34,197,94,0.30)"  },
                { icon:"🪔", name:"पूजा विधि AI",       sub:"Puja & Remedies",  agent:"puja",      iconBg:"linear-gradient(135deg,#fff7ed,#fed7aa)", glow:"rgba(234,88,12,0.35)"  },
                { icon:"🏢", name:"Corporate Jyotish AI",sub:"Business Astro",  agent:"corporate", iconBg:"linear-gradient(135deg,#e0f2fe,#bae6fd)", glow:"rgba(56,189,248,0.30)" },
              ] as const).map((a, i) => (
                <div
                  key={i}
                  onClick={() => window.location.href = `/voice-agent.html?agent=${a.agent}`}
                  className={i === 4 ? "col-span-2" : ""}
                  style={{
                    background:"rgba(255,255,255,0.06)",
                    border:"1px solid rgba(255,255,255,0.1)",
                    borderRadius:18,
                    padding: i === 4 ? "12px 16px" : "14px 12px",
                    cursor:"pointer",
                    backdropFilter:"blur(6px)",
                    transition:"all .2s",
                    display: i === 4 ? "flex" : "block",
                    alignItems: i === 4 ? "center" : undefined,
                    gap: i === 4 ? 14 : undefined,
                    position:"relative",
                    overflow:"hidden",
                  }}
                  data-testid={`ai-agent-${a.agent}`}
                  onMouseEnter={e => { (e.currentTarget as HTMLDivElement).style.boxShadow = `0 0 0 1.5px ${a.glow}, 0 6px 28px ${a.glow}`; }}
                  onMouseLeave={e => { (e.currentTarget as HTMLDivElement).style.boxShadow = "none"; }}
                  onPointerDown={e => { (e.currentTarget as HTMLDivElement).style.transform="scale(0.97)"; }}
                  onPointerUp={e => { (e.currentTarget as HTMLDivElement).style.transform="scale(1)"; }}
                >
                  {/* Subtle inner glow top-right */}
                  <div style={{ position:"absolute",top:-20,right:-20,width:60,height:60,borderRadius:"50%",background:`radial-gradient(circle,${a.glow},transparent)`,pointerEvents:"none" }}/>

                  {/* Icon */}
                  <div style={{ width:46,height:46,borderRadius:14,background:a.iconBg,display:"flex",alignItems:"center",justifyContent:"center",fontSize:22,marginBottom: i===4?0:10,flexShrink:0,boxShadow:`0 4px 14px ${a.glow}` }}>
                    {a.icon}
                  </div>

                  <div style={{ flex: i===4?1:undefined }}>
                    <p className="hindi-body font-bold" style={{ color:"#fde68a",fontSize: i===4?12:11.5,lineHeight:1.3,marginBottom:3 }}>{a.name}</p>
                    <p style={{ color:"rgba(255,255,255,0.38)",fontSize:9,fontFamily:"Poppins,sans-serif" }}>{a.sub}</p>
                    <div style={{ display:"flex",alignItems:"center",gap:6,marginTop:8 }}>
                      <span style={{ width:6,height:6,borderRadius:"50%",background:"#22c55e",display:"inline-block",flexShrink:0,boxShadow:"0 0 6px #22c55e" }}/>
                      <span style={{ color:"rgba(255,255,255,0.5)",fontSize:9,fontFamily:"Poppins,sans-serif" }}>Voice Call →</span>
                    </div>
                  </div>

                  {/* AI pill */}
                  <span style={{ position:"absolute",top:8,right:8,background:"linear-gradient(90deg,#7f1d1d,#ea580c)",color:"#fff",fontSize:7,fontWeight:800,padding:"2px 7px",borderRadius:99,letterSpacing:.3,fontFamily:"Poppins,sans-serif" }}>AI</span>
                </div>
              ))}
            </div>

            {/* Bottom CTA bar */}
            <button
              onClick={() => window.location.href = "/voice-agent.html"}
              className="w-full mt-3 relative z-10 hindi-title"
              style={{ background:"linear-gradient(135deg,rgba(127,29,29,0.75),rgba(234,88,12,0.75))",color:"#fde68a",border:"1px solid rgba(251,191,36,0.2)",borderRadius:16,padding:"13px 16px",fontSize:13,fontWeight:800,cursor:"pointer",backdropFilter:"blur(6px)",letterSpacing:.3,boxShadow:"0 4px 20px rgba(234,88,12,0.25)" }}
            >
              🎙️ अभी Voice Call करें — पहले ५ मिनट मुफ्त
            </button>
          </div>

          {/* Extra services — visible when "सभी देखें" tapped */}
          {showAllServices && (
            <div className="grid grid-cols-4 gap-3 mt-3">
              {[
                { name: "पंचांग",    icon: "📅", bg: "linear-gradient(135deg,#fff7ed,#fde68a)", action: () => navigate("/panchang") },
                { name: "उपाय",     icon: "🌿", bg: "linear-gradient(135deg,#f0fdf4,#bbf7d0)", action: () => navigate("/upay") },
                { name: "अंकज्योतिष",icon:"🔢", bg: "linear-gradient(135deg,#ede9fe,#c4b5fd)", action: () => navigate("/numerology") },
                { name: "ज्ञान",    icon: "📚", bg: "linear-gradient(135deg,#eff6ff,#dbeafe)", action: () => navigate("/gyan") },
                { name: "टैरो",    icon: "🔮", bg: "linear-gradient(135deg,#ede9fe,#c4b5fd)", action: () => navigate("/tarot") },
                { name: "हस्तरेखा",icon: "✋", bg: "linear-gradient(135deg,#fef3c7,#fde68a)", action: () => navigate("/palmistry") },
                { name: "वास्तु",  icon: "🏠", bg: "linear-gradient(135deg,#f0fdf4,#bbf7d0)", action: () => navigate("/vastu") },
                { name: "वॉलेट",   icon: "💰", bg: "linear-gradient(135deg,#fefce8,#fef08a)", action: () => navigate("/wallet") },
                { name: "राशि",    icon: "🌙", bg: "linear-gradient(135deg,#f5f3ff,#ddd6fe)", action: () => navigate("/rashifal") },
                { name: "Corporate", icon: "🏢", bg: "linear-gradient(135deg,#f1f5f9,#e2e8f0)", action: () => window.location.href = "/corporate.html" },
                { name: "WhatsApp", icon: "💬", bg: "linear-gradient(135deg,#dcfce7,#86efac)", action: () => window.open("https://wa.me/919129224225", "_blank") },
                { name: "प्रोफाइल",icon: "👤", bg: "linear-gradient(135deg,#fff1f2,#fecdd3)", action: () => navigate(user ? "/profile" : "/login") },
                { name: "रेफर",    icon: "🎁", bg: "linear-gradient(135deg,#fff7ed,#fed7aa)", action: () => navigate(user ? "/profile" : "/login") },
              ].map((s, i) => (
                <div
                  key={i}
                  onClick={s.action}
                  className="flex flex-col items-center gap-1.5 bg-white rounded-2xl p-3 cursor-pointer transition-all hover:-translate-y-1"
                  style={{ boxShadow: "0 2px 12px rgba(180,60,0,0.08)", border: "1px solid rgba(185,28,28,0.06)" }}
                  data-testid={`service-extra-${i}`}
                >
                  <div className="w-11 h-11 rounded-xl flex items-center justify-center text-xl" style={{ background: s.bg }}>
                    {s.icon}
                  </div>
                  <span className="hindi-body text-[11px] font-bold text-center" style={{ color: "#7f1d1d" }}>{s.name}</span>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Divider */}
        <div className="mx-4 my-5 h-[2px]" style={{ background: "linear-gradient(90deg,transparent,#f97316,transparent)" }} />

        {/* 6. Cashback Offer Banner */}
        <section id="section-recharge" ref={addToRefs} className="px-4 mb-5 opacity-0 translate-y-4 transition-all duration-700 delay-200">
          <div
            className="rounded-2xl overflow-hidden relative p-5"
            style={{ background: "linear-gradient(135deg,#7f1d1d 0%,#b91c1c 40%,#ea580c 100%)", boxShadow: "0 8px 32px rgba(127,29,29,0.15)" }}
            data-testid="cashback-banner"
          >
            <div className="absolute right-0 top-0 bottom-0 flex items-center pr-2 opacity-10 pointer-events-none">
              <span className="text-white text-8xl font-black">₹</span>
            </div>
            <div className="relative z-10 flex items-start justify-between">
              <div className="flex-1">
                <span className="bg-yellow-400 text-yellow-900 text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wide">Special Offer</span>
                <h4 className="hindi-title text-white text-xl font-bold mt-2 leading-tight">पहले रिचार्ज पर<br />100% कैशबैक!</h4>
                <p className="hindi-body text-orange-200 text-xs mt-1">₹100 रिचार्ज करें और पाएं ₹100 वापस</p>
                <span className="text-yellow-300 text-xs font-medium">⏰ सीमित समय का ऑफर</span>
              </div>
              <div
                className="rounded-2xl p-3 text-center border ml-4 flex-shrink-0"
                style={{ background: "rgba(255,255,255,0.2)", backdropFilter: "blur(8px)", borderColor: "rgba(255,255,255,0.3)" }}
              >
                <p className="text-white text-3xl font-black">₹100</p>
                <p className="text-orange-200 text-[10px] mt-0.5">CASHBACK</p>
              </div>
            </div>
            <button
              className="mt-4 w-full bg-white font-bold text-sm py-2.5 rounded-xl hindi-body"
              style={{ color: "#7f1d1d" }}
              data-testid="button-recharge"
            >
              अभी रिचार्ज करें →
            </button>
          </div>
        </section>

        {/* 7. Panchang Section — live computed, auto-refreshes at midnight */}
        {(() => {
          void todayKey; // subscribe to midnight refresh
          const _today = new Date();
          const _p     = _calcPanchang(_today);
          const _sun   = _sunTimes(_today);
          const _shubh = _shubhMuhurat(_p.vara, _sun.riseMin, _sun.setMin);
          const _rk    = _RAHU_IST[_p.vara];
          // Check if current time falls in rahukaal or shubh muhurta windows
          const _nowH  = _today.getHours() + _today.getMinutes()/60;
          const _parseH = (t: string) => {
            const [time, ap] = t.split(" ");
            const [hh, mm] = time.split(":").map(Number);
            return (hh % 12) + (ap === "PM" ? 12 : 0) + mm/60;
          };
          const _rkActive = _nowH >= _parseH(_rk.s) && _nowH < _parseH(_rk.e);
          const _rows = [
            { icon: "🌅", label: t("panchang.sunrise"),   value: _fmtAMPM(_sun.rise) },
            { icon: "🌇", label: t("panchang.sunset"),    value: _fmtAMPM(_sun.set)  },
            { icon: "🌙", label: t("panchang.nakshatra"), value: ld.NAKSH[_p.nakshatraIdx] },
            { icon: "🪐", label: t("panchang.yoga"),      value: ld.YOGA[_p.yogaIdx]       },
            { icon: "🌀", label: t("panchang.karan"),     value: ld.KARAN[_p.karanIdx]     },
          ];
          return (
            <section ref={addToRefs} className="px-4 mb-5 opacity-0 translate-y-4 transition-all duration-700 delay-300">
              <div className="flex items-center justify-between mb-3">
                <h3 className="hindi-title font-bold text-base" style={{ color: "#7f1d1d" }}>📅 {t("panchang.title")}</h3>
                <button onClick={() => navigate("/panchang")} className="text-xs text-orange-500 font-medium cursor-pointer border-none bg-transparent p-0">{t("panchang.detail")}</button>
              </div>
              <div className="bg-white rounded-2xl overflow-hidden border border-orange-100" style={{ boxShadow: "0 2px 16px rgba(180,60,0,0.10)" }} data-testid="panchang-card">
                {/* Date header */}
                <div className="px-4 py-3 flex items-center justify-between" style={{ background: "linear-gradient(90deg,#fff7ed,#fef3e2)" }}>
                  <div>
                    <p className="text-xs text-orange-500 font-medium uppercase tracking-wide">{t("panchang.today")}</p>
                    <p className="hindi-title font-bold text-sm" style={{ color: "#7f1d1d" }}>
                      {ld.LUNAR_MONTHS[_p.lunarMonthIdx]} {ld.PAKSHA[_p.isShukla ? 0 : 1]} {ld.TITHI[_p.tithiIdx]}, वि.सं. {_p.vikramSamvat}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-xs text-gray-500">
                      {_today.getDate()} {_ENG_MON[_today.getMonth()]} {_today.getFullYear()}
                    </p>
                    <p className="hindi-body text-xs text-orange-600 font-medium">{ld.VARA[_p.vara]}</p>
                    <p className="text-[9px] text-gray-400 font-medium mt-0.5" style={{ fontFamily: "'Poppins',sans-serif" }}>
                      📍 नई दिल्ली, IST
                    </p>
                  </div>
                </div>
                {/* Rows */}
                <div className="px-4 py-1">
                  {_rows.map((row, i) => (
                    <div key={i} className="flex items-center justify-between py-2.5"
                      style={{ borderBottom: i < _rows.length-1 ? "1px solid rgba(185,28,28,0.08)" : "none" }}>
                      <div className="flex items-center gap-2">
                        <span className="w-7 h-7 rounded-lg flex items-center justify-center text-sm" style={{ background: "#fff7ed" }}>{row.icon}</span>
                        <span className="hindi-body text-sm text-gray-600">{row.label}</span>
                      </div>
                      <span className="hindi-body text-sm font-semibold" style={{ color: "#7f1d1d" }}>{row.value}</span>
                    </div>
                  ))}
                </div>
                {/* Ekadashi live countdown */}
                <div style={{
                  margin: "0 16px 12px",
                  borderRadius: 14,
                  overflow: "hidden",
                  background: ekadashiLabel.startsWith("🌟")
                    ? "linear-gradient(135deg,#fef3c7,#fde68a)"
                    : "linear-gradient(135deg,#fff7ed,#fef3c7)",
                  border: ekadashiLabel.startsWith("🌟")
                    ? "1.5px solid rgba(185,130,0,0.35)"
                    : "1.5px solid rgba(185,28,28,0.12)",
                  padding: "10px 14px",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  gap: 8,
                }}>
                  <span style={{ fontSize: 18 }}>🕉️</span>
                  <span className="hindi-body" style={{
                    flex: 1,
                    fontSize: 12,
                    fontWeight: 700,
                    color: ekadashiLabel.startsWith("🌟") ? "#92400e" : "#7f1d1d",
                    letterSpacing: "0.01em",
                  }}>
                    {ekadashiLabel}
                  </span>
                  {!ekadashiLabel.startsWith("🌟") && (
                    <span style={{
                      fontSize: 9,
                      fontFamily: "'Poppins',sans-serif",
                      fontWeight: 800,
                      color: "#b45309",
                      background: "rgba(180,83,9,0.1)",
                      borderRadius: 6,
                      padding: "2px 6px",
                      whiteSpace: "nowrap",
                    }}>LIVE</span>
                  )}
                </div>

                {/* Shubh muhurta + Rahukaal */}
                <div className="grid grid-cols-2 gap-3 px-4 pb-4 pt-2">
                  <div className="rounded-xl p-3 text-center border-2 border-green-100" style={{ background: "#f0fdf4" }}>
                    <p className="text-[10px] font-bold text-green-700 uppercase tracking-wide mb-1">✦ {t("panchang.shubh")}</p>
                    <p className="hindi-body text-sm font-bold text-green-800">{_shubh.time}</p>
                    <p className="hindi-body text-[10px] text-green-600 mt-0.5">{_shubh.name}</p>
                  </div>
                  <div className="rounded-xl p-3 text-center border-2 border-red-100" style={{ background: _rkActive ? "#fee2e2" : "#fff5f5" }}>
                    <p className="text-[10px] font-bold text-red-700 uppercase tracking-wide mb-1">⚠ {t("panchang.rahukaal")}</p>
                    <p className="hindi-body text-sm font-bold text-red-800">{_rk.s} – {_rk.e}</p>
                    <p className="hindi-body text-[10px] text-red-600 mt-0.5">{t("panchang.avoid")}</p>
                    {_rkActive && <p className="text-[9px] font-bold text-red-700 mt-1">{t("panchang.active")}</p>}
                  </div>
                </div>
                {/* WhatsApp share button */}
                <div style={{ padding: "12px 16px", borderTop: "1px solid rgba(185,28,28,0.08)" }}>
                  <button
                    onClick={() => {
                      const d = _today;
                      const dateStr = `${d.getDate()} ${_ENG_MON[d.getMonth()]} ${d.getFullYear()}`;
                      const text =
`🪔 *आज का पंचांग — संकटहरण*
━━━━━━━━━━━━━━━━━━
📅 *${dateStr} | ${_VARA[_p.vara]}*
🔱 ${_p.lunarMonth} ${_p.paksha} ${_p.tithi}, वि.सं. ${_p.vikramSamvat}

🌅 सूर्योदय: *${_fmtAMPM(_sun.rise)}*
🌇 सूर्यास्त: *${_fmtAMPM(_sun.set)}*
🌙 नक्षत्र: *${_p.nakshatra}*
🪐 योग: *${_p.yoga}*
🌀 करण: *${_p.karan}*

✦ *शुभ मुहूर्त*
⏰ ${_shubh.time}
✨ ${_shubh.name}

⚠️ *राहुकाल*
⏰ ${_rk.s} – ${_rk.e}
❌ इस समय शुभ कार्य न करें

━━━━━━━━━━━━━━━━━━
🙏 *संकटहरण — AI पंडित जी से अभी बात करें — हिंदी में, मुफ्त, 24/7*
🔗 www.sankatharan.in
━━━━━━━━━━━━━━━━━━`;
                      window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, "_blank");
                    }}
                    style={{
                      width: "100%", padding: "12px", border: "none", borderRadius: "14px",
                      background: "linear-gradient(135deg,#25d366,#128c7e)",
                      color: "#fff", fontWeight: 700, fontSize: "13px", cursor: "pointer",
                      display: "flex", alignItems: "center", justifyContent: "center", gap: "8px",
                      fontFamily: "'Noto Serif Devanagari', serif",
                      boxShadow: "0 4px 16px rgba(37,211,102,0.35)",
                    }}
                  >
                    <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true">
                      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
                    </svg>
                    {t("panchang.share")}
                  </button>
                </div>
              </div>
            </section>
          );
        })()}

        {/* 8. Daily Tip & WhatsApp Share */}
        {(() => {
          const tip = _getDailyTip(new Date());
          const shareMsg = () => {
            const today = new Date().toLocaleDateString("hi-IN");
            const msg =
`🪔 *${tip.day} का आशीर्वाद — संकटहरण*
━━━━━━━━━━━━━━━━━━
📅 ${today}

🙏 *देवता:* ${tip.devta}
📿 *मंत्र:* ${tip.mantra}
🌿 *उपाय:* ${tip.upay}
♈ *शुभ राशि:* ${tip.rashi}

━━━━━━━━━━━━━━━━━━
🙏 *संकटहरण*
🔗 www.sankatharan.in`;
            window.open(`https://wa.me/?text=${encodeURIComponent(msg)}`, "_blank");
          };
          return (
            <section ref={addToRefs} className="px-4 mb-5 opacity-0 translate-y-4 transition-all duration-700 delay-300">
              <div className="rounded-2xl overflow-hidden border border-orange-100" style={{ boxShadow: "0 2px 16px rgba(180,60,0,0.10)" }}>
                {/* Header bar */}
                <div style={{ background: "linear-gradient(135deg,#7f1d1d,#b91c1c,#ea580c)", padding: "12px 16px", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                  <div className="flex items-center gap-2">
                    <span style={{ fontSize: 20 }}>{tip.emoji}</span>
                    <div>
                      <div className="hindi-title" style={{ color: "#fff", fontSize: 13, fontWeight: 700 }}>{tip.day} का आशीर्वाद</div>
                      <div className="hindi-body" style={{ color: "rgba(255,255,255,0.75)", fontSize: 10 }}>देवता · मंत्र · उपाय</div>
                    </div>
                  </div>
                  <button
                    onClick={shareMsg}
                    className="hindi-body"
                    style={{ background: "rgba(255,255,255,0.15)", border: "1px solid rgba(255,255,255,0.3)", borderRadius: 10, color: "#fff", padding: "6px 12px", fontSize: 11, fontWeight: 600, cursor: "pointer", display: "flex", alignItems: "center", gap: 6 }}
                  >
                    <svg viewBox="0 0 24 24" width="13" height="13" fill="white"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/></svg>
                    Share
                  </button>
                </div>
                {/* Content */}
                <div className="bg-white" style={{ padding: "14px 16px" }}>
                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, marginBottom: 12 }}>
                    <div style={{ background: "#fff7ed", borderRadius: 12, padding: "10px 12px", border: "1px solid rgba(185,28,28,0.1)" }}>
                      <div style={{ fontSize: 9, color: "#9ca3af", textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: 3 }}>देवता</div>
                      <div className="hindi-title" style={{ fontSize: 13, fontWeight: 700, color: "#7f1d1d" }}>🙏 {tip.devta}</div>
                    </div>
                    <div style={{ background: "#fff7ed", borderRadius: 12, padding: "10px 12px", border: "1px solid rgba(185,28,28,0.1)" }}>
                      <div style={{ fontSize: 9, color: "#9ca3af", textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: 3 }}>शुभ राशि</div>
                      <div className="hindi-title" style={{ fontSize: 13, fontWeight: 700, color: "#7f1d1d" }}>♈ {tip.rashi}</div>
                    </div>
                  </div>
                  <div style={{ background: "linear-gradient(135deg,#fef3c7,#fde68a)", borderRadius: 12, padding: "10px 14px", marginBottom: 10, border: "1px solid #fde047" }}>
                    <div style={{ fontSize: 9, color: "#92400e", textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: 4 }}>📿 आज का मंत्र</div>
                    <div className="hindi-title" style={{ fontSize: 15, fontWeight: 900, color: "#7f1d1d", letterSpacing: "0.02em" }}>{tip.mantra}</div>
                  </div>
                  <div style={{ background: "#f0fdf4", borderRadius: 12, padding: "10px 14px", border: "1px solid #86efac" }}>
                    <div style={{ fontSize: 9, color: "#15803d", textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: 4 }}>🌿 आज का उपाय</div>
                    <div className="hindi-body" style={{ fontSize: 13, color: "#166534", fontWeight: 600 }}>{tip.upay}</div>
                  </div>
                </div>
              </div>
            </section>
          );
        })()}

        {/* 9. Zodiac Scroll */}
        <section ref={addToRefs} className="mb-5 opacity-0 translate-y-4 transition-all duration-700 delay-300">
          <div className="flex items-center justify-between px-4 mb-3">
            <h3 className="hindi-title font-bold text-base" style={{ color: "#7f1d1d" }}>♈ राशिफल</h3>
            <button onClick={() => navigate("/horoscope")} className="text-xs text-orange-500 font-medium cursor-pointer border-none bg-transparent p-0">
              जन्म कुंडली →
            </button>
          </div>
          <div className="flex gap-3 px-4 overflow-x-auto hide-scrollbar pb-2" data-testid="zodiac-scroll">
            {[
              { icon: "♈", name: "मेष", selected: true },
              { icon: "♉", name: "वृषभ" }, { icon: "♊", name: "मिथुन" },
              { icon: "♋", name: "कर्क" }, { icon: "♌", name: "सिंह" },
              { icon: "♍", name: "कन्या" }, { icon: "♎", name: "तुला" },
              { icon: "♏", name: "वृश्चिक" }, { icon: "♐", name: "धनु" },
              { icon: "♑", name: "मकर" }, { icon: "♒", name: "कुम्भ" },
              { icon: "♓", name: "मीन" },
            ].map((z, i) => (
              <button
                key={i}
                onClick={() => navigate("/horoscope")}
                className="flex flex-col items-center gap-1 flex-shrink-0 cursor-pointer border-none bg-transparent p-0 hover:-translate-y-1 transition-transform"
                data-testid={`zodiac-${i}`}
              >
                <div
                  className="w-14 h-14 rounded-2xl bg-white flex items-center justify-center text-xl"
                  style={{
                    boxShadow: "0 2px 16px rgba(180,60,0,0.10)",
                    border: z.selected ? "2px solid #b91c1c" : "1px solid #f5d9c0",
                  }}
                >
                  {z.icon}
                </div>
                <span className="hindi-body text-[10px] font-semibold" style={{ color: z.selected ? "#7f1d1d" : "#6b7280" }}>
                  {z.name}
                </span>
              </button>
            ))}
          </div>
          {/* Horoscope CTA Banner */}
          <div className="mx-4 mt-3">
            <button
              onClick={() => navigate("/horoscope")}
              className="w-full rounded-2xl overflow-hidden border border-orange-200 text-left cursor-pointer"
              style={{ background: "linear-gradient(135deg,#fff7ed,#fef3c7)" }}
              data-testid="button-horoscope-cta"
            >
              <div className="flex items-center gap-3 px-4 py-3">
                <span className="text-3xl">🔮</span>
                <div className="flex-1">
                  <p className="hindi-title font-bold text-sm leading-tight" style={{ color: "#7f1d1d" }}>
                    जन्म कुंडली राशिफल
                  </p>
                  <p className="hindi-body text-xs text-orange-500 mt-0.5">
                    जन्म तिथि, समय व स्थान से व्यक्तिगत फलादेश पाएं →
                  </p>
                </div>
                <span
                  className="text-white text-[10px] font-bold px-2 py-1 rounded-full flex-shrink-0"
                  style={{ background: "linear-gradient(90deg,#7f1d1d,#b91c1c)" }}
                >
                  FREE
                </span>
              </div>
            </button>
          </div>
        </section>


        {/* ── Testimonials ── */}
        <section ref={addToRefs} className="px-4 mb-5 opacity-0 translate-y-4 transition-all duration-700 delay-400">
          <div className="flex items-center justify-between mb-3">
            <h3 className="hindi-title font-bold text-base" style={{ color: "#7f1d1d" }}>⭐ उपयोगकर्ताओं के अनुभव</h3>
            <span className="text-xs font-semibold px-2 py-0.5 rounded-full" style={{ background: "#f0fdf4", color: "#15803d", border: "1px solid #86efac" }}>4.7 ★ रेटिंग</span>
          </div>
          <div className="flex flex-col gap-3">
            {[
              { initials: "प्र", avatarBg: "linear-gradient(135deg,#fbbf24,#f59e0b)", avatarColor: "#7f1d1d",
                name: "प्रिया वर्मा", city: "लखनऊ", verified: true, stars: 5, date: "2 दिन पहले",
                tag: "कुंडली", tagBg: "#fef3c7", tagColor: "#92400e",
                review: "AI पंडित जी ने पूरी कुंडली समझाई — शनि दोष का उपाय बिल्कुल सटीक निकला। अब life में शांति है 🙏" },
              { initials: "अ", avatarBg: "linear-gradient(135deg,#86efac,#22c55e)", avatarColor: "#14532d",
                name: "अमित सिंह", city: "वाराणसी", verified: true, stars: 5, date: "5 दिन पहले",
                tag: "उपाय", tagBg: "#f0fdf4", tagColor: "#15803d",
                review: "नौकरी में बाधा थी। AI पंडित जी ने मंगल दोष उपाय दिया — 15 दिन में promotion मिल गया! सच में 🔥" },
              { initials: "सु", avatarBg: "linear-gradient(135deg,#c4b5fd,#8b5cf6)", avatarColor: "#4c1d95",
                name: "सुनीता देवी", city: "पटना", verified: false, stars: 5, date: "1 हफ्ते पहले",
                tag: "राशिफल", tagBg: "#ede9fe", tagColor: "#6d28d9",
                review: "रोज़ सुबह राशिफल पढ़ती हूँ — बिल्कुल सच होता है। बेटे की शादी का मुहूर्त भी यहीं से निकाला ❤️" },
              { initials: "रा", avatarBg: "linear-gradient(135deg,#fdba74,#ea580c)", avatarColor: "#7f1d1d",
                name: "राहुल गुप्ता", city: "दिल्ली", verified: true, stars: 5, date: "2 हफ्ते पहले",
                tag: "पूजा", tagBg: "#fff7ed", tagColor: "#c2410c",
                review: "Ganesh puja की पूरी विधि AI पंडित जी ने step-by-step बताई। हिंदी में — परिवार को बहुत पसंद आया 🙌" },
            ].map((t, i) => (
              <div key={i} className="bg-white rounded-2xl p-4 border border-orange-50" style={{ boxShadow: "0 2px 16px rgba(180,60,0,0.08)" }}>
                <div className="flex items-start gap-3">
                  {/* Photo-style avatar with initials */}
                  <div style={{ position: "relative", flexShrink: 0 }}>
                    <div style={{ width: 44, height: 44, borderRadius: "50%",
                      background: t.avatarBg, display: "flex", alignItems: "center",
                      justifyContent: "center", fontFamily: "'Noto Serif Devanagari',serif",
                      fontSize: 14, fontWeight: 900, color: t.avatarColor,
                      boxShadow: "0 2px 8px rgba(0,0,0,0.15)", border: "2px solid rgba(255,255,255,0.8)" }}>
                      {t.initials}
                    </div>
                    {t.verified && (
                      <div style={{ position: "absolute", bottom: -1, right: -1, width: 16, height: 16,
                        borderRadius: "50%", background: "#0d9488", border: "2px solid #fff",
                        display: "flex", alignItems: "center", justifyContent: "center",
                        fontSize: 8, color: "#fff", fontWeight: 900 }}>✓</div>
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <div>
                        <span className="hindi-title text-sm font-bold" style={{ color: "#7f1d1d" }}>{t.name}</span>
                        <span className="hindi-body text-xs text-gray-400 ml-1.5">{t.city}</span>
                      </div>
                      <span className="text-[10px] px-1.5 py-0.5 rounded-full flex-shrink-0" style={{ background: t.tagBg, color: t.tagColor }}>{t.tag}</span>
                    </div>
                    <div className="flex items-center gap-1 mt-0.5">
                      {"★★★★★".slice(0, t.stars).split("").map((s, j) => (
                        <span key={j} style={{ color: "#f59e0b", fontSize: 12 }}>{s}</span>
                      ))}
                      <span className="text-xs text-gray-400 ml-1">{t.date}</span>
                    </div>
                    <p className="hindi-body text-xs text-gray-600 mt-1.5 leading-relaxed">"{t.review}"</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
          {/* Aggregate rating bar */}
          <div className="mt-3 rounded-2xl p-3 flex items-center gap-4" style={{ background: "linear-gradient(135deg,#fff7ed,#fef3c7)", border: "1px solid #fde68a" }}>
            <div className="text-center flex-shrink-0">
              <div className="hindi-title text-3xl font-black" style={{ color: "#7f1d1d" }}>4.7</div>
              <div style={{ color: "#f59e0b", fontSize: 14 }}>★★★★★</div>
              <div className="hindi-body text-[10px] text-gray-500 mt-0.5">3K+ रिव्यू</div>
            </div>
            <div className="flex-1">
              {([["5★", 88], ["4★", 9], ["3★", 2], ["2★", 1], ["1★", 0]] as [string, number][]).map(([lbl, pct], j) => (
                <div key={j} className="flex items-center gap-2 mb-1">
                  <span className="hindi-body text-[10px] text-gray-500 w-5 flex-shrink-0">{lbl}</span>
                  <div className="flex-1 h-1.5 rounded-full" style={{ background: "#e5e7eb" }}>
                    <div className="h-full rounded-full" style={{ width: `${pct}%`, background: pct > 50 ? "#22c55e" : pct > 10 ? "#f59e0b" : "#e5e7eb" }} />
                  </div>
                  <span className="text-[10px] text-gray-400 w-6 text-right">{pct}%</span>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ── Trust Badges — 2-col premium grid ── */}
        <section ref={addToRefs} className="px-4 mb-5 opacity-0 translate-y-4 transition-all duration-700 delay-400">
          <h3 className="hindi-title font-bold text-base mb-3" style={{ color: "#7f1d1d" }}>🛡️ हम पर भरोसा करें</h3>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
            {[
              { icon: "🔒", title: "100% गोपनीय", sub: "AES-256 एन्क्रिप्शन", bg: "linear-gradient(135deg,#f0f9ff,#e0f2fe)", border: "#93c5fd", iconBg: "#dbeafe", color: "#1e40af" },
              { icon: "✅", title: "Verified Experts", sub: "प्रमाणित ज्योतिषाचार्य", bg: "linear-gradient(135deg,#f0fdf4,#dcfce7)", border: "#86efac", iconBg: "#d1fae5", color: "#15803d" },
              { icon: "⚡", title: "24/7 उपलब्ध", sub: "रात में भी AI पंडित जी", bg: "linear-gradient(135deg,#fffbeb,#fef3c7)", border: "#fde68a", iconBg: "#fef3c7", color: "#92400e" },
              { icon: "🇮🇳", title: "Made in India", sub: "भारत का अपना मंच", bg: "linear-gradient(135deg,#fff7ed,#fef3c7)", border: "#fed7aa", iconBg: "#fff7ed", color: "#c2410c" },
              { icon: "🆓", title: "पहली चैट Free", sub: "कोई छुपा शुल्क नहीं", bg: "linear-gradient(135deg,#f5f3ff,#ede9fe)", border: "#c4b5fd", iconBg: "#ede9fe", color: "#7e22ce" },
              { icon: "💰", title: "100% Refund", sub: "3 दिन में, बिना सवाल", bg: "linear-gradient(135deg,#fdf4ff,#fae8ff)", border: "#d8b4fe", iconBg: "#fae8ff", color: "#9333ea" },
            ].map((b, i) => (
              <div key={i} style={{ borderRadius: 16, padding: "13px 12px",
                background: b.bg, border: `1.5px solid ${b.border}`,
                display: "flex", gap: 10, alignItems: "center" }}>
                <div style={{ width: 36, height: 36, borderRadius: 10, background: b.iconBg,
                  display: "flex", alignItems: "center", justifyContent: "center",
                  fontSize: 18, flexShrink: 0 }}>
                  {b.icon}
                </div>
                <div>
                  <div className="hindi-body" style={{ fontSize: 11, fontWeight: 800, color: b.color, lineHeight: 1.2 }}>{b.title}</div>
                  <div className="hindi-body" style={{ fontSize: 9.5, color: "#6b7280", marginTop: 2, lineHeight: 1.3 }}>{b.sub}</div>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* ── FAQ Section ── */}
        <section ref={addToRefs} className="px-4 mb-5 opacity-0 translate-y-4 transition-all duration-700 delay-400">
          <h3 className="hindi-title font-bold text-base mb-3" style={{ color: "#7f1d1d" }}>❓ अक्सर पूछे जाने वाले सवाल</h3>
          <div className="flex flex-col gap-2">
            {[
              { q: "क्या मेरा डेटा सुरक्षित है?", a: "हाँ, आपकी जन्म जानकारी और चैट पूरी तरह एन्क्रिप्टेड और गोपनीय है। हम कभी भी आपका डेटा किसी तीसरे पक्ष को नहीं देते।" },
              { q: "AI पंडित जी कितना सटीक बताते हैं?", a: "3,000+ परिवारों ने 4.7/5 रेटिंग दी है। वैदिक ज्योतिष के प्राचीन ज्ञान पर आधारित — मार्गदर्शन के लिए उत्तम। अंतिम निर्णय सदा आपका होगा। 🙏" },
              { q: "क्या पहली बात सच में मुफ्त है?", a: "बिल्कुल! AI पंडित जी से पहली बात 100% मुफ्त है। कोई card नहीं, कोई छुपा पैसा नहीं। बस नमस्ते करें और पूछें। 🙏" },
              { q: "कुंडली बनाने में कितना वक्त लगता है?", a: "जन्म तिथि, समय और जगह बताएं — 30 सेकंड से कम में पूरी वैदिक कुंडली तैयार। 9 ग्रह, 12 भाव, सब हिंदी में। तुरंत! 🙏" },
              { q: "क्या रात को भी बात हो सकती है?", a: "हाँ जी! AI पंडित जी 24 घंटे, 7 दिन आपके साथ हैं — चाहे रात के 3 बजे हों। हमारे पंडित जी सुबह 7 से रात 11 बजे तक आपकी सेवा में हैं। 🙏" },
            ].map((faq, i) => (
              <div key={i} className="bg-white rounded-2xl overflow-hidden" style={{ boxShadow: "0 2px 10px rgba(180,60,0,0.08)", border: "1px solid rgba(185,28,28,0.07)" }}>
                <button
                  onClick={() => setFaqOpen(faqOpen === i ? null : i)}
                  className="w-full flex items-center justify-between p-4 text-left"
                  style={{ background: "none", border: "none", cursor: "pointer" }}
                >
                  <span className="hindi-body text-sm font-semibold" style={{ color: "#3b1a08", flex: 1, paddingRight: 12 }}>{faq.q}</span>
                  <span style={{ color: "#b91c1c", fontSize: 18, flexShrink: 0, transform: faqOpen === i ? "rotate(45deg)" : "none", transition: "transform 0.2s" }}>+</span>
                </button>
                {faqOpen === i && (
                  <div className="px-4 pb-4">
                    <p className="hindi-body text-xs text-gray-600 leading-relaxed">{faq.a}</p>
                  </div>
                )}
              </div>
            ))}
          </div>
        </section>

        {/* 10. Remedies Scroll */}
        <section id="section-upay" ref={addToRefs} className="mb-5 opacity-0 translate-y-4 transition-all duration-700 delay-500">
          <div className="flex items-center justify-between px-4 mb-3">
            <h3 className="hindi-title font-bold text-base" style={{ color: "#7f1d1d" }}>🌿 आज के उपाय</h3>
            <span className="text-xs text-orange-500 font-medium cursor-pointer" onClick={() => navigate("/upay")}>और देखें →</span>
          </div>
          <div className="flex gap-3 px-4 overflow-x-auto hide-scrollbar pb-2" data-testid="remedies-scroll">
            {[
              { icon: "💛", title: "धन प्राप्ति उपाय", sub: "शुक्रवार का विशेष उपाय", badge: "लक्ष्मी उपाय", badgeCls: "bg-yellow-50 text-yellow-700 border-yellow-200", msg: "धन प्राप्ति का उपाय बताएं" },
              { icon: "❤️", title: "प्रेम संबंध उपाय", sub: "वीनस की कृपा पाएं", badge: "शुक्र उपाय", badgeCls: "bg-pink-50 text-pink-700 border-pink-200", msg: "प्रेम संबंध के लिए उपाय बताएं" },
              { icon: "🏆", title: "करियर सफलता", sub: "शनि के उपाय", badge: "शनि उपाय", badgeCls: "bg-blue-50 text-blue-700 border-blue-200", msg: "करियर में सफलता के लिए उपाय बताएं" },
              { icon: "🏥", title: "स्वास्थ्य उपाय", sub: "सूर्य की कृपा से", badge: "सूर्य उपाय", badgeCls: "bg-green-50 text-green-700 border-green-200", msg: "स्वास्थ्य सुधार के लिए उपाय बताएं" },
            ].map((r, i) => (
              <div
                key={i}
                onClick={() => handleSend(r.msg)}
                className="w-44 flex-shrink-0 bg-white rounded-2xl p-3 cursor-pointer border border-orange-50 hover:-translate-y-1 transition-transform"
                style={{ boxShadow: "0 2px 16px rgba(180,60,0,0.10)" }}
                data-testid={`remedy-${i}`}
              >
                <div className="text-2xl mb-2">{r.icon}</div>
                <p className="hindi-body text-xs font-bold" style={{ color: "#7f1d1d" }}>{r.title}</p>
                <p className="hindi-body text-[11px] text-gray-400 mt-0.5">{r.sub}</p>
                <span className={`inline-block mt-2 text-[10px] px-2 py-0.5 rounded-full border ${r.badgeCls} hindi-body`}>{r.badge}</span>
              </div>
            ))}
          </div>
        </section>

        {/* 11. Gyan Kendra strip */}
        <section ref={addToRefs} className="px-4 mb-5 opacity-0 translate-y-4 transition-all duration-700 delay-500">
          <div className="flex items-center justify-between mb-3">
            <h3 className="hindi-title font-bold text-base" style={{ color: "#7f1d1d" }}>📚 ज्ञान केंद्र</h3>
            <span className="text-xs text-orange-500 font-medium cursor-pointer" onClick={() => navigate("/experts")}>सभी विशेषज्ञ →</span>
          </div>
          <div
            onClick={() => navigate("/gyan")}
            className="rounded-2xl cursor-pointer overflow-hidden"
            style={{ background: "linear-gradient(135deg,#7f1d1d,#b91c1c)", boxShadow: "0 4px 20px rgba(127,29,29,0.25)", position: "relative" }}
          >
            <div style={{ position: "absolute", right: 12, top: "50%", transform: "translateY(-50%)", fontSize: 56, opacity: 0.15 }}>🔯</div>
            <div className="p-4" style={{ position: "relative", zIndex: 1 }}>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full inline-block mb-2" style={{ background: "#fbbf24", color: "#78350f" }}>16 लेख</span>
              <p className="hindi-title font-bold text-sm text-white leading-snug mb-1">राहुकाल · मंगल दोष · साढ़ेसाती · वास्तु</p>
              <p className="hindi-body text-xs mb-3" style={{ color: "rgba(255,255,255,0.75)" }}>विशेषज्ञों द्वारा लिखे ज्योतिष गाइड — सरल हिंदी में</p>
              <div className="inline-flex items-center gap-1.5 text-xs font-bold px-3 py-1.5 rounded-xl" style={{ background: "rgba(255,255,255,0.15)", color: "#fde68a" }}>
                📖 पढ़ना शुरू करें →
              </div>
            </div>
          </div>
        </section>

        {/* 11b. Puja & Vrat section */}
        <section ref={addToRefs} className="mb-5 opacity-0 translate-y-4 transition-all duration-700 delay-500">
          <div className="flex items-center justify-between px-4 mb-3">
            <h3 className="hindi-title font-bold text-base" style={{ color: "#7f1d1d" }}>🪔 पूजा विधि & व्रत 2026</h3>
            <span className="text-xs text-orange-500 font-medium cursor-pointer" onClick={() => navigate("/panchang")}>पंचांग देखें →</span>
          </div>
          <div className="flex gap-3 px-4 overflow-x-auto hide-scrollbar pb-2">
            {[
              { emoji: "🐘", label: "गणेश पूजा विधि",       path: "/ganesh-puja-vidhi" },
              { emoji: "🔱", label: "शिव पूजा विधि",        path: "/shiv-puja-vidhi" },
              { emoji: "🪔", label: "लक्ष्मी पूजा विधि",    path: "/lakshmi-puja-vidhi" },
              { emoji: "🙏", label: "एकादशी 2026",           path: "/ekadashi-2026" },
              { emoji: "🐘", label: "संकष्टी चतुर्थी",       path: "/sankashti-chaturthi-2026" },
              { emoji: "🔱", label: "प्रदोष व्रत 2026",      path: "/pradosh-vrat-2026" },
              { emoji: "🪐", label: "नवग्रह मंत्र",           path: "/navagraha-mantra" },
              { emoji: "🤖", label: "AI पंडित जी गाइड",        path: "/ai-acharya-voice" },
            ].map(item => (
              <div
                key={item.path}
                onClick={() => navigate(item.path)}
                className="w-28 flex-shrink-0 bg-white rounded-2xl p-3 cursor-pointer border border-orange-50 hover:-translate-y-1 transition-transform text-center"
                style={{ boxShadow: "0 2px 12px rgba(180,60,0,0.08)" }}
              >
                <div className="text-2xl mb-2">{item.emoji}</div>
                <p className="hindi-body text-[11px] font-bold leading-tight" style={{ color: "#7f1d1d" }}>{item.label}</p>
              </div>
            ))}
          </div>
        </section>

        {/* 12. AI Acharya Banner */}
        <section ref={addToRefs} className="px-4 mb-6 opacity-0 translate-y-4 transition-all duration-700 delay-500">
          <div
            className="rounded-2xl overflow-hidden border border-orange-200 relative"
            style={{ background: "linear-gradient(135deg,#fff7ed,#fef3c7)", boxShadow: "0 2px 16px rgba(180,60,0,0.10)" }}
          >
            <div className="absolute right-3 top-3 text-4xl opacity-20 pointer-events-none">🪔</div>
            <div className="p-4 relative z-10">
              <span className="text-white text-[9px] font-bold px-2 py-0.5 rounded-full mb-2 inline-block" style={{ background: "linear-gradient(90deg,#7f1d1d,#b91c1c)" }}>
                AI Powered
              </span>
              <h4 className="hindi-title font-bold text-base leading-tight mb-1" style={{ color: "#7f1d1d" }}>AI पंडित जी से पूजा की तैयारी 🙏</h4>
              <p className="hindi-body text-xs text-gray-600 mb-3">कोई भी पूजा, कहीं भी — AI पंडित जी हर कदम पर आपके साथ हैं</p>
              <div className="flex gap-2 flex-wrap">
                <button
                  onClick={openChat}
                  className="hindi-body text-xs py-2 px-4 rounded-xl font-bold text-white"
                  style={{ background: "linear-gradient(135deg,#7f1d1d,#ea580c)" }}
                  data-testid="button-pooja-start"
                >
                  🪔 पूजा शुरू करें
                </button>
                <button
                  onClick={openChat}
                  className="hindi-body text-xs py-2 px-4 rounded-xl font-semibold border border-orange-300 text-orange-700 cursor-pointer"
                  data-testid="button-pandit-book"
                >
                  पंडित बुक करें
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* ── Success Stories ──────────────────────────────────────────────────── */}
        <section ref={addToRefs} className="px-4 mb-5 opacity-0 translate-y-4 transition-all duration-700 delay-500">
          <div className="flex items-center justify-between mb-3">
            <h3 className="hindi-title font-bold text-base" style={{ color: "#7f1d1d" }}>🌟 सफलता की कहानियाँ</h3>
            <span className="text-xs font-semibold" style={{ color: "#ea580c" }}>1,200+ समीक्षाएं</span>
          </div>
          <div style={{ display: "flex", gap: 10, overflowX: "auto", scrollbarWidth: "none", paddingBottom: 4 }}>
            {[
              { name: "राहुल वर्मा", city: "लखनऊ", stars: 5, emoji: "💼",
                text: "शनि दोष के उपाय बताए — 2 महीने में नौकरी मिली। ज्योतिषाचार्य राजेश जी ने बिल्कुल सटीक बताया।" },
              { name: "प्रिया सिंह", city: "पटना", stars: 5, emoji: "💑",
                text: "प्रेम विवाह में परिवार राज़ी नहीं था। AI पंडित जी ने उपाय दिए — 3 महीने में घर वाले मान गए!" },
              { name: "अमित शर्मा", city: "इंदौर", stars: 5, emoji: "💰",
                text: "व्यापार 2 साल से घाटे में था। वास्तु और ग्रह उपाय करने के बाद मुनाफ़ा शुरू हुआ।" },
              { name: "सुनीता देवी", city: "वाराणसी", stars: 5, emoji: "👶",
                text: "5 साल बाद संतान सुख मिला। पंडित सुरेश जी के बताए उपाय से भगवान ने सुना।" },
              { name: "विकास पटेल", city: "अहमदाबाद", stars: 5, emoji: "📈",
                text: "कुंडली में धन योग बताया — शेयर बाजार में लगाया। पिछले 6 महीनों में बढ़िया रिटर्न।" },
              { name: "नेहा गुप्ता", city: "जयपुर", stars: 5, emoji: "🏠",
                text: "घर में क्लेश और बीमारियाँ थीं। गृह शांति पूजा के बाद सब ठीक हो गया।" },
            ].map((s, i) => (
              <div key={i} style={{ flexShrink: 0, width: 220, background: "#fff", borderRadius: 16,
                padding: 14, border: "1px solid rgba(185,28,28,0.08)",
                boxShadow: "0 2px 12px rgba(180,60,0,0.07)" }}>
                <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 8 }}>
                  <div style={{ width: 36, height: 36, borderRadius: 10,
                    background: "linear-gradient(135deg,#fff7ed,#fde68a)",
                    display: "flex", alignItems: "center", justifyContent: "center", fontSize: 18 }}>
                    {s.emoji}
                  </div>
                  <div>
                    <div className="hindi-body" style={{ fontWeight: 700, fontSize: 12, color: "#1f2937" }}>{s.name}</div>
                    <div className="hindi-body" style={{ fontSize: 10, color: "#9ca3af" }}>📍 {s.city}</div>
                  </div>
                </div>
                <div style={{ display: "flex", gap: 1, marginBottom: 6 }}>
                  {Array.from({length: s.stars}).map((_, j) => (
                    <span key={j} style={{ color: "#f59e0b", fontSize: 11 }}>★</span>
                  ))}
                </div>
                <p className="hindi-body" style={{ fontSize: 11, color: "#4b5563", lineHeight: 1.6 }}>{s.text}</p>
              </div>
            ))}
          </div>
        </section>

        {/* ── Free Tools Section ───────────────────────────────────────────────── */}
        <section style={{ padding: "24px 16px 0" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 14 }}>
            <div style={{ width: 4, height: 22, background: "linear-gradient(180deg,#7f1d1d,#ea580c)", borderRadius: 2 }} />
            <h2 className="hindi-title" style={{ color: "#7f1d1d", fontSize: 16, fontWeight: 800 }}>
              मुफ़्त उपकरण
            </h2>
            <span style={{ marginLeft: 4, fontSize: 10, color: "#fff", background: "#b91c1c",
              padding: "1px 8px", borderRadius: 99, fontWeight: 700 }}>NEW</span>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
            {[
              { icon: "💕", label: "प्रेम कैलकुलेटर", sub: "Love Compatibility", path: "/love-calculator", bg: "linear-gradient(135deg,#7f1d1d,#b91c1c,#ec4899)", badge: "135K/माह" },
              { icon: "⏰", label: "शुभ मुहूर्त",       sub: "Muhurat Finder 2026", path: "/muhurat",          bg: "linear-gradient(135deg,#7f1d1d,#b91c1c,#ea580c)", badge: "60K/माह" },
              { icon: "🃏", label: "टैरो रीडिंग",       sub: "Tarot Card Reading", path: "/tarot",             bg: "linear-gradient(135deg,#1a0a2e,#4f46e5,#7c3aed)", badge: "60K/माह" },
              { icon: "🏠", label: "वास्तु सुझाव",      sub: "Vastu Calculator",   path: "/vastu",             bg: "linear-gradient(135deg,#0c4a2e,#059669,#10b981)", badge: "45K/माह" },
              { icon: "🪔", label: "त्योहार कैलेंडर",   sub: "Festival Calendar",  path: "/festival-calendar", bg: "linear-gradient(135deg,#78350f,#d97706,#f59e0b)", badge: "30K/माह" },
              { icon: "💎", label: "रत्न परामर्श",       sub: "Gemstone Guide",    path: "/gemstone",          bg: "linear-gradient(135deg,#1e1b4b,#4f46e5,#818cf8)", badge: "24K/माह" },
            ].map(t => (
              <button key={t.path} onClick={() => navigate(t.path)}
                style={{ background: t.bg, borderRadius: 18, padding: "16px 14px",
                  border: "none", cursor: "pointer", textAlign: "left",
                  boxShadow: "0 4px 20px rgba(0,0,0,0.15)",
                  display: "flex", flexDirection: "column", gap: 4,
                  position: "relative", overflow: "hidden" }}>
                <span style={{ fontSize: 26 }}>{t.icon}</span>
                <span className="hindi-title" style={{ color: "#fff", fontSize: 13, fontWeight: 800, lineHeight: 1.2 }}>{t.label}</span>
                <span style={{ color: "rgba(255,255,255,0.7)", fontSize: 10 }}>{t.sub}</span>
                <span style={{ position: "absolute", top: 8, right: 8,
                  background: "rgba(255,255,255,0.2)", color: "#fff",
                  fontSize: 9, fontWeight: 700, padding: "2px 7px", borderRadius: 99 }}>
                  {t.badge}
                </span>
              </button>
            ))}
          </div>
          {/* More tools row */}
          <div style={{ display: "flex", gap: 10, marginTop: 10 }}>
            {[
              { icon: "♈", label: "राशिफल", path: "/rashifal" },
              { icon: "🔢", label: "अंकज्योतिष", path: "/numerology" },
              { icon: "❤️", label: "कुंडली मिलान", path: "/matching" },
              { icon: "🖐️", label: "हस्तरेखा", path: "/palmistry" },
            ].map(t => (
              <button key={t.path} onClick={() => navigate(t.path)}
                style={{ flex: 1, background: "#fff", borderRadius: 14, padding: "10px 4px",
                  border: "1px solid rgba(185,28,28,0.12)", cursor: "pointer",
                  display: "flex", flexDirection: "column", alignItems: "center", gap: 4,
                  boxShadow: "0 1px 6px rgba(185,28,28,0.06)" }}>
                <span style={{ fontSize: 18 }}>{t.icon}</span>
                <span className="hindi-body" style={{ fontSize: 10, color: "#7f1d1d", fontWeight: 600 }}>{t.label}</span>
              </button>
            ))}
          </div>
        </section>

        {/* Footer */}
        <footer style={{ background: "#fff", borderTop: "1px solid rgba(185,28,28,0.1)", padding: "20px 16px 80px", textAlign: "center" }}>

          {/* English purpose statement — required for Google OAuth consent review */}
          <div style={{ background: "#fff7ed", borderRadius: 12, padding: "14px 16px", marginBottom: 16, textAlign: "left", border: "1px solid rgba(185,28,28,0.08)" }}>
            <p style={{ fontFamily: "'Poppins',sans-serif", fontSize: 11, fontWeight: 700, color: "#7f1d1d", margin: "0 0 6px" }}>
              About Sankatharan
            </p>
            <p style={{ fontFamily: "'Poppins',sans-serif", fontSize: 10, color: "#6b7280", margin: 0, lineHeight: 1.6 }}>
              Sankatharan is India's Hindi astrology and spiritual guidance platform. We provide free Vedic birth chart (Kundli) generation, daily horoscope (Rashifal) for all 12 zodiac signs, Panchang (almanac) with auspicious timings, AI-powered Pandit Ji for Pooja guidance, and remedies (Upay) for life challenges — all in Hindi, accessible to every Indian household.
            </p>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginTop: 8 }}>
              {["Free Kundli", "Daily Rashifal", "Panchang", "AI Pandit Ji", "Pooja Guide", "Remedies (Upay)", "Kundli Matching"].map(tag => (
                <span key={tag} style={{ fontFamily: "'Poppins',sans-serif", fontSize: 9, background: "rgba(127,29,29,0.07)", color: "#7f1d1d", borderRadius: 20, padding: "2px 8px", fontWeight: 600 }}>{tag}</span>
              ))}
            </div>
          </div>

          <div style={{ fontSize: 24, marginBottom: 6 }}>🙏</div>
          <div className="hindi-title" style={{ color: "#7f1d1d", fontSize: 14, fontWeight: 700, marginBottom: 2 }}>संकटहरण</div>
          <div className="hindi-body" style={{ fontSize: 10, color: "#9ca3af", marginBottom: 14 }}>वैदिक ज्योतिष · AI पंडित जी · आध्यात्मिक मार्गदर्शन</div>
          <div style={{ display: "flex", flexWrap: "wrap", gap: "8px 0", justifyContent: "center", marginBottom: 14 }}>
            {[
              { l: "हमारे बारे में", p: "/about" },
              { l: "Privacy", p: "/privacy" },
              { l: "Terms", p: "/terms" },
              { l: "Refer & Earn", p: "/refer" },
              { l: "अंकज्योतिष", p: "/numerology" },
              { l: "Dashboard", p: "/dashboard" },
            ].map(({ l, p }, i, arr) => (
              <span key={p} style={{ display: "flex", alignItems: "center" }}>
                <button onClick={() => navigate(p)} style={{ background: "none", border: "none", cursor: "pointer", color: "#ea580c", fontSize: 12, fontWeight: 600, padding: "0 8px", fontFamily: "'Noto Sans Devanagari', sans-serif" }}>
                  {l}
                </button>
                {i < arr.length - 1 && <span style={{ color: "#e5e7eb", fontSize: 10 }}>|</span>}
              </span>
            ))}
          </div>
          <div className="hindi-body" style={{ fontSize: 10, color: "#d1d5db" }}>© 2024 Sankatharan · सर्वाधिकार सुरक्षित</div>
        </footer>

        {/* ── WhatsApp floating button ── */}
        <a
          href="https://wa.me/919129224225?text=नमस्ते!%20AI%20आचार्य%20से%20बात%20करना%20चाहता%20हूँ।"
          target="_blank"
          rel="noopener noreferrer"
          style={{
            position: "fixed", bottom: 80, right: 16, zIndex: 50,
            width: 52, height: 52, borderRadius: "50%",
            background: "linear-gradient(135deg,#25d366,#128c7e)",
            display: "flex", alignItems: "center", justifyContent: "center",
            boxShadow: "0 4px 20px rgba(37,211,102,0.45)",
            textDecoration: "none",
          }}
          aria-label="WhatsApp पर संपर्क करें"
        >
          <svg viewBox="0 0 24 24" width="26" height="26" fill="white" aria-hidden="true">
            <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
          </svg>
        </a>

        {/* ── Sticky CTA Bar — slides up when hero scrolls out ── */}
        {showSticky && (
          <div
            className="animate-sticky-slide-up fixed left-0 right-0 max-w-lg mx-auto"
            style={{
              bottom: "calc(60px + env(safe-area-inset-bottom, 0px))",
              zIndex: 45,
              padding: "10px 14px",
              background: "rgba(255,255,255,0.97)",
              backdropFilter: "blur(14px)",
              WebkitBackdropFilter: "blur(14px)",
              borderTop: "1.5px solid rgba(251,191,36,0.35)",
              display: "flex", gap: 10,
              boxShadow: "0 -6px 24px rgba(127,29,29,0.13)",
            }}
          >
            <button
              onClick={() => navigate("/free-kundli")}
              style={{
                flex: 1, height: 46, border: "none", borderRadius: 12,
                background: "linear-gradient(135deg,#fbbf24,#f59e0b)",
                color: "#7f1d1d", fontWeight: 900, fontSize: 14, cursor: "pointer",
                display: "flex", alignItems: "center", justifyContent: "center", gap: 6,
                fontFamily: "'Noto Sans Devanagari',sans-serif",
                boxShadow: "0 4px 16px rgba(251,191,36,0.45)",
              }}
            >
              🔯 <span>Free कुंडली</span>
            </button>
            <button
              onClick={openChat}
              style={{
                flex: 1, height: 46, border: "2px solid #7f1d1d", borderRadius: 12,
                background: "transparent", color: "#7f1d1d", fontWeight: 900, fontSize: 14,
                cursor: "pointer", display: "flex", alignItems: "center",
                justifyContent: "center", gap: 6,
                fontFamily: "'Noto Sans Devanagari',sans-serif",
              }}
            >
              🤖 <span>AI से पूछें</span>
            </button>
          </div>
        )}

        {/* Push notification opt-in banner — floats above bottom nav */}
        <PushOptIn />

        {/* 12. Bottom Navigation — 5 items with floating AI center (56px, rises 16px) */}
        <nav
          className="fixed bottom-0 left-0 right-0 max-w-lg mx-auto bg-white border-t border-orange-100 z-40 bottom-nav-ios"
          style={{ boxShadow: "0 -4px 20px rgba(180,60,0,0.1)", position: "relative" }}
        >
          {/* Floating AI center button — 56px, rises 16px above nav */}
          <button
            onClick={() => { setActiveTab("chat"); openChat(); }}
            data-testid="nav-ai-center"
            aria-label="AI पंडित जी"
            style={{
              position: "absolute",
              top: -28,
              left: "50%",
              transform: "translateX(-50%)",
              width: 56, height: 56,
              borderRadius: "50%",
              border: "3px solid #fff",
              background: "linear-gradient(135deg,#fbbf24 0%,#f59e0b 55%,#d97706 100%)",
              cursor: "pointer",
              display: "flex", alignItems: "center", justifyContent: "center",
              fontSize: 26,
              boxShadow: "0 4px 20px rgba(251,191,36,0.55), 0 0 0 6px rgba(251,191,36,0.15)",
              animation: "ai-nav-glow 2.2s ease-in-out infinite",
              zIndex: 2,
            }}
          >
            🔯
          </button>

          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-around", paddingTop: 8, paddingBottom: 6 }}>
            {/* होम */}
            <button onClick={() => setActiveTab("home")}
              className="flex flex-col items-center gap-0.5 px-3 py-1.5 rounded-xl transition-colors"
              style={{ background: activeTab === "home" ? "rgba(185,28,28,0.07)" : "transparent" }}
              data-testid="nav-home">
              <HomeIcon className="w-5 h-5" style={{ color: activeTab === "home" ? "#b91c1c" : "#9ca3af" }} />
              <span className="hindi-body text-[10px]" style={{ color: activeTab === "home" ? "#b91c1c" : "#9ca3af", fontWeight: activeTab === "home" ? 600 : 400 }}>{t("nav.home")}</span>
            </button>

            {/* कुंडली */}
            <button onClick={() => { setActiveTab("kundli"); navigate("/free-kundli"); }}
              className="flex flex-col items-center gap-0.5 px-3 py-1.5 rounded-xl transition-colors"
              style={{ background: activeTab === "kundli" ? "rgba(185,28,28,0.07)" : "transparent" }}
              data-testid="nav-kundli">
              <Star className="w-5 h-5" style={{ color: activeTab === "kundli" ? "#b91c1c" : "#9ca3af" }} />
              <span className="hindi-body text-[10px]" style={{ color: activeTab === "kundli" ? "#b91c1c" : "#9ca3af", fontWeight: activeTab === "kundli" ? 600 : 400 }}>{t("nav.kundli")}</span>
            </button>

            {/* Spacer — floating button lives here visually */}
            <div style={{ width: 64 }} />

            {/* राशिफल */}
            <button onClick={() => { setActiveTab("rashifal"); navigate("/rashifal"); }}
              className="flex flex-col items-center gap-0.5 px-3 py-1.5 rounded-xl transition-colors"
              style={{ background: activeTab === "rashifal" ? "rgba(185,28,28,0.07)" : "transparent" }}
              data-testid="nav-rashifal">
              <Sparkles className="w-5 h-5" style={{ color: activeTab === "rashifal" ? "#b91c1c" : "#9ca3af" }} />
              <span className="hindi-body text-[10px]" style={{ color: activeTab === "rashifal" ? "#b91c1c" : "#9ca3af", fontWeight: activeTab === "rashifal" ? 600 : 400 }}>{t("nav.rashifal")}</span>
            </button>

            {/* और▾ */}
            <button onClick={() => setShowMoreDrawer(true)}
              className="flex flex-col items-center gap-0.5 px-3 py-1.5 rounded-xl transition-colors"
              style={{ background: showMoreDrawer ? "rgba(185,28,28,0.07)" : "transparent" }}
              data-testid="nav-more">
              <MoreHorizontal className="w-5 h-5" style={{ color: showMoreDrawer ? "#b91c1c" : "#9ca3af" }} />
              <span className="hindi-body text-[10px]" style={{ color: showMoreDrawer ? "#b91c1c" : "#9ca3af", fontWeight: showMoreDrawer ? 600 : 400 }}>{t("nav.more_short")}</span>
            </button>
          </div>
        </nav>

        {/* More Drawer — slide-up sheet */}
        {showMoreDrawer && (
          <>
            {/* Backdrop */}
            <div onClick={() => setShowMoreDrawer(false)}
              style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.45)", zIndex: 49, backdropFilter: "blur(2px)" }} />

            {/* Sheet */}
            <div style={{
              position: "fixed", bottom: 0, left: 0, right: 0, maxWidth: 512, margin: "0 auto",
              background: "#fff", borderRadius: "24px 24px 0 0", zIndex: 50,
              boxShadow: "0 -8px 40px rgba(127,29,29,0.15)",
              animation: "slideUp .25s cubic-bezier(.32,1.1,.56,1) both",
            }}>
              {/* Handle */}
              <div style={{ display: "flex", justifyContent: "center", paddingTop: 12, paddingBottom: 4 }}>
                <div style={{ width: 40, height: 4, borderRadius: 99, background: "#e5e7eb" }} />
              </div>

              {/* Title */}
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "8px 20px 14px" }}>
                <span className="hindi-title" style={{ color: "#7f1d1d", fontSize: 16, fontWeight: 800 }}>सभी सेवाएं</span>
                <button onClick={() => setShowMoreDrawer(false)}
                  style={{ background: "rgba(185,28,28,0.07)", border: "none", borderRadius: 99, width: 28, height: 28, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 16, color: "#9ca3af" }}>
                  ✕
                </button>
              </div>

              {/* Tier 2 — 2×2 grid */}
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, padding: "0 16px 14px" }}>
                {[
                  { icon: "📅", label: "पंचांग",       sub: "आज का शुभ मुहूर्त", action: () => { setShowMoreDrawer(false); navigate("/panchang"); } },
                  { icon: "💑", label: "कुंडली मिलान", sub: "प्रेम · विवाह योग", action: () => { setShowMoreDrawer(false); navigate("/matching"); } },
                  { icon: "🔢", label: "अंकज्योतिष",   sub: "Numerology",         action: () => { setShowMoreDrawer(false); navigate("/numerology"); } },
                  { icon: "🌿", label: "उपाय",         sub: "धन · प्रेम · करियर", action: () => { setShowMoreDrawer(false); navigate("/upay"); } },
                ].map((item, i) => (
                  <button key={i} onClick={item.action}
                    style={{ background: "#fff7ed", border: "1px solid rgba(185,28,28,0.08)", borderRadius: 16,
                      padding: "14px 12px", cursor: "pointer",
                      display: "flex", flexDirection: "column", alignItems: "flex-start", gap: 6 }}>
                    <span style={{ fontSize: 26, lineHeight: 1 }}>{item.icon}</span>
                    <div>
                      <div className="hindi-body" style={{ fontSize: 13, color: "#1f2937", fontWeight: 700, lineHeight: 1.2 }}>{item.label}</div>
                      <div style={{ fontSize: 10, color: "#9ca3af", fontFamily: "'Poppins',sans-serif", marginTop: 2 }}>{item.sub}</div>
                    </div>
                  </button>
                ))}
              </div>

              {/* Tier 3 entry — Profile */}
              <div style={{ margin: "0 16px 8px", borderTop: "1px solid rgba(185,28,28,0.08)", paddingTop: 10 }}>
                <button onClick={() => { setShowMoreDrawer(false); navigate(user ? "/profile" : "/login"); }}
                  style={{ width: "100%", background: "transparent", border: "none", borderRadius: 14, padding: "10px 8px",
                    cursor: "pointer", display: "flex", alignItems: "center", gap: 12 }}>
                  <div style={{ width: 40, height: 40, borderRadius: 12, flexShrink: 0,
                    background: "linear-gradient(135deg,#7f1d1d,#b91c1c)",
                    display: "flex", alignItems: "center", justifyContent: "center", fontSize: 20 }}>
                    👤
                  </div>
                  <div style={{ textAlign: "left" }}>
                    <div className="hindi-body" style={{ fontSize: 14, color: "#1f2937", fontWeight: 700 }}>प्रोफाइल & सेटिंग्स</div>
                    <div style={{ fontSize: 11, color: "#9ca3af", fontFamily: "'Poppins',sans-serif" }}>Settings · Privacy · About</div>
                  </div>
                  <div style={{ marginLeft: "auto", color: "#b91c1c", fontSize: 18 }}>›</div>
                </button>
              </div>

              <div style={{ height: 8 }} />
            </div>
          </>
        )}
      </div>

      {/* WhatsApp FAB */}
      <a
        href="https://wa.me/919129224225?text=नमस्ते!%20मुझे%20ज्योतिष%20परामर्श%20चाहिए।"
        target="_blank"
        rel="noopener noreferrer"
        aria-label="WhatsApp पर संपर्क करें"
        style={{ position: "fixed", bottom: "90px", left: "16px", zIndex: 999, background: "#25d366", width: "52px", height: "52px", borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 4px 16px rgba(37,211,102,0.4)" }}
      >
        <svg viewBox="0 0 24 24" width="26" height="26" fill="white">
          <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
        </svg>
      </a>

      {/* AI Chat FAB */}
      <button
        onClick={() => setChatOpen(!chatOpen)}
        className="fixed bottom-[90px] right-4 z-50 w-14 h-14 rounded-full border-none cursor-pointer flex items-center justify-center"
        style={{
          background: "linear-gradient(135deg,#7f1d1d,#ea580c)",
          boxShadow: "0 4px 20px rgba(127,29,29,0.45)",
          animation: "fabPulse 2.5s ease-in-out infinite",
        }}
        data-testid="button-chat-fab"
        aria-label="AI पंडित जी"
      >
        <img src="/logo.png" alt="AI पंडित जी" loading="lazy" decoding="async" style={{ width: 32, height: 32, objectFit: "contain", filter: "brightness(0) invert(1)" }} />
        <span className="absolute -top-0.5 -right-0.5 w-3.5 h-3.5 rounded-full border-2 border-white bg-green-500 animate-pulse-shadow" />
      </button>

      {/* AI Chat Window */}
      <div
        className={`fixed z-50 bg-white rounded-2xl overflow-hidden flex flex-col transition-all duration-300 ${chatOpen ? "opacity-100 scale-100 pointer-events-auto" : "opacity-0 scale-90 pointer-events-none"}`}
        style={{
          bottom: "168px",
          right: "12px",
          width: "min(380px, calc(100vw - 24px))",
          height: "min(540px, calc(100vh - 200px))",
          boxShadow: "0 20px 60px rgba(0,0,0,0.2), 0 0 0 1px rgba(127,29,29,0.08)",
          transformOrigin: "bottom right",
        }}
        data-testid="chat-window"
      >
        {/* Chat Header */}
        <div style={{ background: "linear-gradient(135deg,#7f1d1d,#b91c1c,#ea580c)", flexShrink: 0 }} className="px-4 py-3 flex items-center gap-3">
          <div
            className="w-10 h-10 rounded-full flex items-center justify-center text-2xl border-2 flex-shrink-0"
            style={{ background: "rgba(255,255,255,0.2)", borderColor: "rgba(255,255,255,0.4)" }}
          >
            🤖
          </div>
          <div className="flex-1 min-w-0">
            <h4 className="hindi-title text-white text-sm font-bold leading-tight">AI पंडित जी</h4>
            {(sessionMemory.name || sessionMemory.rashi || sessionMemory.concern) ? (
              <div className="flex items-center gap-1 mt-0.5 flex-wrap">
                <span className="text-[9px] font-bold px-1.5 py-0.5 rounded-full"
                  style={{ background: "rgba(251,191,36,0.25)", color: "#fde68a" }}>🧠 याद है</span>
                {sessionMemory.name && (
                  <span className="text-[9px] text-white/70">{sessionMemory.name}</span>
                )}
                {sessionMemory.rashi && (
                  <span className="text-[9px] text-white/70">· {sessionMemory.rashi} राशि</span>
                )}
                {sessionMemory.concern && (
                  <span className="text-[9px] text-white/60">· {sessionMemory.concern}</span>
                )}
              </div>
            ) : (
              <p className="text-white/80 text-[11px] flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-green-400 inline-block" />
                अभी आपसे बात कर सकते हैं 🙏
              </p>
            )}
          </div>
          <button
            onClick={() => setChatOpen(false)}
            className="w-7 h-7 rounded-full flex items-center justify-center border-none cursor-pointer transition-colors"
            style={{ background: "rgba(255,255,255,0.2)", color: "#fff" }}
            data-testid="button-chat-close"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Quick Suggestions */}
        <div className="flex gap-2 px-3 pt-2 pb-1 overflow-x-auto hide-scrollbar flex-shrink-0">
          {quickSuggestions.map((s, i) => (
            <button
              key={i}
              onClick={() => handleSend(s)}
              className="hindi-body text-[11px] px-3 py-1.5 rounded-full border flex-shrink-0 cursor-pointer transition-colors hover:bg-orange-50"
              style={{ background: "#fff7ed", borderColor: "rgba(185,28,28,0.2)", color: "#7f1d1d" }}
              data-testid={`chat-suggestion-${i}`}
            >
              {s}
            </button>
          ))}
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto px-3 py-2 flex flex-col gap-2" style={{ scrollbarWidth: "thin", scrollbarColor: "#fde8d0 transparent" }}>
          {chatMessages.map((msg) => (
            <div key={msg.id} className={`flex gap-2 items-end ${(msg.type === "upsell" || msg.type === "paywall") ? "self-stretch" : msg.role === "user" ? "flex-row-reverse self-end max-w-[88%]" : "self-start max-w-[88%]"}`}>
              {msg.role === "assistant" && msg.type !== "upsell" && msg.type !== "paywall" && (
                <div className="w-7 h-7 rounded-full flex items-center justify-center text-sm flex-shrink-0" style={{ background: "linear-gradient(135deg,#fef3c7,#fde68a)" }}>🤖</div>
              )}
              {(msg.type === "upsell" || msg.type === "paywall") ? (
                <div style={{ background: "linear-gradient(135deg,#fffbeb,#fff7ed)", border: "1.5px solid rgba(185,28,28,0.2)", borderRadius: 16, padding: "14px", width: "100%" }}>
                  <p className="hindi-title" style={{ color: "#7f1d1d", fontSize: 13, fontWeight: 800, marginBottom: 4 }}>⏱️ आज के ५ मुफ्त मिनट समाप्त!</p>
                  <p className="hindi-body" style={{ color: "#374151", fontSize: 11.5, marginBottom: 10, lineHeight: 1.6 }}>
                    मात्र ₹19 में ३ मिनट और पाएं — एकदम आसान, कोई subscription नहीं ✨
                  </p>
                  <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                    <button
                      onClick={() => { setPaywallPlan("micro"); setShowPaywall(true); }}
                      style={{ width: "100%", padding: "10px", borderRadius: 12, border: "none",
                        background: "linear-gradient(135deg,#7f1d1d,#b91c1c)", color: "#fff",
                        fontSize: 13, fontWeight: 700, cursor: "pointer",
                        fontFamily: "'Noto Serif Devanagari',serif" }}
                    >
                      🔓 ₹19 में ३ मिनट और पाएं
                    </button>
                    <button
                      onClick={() => { setChatOpen(false); navigate("/free-kundli"); }}
                      style={{ width: "100%", padding: "8px", borderRadius: 10, border: "1.5px solid #b91c1c",
                        background: "#fff", color: "#b91c1c", fontSize: 11, fontWeight: 700, cursor: "pointer",
                        fontFamily: "'Noto Serif Devanagari',serif" }}
                    >
                      🔯 मुफ्त Full Kundli बनाएं →
                    </button>
                  </div>
                </div>
              ) : (
                <div
                  className="px-3 py-2 rounded-2xl text-[13px] leading-relaxed hindi-body"
                  style={
                    msg.role === "user"
                      ? { background: "linear-gradient(135deg,#7f1d1d,#b91c1c)", color: "#fff", borderBottomRightRadius: 4 }
                      : { background: "#fff7ed", color: "#3b1a08", borderBottomLeftRadius: 4, border: "1px solid rgba(185,28,28,0.1)" }
                  }
                >
                  {msg.content || (msg.role === "assistant" && <span className="opacity-40">...</span>)}
                </div>
              )}
            </div>
          ))}

          {isTyping && (
            <div className="flex gap-2 items-end self-start">
              <div className="w-7 h-7 rounded-full flex items-center justify-center text-sm flex-shrink-0" style={{ background: "linear-gradient(135deg,#fef3c7,#fde68a)" }}>🤖</div>
              <div className="px-3 py-2.5 rounded-2xl flex items-center gap-1" style={{ background: "#fff7ed", border: "1px solid rgba(185,28,28,0.1)", borderBottomLeftRadius: 4 }}>
                {[0, 1, 2].map((i) => (
                  <span
                    key={i}
                    className="w-1.5 h-1.5 rounded-full bg-[#b91c1c] opacity-50 inline-block"
                    style={{ animation: `typingBounce 1.2s ease-in-out infinite ${i * 0.2}s` }}
                  />
                ))}
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* ── Paywall modal ── */}
        {showPaywall && (
          <div
            onClick={(e) => { if (e.target === e.currentTarget) setShowPaywall(false); }}
            style={{ position:"fixed", inset:0, background:"rgba(0,0,0,0.65)", zIndex:200,
              display:"flex", alignItems:"flex-end", justifyContent:"center" }}
          >
            <div style={{ background:"#fff", borderRadius:"20px 20px 0 0", width:"100%", maxWidth:440,
              padding:"20px 16px 36px", boxShadow:"0 -8px 40px rgba(0,0,0,0.25)" }}>

              {/* Header */}
              <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:4 }}>
                <p className="hindi-title" style={{ fontSize:16, fontWeight:900, color:"#7f1d1d", margin:0 }}>
                  ⏱️ ५ मिनट मुफ्त समाप्त!
                </p>
                <button
                  onClick={() => setShowPaywall(false)}
                  style={{ width:28, height:28, borderRadius:"50%", border:"none", background:"#f3f4f6",
                    cursor:"pointer", fontSize:16, display:"flex", alignItems:"center", justifyContent:"center" }}
                >✕</button>
              </div>
              <p className="hindi-body" style={{ fontSize:11.5, color:"#6b7280", marginBottom:16, lineHeight:1.7 }}>
                AI पंडित जी से ज्योतिष, पूजा, उपाय, कुंडली — जो मन में आए बिना रुकावट 🙏
              </p>

              {/* Plan cards — 3 options */}
              <div style={{ display:"flex", flexDirection:"column", gap:8, marginBottom:16 }}>
                {([
                  { key:"micro",  price:"₹19",  label:"३ मिनट पैक",     sub:"बस एक बार आज़माएं",   badge:"नया",            rate:""            },
                  { key:"wallet", price:"₹99",  label:"वॉलेट क्रेडिट",  sub:"₹11/मिनट · ~९ मिनट", badge:"",               rate:"₹11/मिनट"    },
                  { key:"month",  price:"₹49",  label:"महीने भर",        sub:"Unlimited · ३० दिन",  badge:"सबसे किफायती",   rate:"Unlimited"   },
                ] as const).map(plan => (
                  <div
                    key={plan.key}
                    onClick={() => setPaywallPlan(plan.key)}
                    style={{ border:`2px solid ${paywallPlan===plan.key?"#b91c1c":"#e5e7eb"}`,
                      borderRadius:14, padding:"12px 14px", cursor:"pointer",
                      background:paywallPlan===plan.key?"#fff7ed":"#fff",
                      display:"flex", alignItems:"center", gap:12, position:"relative",
                      transition:"all .15s" }}
                  >
                    {plan.badge && (
                      <div style={{ position:"absolute", top:-9, right:12,
                        background: plan.key==="month" ? "#15803d" : "#b91c1c",
                        color:"#fff", fontSize:8, padding:"2px 8px",
                        borderRadius:99, fontFamily:"Poppins,sans-serif", whiteSpace:"nowrap", letterSpacing:.3 }}>
                        {plan.badge}
                      </div>
                    )}
                    <div style={{ width:18, height:18, borderRadius:"50%",
                      border:`2px solid ${paywallPlan===plan.key?"#b91c1c":"#d1d5db"}`,
                      background:paywallPlan===plan.key?"#b91c1c":"transparent",
                      flexShrink:0, transition:"all .15s" }} />
                    <div style={{ flex:1 }}>
                      <div style={{ display:"flex", alignItems:"baseline", gap:6 }}>
                        <span className="hindi-title" style={{ fontSize:18, fontWeight:900, color:"#b91c1c" }}>{plan.price}</span>
                        <span className="hindi-body" style={{ fontSize:11, fontWeight:700, color:"#111" }}>{plan.label}</span>
                      </div>
                      <div className="hindi-body" style={{ fontSize:10, color:"#6b7280", marginTop:1 }}>{plan.sub}</div>
                    </div>
                    {plan.rate && (
                      <div style={{ fontSize:9, color:"#9ca3af", fontFamily:"Poppins,sans-serif", textAlign:"right", flexShrink:0 }}>{plan.rate}</div>
                    )}
                  </div>
                ))}
              </div>

              {/* Razorpay CTA */}
              <button
                onClick={handleRazorpayPay}
                disabled={rzpLoading}
                style={{ width:"100%", background: rzpLoading ? "#9ca3af" : "linear-gradient(135deg,#7f1d1d,#b91c1c)",
                  color:"#fff", border:"none", borderRadius:14, padding:"14px",
                  fontSize:15, fontWeight:700, cursor: rzpLoading ? "not-allowed" : "pointer",
                  fontFamily:"'Noto Serif Devanagari',serif", marginBottom:10,
                  boxShadow: rzpLoading ? "none" : "0 4px 16px rgba(127,29,29,0.35)",
                  transition:"all .2s" }}
              >
                {rzpLoading
                  ? "⌛ लोड हो रहा है..."
                  : `💳 Pay करें — ₹${PLAN_META[paywallPlan].amount} (Card / UPI / NetBanking)`}
              </button>

              {/* UPI fallback link */}
              <a
                href={`upi://pay?pa=sankatharan@ybl&pn=Sankatharan&am=${PLAN_META[paywallPlan].amount}&cu=INR&tn=AI+Acharya`}
                style={{ display:"block", textDecoration:"none", marginBottom:10 }}
              >
                <button style={{ width:"100%", background:"#fff", border:"1.5px solid #e5e7eb",
                  color:"#6b7280", borderRadius:14, padding:"10px",
                  fontSize:12, fontWeight:600, cursor:"pointer",
                  fontFamily:"'Noto Sans Devanagari',sans-serif" }}>
                  📱 UPI App से Pay करें (GPay / PhonePe / Paytm)
                </button>
              </a>

              <p className="hindi-body" style={{ textAlign:"center", fontSize:9, color:"#9ca3af", marginTop:4 }}>
                🔒 Secure Payment by Razorpay · Cancel anytime
              </p>
            </div>
          </div>
        )}

        {/* Input */}
        <div className="border-t border-orange-100 px-3 py-2.5 flex gap-2 items-center bg-white flex-shrink-0">
          <input
            ref={inputRef}
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && !e.shiftKey && handleSend()}
            placeholder="कुछ भी पूछें..."
            className="flex-1 rounded-3xl px-4 py-2 text-[13px] outline-none hindi-body transition-colors"
            style={{
              border: "1.5px solid rgba(185,28,28,0.2)",
              background: "#fff7ed",
              color: "#3b1a08",
            }}
            onFocus={(e) => (e.target.style.borderColor = "#b91c1c")}
            onBlur={(e) => (e.target.style.borderColor = "rgba(185,28,28,0.2)")}
            data-testid="chat-input"
          />
          <button
            onClick={() => handleSend()}
            disabled={!inputText.trim() || isTyping}
            className="w-9 h-9 rounded-full flex items-center justify-center border-none cursor-pointer flex-shrink-0 transition-all disabled:opacity-50 disabled:cursor-not-allowed hover:scale-110"
            style={{ background: "linear-gradient(135deg,#7f1d1d,#ea580c)", color: "#fff" }}
            data-testid="chat-send"
          >
            <Send className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>

      {/* ── Search Overlay ── */}
      {showSearch && (
        <div
          style={{
            position:"fixed",inset:0,zIndex:200,
            background:"rgba(15,23,42,0.55)",
            backdropFilter:"blur(6px)",
            display:"flex",flexDirection:"column",
            fontFamily:"'Noto Sans Devanagari',sans-serif",
          }}
          onClick={(e)=>{ if(e.target===e.currentTarget){ setShowSearch(false); } }}
        >
          <div
            style={{
              background:"#fff",
              borderRadius:"0 0 24px 24px",
              boxShadow:"0 12px 40px rgba(0,0,0,0.18)",
              overflow:"hidden",
              maxWidth:480,width:"100%",margin:"0 auto",
            }}
          >
            {/* Search input bar */}
            <div style={{ display:"flex",alignItems:"center",gap:10,padding:"14px 16px",borderBottom:"1px solid rgba(185,28,28,0.1)" }}>
              <Search style={{ color:"#b91c1c",flexShrink:0 }} size={18}/>
              <input
                autoFocus
                value={searchQuery}
                onChange={e=>setSearchQuery(e.target.value)}
                placeholder="राशि, पूजा, उपाय, ज्योतिषी..."
                style={{
                  flex:1,border:"none",outline:"none",
                  fontFamily:"'Noto Sans Devanagari',sans-serif",
                  fontSize:15,color:"#1e293b",background:"transparent",
                }}
              />
              <button onClick={()=>setShowSearch(false)}
                style={{ background:"none",border:"none",cursor:"pointer",color:"#64748b",padding:4,display:"flex" }}>
                <X size={18}/>
              </button>
            </div>

            {/* Results / quick links */}
            <div style={{ maxHeight:"70vh",overflowY:"auto",padding:"12px 0 8px" }}>
              {(() => {
                const SEARCH_ITEMS = [
                  { icon:"♈",label:"आज का राशिफल",sub:"सभी 12 राशियां",link:"/rashifal" },
                  { icon:"🔯",label:"जन्म कुंडली",sub:"फ्री कुंडली बनाएं",link:"/free-kundli" },
                  { icon:"📅",label:"पंचांग",sub:"तिथि, नक्षत्र, मुहूर्त",link:"/panchang" },
                  { icon:"🎤",label:"AI पंडित जी",sub:"वॉइस कॉल — हिंदी में",link:"/voice-agent.html" },
                  { icon:"💑",label:"कुंडली मिलान",sub:"विवाह सुगमता",link:"/matching" },
                  { icon:"🪔",label:"पूजा विधि",sub:"पूजा, मंत्र, उपाय",link:"/puja-akashvani" },
                  { icon:"💊",label:"उपाय",sub:"राशि अनुसार उपाय",link:"/upay" },
                  { icon:"⚡",label:"वास्तु",sub:"घर और दुकान वास्तु",link:"/vastu" },
                  { icon:"🌙",label:"नक्षत्र मंत्र",sub:"नवग्रह मंत्र",link:"/navagraha-mantra" },
                  { icon:"💎",label:"रत्न",sub:"राशि रत्न सुझाव",link:"/gemstone" },
                  { icon:"🎯",label:"अंक ज्योतिष",sub:"Lucky number निकालें",link:"/lucky-number" },
                  { icon:"🔴",label:"मंगल दोष",sub:"दोष और उपाय",link:"/mangal-dosha" },
                  { icon:"🐍",label:"कालसर्प दोष",sub:"उपाय और पूजा",link:"/kaal-sarp-dosh" },
                  { icon:"📿",label:"शनि साढ़ेसाती",sub:"2026 शनि प्रभाव",link:"/sade-sati-2026" },
                  { icon:"👶",label:"बेबी नाम",sub:"नक्षत्र अनुसार नाम",link:"/baby-names" },
                  { icon:"🌟",label:"टैरो",sub:"टैरो रीडिंग",link:"/tarot" },
                  { icon:"✋",label:"हस्तरेखा",sub:"हथेली ज्योतिष",link:"/palmistry" },
                  { icon:"🏠",label:"कैरियर ज्योतिष",sub:"करियर मार्गदर्शन",link:"/career-astrology" },
                ];
                const q = searchQuery.trim().toLowerCase();
                const filtered = q
                  ? SEARCH_ITEMS.filter(it=>
                      it.label.includes(q)||it.sub.toLowerCase().includes(q)||
                      it.link.includes(q)
                    )
                  : SEARCH_ITEMS;
                if(filtered.length===0){
                  return (
                    <div style={{ textAlign:"center",padding:"32px 20px",color:"#94a3b8" }}>
                      <div style={{ fontSize:32,marginBottom:8 }}>🔍</div>
                      <div style={{ fontSize:13 }}>"{searchQuery}" के लिए कोई परिणाम नहीं</div>
                    </div>
                  );
                }
                return filtered.map(item=>(
                  <button
                    key={item.link}
                    onClick={()=>{ setShowSearch(false); navigate(item.link); }}
                    style={{
                      width:"100%",background:"none",border:"none",cursor:"pointer",
                      display:"flex",alignItems:"center",gap:12,
                      padding:"11px 16px",textAlign:"left",
                      transition:"background .15s",
                    }}
                    onMouseEnter={e=>(e.currentTarget.style.background="#fff7ed")}
                    onMouseLeave={e=>(e.currentTarget.style.background="none")}
                  >
                    <span style={{ fontSize:22,flexShrink:0,width:28,textAlign:"center" }}>{item.icon}</span>
                    <span style={{ flex:1 }}>
                      <span style={{ display:"block",fontFamily:"'Noto Serif Devanagari',serif",fontWeight:700,fontSize:13.5,color:"#7f1d1d" }}>{item.label}</span>
                      <span style={{ display:"block",fontSize:11,color:"#94a3b8",marginTop:1 }}>{item.sub}</span>
                    </span>
                    <X size={14} style={{ color:"#e2e8f0",transform:"rotate(45deg)" }}/>
                  </button>
                ));
              })()}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
