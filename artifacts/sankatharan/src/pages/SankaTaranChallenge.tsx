import { useState, useRef, useCallback } from "react";
import { useLocation } from "wouter";
import { useLang } from "../hooks/useLang";
import {
  RASHIS, CHALLENGE_DESTINY,
  drawCardBase, ensureFonts, canvasToBlob, whatsappShareUrl, wrapText
} from "@/lib/viralUtils";
import SharePreviewModal from "@/components/SharePreviewModal";

const W = 1080, H = 1920;

function drawChallengeCard(canvas: HTMLCanvasElement, rashiId: string, destiny: string) {
  canvas.width = W; canvas.height = H;
  const ctx = canvas.getContext("2d")!;
  const rashi = RASHIS.find(r => r.id === rashiId)!;

  drawCardBase(ctx, W, H, rashi.gradient);

  // Hashtag banner at top
  ctx.fillStyle = "#fbbf24";
  ctx.font = `bold ${Math.round(W*0.058)}px 'Calibri','Carlito', sans-serif`;
  ctx.textAlign = "center"; ctx.textBaseline = "middle";
  ctx.fillText("#SankaTaranChallenge", W/2, 480);

  // Rashi
  ctx.fillStyle = "#fbbf24";
  ctx.font = `bold ${Math.round(W*0.26)}px serif`;
  ctx.save();
  ctx.shadowColor = rashi.color;
  ctx.shadowBlur = 80;
  ctx.fillText(rashi.emoji, W/2, 760);
  ctx.restore();

  ctx.fillStyle = "#fef3c7";
  ctx.font = `bold ${Math.round(W*0.075)}px 'Noto Serif Devanagari', serif`;
  ctx.fillText(rashi.hi + " राशि", W/2, 920);

  // "मेरी X राशि का 2026 में भाग्य:"
  ctx.fillStyle = "rgba(251,191,36,0.65)";
  ctx.font = `600 ${Math.round(W*0.044)}px 'Noto Sans Devanagari', serif`;
  ctx.fillText("मेरी राशि का 2026 में भाग्य:", W/2, 1000);

  // Destiny statement box
  ctx.fillStyle = "rgba(251,191,36,0.12)";
  ctx.strokeStyle = "rgba(251,191,36,0.45)";
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.roundRect(W*0.07, 1040, W*0.86, 340, 24);
  ctx.fill(); ctx.stroke();

  ctx.fillStyle = "#fef3c7";
  ctx.font = `bold ${Math.round(W*0.048)}px 'Noto Serif Devanagari', serif`;
  ctx.textAlign = "center"; ctx.textBaseline = "top";
  wrapText(ctx, destiny, W/2, 1070, W*0.78, 72);

  // Divider
  ctx.strokeStyle = "rgba(251,191,36,0.3)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(W*0.2, 1420); ctx.lineTo(W*0.8, 1420);
  ctx.stroke();

  // Tag friends CTA
  ctx.fillStyle = "#fbbf24";
  ctx.font = `bold ${Math.round(W*0.058)}px 'Noto Serif Devanagari', serif`;
  ctx.textAlign = "center"; ctx.textBaseline = "middle";
  ctx.fillText("Tag करो 3 दोस्तों को 👇", W/2, 1490);

  ctx.fillStyle = "rgba(251,191,36,0.65)";
  ctx.font = `${Math.round(W*0.042)}px 'Noto Sans Devanagari', serif`;
  ctx.fillText("और जानो उनका 2026 भाग्य!", W/2, 1570);

  // Lucky planet
  ctx.fillStyle = "rgba(251,191,36,0.5)";
  ctx.font = `${Math.round(W*0.036)}px 'Noto Sans Devanagari', serif`;
  ctx.fillText(`शासक ग्रह: ${rashi.lord}  •  तत्व: ${rashi.element}`, W/2, 1660);
}

