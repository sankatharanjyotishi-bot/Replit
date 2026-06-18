import { useState, useRef, useEffect } from "react";
import { useLocation } from "wouter";
import { ArrowLeft, Phone, Shield, ChevronRight, RefreshCw } from "lucide-react";
import { signInWithPhoneNumber, RecaptchaVerifier, type ConfirmationResult } from "firebase/auth";
import { auth } from "@/lib/firebase";
import { useAuth } from "@/context/AuthContext";

const BASE = import.meta.env.BASE_URL.replace(/\/$/, "");

async function apiPost(path: string, body: object) {
  const res = await fetch(`${BASE}${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  return res.json();
}

export default function Login() {
  const [, navigate] = useLocation();
  const { login }    = useAuth();

  const [step, setStep]           = useState<"phone" | "otp">("phone");
  const [phone, setPhone]         = useState("");
  const [otp, setOtp]             = useState(["", "", "", "", "", ""]);
  const [loading, setLoading]     = useState(false);
  const [error, setError]         = useState("");
  const [resendTimer, setResendTimer] = useState(0);

  const otpRefs       = useRef<(HTMLInputElement | null)[]>([]);
  const confirmRef    = useRef<ConfirmationResult | null>(null);
  const recaptchaRef  = useRef<RecaptchaVerifier | null>(null);

  // ── countdown ──────────────────────────────────────────────────────────────
  useEffect(() => {
    if (resendTimer <= 0) return;
    const t = setInterval(() => setResendTimer(s => s - 1), 1000);
    return () => clearInterval(t);
  }, [resendTimer]);

  // ── cleanup reCAPTCHA on unmount ───────────────────────────────────────────
  useEffect(() => {
    return () => { recaptchaRef.current?.clear(); };
  }, []);

  // ── pre-render reCAPTCHA checkbox as soon as phone step mounts ─────────────
  useEffect(() => {
    if (step !== "phone") return;
    // Small delay so the container div is in the DOM
    const t = setTimeout(() => getRecaptcha(), 300);
    return () => clearTimeout(t);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [step]);

  // ── initialise reCAPTCHA v2 (normal/checkbox) ─────────────────────────────
  // size:"normal" forces standard reCAPTCHA v2 checkbox flow and avoids the
  // Enterprise path that Firebase v10+ auto-selects when reCAPTCHA Enterprise
  // API is enabled in the GCP project.
  function getRecaptcha() {
    if (!recaptchaRef.current) {
      recaptchaRef.current = new RecaptchaVerifier(auth, "recaptcha-container", {
        size: "normal",
        callback: () => {
          // reCAPTCHA solved — OTP send will proceed automatically via handleSend
        },
      });
      recaptchaRef.current.render();
    }
    return recaptchaRef.current;
  }

  // ── send OTP via Firebase ──────────────────────────────────────────────────
  async function handleSend() {
    if (!/^[6-9]\d{9}$/.test(phone)) {
      setError("कृपया सही 10 अंकों का मोबाइल नंबर दर्ज करें");
      return;
    }
    setLoading(true);
    setError("");
    try {
      const verifier = getRecaptcha();
      confirmRef.current = await signInWithPhoneNumber(auth, "+91" + phone, verifier);
      setStep("otp");
      setResendTimer(30);
      setTimeout(() => otpRefs.current[0]?.focus(), 200);
    } catch (e: unknown) {
      const code = (e as { code?: string }).code ?? "";
      if (code === "auth/invalid-phone-number") {
        setError("अमान्य फोन नंबर");
      } else if (code === "auth/too-many-requests") {
        setError("बहुत अधिक प्रयास, कुछ देर बाद कोशिश करें");
      } else if (code === "auth/operation-not-allowed") {
        setError("Phone login अभी सक्रिय नहीं — Firebase Console में Phone provider enable करें");
      } else if (code === "auth/unauthorized-domain") {
        setError("इस domain को Firebase में authorize नहीं किया गया है");
      } else if (code === "auth/captcha-check-failed" || code === "auth/missing-client-identifier") {
        setError("reCAPTCHA सत्यापन विफल, दोबारा प्रयास करें");
      } else {
        setError(`OTP भेजने में त्रुटि (${code || "unknown"}), दोबारा प्रयास करें`);
      }
      recaptchaRef.current?.clear();
      recaptchaRef.current = null;
    } finally {
      setLoading(false);
    }
  }

  // ── verify OTP via Firebase → backend ─────────────────────────────────────
  async function handleVerify() {
    const code = otp.join("");
    if (code.length !== 6) { setError("6 अंकों का OTP दर्ज करें"); return; }
    if (!confirmRef.current) { setError("दोबारा OTP भेजें"); return; }
    setLoading(true);
    setError("");
    try {
      const result   = await confirmRef.current.confirm(code);
      const idToken  = await result.user.getIdToken();
      const data     = await apiPost("/api/auth/firebase-verify", {
        idToken,
        referredBy: localStorage.getItem("sk_ref_code") ?? undefined,
      });
      if (!data.success) { setError(data.error ?? "सत्यापन विफल, दोबारा प्रयास करें"); return; }
      localStorage.removeItem("sk_ref_code");
      login(data.token, data.user);
      navigate("/profile");
    } catch (e: unknown) {
      const msg = e instanceof Error ? e.message : "";
      if (msg.includes("invalid-verification-code")) {
        setError("OTP गलत है, दोबारा जाँचें");
      } else if (msg.includes("code-expired")) {
        setError("OTP की समय-सीमा समाप्त, दोबारा भेजें");
      } else {
        setError("सत्यापन विफल, दोबारा प्रयास करें");
      }
    } finally {
      setLoading(false);
    }
  }

  // ── resend OTP ─────────────────────────────────────────────────────────────
  async function handleResend() {
    setOtp(["", "", "", "", "", ""]);
    setError("");
    recaptchaRef.current?.clear();
    recaptchaRef.current = null;
    confirmRef.current   = null;
    await handleSend();
    setResendTimer(30);
  }

  // ── OTP box helpers ────────────────────────────────────────────────────────
  function handleOtpInput(index: number, value: string) {
    const digit = value.replace(/\D/g, "").slice(-1);
    const next  = [...otp];
    next[index] = digit;
    setOtp(next);
    if (digit && index < 5) otpRefs.current[index + 1]?.focus();
    if (next.every(Boolean) && next.join("").length === 6) {
      setTimeout(handleVerify, 100);
    }
  }
  function handleOtpKeyDown(index: number, e: React.KeyboardEvent) {
    if (e.key === "Backspace" && !otp[index] && index > 0) {
      otpRefs.current[index - 1]?.focus();
    }
  }

  // ── render ─────────────────────────────────────────────────────────────────
  return (
    <div
      className="min-h-screen flex flex-col"
      style={{ background: "linear-gradient(160deg,#fff7ed 0%,#fef3c7 50%,#fff 100%)" }}
    >

      <header className="flex items-center gap-3 px-4 py-4 max-w-lg mx-auto w-full">
        <button
          onClick={() => step === "otp" ? setStep("phone") : navigate("/")}
          className="w-9 h-9 flex items-center justify-center rounded-full bg-white border border-orange-100 cursor-pointer"
          style={{ boxShadow: "0 2px 8px rgba(180,60,0,0.1)" }}
        >
          <ArrowLeft className="w-4 h-4" style={{ color: "#7f1d1d" }} />
        </button>
        <div className="flex items-center gap-2">
          <div
            className="w-8 h-8 rounded-xl flex items-center justify-center"
            style={{ background: "linear-gradient(135deg,#7f1d1d,#ea580c)" }}
          >
            <span className="hindi-title text-white text-sm">ॐ</span>
          </div>
          <span className="hindi-title font-bold text-sm" style={{ color: "#7f1d1d" }}>संकटहरण</span>
        </div>
      </header>

      <div className="flex-1 flex flex-col items-center justify-center px-6 max-w-lg mx-auto w-full pb-12">
        <div
          className="w-20 h-20 rounded-2xl flex items-center justify-center mb-6"
          style={{ background: "linear-gradient(135deg,#7f1d1d,#b91c1c,#ea580c)" }}
        >
          {step === "phone"
            ? <Phone className="w-9 h-9 text-white" />
            : <Shield className="w-9 h-9 text-white" />}
        </div>

        {step === "phone" ? (
          <>
            <h1 className="hindi-title font-black text-2xl text-center mb-2" style={{ color: "#7f1d1d" }}>
              लॉगिन करें
            </h1>
            <p className="hindi-body text-sm text-center mb-8" style={{ color: "#9ca3af", lineHeight: 1.6 }}>
              अपना मोबाइल नंबर दर्ज करें<br />OTP से सत्यापित करें
            </p>

            <div className="w-full mb-4">
              <div
                className="flex items-center gap-3 w-full rounded-2xl border-2 px-4 py-4 bg-white"
                style={{ borderColor: "#fed7aa" }}
              >
                <span className="hindi-body font-semibold text-sm" style={{ color: "#7f1d1d" }}>+91</span>
                <div className="w-px h-6 bg-orange-200" />
                <input
                  type="tel"
                  inputMode="numeric"
                  maxLength={10}
                  placeholder="मोबाइल नंबर"
                  value={phone}
                  onChange={e => { setPhone(e.target.value.replace(/\D/g, "").slice(0, 10)); setError(""); }}
                  onKeyDown={e => e.key === "Enter" && handleSend()}
                  className="flex-1 bg-transparent outline-none hindi-body text-lg"
                  style={{ color: "#1c1917" }}
                />
              </div>
            </div>

            {error && <p className="hindi-body text-xs text-red-600 text-center mb-3">{error}</p>}

            {/* reCAPTCHA v2 checkbox — renders here, forces standard v2 over Enterprise */}
            <div id="recaptcha-container" className="flex justify-center mb-4" />

            <button
              onClick={handleSend}
              disabled={loading || phone.length !== 10}
              className="w-full py-4 rounded-2xl flex items-center justify-center gap-2 font-bold hindi-title text-white text-base cursor-pointer disabled:opacity-50"
              style={{ background: "linear-gradient(135deg,#7f1d1d,#ea580c)" }}
            >
              {loading
                ? <RefreshCw className="w-5 h-5 animate-spin" />
                : <><span>OTP भेजें</span><ChevronRight className="w-5 h-5" /></>}
            </button>

            <p className="hindi-body text-xs text-center mt-4" style={{ color: "#d1d5db" }}>
              Secured by Google Firebase
            </p>
          </>
        ) : (
          <>
            <h1 className="hindi-title font-black text-2xl text-center mb-2" style={{ color: "#7f1d1d" }}>
              OTP दर्ज करें
            </h1>
            <p className="hindi-body text-sm text-center mb-2" style={{ color: "#9ca3af", lineHeight: 1.6 }}>
              +91 {phone} पर भेजा गया
            </p>
            <button
              onClick={() => { setStep("phone"); setOtp(["","","","","",""]); setError(""); }}
              className="hindi-body text-xs mb-8 cursor-pointer"
              style={{ color: "#ea580c" }}
            >
              नंबर बदलें
            </button>

            <div className="flex gap-3 mb-6">
              {otp.map((digit, i) => (
                <input
                  key={i}
                  ref={el => { otpRefs.current[i] = el; }}
                  type="tel"
                  inputMode="numeric"
                  maxLength={1}
                  value={digit}
                  onChange={e => handleOtpInput(i, e.target.value)}
                  onKeyDown={e => handleOtpKeyDown(i, e)}
                  className="w-12 h-14 rounded-xl text-center text-2xl font-bold border-2 bg-white outline-none transition-colors"
                  style={{ borderColor: digit ? "#ea580c" : "#fed7aa", color: "#7f1d1d" }}
                />
              ))}
            </div>

            {error && <p className="hindi-body text-xs text-red-600 text-center mb-3">{error}</p>}

            <button
              onClick={handleVerify}
              disabled={loading || otp.join("").length !== 6}
              className="w-full py-4 rounded-2xl flex items-center justify-center gap-2 font-bold hindi-title text-white text-base cursor-pointer disabled:opacity-50 mb-4"
              style={{ background: "linear-gradient(135deg,#7f1d1d,#ea580c)" }}
            >
              {loading ? <RefreshCw className="w-5 h-5 animate-spin" /> : "सत्यापित करें"}
            </button>

            <button
              onClick={handleResend}
              disabled={resendTimer > 0 || loading}
              className="hindi-body text-sm cursor-pointer disabled:opacity-50"
              style={{ color: "#ea580c" }}
            >
              {resendTimer > 0 ? `दोबारा भेजें (${resendTimer}s)` : "OTP दोबारा भेजें"}
            </button>
          </>
        )}

        <div className="flex items-center gap-2 mt-8">
          <Shield className="w-4 h-4" style={{ color: "#16a34a" }} />
          <span className="hindi-body text-xs" style={{ color: "#6b7280" }}>आपका नंबर 100% सुरक्षित है</span>
        </div>
      </div>

      <div
        className="text-center pb-8 opacity-30"
        style={{ fontSize: "40px", fontFamily: "'Noto Serif Devanagari',serif", color: "#7f1d1d" }}
      >
        ॐ
      </div>
    </div>
  );
}
