---
name: Replit OpenAI proxy limitations
description: What the Replit AI Integration OpenAI proxy supports and does not support — confirmed by live testing.
---

## Rule
The Replit AI Integration proxy (`AI_INTEGRATIONS_OPENAI_BASE_URL`) does **not** support the `/audio/speech` endpoint. Any call to `openai.audio.speech.create(...)` — regardless of model (`tts-1`, `tts-1-hd`, `gpt-4o-mini-tts`) — returns:

```
400 Endpoint: 'POST /audio/speech' is not supported.
```

**Why:** The proxy only proxies text-completion and embedding endpoints, not multimodal audio endpoints. Confirmed by the explicit 400 error message from the proxy.

**How to apply:**
- Do not build server-side TTS routes that use the Replit OpenAI proxy. They will always fail.
- For TTS in this app, use the browser's Web Speech API (`window.speechSynthesis`) directly in the frontend.
- If real OpenAI TTS is required in future, it needs a direct OpenAI API key (not through the Replit integration proxy).
