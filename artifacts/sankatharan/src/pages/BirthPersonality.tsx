import { useState, useRef, useCallback } from "react";
import { useLocation } from "wouter";
import { useLang } from "../hooks/useLang";
import {
  lifePathNumber, PERSONALITY, reduceToDigit,
  drawCardBase, ensureFonts, canvasToBlob, whatsappShareUrl, wrapText
} from "@/lib/viralUtils";
import SharePreviewModal from "@/components/SharePreviewModal";

const W = 1080, H = 1920;

function drawPersonalityCard(canvas: HTMLCanvasElement, lp: number) {
  canvas.width = W; canvas.height = H;
  const ctx = canvas.getContext("2d")!;
  const p = PERSONALITY[lp] ?? PERSONALITY[9];

  drawCardBase(ctx, W, H, [p.bg, "#44403c", "#1c1917"]);

  // "जन्मांक" label
  ctx.fillStyle = "rgba(251,191,36,0.65)";
  ctx.font = `600 ${Math.round(W*0.048)}px 'Noto Sans Devanagari', serif`;
  ctx.textAlign = "center"; ctx.textBaseline = "middle";
  ctx.fillText("आपका जन्मांक", W/2, 490);

  // Symbol
  ctx.font = `${Math.round(W*0.18)}px serif`;
  ctx.fillText(p.symbol, W/2, 680);

  // BIG life path number
  ctx.save();
  ctx.shadowColor = "#fbbf24";
  ctx.shadowBlur = 100;
  ctx.fillStyle = "#fbbf24";
  ctx.font = `bold ${Math.round(W*0.38)}px 'Calibri','Carlito', sans-serif`;
  ctx.fillText(String(lp), W/2, 920);
  ctx.restore();

  // Personality type title
  ctx.fillStyle = "#fef3c7";
  ctx.font = `bold ${Math.round(W*0.072)}px 'Noto Serif Devanagari', serif`;
  ctx.fillText(p.title, W/2, 1040);

  // Divider
  ctx.strokeStyle = "rgba(251,191,36,0.35)";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(W*0.25, 1080); ctx.lineTo(W*0.75, 1080);
  ctx.stroke();

  // Traits as pill badges
  const PILL_W = 280, PILL_H = 80, GAP = 20;
  const totalW = p.traits.length * PILL_W + (p.traits.length-1) * GAP;
  const startX = (W - totalW) / 2;
  p.traits.forEach((trait, i) => {
    const px = startX + i * (PILL_W + GAP), py = 1110;
    ctx.fillStyle = "rgba(251,191,36,0.15)";
    ctx.strokeStyle = "rgba(251,191,36,0.45)";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect(px, py, PILL_W, PILL_H, PILL_H/2);
    ctx.fill(); ctx.stroke();
    ctx.fillStyle = "#fef3c7";
    ctx.font = `bold ${Math.round(W*0.038)}px 'Noto Sans Devanagari', serif`;
    ctx.textAlign = "center"; ctx.textBaseline = "middle";
    ctx.fillText(trait, px + PILL_W/2, py + PILL_H/2);
  });

  // Strengths
  ctx.fillStyle = "rgba(251,191,36,0.5)";
  ctx.font = `${Math.round(W*0.038)}px 'Noto Sans Devanagari', serif`;
  ctx.textAlign = "center"; ctx.textBaseline = "middle";
  ctx.fillText("विशेष शक्तियां:", W/2, 1260);

  ctx.fillStyle = "#fef3c7";
  ctx.font = `${Math.round(W*0.045)}px 'Noto Serif Devanagari', serif`;
  ctx.fillText(p.strengths.join("  ·  "), W/2, 1330);

  // Ruling planet
  ctx.fillStyle = "rgba(251,191,36,0.55)";
  ctx.font = `${Math.round(W*0.042)}px 'Noto Sans Devanagari', serif`;
  ctx.fillText(`शासक ग्रह: ${p.planet}`, W/2, 1430);

  // Description box
  ctx.fillStyle = "rgba(251,191,36,0.1)";
  ctx.strokeStyle = "rgba(251,191,36,0.3)";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(W*0.1, 1490, W*0.8, 160, 20);
  ctx.fill(); ctx.stroke();

  ctx.fillStyle = "rgba(251,191,36,0.65)";
  ctx.font = `italic ${Math.round(W*0.036)}px 'Noto Serif Devanagari', serif`;
  ctx.textAlign = "center"; ctx.textBaseline = "middle";
  wrapText(ctx, `जन्मांक ${lp} वाले लोग ${p.title} होते हैं — ${p.strengths[0]}, ${p.strengths[1]} और ${p.strengths[2]} इनकी पहचान है।`, W/2, 1545, W*0.72, 56);

  // CTA
  ctx.fillStyle = "rgba(251,191,36,0.4)";
  ctx.font = `${Math.round(W*0.033)}px 'Noto Sans Devanagari', serif`;
  ctx.fillText("अपना व्यक्तित्व जानें → sankatharan.in/birth-personality", W/2, 1670);
}

