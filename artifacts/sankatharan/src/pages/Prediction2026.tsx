import { useState, useRef, useCallback } from "react";
import { useLocation } from "wouter";
import { useLang } from "../hooks/useLang";
import {
  RASHIS, PREDICTIONS_2026,
  drawCardBase, wrapText, ensureFonts, canvasToBlob, whatsappShareUrl
} from "@/lib/viralUtils";
import SharePreviewModal from "@/components/SharePreviewModal";

const W = 1080, H = 1920;

function drawPredictionCard(canvas: HTMLCanvasElement, rashiId: string) {
  canvas.width = W; canvas.height = H;
  const ctx = canvas.getContext("2d")!;
  const rashi = RASHIS.find(r => r.id === rashiId)!;
  const pred = PREDICTIONS_2026[rashiId]!;

  drawCardBase(ctx, W, H, rashi.gradient);

  // "2026" year stamp
  ctx.save();
  ctx.globalAlpha = 0.08;
  ctx.fillStyle = "#fbbf24";
  ctx.font = `bold ${Math.round(W*0.55)}px 'Calibri','Carlito', sans-serif`;
  ctx.textAlign = "center"; ctx.textBaseline = "middle";
  ctx.fillText("2026", W/2, H*0.52);
  ctx.restore();

  // Title
  ctx.fillStyle = "rgba(251,191,36,0.65)";
  ctx.font = `600 ${Math.round(W*0.046)}px 'Noto Sans Devanagari', serif`;
  ctx.textAlign = "center"; ctx.textBaseline = "middle";
  ctx.fillText("आपका 2026 राशिफल", W/2, 480);

  // Rashi emoji + name
  ctx.fillStyle = "#fbbf24";
  ctx.font = `bold ${Math.round(W*0.24)}px serif`;
  ctx.fillText(rashi.emoji, W/2, 740);

  ctx.fillStyle = "#fef3c7";
  ctx.font = `bold ${Math.round(W*0.082)}px 'Noto Serif Devanagari', serif`;
  ctx.fillText(rashi.hi + " राशि", W/2, 900);

  ctx.fillStyle = "rgba(251,191,36,0.45)";
  ctx.font = `${Math.round(W*0.036)}px 'Noto Sans Devanagari', serif`;
  ctx.fillText(`शासक: ${rashi.lord}  •  तत्व: ${rashi.element}`, W/2, 960);

  // Summary box
  ctx.fillStyle = "rgba(251,191,36,0.1)";
  ctx.strokeStyle = "rgba(251,191,36,0.35)";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(W*0.08, 1000, W*0.84, 260, 22);
  ctx.fill(); ctx.stroke();
  ctx.fillStyle = "#fef3c7";
  ctx.font = `${Math.round(W*0.038)}px 'Noto Serif Devanagari', serif`;
  ctx.textAlign = "center"; ctx.textBaseline = "top";
  wrapText(ctx, pred.summary, W/2, 1025, W*0.76, 60);

  // Three domains
  const domains = [
    { label:"💼 करियर", text:pred.career },
    { label:"💕 प्रेम",   text:pred.love   },
    { label:"🌿 स्वास्थ्य",text:pred.health },
  ];
  let domY = 1295;
  for (const dom of domains) {
    ctx.fillStyle = "rgba(251,191,36,0.15)";
    ctx.strokeStyle = "rgba(251,191,36,0.28)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(W*0.09, domY, W*0.82, 130, 16);
    ctx.fill(); ctx.stroke();

    ctx.fillStyle = "#fbbf24";
    ctx.font = `bold ${Math.round(W*0.038)}px 'Noto Sans Devanagari', serif`;
    ctx.textAlign = "left"; ctx.textBaseline = "top";
    ctx.fillText(dom.label, W*0.12, domY+14);

    ctx.fillStyle = "rgba(254,243,199,0.85)";
    ctx.font = `${Math.round(W*0.033)}px 'Noto Sans Devanagari', serif`;
    wrapText(ctx, dom.text, W*0.12, domY+60, W*0.78, 44);
    domY += 150;
  }

  // Lucky panel at bottom
  ctx.fillStyle = "#fbbf24";
  ctx.font = `bold ${Math.round(W*0.038)}px 'Noto Sans Devanagari', serif`;
  ctx.textAlign = "center"; ctx.textBaseline = "middle";
  ctx.fillText(`🍀 भाग्यांक: ${pred.lucky.num}  •  रंग: ${pred.lucky.color}  •  माह: ${pred.lucky.month}`, W/2, 1770);
}

