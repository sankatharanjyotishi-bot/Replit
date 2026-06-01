---
name: Kundli engine accuracy
description: Planetary calculation formulas, corrections applied, and architecture of the Vedic kundli engine in Horoscope.tsx
---

## Core engine location
`artifacts/sankatharan/src/pages/Horoscope.tsx` — functions `tropLons8`, `calcKundli`, `calcNavamsa`, `calcD10`, `calcTransit`.

## Key formula corrections (Meeus Table 31.a)
- **Mars mean motion**: was `19140.299`°/cy → corrected to `19141.6964746`°/cy. Old value caused ~1.4° secular drift.
- **Mars perihelion rate**: was `0.0632`°/cy → corrected to `0.44385`°/cy.
- **Mars Jupiter perturbation**: added `−0.1144·sin(2·L_J − L_Mars) + 0.0652·cos(2·L_J − L_Mars)` (dominant ~1° term).
- **Venus perihelion rate**: was `0.0010`°/cy → corrected to `0.00480`°/cy.
- **Venus Earth perturbation**: added `+0.00313·sin(2·(L_Venus − L_Earth))`.

## Retrograde detection
`velRetro(lon0, lon1)` — computes velocity from positions at jd and jd+1. Returns true if angular diff < 0 (backward motion). Sun/Moon hardcoded false; Rahu/Ketu hardcoded true (always retrograde).

## Combustion detection
`COMBUST_ORB = [0, 12, 17, 14, 11, 10, 15, ∞, ∞]` — degrees from Sun per planet (Sun/Rahu/Ketu never combust). Sidereal angular distance used.

## Navamsa (D-9) formula
`NAVAMSA_START = [0,9,6,3,0,9,6,3,0,9,6,3]` — fire/earth/air/water sign starting Navamsa. `part = floor((lon%30) / (30/9))`.

## D-10 (Dashamsha)
Odd signs (index 0,2,4…) start from Aries (0); even from Capricorn (9). Part = `floor((lon%30)/3)`.

**Why:** Single-body equation-of-centre without perturbation terms gives 1–2° error for Mars vs Swiss Ephemeris. Adding Jupiter perturbation brings Mars to ~0.5° accuracy without VSOP87.

**How to apply:** Any future update to planetary accuracy should build on `tropLons8()` which consolidates all 8 body calculations in one place.
