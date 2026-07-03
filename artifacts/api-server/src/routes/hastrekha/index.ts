import { Router, type IRouter, type Request, type Response } from "express";
import { logger } from "../../lib/logger.js";

const router: IRouter = Router();

router.post("/", async (req: Request, res: Response) => {
  const apiKey = req.headers["x-claude-key"] as string | undefined;
  if (!apiKey?.startsWith("sk-")) {
    res.status(400).json({ error: "Missing or invalid x-claude-key header" });
    return;
  }

  const { image, mimeType = "image/jpeg" } = req.body as {
    image?: string;
    mimeType?: string;
  };

  if (!image) {
    res.status(400).json({ error: "Missing image (base64)" });
    return;
  }

  const prompt = `इस हथेली की तस्वीर को ध्यान से देखें और एक विस्तृत वैदिक हस्तरेखा विश्लेषण करें।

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

  try {
    const response = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "x-api-key": apiKey,
        "anthropic-version": "2023-06-01",
        "content-type": "application/json",
      },
      body: JSON.stringify({
        model: "claude-opus-4-5",
        max_tokens: 2048,
        messages: [
          {
            role: "user",
            content: [
              {
                type: "image",
                source: {
                  type: "base64",
                  media_type: mimeType,
                  data: image,
                },
              },
              { type: "text", text: prompt },
            ],
          },
        ],
      }),
    });

    if (!response.ok) {
      const errText = await response.text();
      logger.warn({ status: response.status, errText }, "Anthropic API error in hastrekha");
      res.status(response.status).json({ error: errText });
      return;
    }

    const data = await response.json() as {
      content?: { type: string; text: string }[];
    };
    const reading = data.content?.find(c => c.type === "text")?.text ?? "";
    res.json({ reading });
  } catch (err) {
    logger.error({ err }, "Hastrekha proxy failed");
    res.status(500).json({ error: String(err) });
  }
});

export default router;
