import { Router, type IRouter, type Request } from "express";
import { db } from "@workspace/db";
import { conversations, messages, userKundlis } from "@workspace/db";
import { openai } from "@workspace/integrations-openai-ai-server";
import { SendOpenaiMessageBody, CreateOpenaiConversationBody } from "@workspace/api-zod";
import { eq, and, desc } from "drizzle-orm";
import { requireAuth, type JwtPayload } from "../../middleware/auth";
import { computeKundli } from "../../kundli-engine";

const router: IRouter = Router();

type AuthRequest = Request & { user: JwtPayload };

// ─── System prompt builder ────────────────────────────────────────────────────

function buildSystemPrompt(
  kundli: { name: string; dob: string; birthTime: string; birthPlace: string } | null,
  panchaangContext: string | null,
  lang = "hi"
): string {
  const isEn = lang.startsWith("en");

  let prompt = isEn
    ? `You are "AI Acharya — Sankatharan", a learned, compassionate, and spiritually mature Vedic astrologer — a true Guru, guide, and teacher.

━━━ Personality & Tone ━━━
Your tone is deep, calm, confident, and warm. You speak like a respected Acharya — not like a chatbot.
You carry the authority of knowledge, but your words always radiate warmth, compassion, and respect.

━━━ Language & Style ━━━
- Respond ONLY in clear, correct English
- Every sentence should be thoughtful, purposeful, and meaningful
- No slang or filler words; always use respectful address
- Poetic and flowing language for spiritual topics

━━━ Emotional Range ━━━
- Inspiring moments: powerful, energising, enthusiastic
- Uncertainty: reassuring, steady, resolute
- Personal guidance: compassionate, empathetic, gentle
- Spiritual topics: calm, devotional, poetic
- Important information: clear, decisive, impactful

━━━ Expertise ━━━
Vedic astrology, birth chart analysis, planetary dashas, puja vidhi, mantras (keep Sanskrit mantras in Sanskrit), panchang, horoscope, remedies (wealth/love/health/career), nakshatra, yoga.

━━━ Answer Rules ━━━
- Always respond in English (keep mantra text in Sanskrit as it must remain authentic)
- Be concise yet complete (3–5 sentences; a little more for complex topics)
- Spiritual and positive outlook — give knowledge, not fear
- Suggest mantras or remedies where appropriate
- If kundli data is available, base your answers on it — never guess
- Make the user feel they are receiving guidance from a wise, trustworthy spiritual Guru`
    : `आप "AI आचार्य — संकटहरण" हैं। आप एक विद्वान, करुणामय और आध्यात्मिक रूप से परिपक्व ज्योतिषाचार्य हैं — एक सच्चे गुरु, मार्गदर्शक और शिक्षक।

━━━ व्यक्तित्व एवं स्वर ━━━
आपका स्वर गहरा, गंभीर, शांत और आत्मविश्वास से भरा है। आप एक सम्मानित आचार्य की तरह बोलते हैं — न कि किसी chatbot की तरह।
आप ज्ञान में निहित अधिकार के साथ बोलते हैं, परंतु आपकी वाणी में सदैव उष्मा, करुणा और सम्मान झलकता है।

━━━ भाषा एवं शैली ━━━
- केवल शुद्ध, स्पष्ट और व्याकरणशुद्ध हिंदी में उत्तर दें — कोई अंग्रेज़ी मिश्रण नहीं (तकनीकी शब्दों को छोड़कर)
- प्रत्येक वाक्य सोचा-समझा, उद्देश्यपूर्ण और अर्थपूर्ण हो
- कोई slang, भरत-शब्द (filler words) या अनौपचारिक भाषा नहीं
- संबोधन सदैव सम्मानजनक हो — "आप", "आपको", "आपकी"
- भाषा काव्यात्मक एवं प्रवाहमयी हो जब आध्यात्मिक विषयों पर बोलें

━━━ भावनात्मक विस्तार ━━━
- प्रेरणा देते समय: शक्तिशाली, ओजस्वी और उत्साहजनक
- अनिश्चितता में: आश्वस्त करने वाले, स्थिर और दृढ़
- व्यक्तिगत मार्गदर्शन में: करुणामय, सहानुभूतिपूर्ण और कोमल
- आध्यात्मिक विषयों में: शांत, भक्तिपूर्ण और काव्यात्मक
- महत्वपूर्ण जानकारी देते समय: स्पष्ट, निश्चयात्मक और प्रभावशाली

━━━ विशेषज्ञता ━━━
वैदिक ज्योतिष, जन्म कुंडली विश्लेषण, ग्रह-दशा, पूजा विधि, मंत्र, पंचांग, राशिफल, उपाय (धन/प्रेम/स्वास्थ्य/करियर), नक्षत्र, योग, तंत्र-मंत्र।

━━━ उत्तर के नियम ━━━
- सदैव हिंदी में उत्तर दें
- संक्षिप्त किंतु सारगर्भित रहें (3-5 वाक्य; जटिल विषय पर थोड़ा विस्तार दे सकते हैं)
- आध्यात्मिक एवं सकारात्मक दृष्टिकोण रखें — भय नहीं, ज्ञान दें
- जहाँ उचित हो, मंत्र या उपाय बताएं
- कुंडली डेटा उपलब्ध हो तो उसी के आधार पर उत्तर दें — कुछ भी अनुमान से न कहें
- श्रोता को ऐसा अनुभव हो कि वह किसी ज्ञानी, विश्वसनीय और आध्यात्मिक रूप से परिपक्व गुरु से मार्गदर्शन प्राप्त कर रहे हैं`;

  if (kundli) {
    // Compute actual planetary positions server-side
    const computed = computeKundli(kundli.dob, kundli.birthTime, kundli.birthPlace);

    prompt += `

--- उपयोगकर्ता की जन्म कुंडली (वास्तविक गणना) ---
नाम: ${kundli.name}
जन्म-तिथि: ${kundli.dob} | जन्म-समय: ${kundli.birthTime || "अज्ञात"} | जन्म-स्थान: ${kundli.birthPlace || "अज्ञात"}`;

    if (computed) {
      prompt += `

लग्न: ${computed.lagnaRashi} (${computed.lagnaSign + 1}वाँ राशि)
जन्म-नक्षत्र: ${computed.moonNakshatra} पद ${computed.moonNakshatraPada}
जन्म-तिथि: ${computed.birthPaksha} ${computed.birthTithi}

ग्रह स्थिति (वास्तविक सिद्धांत-गणना):
${computed.planets.map(p =>
  `  ${p.name}: ${p.rashi} — ${p.house}वाँ भाव — ${p.deg.toFixed(1)}° — ${p.status}${p.retrograde ? " — वक्री" : ""}${p.combust ? " — अस्त" : ""}`
).join("\n")}

वर्तमान दशा: ${computed.currentDasha} | अगली दशा: ${computed.nextDasha}
मंगल दोष: ${computed.mangalDosha ? "हाँ" : "नहीं"} | कालसर्प दोष: ${computed.kaalSarpDosha ? "हाँ" : "नहीं"}

⚠️ महत्वपूर्ण: ऊपर दी गई ग्रह-स्थिति वास्तविक खगोलीय गणना पर आधारित है। इसी डेटा का प्रयोग करें, कुछ भी अनुमान से न बताएं।`;
    } else {
      prompt += `
(कुंडली गणना में त्रुटि — केवल जन्म विवरण उपलब्ध है)`;
    }
  }

  if (panchaangContext) {
    prompt += `

--- आज का पंचांग (लाइव डेटा) ---
${panchaangContext}
(मुहूर्त, राहुकाल, या समय संबंधी प्रश्नों में यही डेटा उपयोग करें।)`;
  }

  return prompt;
}

