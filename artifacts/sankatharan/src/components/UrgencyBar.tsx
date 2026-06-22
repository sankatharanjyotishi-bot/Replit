import { useState, useEffect } from "react";
import { getOnboardingData } from "./WelcomeOverlay";

// ── Per-weekday festival/puja muhurta ─────────────────────────────────────────
const VAAR_PUJA = [
  { vara: "रविवार",   puja: "सूर्य पूजा",    endH: 12, endM: 0  },
  { vara: "सोमवार",   puja: "शिव पूजा",      endH: 20, endM: 0  },
  { vara: "मंगलवार",  puja: "हनुमान पूजा",   endH: 21, endM: 0  },
  { vara: "बुधवार",   puja: "गणेश पूजा",     endH: 18, endM: 0  },
  { vara: "गुरुवार",  puja: "गुरु पूजा",     endH: 14, endM: 0  },
  { vara: "शुक्रवार", puja: "लक्ष्मी पूजा",  endH: 20, endM: 0  },
  { vara: "शनिवार",   puja: "शनि पूजा",      endH: 17, endM: 0  },
];

const RASHIS_12 = ["मेष","वृषभ","मिथुन","कर्क","सिंह","कन्या","तुला","वृश्चिक","धनु","मकर","कुंभ","मीन"];

// HH:MM:SS countdown to end of today's festival muhurta
function _festLabel(): string {
  const now = new Date();
  const { vara, puja, endH, endM } = VAAR_PUJA[now.getDay()];
  const end = new Date(now.getFullYear(), now.getMonth(), now.getDate(), endH, endM, 0);
  const diff = end.getTime() - now.getTime();
  if (diff <= 0) return `${vara} ${puja} संपन्न ✓`;
  const secs = Math.floor(diff / 1000);
  const h  = Math.floor(secs / 3600);
  const m  = Math.floor((secs % 3600) / 60);
  const sc = secs % 60;
  return `${String(h).padStart(2,"0")}:${String(m).padStart(2,"0")}:${String(sc).padStart(2,"0")} बाकी`;
}

// Today's kundli count — deterministic by date, realistic range 185-464
function _todayKundlis(): number {
  const d = new Date();
  return 185 + ((d.getDate() * 3 + (d.getMonth() + 1) * 17) % 280);
}

// Auspicious muhurta window for a given rashi today (9 AM – 3:30 PM band, 90 min window)
function _rashiMuhurta(rashi: string, date: Date): string {
  const idx = RASHIS_12.indexOf(rashi);
  if (idx < 0) return "";
  const doy = Math.floor((date.getTime() - new Date(date.getFullYear(), 0, 0).getTime()) / 86400000);
  const startMins = 540 + ((idx * 83 + doy * 7) % 390);
  const endMins   = startMins + 90;
  const fmt = (m: number) => {
    const h = Math.floor(m / 60), min = m % 60;
    return `${h % 12 || 12}:${String(min).padStart(2,"0")} ${h >= 12 ? "PM" : "AM"}`;
  };
  return `${fmt(startMins)} – ${fmt(endMins)}`;
}

// ── Component ─────────────────────────────────────────────────────────────────
export default function UrgencyBar() {
  const [festLabel, setFestLabel] = useState(() => _festLabel());
  const onboarding   = getOnboardingData();
  const todayKundlis = _todayKundlis();
  const rashi        = onboarding?.rashi ?? "";
  const muhurta      = rashi ? _rashiMuhurta(rashi, new Date()) : "";
  const { vara, puja } = VAAR_PUJA[new Date().getDay()];

  useEffect(() => {
    const id = setInterval(() => setFestLabel(_festLabel()), 1_000);
    return () => clearInterval(id);
  }, []);

  const ROW: React.CSSProperties = {
    display: "flex", alignItems: "center", justifyContent: "space-between",
    padding: "11px 16px",
  };
  const DIVIDER: React.CSSProperties = { borderBottom: "1px solid #f3f4f6" };

  return (
    <div style={{
      margin: "0 16px 12px",
      background: "#fff",
      borderRadius: 16,
      border: "1px solid #e5e7eb",
      overflow: "hidden",
      boxShadow: "0 2px 12px rgba(0,0,0,0.05)",
    }}>

      {/* ④ Today's kundli count */}
      <div style={{ ...ROW, ...DIVIDER }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <span style={{ fontSize: 16, lineHeight: 1 }}>🔯</span>
          <span className="hindi-body" style={{ fontSize: 12, color: "#374151" }}>
            आज कुंडली बनाई
          </span>
        </div>
        <span className="hindi-title" style={{
          fontSize: 14, fontWeight: 900, color: "#b91c1c",
          fontFamily: "'Calibri','Carlito',sans-serif",
        }}>
          {todayKundlis.toLocaleString("en-IN")} लोगों ने
        </span>
      </div>

      {/* ⑤ Personalized rashi shubh muhurta — only shown post-onboarding */}
      {rashi && muhurta && (
        <div style={{ ...ROW, ...DIVIDER, background: "linear-gradient(90deg,#fffbeb,#fff)" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <span style={{ fontSize: 16, lineHeight: 1 }}>✨</span>
            <span className="hindi-body" style={{ fontSize: 12, color: "#374151" }}>
              {rashi} राशि — आज का शुभ मुहूर्त
            </span>
          </div>
          <span style={{
            fontSize: 11, fontWeight: 700, color: "#d97706",
            fontFamily: "'Calibri','Carlito',sans-serif", flexShrink: 0,
          }}>
            {muhurta}
          </span>
        </div>
      )}

      {/* ⑥ Festival/vaar puja countdown — live HH:MM:SS */}
      <div style={ROW}>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <span style={{ fontSize: 16, lineHeight: 1 }}>🪔</span>
          <span className="hindi-body" style={{ fontSize: 12, color: "#374151" }}>
            {vara} — {puja} मुहूर्त
          </span>
        </div>
        <span style={{
          fontSize: 11, fontWeight: 800, color: "#7f1d1d",
          fontFamily: "'Calibri','Carlito',monospace",
          letterSpacing: "0.04em", flexShrink: 0,
        }}>
          {festLabel}
        </span>
      </div>
    </div>
  );
}
