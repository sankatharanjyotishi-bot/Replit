import { useState, useEffect, useRef, useMemo, type ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { useLocation } from "wouter";
import { useLang } from "../hooks/useLang";
import { generatePanchangCard, type PanchangCardData } from "@/lib/panchangCard";
import SharePreviewModal from "@/components/SharePreviewModal";
import { useAuth } from "@/context/AuthContext";
import { useUserLocation } from "@/hooks/useUserLocation";
import LocationChangeSheet from "@/components/LocationChangeSheet";
import i18nSingleton, { getLangData } from "@/i18n";
import { useDarkMode } from "@/hooks/useDarkMode";
import { usePullToRefresh } from "@/hooks/usePullToRefresh";
import AppSidebar from "@/components/AppSidebar";
import { getOnboardingData, type OnboardingData } from "@/components/WelcomeOverlay";
import { openRazorpay, verifyPayment } from "@/lib/razorpay";
import EmailCapture from "@/components/EmailCapture";
import WhatsAppChannelCard from "@/components/WhatsAppChannelCard";
import UrgencyBar from "@/components/UrgencyBar";
import RelatedLinks from "@/components/RelatedLinks";
import {
  Search, Bell, Wallet, Receipt, MessageCircle, Phone,
  Home as HomeIcon, Calendar, Leaf, User, X, Send, Bot, Sparkles,
  Star, MoreHorizontal, Menu
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { findNakshatraEndIST, findYogaEndIST, findKaranaEndIST } from "@/lib/panchangEngine";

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


function _toHindi(n: number) {
  const d = ["०","१","२","३","४","५","६","७","८","९"];
  return String(n).split("").map(c => d[+c] ?? c).join("");
}
function _fmtAMPM(h: number, tzDelta = 0) {
  const adj = ((h + tzDelta) % 24 + 24) % 24;
  const hh = Math.floor(adj), mm = Math.round((adj - hh) * 60);
  const mmCapped = mm >= 60 ? 59 : mm;
  const ampm = hh >= 12 ? "PM" : "AM";
  const h12 = hh % 12 || 12;
  return `${String(h12).padStart(2,"0")}:${String(mmCapped).padStart(2,"0")} ${ampm}`;
}
function _fmtRange(s: number, e: number, tzDelta = 0) { return `${_fmtAMPM(s, tzDelta)} – ${_fmtAMPM(e, tzDelta)}`; }

// ── Timezone helpers — computed once at module load ──────────────────────────
// IST is UTC+5:30. _tzDeltaH is how many hours to add to IST hours to get local hours.
const _IST_OFFSET_H = 5.5;
const _localOffsetH = -new Date().getTimezoneOffset() / 60;
const _tzDeltaH     = _localOffsetH - _IST_OFFSET_H;
const _isIST        = Math.abs(_tzDeltaH) < 0.084; // within 5 min of IST
const _localTzLabel = _isIST
  ? "IST"
  : (() => {
      try {
        return (
          new Intl.DateTimeFormat("en", { timeZoneName: "short" })
            .formatToParts(new Date())
            .find(p => p.type === "timeZoneName")?.value ?? "LT"
        );
      } catch { return "LT"; }
    })();

// Dynamic Rahukaal countdown — computes from actual sunrise/sunset so it tracks
// real solar times (±1 min) rather than a fixed 6 AM baseline.
function _rahuLabel(en = false): string {
  const now  = new Date();
  const vara = now.getDay();
  const nowH = now.getHours() + now.getMinutes() / 60 + now.getSeconds() / 3600;
  // Current time in IST hours (rise/set are always in IST)
  const nowIST = nowH - _tzDeltaH;

  const sun  = _sunTimes(now, 28.6139, 77.209); // Delhi default; accurate to ±1 min
  const rahuOffsets = [8, 2, 7, 5, 6, 4, 3];    // Sun–Sat, Drik Panchang slot order
  const rahuSlot    = (sun.set - sun.rise) / 8;
  const rahuStartIST = sun.rise + (rahuOffsets[vara] - 1) * rahuSlot;
  const rahuEndIST   = rahuStartIST + rahuSlot;

  const hms = (diffH: number) => {
    const secs = Math.max(0, Math.floor(diffH * 3600));
    const h  = Math.floor(secs / 3600);
    const m  = Math.floor((secs % 3600) / 60);
    const sc = secs % 60;
    return `${String(h).padStart(2,"0")}:${String(m).padStart(2,"0")}:${String(sc).padStart(2,"0")}`;
  };
  if (nowIST >= rahuStartIST && nowIST < rahuEndIST)
    return `${en ? "Rahukaal ends in:" : "राहुकाल समाप्त होने में:"} ${hms(rahuEndIST - nowIST)}`;
  if (nowIST < rahuStartIST)
    return `${en ? "Rahukaal starts in:" : "आज राहुकाल शुरू होने में:"} ${hms(rahuStartIST - nowIST)}`;
  return en ? "Today's Rahukaal is over ✓" : "आज राहुकाल समाप्त ✓";
}

// Ekadashi live countdown — ticks every second
function _ekadashiLabel(en = false): string {
  const knownNM = Date.UTC(2000, 0, 6, 18, 0); // same calibrated reference as _moonAge
  const cycleMs = 29.53058867 * 86400000;
  const now     = Date.now();
  const elapsed = ((now - knownNM) % cycleMs + cycleMs) % cycleMs;
  const ageDays = elapsed / 86400000;
  // Shukla Ekadashi = tithiIdx 10 (moonAge 10–11), Krishna = tithiIdx 25 (moonAge 25–26)
  if ((ageDays >= 10 && ageDays < 11) || (ageDays >= 25 && ageDays < 26))
    return en ? "🌟 Ekadashi has begun!" : "🌟 एकादशी शुरू हो गई!";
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
  return `${en ? "Ekadashi starts in:" : "एकादशी शुरू होने में:"} ${pad(h)} ${en ? "h" : "घं"} : ${pad(m)} ${en ? "m" : "मि"} : ${pad(s)} ${en ? "s" : "से"}`;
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
  // Always UT-based — avoids local-timezone offset corrupting Julian Date
  return d.getTime() / 86400000 + 2440587.5;
}
// Hours until the next boundary of a cyclic angle (used for end-time estimates)
function _hoursToNext(angle: number, step: number, ratePerDay: number): number {
  const rem = angle % step;
  return (step - rem) / ratePerDay * 24;
}
// jd = JD of the epoch for astronomical elements (sunrise JD, IST-aware)
// calDate = IST calendar date (today) — used for Vikram Samvat only
function _calcPanchang(jd: number, calDate: Date) {
  const D2R = Math.PI / 180;
  const sinD = (d: number) => Math.sin(d * D2R);
  const norm = (x: number) => ((x % 360) + 360) % 360;
  const T = (jd - 2451545.0) / 36525;

  // Lahiri ayanamsa (Chitrapaksha) — 23°51'11" at J2000, 50.2388"/yr = 1.39552°/century
  const ay = 23.8531 + T * 1.39552;

  // Sun tropical longitude (Meeus Ch 25, 3-term equation of center)
  const L0 = norm(280.46646 + 36000.76983*T + 0.0003032*T*T);
  const M  = norm(357.52911 + 35999.05029*T - 0.0001537*T*T);
  const C  = (1.914602 - 0.004817*T - 0.000014*T*T)*sinD(M)
           + (0.019993 - 0.000101*T)*sinD(2*M)
           + 0.000289*sinD(3*M);
  const omega = norm(125.04 - 1934.136*T);
  const sunV  = norm(norm(L0 + C - 0.00569 - 0.00478*sinD(omega)) - ay);

  // Moon tropical longitude (Meeus Ch 22, 27-term series)
  const Lm = norm(218.3164477 + 481267.88123421*T - 0.0015786*T*T);
  const Dm = norm(297.8501921 + 445267.1114034 *T - 0.0018819*T*T);
  const Ms = norm(357.5291092 + 35999.0502909  *T - 0.0001536*T*T);
  const Mm = norm(134.9633964 + 477198.8675055 *T + 0.0087414*T*T);
  const F  = norm( 93.2720950 + 483202.0175233 *T - 0.0036539*T*T);
  const moonV = norm(norm(Lm
    + 6.288774*sinD(Mm)         + 1.274027*sinD(2*Dm-Mm)
    + 0.658314*sinD(2*Dm)       + 0.213618*sinD(2*Mm)
    - 0.185116*sinD(Ms)         - 0.114332*sinD(2*F)
    + 0.058793*sinD(2*Dm-2*Mm)  + 0.057066*sinD(2*Dm-Ms-Mm)
    + 0.053322*sinD(2*Dm+Mm)    + 0.045758*sinD(2*Dm-Ms)
    - 0.040923*sinD(Ms-Mm)      - 0.034720*sinD(Dm)
    - 0.030383*sinD(Ms+Mm)      + 0.015327*sinD(2*Dm-2*F)
    - 0.012528*sinD(Mm+2*F)     + 0.010980*sinD(Mm-2*F)
    + 0.010675*sinD(4*Dm-Mm)    + 0.010034*sinD(3*Mm)
    + 0.008548*sinD(4*Dm-2*Mm)  - 0.007888*sinD(2*Dm+Ms-Mm)
    - 0.006766*sinD(2*Dm+Ms)    - 0.005163*sinD(Dm-Mm)
    + 0.004987*sinD(Dm+Ms)      + 0.004036*sinD(2*Dm-Ms+Mm)
    + 0.003994*sinD(2*Dm+2*Mm)  + 0.003861*sinD(4*Dm)
    + 0.003665*sinD(2*Dm-3*Mm)) - ay);

  // Tithi (0–29) from Moon–Sun elongation: every 12° = 1 tithi
  const elong = norm(moonV - sunV);
  const tithiIdx = Math.floor(elong / 12);
  const isShukla = tithiIdx < 15;

  // Nakshatra (0–26) — Moon sidereal ÷ 13.333°
  const nakshatraIdx = Math.floor(moonV / (360 / 27));
  const yogaAngle = norm(sunV + moonV);
  // Yoga (0–26) — (Sun+Moon) sidereal ÷ 13.333°
  const yogaIdx = Math.floor(yogaAngle / (360 / 27));

  // End-times from sunrise (mean rates: nk=13.18°/day, yoga=14.17°/day, karana=12.19°/day)
  const nkEndH    = _hoursToNext(moonV,      360 / 27, 13.18);
  const yogaEndH  = _hoursToNext(yogaAngle,  360 / 27, 14.17);
  const karanEndH = _hoursToNext(elong,      6,        12.19);
  const nextNakshIdx = (nakshatraIdx + 1) % 27;
  const nextYogaIdx  = (yogaIdx + 1) % 27;

  // Karana — proper 60-karana Vedic sequence (7 movable × 8 + 4 fixed)
  const _MOV = ["बव","बालव","कौलव","तैतिल","गर","वणिज","विष्टि"];
  const k = Math.floor(elong / 6);
  let karanName: string, karanIdx: number;
  if (k === 0)       { karanName = "किंस्तुघ्न"; karanIdx = 10; }
  else if (k === 57) { karanName = "शकुनि";       karanIdx = 7;  }
  else if (k === 58) { karanName = "चतुष्पद";     karanIdx = 8;  }
  else if (k >= 59)  { karanName = "नाग";          karanIdx = 9;  }
  else               { karanIdx = (k - 1) % 7; karanName = _MOV[karanIdx]; }

  // Next karana name (wraps through 60-karana sequence)
  const kNext = k + 1;
  let nextKaranName: string;
  if (kNext === 0 || kNext > 60)   nextKaranName = "किंस्तुघ्न";
  else if (kNext === 57) nextKaranName = "शकुनि";
  else if (kNext === 58) nextKaranName = "चतुष्पद";
  else if (kNext >= 59)  nextKaranName = "नाग";
  else                   nextKaranName = _MOV[(kNext - 1) % 7];

  // Lunar month — Purnimanta system (used by North Indian / Hindi speakers).
  // During Shukla paksha: same as Amanta (Sun's rashi).
  // During Krishna paksha: one month ahead (+1 mod 12).
  const amantaMonthIdx = Math.floor(sunV / 30) % 12;
  const lunarMonthIdx = isShukla ? amantaMonthIdx : (amantaMonthIdx + 1) % 12;

  // Vikram Samvat — +57 after Chaitra Shukla Pratipada (~Mar 20), +56 before
  // Uses IST calendar date passed by caller (not derived from jd) to avoid UTC date shift
  const mo = calDate.getMonth() + 1, da = calDate.getDate();
  const vikramYear = calDate.getFullYear() + ((mo < 3 || (mo === 3 && da < 20)) ? 56 : 57);

  // Vara from IST calendar date (browser always runs in user's local TZ = IST for India)
  const vara = calDate.getDay();

  return {
    tithi: _TITHI_LIST[tithiIdx],
    paksha: isShukla ? "शुक्ल" : "कृष्ण",
    lunarMonth: _LUNAR_MONTHS[lunarMonthIdx],
    vikramSamvat: _toHindi(vikramYear),
    nakshatra: _NAKSH[nakshatraIdx],
    yoga: _YOGA[yogaIdx],
    karan: karanName,
    vara,
    nkEndH, yogaEndH, karanEndH,
    nextNaksh: _NAKSH[nextNakshIdx],
    nextYoga:  _YOGA[nextYogaIdx],
    nextKaran: nextKaranName,
    tithiIdx, nakshatraIdx, yogaIdx, karanIdx, lunarMonthIdx, isShukla,
    karanaK: k,
  };
}
function _sunTimes(date: Date, lat = 28.6139, lon = 77.209) {
  // NOAA iterative method — accurate to ±1 min for Indian latitudes
  const D2R = Math.PI / 180;
  const sinD = (d: number) => Math.sin(d * D2R);
  const cosD = (d: number) => Math.cos(d * D2R);
  const norm = (x: number) => ((x % 360) + 360) % 360;
  const yr = date.getFullYear(), mo = date.getMonth() + 1, da = date.getDate();

  function sunAt(jd: number) {
    const T = (jd - 2451545.0) / 36525;
    const L0 = norm(280.46646 + 36000.76983*T + 0.0003032*T*T);
    const M  = norm(357.52911 + 35999.05029*T - 0.0001537*T*T);
    const C  = (1.914602 - 0.004817*T - 0.000014*T*T)*sinD(M)
             + (0.019993 - 0.000101*T)*sinD(2*M) + 0.000289*sinD(3*M);
    const omega = norm(125.04 - 1934.136*T);
    const lam  = norm(L0 + C - 0.00569 - 0.00478*sinD(omega));
    const eps0 = 23.439291111 - 0.013004167*T - 1.64e-7*T*T;
    const eps  = (eps0 + 0.00256 * cosD(omega)) * D2R;
    const dec  = Math.asin(Math.sin(eps) * sinD(lam));
    const e    = 0.016708634 - T * (0.000042037 + 0.0000001267 * T);
    const ytmp = Math.tan(eps / 2) ** 2;
    const L0r  = L0 * D2R, Mr = M * D2R;
    const eotH = (4 / 60) * (180 / Math.PI) * (
      ytmp * Math.sin(2 * L0r) - 2 * e * Math.sin(Mr)
      + 4 * e * ytmp * Math.sin(Mr) * Math.cos(2 * L0r)
      - 0.5 * ytmp * ytmp * Math.sin(4 * L0r)
      - 1.25 * e * e * Math.sin(2 * Mr));
    return { dec, eotH };
  }

  // jd0 = JD for IST solar noon (06:30 UTC on the IST date).
  // Date.UTC avoids local-timezone ambiguity: this equals IST noon regardless of runtime TZ.
  const jd0   = _toJD(new Date(Date.UTC(yr, mo - 1, da, 6, 30, 0)));
  const s0    = sunAt(jd0);
  const noon0 = 12.0 + (82.5 - lon) / 15 - s0.eotH;
  const latR  = lat * D2R;
  const cosHA0 = (cosD(90.8333) - Math.sin(latR) * Math.sin(s0.dec))
                 / (Math.cos(latR) * Math.cos(s0.dec));
  const HA0 = Math.acos(Math.max(-1, Math.min(1, cosHA0))) / D2R / 15;

  function refine(istH: number) {
    // Convert IST hours to a UTC epoch milliseconds — handles day-rollover automatically
    const jdR = _toJD(new Date(Date.UTC(yr, mo - 1, da) + (istH - 5.5) * 3600000));
    const s    = sunAt(jdR);
    const noon = 12.0 + (82.5 - lon) / 15 - s.eotH;
    const cosHA = (cosD(90.8333) - Math.sin(latR) * Math.sin(s.dec))
                  / (Math.cos(latR) * Math.cos(s.dec));
    if (Math.abs(cosHA) > 1) return istH;
    return noon + (istH < 12 ? -1 : 1) * Math.acos(cosHA) / D2R / 15;
  }

  const rise = refine(noon0 - HA0);
  const set  = refine(noon0 + HA0);
  // riseJD: JD of sunrise — jd0 (IST noon JD) offset by IST hours delta, no Date object needed
  const riseJD = jd0 + (rise - 12) / 24;
  return { rise, set, riseMin: Math.round(rise * 60), setMin: Math.round(set * 60), riseJD };
}
function _shubhMuhurat(vara: number, rise: number, set: number, tzDelta = 0) {
  // Day Choghadiya sequences — must stay identical to Panchang.tsx getChoghadiya daySeq.
  // Type indices: 0=उद्वेग, 1=चर, 2=लाभ, 3=अमृत, 4=काल, 5=शुभ, 6=रोग
  const daySeq: Record<number, number[]> = {
    0: [0,1,2,3,4,5,6,0], // Sun
    1: [3,4,5,6,0,1,2,3], // Mon
    2: [6,0,1,2,3,4,5,6], // Tue
    3: [2,3,4,5,6,0,1,2], // Wed
    4: [5,6,0,1,2,3,4,5], // Thu
    5: [1,2,3,4,5,6,0,1], // Fri
    6: [4,5,6,0,1,2,3,4], // Sat
  };
  const slotLen  = (set - rise) / 8;
  const seq      = daySeq[vara] ?? daySeq[0];
  const amritIdx = seq.length - 1 - [...seq].reverse().findIndex(t => t === 3);
  const amritStart = rise + amritIdx * slotLen;
  const amritEnd   = amritStart + slotLen;
  // Returns daytime Amrit Choghadiya — labeled correctly to distinguish from night Amrit Kaal
  return { time: _fmtRange(amritStart, amritEnd, tzDelta), name: "अमृत चोघड़िया", idx: amritIdx };
}
function _amritKaalNight(vara: number, rise: number, set: number, tzDelta = 0) {
  // Night (Ratri) Choghadiya Amrit Kaal — matches Drik Panchang "Amrit Kaal" display.
  // Night starters: Sun=काल(4), Mon=लाभ(2), Tue=चर(1), Wed=उद्वेग(0), Thu=रोग(6), Fri=काल(4), Sat=अमृत(3)
  // Amrit position in each night sequence (index 0-7):
  const nightAmritIdx = [6, 1, 2, 3, 4, 6, 0]; // Sun Mon Tue Wed Thu Fri Sat
  const daySlot   = (set - rise) / 8;  // daytime slot (used for end-time per Drik convention)
  const nightSlot = (24 - (set - rise)) / 8;  // actual night slot (for start-time)
  const start = set + nightAmritIdx[vara] * nightSlot;
  const end   = start + daySlot;               // hybrid: Drik Panchang ends with day-slot length
  return { time: _fmtRange(start % 24, end % 24, tzDelta), name: "अमृत काल" };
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

// Small component — manages its own 1-second interval so only this tiny node
// re-renders each tick, leaving the rest of Home untouched.
function PanchangCountdown({ endMs }: { endMs: number }) {
  const [, setTick] = useState(0);
  useEffect(() => {
    const id = setInterval(() => setTick(t => t + 1), 1000);
    return () => clearInterval(id);
  }, []);
  const diffMs = Math.max(0, endMs - Date.now());
  const secs   = Math.floor(diffMs / 1000);
  const h = Math.floor(secs / 3600);
  const m = Math.floor((secs % 3600) / 60);
  const s = secs % 60;
  const pad = (n: number) => String(n).padStart(2, "0");
  return <>{pad(h)}:{pad(m)}:{pad(s)} तक</>;
}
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
  token: string,
  lang = "hi"
): AsyncGenerator<string> {
  const res = await fetch(`/api/openai/conversations/${conversationId}/messages`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
      "Accept-Language": lang,
    },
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
  const { tx, isHindi } = useLang();
  const { user, token } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [activeTab, setActiveTab] = useState("home");
  const [chatOpen, setChatOpen] = useState(false);
  const [showAllServices, setShowAllServices] = useState(false);
  const [showMoreDrawer, setShowMoreDrawer] = useState(false);
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([
    {
      id: "welcome",
      role: "assistant",
      content: i18nSingleton.language === "en"
        ? "🙏 Hello! I am AI Pandit Ji. Puja, horoscope, remedies — ask me anything! 🙏"
        : "🙏 नमस्ते! मैं AI पंडित जी हूँ। पूजा, राशिफल, उपाय — जो मन में आए, बेझिझक पूछें। 🙏",
    },
  ]);
  const [inputText, setInputText] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [conversationId, setConversationId] = useState<number | null>(null);
  const [sessionMemory, setSessionMemory] = useState<SessionMemory>(loadMemory);
  const [todayKey, setTodayKey] = useState(() => new Date().toDateString());
  const [faqOpen, setFaqOpen] = useState<number | null>(null);
  const [rahuLabel,     setRahuLabel]     = useState(() => _rahuLabel(i18nSingleton.language === "en"));
  const [ekadashiLabel, setEkadashiLabel] = useState(() => _ekadashiLabel(i18nSingleton.language === "en"));
  const [liveUsers,     setLiveUsers]     = useState(() => _liveUsers());
  // Ticks every minute so nakshatra/yoga/karana recompute at each boundary
  const [nowMinute, setNowMinute] = useState(0);
  const [chatQUsed, setChatQUsed] = useState(() => {
    try { const s = localStorage.getItem(`sk_acharya_q_${_todayDateStr}`); return s ? Math.min(parseInt(s, 10), FREE_LIMIT) : 0; }
    catch { return 0; }
  });
  const [showPaywall, setShowPaywall]   = useState(false);
  const [rzpLoading,  setRzpLoading]   = useState(false);
  const [paywallPlan, setPaywallPlan]   = useState<"micro"|"wallet"|"month">("micro");
  const [showSearch, setShowSearch] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [astroFilter, setAstroFilter] = useState("सभी");
  const [panchangShareLoading, setPanchangShareLoading] = useState(false);
  const [flashingRows, setFlashingRows] = useState<Set<string>>(new Set());
  const prevLiveIdxRef = useRef<{ nakshatra: number; yoga: number; karan: number } | null>(null);
  const flashTimersRef = useRef<Partial<Record<string, ReturnType<typeof setTimeout>>>>({});
  const [sharePreviewUrl, setSharePreviewUrl] = useState<string | null>(null);
  const [sharePreviewBlob, setSharePreviewBlob] = useState<Blob | null>(null);
  const [sharePreviewTitle, setSharePreviewTitle] = useState("आज का पंचांग");
  const [sharePreviewData, setSharePreviewData] = useState<PanchangCardData | null>(null);
  const shareCardCacheRef = useRef<{ fp: string; blob: Blob } | null>(null);
  const [showSticky, setShowSticky] = useState(false);
  const [onboarding] = useState<OnboardingData | null>(() => getOnboardingData());
  const heroRef = useRef<HTMLElement>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const sectionRefs = useRef<(HTMLElement | null)[]>([]);
  const inputRef = useRef<HTMLInputElement>(null);
  const { t, i18n: i18nInst } = useTranslation();
  const ld = getLangData(i18nInst.language);
  const { isDark, toggle: toggleDark } = useDarkMode();
  const { lat: userLat, lon: userLon, city: userCity, setManualLocation, redetect } = useUserLocation();
  const [showLocationSheet, setShowLocationSheet] = useState(false);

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


  // Sync rahu/ekadashi labels + chat welcome message whenever UI language changes
  const langRef = useRef(i18nInst.language);
  useEffect(() => { langRef.current = i18nInst.language; }, [i18nInst.language]);
  useEffect(() => {
    const en = i18nInst.language === "en";
    setRahuLabel(_rahuLabel(en));
    setEkadashiLabel(_ekadashiLabel(en));
    // Update welcome message if it hasn't been replaced by real chat
    setChatMessages(prev => {
      if (prev.length === 1 && prev[0].id === "welcome") {
        return [{
          ...prev[0],
          content: en
            ? "🙏 Hello! I am AI Pandit Ji. Puja, horoscope, remedies — ask me anything! 🙏"
            : "🙏 नमस्ते! मैं AI पंडित जी हूँ। पूजा, राशिफल, उपाय — जो मन में आए, बेझिझक पूछें। 🙏",
        }];
      }
      return prev;
    });
  }, [i18nInst.language]);

  // Live tickers: rahukaal (60 s) + concurrent users (60 s) + nakshatra/yoga/karana (60 s)
  useEffect(() => {
    const rahuId  = setInterval(() => { const en = langRef.current === "en"; setRahuLabel(_rahuLabel(en)); setEkadashiLabel(_ekadashiLabel(en)); }, 60_000);
    const usersId = setInterval(() => setLiveUsers(_liveUsers()), 60_000);
    const nowId   = setInterval(() => setNowMinute(m => m + 1), 60_000);
    return () => { clearInterval(rahuId); clearInterval(usersId); clearInterval(nowId); };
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

  // ── Memoized panchang data — recomputes when date changes or user location resolves ──
  // Tithi and rahukaal use Udayadi rule (computed at sunrise).
  const panchangData = useMemo(() => {
    void todayKey; // dependency — re-runs at midnight
    const today  = new Date();
    const sun    = _sunTimes(today, userLat, userLon);
    const p      = _calcPanchang(sun.riseJD, today);
    // Daytime Amrit Choghadiya (correctly labeled)
    const shubh  = _shubhMuhurat(p.vara, sun.rise, sun.set, _tzDeltaH);
    // Night Amrit Kaal — matches Drik Panchang "Amrit Kaal" (tonight, after sunset)
    const amritKaal = _amritKaalNight(p.vara, sun.rise, sun.set, _tzDeltaH);
    // Rahukaal from actual sunrise/sunset
    const rahuOffsets = [8, 2, 7, 5, 6, 4, 3];
    const rahuSlot  = (sun.set - sun.rise) / 8;
    const rahuStart = sun.rise + (rahuOffsets[p.vara] - 1) * rahuSlot;
    const rahuEnd   = rahuStart + rahuSlot;
    const rk = { s: _fmtAMPM(rahuStart, _tzDeltaH), e: _fmtAMPM(rahuEnd, _tzDeltaH) };
    const nowH = today.getHours() + today.getMinutes() / 60;
    // Daytime Amrit Choghadiya coincides with Rahukaal on certain weekdays (e.g. Thursday)
    const rkAmritOverlap = shubh.idx === (rahuOffsets[p.vara] - 1);
    return { today, p, sun, shubh, amritKaal, rk, rkActive: nowH >= rahuStart && nowH < rahuEnd, rkAmritOverlap };
  }, [todayKey, userLat, userLon]); // eslint-disable-line react-hooks/exhaustive-deps

  // ── Live nakshatra / yoga / karana — recomputes every minute at current JD ──
  // Nakshatra, yoga, and karana move through the day; we re-evaluate at "now"
  // so when a boundary passes the card shows the new value and a fresh end-time.
  // Tithi and rahukaal stay sunrise-based (Udayadi rule) from panchangData above.
  const livePanchang = useMemo(() => {
    void nowMinute; // dependency — ticks every minute
    const now   = new Date();
    const nowJD = _toJD(now);
    const lp    = _calcPanchang(nowJD, now);
    // Convert local hours → IST hours for binary search
    const nowLocalH = now.getHours() + now.getMinutes() / 60;
    const nowIST    = nowLocalH - _tzDeltaH;
    // Midnight IST epoch for converting IST hours to epoch ms
    const yr = now.getFullYear(), mo = now.getMonth() + 1, da = now.getDate();
    const midnightIST_ms = Date.UTC(yr, mo - 1, da) - 5.5 * 3_600_000;
    // Binary-search precise end-times (replaces linear _hoursToNext)
    const nkEndIST    = findNakshatraEndIST(now, nowIST, lp.nakshatraIdx);
    const yogaEndIST  = findYogaEndIST(now, nowIST, lp.yogaIdx);
    const karanEndIST = findKaranaEndIST(now, nowIST, lp.karanaK);
    return {
      ...lp,
      nkEndAbsH:    nkEndIST,
      yogaEndAbsH:  yogaEndIST,
      karanEndAbsH: karanEndIST,
      nkEndMs:      midnightIST_ms + nkEndIST    * 3_600_000,
      yogaEndMs:    midnightIST_ms + yogaEndIST  * 3_600_000,
      karanEndMs:   midnightIST_ms + karanEndIST * 3_600_000,
    };
  }, [nowMinute]); // eslint-disable-line react-hooks/exhaustive-deps

  // When livePanchang updates, schedule an exact flip at the nearest boundary.
  // This fires regardless of the 60-second minute ticker so the card flips at
  // exactly 00:00:00 rather than waiting up to a full minute after zero.
  useEffect(() => {
    const nearest = Math.min(livePanchang.nkEndMs, livePanchang.yogaEndMs, livePanchang.karanEndMs);
    const delay   = Math.max(0, nearest - Date.now()) + 250; // 250 ms buffer past zero
    const tid = setTimeout(() => setNowMinute(m => m + 1), delay);
    return () => clearTimeout(tid);
  }, [livePanchang.nkEndMs, livePanchang.yogaEndMs, livePanchang.karanEndMs]); // eslint-disable-line react-hooks/exhaustive-deps

  // Flash the affected row when nakshatra / yoga / karana boundary passes.
  // Each row has its own independent timer stored in flashTimersRef so that
  // one row changing cannot cancel another row's in-flight flash.
  useEffect(() => {
    const { nakshatraIdx, yogaIdx, karanIdx } = livePanchang;
    const prev = prevLiveIdxRef.current;
    prevLiveIdxRef.current = { nakshatra: nakshatraIdx, yoga: yogaIdx, karan: karanIdx };
    if (prev === null) return;
    const changed: string[] = [];
    if (prev.nakshatra !== nakshatraIdx) changed.push("nakshatra");
    if (prev.yoga      !== yogaIdx)      changed.push("yoga");
    if (prev.karan     !== karanIdx)     changed.push("karan");
    if (changed.length === 0) return;
    // Start flash for each changed row independently
    changed.forEach(key => {
      clearTimeout(flashTimersRef.current[key]); // restart if already flashing
      setFlashingRows(s => { const n = new Set(s); n.add(key); return n; });
      flashTimersRef.current[key] = setTimeout(() => {
        setFlashingRows(s => { const n = new Set(s); n.delete(key); return n; });
      }, 1500);
    });
  }, [livePanchang.nakshatraIdx, livePanchang.yogaIdx, livePanchang.karanIdx]); // eslint-disable-line react-hooks/exhaustive-deps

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
      for await (const chunk of streamMessage(convId, messageContent, token, i18nInst.language)) {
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
    t("g.suggest1"),
    t("g.suggest2"),
    t("g.suggest3"),
    t("g.suggest4"),
  ];

  return (
    <>
    <div className="min-h-screen bg-background w-full flex justify-center page-safe-bottom">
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
              fontSize: 20, color: "#F97316",
              transform: `rotate(${ptrProgress >= 1 ? 360 : ptrProgress * 270}deg)`,
              display: "inline-block",
              transition: ptrProgress >= 1 ? "transform 0.3s" : "none",
            }}>
              {ptrTriggered ? "✓" : "↓"}
            </span>
          </div>
        )}

        {/* ══ PROFESSIONAL APP HEADER ══ */}
        <header className="sticky top-0 z-50 bg-white" style={{ boxShadow:"0 1px 0 rgba(0,0,0,0.08)" }}>
          {/* Top bar */}
          <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", padding:"10px 14px 9px" }}>
            {/* Left: hamburger + logo + brand */}
            <div style={{ display:"flex", alignItems:"center", gap:10 }}>
              <button
                onClick={() => setSidebarOpen(true)}
                style={{ width:44, height:44, borderRadius:10, border:"none", background:"#f9fafb", cursor:"pointer", display:"flex", alignItems:"center", justifyContent:"center", flexShrink:0 }}
                aria-label="Open menu"
              >
                <Menu size={18} style={{ color:"#374151" }} />
              </button>
                <span style={{ fontSize:17, fontWeight:800, color:"#C2410C", whiteSpace:"nowrap", fontFamily:"'Calibri','Carlito',sans-serif" }}>Sankatharan AI</span>
            </div>
            {/* Right: wallet + bell + search */}
            <div style={{ display:"flex", alignItems:"center", gap:6 }}>
              <button
                data-testid="icon-wallet"
                onClick={() => { const el = document.getElementById("section-recharge"); if (el) el.scrollIntoView({ behavior:"smooth" }); }}
                style={{ display:"flex", alignItems:"center", gap:5, border:"1.5px solid #e5e7eb", borderRadius:20, padding:"5px 11px", background:"#fff", cursor:"pointer" }}
              >
                <Wallet size={13} style={{ color:"#EA580C" }} />
                <span style={{ fontSize:12, fontWeight:700, color:"#1f2937", fontFamily:"'Calibri','Carlito',sans-serif" }}>₹0</span>
                <span style={{ fontSize:11, color:"#EA580C", fontWeight:800, lineHeight:1 }}>+</span>
              </button>
              <button
                data-testid="icon-bell"
                onClick={() => navigate("/notifications")}
                style={{ width:44, height:44, borderRadius:"50%", border:"none", background:"#f9fafb", cursor:"pointer", display:"flex", alignItems:"center", justifyContent:"center" }}
              ><Bell size={16} style={{ color:"#6b7280" }} /></button>
              <button
                data-testid="icon-search"
                onClick={() => { setShowSearch(true); setSearchQuery(""); }}
                style={{ width:44, height:44, borderRadius:"50%", border:"none", background:"#f9fafb", cursor:"pointer", display:"flex", alignItems:"center", justifyContent:"center" }}
              ><Search size={16} style={{ color:"#6b7280" }} /></button>
            </div>
          </div>
          {/* Horizontal tab nav — scrollable so all 6 tabs fit without compression */}
          <div style={{ display:"flex", borderTop:"1px solid #f3f4f6", overflowX:"auto", scrollbarWidth:"none", WebkitOverflowScrolling:"touch" } as React.CSSProperties}>
            {[
              { label:t("nav.home"),     key:"home",     action:()=>setActiveTab("home") },
              { label:t("nav.rashifal"), key:"rashifal", action:()=>navigate("/rashifal") },
              { label:t("nav.consult"),  key:"consult",  action:()=>navigate("/consult") },
              { label:t("nav.panchang"), key:"panchang", action:()=>navigate("/panchang") },
              { label:t("nav.gyan"),     key:"gyan",    action:()=>navigate("/gyan") },
              { label:t("nav.puja"),     key:"puja",     action:()=>navigate("/puja-akashvani") },
            ].map(tab => (
              <button key={tab.key} onClick={tab.action}
                style={{ flexShrink:0, padding:"10px 16px", minHeight:44, border:"none", background:"transparent", cursor:"pointer",
                  fontSize:13, fontWeight:activeTab===tab.key?700:500,
                  color:activeTab===tab.key?"#EA580C":"#6b7280",
                  borderBottom:activeTab===tab.key?"2.5px solid #EA580C":"2.5px solid transparent",
                  whiteSpace:"nowrap", textAlign:"center",
                  fontFamily:"'Calibri','Carlito','Noto Sans Devanagari',sans-serif", transition:"color .15s" }}
              >{tab.label}</button>
            ))}
          </div>
        </header>

        {/* ══ NEW COMPACT HERO ══ */}
        <section ref={heroRef}>

          {/* Greeting bar — polished hero */}
          <div style={{ padding:"20px 16px 18px", background:"linear-gradient(160deg,#fff8f4 0%,#fff 60%)", borderBottom:"1px solid #f3f4f6" }}>
            <div style={{ display:"flex", alignItems:"flex-start", justifyContent:"space-between", gap:12 }}>
              <div style={{ flex:1, minWidth:0 }}>
                <div className="hindi-title" style={{ fontSize:26, fontWeight:900, color:"#1f2937", lineHeight:1.2, marginBottom:5 }}>
                  {onboarding?.name ? `${t("g.namaste")}, ${onboarding.name.split(" ")[0]}${t("g.ji")}! 🙏` : `${t("g.namaste")}! 🙏`}
                </div>
                <div className="hindi-body" style={{ fontSize:12, color:"#9ca3af", marginBottom:10 }}>
                  {i18nInst.language === "en"
                    ? new Date().toLocaleDateString("en-IN", { weekday:"long", day:"numeric", month:"long" })
                    : `${_VARA[new Date().getDay()]} · ${_hindiDate(new Date())}`}
                </div>
                <div style={{ display:"inline-flex", alignItems:"center", gap:6, background:"rgba(249,115,22,0.07)", border:"1px solid rgba(249,115,22,0.15)", borderRadius:10, padding:"6px 12px" }}>
                  <span style={{ fontSize:13 }}>✨</span>
                  <span className="hindi-body" style={{ fontSize:11, color:"#C2410C", fontWeight:600 }}>{t("g.guidance_pill")}</span>
                </div>
              </div>
              <div style={{ width:48, height:48, borderRadius:16, background:"linear-gradient(135deg,#fbbf24,#d97706)", display:"flex", alignItems:"center", justifyContent:"center", flexShrink:0, boxShadow:"0 4px 14px rgba(251,191,36,0.4)" }}>
                <span style={{ fontSize:26, fontFamily:"'Noto Serif Devanagari',serif", color:"#7c2d12", lineHeight:1 }}>ॐ</span>
              </div>
            </div>
          </div>


          {/* Quick Services */}
          <div style={{ padding:"4px 16px 16px", background:"#fff" }}>
            <div style={{ display:"grid", gridTemplateColumns:"repeat(4,1fr)", gap:"14px 6px" }}>
              {[
                { icon:"🔯", label:t("qs.kundli_ai"),    action:()=>navigate("/free-kundli") },
                { icon:"💑", label:tx("कुंडली मिलान","Kundli Milan"), action:()=>navigate("/matching") },
                { icon:"♈",  label:t("qs.horoscope"),   action:()=>navigate("/rashifal") },
                { icon:"🃏", label:t("qs.tarot"),        action:()=>navigate("/tarot") },
                { icon:"🔢", label:t("qs.numerology"),   action:()=>navigate("/numerology") },
                { icon:"🏹", label:t("qs.ram_shalaka"),  action:()=>navigate("/ram-shalaka") },
                { icon:"🖐️", label:t("qs.palmistry"),   action:()=>{ window.location.href="/hastrekha.html"; } },
                { icon:"🕐", label:t("qs.muhurat"),      action:()=>navigate("/muhurat") },
              ].map((s,i) => (
                <button key={i} onClick={s.action}
                  style={{ display:"flex", flexDirection:"column", alignItems:"center", gap:7, background:"none", border:"none", cursor:"pointer", padding:0 }}>
                  <div style={{ width:58, height:58, borderRadius:20, background:"linear-gradient(145deg,#EA580C,#F97316)", display:"flex", alignItems:"center", justifyContent:"center", boxShadow:"0 5px 16px rgba(234,88,12,0.28)" }}>
                    <span style={{ fontSize:26 }}>{s.icon}</span>
                  </div>
                  <span style={{ fontSize:11, fontWeight:600, color:"#374151", fontFamily:"'Calibri','Carlito',sans-serif", textAlign:"center", lineHeight:1.2 }}>{s.label}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Rahukaal live counter */}
          <div style={{ margin:"0 16px 16px" }}>
            <div style={{ background:"linear-gradient(135deg,#fef3c7,#fde68a)", borderRadius:14, padding:"10px 14px", border:"1px solid #fde047", display:"flex", alignItems:"center", gap:10 }}>
              <span style={{ fontSize:18 }}>⏰</span>
              <span className="hindi-body" style={{ fontSize:12, fontWeight:700, color:"#92400e", flex:1 }}>{rahuLabel}</span>
              <button onClick={() => navigate("/panchang")} style={{ background:"rgba(180,83,9,0.12)", border:"none", borderRadius:8, padding:"8px 12px", minHeight:36, fontSize:11, color:"#b45309", fontWeight:700, cursor:"pointer", fontFamily:"'Calibri','Carlito','Noto Sans Devanagari',sans-serif", whiteSpace:"nowrap" }}>{t("g.panchang_btn")}</button>
            </div>
          </div>

          {/* Live users + trust strip */}
          <div style={{ margin:"0 16px 18px", background:"#fff", borderRadius:14, padding:"10px 14px", border:"1px solid rgba(249,115,22,0.12)", display:"flex", alignItems:"center", justifyContent:"space-around" }}>
            {[
              { val:`${liveUsers.toLocaleString("en-IN")}`, label:t("g.online") },
              { val:"★ 4.7", label:`854 ${t("g.rating")}` },
              { val:"15K+", label:t("g.users_lbl") },
            ].map((s,i) => (
              <div key={i} style={{ textAlign:"center" }}>
                <div style={{ fontWeight:900, fontSize:15, color:"#C2410C", fontFamily:"'Calibri','Carlito',sans-serif", lineHeight:1 }}>{s.val}</div>
                <div className="hindi-body" style={{ fontSize:11, color:"#6b7280", marginTop:2 }}>{s.label}</div>
              </div>
            ))}
          </div>
        </section>

        {/* 1. Ravivar Ka Ashirvad */}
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
              <div className="rounded-2xl overflow-hidden border border-orange-100" style={{ boxShadow: "0 2px 16px rgba(249,115,22,0.10)" }}>
                <div style={{ background: "linear-gradient(135deg,#EA580C,#F97316)", padding: "12px 16px", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                  <div className="flex items-center gap-2">
                    <span style={{ fontSize: 20 }}>{tip.emoji}</span>
                    <div>
                      <div className="hindi-title" style={{ color: "#fff", fontSize: 13, fontWeight: 700 }}>{tip.day}{t("s.ashirvad")}</div>
                      <div className="hindi-body" style={{ color: "rgba(255,255,255,0.75)", fontSize: 10 }}>{t("s.ashirvad_sub")}</div>
                    </div>
                  </div>
                  <button onClick={shareMsg} className="hindi-body"
                    style={{ background: "rgba(255,255,255,0.15)", border: "1px solid rgba(255,255,255,0.3)", borderRadius: 10, color: "#fff", padding: "10px 12px", minHeight:44, fontSize: 11, fontWeight: 600, cursor: "pointer", display: "flex", alignItems: "center", gap: 6 }}>
                    <svg viewBox="0 0 24 24" width="13" height="13" fill="white"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/></svg>
                    Share
                  </button>
                </div>
                <div className="bg-white" style={{ padding: "14px 16px" }}>
                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, marginBottom: 12 }}>
                    <div style={{ background: "#fff7ed", borderRadius: 12, padding: "10px 12px", border: "1px solid rgba(249,115,22,0.1)" }}>
                      <div style={{ fontSize: 10, color: "#6b7280", textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: 3 }}>{t("s.deity")}</div>
                      <div className="hindi-title" style={{ fontSize: 13, fontWeight: 700, color: "#C2410C" }}>🙏 {tip.devta}</div>
                    </div>
                    <div style={{ background: "#fff7ed", borderRadius: 12, padding: "10px 12px", border: "1px solid rgba(249,115,22,0.1)" }}>
                      <div style={{ fontSize: 10, color: "#6b7280", textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: 3 }}>{t("s.lucky_sign")}</div>
                      <div className="hindi-title" style={{ fontSize: 13, fontWeight: 700, color: "#C2410C" }}>♈ {tip.rashi}</div>
                    </div>
                  </div>
                  <div style={{ background: "linear-gradient(135deg,#fef3c7,#fde68a)", borderRadius: 12, padding: "10px 14px", marginBottom: 10, border: "1px solid #fde047" }}>
                    <div style={{ fontSize: 9, color: "#92400e", textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: 4 }}>{t("s.todays_mantra")}</div>
                    <div className="hindi-title" style={{ fontSize: 15, fontWeight: 900, color: "#C2410C", letterSpacing: "0.02em" }}>{tip.mantra}</div>
                  </div>
                  <div style={{ background: "#f0fdf4", borderRadius: 12, padding: "10px 14px", border: "1px solid #86efac" }}>
                    <div style={{ fontSize: 9, color: "#15803d", textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: 4 }}>{t("s.todays_upay")}</div>
                    <div className="hindi-body" style={{ fontSize: 13, color: "#166534", fontWeight: 600 }}>{tip.upay}</div>
                  </div>
                </div>
              </div>
            </section>
          );
        })()}

        {/* 2. Aaj Ka Upay */}
        <section ref={addToRefs} className="mb-5 opacity-0 translate-y-4 transition-all duration-700 delay-300">
          <div className="flex items-center justify-between px-4 mb-3">
            <h3 className="hindi-title font-bold text-base" style={{ color: "#C2410C" }}>{t("s.upay_title")}</h3>
            <span className="text-xs text-orange-500 font-medium cursor-pointer" onClick={() => navigate("/upay")}>{t("s.see_more")}</span>
          </div>
          <div className="flex gap-3 px-4 overflow-x-auto hide-scrollbar pb-2">
            {[
              { icon: "💛", title: t("s.upay_dhan"),    sub: t("s.upay_dhan_sub"),    badge: t("s.upay_dhan_badge"),    badgeCls: "bg-yellow-50 text-yellow-700 border-yellow-200", msg: "धन प्राप्ति का उपाय बताएं" },
              { icon: "❤️", title: t("s.upay_prem"),    sub: t("s.upay_prem_sub"),    badge: t("s.upay_prem_badge"),    badgeCls: "bg-pink-50 text-pink-700 border-pink-200", msg: "प्रेम संबंध के लिए उपाय बताएं" },
              { icon: "🏆", title: t("s.upay_career"),  sub: t("s.upay_career_sub"),  badge: t("s.upay_career_badge"),  badgeCls: "bg-blue-50 text-blue-700 border-blue-200", msg: "करियर में सफलता के लिए उपाय बताएं" },
              { icon: "🏥", title: t("s.upay_health"),  sub: t("s.upay_health_sub"),  badge: t("s.upay_health_badge"),  badgeCls: "bg-green-50 text-green-700 border-green-200", msg: "स्वास्थ्य सुधार के लिए उपाय बताएं" },
            ].map((r, i) => (
              <div key={i} onClick={() => handleSend(r.msg)}
                className="w-44 flex-shrink-0 bg-white rounded-2xl p-3 cursor-pointer border border-orange-50 hover:-translate-y-1 transition-transform"
                style={{ boxShadow: "0 2px 16px rgba(249,115,22,0.10)" }} data-testid={`remedy-${i}`}>
                <div className="text-2xl mb-2">{r.icon}</div>
                <p className="hindi-body text-xs font-bold" style={{ color: "#C2410C" }}>{r.title}</p>
                <p className="hindi-body text-[11px] text-gray-400 mt-0.5">{r.sub}</p>
                <span className={`inline-block mt-2 text-[10px] px-2 py-0.5 rounded-full border ${r.badgeCls} hindi-body`}>{r.badge}</span>
              </div>
            ))}
          </div>
        </section>

        {/* 3. Puja Vidhi aur Vrat */}
        <section ref={addToRefs} className="mb-5 opacity-0 translate-y-4 transition-all duration-700 delay-500">
          <div className="flex items-center justify-between px-4 mb-3">
            <h3 className="hindi-title font-bold text-base" style={{ color: "#C2410C" }}>{t("s.puja_vrat")}</h3>
            <span className="text-xs text-orange-500 font-medium cursor-pointer" onClick={() => navigate("/panchang")}>{t("s.see_panchang")}</span>
          </div>
          <div className="flex gap-3 px-4 overflow-x-auto hide-scrollbar pb-2">
            {[
              { emoji: "🐘", label: t("s.puja_ganesh"),    path: "/ganesh-puja-vidhi" },
              { emoji: "🔱", label: t("s.puja_shiv"),     path: "/shiv-puja-vidhi" },
              { emoji: "🪔", label: t("s.puja_lakshmi"),  path: "/lakshmi-puja-vidhi" },
              { emoji: "🙏", label: t("s.puja_ekadashi"), path: "/ekadashi-2026" },
              { emoji: "🐘", label: t("s.puja_sankashti"),path: "/sankashti-chaturthi-2026" },
              { emoji: "🔱", label: t("s.puja_pradosh"),  path: "/pradosh-vrat-2026" },
              { emoji: "🪐", label: t("s.puja_navagraha"),path: "/navagraha-mantra" },
              { emoji: "🤖", label: t("s.puja_ai"),       path: "/ai-acharya-voice" },
            ].map(item => (
              <div key={item.path} onClick={() => navigate(item.path)}
                className="w-28 flex-shrink-0 bg-white rounded-2xl p-3 cursor-pointer border border-orange-50 hover:-translate-y-1 transition-transform text-center"
                style={{ boxShadow: "0 2px 12px rgba(249,115,22,0.08)" }}>
                <div className="text-2xl mb-2">{item.emoji}</div>
                <p className="hindi-body text-[11px] font-bold leading-tight" style={{ color: "#C2410C" }}>{item.label}</p>
              </div>
            ))}
            <div onClick={() => { window.location.href = `${import.meta.env.BASE_URL}jeevan-sahayak.html`; }}
              className="w-28 flex-shrink-0 bg-white rounded-2xl p-3 cursor-pointer border border-orange-50 hover:-translate-y-1 transition-transform text-center"
              style={{ boxShadow: "0 2px 12px rgba(249,115,22,0.08)" }}>
              <div className="text-2xl mb-2">🕉️</div>
              <p className="hindi-body text-[11px] font-bold leading-tight" style={{ color: "#C2410C" }}>जीवन सहायक</p>
            </div>
          </div>
        </section>

        {/* 4. Chat with AI Pandit Ji */}
        <section ref={addToRefs} className="px-4 mb-6 opacity-0 translate-y-4 transition-all duration-700 delay-500">
          <div className="rounded-2xl overflow-hidden border border-orange-200 relative"
            style={{ background: "linear-gradient(135deg,#fff7ed,#fef3c7)", boxShadow: "0 2px 16px rgba(249,115,22,0.10)" }}>
            <div className="absolute right-3 top-3 text-4xl opacity-20 pointer-events-none select-none">💬</div>
            <div className="p-4 relative z-10">
              <span className="text-white text-[9px] font-bold px-2 py-0.5 rounded-full mb-2 inline-block" style={{ background: "#F97316" }}>AI Powered</span>
              <h4 className="hindi-title font-bold text-base leading-tight mb-1" style={{ color: "#C2410C" }}>{tx("AI पंडित जी से चैट करें 💬", "Chat with AI Pandit Ji 💬")}</h4>
              <p className="hindi-body text-xs text-gray-600 mb-3">{tx("पूजा, कुंडली, उपाय या ज्योतिष — कुछ भी पूछें, तुरंत जवाब पाएं", "Puja, kundli, remedies or astrology — ask anything, get instant answers")}</p>

              {/* Quick topic chips */}
              <div style={{ display:"flex", gap:6, flexWrap:"wrap", marginBottom:12 }}>
                {["🪔 पूजा विधि", "🔯 कुंडली", "🌿 उपाय", "♈ राशिफल"].map(chip => (
                  <button key={chip} onClick={openChat}
                    className="hindi-body"
                    style={{ fontSize:10, fontWeight:600, padding:"4px 10px", borderRadius:20, border:"1.5px solid rgba(194,65,12,0.25)", background:"rgba(255,255,255,0.7)", color:"#C2410C", cursor:"pointer" }}>
                    {chip}
                  </button>
                ))}
              </div>

              <button onClick={openChat}
                className="hindi-body w-full"
                style={{ height:42, border:"none", borderRadius:12, background:"linear-gradient(135deg,#EA580C,#F97316)", color:"#fff", fontWeight:900, fontSize:14, cursor:"pointer", display:"flex", alignItems:"center", justifyContent:"center", gap:8, boxShadow:"0 4px 14px rgba(234,88,12,0.35)" }}
                data-testid="button-pooja-start">
                <span style={{ fontSize:16 }}>💬</span> अभी चैट शुरू करें
              </button>
            </div>
          </div>
        </section>


        {/* 7. Panchang Section — tithi/rahukaal from sunrise (Udayadi); nakshatra/yoga/karana live */}
        {(() => {
          const { today: _today, p: _p, sun: _sun, shubh: _shubh, amritKaal: _amritKaal, rk: _rk, rkActive: _rkActive, rkAmritOverlap: _rkAmritOverlap } = panchangData;
          // Nakshatra / yoga / karana: use live values recomputed at current time
          const _lp = livePanchang;
          const _rows: Array<{ icon: string; label: string; value: ReactNode; sub?: string; flashKey?: string }> = [
            { icon: "🌅", label: t("panchang.sunrise"),   value: `${_fmtAMPM(_sun.rise, _tzDeltaH)} ${_localTzLabel}` },
            { icon: "🌇", label: t("panchang.sunset"),    value: `${_fmtAMPM(_sun.set,  _tzDeltaH)} ${_localTzLabel}` },
            {
              icon: "🌙", label: t("panchang.nakshatra"),
              value: <>{ld.NAKSH[_lp.nakshatraIdx]} (<PanchangCountdown endMs={_lp.nkEndMs} />)</>,
              sub:   `${_fmtAMPM(_lp.nkEndAbsH)} तक · तत्पश्चात ${_lp.nextNaksh}`,
              flashKey: "nakshatra",
            },
            {
              icon: "🪐", label: t("panchang.yoga"),
              value: <>{ld.YOGA[_lp.yogaIdx]} (<PanchangCountdown endMs={_lp.yogaEndMs} />)</>,
              sub:   `${_fmtAMPM(_lp.yogaEndAbsH)} तक · तत्पश्चात ${_lp.nextYoga}`,
              flashKey: "yoga",
            },
            {
              icon: "🌀", label: t("panchang.karan"),
              value: <>{ld.KARAN[_lp.karanIdx]} (<PanchangCountdown endMs={_lp.karanEndMs} />)</>,
              sub:   `${_fmtAMPM(_lp.karanEndAbsH)} तक · तत्पश्चात ${_lp.nextKaran}`,
              flashKey: "karan",
            },
          ];
          return (
            <section ref={addToRefs} className="px-4 mb-5 opacity-0 translate-y-4 transition-all duration-700 delay-300">
              <div className="flex items-center justify-between mb-3">
                <h3 className="hindi-title font-bold text-base" style={{ color: "#C2410C" }}>📅 {t("panchang.title")}</h3>
                <button onClick={() => navigate("/panchang")} className="text-xs text-orange-500 font-medium cursor-pointer border-none bg-transparent" style={{ padding:"8px 4px", minHeight:44 }}>{t("panchang.detail")}</button>
              </div>
              <div className="bg-white rounded-2xl overflow-hidden border border-orange-100" style={{ boxShadow: "0 2px 16px rgba(249,115,22,0.10)" }} data-testid="panchang-card">
                {/* Date header */}
                <div className="px-4 py-3 flex items-center justify-between" style={{ background: "linear-gradient(90deg,#fff7ed,#fef3e2)" }}>
                  <div>
                    <p className="text-xs text-orange-500 font-medium uppercase tracking-wide">{t("panchang.today")}</p>
                    <p className="hindi-title font-bold text-sm" style={{ color: "#C2410C" }}>
                      {ld.LUNAR_MONTHS[_p.lunarMonthIdx]} {ld.PAKSHA[_p.isShukla ? 0 : 1]} {ld.TITHI[_p.tithiIdx]}, वि.सं. {_p.vikramSamvat}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-xs text-gray-500">
                      {_today.getDate()} {_ENG_MON[_today.getMonth()]} {_today.getFullYear()}
                    </p>
                    <p className="hindi-body text-xs text-orange-600 font-medium">{ld.VARA[_p.vara]}</p>
                    <button
                      onClick={() => setShowLocationSheet(true)}
                      className="flex items-center gap-0.5 mt-0.5 cursor-pointer border-none bg-transparent group"
                      style={{ padding:"6px 2px", minHeight:36 }}
                      title="स्थान बदलें"
                    >
                      <span className="text-[9px] text-gray-400 font-medium group-hover:text-orange-500 transition-colors" style={{ fontFamily: "'Calibri','Carlito',sans-serif" }}>
                        📍 {userCity}, IST
                      </span>
                      <span className="text-[9px] text-gray-300 group-hover:text-orange-400 transition-colors ml-0.5">✎</span>
                    </button>
                  </div>
                </div>
                {/* Rows */}
                <div className="px-4 py-1">
                  {_rows.map((row, i) => (
                    <div key={i}
                      className={`flex items-center justify-between py-2.5${row.flashKey && flashingRows.has(row.flashKey) ? " panchang-row-flash" : ""}`}
                      style={{ borderBottom: i < _rows.length-1 ? "1px solid rgba(249,115,22,0.08)" : "none" }}>
                      <div className="flex items-center gap-2">
                        <span className="w-7 h-7 rounded-lg flex items-center justify-center text-sm" style={{ background: "#fff7ed" }}>{row.icon}</span>
                        <span className="hindi-body text-sm text-gray-600">{row.label}</span>
                      </div>
                      <div className="text-right">
                        <span className="hindi-body text-sm font-semibold" style={{ color: "#C2410C" }}>{row.value}</span>
                        {row.sub && <p className="hindi-body text-xs text-orange-500 mt-0.5">{row.sub}</p>}
                      </div>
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
                    : "1.5px solid rgba(249,115,22,0.12)",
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
                    color: ekadashiLabel.startsWith("🌟") ? "#92400e" : "#C2410C",
                    letterSpacing: "0.01em",
                  }}>
                    {ekadashiLabel}
                  </span>
                  {!ekadashiLabel.startsWith("🌟") && (
                    <span style={{
                      fontSize: 9,
                      fontFamily: "'Calibri','Carlito',sans-serif",
                      fontWeight: 800,
                      color: "#b45309",
                      background: "rgba(180,83,9,0.1)",
                      borderRadius: 6,
                      padding: "2px 6px",
                      whiteSpace: "nowrap",
                    }}>LIVE</span>
                  )}
                </div>

                {/* Amrit Kaal (night) + Rahukaal */}
                <div className="grid grid-cols-2 gap-3 px-4 pb-1 pt-2">
                  <div className="rounded-xl p-3 text-center border-2 border-green-100" style={{ background: "#f0fdf4" }}>
                    <p className="text-[10px] font-bold text-green-700 uppercase tracking-wide mb-1">✦ अमृत काल</p>
                    <p className="hindi-body text-[11px] font-bold text-green-800">{_amritKaal.time}</p>
                    <p className="hindi-body text-[9px] text-green-600 mt-0.5">रात्रि चोघड़िया</p>
                  </div>
                  <div className="rounded-xl p-3 text-center border-2 border-red-100" style={{ background: _rkActive ? "#fee2e2" : "#fff5f5" }}>
                    <p className="text-[10px] font-bold text-red-700 uppercase tracking-wide mb-1">⚠ {t("panchang.rahukaal")}</p>
                    <p className="hindi-body text-[11px] font-bold text-red-800">{_rk.s} – {_rk.e}</p>
                    <p className="hindi-body text-[9px] text-red-600 mt-0.5">{t("panchang.avoid")}</p>
                    {_rkActive && <p className="text-[9px] font-bold text-red-700 mt-1">{t("panchang.active")}</p>}
                  </div>
                </div>
                {/* Daytime Amrit Choghadiya note — separate from night Amrit Kaal */}
                <div className={`mx-4 mb-3 rounded-lg px-3 py-2 border ${_rkAmritOverlap ? "border-amber-200 bg-amber-50" : "border-green-100 bg-green-50"}`}>
                  <p className="hindi-body text-[10px] font-semibold" style={{ color: _rkAmritOverlap ? "#92400e" : "#166534" }}>
                    {_rkAmritOverlap
                      ? `⚠ अमृत चोघड़िया (${_shubh.time}) आज राहुकाल के साथ है — दिन में शुभ कार्य से बचें`
                      : `✦ अमृत चोघड़िया (दिन): ${_shubh.time}`}
                  </p>
                </div>
                {/* Share buttons */}
                <div style={{ padding: "12px 16px", borderTop: "1px solid rgba(249,115,22,0.08)", display: "flex", gap: "10px" }}>
                  {/* Image card share */}
                  <button
                    data-testid="panchang-image-share"
                    disabled={panchangShareLoading}
                    onClick={async () => {
                      const cardArgs = {
                        gregorianDate: `${_today.getDate()} ${_ENG_MON[_today.getMonth()]} ${_today.getFullYear()}`,
                        vara: ld.VARA[_p.vara],
                        lunarDate: `${ld.LUNAR_MONTHS[_p.lunarMonthIdx]} ${ld.PAKSHA[_p.isShukla ? 0 : 1]} ${ld.TITHI[_p.tithiIdx]}, वि.सं. ${_p.vikramSamvat}`,
                        sunrise: `${_fmtAMPM(_sun.rise, _tzDeltaH)} ${_localTzLabel}`,
                        sunset: `${_fmtAMPM(_sun.set,  _tzDeltaH)} ${_localTzLabel}`,
                        nakshatra: `${ld.NAKSH[_lp.nakshatraIdx]} (${_fmtAMPM(_lp.nkEndAbsH)} तक)`,
                        yoga: `${ld.YOGA[_lp.yogaIdx]} (${_fmtAMPM(_lp.yogaEndAbsH)} तक)`,
                        karan: `${ld.KARAN[_lp.karanIdx]} (${_fmtAMPM(_lp.karanEndAbsH)} तक)`,
                        shubhTime: _shubh.time,
                        shubhName: _shubh.name,
                        rahuStart: _rk.s,
                        rahuEnd: _rk.e,
                        locationLabel: userCity,
                        tzLabel: _localTzLabel,
                      };
                      const fp = JSON.stringify(cardArgs);
                      const cached = shareCardCacheRef.current;
                      if (cached && cached.fp === fp) {
                        setSharePreviewBlob(cached.blob);
                        setSharePreviewTitle("आज का पंचांग");
                        setSharePreviewData(cardArgs);
                        setSharePreviewUrl(URL.createObjectURL(cached.blob));
                        return;
                      }
                      setPanchangShareLoading(true);
                      try {
                        const blob = await generatePanchangCard(cardArgs);
                        shareCardCacheRef.current = { fp, blob };
                        const url = URL.createObjectURL(blob);
                        setSharePreviewBlob(blob);
                        setSharePreviewTitle("आज का पंचांग");
                        setSharePreviewData(cardArgs);
                        setSharePreviewUrl(url);
                      } catch {
                        // ignore
                      } finally {
                        setPanchangShareLoading(false);
                      }
                    }}
                    style={{
                      flex: 1, padding: "12px 8px", border: "none", borderRadius: "14px",
                      background: panchangShareLoading
                        ? "rgba(194,65,12,0.5)"
                        : "linear-gradient(135deg,#EA580C,#C2410C)",
                      color: "#fff", fontWeight: 700, fontSize: "13px", cursor: panchangShareLoading ? "not-allowed" : "pointer",
                      display: "flex", alignItems: "center", justifyContent: "center", gap: "7px",
                      fontFamily: "'Noto Sans Devanagari', sans-serif",
                      boxShadow: "0 4px 16px rgba(194,65,12,0.30)",
                      transition: "opacity 0.2s",
                    }}
                  >
                    {panchangShareLoading ? (
                      <>
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden="true" className="animate-spin">
                          <path d="M21 12a9 9 0 1 1-6.219-8.56" strokeLinecap="round"/>
                        </svg>
                        बन रहा है…
                      </>
                    ) : (
                      <>
                        <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true">
                          <rect x="3" y="3" width="18" height="18" rx="3"/>
                          <circle cx="8.5" cy="8.5" r="1.5"/>
                          <polyline points="21 15 16 10 5 21"/>
                        </svg>
                        इमेज शेयर करें
                      </>
                    )}
                  </button>
                  {/* WhatsApp text share */}
                  <button
                    onClick={() => {
                      const d = _today;
                      const dateStr = `${d.getDate()} ${_ENG_MON[d.getMonth()]} ${d.getFullYear()}`;
                      const text =
`🪔 *आज का पंचांग — संकटहरण*
━━━━━━━━━━━━━━━━━━
📅 *${dateStr} | ${ld.VARA[_p.vara]}*
🔱 ${ld.LUNAR_MONTHS[_p.lunarMonthIdx]} ${ld.PAKSHA[_p.isShukla ? 0 : 1]} ${ld.TITHI[_p.tithiIdx]}, वि.सं. ${_p.vikramSamvat}

🌅 सूर्योदय: *${_fmtAMPM(_sun.rise, _tzDeltaH)} ${_localTzLabel}*
🌇 सूर्यास्त: *${_fmtAMPM(_sun.set,  _tzDeltaH)} ${_localTzLabel}*
🌙 नक्षत्र: *${ld.NAKSH[_lp.nakshatraIdx]}*
🪐 योग: *${ld.YOGA[_lp.yogaIdx]}*
🌀 करण: *${ld.KARAN[_lp.karanIdx]}*

🌙 *अमृत काल (रात्रि)*
⏰ ${_amritKaal.time}

✦ *अमृत चोघड़िया (दिन)*
⏰ ${_shubh.time}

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
                      flex: 1, padding: "12px 8px", border: "none", borderRadius: "14px",
                      background: "linear-gradient(135deg,#25d366,#128c7e)",
                      color: "#fff", fontWeight: 700, fontSize: "13px", cursor: "pointer",
                      display: "flex", alignItems: "center", justifyContent: "center", gap: "7px",
                      fontFamily: "'Noto Sans Devanagari', sans-serif",
                      boxShadow: "0 4px 16px rgba(37,211,102,0.30)",
                    }}
                  >
                    <svg viewBox="0 0 24 24" width="17" height="17" fill="currentColor" aria-hidden="true">
                      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
                    </svg>
                    {t("panchang.share")}
                  </button>
                </div>
              </div>
            </section>
          );
        })()}

        {/* 6. AI Visheshagya — Voice Agents */}
        <section ref={addToRefs} className="opacity-0 translate-y-4 transition-all duration-700 delay-150">
          <div className="px-4 pt-5 pb-4 relative overflow-hidden" style={{ background:"#FFF7ED", borderTop:"8px solid #f9fafb" }}>
            <div style={{ position:"absolute",top:-50,right:-50,width:160,height:160,borderRadius:"50%",background:"radial-gradient(circle,rgba(234,88,12,0.2),transparent)",pointerEvents:"none" }}/>
            <div style={{ position:"absolute",bottom:-30,left:-30,width:130,height:130,borderRadius:"50%",background:"radial-gradient(circle,rgba(249,115,22,0.12),transparent)",pointerEvents:"none" }}/>
            <div className="hindi-title" style={{ position:"absolute",right:8,top:"50%",transform:"translateY(-50%)",fontSize:130,color:"rgba(249,115,22,0.06)",pointerEvents:"none",lineHeight:1,userSelect:"none" }}>ॐ</div>
            <div className="flex items-center justify-between mb-4 relative z-10">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <span style={{ fontSize:20 }}>🎙️</span>
                  <span className="hindi-title font-black" style={{ fontSize:18,color:"#C2410C" }}>{t("s.visheshagya")}</span>
                  <span className="flex items-center gap-1 px-2 py-0.5 rounded-full"
                    style={{ background:"rgba(22,163,74,0.12)",border:"1px solid rgba(22,163,74,0.35)",fontSize:8,fontWeight:800,color:"#16A34A",letterSpacing:.4 }}>
                    <span style={{ width:5,height:5,borderRadius:"50%",background:"#16A34A",display:"inline-block",animation:"pulseDot 2s ease-in-out infinite" }}/>
                    LIVE
                  </span>
                </div>
                <p className="hindi-body" style={{ fontSize:11,color:"#EA580C" }}>{t("s.visheshagya_sub")}</p>
              </div>
              <button onClick={() => window.location.href = "/voice-agent.html"}
                style={{ background:"linear-gradient(135deg,#EA580C,#F97316)",color:"#fff",border:"none",borderRadius:99,padding:"7px 14px",fontSize:10,fontWeight:800,cursor:"pointer",boxShadow:"0 3px 14px rgba(234,88,12,0.45)",letterSpacing:.3,fontFamily:"'Calibri','Carlito',sans-serif",flexShrink:0 }}>
                {t("s.voice_ai_btn")}
              </button>
            </div>
            <div className="grid grid-cols-2 gap-2.5 relative z-10">
              {([
                { icon:"🔯", name:t("s.agent_kundli"),  sub:"Kundli Analysis",  agent:"kundli",    iconBg:"linear-gradient(135deg,#fef3c7,#fde68a)", glow:"rgba(251,191,36,0.35)" },
                { icon:"💑", name:t("s.agent_vivah"),   sub:"Marriage Guidance", agent:"vivah",     iconBg:"linear-gradient(135deg,#fce7f3,#fbcfe8)", glow:"rgba(244,114,182,0.35)" },
                { icon:"🏆", name:t("s.agent_career"),  sub:"Career & Business", agent:"career",    iconBg:"linear-gradient(135deg,#dcfce7,#86efac)",  glow:"rgba(34,197,94,0.30)"  },
                { icon:"🪔", name:t("s.agent_puja"),    sub:"Puja & Remedies",  agent:"puja",      iconBg:"linear-gradient(135deg,#fff7ed,#fed7aa)", glow:"rgba(234,88,12,0.35)"  },
                { icon:"🏢", name:"Corporate Jyotish AI",sub:"Business Astro",   agent:"corporate", iconBg:"linear-gradient(135deg,#e0f2fe,#bae6fd)", glow:"rgba(56,189,248,0.30)" },
              ]).map((a, i) => (
                <div key={i}
                  onClick={() => window.location.href = `/voice-agent.html?agent=${a.agent}`}
                  className={i === 4 ? "col-span-2" : ""}
                  style={{ background:"#fff", border:"1.5px solid rgba(249,115,22,0.15)", borderRadius:18,
                    padding: i === 4 ? "14px 16px" : "16px 12px", cursor:"pointer",
                    transition:"all .2s", display: i === 4 ? "flex" : "block",
                    alignItems: i === 4 ? "center" : undefined, gap: i === 4 ? 14 : undefined,
                    position:"relative", overflow:"hidden" }}
                  data-testid={`ai-agent-${a.agent}`}
                  onMouseEnter={e => { (e.currentTarget as HTMLDivElement).style.boxShadow = `0 0 0 1.5px ${a.glow}, 0 6px 28px ${a.glow}`; }}
                  onMouseLeave={e => { (e.currentTarget as HTMLDivElement).style.boxShadow = "none"; }}
                  onPointerDown={e => { (e.currentTarget as HTMLDivElement).style.transform="scale(0.97)"; }}
                  onPointerUp={e => { (e.currentTarget as HTMLDivElement).style.transform="scale(1)"; }}
                >
                  <div style={{ position:"absolute",top:-20,right:-20,width:60,height:60,borderRadius:"50%",background:`radial-gradient(circle,${a.glow},transparent)`,pointerEvents:"none" }}/>
                  <div style={{ width:46,height:46,borderRadius:14,background:a.iconBg,display:"flex",alignItems:"center",justifyContent:"center",fontSize:22,marginBottom: i===4?0:10,flexShrink:0,boxShadow:`0 4px 14px ${a.glow}` }}>
                    {a.icon}
                  </div>
                  <div style={{ flex: i===4?1:undefined }}>
                    <p className="hindi-body font-bold" style={{ color:"#C2410C",fontSize: i===4?13:12,lineHeight:1.3,marginBottom:3 }}>{a.name}</p>
                    <p style={{ color:"#9CA3AF",fontSize:10,fontFamily:"'Calibri','Carlito',sans-serif" }}>{a.sub}</p>
                    <div style={{ display:"flex",alignItems:"center",gap:6,marginTop:8 }}>
                      <span style={{ width:6,height:6,borderRadius:"50%",background:"#16A34A",display:"inline-block",flexShrink:0,boxShadow:"0 0 6px #22c55e" }}/>
                      <span style={{ color:"#16A34A",fontSize:10,fontFamily:"'Calibri','Carlito',sans-serif",fontWeight:600 }}>{t("s.voice_call")}</span>
                    </div>
                  </div>
                  <span style={{ position:"absolute",top:8,right:8,background:"#F97316",color:"#fff",fontSize:7,fontWeight:800,padding:"2px 7px",borderRadius:99,letterSpacing:.3,fontFamily:"'Calibri','Carlito',sans-serif" }}>AI</span>
                </div>
              ))}
            </div>
            <button onClick={() => window.location.href = "/voice-agent.html"}
              className="w-full mt-3 relative z-10 hindi-title"
              style={{ background:"#F97316",color:"#fff",border:"none",borderRadius:16,padding:"15px 16px",fontSize:15,fontWeight:800,cursor:"pointer",letterSpacing:.3,boxShadow:"0 4px 20px rgba(249,115,22,0.4)" }}>
              {t("s.voice_cta")}
            </button>
          </div>
        </section>

        {/* 7. Viral Share Kare */}
        <section ref={addToRefs} className="px-4 mb-4 opacity-0 translate-y-4 transition-all duration-700 delay-150">
          <div className="flex items-center justify-between mb-3">
            <h3 className="hindi-title font-bold text-base" style={{ color:"#C2410C" }}>{t("s.viral_title")}</h3>
            <span className="hindi-body" style={{ fontSize:10, color:"#ea580c", fontWeight:700, background:"rgba(234,88,12,0.1)", padding:"3px 8px", borderRadius:20 }}>{t("s.trending")}</span>
          </div>
          <div className="grid grid-cols-1 gap-2.5">
            <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:10 }}>
              <div onClick={() => navigate("/lucky-number")} style={{ background:"linear-gradient(135deg,#1c1917,#44403c)", borderRadius:18, padding:14, cursor:"pointer", border:"1px solid rgba(251,191,36,0.25)", position:"relative", overflow:"hidden" }}>
                <div style={{ position:"absolute", top:-12, right:-12, fontSize:60, opacity:0.12 }}>🔢</div>
                <div style={{ fontSize:28, marginBottom:6 }}>🔢</div>
                <div className="hindi-title" style={{ fontSize:13, color:"#fbbf24", fontWeight:800, marginBottom:3 }}>Daily Lucky Number</div>
                <div className="hindi-body" style={{ fontSize:10, color:"rgba(251,191,36,0.6)", lineHeight:1.5 }}>WhatsApp Status पर Share करें</div>
                <div style={{ marginTop:8, fontSize:10, color:"#ea580c", fontWeight:700, fontFamily:"'Calibri','Carlito',sans-serif" }}>10M+ Daily Shares →</div>
              </div>
              <div onClick={() => navigate("/celebrity-kundli")} style={{ background:"linear-gradient(135deg,#EA580C,#F97316)", borderRadius:18, padding:14, cursor:"pointer", border:"1px solid rgba(249,115,22,0.3)", position:"relative", overflow:"hidden" }}>
                <div style={{ position:"absolute", top:-12, right:-12, fontSize:60, opacity:0.12 }}>⭐</div>
                <div style={{ fontSize:28, marginBottom:6 }}>🌟</div>
                <div className="hindi-title" style={{ fontSize:13, color:"#fff", fontWeight:800, marginBottom:3 }}>Celebrity Kundli Match</div>
                <div className="hindi-body" style={{ fontSize:10, color:"rgba(255,255,255,0.75)", lineHeight:1.5 }}>Virat जैसी राशि है आपकी?</div>
                <div style={{ marginTop:8, fontSize:10, color:"#fff", fontWeight:700, fontFamily:"'Calibri','Carlito',sans-serif" }}>Ultra Viral →</div>
              </div>
            </div>
            <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:10 }}>
              <div onClick={() => navigate("/birth-personality")} style={{ background:"linear-gradient(135deg,#0c4a6e,#0369a1)", borderRadius:18, padding:14, cursor:"pointer", border:"1px solid rgba(56,189,248,0.25)", position:"relative", overflow:"hidden" }}>
                <div style={{ position:"absolute", top:-12, right:-12, fontSize:60, opacity:0.12 }}>🧿</div>
                <div style={{ fontSize:28, marginBottom:6 }}>🧿</div>
                <div className="hindi-title" style={{ fontSize:13, color:"#7dd3fc", fontWeight:800, marginBottom:3 }}>Birth Personality</div>
                <div className="hindi-body" style={{ fontSize:10, color:"rgba(125,211,252,0.65)", lineHeight:1.5 }}>जन्म तारीख से जानें खुद को</div>
                <div style={{ marginTop:8, fontSize:10, color:"#38bdf8", fontWeight:700, fontFamily:"'Calibri','Carlito',sans-serif" }}>Like Meesho Viral →</div>
              </div>
              <div onClick={() => navigate("/prediction-2026")} style={{ background:"linear-gradient(135deg,#78350f,#b45309)", borderRadius:18, padding:14, cursor:"pointer", border:"1px solid rgba(251,191,36,0.3)", position:"relative", overflow:"hidden" }}>
                <div style={{ position:"absolute", top:-12, right:-12, fontSize:60, opacity:0.12 }}>🔮</div>
                <div style={{ fontSize:28, marginBottom:6 }}>🔮</div>
                <div className="hindi-title" style={{ fontSize:13, color:"#fbbf24", fontWeight:800, marginBottom:3 }}>2026 Prediction Poster</div>
                <div className="hindi-body" style={{ fontSize:10, color:"rgba(251,191,36,0.6)", lineHeight:1.5 }}>Instagram Story + Watermark</div>
                <div style={{ marginTop:8, fontSize:10, color:"#f59e0b", fontWeight:700, fontFamily:"'Calibri','Carlito',sans-serif" }}>200+ Impressions/Share →</div>
              </div>
            </div>
            <div onClick={() => navigate("/challenge")} style={{ background:"linear-gradient(135deg,#EA580C,#F97316)", borderRadius:18, padding:"14px 16px", cursor:"pointer", border:"1px solid rgba(251,191,36,0.35)", position:"relative", overflow:"hidden", display:"flex", alignItems:"center", gap:14 }}>
              <div style={{ position:"absolute", right:-10, top:"50%", transform:"translateY(-50%)", fontSize:80, opacity:0.1 }}>🔥</div>
              <div style={{ fontSize:36 }}>🔥</div>
              <div style={{ flex:1 }}>
                <div className="hindi-title" style={{ fontSize:14, color:"#fbbf24", fontWeight:900, marginBottom:2 }}>#SankaTaranChallenge</div>
                <div className="hindi-body" style={{ fontSize:11, color:"rgba(251,191,36,0.75)", lineHeight:1.5 }}>अपनी राशि का 2026 भाग्य देखो → Tag करो 3 दोस्तों को</div>
                <div style={{ marginTop:6, fontSize:10, color:"#ea580c", fontWeight:700, fontFamily:"'Calibri','Carlito',sans-serif" }}>Viral Chain शुरू करें →</div>
              </div>
            </div>
          </div>
        </section>









        {/* 8. WhatsApp Channel */}
        <section ref={addToRefs} className="px-4 mb-4 opacity-0 translate-y-4 transition-all duration-700 delay-150">
          <WhatsAppChannelCard />
        </section>

        {/* 9. Muft Upkaran */}
        <section style={{ padding: "24px 16px 0" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 14 }}>
            <div style={{ width: 4, height: 22, background: "linear-gradient(180deg,#EA580C,#F97316)", borderRadius: 2 }} />
            <h2 className="hindi-title" style={{ color: "#C2410C", fontSize: 16, fontWeight: 800 }}>{t("s.muft_title")}</h2>
            <span style={{ marginLeft: 4, fontSize: 10, color: "#fff", background: "#F97316", padding: "1px 8px", borderRadius: 99, fontWeight: 700 }}>NEW</span>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
            {[
              { icon: "💕", label: t("s.muft_love"),    sub: "Love Compatibility",  path: "/love-calculator",   bg: "linear-gradient(135deg,#F97316,#FB923C)", badge: "135K/माह" },
              { icon: "💎", label: t("s.muft_gem"),     sub: "Gemstone Guide",      path: "/gemstone",          bg: "linear-gradient(135deg,#16A34A,#22C55E)", badge: "24K/माह" },
              { icon: "🪔", label: t("s.muft_fest"),    sub: "Festival Calendar",    path: "/festival-calendar", bg: "linear-gradient(135deg,#78350f,#d97706,#f59e0b)", badge: "30K/माह" },
              { icon: "⏰", label: t("s.muft_muhurat"), sub: "Muhurat Finder 2026", path: "/muhurat",            bg: "linear-gradient(135deg,#EA580C,#F97316)", badge: "60K/माह" },
            ].map(item => (
              <button key={item.path} onClick={() => navigate(item.path)}
                style={{ background: item.bg, borderRadius: 18, padding: "16px 14px",
                  border: "none", cursor: "pointer", textAlign: "left",
                  boxShadow: "0 4px 20px rgba(0,0,0,0.15)",
                  display: "flex", flexDirection: "column", gap: 4,
                  position: "relative", overflow: "hidden" }}>
                <span style={{ fontSize: 26 }}>{item.icon}</span>
                <span className="hindi-title" style={{ color: "#fff", fontSize: 13, fontWeight: 800, lineHeight: 1.2 }}>{item.label}</span>
                <span style={{ color: "rgba(255,255,255,0.7)", fontSize: 10 }}>{item.sub}</span>
                <span style={{ position: "absolute", top: 8, right: 8,
                  background: "rgba(255,255,255,0.2)", color: "#fff",
                  fontSize: 9, fontWeight: 700, padding: "2px 7px", borderRadius: 99 }}>
                  {item.badge}
                </span>
              </button>
            ))}
          </div>
        </section>

        {/* Footer */}
        <footer style={{ background: "#fff", borderTop: "1px solid rgba(249,115,22,0.1)", padding: "20px 16px 80px", textAlign: "center" }}>

          {/* English purpose statement — required for Google OAuth consent review */}
          <div style={{ background: "#fff7ed", borderRadius: 12, padding: "14px 16px", marginBottom: 16, textAlign: "left", border: "1px solid rgba(249,115,22,0.08)" }}>
            <p style={{ fontFamily: "'Calibri','Carlito',sans-serif", fontSize: 11, fontWeight: 700, color: "#C2410C", margin: "0 0 6px" }}>
              About Sankatharan
            </p>
            <p style={{ fontFamily: "'Calibri','Carlito',sans-serif", fontSize: 10, color: "#6b7280", margin: 0, lineHeight: 1.6 }}>
              Sankatharan is India's Hindi astrology and spiritual guidance platform. We provide free Vedic birth chart (Kundli) generation, daily horoscope (Rashifal) for all 12 zodiac signs, Panchang (almanac) with auspicious timings, AI-powered Pandit Ji for Pooja guidance, and remedies (Upay) for life challenges — all in Hindi, accessible to every Indian household.
            </p>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginTop: 8 }}>
              {["Free Kundli", "Daily Rashifal", "Panchang", "AI Pandit Ji", "Pooja Guide", "Remedies (Upay)", "Kundli Matching"].map(tag => (
                <span key={tag} style={{ fontFamily: "'Calibri','Carlito',sans-serif", fontSize: 9, background: "rgba(249,115,22,0.08)", color: "#C2410C", borderRadius: 20, padding: "2px 8px", fontWeight: 600 }}>{tag}</span>
              ))}
            </div>
          </div>

          <div style={{ fontSize: 24, marginBottom: 6 }}>🙏</div>
          <div className="hindi-title" style={{ color: "#C2410C", fontSize: 14, fontWeight: 700, marginBottom: 2 }}>संकटहरण</div>
          <div className="hindi-body" style={{ fontSize: 11, color: "#6b7280", marginBottom: 14 }}>{tx("वैदिक ज्योतिष · AI पंडित जी · आध्यात्मिक मार्गदर्शन", "Vedic Astrology · AI Pandit Ji · Spiritual Guidance")}</div>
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
          <div className="hindi-body" style={{ fontSize: 11, color: "#6b7280" }}>© 2024 Sankatharan · सर्वाधिकार सुरक्षित</div>
        </footer>






        {/* 12. Bottom Navigation — 5 items with floating AI center (56px, rises 16px) */}
        <nav
          className="fixed bottom-0 left-0 right-0 max-w-lg mx-auto bg-white border-t border-orange-100 z-40 bottom-nav-ios"
          style={{ boxShadow: "0 -4px 20px rgba(249,115,22,0.1)" }}
        >
          <div style={{ display:"flex", alignItems:"center", justifyContent:"space-around", paddingTop:8, paddingBottom:6 }}>
            {/* होम */}
            <button onClick={() => setActiveTab("home")}
              style={{ display:"flex", flexDirection:"column", alignItems:"center", gap:2, padding:"6px 12px", borderRadius:12, border:"none", background:activeTab==="home"?"rgba(249,115,22,0.07)":"transparent", cursor:"pointer", minWidth:48 }}
              data-testid="nav-home">
              <HomeIcon size={20} style={{ color: activeTab==="home"?"#F97316":"#6b7280" }} />
              <span style={{ fontSize:10, color:activeTab==="home"?"#F97316":"#6b7280", fontWeight:activeTab==="home"?700:400, fontFamily:"'Calibri','Carlito','Noto Sans Devanagari',sans-serif" }}>{t("nav.home")}</span>
            </button>

            {/* Consult */}
            <button onClick={() => { setActiveTab("consult"); navigate("/consult"); }}
              style={{ display:"flex", flexDirection:"column", alignItems:"center", gap:2, padding:"6px 12px", borderRadius:12, border:"none", background:activeTab==="consult"?"rgba(249,115,22,0.07)":"transparent", cursor:"pointer", minWidth:48 }}
              data-testid="nav-consult">
              <MessageCircle size={20} style={{ color: activeTab==="consult"?"#F97316":"#6b7280" }} />
              <span style={{ fontSize:10, color:activeTab==="consult"?"#F97316":"#6b7280", fontWeight:activeTab==="consult"?700:400, fontFamily:"'Calibri','Carlito','Noto Sans Devanagari',sans-serif" }}>{t("nav.consult")}</span>
            </button>

            {/* Center — Om / AI button */}
            <button
              onClick={() => { setActiveTab("chat"); openChat(); }}
              data-testid="nav-ai-center"
              aria-label="AI पंडित जी"
              style={{ display:"flex", flexDirection:"column", alignItems:"center", gap:2, padding:"4px 10px", borderRadius:14, border:"none", background:"linear-gradient(135deg,#fbbf24,#d97706)", cursor:"pointer", minWidth:56, boxShadow:"0 2px 10px rgba(251,191,36,0.4)" }}
            >
              <span style={{ fontSize:22, fontWeight:900, color:"#7c2d12", fontFamily:"'Noto Serif Devanagari',serif", lineHeight:1.1 }}>ॐ</span>
              <span style={{ fontSize:9, color:"#7c2d12", fontWeight:700, fontFamily:"'Calibri','Carlito',sans-serif", whiteSpace:"nowrap" }}>AI पंडित</span>
            </button>

            {/* राशिफल */}
            <button onClick={() => { setActiveTab("rashifal"); navigate("/rashifal"); }}
              style={{ display:"flex", flexDirection:"column", alignItems:"center", gap:2, padding:"6px 12px", borderRadius:12, border:"none", background:activeTab==="rashifal"?"rgba(249,115,22,0.07)":"transparent", cursor:"pointer", minWidth:48 }}
              data-testid="nav-rashifal">
              <Sparkles size={20} style={{ color: activeTab==="rashifal"?"#F97316":"#6b7280" }} />
              <span style={{ fontSize:10, color:activeTab==="rashifal"?"#F97316":"#6b7280", fontWeight:activeTab==="rashifal"?700:400, fontFamily:"'Calibri','Carlito','Noto Sans Devanagari',sans-serif" }}>{t("nav.rashifal")}</span>
            </button>

            {/* और ▾ */}
            <button onClick={() => setShowMoreDrawer(true)}
              style={{ display:"flex", flexDirection:"column", alignItems:"center", gap:2, padding:"6px 12px", borderRadius:12, border:"none", background:showMoreDrawer?"rgba(249,115,22,0.07)":"transparent", cursor:"pointer", minWidth:48 }}
              data-testid="nav-more">
              <MoreHorizontal size={20} style={{ color: showMoreDrawer?"#F97316":"#6b7280" }} />
              <span style={{ fontSize:10, color:showMoreDrawer?"#F97316":"#6b7280", fontWeight:showMoreDrawer?700:400, fontFamily:"'Calibri','Carlito','Noto Sans Devanagari',sans-serif" }}>{t("nav.more_short")}</span>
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
              boxShadow: "0 -8px 40px rgba(249,115,22,0.12)",
              animation: "slideUp .25s cubic-bezier(.32,1.1,.56,1) both",
            }}>
              {/* Handle */}
              <div style={{ display: "flex", justifyContent: "center", paddingTop: 12, paddingBottom: 4 }}>
                <div style={{ width: 40, height: 4, borderRadius: 99, background: "#e5e7eb" }} />
              </div>

              {/* Title */}
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "8px 20px 14px" }}>
                <span className="hindi-title" style={{ color: "#C2410C", fontSize: 16, fontWeight: 800 }}>सभी सेवाएं</span>
                <button onClick={() => setShowMoreDrawer(false)}
                  style={{ background: "rgba(249,115,22,0.07)", border: "none", borderRadius: 99, width: 44, height: 44, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 16, color: "#6b7280" }}>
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
                    style={{ background: "#fff7ed", border: "1px solid rgba(249,115,22,0.08)", borderRadius: 16,
                      padding: "14px 12px", cursor: "pointer",
                      display: "flex", flexDirection: "column", alignItems: "flex-start", gap: 6 }}>
                    <span style={{ fontSize: 26, lineHeight: 1 }}>{item.icon}</span>
                    <div>
                      <div className="hindi-body" style={{ fontSize: 13, color: "#1f2937", fontWeight: 700, lineHeight: 1.2 }}>{item.label}</div>
                      <div style={{ fontSize: 10, color: "#6b7280", fontFamily: "'Calibri','Carlito',sans-serif", marginTop: 2 }}>{item.sub}</div>
                    </div>
                  </button>
                ))}
              </div>

              {/* Tier 3 entry — Profile */}
              <div style={{ margin: "0 16px 8px", borderTop: "1px solid rgba(249,115,22,0.08)", paddingTop: 10 }}>
                <button onClick={() => { setShowMoreDrawer(false); navigate(user ? "/profile" : "/login"); }}
                  style={{ width: "100%", background: "transparent", border: "none", borderRadius: 14, padding: "10px 8px",
                    cursor: "pointer", display: "flex", alignItems: "center", gap: 12 }}>
                  <div style={{ width: 40, height: 40, borderRadius: 12, flexShrink: 0,
                    background: "linear-gradient(135deg,#EA580C,#F97316)",
                    display: "flex", alignItems: "center", justifyContent: "center", fontSize: 20 }}>
                    👤
                  </div>
                  <div style={{ textAlign: "left" }}>
                    <div className="hindi-body" style={{ fontSize: 14, color: "#1f2937", fontWeight: 700 }}>{tx("प्रोफाइल & सेटिंग्स", "Profile & Settings")}</div>
                    <div style={{ fontSize: 11, color: "#6b7280", fontFamily: "'Calibri','Carlito',sans-serif" }}>Settings · Privacy · About</div>
                  </div>
                  <div style={{ marginLeft: "auto", color: "#F97316", fontSize: 18 }}>›</div>
                </button>
              </div>

              <div style={{ height: 8 }} />
            </div>
          </>
        )}
      </div>

      {/* WhatsApp FAB */}

      {/* AI Chat Window */}
      <div
        className={`fixed z-50 bg-white rounded-2xl overflow-hidden flex flex-col transition-all duration-300 ${chatOpen ? "opacity-100 scale-100 pointer-events-auto" : "opacity-0 scale-90 pointer-events-none"}`}
        style={{
          bottom: "168px",
          right: "12px",
          width: "min(380px, calc(100vw - 24px))",
          height: "min(540px, calc(100vh - 200px))",
          boxShadow: "0 20px 60px rgba(0,0,0,0.15), 0 0 0 1px rgba(249,115,22,0.1)",
          transformOrigin: "bottom right",
        }}
        data-testid="chat-window"
      >
        {/* Chat Header */}
        <div style={{ background: "linear-gradient(135deg,#EA580C,#F97316)", flexShrink: 0 }} className="px-4 py-3 flex items-center gap-3">
          <div
            className="w-10 h-10 rounded-full border-2 flex-shrink-0"
            style={{ borderColor: "rgba(255,255,255,0.4)", overflow: "hidden" }}
          >
            <img src="/pandit-avatar.jpg" alt="AI पंडित जी" style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "center top" }} />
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
              style={{ background: "#fff7ed", borderColor: "rgba(249,115,22,0.2)", color: "#C2410C" }}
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
                <div className="w-7 h-7 rounded-full flex-shrink-0" style={{ overflow: "hidden" }}>
                  <img src="/pandit-avatar.jpg" alt="" style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "center top" }} />
                </div>
              )}
              {(msg.type === "upsell" || msg.type === "paywall") ? (
                <div style={{ background: "linear-gradient(135deg,#fffbeb,#fff7ed)", border: "1.5px solid rgba(249,115,22,0.2)", borderRadius: 16, padding: "14px", width: "100%" }}>
                  <p className="hindi-title" style={{ color: "#C2410C", fontSize: 13, fontWeight: 800, marginBottom: 4 }}>⏱️ आज के ५ मुफ्त मिनट समाप्त!</p>
                  <p className="hindi-body" style={{ color: "#374151", fontSize: 11.5, marginBottom: 10, lineHeight: 1.6 }}>
                    मात्र ₹19 में ३ मिनट और पाएं — एकदम आसान, कोई subscription नहीं ✨
                  </p>
                  <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                    <button
                      onClick={() => { setPaywallPlan("micro"); setShowPaywall(true); }}
                      style={{ width: "100%", padding: "10px", borderRadius: 12, border: "none",
                        background: "linear-gradient(135deg,#EA580C,#F97316)", color: "#fff",
                        fontSize: 13, fontWeight: 700, cursor: "pointer",
                        fontFamily: "'Noto Serif Devanagari',serif" }}
                    >
                      🔓 ₹19 में ३ मिनट और पाएं
                    </button>
                    <button
                      onClick={() => { setChatOpen(false); navigate("/free-kundli"); }}
                      style={{ width: "100%", padding: "8px", borderRadius: 10, border: "1.5px solid #F97316",
                        background: "#fff", color: "#F97316", fontSize: 11, fontWeight: 700, cursor: "pointer",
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
                      ? { background: "linear-gradient(135deg,#EA580C,#F97316)", color: "#fff", borderBottomRightRadius: 4 }
                      : { background: "#fff7ed", color: "#3b1a08", borderBottomLeftRadius: 4, border: "1px solid rgba(249,115,22,0.1)" }
                  }
                >
                  {msg.content || (msg.role === "assistant" && <span className="opacity-40">...</span>)}
                </div>
              )}
            </div>
          ))}

          {isTyping && (
            <div className="flex gap-2 items-end self-start">
              <div className="w-7 h-7 rounded-full flex-shrink-0" style={{ overflow: "hidden" }}>
                <img src="/pandit-avatar.jpg" alt="" style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "center top" }} />
              </div>
              <div className="px-3 py-2.5 rounded-2xl flex items-center gap-1" style={{ background: "#fff7ed", border: "1px solid rgba(249,115,22,0.1)", borderBottomLeftRadius: 4 }}>
                {[0, 1, 2].map((i) => (
                  <span
                    key={i}
                    className="w-1.5 h-1.5 rounded-full bg-orange-400 opacity-50 inline-block"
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
                <p className="hindi-title" style={{ fontSize:16, fontWeight:900, color:"#C2410C", margin:0 }}>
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
                    style={{ border:`2px solid ${paywallPlan===plan.key?"#F97316":"#e5e7eb"}`,
                      borderRadius:14, padding:"12px 14px", cursor:"pointer",
                      background:paywallPlan===plan.key?"#fff7ed":"#fff",
                      display:"flex", alignItems:"center", gap:12, position:"relative",
                      transition:"all .15s" }}
                  >
                    {plan.badge && (
                      <div style={{ position:"absolute", top:-9, right:12,
                        background: plan.key==="month" ? "#16A34A" : "#F97316",
                        color:"#fff", fontSize:8, padding:"2px 8px",
                        borderRadius:99, fontFamily:"'Calibri','Carlito',sans-serif", whiteSpace:"nowrap", letterSpacing:.3 }}>
                        {plan.badge}
                      </div>
                    )}
                    <div style={{ width:18, height:18, borderRadius:"50%",
                      border:`2px solid ${paywallPlan===plan.key?"#F97316":"#d1d5db"}`,
                      background:paywallPlan===plan.key?"#F97316":"transparent",
                      flexShrink:0, transition:"all .15s" }} />
                    <div style={{ flex:1 }}>
                      <div style={{ display:"flex", alignItems:"baseline", gap:6 }}>
                        <span className="hindi-title" style={{ fontSize:18, fontWeight:900, color:"#F97316" }}>{plan.price}</span>
                        <span className="hindi-body" style={{ fontSize:11, fontWeight:700, color:"#111" }}>{plan.label}</span>
                      </div>
                      <div className="hindi-body" style={{ fontSize:10, color:"#6b7280", marginTop:1 }}>{plan.sub}</div>
                    </div>
                    {plan.rate && (
                      <div style={{ fontSize:10, color:"#6b7280", fontFamily:"'Calibri','Carlito',sans-serif", textAlign:"right", flexShrink:0 }}>{plan.rate}</div>
                    )}
                  </div>
                ))}
              </div>

              {/* Razorpay CTA */}
              <button
                onClick={handleRazorpayPay}
                disabled={rzpLoading}
                style={{ width:"100%", background: rzpLoading ? "#9ca3af" : "linear-gradient(135deg,#EA580C,#F97316)",
                  color:"#fff", border:"none", borderRadius:14, padding:"14px",
                  fontSize:15, fontWeight:700, cursor: rzpLoading ? "not-allowed" : "pointer",
                  fontFamily:"'Noto Serif Devanagari',serif", marginBottom:10,
                  boxShadow: rzpLoading ? "none" : "0 4px 16px rgba(249,115,22,0.35)",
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

              <p className="hindi-body" style={{ textAlign:"center", fontSize:10, color:"#6b7280", marginTop:4 }}>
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
            placeholder={t("ai.placeholder")}
            className="flex-1 rounded-3xl px-4 py-2 text-[13px] outline-none hindi-body transition-colors"
            style={{
              border: "1.5px solid rgba(249,115,22,0.2)",
              background: "#fff7ed",
              color: "#3b1a08",
            }}
            onFocus={(e) => (e.target.style.borderColor = "#F97316")}
            onBlur={(e) => (e.target.style.borderColor = "rgba(249,115,22,0.2)")}
            data-testid="chat-input"
          />
          <button
            onClick={() => handleSend()}
            disabled={!inputText.trim() || isTyping}
            className="w-9 h-9 rounded-full flex items-center justify-center border-none cursor-pointer flex-shrink-0 transition-all disabled:opacity-50 disabled:cursor-not-allowed hover:scale-110"
            style={{ background: "linear-gradient(135deg,#EA580C,#F97316)", color: "#fff" }}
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
            <div style={{ display:"flex",alignItems:"center",gap:10,padding:"14px 16px",borderBottom:"1px solid rgba(249,115,22,0.1)" }}>
              <Search style={{ color:"#F97316",flexShrink:0 }} size={18}/>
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
                  { icon:"✋",label:"हस्तरेखा",sub:"हथेली ज्योतिष",link:"/hastrekha.html" },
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
                    onClick={()=>{ setShowSearch(false); item.link.endsWith(".html") ? (window.location.href=item.link) : navigate(item.link); }}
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
                      <span style={{ display:"block",fontFamily:"'Noto Serif Devanagari',serif",fontWeight:700,fontSize:13.5,color:"#C2410C" }}>{item.label}</span>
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
      {sharePreviewUrl && sharePreviewBlob && (
        <SharePreviewModal
          imageUrl={sharePreviewUrl}
          blob={sharePreviewBlob}
          cardTitle={sharePreviewTitle}
          cardData={sharePreviewData ?? undefined}
          onClose={() => {
            URL.revokeObjectURL(sharePreviewUrl);
            setSharePreviewUrl(null);
            setSharePreviewBlob(null);
            setSharePreviewData(null);
          }}
        />
      )}
      <LocationChangeSheet
        open={showLocationSheet}
        currentCity={userCity}
        onClose={() => setShowLocationSheet(false)}
        onSelectCity={setManualLocation}
        onRedetect={redetect}
      />
      <AppSidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />
    </>
  );
}
