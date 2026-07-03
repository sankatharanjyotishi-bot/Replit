import { Router, type IRouter, type Request, type Response, json } from "express";
import { openai } from "@workspace/integrations-openai-ai-server";
import { requireAuth, type JwtPayload } from "../../middleware/auth.js";
import { logger } from "../../lib/logger.js";

const router: IRouter = Router();

// Base64-encoded images can be several MB — override the global 64kb limit
router.use(json({ limit: "12mb" }));

type AuthRequest = Request & { user: JwtPayload };

const PALM_PROMPT = `इस हथेली की तस्वीर को ध्यान से देखें और एक विस्तृत वैदिक हस्तरेखा विश्लेषण करें।

निम्नलिखित अनुभागों में उत्तर दें (प्रत्येक अनुभाग में इमोजी + बोल्ड शीर्षक + 2-3 वाक्य):

🖐️ **हाथ का प्रकार**
पृथ्वी / वायु / जल / अग्नि — हथेली और उंगलियों की बनावट के आधार पर बताएं।

💚 **जीवन रेखा**
रेखा की लंबाई, गहराई, और किसी टूट या शाखा का अर्थ।

❤️ **हृदय रेखा**
प्रेम जीवन, भावनात्मक स्वभाव और रिश्तों की दिशा।

🧠 **मस्तिष्क रेखा**
बुद्धिमत्ता, सोचने का तरीका और करियर की प्रवृत्ति।

⭐ **भाग्य रेखा**
भाग्य, करियर और जीवन की बड़ी उपलब्धियाँ।

💕 **शुक्र पर्वत**
प्रेम, जुनून, कला और सौंदर्य-बोध।

✨ **विशेष संकेत**
कोई द्वीप, क्रॉस, स्टार या असामान्य रेखा।

🌟 **समग्र फलादेश**
पूरे हाथ का सारांश और आगे का मार्गदर्शन।

गर्मजोशी, सकारात्मक और प्रोत्साहक हिंदी में लिखें। अगर तस्वीर में हथेली साफ नहीं दिखती तो उसका उल्लेख करें।`;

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
