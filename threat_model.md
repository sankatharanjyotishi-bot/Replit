# Threat Model

## Project Overview

Sankatharan is a public-facing Hindi astrology and pooja application with a React/Vite frontend in `artifacts/sankatharan` and an Express API in `artifacts/api-server`. The backend uses PostgreSQL via Drizzle ORM and integrates with OpenAI for conversational guidance and horoscope generation. Users authenticate with phone-number OTPs and receive bearer JWTs that the frontend stores locally.

Production scope for this repo is the public deployment at `https://www.sankatharan.in`, the Express API mounted under `/api`, the database packages in `lib/db`, and the OpenAI server integration packages in `lib/integrations-openai-ai-server`. `artifacts/mockup-sandbox` is dev-only and should be ignored unless production reachability is demonstrated.

## Assets

- **User accounts and session tokens** — phone numbers, JWT bearer tokens, and the user identity they confer. Compromise enables impersonation and access to saved user data.
- **Sensitive user astrology data** — saved kundlis, birth date/time/place, and AI-generated readings. This is personal data and may be sensitive in context.
- **AI conversation history** — prompts and model responses stored in `conversations` and `messages`. These may contain private spiritual, relationship, health, or financial questions.
- **Application secrets** — `DATABASE_URL`, `SESSION_SECRET`, and the OpenAI API key used by the server integration. Exposure would permit account forgery, data compromise, or paid API abuse.
- **Paid backend resources** — OpenAI-backed endpoints and database capacity. Abuse can create direct financial cost or service degradation.

## Trust Boundaries

- **Browser to API** — all frontend requests cross from untrusted clients into the Express API. Every protected operation must authenticate and authorize on the server.
- **API to PostgreSQL** — the API has broad access to stored user and chat data. Broken access control at the route layer can expose or tamper with all rows reachable through the service account.
- **API to OpenAI** — the backend spends money and processes user prompts when calling OpenAI. Public endpoints here are a cost and abuse boundary, not just a data boundary.
- **Public to authenticated user boundary** — marketing pages and some AI flows are public, while profile and saved kundli data should only be accessible to the owning user.
- **Production to dev-only boundary** — `artifacts/mockup-sandbox` is non-production by default and should not drive production findings unless code paths prove otherwise.

## Scan Anchors

- **Production entry points:** `artifacts/api-server/src/index.ts`, `artifacts/api-server/src/app.ts`, `artifacts/api-server/src/routes/**`, `artifacts/sankatharan/src/main.tsx`, `artifacts/sankatharan/src/App.tsx`.
- **Highest-risk code areas:** `artifacts/api-server/src/middleware/auth.ts`, `artifacts/api-server/src/routes/auth/index.ts`, `artifacts/api-server/src/routes/profile/index.ts`, `artifacts/api-server/src/routes/openai/index.ts`, `artifacts/api-server/src/routes/horoscope/index.ts`, `lib/db/src/schema/**`.
- **Public surfaces:** `/api/auth/send-otp`, `/api/auth/verify-otp`, `/api/openai/**`, `/api/horoscope/reading`, public static HTML under `artifacts/sankatharan/public/`.
- **Authenticated surfaces:** `/api/profile`, `/api/profile/kundlis`.
- **Dev-only areas usually out of scope:** `artifacts/mockup-sandbox/**`.

## Threat Categories

### Spoofing

Phone-based authentication is implemented with OTP issuance and JWT bearer tokens. The API must never rely on guessable or fallback signing secrets, and every protected route must validate bearer tokens server-side. OTP verification endpoints must resist brute force and abuse because a valid token is equivalent to the user identity.

### Tampering

Authenticated users can mutate profile data and saved kundlis. The server must enforce object ownership on every read, update, and delete so one account cannot alter another user's records by changing identifiers. Stored AI conversation history must also be scoped so users cannot delete or overwrite other users' content.

### Information Disclosure

The database stores phone numbers, birth details, kundlis, and chat histories. API responses must be restricted to the owning user and must never expose globally readable conversation or message data. Errors and logs must avoid revealing secrets, tokens, or internal stack details.

### Denial of Service

Public AI endpoints can trigger OpenAI calls and streaming responses, creating a direct cost and availability risk. The service must apply authentication, quotas, or rate limits to expensive endpoints and to OTP endpoints so attackers cannot use the public deployment to exhaust paid API credits or overwhelm the backend.

### Elevation of Privilege

The most important privilege boundary is between unauthenticated visitors, authenticated users, and other users' stored data. A forged JWT, missing ownership check, or unscoped conversation identifier would let an attacker act as another user or access data they do not own. All auth-sensitive routes must fail closed if required secrets are absent rather than falling back to insecure defaults.
