import { Router, type IRouter } from "express";
import { openai } from "@workspace/integrations-openai-ai-server";
import { requireAuth } from "../../middleware/auth";

const router: IRouter = Router();

router.post("/reading", requireAuth, async (req, res) => {
  const { name, dob, tob, pob, rashi, rashiHindi } = req.body as {
    name?: string;
    dob: string;
    tob?: string;
    pob?: string;
    rashi: string;
    rashiHindi: string;
  };

  if (!dob || !rashi || !rashiHindi) {
    res.status(400).json({ error: "dob, rashi, and rashiHindi are required" });
    return;
  }

  res.setHeader("Content-Type", "text/event-stream");
  res.setHeader("Cache-Control", "no-cache");
  res.setHeader("Connection", "keep-alive");
  res.flushHeaders();

  const nameLine = name ? `नाम: ${name}` : "";
  const tobLine = tob ? `जन्म समय: ${tob}` : "";
  const pobLine = pob ? `जन्म स्थान: ${pob}` : "";

  const prompt = `आप एक विद्वान वैदिक ज्योतिषाचार्य हैं। नीचे दिए गए जन्म विवरण के आधार पर एक विस्तृत और व्यक्तिगत राशिफल पढ़ें।

जन्म विवरण:
${nameLine}
जन्म तिथि: ${dob}
${tobLine}
${pobLine}
राशि: ${rashiHindi} (${rashi})

कृपया निम्नलिखित प्रारूप में हिंदी में राशिफल दें:

## 🌟 सामान्य फलादेश
(व्यक्तित्व और जीवन के बारे में 3-4 वाक्य)

## ❤️ प्रेम और संबंध
(प्रेम जीवन, विवाह, रिश्तों के बारे में 2-3 वाक्य)

## 💼 करियर और व्यापार
(नौकरी, व्यापार, सफलता के बारे में 2-3 वाक्य)

## 💰 धन और आर्थिक स्थिति
(आर्थिक स्थिति, निवेश के बारे में 2-3 वाक्य)

## 🏥 स्वास्थ्य
(स्वास्थ्य और सेहत के बारे में 2-3 वाक्य)

## 🔮 आज का उपाय
(एक विशेष उपाय या मंत्र)

## 🍀 शुभ अंक और रंग
भाग्यशाली अंक: (अंक)
शुभ रंग: (रंग)
शुभ दिन: (दिन)`;

  try {
    const stream = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      max_completion_tokens: 1000,
      messages: [
        {
          role: "system",
          content:
            "आप एक अनुभवी और विद्वान वैदिक ज्योतिषाचार्य हैं। आप हमेशा हिंदी में उत्तर देते हैं। आपके उत्तर विस्तृत, व्यक्तिगत और आध्यात्मिक रूप से समृद्ध होते हैं।",
        },
        { role: "user", content: prompt },
      ],
      stream: true,
    });

    for await (const chunk of stream) {
      const content = chunk.choices[0]?.delta?.content;
      if (content) {
        res.write(`data: ${JSON.stringify({ content })}\n\n`);
      }
    }
  } catch {
    res.write(
      `data: ${JSON.stringify({ error: "राशिफल उत्पन्न करने में समस्या। कृपया पुनः प्रयास करें।" })}\n\n`
    );
  }

  res.write(`data: ${JSON.stringify({ done: true })}\n\n`);
  res.end();
});

export default router;
