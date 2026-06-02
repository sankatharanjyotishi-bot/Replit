// WhatsApp Business webhook — supports Meta Cloud API + Gupshup
// Required env vars:
//   WHATSAPP_VERIFY_TOKEN   — secret token for Meta webhook verification
//   WHATSAPP_ACCESS_TOKEN   — Meta Graph API bearer token (for Cloud API replies)
//   WHATSAPP_PHONE_NUMBER_ID — Meta phone number ID
//   GUPSHUP_API_KEY         — Gupshup API key (if using Gupshup instead)
//   GUPSHUP_SOURCE_PHONE    — Gupshup source phone number
//   WHATSAPP_PROVIDER       — "meta" | "gupshup" (default: "meta")

import { Router } from "express";
import type { Request, Response } from "express";
import { logger } from "../../lib/logger";

const router = Router();

// ── Bot response templates ────────────────────────────────────────────────────
const MENU = `🙏 *संकटहरण — AI ज्योतिष*
नमस्ते! मैं आपकी कैसे सहायता करूं?

1️⃣ - 🔯 Free कुंडली बनाएं
2️⃣ - ♈ आज का राशिफल
3️⃣ - 🧘 Expert ज्योतिषी से बात
0️⃣ - 📋 यह Menu दोबारा दिखाएं

✨ sankatharan.in`;

const RESPONSES: Record<string, string> = {
  "1": `🔯 *Free Vedic कुंडली*

अभी बनाएं — 5 मिनट में, बिल्कुल मुफ्त:
👉 sankatharan.in/free-kundli

• जन्म तिथि, समय, और स्थान दर्ज करें
• ग्रह स्थिति, दशा, नवांश — सब देखें
• AI आचार्य से पूरा विश्लेषण पाएं

किसी सहायता के लिए 0 दबाएं।`,

  "2": `♈ *आज का राशिफल*

12 राशियों का भविष्यफल देखें:
👉 sankatharan.in/rashifal

Daily 7 AM update — Channel Join करें:
📲 [channel link]

किसी सहायता के लिए 0 दबाएं।`,

  "3": `🧘 *Expert ज्योतिषी*

अभी chat करें — पहली बात मुफ्त:
👉 sankatharan.in

• प्रेम · विवाह · करियर · स्वास्थ्य
• Real-time chat या AI आचार्य
• हिंदी में, 24/7 उपलब्ध

किसी सहायता के लिए 0 दबाएं।`,
};

// ── Reply helpers ─────────────────────────────────────────────────────────────
async function replyMeta(to: string, text: string): Promise<void> {
  const phoneNumberId = process.env.WHATSAPP_PHONE_NUMBER_ID;
  const accessToken   = process.env.WHATSAPP_ACCESS_TOKEN;
  if (!phoneNumberId || !accessToken) {
    logger.warn("Meta WhatsApp credentials not set — cannot send reply");
    return;
  }
  const url = `https://graph.facebook.com/v19.0/${phoneNumberId}/messages`;
  await fetch(url, {
    method:  "POST",
    headers: { Authorization: `Bearer ${accessToken}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      messaging_product: "whatsapp",
      to,
      type: "text",
      text: { body: text, preview_url: false },
    }),
  });
}

async function replyGupshup(to: string, text: string): Promise<void> {
  const apiKey = process.env.GUPSHUP_API_KEY;
  const source = process.env.GUPSHUP_SOURCE_PHONE;
  if (!apiKey || !source) {
    logger.warn("Gupshup credentials not set — cannot send reply");
    return;
  }
  const params = new URLSearchParams({
    channel:   "whatsapp",
    source,
    destination: to,
    message:   JSON.stringify({ type: "text", text }),
    "src.name": "Sankatharan",
  });
  await fetch("https://api.gupshup.io/sm/api/v1/msg", {
    method:  "POST",
    headers: { apikey: apiKey, "Content-Type": "application/x-www-form-urlencoded" },
    body:    params.toString(),
  });
}

function getBotReply(incomingText: string): string {
  const t = incomingText.trim();
  if (RESPONSES[t]) return RESPONSES[t];
  // Natural language fallbacks
  if (/कुंडल|kundli|जन्म पत्र/i.test(t)) return RESPONSES["1"];
  if (/राशि|rashifal|horoscope/i.test(t))  return RESPONSES["2"];
  if (/पंडित|expert|ज्योतिष/i.test(t))      return RESPONSES["3"];
  return MENU;
}

// ── GET — Meta webhook verification ──────────────────────────────────────────
router.get("/", (req: Request, res: Response) => {
  const mode      = req.query["hub.mode"];
  const token     = req.query["hub.verify_token"];
  const challenge = req.query["hub.challenge"];

  if (mode === "subscribe" && token === process.env.WHATSAPP_VERIFY_TOKEN) {
    req.log.info("WhatsApp webhook verified");
    res.status(200).send(challenge);
  } else {
    res.sendStatus(403);
  }
});

// ── POST — incoming messages ──────────────────────────────────────────────────
router.post("/", async (req: Request, res: Response) => {
  // Acknowledge immediately — WhatsApp retries if no 200 within 5s
  res.sendStatus(200);

  const body     = req.body as Record<string, unknown>;
  const provider = (process.env.WHATSAPP_PROVIDER ?? "meta").toLowerCase();

  try {
    let from: string | undefined;
    let text: string | undefined;

    if (provider === "gupshup") {
      // Gupshup format
      const payload = (body.payload ?? {}) as Record<string, unknown>;
      if (payload.type !== "text") return;
      from = (payload as Record<string, Record<string,string>>).sender?.phone;
      text = (payload as Record<string, string>).text;
    } else {
      // Meta Cloud API format
      const entry   = (body.entry as unknown[])?.[0] as Record<string, unknown> | undefined;
      const change  = (entry?.changes as unknown[])?.[0] as Record<string, unknown> | undefined;
      const value   = change?.value as Record<string, unknown> | undefined;
      const msg     = (value?.messages as unknown[])?.[0] as Record<string, unknown> | undefined;
      if (!msg || msg.type !== "text") return;
      from = msg.from as string;
      text = (msg.text as Record<string, string>)?.body;
    }

    if (!from || !text) return;

    const reply = getBotReply(text);

    if (provider === "gupshup") {
      await replyGupshup(from, reply);
    } else {
      await replyMeta(from, reply);
    }

    req.log.info({ provider, from, inputLen: text.length }, "WhatsApp bot replied");
  } catch (err) {
    req.log.error({ err }, "WhatsApp webhook handler error");
  }
});

export default router;
