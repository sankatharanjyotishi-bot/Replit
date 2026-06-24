import { useState, useRef, useCallback } from "react";
import { useLocation } from "wouter";
import { useLang } from "../hooks/useLang";
import {
  luckyNumberToday, lifePathNumber, LUCKY_META, todayHindi,
  drawCardBase, wrapText, ensureFonts, canvasToBlob, whatsappShareUrl
} from "@/lib/viralUtils";
import SharePreviewModal from "@/components/SharePreviewModal";

const W = 1080, H = 1920;

function drawLuckyCard(canvas: HTMLCanvasElement, num: number, lp: number, dob: string) {
  canvas.width = W; canvas.height = H;
  const ctx = canvas.getContext("2d")!;
  const meta = LUCKY_META[num] ?? LUCKY_META[9];

  drawCardBase(ctx, W, H, ["#1c1917","#44403c","#292524"]);

  // "आज का भाग्यांक" label
  ctx.fillStyle = "rgba(251,191,36,0.7)";
  ctx.font = `600 ${Math.round(W*0.048)}px 'Noto Sans Devanagari', serif`;
  ctx.textAlign = "center"; ctx.textBaseline = "middle";
  ctx.fillText("आज का भाग्यांक", W/2, 500);

  // Date
  ctx.fillStyle = "rgba(251,191,36,0.45)";
  ctx.font = `${Math.round(W*0.035)}px 'Noto Sans Devanagari', serif`;
  ctx.fillText(todayHindi(), W/2, 570);

  // BIG lucky number — gold glow
  ctx.save();
  ctx.shadowColor = meta.colorHex;
  ctx.shadowBlur = 80;
  ctx.fillStyle = "#fbbf24";
  ctx.font = `bold ${Math.round(W*0.42)}px 'Calibri','Carlito', sans-serif`;
  ctx.fillText(String(num), W/2, 900);
  ctx.restore();

  // Subtitle: "जन्मांक: X"
  ctx.fillStyle = "rgba(251,191,36,0.55)";
  ctx.font = `${Math.round(W*0.036)}px 'Noto Sans Devanagari', serif`;
  ctx.fillText(`जन्मांक (Life Path): ${lp}`, W/2, 1080);

  // Lucky info boxes (2x2 grid)
  const boxes = [
    { label:"शुभ रंग", value:meta.colorName },
    { label:"शुभ रत्न", value:meta.stone },
    { label:"शुभ दिशा", value:meta.direction },
    { label:"देव",      value:meta.deity },
  ];
  const bw = 380, bh = 130, gap = 40;
  const gx = (W - bw*2 - gap) / 2;
  const gy = 1130;
  boxes.forEach((b, i) => {
    const col = i % 2, row = Math.floor(i/2);
    const bx = gx + col*(bw+gap), by = gy + row*(bh+gap);
    ctx.fillStyle = "rgba(251,191,36,0.12)";
    ctx.strokeStyle = "rgba(251,191,36,0.35)";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect(bx, by, bw, bh, 16);
    ctx.fill(); ctx.stroke();
    ctx.fillStyle = "rgba(251,191,36,0.5)";
    ctx.font = `${Math.round(W*0.03)}px 'Noto Sans Devanagari', serif`;
    ctx.textAlign = "center"; ctx.textBaseline = "middle";
    ctx.fillText(b.label, bx+bw/2, by+38);
    ctx.fillStyle = "#fef3c7";
    ctx.font = `bold ${Math.round(W*0.04)}px 'Noto Serif Devanagari', serif`;
    ctx.fillText(b.value, bx+bw/2, by+88);
  });

  // Mantra line
  ctx.fillStyle = "rgba(251,191,36,0.65)";
  ctx.font = `italic ${Math.round(W*0.038)}px 'Noto Serif Devanagari', serif`;
  ctx.textAlign = "center"; ctx.textBaseline = "middle";
  ctx.fillText(meta.mantra, W/2, 1560);

  // CTA
  ctx.fillStyle = "rgba(251,191,36,0.4)";
  ctx.font = `${Math.round(W*0.033)}px 'Noto Sans Devanagari', serif`;
  ctx.fillText("अपना भाग्यांक जानें → sankatharan.in/lucky-number", W/2, 1640);
}

