---
name: Kundli engine accuracy
description: Planetary calculation formulas, corrections applied, and architecture of the Vedic kundli engine in Horoscope.tsx and kundli-engine.ts
---

## Core engine locations
- `artifacts/sankatharan/src/pages/Horoscope.tsx` — frontend: `tropLons8`, `calcKundli`, `calcNavamsa`, `calcD10`, `calcTransit`
- `artifacts/api-server/src/kundli-engine.ts` — server-side: `computeKundli()` used in AI system prompt

## CRITICAL BUG FIXED: Ayanamsha rate was 100× too small

**Rule:** In `lahiriAyanamsha(jd)`, T is in Julian centuries (36525 days). Rate must be in °/century.

**Wrong:** `return 23.85472 + T * (0.013964 - 0.000087 * T);`  
**Correct:** `return 23.85472 + T * (1.3966 - 0.000308 * T);`

`0.013964` is °/year; since T is in centuries the coefficient must be ×100 → `1.3966°/century`.

**Why:** Without fix, someone born 1970 got ayanamsha 0.42° too high, 1950 got 0.70° too high — enough to give wrong rashi near boundaries.

## CRITICAL BUG FIXED: Lagna was 180° wrong (Descendant instead of Ascendant)

**Standard formula:** `atan2(cos(RAMC), −sin(RAMC)·cos(ε) − tan(φ)·sin(ε))`

**Wrong:**
```ts
const yx = -Math.cos(RAMC);
const xx = Math.sin(RAMC)*Math.cos(E) + Math.tan(lat)*Math.sin(E);
```
**Correct:**
```ts
const yx = Math.cos(RAMC);
const xx = -(Math.sin(RAMC)*Math.cos(E) + Math.tan(lat)*Math.sin(E));
```

**Why:** Negating both atan2 args gives result ±180° — was computing the 7th house cusp (Descendant) instead of the Ascendant. Modi's lagna was Taurus instead of Scorpio (exactly 6 signs off).

## Validation after both fixes
- Modi (1950-09-17, Vadnagar): Sun=Kanya ✓, Moon=Vrishchik ✓, Lagna=Vrishchik ✓
- 1990 Jan 15: Sun=Makar ✓
- 1985 Mar 20: Sun=Meen ✓
- Ayanamsha 1950: 23.1564° ✓ (was wrongly 23.8478° before)

## Key formula corrections (Meeus Table 31.a)
- **Mars mean motion**: was `19140.299`°/cy → corrected to `19141.6964746`°/cy.
- **Mars perihelion rate**: was `0.0632`°/cy → corrected to `0.44385`°/cy.
- **Mars Jupiter perturbation**: added `−0.1144·sin(2·L_J − L_Mars) + 0.0652·cos(2·L_J − L_Mars)`.
- **Venus perihelion rate**: was `0.0010`°/cy → corrected to `0.00480`°/cy.
- **Venus Earth perturbation**: added `+0.00313·sin(2·(L_Venus − L_Earth))`.

## Retrograde detection
`velRetro(lon0, lon1)` — velocity from positions at jd and jd+1. Sun/Moon hardcoded false; Rahu/Ketu hardcoded true.

## Combustion detection
`COMBUST_ORB = [0, 12, 17, 14, 11, 10, 15, ∞, ∞]` — degrees from Sun per planet.

## Navamsa (D-9) formula
`NAVAMSA_START = [0,9,6,3,0,9,6,3,0,9,6,3]` — fire/earth/air/water sign starting Navamsa. `part = floor((lon%30) / (30/9))`.

## D-10 (Dashamsha)
Odd signs start from Aries (0); even from Capricorn (9). Part = `floor((lon%30)/3)`.

**How to apply:** Any future update to planetary accuracy should build on `tropLons8()` which consolidates all 8 body calculations in one place. Always verify ayanamsha with the 1950 cross-check (should be ~23.16°, not ~23.85°).
