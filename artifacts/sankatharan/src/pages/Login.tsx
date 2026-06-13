import { useState, useRef, useEffect, useCallback } from "react";
import { useLocation } from "wouter";
import { ArrowLeft, Phone, Shield, ChevronRight, RefreshCw } from "lucide-react";
import { useAuth } from "@/context/AuthContext";

const BASE       = import.meta.env.BASE_URL.replace(/\/$/, "");
const WIDGET_ID  = import.meta.env.VITE_MSG91_WIDGET_ID  as string;
const TOKEN_AUTH = import.meta.env.VITE_MSG91_TOKEN_AUTH as string;

// TypeScript shims for MSG91 exposed methods
declare global {
  interface Window {
    sendOtp?:   () => void;
    retryOtp?:  (type: "text" | "voice") => void;
    verifyOtp?: (otp: string) => void;
  }
}

export default function Login() {
  const [, navigate]  = useLocation();
  const { login }     = useAuth();

  const [step, setStep]         = useState<"phone" | "otp">("phone");
  const [phone, setPhone]       = useState("");
  const [otp, setOtp]           = useState(["", "", "", "", "", ""]);
  const [loading, setLoading]   = useState(false);
  const [error, setError]       = useState("");
  const [resendTimer, setResendTimer] = useState(0);
  const [scriptReady, setScriptReady] = useState(false);
  const otpRefs = useRef<(HTMLInputElement | null)[]>([]);

  // ── countdown timer ────────────────────────────────────────────────────────
  useEffect(() => {
    if (resendTimer <= 0) return;
    const t = setInterval(() => setResendTimer(s => s - 1), 1000);
    return () => clearInterval(t);
  }, [resendTimer]);

  // ── success callback (stable ref so window.configuration never goes stale) ─
  const loginRef    = useRef(login);
  const navigateRef = useRef(navigate);
  loginRef.current    = login;
  navigateRef.current = navigate;

  const handleMsg91Success = useCallback(async (data: { message: string }) => {
    // data.message is the short-lived MSG91 access-token
    setLoading(true);
    try {
      const res = await fetch(`${BASE}/api/auth/verify-msg91-token`, {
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
      }
    } catch {
      setError("नेटवर्क त्रुटि, दोबारा प्रयास करें");
    } finally {
      setLoading(false);
    }
  }, []);

  // ── load MSG91 widget script once (exposeMethods = true) ───────────────────
  useEffect(() => {
    // window.configuration MUST exist before the script runs
    (window as unknown as Record<string, unknown>).configuration = {
      widgetId:      WIDGET_ID,
      tokenAuth:     TOKEN_AUTH,
      identifier:    "",
      exposeMethods: "true",      // exposes window.sendOtp / verifyOtp / retryOtp
      success: handleMsg91Success,
      failure: (err: unknown) => {
        console.error("MSG91 failure", err);
        setError("OTP सत्यापन विफल, दोबारा प्रयास करें");
        setLoading(false);
      },
    };

    const existing = document.getElementById("msg91-widget-script");
    if (existing) {
      // Script already in DOM (hot-reload); methods may already be ready
      if (typeof window.sendOtp === "function") setScriptReady(true);
      return;
    }

    const script    = document.createElement("script");
    script.id       = "msg91-widget-script";
    script.type     = "text/javascript";
    script.src      = "https://control.msg91.com/app/assets/otp-provider/otp-provider.js";
    script.async    = true;
    script.onload   = () => setScriptReady(true);
    script.onerror  = () => setError("OTP सेवा लोड नहीं हुई, पेज रिफ्रेश करें");
    document.body.appendChild(script);

    return () => {
      delete (window as unknown as Record<string, unknown>).configuration;
      document.getElementById("msg91-widget-script")?.remove();
      setScriptReady(false);
    };
  }, [handleMsg91Success]);

  // ── send OTP ───────────────────────────────────────────────────────────────
  async function handleSend() {
    if (!/^[6-9]\d{9}$/.test(phone)) {
      setError("कृपया सही 10 अंकों का मोबाइल नंबर दर्ज करें");
      return;
    }
    if (!scriptReady || typeof window.sendOtp !== "function") {
      setError("OTP सेवा तैयार नहीं है, एक क्षण प्रतीक्षा करें");
      return;
    }
    setLoading(true);
    setError("");
    try {
      // Update identifier in the live config object before calling sendOtp
      const cfg = (window as unknown as Record<string, unknown>).configuration as Record<string, unknown>;
      cfg.identifier = "91" + phone;   // MSG91 expects country-code prefix
      window.sendOtp!();
      setStep("otp");
      setResendTimer(30);
      setTimeout(() => otpRefs.current[0]?.focus(), 200);
    } finally {
      setLoading(false);
    }
  }

  // ── verify OTP ─────────────────────────────────────────────────────────────
  async function handleVerify() {
    const code = otp.join("");
    if (code.length !== 6) {
      setError("6 अंकों का OTP दर्ज करें");
      return;
    }
    if (typeof window.verifyOtp !== "function") {
      setError("OTP सेवा तैयार नहीं है, पेज रिफ्रेश करें");
      return;
    }
    setLoading(true);
    setError("");
    window.verifyOtp!(code);
    // result arrives via the success / failure callbacks
  }

  // ── resend OTP ─────────────────────────────────────────────────────────────
  function handleResend() {
    if (typeof window.retryOtp === "function") {
      window.retryOtp("text");
    } else if (typeof window.sendOtp === "function") {
      window.sendOtp();
    }
    setResendTimer(30);
    setOtp(["", "", "", "", "", ""]);
    setError("");
    otpRefs.current[0]?.focus();
  }

  // ── OTP box key handling ───────────────────────────────────────────────────
  function handleOtpInput(index: number, value: string) {
    const digit = value.replace(/\D/g, "").slice(-1);
    const next  = [...otp];
    next[index] = digit;
    setOtp(next);
    if (digit && index < 5) otpRefs.current[index + 1]?.focus();
    if (next.every(d => d) && next.join("").length === 6) {
      setTimeout(handleVerify, 100);
    }
  }

  function handleOtpKeyDown(index: number, e: React.KeyboardEvent) {
    if (e.key === "Backspace" && !otp[index] && index > 0) {
      otpRefs.current[index - 1]?.focus();
    }
  }

  // ── UI ────────────────────────────────────────────────────────────────────
  return (
    <div
      className="min-h-screen flex flex-col"
      style={{ background: "linear-gradient(160deg,#fff7ed 0%,#fef3c7 50%,#fff 100%)" }}
    >
      {/* Header */}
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
          <span className="hindi-title font-bold text-sm" style={{ color: "#7f1d1d" }}>
            संकटहरण
          </span>
        </div>
      </header>

      <div className="flex-1 flex flex-col items-center justify-center px-6 max-w-lg mx-auto w-full pb-12">
        {/* Icon */}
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

            {/* Phone input */}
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

            {error && (
              <p className="hindi-body text-xs text-red-600 text-center mb-3">{error}</p>
            )}

            <button
              onClick={handleSend}
              disabled={loading || phone.length !== 10}
              className="w-full py-4 rounded-2xl flex items-center justify-center gap-2 font-bold hindi-title text-white text-base cursor-pointer disabled:opacity-50"
              style={{ background: "linear-gradient(135deg,#7f1d1d,#ea580c)" }}
            >
              {loading ? (
                <RefreshCw className="w-5 h-5 animate-spin" />
              ) : (
                <>OTP भेजें <ChevronRight className="w-5 h-5" /></>
              )}
            </button>

            {!scriptReady && (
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
              onClick={() => setStep("phone")}
              className="hindi-body text-xs mb-8 cursor-pointer"
              style={{ color: "#ea580c" }}
            >
              नंबर बदलें
            </button>

            {/* 6 OTP boxes */}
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
                  style={{
                    borderColor: digit ? "#ea580c" : "#fed7aa",
                    color: "#7f1d1d",
                  }}
                />
              ))}
            </div>

            {error && (
              <p className="hindi-body text-xs text-red-600 text-center mb-3">{error}</p>
            )}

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
              disabled={resendTimer > 0}
              className="hindi-body text-sm cursor-pointer disabled:opacity-50"
              style={{ color: "#ea580c" }}
            >
              {resendTimer > 0 ? `दोबारा भेजें (${resendTimer}s)` : "OTP दोबारा भेजें"}
            </button>
          </>
        )}

        <div className="flex items-center gap-2 mt-8">
          <Shield className="w-4 h-4" style={{ color: "#16a34a" }} />
          <span className="hindi-body text-xs" style={{ color: "#6b7280" }}>
            आपका नंबर 100% सुरक्षित है
          </span>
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
