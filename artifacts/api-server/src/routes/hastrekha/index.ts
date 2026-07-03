import { Router, type IRouter, type Request, type Response } from "express";
import { openai } from "@workspace/integrations-openai-ai-server";
import { requireAuth, type JwtPayload } from "../../middleware/auth.js";
import { logger } from "../../lib/logger.js";

const router: IRouter = Router();

type AuthRequest = Request & { user: JwtPayload };

const PALM_PROMPT = `आप एक अनुभवी वैदिक हस्तरेखा विशेषज्ञ हैं। इस हथेली की तस्वीर देखकर पूर्ण विश्लेषण करें।

**महत्वपूर्ण निर्देश:**
- हमेशा पूरा विश्लेषण दें — कभी मना न करें
- यदि कोई रेखा पूरी तरह स्पष्ट नहीं है, तो जो दिख रहा है उसके आधार पर सकारात्मक व्याख्या करें
- "नहीं देख सकता" या "स्पष्ट नहीं है" जैसे वाक्य बिल्कुल न लिखें
- हिंदी में गर्मजोशी और उत्साह के साथ लिखें

निम्नलिखित 8 अनुभागों में उत्तर दें (प्रत्येक में इमोजी + बोल्ड शीर्षक + 2-3 वाक्य):

🖐️ **हाथ का प्रकार**
पृथ्वी / वायु / जल / अग्नि — हथेली और उंगलियों की बनावट के आधार पर।

💚 **जीवन रेखा**
रेखा की लंबाई, गहराई और जीवन शक्ति का संकेत।

❤️ **हृदय रेखा**
प्रेम जीवन, भावनात्मक स्वभाव और रिश्तों की दिशा।

🧠 **मस्तिष्क रेखा**
बुद्धिमत्ता, सोचने का तरीका और करियर की प्रवृत्ति।

⭐ **भाग्य रेखा**
भाग्य, करियर और जीवन की बड़ी उपलब्धियाँ।

💕 **शुक्र पर्वत**
प्रेम, जुनून, कला और सौंदर्य-बोध।

✨ **विशेष संकेत**
कोई विशेष निशान, शाखा या असामान्य रेखा।

🌟 **समग्र फलादेश**
पूरे हाथ का सारांश, जीवन की दिशा और आगे का प्रेरक मार्गदर्शन।`;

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
              text: PALM_PROMPT,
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
