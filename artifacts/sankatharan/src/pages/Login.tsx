import { useState, useRef, useEffect, useCallback } from "react";
import { useLocation } from "wouter";
import { ArrowLeft, Phone, Shield, ChevronRight, RefreshCw } from "lucide-react";
import { useAuth } from "@/context/AuthContext";

const BASE       = import.meta.env.BASE_URL.replace(/\/$/, "");
const WIDGET_ID  = import.meta.env.VITE_MSG91_WIDGET_ID  as string;
const TOKEN_AUTH = import.meta.env.VITE_MSG91_TOKEN_AUTH as string;

interface Msg91Config {
  widgetId:      string;
  tokenAuth:     string;
  identifier:    string;
  exposeMethods: string;
  success:       (data: { message: string }) => void;
  failure:       (error: unknown) => void;
}

declare global {
  interface Window {
    initSendOTP?: (cfg: Msg91Config) => void;
    sendOtp?:    () => void;
    retryOtp?:   (type?: "text" | "voice") => void;
    verifyOtp?:  (otp: string) => void;
  }
}

export default function Login() {
  const [, navigate]  = useLocation();
  const { login }     = useAuth();

  const [step, setStep]           = useState<"phone" | "otp">("phone");
  const [phone, setPhone]         = useState("");
  const [otp, setOtp]             = useState(["", "", "", "", "", ""]);
  const [loading, setLoading]     = useState(false);
  const [error, setError]         = useState("");
  const [resendTimer, setResendTimer] = useState(0);
  const [scriptLoaded, setScriptLoaded] = useState(false);
  const otpRefs    = useRef<(HTMLInputElement | null)[]>([]);
  const pollRef    = useRef<ReturnType<typeof setInterval> | null>(null);
  const loginRef   = useRef(login);
  const navigateRef = useRef(navigate);
  loginRef.current   = login;
  navigateRef.current = navigate;

  // ── countdown ──────────────────────────────────────────────────────────────
  useEffect(() => {
    if (resendTimer <= 0) return;
    const t = setInterval(() => setResendTimer(s => s - 1), 1000);
    return () => clearInterval(t);
  }, [resendTimer]);

  // ── load MSG91 script once — it defines window.initSendOTP ─────────────────
  useEffect(() => {
    if (document.getElementById("msg91-widget-script")) {
      if (typeof window.initSendOTP === "function") setScriptLoaded(true);
      return;
    }
    const script    = document.createElement("script");
    script.id       = "msg91-widget-script";
    script.type     = "text/javascript";
    script.src      = "https://control.msg91.com/app/assets/otp-provider/otp-provider.js";
    script.async    = true;
    script.onload   = () => setScriptLoaded(true);
    script.onerror  = () => setError("OTP सेवा लोड नहीं हुई, पेज रिफ्रेश करें");
    document.body.appendChild(script);

    return () => {
      script.remove();
      document.querySelector("msg91-otp-provider")?.remove();
      if (pollRef.current) clearInterval(pollRef.current);
    };
  }, []);

  // ── MSG91 callbacks (stable via refs) ──────────────────────────────────────
  const handleSuccess = useCallback(async (data: { message: string }) => {
    setLoading(true);
    try {
      const res  = await fetch(`${BASE}/api/auth/verify-msg91-token`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          accessToken: data.message,
          referredBy:  localStorage.getItem("sk_ref_code") ?? undefined,
        }),
      });
      const json = await res.json();
      if (json.token) {
        localStorage.removeItem("sk_ref_code");
        loginRef.current(json.token, json.user);
        navigateRef.current("/profile");
      } else {
        setError(json.error ?? "सत्यापन विफल, दोबारा प्रयास करें");
        setLoading(false);
      }
    } catch {
      setError("नेटवर्क त्रुटि, दोबारा प्रयास करें");
      setLoading(false);
    }
  }, []);

  const handleFailure = useCallback((err: unknown) => {
    console.error("MSG91 failure", err);
    setError("OTP सत्यापन विफल, दोबारा प्रयास करें");
    setLoading(false);
  }, []);

  // ── helper: init widget + poll until window.sendOtp is ready, then call it ─
  function initAndSend(phoneWithCC: string, onReady: () => void) {
    if (typeof window.initSendOTP !== "function") {
      setError("OTP सेवा तैयार नहीं है, पेज रिफ्रेश करें");
      setLoading(false);
      return;
    }

    // Remove any previous widget instance and exposed methods
    document.querySelector("msg91-otp-provider")?.remove();
    delete window.sendOtp;
    delete window.retryOtp;
    delete window.verifyOtp;

    window.initSendOTP({
      widgetId:      WIDGET_ID,
      tokenAuth:     TOKEN_AUTH,
      identifier:    phoneWithCC,
      exposeMethods: "true",
      success:       handleSuccess,
      failure:       handleFailure,
    });

    // Angular bootstraps the custom element asynchronously;
    // poll until window.sendOtp is defined (≤ 10 s)
    if (pollRef.current) clearInterval(pollRef.current);
    let attempts = 0;
    pollRef.current = setInterval(() => {
      if (typeof window.sendOtp === "function") {
        clearInterval(pollRef.current!);
        pollRef.current = null;
        onReady();
      } else if (++attempts > 50) {
        clearInterval(pollRef.current!);
        pollRef.current = null;
        setLoading(false);
        setError("OTP सेवा प्रारम्भ नहीं हुई, दोबारा प्रयास करें");
      }
    }, 200);
  }

  // ── send OTP ───────────────────────────────────────────────────────────────
  function handleSend() {
    if (!/^[6-9]\d{9}$/.test(phone)) {
      setError("कृपया सही 10 अंकों का मोबाइल नंबर दर्ज करें");
      return;
    }
    if (!scriptLoaded) {
      setError("OTP सेवा लोड हो रही है, एक क्षण प्रतीक्षा करें");
      return;
    }
    setLoading(true);
    setError("");

    initAndSend("91" + phone, () => {
      window.sendOtp!();
      setLoading(false);
      setStep("otp");
      setResendTimer(30);
      setTimeout(() => otpRefs.current[0]?.focus(), 200);
    });
  }

  // ── verify OTP ─────────────────────────────────────────────────────────────
  function handleVerify() {
    const code = otp.join("");
    if (code.length !== 6) { setError("6 अंकों का OTP दर्ज करें"); return; }
    if (typeof window.verifyOtp !== "function") { setError("OTP सेवा तैयार नहीं है, पेज रिफ्रेश करें"); return; }
    setLoading(true);
    setError("");
    window.verifyOtp(code);
    // result arrives asynchronously via success / failure callbacks
  }

  // ── resend OTP ─────────────────────────────────────────────────────────────
  function handleResend() {
    setLoading(true);
    setError("");
    setOtp(["", "", "", "", "", ""]);

    initAndSend("91" + phone, () => {
      if (typeof window.retryOtp === "function") {
        window.retryOtp("text");
      } else {
        window.sendOtp!();
      }
      setLoading(false);
      setResendTimer(30);
      otpRefs.current[0]?.focus();
    });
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

            {!scriptLoaded && (
              <p className="hindi-body text-xs text-center mt-3" style={{ color: "#9ca3af" }}>
                OTP सेवा लोड हो रही है…
              </p>
            )}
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