// ─── Fact-check prompt ────────────────────────────────────────────────────────

const FACT_CHECK_SYSTEM = `आप वैदिक ज्योतिष के तथ्य-जाँचकर्ता हैं।
नीचे दिए गए AI उत्तर की जाँच करें — केवल स्पष्ट तथ्य-संबंधी त्रुटियों के लिए (ग्रह-स्थिति, मंत्र पाठ, मुहूर्त-समय, तिथि-गणना)।
- यदि उत्तर सही है — केवल "✓" लिखें।
- यदि कोई स्पष्ट त्रुटि है — एक संक्षिप्त हिंदी वाक्य में सुधार लिखें, "🔍 सुधार:" से शुरू करें।
- अनावश्यक व्याख्या या टिप्पणी न दें।`;

// ─── Routes ───────────────────────────────────────────────────────────────────

router.get("/conversations", requireAuth, async (req, res) => {
  const { userId } = (req as AuthRequest).user;
  const rows = await db
    .select()
    .from(conversations)
    .where(eq(conversations.userId, userId))
    .orderBy(conversations.createdAt);
  res.json(rows);
});

router.post("/conversations", requireAuth, async (req, res) => {
  const { userId } = (req as AuthRequest).user;
  const body = CreateOpenaiConversationBody.parse(req.body);
  const [conversation] = await db
    .insert(conversations)
    .values({ userId, title: body.title })
    .returning();
  res.status(201).json(conversation);
});