export default function BirthPersonality() {
  const [, navigate] = useLocation();
  const { tx } = useLang();
  const [dob, setDob] = useState("");
  const [lp, setLp] = useState<number | null>(null);
  const [sharing, setSharing] = useState(false);
  const [sharePreviewUrl, setSharePreviewUrl] = useState<string | null>(null);
  const [sharePreviewBlob, setSharePreviewBlob] = useState<Blob | null>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const generate = useCallback(async () => {
    if (!dob) return;
    const num = lifePathNumber(dob);
    setLp(num);
    await ensureFonts();
    requestAnimationFrame(() => { if (canvasRef.current) drawPersonalityCard(canvasRef.current, num); });
  }, [dob]);

  const p = lp !== null ? (PERSONALITY[lp] ?? PERSONALITY[9]) : null;

  async function handleShare() {
    if (!canvasRef.current) return;
    setSharing(true);
    try {
      const blob = await canvasToBlob(canvasRef.current);
      setSharePreviewBlob(blob);
      setSharePreviewUrl(URL.createObjectURL(blob));
    } finally {
      setSharing(false);
    }
  }

  const waText = lp !== null && p
    ? `${p.symbol} मेरा जन्मांक है *${lp}* — मैं एक *${p.title}* हूं!\nशक्तियां: ${p.strengths.join(", ")}\nतुम्हारा जन्मांक: sankatharan.in/birth-personality 🙏`
    : "";

  return (
    <div style={{ maxWidth:440, margin:"0 auto", minHeight:"100dvh", background:"#09090b", color:"#fff" }}>
      {/* Header */}
      <div style={{ display:"flex", alignItems:"center", gap:12, padding:"16px 16px 8px", borderBottom:"1px solid rgba(251,191,36,0.15)" }}>
        <button onClick={() => navigate("/")} style={{ background:"rgba(251,191,36,0.12)", border:"none", borderRadius:10, padding:"6px 12px", color:"#fbbf24", fontSize:16, cursor:"pointer" }}>←</button>
        <div>
          <div className="hindi-title" style={{ fontSize:16, fontWeight:800, color:"#fbbf24" }}>🧿 Birth Personality Card</div>
          <div className="hindi-body" style={{ fontSize:11, color:"rgba(251,191,36,0.6)" }}>{tx("आपकी जन्म तारीख आपके बारे में क्या कहती है", "What your birth date says about you")}</div>
        </div>
      </div>

      <div style={{ padding:20 }}>
        <div style={{ background:"rgba(251,191,36,0.08)", borderRadius:16, padding:20, marginBottom:16, border:"1px solid rgba(251,191,36,0.2)" }}>
          <div className="hindi-body" style={{ fontSize:13, color:"#fbbf24", marginBottom:8, fontWeight:600 }}>{tx("अपनी जन्म तिथि दर्ज करें", "Enter your date of birth")}</div>
          <input
            type="date" value={dob} onChange={e => setDob(e.target.value)}
            max={new Date().toISOString().slice(0,10)}
            style={{ width:"100%", background:"rgba(0,0,0,0.4)", border:"1px solid rgba(251,191,36,0.3)", borderRadius:10, padding:"10px 14px", color:"#fef3c7", fontSize:15, boxSizing:"border-box" }}
          />
          <button
            onClick={generate} disabled={!dob}
            style={{ width:"100%", marginTop:12, padding:"13px", border:"none", borderRadius:12, background: dob ? "linear-gradient(135deg,#4338ca,#7c3aed)" : "rgba(251,191,36,0.15)", color: dob ? "#fff" : "#6b5a2a", fontWeight:800, fontSize:15, cursor: dob ? "pointer":"not-allowed", fontFamily:"'Noto Serif Devanagari', serif" }}
          >
            {lp !== null ? tx("🔄 फिर से देखें", "🔄 View Again") : tx("🧿 मेरा व्यक्तित्व जानें", "🧿 Know My Personality")}
          </button>
        </div>

        {lp !== null && p && (
          <>
            {/* Personality badge */}
            <div style={{ background:`linear-gradient(135deg,${p.bg}cc,${p.bg}66)`, borderRadius:16, padding:"16px 20px", marginBottom:16, border:"1px solid rgba(251,191,36,0.3)", textAlign:"center" }}>
              <div style={{ fontSize:44, marginBottom:6 }}>{p.symbol}</div>
              <div className="hindi-title" style={{ fontSize:28, color:"#fbbf24", fontWeight:900 }}>{lp}</div>
              <div className="hindi-title" style={{ fontSize:18, color:"#fef3c7", fontWeight:800, marginTop:4 }}>{p.title}</div>
              <div className="hindi-body" style={{ fontSize:12, color:"rgba(255,255,255,0.55)", marginTop:4 }}>{tx("शासक ग्रह:", "Ruling Planet:")} {p.planet}</div>
            </div>

            {/* Traits */}
            <div style={{ display:"flex", gap:8, flexWrap:"wrap", marginBottom:16 }}>
              {p.traits.map(t => (
                <span key={t} style={{ padding:"5px 14px", borderRadius:20, background:"rgba(251,191,36,0.15)", border:"1px solid rgba(251,191,36,0.3)", color:"#fef3c7", fontSize:12, fontFamily:"'Noto Sans Devanagari', serif" }}>{t}</span>
              ))}
            </div>

            {/* Canvas card */}
            <div style={{ width:"100%", aspectRatio:"9/16", borderRadius:16, overflow:"hidden", boxShadow:"0 20px 60px rgba(0,0,0,0.7)", marginBottom:16 }}>
              <canvas ref={canvasRef} width={W} height={H} style={{ width:"100%", height:"100%", display:"block" }} />
            </div>

            <div style={{ display:"flex", gap:10 }}>
              <button onClick={handleShare} disabled={sharing} style={{ flex:1, padding:"13px", border:"none", borderRadius:12, background:"linear-gradient(135deg,#4338ca,#7c3aed)", color:"#fff", fontWeight:800, fontSize:14, cursor:"pointer" }}>
                {sharing ? "⏳" : "📤"} Share / Download
              </button>
              <a href={whatsappShareUrl(waText)} target="_blank" rel="noreferrer"
                style={{ display:"flex", alignItems:"center", padding:"13px 18px", borderRadius:12, background:"#25d366", color:"#fff", fontWeight:800, fontSize:13, textDecoration:"none" }}>
                💬 WA
              </a>
            </div>
          </>
        )}

        {lp === null && (
          <div style={{ display:"grid", gridTemplateColumns:"repeat(3,1fr)", gap:8, marginTop:8 }}>
            {Object.entries(PERSONALITY).map(([n, p]) => (
              <div key={n} style={{ background:"rgba(251,191,36,0.07)", borderRadius:12, padding:"10px 8px", textAlign:"center", border:"1px solid rgba(251,191,36,0.12)" }}>
                <div style={{ fontSize:24 }}>{p.symbol}</div>
                <div style={{ fontSize:13, color:"#fbbf24", fontWeight:700 }}>{n}</div>
                <div className="hindi-body" style={{ fontSize:10, color:"rgba(251,191,36,0.6)", marginTop:2 }}>{p.title}</div>
              </div>
            ))}
          </div>
        )}

        {sharePreviewUrl && sharePreviewBlob && (
          <SharePreviewModal
            imageUrl={sharePreviewUrl}
            blob={sharePreviewBlob}
            cardTitle={tx("जन्म व्यक्तित्व", "Birth Personality")}
            fileName="birth-personality-sankatharan.png"
            aspectRatio="9 / 16"
            onClose={() => {
              URL.revokeObjectURL(sharePreviewUrl);
              setSharePreviewUrl(null);
              setSharePreviewBlob(null);
            }}
          />
        )}
      </div>
    </div>
  );
}
