---
name: Replit OpenAI proxy limitations
description: What the Replit AI Integration OpenAI proxy supports and does not support — confirmed by live testing.
---

## Rule
The Replit AI Integration proxy (`AI_INTEGRATIONS_OPENAI_BASE_URL`) does **not** support the `/audio/speech` endpoint. Any call to `openai.audio.speech.create(...)` — regardless of model (`tts-1`, `tts-1-hd`, `gpt-4o-mini-tts`) — returns 400/502.

**Why:** The proxy only proxies chat/completions and embedding endpoints, not the direct audio/speech endpoint.

## Working TTS pattern
Use `openai.chat.completions.create()` with model `"gpt-audio"` and audio modalities. This uses `/v1/chat/completions` which the proxy supports. Confirmed working — returns a valid 200 MP3.

```ts
const resp = await openai.chat.completions.create({
  model: "gpt-audio",
  modalities: ["text", "audio"],
  audio: { voice: "onyx", format: "mp3" },
  messages: [
    { role: "system", content: "You are a text-to-speech assistant." },
    { role: "user", content: text },
  ],
} as any) as any;

const audioData: string | undefined = resp.choices[0]?.message?.audio?.data;
const buffer = Buffer.from(audioData, "base64");
```

**How to apply:**
- Use `"gpt-audio"` (not `"gpt-4o-mini-audio-preview"` or `"gpt-4o-audio-preview"`) — this is the Replit proxy's model alias.
- Extract audio from `resp.choices[0]?.message?.audio?.data` (base64 string), then `Buffer.from(audioData, "base64")`.
- Do NOT use `openai.audio.speech.create()` — blocked by proxy.
- Available voices: `alloy`, `echo`, `fable`, `onyx` (deep male), `nova`, `shimmer`.
