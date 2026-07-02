---
name: Panchang engine
description: Astronomy core, muhurta calculations, inauspicious yoga detection, and Indian National Panchang methodology — three implementations must stay in sync.
---

## THREE implementations — all must use the same formulas

1. `artifacts/sankatharan/src/pages/Panchang.tsx` — reference (most complete)
2. `artifacts/sankatharan/src/pages/Home.tsx` — `_calcPanchang()` + `_sunTimes()` (summary card)
3. `artifacts/sankatharan/public/voice-agent.html` — `buildLivePanchang()` (JS, not TS)

**Why:** Users compare values across screens. If implementations diverge they will see different tithis/nakshatras on the home card vs the full panchang page.

## Astronomy Core (Rashtriya Panchang / Drik Siddhanta)

### Lahiri Ayanamsa (UPDATED — more precise formula)
`ay = 23.85472 + T * 1.3966 - 0.000308 * T * T`
- Previous formula `23.8531 + T * 1.39552` was slightly off (~0.002° = ~13 sec error)
- New formula matches Drik Panchang ayanamsa (Lieske et al. 1977, IAU resolution)
- At J2000.0: 23.85472° (verified by numerical test)

### Sun Longitude (±0.01°)
Meeus Astronomical Algorithms Ch 25: L0, M, equation of center C (3 terms), nutation omega correction.
`sunV = norm(norm(L0 + C - 0.00569 - 0.00478*sinD(omega)) - ay)`

### Moon Longitude (±0.01–0.02°) — UPGRADED to full Meeus Ch.47 Table 47.A
Full 60-term ELP-2000/82 series with eccentricity factor E applied to all Ms-bearing terms.
`E = 1 - 0.002516*T - 0.0000074*T*T` — multiply terms with Ms by E, terms with 2·Ms by E².
**Why:** Previous 39-term series gave ±0.08° = ±8-9 min timing error.
Full 60-term series gives ±0.01-0.02° = ±1-3 min timing error (Drik Panchang level).

**Bug fixed:** Old code had `- 0.001773 * sin(Mm + 2D - 2F)` — duplicate argument of the +2602 term.
Corrected to `- 0.001773 * sin(2D - Mm + 2F)` — argument (2,0,-1,2).

**Do NOT add terms with duplicate arguments** — always cross-check (D,Ms,Mm,F) tuple against all existing rows.
**Terms with 2·Ms** use `E2 = E*E`, not `E`. Currently: 2·Ms rows use `E2`.

### Sidereal Conversion
Both Sun and Moon: `sidereal = norm(tropical - ay)`

### Tithi
`elong = norm(moonV - sunV)` then `tithiIdx = floor(elong / 12)` (0–29).
**Do NOT use synodic moonAge** — elongation is the Drik Panchang method.

### Nakshatra
`nkIdx = floor(moonV / (360/27))` using **sidereal** moonV. Never use tropical longitude.

### Yoga
`yogaIdx = floor(norm(sunV + moonV) / (360/27))`

### Karana — proper 60-karana Vedic sequence
`k = floor(elong / 6)`
- k=0: Kimstughna (fixed)
- k=1..56: `_KARAN_MOV[(k-1)%7]` = [Bav, Balav, Kaulav, Taitil, Gar, Vanij, Vishti]
- k=57: Shakuni, k=58: Chatushpad, k=59: Naga (fixed)
**Do NOT use `% 11`** — that cycles wrong and loses the fixed-karana positions.

### Tithi Names (30-entry array)
`_TITHI30[0..29]` — index 14 = Purnima, index 29 = Amavasya.

### Vikram Samvat
`year + (before Mar 20 ? 56 : 57)`
**Why:** The +57 is only valid after Chaitra Shukla Pratipada (~Mar 20). Jan-Mar gives +56. Home.tsx was always +57.

### Shaka Samvat
`year - (before Mar 22 ? 79 : 78)`

