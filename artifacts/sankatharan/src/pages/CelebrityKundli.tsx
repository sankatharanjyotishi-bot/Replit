import { useState, useRef, useCallback } from "react";
import { useLocation } from "wouter";
import { useLang } from "../hooks/useLang";
import {
  rashiFromDob, getCelebsByRashi, RASHIS,
  drawCardBase, wrapText, ensureFonts, canvasToBlob, whatsappShareUrl
} from "@/lib/viralUtils";
import SharePreviewModal from "@/components/SharePreviewModal";

const W = 1080, H = 1920;

function drawCelebCard(canvas: HTMLCanvasElement, rashiId: string, celebName: string, celebEmoji: string, celebTrait: string, rashiHi: string) {
  canvas.width = W; canvas.height = H;
  const ctx = canvas.getContext("2d")!;
  const rashi = RASHIS.find(r => r.id === rashiId)!;

  drawCardBase(ctx, W, H, rashi.gradient);

  // "राशि मिलान" header
  ctx.fillStyle = "rgba(251,191,36,0.65)";
  ctx.font = `600 ${Math.round(W*0.048)}px 'Noto Sans Devanagari', serif`;
  ctx.textAlign = "center"; ctx.textBaseline = "middle";
  ctx.fillText("✨ राशि मिलान", W/2, 500);

  // Rashi symbol
  ctx.font = `bold ${Math.round(W*0.28)}px serif`;
  ctx.fillStyle = "#fbbf24";
  ctx.save();
  ctx.shadowColor = rashi.color;
  ctx.shadowBlur = 60;
  ctx.fillText(rashi.emoji, W/2, 760);
  ctx.restore();

  // Rashi name
  ctx.fillStyle = "#fef3c7";
  ctx.font = `bold ${Math.round(W*0.085)}px 'Noto Serif Devanagari', serif`;
  ctx.fillText(rashiHi + " राशि", W/2, 930);

  // Divider
  ctx.strokeStyle = "rgba(251,191,36,0.35)";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(W*0.2, 970); ctx.lineTo(W*0.8, 970);
  ctx.stroke();

  // "आपकी राशि ... जैसी है!" text
  ctx.fillStyle = "rgba(251,191,36,0.75)";
  ctx.font = `600 ${Math.round(W*0.042)}px 'Noto Sans Devanagari', serif`;
  ctx.fillText("आपकी राशि है बिल्कुल", W/2, 1030);

  // Celebrity emoji large
  ctx.font = `${Math.round(W*0.2)}px serif`;
  ctx.fillText(celebEmoji, W/2, 1220);

  // Celebrity name
  ctx.fillStyle = "#fef3c7";
  ctx.font = `bold ${Math.round(W*0.075)}px 'Noto Serif Devanagari', serif`;
  ctx.fillText("जैसी!", W/2, 1330);

  ctx.fillStyle = "#fbbf24";
  ctx.font = `bold ${Math.round(W*0.065)}px 'Noto Serif Devanagari', serif`;
  ctx.fillText(celebName, W/2, 1420);

  // Common trait badge
  ctx.fillStyle = "rgba(251,191,36,0.15)";
  ctx.strokeStyle = "rgba(251,191,36,0.4)";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(W*0.15, 1480, W*0.7, 90, 18);
  ctx.fill(); ctx.stroke();
  ctx.fillStyle = "#fef3c7";
  ctx.font = `${Math.round(W*0.038)}px 'Noto Sans Devanagari', serif`;
  ctx.textAlign = "center"; ctx.textBaseline = "middle";
  ctx.fillText(`दोनों: ${celebTrait}`, W/2, 1525);

  // Lucky planet
  ctx.fillStyle = "rgba(251,191,36,0.5)";
  ctx.font = `${Math.round(W*0.035)}px 'Noto Sans Devanagari', serif`;
  ctx.fillText(`शासक ग्रह: ${rashi.lord}  •  तत्व: ${rashi.element}`, W/2, 1630);
}

