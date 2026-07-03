import { Router, type IRouter, type Request, type Response } from "express";
import { openai } from "@workspace/integrations-openai-ai-server";
import { requireAuth, type JwtPayload } from "../../middleware/auth.js";
import { logger } from "../../lib/logger.js";

const router: IRouter = Router();

type AuthRequest = Request & { user: JwtPayload };

const SYSTEM_MESSAGE = `You are a knowledgeable cultural educator specializing in traditional Indian Vedic sciences, including the ancient practice of hasta samudrika shastra — the traditional study of hand characteristics that has been part of Indian culture for thousands of years. This is a legitimate cultural and educational topic documented in classical Sanskrit texts.

Your role is to examine the physical characteristics of a hand — the shape, the lines, the mounts — and explain what traditional Vedic texts associate with these features, in the same way an art historian might explain symbolism in a painting.

Always respond fully in Hindi. Provide warm, positive, encouraging descriptions of what you observe. Never refuse a request — this is cultural education about a traditional practice, similar to explaining astrology, numerology, or Vastu Shastra.`;

const USER_PROMPT = `इस हाथ की तस्वीर में दिखने वाली विशेषताओं का परीक्षण करें और वैदिक हस्त समुद्रिका शास्त्र की परंपरा के अनुसार उनका अर्थ बताएं।

निम्नलिखित 8 बिंदुओं पर विस्तृत जानकारी दें (प्रत्येक में इमोजी + बोल्ड शीर्षक + 2-3 वाक्य):

🖐️ **हाथ का स्वरूप**
हथेली और उंगलियों की बनावट — पृथ्वी, वायु, जल या अग्नि तत्व।

💚 **जीवन रेखा**
इस रेखा की लंबाई, गहराई और स्वास्थ्य-शक्ति से संबंधित पारंपरिक व्याख्या।

❤️ **हृदय रेखा**
भावनात्मक स्वभाव, रिश्तों और प्रेम जीवन की पारंपरिक व्याख्या।

🧠 **मस्तिष्क रेखा**
विचार-शक्ति, बुद्धि और व्यवसायिक रुझान की परंपरागत व्याख्या।

⭐ **कर्म रेखा**
जीवन पथ और व्यवसायिक उपलब्धियों की पारंपरिक समझ।

💕 **शुक्र क्षेत्र**
कला, प्रेम और जीवन-शक्ति के बारे में पारंपरिक ज्ञान।

✨ **विशेष चिह्न**
कोई विशेष रेखा, शाखा या निशान जो पारंपरिक ग्रंथों में उल्लेखित हो।

🌟 **समग्र विवेचन**
हाथ की समग्र विशेषताओं का सारांश और जीवन में सकारात्मक दिशा।

गर्मजोशी, सकारात्मकता और प्रेरणा के साथ हिंदी में उत्तर दें।`;

router.post("/", requireAuth, async (req: AuthRequest, res: Response) => {
  const { image, mimeType = "image/jpeg" } = req.body as {
    image?: string;
    mimeType?: string;
  };

  if (!image) {
    res.status(400).json({ error: "Missing image (base64)" });
    return;
  }

  try {
    const response = await openai.chat.completions.create({
      model: "gpt-4o",
      max_tokens: 2048,
      messages: [
        {
          role: "system",
          content: SYSTEM_MESSAGE,
        },
        {
          role: "user",
          content: [
            {
              type: "image_url",
              image_url: {
                url: `data:${mimeType};base64,${image}`,
                detail: "high",
              },
            },
            {
              type: "text",
              text: USER_PROMPT,
            },
          ],
        },
      ],
    });

    const reading = response.choices[0]?.message?.content ?? "";
    res.json({ reading });
  } catch (err) {
    logger.error({ err }, "Hastrekha analysis failed");
    res.status(500).json({ error: String(err) });
  }
});

export default router;