### Lunar Month — Purnimanta (North Indian / Hindi users)
`amantaIdx = floor(sunV / 30) % 12` (Sun's sidereal rashi = Amanta base).
`masaIdx = isShukla ? amantaIdx : (amantaIdx + 1) % 12` (Purnimanta, used by app).
- **Shukla paksha**: Purnimanta = Amanta (same month name)
- **Krishna paksha**: Purnimanta = Amanta + 1 mod 12 (e.g. Jul 2 2026 = Jyeshta Amanta → Ashadha Purnimanta ✓)
**Why:** Hindi-speaking North Indian users follow Purnimanta; Drik Panchang displays Purnimanta by default.
Engine exposes `masaIdx` on `PanchangResult`; consumers use `LUNAR_MONTHS[p.masaIdx]`.
**Not** `date.getMonth()` — Gregorian month doesn't map to lunar month.

## Sunrise/Sunset — NOAA iterative method
Full NOAA algorithm with equation of time (EoT) + atmospheric refraction (zenith = 90.8333°).
Accuracy: ±1 min for Indian latitudes.
IST solar noon = `12.0 + (82.5 - lon) / 15 - eotH` (82.5°E = IST standard meridian).
Two-pass iteration: refine rise and set each using their actual solar declination.
Default location: Delhi (28.6139°N, 77.209°E).
**Do NOT use lookup tables** — they ignore location and have ±5-10 min error in summer.

## Choghadiya sequences — CRITICAL: the original sequences were all wrong

Day Choghadiya rule: each weekday starts with the Choghadiya of its ruling planet.
- Sun→उद्वेग(0)  Mon→अमृत(3)  Tue→रोग(6)  Wed→लाभ(2)  Thu→शुभ(5)  Fri→चर(1)  Sat→काल(4)
- Cycle order: 0→1→2→3→4→5→6→0 (उद्वेग→चर→लाभ→अमृत→काल→शुभ→रोग)

Night Choghadiya rule: starts 4 slots ahead, first slot per day:
- Sun→शुभ(5)  Mon→चर(1)  Tue→काल(4)  Wed→उद्वेग(0)  Thu→अमृत(3)  Fri→लाभ(2)  Sat→रोग(6)
- Night cycle order follows the same 7-step rotation

**Why this was critical:** All seven day sequences and all seven night sequences were wrong
(off by different amounts each day). For Monday, this placed Amrit at slot 5 (midday)
instead of slots 0 (morning, ~sunrise to +1.75h) and 7 (evening, ~sunset−1.75h to sunset).

**Verified against:** Drik Panchang / Google (Lucknow, Mon June 29 2026):
- Google Amrit Kaal: 5:23 PM – 7:10 PM → slot 7 ✓
- Google Amrit Choghadiya: 5:27 AM – 6:58 AM → slot 0 ✓

## Rahukaal — Drik Panchang slot order
`offsets = [8, 2, 7, 5, 6, 4, 3]` for Sun–Sat (1-indexed slot out of 8 equal day divisions).
`rahuStart = rise + (offsets[vara] - 1) * slot` where `slot = (set - rise) / 8`.
**Always compute dynamically from sunrise/sunset** — fixed IST strings drift in summer.
The old voice-agent.html had `[7,1,6,4,5,3,2]` (each value off by 1 — wrong for all weekdays).

## Yamaghanta
`offsets = [5, 4, 3, 2, 1, 7, 6]` for Sun–Sat.

## Gulik Kaal
`offsets = [7, 6, 5, 4, 3, 2, 1]` for Sun–Sat.

## Muhurta formulas (Panchang.tsx)
- Day divided into 15 equal muhurtas: `muhurtaLen = (set - rise) / 15`
- Solar noon: `noon = (rise + set) / 2`
- **Brahma muhurta**: `rise - 1.6h` to `rise - 0.8h`
- **Amrit Kaal (रात्रि)**: Night Ratri Choghadiya Amrit — matches what Drik Panchang calls "Amrit Kaal". Formula: `start = set + nightAmritIdx[vara] * nightSlot; end = start + daySlot` (hybrid: start uses actual night slot, end uses daytime slot — verified against source data). Night amrit indices (Sun–Sat): `[6,1,2,3,4,6,0]`. Night slot = `(24-(set-rise))/8`.
- **अमृत चोघड़िया** (daytime): filter daytime Choghadiya for `name === "अमृत"` — this is the daytime slot, NOT the "Amrit Kaal". Label it "अमृत चोघड़िया" in UI. Do NOT call it "अमृत काल".
- **Abhijit muhurta**: `noon ± muhurtaLen/2`. **Excluded on Wednesday (vara === 3)**.
- **Vijay muhurta**: `set - 2×muhurtaLen` to `set - muhurtaLen` (14th of 15 day muhurtas — ~2 slots before sunset). **NOT** `noon + m to noon + 2m` (that was the old wrong formula placing it as the 9th muhurta).
- **Godhuli**: `set ± 0.4h` (±24 min). **NOT** ±0.3h/±18 min.

## Inauspicious yogas (Panchang.tsx only)

### Bhadra (Vishti Karana)
`isBhadra(elongation)`: k=0 or k>=57 → not Vishti. Otherwise Vishti when `(k-1) % 7 === 6`.

### Vishaghati
`VISHA_GHATI[27]` indexed by nakshatra 0=Ashwini. Ghati = floor((moonV % nkSize) / nkSize * 60) + 1.

### Dur Muhurta
Sun:[5], Mon:[7,8], Tue:[6,7], Wed:[3], Thu:[6], Fri:[10,11], Sat:[6] (1-indexed within 15 muhurtas).
