import { Router, type IRouter, type Request } from "express";
import { db } from "@workspace/db";
import { conversations, messages } from "@workspace/db";
import { openai } from "@workspace/integrations-openai-ai-server";
import { SendOpenaiMessageBody, CreateOpenaiConversationBody } from "@workspace/api-zod";
import { eq, and } from "drizzle-orm";
import { requireAuth, type JwtPayload } from "../../middleware/auth";

const router: IRouter = Router();

type AuthRequest = Request & { user: JwtPayload };

const SYSTEM_PROMPT = `आप संकटहरण के AI आचार्य हैं — एक विद्वान और करुणामय ज्योतिषाचार्य। आप हिंदी में ही उत्तर देते हैं।

विशेषज्ञता: वैदिक ज्योतिष, कुंडली, पूजा विधि, मंत्र, पंचांग, राशिफल, उपाय (धन/प्रेम/स्वास्थ्य/करियर), तंत्र-मंत्र।

नियम:
- हमेशा हिंदी में उत्तर दें
- संक्षिप्त और व्यावहारिक रहें (3-5 वाक्य पर्याप्त हैं)
- आध्यात्मिक और सकारात्मक भाव रखें
- जहाँ उचित हो, मंत्र या उपाय बताएं`;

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

  res.setHeader("Content-Type", "text/event-stream");
  res.setHeader("Cache-Control", "no-cache");
  res.setHeader("Connection", "keep-alive");
  res.flushHeaders();

  const [conversationRow, history] = await Promise.all([
    db
      .select()
      .from(conversations)
      .where(and(eq(conversations.id, id), eq(conversations.userId, userId)))
      .then((r) => r[0]),
    db.select().from(messages).where(eq(messages.conversationId, id)).orderBy(messages.createdAt),
  ]);

  if (!conversationRow) {
    res.write(`data: ${JSON.stringify({ error: "Conversation not found" })}\n\n`);
    res.end();
    return;
  }

  const chatMessages = [
    { role: "system" as const, content: SYSTEM_PROMPT },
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
  } catch (err) {
    res.write(`data: ${JSON.stringify({ error: "AI सेवा उपलब्ध नहीं। कृपया पुनः प्रयास करें।" })}\n\n`);
    res.end();
    return;
  }

  await db.insert(messages).values({
    conversationId: id,
    role: "assistant",
    content: fullResponse,
  });

  res.write(`data: ${JSON.stringify({ done: true })}\n\n`);
  res.end();
});

export default router;