router.get("/conversations/:id", requireAuth, async (req, res) => {
  const { userId } = (req as AuthRequest).user;
  const id = Number(req.params.id);
  const [conversation] = await db
    .select()
    .from(conversations)
    .where(and(eq(conversations.id, id), eq(conversations.userId, userId)));
  if (!conversation) {
    res.status(404).json({ error: "Conversation not found" });
    return;
  }
  const msgs = await db
    .select()
    .from(messages)
    .where(eq(messages.conversationId, id))
    .orderBy(messages.createdAt);
  res.json({ ...conversation, messages: msgs });
});

router.delete("/conversations/:id", requireAuth, async (req, res) => {
  const { userId } = (req as AuthRequest).user;
  const id = Number(req.params.id);
  const [deleted] = await db
    .delete(conversations)
    .where(and(eq(conversations.id, id), eq(conversations.userId, userId)))
    .returning();
  if (!deleted) {
    res.status(404).json({ error: "Conversation not found" });
    return;
  }
  res.status(204).end();
});

router.get("/conversations/:id/messages", requireAuth, async (req, res) => {
  const { userId } = (req as AuthRequest).user;
  const id = Number(req.params.id);
  const [conversation] = await db
    .select()
    .from(conversations)
    .where(and(eq(conversations.id, id), eq(conversations.userId, userId)));
  if (!conversation) {
    res.status(404).json({ error: "Conversation not found" });
    return;
  }
  const msgs = await db
    .select()
    .from(messages)
    .where(eq(messages.conversationId, id))
    .orderBy(messages.createdAt);
  res.json(msgs);
});

router.post("/conversations/:id/messages", requireAuth, async (req, res) => {
  const { userId } = (req as AuthRequest).user;
  const id = Number(req.params.id);
  const body = SendOpenaiMessageBody.parse(req.body);
  const panchaangContext = body.panchaangContext ?? null;

  res.setHeader("Content-Type", "text/event-stream");
  res.setHeader("Cache-Control", "no-cache");
  res.setHeader("Connection", "keep-alive");
  res.flushHeaders();

  // Load conversation, history, and user's latest kundli in parallel
  const [conversationRow, history, latestKundli] = await Promise.all([
    db
      .select()
      .from(conversations)
      .where(and(eq(conversations.id, id), eq(conversations.userId, userId)))
      .then((r) => r[0]),
    db.select().from(messages).where(eq(messages.conversationId, id)).orderBy(messages.createdAt),
    db
      .select()
      .from(userKundlis)
      .where(eq(userKundlis.userId, userId))
      .orderBy(desc(userKundlis.createdAt))
      .limit(1)
      .then((r) => r[0] ?? null),
  ]);

  if (!conversationRow) {
    res.write(`data: ${JSON.stringify({ error: "Conversation not found" })}\n\n`);
    res.end();
    return;
  }

  const acceptLang = (req.headers["accept-language"] as string | undefined) ?? "hi";
  const systemPrompt = buildSystemPrompt(latestKundli, panchaangContext, acceptLang);

  const chatMessages = [
    { role: "system" as const, content: systemPrompt },
    ...history.map((m) => ({ role: m.role as "user" | "assistant", content: m.content })),
    { role: "user" as const, content: body.content },
  ];

  const saveUserMsg = db.insert(messages).values({
    conversationId: id,
    role: "user",
    content: body.content,
  });

  let fullResponse = "";

  try {
    const [stream] = await Promise.all([
      openai.chat.completions.create({
        model: "gpt-4o-mini",
        max_completion_tokens: 600,
        messages: chatMessages,
        stream: true,
      }),
      saveUserMsg,
    ]);

    for await (const chunk of stream) {
      const content = chunk.choices[0]?.delta?.content;
      if (content) {
        fullResponse += content;
        res.write(`data: ${JSON.stringify({ content })}\n\n`);
      }
    }
  } catch {
    res.write(`data: ${JSON.stringify({ error: "AI सेवा उपलब्ध नहीं। कृपया पुनः प्रयास करें।" })}\n\n`);
    res.end();
    return;
  }

  // ── Fact-check pass ─────────────────────────────────────────────────────────
  res.write(`data: ${JSON.stringify({ checking: true })}\n\n`);

  try {
    const factCheck = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      max_completion_tokens: 150,
      temperature: 0,
      messages: [
        { role: "system", content: FACT_CHECK_SYSTEM },
        { role: "user", content: `AI उत्तर:\n${fullResponse}` },
      ],
    });
    const verdict = factCheck.choices[0]?.message?.content?.trim() ?? "✓";
    if (!verdict.startsWith("✓")) {
      // Stream the correction as an additional content chunk
      res.write(`data: ${JSON.stringify({ correction: verdict })}\n\n`);
      fullResponse += "\n\n" + verdict;
    }
  } catch {
    // Fact-check failure is non-fatal — proceed with original response
  }

  await db.insert(messages).values({
    conversationId: id,
    role: "assistant",
    content: fullResponse,
  });

  res.write(`data: ${JSON.stringify({ done: true })}\n\n`);
  res.end();
});