export default function SankaTaranChallenge() {
  const [, navigate] = useLocation();
  const { tx } = useLang();
  const [selectedRashi, setSelectedRashi] = useState<string>("");
  const [shown, setShown] = useState(false);
  const [sharing, setSharing] = useState(false);
  const [copied, setCopied] = useState(false);
  const [sharePreviewUrl, setSharePreviewUrl] = useState<string | null>(null);
  const [sharePreviewBlob, setSharePreviewBlob] = useState<Blob | null>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const generate = useCallback(async () => {
    if (!selectedRashi) return;
    setShown(true);
    await ensureFonts();
    requestAnimationFrame(() => {
      if (canvasRef.current) {
        drawChallengeCard(canvasRef.current, selectedRashi, CHALLENGE_DESTINY[selectedRashi] ?? "");
      }
    });
  }, [selectedRashi]);

  const rashi = RASHIS.find(r => r.id === selectedRashi);
  const destiny = selectedRashi ? CHALLENGE_DESTINY[selectedRashi] : "";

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

  const challengeLink = "https://sankatharan.in/challenge";
  const waText = rashi && destiny
    ? `🔥 *#SankaTaranChallenge*\n${destiny}\n\nTag करो 3 दोस्तों को और देखो उनका भाग्य!\n👉 ${challengeLink}`
    : "";

  function copyLink() {
    navigator.clipboard.writeText(challengeLink).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  }

  return (
    <div style={{ maxWidth:440, margin:"0 auto", minHeight:"100dvh", background:"#09090b", color:"#fff" }}>
      {/* Header */}
      <div style={{ display:"flex", alignItems:"center", gap:12, padding:"16px 16px 8px", borderBottom:"1px solid rgba(251,191,36,0.15)" }}>
        <button onClick={() => navigate("/")} style={{ background:"rgba(251,191,36,0.12)", border:"none", borderRadius:10, padding:"6px 12px", color:"#fbbf24", fontSize:16, cursor:"pointer" }}>←</button>
        <div>
          <div className="hindi-title" style={{ fontSize:16, fontWeight:800, color:"#fbbf24" }}>🔥 #SankaTaranChallenge</div>
          <div className="hindi-body" style={{ fontSize:11, color:"rgba(251,191,36,0.6)" }}>{tx("Tag 3 दोस्तों को → viral chain शुरू करें!", "Tag 3 friends → start the viral chain!")}</div>
        </div>
      </div>

      <div style={{ padding:20 }}>
        {/* How it works */}
        <div style={{ background:"rgba(251,191,36,0.08)", borderRadius:16, padding:16, marginBottom:16, border:"1px solid rgba(251,191,36,0.2)" }}>
          <div className="hindi-title" style={{ fontSize:13, color:"#fbbf24", marginBottom:8 }}>⚡ Challenge कैसे काम करता है?</div>
          <div style={{ display:"flex", flexDirection:"column", gap:6 }}>
            {["1️⃣ अपनी राशि चुनो और अपना 2026 भाग्य देखो", "2️⃣ Card Share करो WhatsApp/Instagram पर", "3️⃣ 3 दोस्तों को Tag करो — उन्हें भी जानना होगा अपना भाग्य! 😄"].map(s => (
              <div key={s} className="hindi-body" style={{ fontSize:12, color:"rgba(251,191,36,0.8)", lineHeight:1.6 }}>{s}</div>
            ))}
          </div>
        </div>

        {/* Rashi picker */}
        <div style={{ background:"rgba(251,191,36,0.06)", borderRadius:16, padding:16, marginBottom:16, border:"1px solid rgba(251,191,36,0.15)" }}>
          <div className="hindi-body" style={{ fontSize:13, color:"#fbbf24", marginBottom:10, fontWeight:600 }}>अपनी राशि चुनें</div>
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
            style={{ width:"100%", marginTop:14, padding:"13px", border:"none", borderRadius:12, background: selectedRashi ? "linear-gradient(135deg,#dc2626,#b45309)" : "rgba(251,191,36,0.15)", color: selectedRashi ? "#fff" : "#6b5a2a", fontWeight:800, fontSize:15, cursor: selectedRashi ? "pointer":"not-allowed", fontFamily:"'Noto Serif Devanagari', serif" }}
          >
            {shown ? "🔄 नई Card बनाएं" : "🔥 Challenge Card बनाएं"}
          </button>
        </div>

        {shown && rashi && destiny && (
          <>
            {/* Destiny preview */}
            <div style={{ background:`linear-gradient(135deg,${rashi.gradient[0]},${rashi.gradient[1]}88)`, borderRadius:16, padding:"16px 20px", marginBottom:16, border:"1px solid rgba(251,191,36,0.35)", textAlign:"center" }}>
              <div style={{ fontSize:40, marginBottom:6 }}>{rashi.emoji}</div>
              <div className="hindi-title" style={{ fontSize:15, color:"#fef3c7", fontWeight:800, lineHeight:1.6 }}>{destiny}</div>
            </div>

            {/* Canvas card */}
            <div style={{ width:"100%", aspectRatio:"9/16", borderRadius:16, overflow:"hidden", boxShadow:"0 20px 60px rgba(0,0,0,0.7)", marginBottom:16 }}>
              <canvas ref={canvasRef} width={W} height={H} style={{ width:"100%", height:"100%", display:"block" }} />
            </div>

            {/* Share buttons */}
            <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:10, marginBottom:10 }}>
              <button onClick={handleShare} disabled={sharing}
                style={{ padding:"13px", border:"none", borderRadius:12, background:"linear-gradient(135deg,#dc2626,#b45309)", color:"#fff", fontWeight:800, fontSize:13, cursor:"pointer" }}>
                {sharing ? "⏳" : "📤"} Share/Download
              </button>
              <a href={whatsappShareUrl(waText)} target="_blank" rel="noreferrer"
                style={{ display:"flex", alignItems:"center", justifyContent:"center", gap:6, padding:"13px", borderRadius:12, background:"#25d366", color:"#fff", fontWeight:800, fontSize:13, textDecoration:"none" }}>
                💬 WhatsApp पर Share
              </a>
            </div>

            {/* Copy link */}
            <button onClick={copyLink}
              style={{ width:"100%", padding:"12px", border:"1px solid rgba(251,191,36,0.3)", borderRadius:12, background:"rgba(251,191,36,0.08)", color:"#fbbf24", fontWeight:700, fontSize:13, cursor:"pointer", fontFamily:"'Noto Sans Devanagari', serif" }}>
              {copied ? "✅ Link Copy हो गई!" : "🔗 Challenge Link Copy करें"}
            </button>

            <div className="hindi-body" style={{ fontSize:11, color:"rgba(251,191,36,0.45)", textAlign:"center", marginTop:10, lineHeight:1.6 }}>
              हर share के साथ Sankatharan की ब्रांड awareness बढ़ती है 🙏
            </div>
          </>
        )}

        {sharePreviewUrl && sharePreviewBlob && (
          <SharePreviewModal
            imageUrl={sharePreviewUrl}
            blob={sharePreviewBlob}
            cardTitle="संकटहरण चैलेंज"
            fileName="sankatharan-challenge.png"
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
