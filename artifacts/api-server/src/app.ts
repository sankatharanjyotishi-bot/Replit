import express, { type Express } from "express";
import cors from "cors";
import helmet from "helmet";
import pinoHttp from "pino-http";
import { rateLimit } from "express-rate-limit";
import router from "./routes";
import { logger } from "./lib/logger";

const app: Express = express();

// ─── Trust proxy ──────────────────────────────────────────────────────────────
// Replit's reverse proxy forwards X-Forwarded-For / X-Forwarded-Host.
// Without this setting, req.hostname returns the internal proxy host so:
//   • the non-www → www canonical redirect never fires
//   • express-rate-limit sees all traffic as the same IP
// "1" means "trust the first hop in X-Forwarded-For".
app.set("trust proxy", 1);

// ─── Security headers via Helmet ─────────────────────────────────────────────
app.use(
  helmet({
    contentSecurityPolicy: false,
    crossOriginEmbedderPolicy: false,
  }),
);

// ─── CORS — only allow known origins ─────────────────────────────────────────
const ALLOWED_ORIGINS = [
  "https://www.sankatharan.in",
  "https://sankatharan.in",
  /^https:\/\/[a-z0-9][a-z0-9.-]*\.replit\.dev$/,
  /^https:\/\/[a-z0-9][a-z0-9.-]*\.repl\.co$/,
  /^http:\/\/localhost(:\d+)?$/,
  /^http:\/\/127\.0\.0\.1(:\d+)?$/,
];

app.use(
  cors({
    origin(origin, cb) {
      if (!origin) return cb(null, true);
      const allowed = ALLOWED_ORIGINS.some((o) =>
        typeof o === "string" ? o === origin : o.test(origin),
      );
      cb(allowed ? null : new Error("CORS: origin not allowed"), allowed);
    },
    credentials: true,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
    maxAge: 86400,
  }),
);

// ─── Request logging ──────────────────────────────────────────────────────────
app.use(
  pinoHttp({
    logger,
    serializers: {
      req(req) {
        return {
          id: req.id,
          method: req.method,
          url: req.url?.split("?")[0],
        };
      },
      res(res) {
        return {
          statusCode: res.statusCode,
        };
      },
    },
  }),
);

// Image-upload routes need a higher limit — register BEFORE the global parser
// so body-parser marks req._body=true and the global 64kb parser skips them.
app.use("/api/hastrekha", express.json({ limit: "12mb" }));

app.use(express.json({ limit: "64kb" }));
app.use(express.urlencoded({ extended: true, limit: "16kb" }));

// ─── Canonical redirects (SEO) ────────────────────────────────────────────────
app.use((req, res, next) => {
  const host = req.hostname;
  const isProd = host === "sankatharan.in" || host === "www.sankatharan.in";

  // 1. Non-www → www (production only, avoids breaking local/Replit dev)
  if (isProd && host === "sankatharan.in") {
    return res.redirect(301, `https://www.sankatharan.in${req.originalUrl}`);
  }

  // 2. /index.html → / (duplicate URL fix — prevents Google indexing both)
  if (req.path === "/index.html") {
    return res.redirect(301, "/");
  }

  next();
});

// ─── Rate limiters ────────────────────────────────────────────────────────────

// Global: 300 requests per 15 minutes per IP
const globalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 300,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: { error: "Too many requests, please try again later." },
  skip: (req) => req.method === "OPTIONS",
});

// OTP send: max 5 per 10 minutes per IP
const sendOtpLimiter = rateLimit({
  windowMs: 10 * 60 * 1000,
  max: 5,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: { error: "Too many OTP requests, please try again later." },
});

// OTP verify: max 10 attempts per 10 minutes per IP
const verifyOtpLimiter = rateLimit({
  windowMs: 10 * 60 * 1000,
  max: 10,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: { error: "Too many verification attempts, please try again later." },
});

// AI endpoints: max 30 per 10 minutes per IP (cost + abuse protection)
const aiLimiter = rateLimit({
  windowMs: 10 * 60 * 1000,
  max: 30,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: { error: "AI request limit reached, please try again in a few minutes." },
});

// Horoscope AI reading: unauthenticated OpenAI cost endpoint — 30 per hour per IP
const horoscopeReadingLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  max: 30,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: { error: "Horoscope reading limit reached. Please try again in an hour." },
});

app.use("/api", globalLimiter);
app.use("/api/auth/send-otp", sendOtpLimiter);
app.use("/api/auth/verify-otp", verifyOtpLimiter);
app.use("/api/openai", aiLimiter);
app.use("/api/horoscope", aiLimiter);
app.use("/api/horoscope/reading", horoscopeReadingLimiter);

app.use("/api", router);

export default app;
