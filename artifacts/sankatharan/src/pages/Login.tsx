import { useEffect, useRef, useCallback } from "react";
import { useLocation } from "wouter";
import { Shield } from "lucide-react";
import { useAuth } from "@/context/AuthContext";

const BASE = import.meta.env.BASE_URL.replace(/\/$/, "");
const WIDGET_ID   = import.meta.env.VITE_MSG91_WIDGET_ID   as string;
const TOKEN_AUTH  = import.meta.env.VITE_MSG91_TOKEN_AUTH  as string;

declare global {
  interface Window {
    initSendOTP?: (cfg: object) => void;
  }
}

export default function Login() {
  const [, navigate] = useLocation();
  const { login } = useAuth();
  const scriptRef = useRef<HTMLScriptElement | null>(null);

  // Called by MSG91 widget on successful OTP verification
  const handleSuccess = useCallback(async (data: { message: string }) => {
    // data.message is the MSG91 access-token for this verified session
    try {
      const res = await fetch(`${BASE}/api/auth/verify-msg91-token`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          accessToken: data.message,
          referredBy: localStorage.getItem("sk_ref_code") ?? undefined,
        }),
      });
      const json = await res.json();
      if (json.token) {
        localStorage.removeItem("sk_ref_code");
        login(json.token, json.user);
        navigate("/profile");
      } else {
        console.error("MSG91 verify failed", json);
      }
    } catch (err) {
      console.error("verify-msg91-token error", err);
    }
  }, [login, navigate]);

  useEffect(() => {
    // Expose configuration before the script loads
    (window as Window & { sendOTPConfiguration?: object }).sendOTPConfiguration = {
      widgetId:    WIDGET_ID,
      tokenAuth:   TOKEN_AUTH,
      identifier:  "",
      exposeMethods: "true",
      success: handleSuccess,
      failure: (error: unknown) => {
        console.error("MSG91 OTP failure", error);
      },
    };

    const script = document.createElement("script");
    script.type = "text/javascript";
    script.src  = "https://control.msg91.com/app/assets/otp-provider/otp-provider.js";
    script.async = true;
    document.body.appendChild(script);
    scriptRef.current = script;

    return () => {
      script.remove();
      delete (window as Window & { sendOTPConfiguration?: object }).sendOTPConfiguration;
    };
  }, [handleSuccess]);

  return (
    <div
      className="min-h-screen flex flex-col"
      style={{ background: "linear-gradient(160deg,#fff7ed 0%,#fef3c7 50%,#fff 100%)" }}
    >
      {/* Header */}
      <header className="flex items-center gap-3 px-4 py-4 max-w-lg mx-auto w-full">
        <button
          onClick={() => navigate("/")}
          className="w-9 h-9 flex items-center justify-center rounded-full bg-white border border-orange-100 cursor-pointer"
          style={{ boxShadow: "0 2px 8px rgba(180,60,0,0.1)" }}
        >
          <span style={{ color: "#7f1d1d", fontSize: 18, lineHeight: 1 }}>←</span>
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
          <span className="text-4xl">📱</span>
        </div>

        <h1
          className="hindi-title font-black text-2xl text-center mb-2"
          style={{ color: "#7f1d1d" }}
        >
          लॉगिन करें
        </h1>
        <p
          className="hindi-body text-sm text-center mb-8"
          style={{ color: "#9ca3af", lineHeight: 1.6 }}
        >
          अपना मोबाइल नंबर दर्ज करें<br />OTP से सत्यापित करें
        </p>

        {/* MSG91 widget mounts here */}
        <div
          id="msg91-otp-widget"
          className="w-full"
          style={{ minHeight: 160 }}
        />

        <div className="flex items-center gap-2 mt-6">
          <Shield className="w-4 h-4" style={{ color: "#16a34a" }} />
          <span className="hindi-body text-xs" style={{ color: "#6b7280" }}>
            आपका नंबर 100% सुरक्षित है
          </span>
        </div>
      </div>

      {/* Bottom decoration */}
      <div
        className="text-center pb-8 opacity-30"
        style={{ fontSize: "40px", fontFamily: "'Noto Serif Devanagari',serif", color: "#7f1d1d" }}
      >
        ॐ
      </div>
    </div>
  );
}