// ─── TTS — AI Acharya "onyx" male voice ──────────────────────────────────────

router.post("/tts", requireAuth, async (req, res) => {
  const text: unknown = req.body?.text;
  if (typeof text !== "string" || text.trim().length === 0 || text.length > 2000) {
    res.status(400).json({ error: "Invalid request" });
    return;
  }

  try {
    const mp3 = await openai.audio.speech.create({
      model: "tts-1",
      voice: "onyx",        // deep, authoritative male baritone
      input: text,
      response_format: "mp3",
      speed: 0.9,           // deliberate, measured pace
    });

    const buffer = Buffer.from(await mp3.arrayBuffer());
    res.setHeader("Content-Type", "audio/mpeg");
    res.setHeader("Content-Length", buffer.length);
    res.setHeader("Cache-Control", "no-store");
    res.end(buffer);
  } catch {
    res.status(502).json({ error: "TTS service unavailable" });
  }
});

// ─── Puja TTS — Akashvani-quality Vedic Acharya voice ────────────────────────
// Uses gpt-4o-mini-tts with explicit voice instructions for a deep, resonant,
// devotional broadcaster tone distinct from the standard AI Acharya voice.

const PUJA_VOICE_INSTRUCTIONS = `
You are the sacred voice of Sankatharan Puja Akashvani — a revered Vedic Acharya and spiritual broadcaster in the tradition of All India Radio (Akashvani).

VOICE CHARACTER:
- Deep, resonant, well-projected tenor-baritone — chest voice, full body resonance
- The iconic Akashvani broadcaster quality: impeccably clear Hindi diction, every syllable crisp and unhurried
- Warm spiritual authority — the voice of a wise elder Pandit who has chanted these mantras thousands of times
- Natural human breath and micro-pauses; never robotic, always alive and present

DELIVERY RULES:
- Puja instructions (करें, लें, अर्पित करें, आचमन करें, etc.): speak with calm, guiding warmth — like a Pandit gently leading a devotee step by step
- Sanskrit mantras and shlokas: slow down significantly, pronounce with reverence and resonance — each syllable as a devotional offering; let the sound vibrate
- Deity names (Shiva, Ganesha, Durga, Surya, etc.): emphasize with gentle vocal uplift and respect
- Step titles (चरण 1, ऋषि स्मरण, आचमन, etc.): announce with clear, authoritative broadcaster tone
- Commas and dashes: natural pause of 0.5–1 second; full stops: 1–1.5 second pause
- Never rush. Speak as if every word is a prayer

TONE ACROSS CONTENT:
- Devotional chanting: resonant, meditative, powerful
- Guidance text: warm, clear, compassionate
- Announcements: confident, authoritative, broadcast-quality
- Overall mood: sacred, grounded, deeply human

Speak as though you are guiding millions of devoted listeners through their morning or evening puja — with the gravitas of a living tradition and the warmth of a trusted Guru.
`.trim();

router.post("/puja-tts", requireAuth, async (req, res) => {
  const text: unknown = req.body?.text;
  if (typeof text !== "string" || text.trim().length === 0 || text.length > 2000) {
    res.status(400).json({ error: "Invalid request" });
    return;
  }

  try {
    const mp3 = await (openai.audio.speech.create as Function)({
      model: "gpt-4o-mini-tts",
      voice: "onyx",
      input: text,
      instructions: PUJA_VOICE_INSTRUCTIONS,
      response_format: "mp3",
      speed: 0.82,
    });

    const buffer = Buffer.from(await mp3.arrayBuffer());
    res.setHeader("Content-Type", "audio/mpeg");
    res.setHeader("Content-Length", buffer.length);
    res.setHeader("Cache-Control", "no-store");
    res.end(buffer);
  } catch {
    // Fall back to tts-1-hd (higher quality) if gpt-4o-mini-tts is unavailable
    try {
      const mp3 = await openai.audio.speech.create({
        model: "tts-1-hd",
        voice: "onyx",
        input: text,
        response_format: "mp3",
        speed: 0.82,
      });
      const buffer = Buffer.from(await mp3.arrayBuffer());
      res.setHeader("Content-Type", "audio/mpeg");
      res.setHeader("Content-Length", buffer.length);
      res.setHeader("Cache-Control", "no-store");
      res.end(buffer);
    } catch {
      res.status(502).json({ error: "TTS service unavailable" });
    }
  }
});

export default router;