export default function CelebrityKundli() {
  const [, navigate] = useLocation();
  const { tx } = useLang();
  const [dob, setDob] = useState("");
  const [result, setResult] = useState<{ rashi: ReturnType<typeof rashiFromDob>; celebs: ReturnType<typeof getCelebsByRashi> } | null>(null);
  const [selectedCeleb, setSelectedCeleb] = useState(0);
  const [sharing, setSharing] = useState(false);
  const [sharePreviewUrl, setSharePreviewUrl] = useState<string | null>(null);
  const [sharePreviewBlob, setSharePreviewBlob] = useState<Blob | null>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const generate = useCallback(async () => {
    if (!dob) return;
    const rashi = rashiFromDob(dob);
    const celebs = getCelebsByRashi(rashi.id);
    setResult({ rashi, celebs });
    setSelectedCeleb(0);
    await ensureFonts();
    const celeb = celebs[0];
    if (celeb && canvasRef.current) {
      requestAnimationFrame(() => {
        drawCelebCard(canvasRef.current!, rashi.id, celeb.nameHi, celeb.emoji, celeb.trait, rashi.hi);
      });
    }
  }, [dob]);

  function pickCeleb(idx: number) {
    setSelectedCeleb(idx);
    if (!result) return;
    const celeb = result.celebs[idx];
    if (celeb && canvasRef.current) {
      drawCelebCard(canvasRef.current, result.rashi.id, celeb.nameHi, celeb.emoji, celeb.trait, result.rashi.hi);
    }
  }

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

  const celeb = result?.celebs[selectedCeleb];
  const waText = result && celeb
    ? `🌟 मेरी *${result.rashi.hi}* राशि है — बिल्कुल ${celeb.emoji} *${celeb.nameHi}* जैसी!\nशासक ग्रह: ${result.rashi.lord} | तत्व: ${result.rashi.element}\nतुम्हारी राशि का सेलेब जानो: sankatharan.in/celebrity-kundli 🙏`
    : "";

  return (
    <div style={{ maxWidth:440, margin:"0 auto", minHeight:"100dvh", background:"#0a0010", color:"#fff" }}>
      {/* Header */}
      <div style={{ display:"flex", alignItems:"center", gap:12, padding:"16px 16px 8px", borderBottom:"1px solid rgba(251,191,36,0.15)" }}>
        <button onClick={() => navigate("/")} style={{ background:"rgba(251,191,36,0.12)", border:"none", borderRadius:10, padding:"6px 12px", color:"#fbbf24", fontSize:16, cursor:"pointer" }}>←</button>
        <div>
          <div className="hindi-title" style={{ fontSize:16, fontWeight:800, color:"#fbbf24" }}>🌟 {tx("Celebrity Kundli Match", "Celebrity Kundli Match")}</div>
          <div className="hindi-body" style={{ fontSize:11, color:"rgba(251,191,36,0.6)" }}>आपकी राशि किस celebrity जैसी है?</div>
        </div>
      </div>

      <div style={{ padding:20 }}>
        <div style={{ background:"rgba(251,191,36,0.08)", borderRadius:16, padding:20, marginBottom:16, border:"1px solid rgba(251,191,36,0.2)" }}>
          <div className="hindi-body" style={{ fontSize:13, color:"#fbbf24", marginBottom:8, fontWeight:600 }}>अपनी जन्म तिथि दर्ज करें</div>
          <input
            type="date" value={dob} onChange={e => setDob(e.target.value)}
            max={new Date().toISOString().slice(0,10)}
            style={{ width:"100%", background:"rgba(0,0,0,0.4)", border:"1px solid rgba(251,191,36,0.3)", borderRadius:10, padding:"10px 14px", color:"#fef3c7", fontSize:15, boxSizing:"border-box" }}
          />
          <button
            onClick={generate} disabled={!dob}
            style={{ width:"100%", marginTop:12, padding:"13px", border:"none", borderRadius:12, background: dob ? "linear-gradient(135deg,#7c3aed,#c026d3)" : "rgba(251,191,36,0.15)", color: dob ? "#fff" : "#6b5a2a", fontWeight:800, fontSize:15, cursor: dob ? "pointer":"not-allowed", fontFamily:"'Noto Serif Devanagari', serif" }}
          >
            {result ? "🔄 फिर से देखें" : "⭐ मेरा Celebrity Match देखें"}
          </button>
        </div>

        {result && celeb && (
          <>
            {/* Result badge */}
            <div style={{ background:`linear-gradient(135deg,${result.rashi.gradient[0]},${result.rashi.gradient[1]})`, borderRadius:16, padding:"16px 20px", marginBottom:16, border:"1px solid rgba(251,191,36,0.3)", textAlign:"center" }}>
              <div style={{ fontSize:48 }}>{result.rashi.emoji}</div>
              <div className="hindi-title" style={{ fontSize:20, color:"#fef3c7", fontWeight:800, margin:"8px 0 4px" }}>
                आपकी {result.rashi.hi} राशि है!
              </div>
              <div className="hindi-body" style={{ fontSize:12, color:"rgba(255,255,255,0.6)" }}>
                शासक: {result.rashi.lord} · तत्व: {result.rashi.element}
              </div>
            </div>

            {/* Celebrity selector */}
            {result.celebs.length > 1 && (
              <div style={{ display:"flex", gap:8, marginBottom:12, flexWrap:"wrap" }}>
                {result.celebs.map((c, i) => (
                  <button key={c.name} onClick={() => pickCeleb(i)}
                    style={{ padding:"7px 14px", borderRadius:20, border:`2px solid ${i===selectedCeleb?"#fbbf24":"rgba(251,191,36,0.25)"}`, background: i===selectedCeleb?"rgba(251,191,36,0.2)":"transparent", color: i===selectedCeleb?"#fbbf24":"rgba(251,191,36,0.6)", fontSize:12, cursor:"pointer", fontFamily:"'Noto Sans Devanagari', serif" }}
                  >
                    {c.emoji} {c.nameHi}
                  </button>
                ))}
              </div>
            )}

            {/* Card preview */}
            <div style={{ width:"100%", aspectRatio:"9/16", borderRadius:16, overflow:"hidden", boxShadow:"0 20px 60px rgba(0,0,0,0.7)", marginBottom:16 }}>
              <canvas ref={canvasRef} width={W} height={H} style={{ width:"100%", height:"100%", display:"block" }} />
            </div>

            <div style={{ background:"rgba(251,191,36,0.08)", borderRadius:12, padding:"12px 16px", marginBottom:16, border:"1px solid rgba(251,191,36,0.15)" }}>
              <div className="hindi-title" style={{ fontSize:14, color:"#fef3c7", marginBottom:4 }}>
                {celeb.emoji} {celeb.nameHi} ({celeb.name})
              </div>
              <div className="hindi-body" style={{ fontSize:12, color:"rgba(255,255,255,0.6)", marginBottom:4 }}>{celeb.known}</div>
              <div className="hindi-body" style={{ fontSize:11, color:"#fbbf24" }}>समान गुण: {celeb.trait}</div>
            </div>

            <div style={{ display:"flex", gap:10 }}>
              <button onClick={handleShare} disabled={sharing} style={{ flex:1, padding:"13px", border:"none", borderRadius:12, background:"linear-gradient(135deg,#7c3aed,#c026d3)", color:"#fff", fontWeight:800, fontSize:14, cursor:"pointer" }}>
                {sharing ? "⏳" : "📤"} Share / Download
              </button>
              <a href={whatsappShareUrl(waText)} target="_blank" rel="noreferrer"
                style={{ display:"flex", alignItems:"center", padding:"13px 18px", borderRadius:12, background:"#25d366", color:"#fff", fontWeight:800, fontSize:13, textDecoration:"none" }}>
                💬 WA
              </a>
            </div>
          </>
        )}

        {!result && (
          <div style={{ display:"grid", gridTemplateColumns:"repeat(3,1fr)", gap:8, marginTop:8 }}>
            {RASHIS.map(r => (
              <div key={r.id} style={{ background:"rgba(251,191,36,0.07)", borderRadius:12, padding:"10px 8px", textAlign:"center", border:"1px solid rgba(251,191,36,0.12)" }}>
                <div style={{ fontSize:24 }}>{r.emoji}</div>
                <div className="hindi-body" style={{ fontSize:11, color:"rgba(251,191,36,0.7)", marginTop:4 }}>{r.hi}</div>
              </div>
            ))}
          </div>
        )}

        {sharePreviewUrl && sharePreviewBlob && (
          <SharePreviewModal
            imageUrl={sharePreviewUrl}
            blob={sharePreviewBlob}
            cardTitle="सेलेब्रिटी कुंडली"
            fileName="celebrity-kundli-sankatharan.png"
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