export default function LuckyNumber() {
  const [, navigate] = useLocation();
  const { tx } = useLang();
  const [dob, setDob] = useState("");
  const [result, setResult] = useState<{ num: number; lp: number } | null>(null);
  const [sharing, setSharing] = useState(false);
  const [sharePreviewUrl, setSharePreviewUrl] = useState<string | null>(null);
  const [sharePreviewBlob, setSharePreviewBlob] = useState<Blob | null>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const generate = useCallback(async () => {
    if (!dob) return;
    const num = luckyNumberToday(dob);
    const lp = lifePathNumber(dob);
    setResult({ num, lp });
    await ensureFonts();
    requestAnimationFrame(() => {
      if (canvasRef.current) drawLuckyCard(canvasRef.current, num, lp, dob);
    });
  }, [dob]);

  const meta = result ? (LUCKY_META[result.num] ?? LUCKY_META[9]) : null;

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

  const waText = result
    ? `🔢 आज मेरा भाग्यांक है *${result.num}*! शुभ रंग: ${meta?.colorName}, रत्न: ${meta?.stone} 🙏\nतुम्हारा भाग्यांक जानो: sankatharan.in/lucky-number`
    : "";

  return (
    <div style={{ maxWidth: 440, margin: "0 auto", minHeight: "100dvh", background: "#0f0a00", color: "#fff" }}>
      {/* Header */}
      <div style={{ display:"flex", alignItems:"center", gap:12, padding:"16px 16px 8px", borderBottom:"1px solid rgba(251,191,36,0.15)" }}>
        <button onClick={() => navigate("/")} style={{ background:"rgba(251,191,36,0.12)", border:"none", borderRadius:10, padding:"6px 12px", color:"#fbbf24", fontSize:16, cursor:"pointer" }}>←</button>
        <div>
          <div className="hindi-title" style={{ fontSize:16, fontWeight:800, color:"#fbbf24" }}>🔢 Daily Lucky Number</div>
          <div className="hindi-body" style={{ fontSize:11, color:"rgba(251,191,36,0.6)" }}>{tx("आज का भाग्यांक — Share करें WhatsApp Status पर", "Today's Lucky Number — Share on WhatsApp Status")}</div>
        </div>
      </div>

      <div style={{ padding:20 }}>
        {/* Input */}
        <div style={{ background:"rgba(251,191,36,0.08)", borderRadius:16, padding:20, marginBottom:16, border:"1px solid rgba(251,191,36,0.2)" }}>
          <div className="hindi-body" style={{ fontSize:13, color:"#fbbf24", marginBottom:8, fontWeight:600 }}>{tx("अपनी जन्म तिथि दर्ज करें", "Enter your date of birth")}</div>
          <input
            type="date" value={dob} onChange={e => setDob(e.target.value)}
            max={new Date().toISOString().slice(0,10)}
            style={{ width:"100%", background:"rgba(0,0,0,0.4)", border:"1px solid rgba(251,191,36,0.3)", borderRadius:10, padding:"10px 14px", color:"#fef3c7", fontSize:15, boxSizing:"border-box" }}
          />
          <button
            onClick={generate} disabled={!dob}
            style={{ width:"100%", marginTop:12, padding:"13px", border:"none", borderRadius:12, background: dob ? "linear-gradient(135deg,#b45309,#fbbf24)" : "rgba(251,191,36,0.15)", color: dob ? "#1c1917" : "#6b5a2a", fontWeight:800, fontSize:15, cursor: dob ? "pointer":"not-allowed", fontFamily:"'Noto Serif Devanagari', serif" }}
          >
            {result ? tx("🔄 नया भाग्यांक देखें", "🔄 See New Lucky Number") : tx("🔢 मेरा भाग्यांक देखें", "🔢 See My Lucky Number")}
          </button>
        </div>

        {/* Card preview */}
        {result && (
          <div>
            <div style={{ width:"100%", aspectRatio:"9/16", borderRadius:16, overflow:"hidden", boxShadow:"0 20px 60px rgba(0,0,0,0.7)", marginBottom:16 }}>
              <canvas ref={canvasRef} width={W} height={H} style={{ width:"100%", height:"100%", display:"block" }} />
            </div>

            {/* Quick info cards */}
            <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:10, marginBottom:16 }}>
              {[
                { label: `🎨 ${tx("शुभ रंग", "Lucky Colour")}`, value: meta!.colorName },
                { label: `💎 ${tx("शुभ रत्न", "Lucky Gem")}`,   value: meta!.stone },
                { label: `🧭 ${tx("शुभ दिशा", "Lucky Direction")}`, value: meta!.direction },
                { label: `🙏 ${tx("अधिदेव", "Deity")}`,          value: meta!.deity },
              ].map(b => (
                <div key={b.label} style={{ background:"rgba(251,191,36,0.08)", borderRadius:12, padding:"12px 14px", border:"1px solid rgba(251,191,36,0.18)" }}>
                  <div className="hindi-body" style={{ fontSize:11, color:"rgba(251,191,36,0.6)", marginBottom:3 }}>{b.label}</div>
                  <div className="hindi-title" style={{ fontSize:14, color:"#fef3c7", fontWeight:700 }}>{b.value}</div>
                </div>
              ))}
            </div>

            {/* Share buttons */}
            <div style={{ display:"flex", gap:10 }}>
              <button
                onClick={handleShare} disabled={sharing}
                style={{ flex:1, padding:"13px", border:"none", borderRadius:12, background:"linear-gradient(135deg,#b91c1c,#ea580c)", color:"#fff", fontWeight:800, fontSize:14, cursor:"pointer", fontFamily:"'Noto Sans Devanagari', serif" }}
              >
                {sharing ? tx("⏳ Share हो रहा है...", "⏳ Sharing…") : tx("📤 Card Share / Download", "📤 Card Share / Download")}
              </button>
              <a
                href={whatsappShareUrl(waText)} target="_blank" rel="noreferrer"
                style={{ display:"flex", alignItems:"center", padding:"13px 18px", borderRadius:12, background:"#25d366", color:"#fff", fontWeight:800, fontSize:13, textDecoration:"none" }}
              >
                <span>💬 WA</span>
              </a>
            </div>
          </div>
        )}

        {/* How it works */}
        {!result && (
          <div style={{ marginTop:12, padding:16, background:"rgba(251,191,36,0.05)", borderRadius:12, border:"1px solid rgba(251,191,36,0.12)" }}>
            <div className="hindi-title" style={{ fontSize:13, color:"#fbbf24", marginBottom:8 }}>🌟 {tx("कैसे काम करता है?", "How does it work?")}</div>
            <div className="hindi-body" style={{ fontSize:12, color:"rgba(251,191,36,0.7)", lineHeight:1.7 }}>
              {tx("आपका जन्मांक (Life Path Number) और आज की तिथि को मिलाकर AI आपका दैनिक भाग्यांक निकालता है। इसे WhatsApp Status और Instagram Story पर Share करें! 🙏",
                 "AI combines your Life Path Number with today's date to calculate your daily lucky number. Share it on WhatsApp Status and Instagram Story! 🙏")}
            </div>
          </div>
        )}

        {sharePreviewUrl && sharePreviewBlob && (
          <SharePreviewModal
            imageUrl={sharePreviewUrl}
            blob={sharePreviewBlob}
            cardTitle={tx("आज का भाग्यांक", "Today's Lucky Number")}
            fileName="lucky-number-sankatharan.png"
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