export default function Prediction2026() {
  const [, navigate] = useLocation();
  const { tx } = useLang();
  const [selectedRashi, setSelectedRashi] = useState<string>("");
  const [shown, setShown] = useState(false);
  const [sharing, setSharing] = useState(false);
  const [sharePreviewUrl, setSharePreviewUrl] = useState<string | null>(null);
  const [sharePreviewBlob, setSharePreviewBlob] = useState<Blob | null>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const generate = useCallback(async () => {
    if (!selectedRashi) return;
    setShown(true);
    await ensureFonts();
    requestAnimationFrame(() => {
      if (canvasRef.current) drawPredictionCard(canvasRef.current, selectedRashi);
    });
  }, [selectedRashi]);

  const rashi = RASHIS.find(r => r.id === selectedRashi);
  const pred = selectedRashi ? PREDICTIONS_2026[selectedRashi] : null;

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

  const waText = rashi && pred
    ? `🌟 मेरा 2026 ${rashi.hi} राशिफल:\n"${pred.summary.slice(0,100)}..."\n🍀 भाग्यांक: ${pred.lucky.num} | रंग: ${pred.lucky.color}\nतुम्हारा 2026 राशिफल जानो: sankatharan.in/prediction-2026 🙏`
    : "";

  return (
    <div style={{ maxWidth:440, margin:"0 auto", minHeight:"100dvh", background:"#09090b", color:"#fff" }}>
      {/* Header */}
      <div style={{ display:"flex", alignItems:"center", gap:12, padding:"16px 16px 8px", borderBottom:"1px solid rgba(251,191,36,0.15)" }}>
        <button onClick={() => navigate("/")} style={{ background:"rgba(251,191,36,0.12)", border:"none", borderRadius:10, padding:"6px 12px", color:"#fbbf24", fontSize:16, cursor:"pointer" }}>←</button>
        <div>
          <div className="hindi-title" style={{ fontSize:16, fontWeight:800, color:"#fbbf24" }}>🔮 2026 Prediction Poster</div>
          <div className="hindi-body" style={{ fontSize:11, color:"rgba(251,191,36,0.6)" }}>{tx("Instagram Story बनाएं — Sankatharan watermark के साथ", "Create Instagram Story — with Sankatharan watermark")}</div>
        </div>
      </div>

      <div style={{ padding:20 }}>
        {/* Rashi selector */}
        <div style={{ background:"rgba(251,191,36,0.08)", borderRadius:16, padding:20, marginBottom:16, border:"1px solid rgba(251,191,36,0.2)" }}>
          <div className="hindi-body" style={{ fontSize:13, color:"#fbbf24", marginBottom:10, fontWeight:600 }}>{tx("अपनी राशि चुनें", "Choose Your Zodiac Sign")}</div>
          <div style={{ display:"grid", gridTemplateColumns:"repeat(4,1fr)", gap:8 }}>
            {RASHIS.map(r => (
              <button key={r.id} onClick={() => { setSelectedRashi(r.id); setShown(false); }}
                style={{ padding:"10px 4px", borderRadius:12, border:`2px solid ${selectedRashi===r.id?"#fbbf24":"rgba(251,191,36,0.2)"}`, background: selectedRashi===r.id?"rgba(251,191,36,0.2)":"rgba(255,255,255,0.04)", color:"#fef3c7", cursor:"pointer", textAlign:"center" }}>
                <div style={{ fontSize:20 }}>{r.emoji}</div>
                <div className="hindi-body" style={{ fontSize:9, color: selectedRashi===r.id?"#fbbf24":"rgba(251,191,36,0.6)", marginTop:2 }}>{r.hi}</div>
              </button>
            ))}
          </div>
          <button
            onClick={generate} disabled={!selectedRashi}
            style={{ width:"100%", marginTop:14, padding:"13px", border:"none", borderRadius:12, background: selectedRashi ? "linear-gradient(135deg,#b45309,#fbbf24)" : "rgba(251,191,36,0.15)", color: selectedRashi ? "#1c1917" : "#6b5a2a", fontWeight:800, fontSize:15, cursor: selectedRashi ? "pointer":"not-allowed", fontFamily:"'Noto Serif Devanagari', serif" }}
          >
            {shown ? tx("🔄 नया Poster बनाएं", "🔄 Create New Poster") : tx("🔮 2026 Prediction Poster बनाएं", "🔮 Create 2026 Prediction Poster")}
          </button>
        </div>

        {shown && rashi && pred && (
          <>
            {/* Prediction text preview */}
            <div style={{ background:`linear-gradient(135deg,${rashi.gradient[0]}cc,${rashi.gradient[1]}66)`, borderRadius:16, padding:"16px 20px", marginBottom:16, border:"1px solid rgba(251,191,36,0.3)" }}>
              <div style={{ display:"flex", alignItems:"center", gap:10, marginBottom:10 }}>
                <span style={{ fontSize:32 }}>{rashi.emoji}</span>
                <div>
                  <div className="hindi-title" style={{ fontSize:16, color:"#fef3c7", fontWeight:800 }}>{rashi.hi} राशि — 2026</div>
                  <div className="hindi-body" style={{ fontSize:11, color:"rgba(255,255,255,0.5)" }}>{rashi.lord} · {rashi.element}</div>
                </div>
              </div>
              <div className="hindi-body" style={{ fontSize:13, color:"rgba(254,243,199,0.9)", lineHeight:1.7, marginBottom:10 }}>{pred.summary}</div>
              <div style={{ display:"flex", gap:16, marginTop:8 }}>
                <div style={{ flex:1, padding:"8px 10px", background:"rgba(251,191,36,0.1)", borderRadius:10, border:"1px solid rgba(251,191,36,0.2)" }}>
                  <div className="hindi-body" style={{ fontSize:10, color:"#fbbf24", marginBottom:3 }}>💼 {tx("करियर", "Career")}</div>
                  <div className="hindi-body" style={{ fontSize:11, color:"rgba(254,243,199,0.8)", lineHeight:1.5 }}>{pred.career.slice(0,60)}…</div>
                </div>
                <div style={{ flex:1, padding:"8px 10px", background:"rgba(251,191,36,0.1)", borderRadius:10, border:"1px solid rgba(251,191,36,0.2)" }}>
                  <div className="hindi-body" style={{ fontSize:10, color:"#fbbf24", marginBottom:3 }}>💕 {tx("प्रेम", "Love")}</div>
                  <div className="hindi-body" style={{ fontSize:11, color:"rgba(254,243,199,0.8)", lineHeight:1.5 }}>{pred.love.slice(0,60)}…</div>
                </div>
              </div>
              <div className="hindi-body" style={{ fontSize:11, color:"#fbbf24", marginTop:10, textAlign:"center" }}>
                🍀 {tx("भाग्यांक","Lucky No.")}: {pred.lucky.num} &nbsp;·&nbsp; {tx("रंग","Colour")}: {pred.lucky.color} &nbsp;·&nbsp; {tx("माह","Month")}: {pred.lucky.month}
              </div>
            </div>

            {/* Canvas card */}
            <div style={{ width:"100%", aspectRatio:"9/16", borderRadius:16, overflow:"hidden", boxShadow:"0 20px 60px rgba(0,0,0,0.7)", marginBottom:16 }}>
              <canvas ref={canvasRef} width={W} height={H} style={{ width:"100%", height:"100%", display:"block" }} />
            </div>

            <div style={{ display:"flex", gap:10 }}>
              <button onClick={handleShare} disabled={sharing} style={{ flex:1, padding:"13px", border:"none", borderRadius:12, background:"linear-gradient(135deg,#b45309,#fbbf24)", color:"#1c1917", fontWeight:800, fontSize:14, cursor:"pointer" }}>
                {sharing ? "⏳" : "📤"} {tx("Instagram / Download", "Instagram / Download")}
              </button>
              <a href={whatsappShareUrl(waText)} target="_blank" rel="noreferrer"
                style={{ display:"flex", alignItems:"center", padding:"13px 18px", borderRadius:12, background:"#25d366", color:"#fff", fontWeight:800, fontSize:13, textDecoration:"none" }}>
                💬 WA
              </a>
            </div>
            <div className="hindi-body" style={{ fontSize:11, color:"rgba(251,191,36,0.5)", textAlign:"center", marginTop:10 }}>
              📸 {tx("Image में Sankatharan का watermark है — हर share = brand impression!", "Image includes Sankatharan watermark — every share = brand impression!")}
            </div>
          </>
        )}

        {sharePreviewUrl && sharePreviewBlob && (
          <SharePreviewModal
            imageUrl={sharePreviewUrl}
            blob={sharePreviewBlob}
            cardTitle={tx("राशिफल 2026", "Horoscope 2026")}
            fileName="prediction-2026-sankatharan.png"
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
