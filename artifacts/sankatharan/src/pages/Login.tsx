import { useState, useRef, useEffect } from "react";
import { useLocation } from "wouter";
import { ArrowLeft, Phone, Shield, ChevronRight } from "lucide-react";
import { useAuth } from "@/context/AuthContext";

const BASE = import.meta.env.BASE_URL.replace(/\/$/, "");

async function apiPost(path: string, body: object, token?: string) {
  const res = await fetch(`${BASE}${path}`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: JSON.stringify(body),
  });
  return res.json();
}

export default function Login() {
  const [, navigate] = useLocation();
  const { login } = useAuth();

  const [step, setStep] = useState<"phone" | "otp">("phone");
  const [phone, setPhone] = useState("");
  const [otp, setOtp] = useState(["", "", "", "", "", ""]);
  const [devOtp, setDevOtp] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [resendTimer, setResendTimer] = useState(0);
  const otpRefs = useRef<(HTMLInputElement | null)[]>([]);

  useEffect(() => {
    let t: ReturnType<typeof setInterval>;
    if (resendTimer > 0) t = setInterval(() => setResendTimer(s => s - 1), 1000);
    return () => clearInterval(t);
  }, [resendTimer]);

  async function sendOtp() {
    if (!/^[6-9]\d{9}$/.test(phone)) {
      setError("कृपया सही 10 अंकों का मोबाइल नंबर दर्ज करें");
      return;
    }
    setLoading(true);
    setError("");
    try {
      const data = await apiPost("/api/auth/send-otp", { phone });
      if (data.error) { setError(data.error); return; }
      setDevOtp(data.devOtp ?? null);
      setStep("otp");
      setResendTimer(30);
      setTimeout(() => otpRefs.current[0]?.focus(), 100);
    } catch {
      setError("नेटवर्क त्रुटि, पुनः प्रयास करें");
    } finally {
      setLoading(false);
    }
  }

  function handleOtpInput(i: number, val: string) {
    if (!/^\d*$/.test(val)) return;
    const next = [...otp];
    next[i] = val.slice(-1);
    setOtp(next);
    if (val && i < 5) otpRefs.current[i + 1]?.focus();
    if (next.every(d => d)) verifyOtp(next.join(""));
  }

  function handleOtpKey(i: number, e: React.KeyboardEvent) {
    if (e.key === "Backspace" && !otp[i] && i > 0) {
      otpRefs.current[i - 1]?.focus();
    }
  }

  async function verifyOtp(code?: string) {
    const otpCode = code ?? otp.join("");
    if (otpCode.length < 6) { setError("6 अंकों का OTP दर्ज करें"); return; }
    setLoading(true);
    setError("");
    try {
      const referredBy = localStorage.getItem("sk_ref_code") || undefined;
      const data = await apiPost("/api/auth/verify-otp", { phone, otp: otpCode, ...(referredBy ? { referredBy } : {}) });
      if (data.token) localStorage.removeItem("sk_ref_code");
      if (data.error) { setError("गलत OTP, पुनः प्रयास करें"); setOtp(["","","","","",""]); otpRefs.current[0]?.focus(); return; }
      login(data.token, data.user);
      navigate("/profile");
    } catch {
      setError("नेटवर्क त्रुटि, पुनः प्रयास करें");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen flex flex-col" style={{ background: "linear-gradient(160deg,#fff7ed 0%,#fef3c7 50%,#fff 100%)" }}>
      {/* Header */}
      <header className="flex items-center gap-3 px-4 py-4 max-w-lg mx-auto w-full">
        <button onClick={() => step === "otp" ? setStep("phone") : navigate("/")} className="w-9 h-9 flex items-center justify-center rounded-full bg-white border border-orange-100 cursor-pointer" style={{ boxShadow: "0 2px 8px rgba(180,60,0,0.1)" }}>
          <ArrowLeft className="w-4 h-4" style={{ color: "#7f1d1d" }} />
        </button>
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-xl flex items-center justify-center" style={{ background: "linear-gradient(135deg,#7f1d1d,#ea580c)" }}>
            <span className="hindi-title text-white text-sm">ॐ</span>
          </div>
          <span className="hindi-title font-bold text-sm" style={{ color: "#7f1d1d" }}>संकटहरण</span>
        </div>
      </header>

      <div className="flex-1 flex flex-col items-center justify-center px-6 max-w-lg mx-auto w-full pb-12">
        {/* Icon */}
        <div className="w-20 h-20 rounded-2xl flex items-center justify-center mb-6" style={{ background: "linear-gradient(135deg,#7f1d1d,#b91c1c,#ea580c)" }}>
          <span className="text-4xl">{step === "phone" ? "📱" : "🔐"}</span>
        </div>

        {step === "phone" ? (
          <>
            <h1 className="hindi-title font-black text-2xl text-center mb-2" style={{ color: "#7f1d1d" }}>
              लॉगिन करें
            </h1>
            <p className="hindi-body text-sm text-center mb-8" style={{ color: "#9ca3af", lineHeight: 1.6 }}>
              अपना मोबाइल नंबर दर्ज करें<br />OTP से सत्यापित करें
            </p>

            {/* Phone input */}
            <div className="w-full mb-4">
              <label htmlFor="login-phone" className="sr-only">मोबाइल नंबर (10 अंक)</label>
              <div className="flex items-center gap-3 bg-white rounded-2xl px-4 py-4 border-2 transition-all" style={{ borderColor: error ? "#dc2626" : "#f3f4f6", boxShadow: "0 2px 12px rgba(0,0,0,0.06)" }}>
                <div className="flex items-center gap-2 border-r border-gray-200 pr-3 flex-shrink-0">
                  <span className="text-xl">🇮🇳</span>
                  <span className="font-semibold text-sm" style={{ color: "#374151" }}>+91</span>
                </div>
                <input
                  id="login-phone"
                  type="tel"
                  inputMode="numeric"
                  maxLength={10}
                  placeholder="10 अंकों का नंबर"
                  value={phone}
                  onChange={e => { setPhone(e.target.value.replace(/\D/g, "")); setError(""); }}
                  onKeyDown={e => e.key === "Enter" && sendOtp()}
                  autoFocus
                  className="flex-1 border-none outline-none text-lg font-semibold bg-transparent"
                  style={{ color: "#1f2937", fontFamily: "Poppins" }}
                />
                <Phone className="w-5 h-5 flex-shrink-0" style={{ color: "#d1d5db" }} />
              </div>
              {error && <p className="hindi-body text-xs mt-2 ml-1" style={{ color: "#dc2626" }}>{error}</p>}
            </div>

            <button
              onClick={sendOtp}
              disabled={loading || phone.length < 10}
              className="w-full py-4 rounded-2xl font-bold text-white text-base border-none cursor-pointer hindi-title transition-all"
              style={{
                background: phone.length === 10 ? "linear-gradient(135deg,#7f1d1d,#b91c1c,#ea580c)" : "#e5e7eb",
                color: phone.length === 10 ? "#fff" : "#9ca3af",
                boxShadow: phone.length === 10 ? "0 4px 20px rgba(185,28,28,0.3)" : "none",
              }}
            >
              {loading ? "भेज रहे हैं..." : "OTP भेजें →"}
            </button>

            <div className="flex items-center gap-2 mt-6">
              <Shield className="w-4 h-4" style={{ color: "#16a34a" }} />
              <span className="hindi-body text-xs" style={{ color: "#6b7280" }}>आपका नंबर 100% सुरक्षित है</span>
            </div>
          </>
        ) : (
          <>
            <h1 className="hindi-title font-black text-2xl text-center mb-2" style={{ color: "#7f1d1d" }}>
              OTP दर्ज करें
            </h1>
            <p className="hindi-body text-sm text-center mb-2" style={{ color: "#9ca3af" }}>
              +91 {phone} पर भेजा गया
            </p>
            {devOtp && (
              <div className="mb-5 w-full rounded-2xl border-2 border-orange-300 bg-orange-50 px-5 py-4 text-center" style={{ boxShadow: "0 4px 16px rgba(234,88,12,0.15)" }}>
                <p className="hindi-body text-xs font-semibold mb-1" style={{ color: "#92400e" }}>आपका OTP</p>
                <p className="font-black tracking-[0.3em] text-3xl" style={{ color: "#b91c1c", fontFamily: "Poppins" }}>{devOtp}</p>
                <p className="hindi-body text-[10px] mt-1" style={{ color: "#d97706" }}>यह OTP नीचे दर्ज करें</p>
              </div>
            )}

            {/* OTP boxes */}
            <div className="flex gap-3 mb-4">
              {otp.map((d, i) => (
                <input
                  key={i}
                  ref={el => { otpRefs.current[i] = el; }}
                  aria-label={`OTP का ${i + 1}वाँ अंक`}
                  type="tel"
                  inputMode="numeric"
                  maxLength={1}
                  value={d}
                  onChange={e => handleOtpInput(i, e.target.value)}
                  onKeyDown={e => handleOtpKey(i, e)}
                  className="w-12 h-14 text-center text-xl font-bold rounded-xl border-2 outline-none transition-all bg-white"
                  style={{
                    borderColor: d ? "#b91c1c" : "#e5e7eb",
                    color: "#1f2937",
                    fontFamily: "Poppins",
                    boxShadow: d ? "0 2px 8px rgba(185,28,28,0.15)" : "none",
                  }}
                />
              ))}
            </div>

            {error && <p className="hindi-body text-xs mb-3" style={{ color: "#dc2626" }}>{error}</p>}

            <button
              onClick={() => verifyOtp()}
              disabled={loading || otp.some(d => !d)}
              className="w-full py-4 rounded-2xl font-bold text-white text-base border-none cursor-pointer hindi-title transition-all"
              style={{
                background: otp.every(d => d) ? "linear-gradient(135deg,#7f1d1d,#b91c1c,#ea580c)" : "#e5e7eb",
                color: otp.every(d => d) ? "#fff" : "#9ca3af",
                boxShadow: otp.every(d => d) ? "0 4px 20px rgba(185,28,28,0.3)" : "none",
              }}
            >
              {loading ? "सत्यापित हो रहा है..." : "सत्यापित करें ✓"}
            </button>

            <div className="flex items-center gap-2 mt-4">
              {resendTimer > 0 ? (
                <span className="hindi-body text-xs" style={{ color: "#9ca3af" }}>OTP पुनः भेजें ({resendTimer}s)</span>
              ) : (
                <button onClick={sendOtp} className="hindi-body text-xs border-none bg-transparent cursor-pointer" style={{ color: "#b91c1c", fontWeight: 600 }}>
                  OTP पुनः भेजें
                </button>
              )}
            </div>
          </>
        )}
      </div>

      {/* Bottom decoration */}
      <div className="text-center pb-8 opacity-30" style={{ fontSize: "40px", fontFamily: "'Noto Serif Devanagari',serif", color: "#7f1d1d" }}>ॐ</div>
    </div>
  );
}
