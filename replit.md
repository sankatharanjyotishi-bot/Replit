# Sankatharan — ज्योतिष & पूजा

A mobile-first Hindi astrology & pooja platform that connects users with astrologers, daily panchang, zodiac horoscopes, and AI-powered pooja guidance.

## Run & Operate

- `pnpm --filter @workspace/sankatharan run dev` — run the frontend (Vite, assigned port)
- `pnpm --filter @workspace/api-server run dev` — run the API server (port 5000)
- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from the OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- Required env: `DATABASE_URL` — Postgres connection string

## Stack

- pnpm workspaces, Node.js 24, TypeScript 5.9
- Frontend: React + Vite, Tailwind CSS, shadcn/ui, Wouter (routing), Framer Motion
- Fonts: Noto Serif Devanagari, Noto Sans Devanagari, Poppins
- API: Express 5
- DB: PostgreSQL + Drizzle ORM
- Validation: Zod (`zod/v4`), `drizzle-zod`
- API codegen: Orval (from OpenAPI spec)
- Build: esbuild (CJS bundle)

## Where things live

- `artifacts/sankatharan/src/pages/Home.tsx` — main home screen UI
- `artifacts/sankatharan/src/index.css` — theme variables (saffron/maroon palette) + custom CSS animations
- `artifacts/sankatharan/src/App.tsx` — app router
- `lib/api-spec/openapi.yaml` — API contract source of truth
- `lib/db/src/schema/` — Drizzle DB schema

## Architecture decisions

- Mobile-first max-width layout (max-w-lg centered) to mimic a native app feel
- All Hindi text uses Noto Serif Devanagari (headings) and Noto Sans Devanagari (body)
- Custom CSS keyframe animations for marquee ticker, floating OM, online dot pulse, and shimmer banner
- IntersectionObserver for scroll-triggered section fade-in animations

## Product

Sankatharan is a divine guidance platform for Hindi-speaking users — featuring:
- Live astrologer chat & calls with per-minute pricing
- Daily Panchang (almanac) with shubh muhurta and rahukaal
- 12-sign zodiac horoscope scroll
- Remedy cards (upay) for wealth, love, career, and health
- AI Acharya guided pooja feature
- Pandit booking service

## User preferences

_Populate as you build — explicit user instructions worth remembering across sessions._

## Gotchas

- Google Fonts @import must be the very first line in index.css (before @import "tailwindcss")
- CSS custom properties use space-separated HSL values (no hsl() wrapper)

## Pointers

- See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details
