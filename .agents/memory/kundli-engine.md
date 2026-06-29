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
- **Jupiter perihelion rate**: was `0.27525`°/cy → corrected to `1.61268`°/cy (Meeus Table 31.a).
- **Saturn perihelion rate**: was `0.57650`°/cy → corrected to `1.96380`°/cy (Meeus Table 31.a).

## Moon formula: argument of latitude bug fixed

**Bug:** The `-0.1143·sin(2F)` term (where F = Moon's argument of latitude = L' − Ω) was using the wrong argument `2*(D−M')` instead of `2*F`.
**Fix:** Added `mOM = m360(125.045 - 1934.136 * T)` and `mF = m360(mML - mOM)`, replaced `2*(mE-mMA)` with `2*mF`.

Also fixed: `+0.0572·sin(2D+M')` was missing the `−Ms` term → corrected to `+0.0572·sin(2D+M'−Ms)`.

Six additional terms added (Meeus Table 47.a):
- `+0.0533·sin(2D+M')`, `+0.0458·sin(2D−Ms)`, `−0.0409·sin(Ms−M')`
- `−0.0347·sin(D)` (parallactic inequality), `+0.0323·sin(2D+2M')`, `−0.0248·sin(2D−Ms−M')`

**Why:** Old formula had ~0.3° Moon error near nakshatra boundaries → could give wrong nakshatra → wrong Vimshottari dasha lord. New formula accuracy ~0.1°.

## Transit time zone bug fixed

`calcTransit()` was using `now.getHours() + now.getMinutes()/60 - 5.5` (assumed browser = IST).
Fixed to use UTC methods: `now.getUTCHours() + now.getUTCMinutes() / 60` with `toJD(getUTCFullYear, getUTCMonth+1, getUTCDate, ...)`.

**Why:** Non-IST users (diaspora) would get transit positions shifted by up to 5.5 hours.

## Combustion detection — retrograde orbs

`COMBUST_ORB = [0, 12, 17, 14, 11, 10, 15, ∞, ∞]` — degrees from Sun per planet (direct).
Retrograde override (Parashara Hora Shastra 3.20):
- Mercury retrograde: 12° (vs 14° direct)
- Venus retrograde: 8° (vs 10° direct)

Both `calcKundli()` (frontend) and `computeKundli()` (server) now apply this.

## Retrograde detection
`velRetro(lon0, lon1)` — velocity from positions at jd and jd+1. Sun/Moon hardcoded false; Rahu/Ketu hardcoded true.

## Navamsa (D-9) formula
`NAVAMSA_START = [0,9,6,3,0,9,6,3,0,9,6,3]` — fire/earth/air/water sign starting Navamsa. `part = floor((lon%30) / (30/9))`.

## D-10 (Dashamsha)
Odd signs start from Aries (0); even from Capricorn (9). Part = `floor((lon%30)/3)`.

## Vimshottari Dasha — verified correct, antardasha added

DASHA_SEQ and NAK_RULER arrays verified correct across all 4 implementations (Horoscope.tsx, kundli-engine.ts, KundliReport.tsx, GrahDashaCalculator.tsx).

### DashaEntry now carries `fullYears` and `actualStart`
- `fullYears`: total mahadasha duration (7/20/6/10/7/18/16/19/17) — used for antardasha calc.
- `actualStart`: real mahadasha start date — may be BEFORE birth for the balance (first) dasha.
  Formula: `birthMs - frac * seq.years * MS`.

### Antardasha (Bhukti) formula
`duration_ij = (maha_i_years × antar_j_years) / 120`
Sequence within each Mahadasha starts from the Mahadasha lord itself.
`calcAntardasha(maha: DashaEntry)` uses `maha.actualStart` so sub-periods are correct even for the birth-balance dasha.

### Bugs fixed in this session
- Removed dead `formatDashaBalance()` — formula was `yrs / (1-frac)` which gives the full dasha years (a useless reverse-lookup). Never called.
- "दशा शेष" Avkahada label was using English `Y/M/D` units → fixed to `वर्ष/माह/दिन`.
- Dasha tab now shows remaining time text (`⏱ शेष: X वर्ष Y माह Z दिन`) and antardasha pills for the current dasha.
- `d.fullYears` (not `d.years`) now shown on each dasha card so all cards show consistent full-period label.

## Dosha detection — bugs fixed

### Sade Sati (critical fix)
Was using NATAL Saturn sign vs natal Moon sign. Sade Sati is a TRANSIT phenomenon.
Fixed: `transitSaturnSign = Math.floor(calcTransit().lons[6] / 30)` computed at call site,
passed as second arg to `detectDoshas(planets, transitSaturnSign)`.
Display now shows current transit Saturn rashi explicitly.

### Pitru Dosha (wrong first condition)
`planets[0].house === 9` (Sun in 9th) is NOT Pitru Dosha.
Correct: `planets[7].house === 9 || planets[8].house === 9` (Rahu or Ketu in 9th).
Sun conjunct Rahu/Ketu conditions kept correct.

### Guru Chandal Dosha (was missing)
Added: `planets[4].sign === planets[7].sign || planets[4].sign === planets[8].sign`
(Jupiter in same sign as Rahu or Ketu). Now shown as 5th card in dosha tab.

**Verified correct:** Mangal Dosha ([1,2,4,7,8,12] from Lagna), Kaal Sarp Dosha (all 7 inner planets in Rahu→Ketu arc).

**How to apply:** Any future update to planetary accuracy should build on `tropLons8()` which consolidates all 8 body calculations in one place. Always verify ayanamsha with the 1950 cross-check (should be ~23.16°, not ~23.85°). Both Horoscope.tsx and kundli-engine.ts must be kept in sync — any formula fix applies to both.
