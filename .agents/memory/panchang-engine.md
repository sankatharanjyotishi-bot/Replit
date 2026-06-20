---
name: Panchang engine
description: Astronomy core, muhurta calculations, inauspicious yoga detection, and Indian National Panchang methodology in Panchang.tsx
---

## Astronomy Core (Rashtriya Panchang / Drik Siddhanta)

Implemented in `artifacts/sankatharan/src/pages/Panchang.tsx`.

### Lahiri Ayanamsa
`_ayanamsa(T) = 23.8531 + T * 1.39552` where T = Julian centuries from J2000.
- J2000 epoch: 23°51'11" = 23.8531°
- Rate: 50.2388"/yr = 1.39552°/century
- Official for Rashtriya Panchang (India Meteorological Department)

### Sun Longitude (±0.01°)
`_sunTropical(T)` — Meeus Astronomical Algorithms Ch 25, full apparent longitude formula with L0, M, equation of center C (3 terms), nutation omega correction.

### Moon Longitude (±0.1°)
`_moonTropical(T)` — Meeus Ch 22, 27-term series using Lm, Dm (mean elongation), Ms (sun anomaly), Mm (moon anomaly), F (arg of latitude).

### Sidereal Conversion
Both Sun and Moon: `sidereal = _norm(tropical - _ayanamsa(T))`

### End Times
- Tithi end: `_hoursToNext(elongation, 12, 12.19)` — elongation rate ~12.19°/day
- Nakshatra end: `_hoursToNext(moonV, 360/27, 13.18)` — moon rate ~13.18°/day
- Yoga end: `_hoursToNext(yogaAngle, 360/27, 14.17)` — sun+moon rate ~14.17°/day

### Karana (corrected sequence)
`_karanaName(elong)` — proper 60-karana Vedic sequence:
- k=0: Kimstughna (fixed, Shukla Pratipada 1st half)
- k=1..56: 7 movable repeating 8 times: `_KARAN_MOV[(k-1)%7]` = [Bav, Balav, Kaulav, Taitil, Gar, Vanij, Vishti]
- k=57: Shakuni, k=58: Chatushpad, k=59: Naga (fixed)

### Tithi Names (30-entry array)
`_TITHI30[0..29]` — index 14 = Purnima, index 29 = Amavasya (avoids wrong "Purnima" display when tithiIdx=29, which old `TITHI[idx%15]` gave).

### Vikram Samvat
`_vikramSamvat(date) = year + (before Mar 20 ? 56 : 57)`
**Why:** The +57 is only valid after Chaitra Shukla Pratipada (~Mar 20). Jan-Mar gives +56.

### Shaka Samvat
`_shakaSamvat(date) = year - (before Mar 22 ? 79 : 78)`

## Sunrise/Sunset — NOAA method (getSunriseSunset)
Full NOAA algorithm with equation of time (EoT) + atmospheric refraction (zenith = 90.8333°).
Accuracy: ±1 min for Indian latitudes.
IST solar noon = `12.0 + (82.5 - lon) / 15 - eotH` (82.5°E = IST standard meridian).
Two-pass iteration (refine sunrise and sunset separately using their actual solar declination).

## Geolocation
Component uses `navigator.geolocation.getCurrentPosition` on mount; defaults to Delhi (28.6139°N, 77.209°E).
`loc` state passed to all `getSunriseSunset` calls including the 7-day weekly tab.

## Muhurta formulas
- Day divided into 15 equal muhurtas: `muhurtaLen = (set - rise) / 15`
- Solar noon: `noon = (rise + set) / 2`
- **Brahma muhurta**: `rise - 1.6h` to `rise - 0.8h`
- **Abhijit muhurta**: `noon ± muhurtaLen/2`. **Excluded on Wednesday (vara === 3)**.
- **Vijay muhurta**: `noon + muhurtaLen` to `noon + 2*muhurtaLen`
- **Godhuli**: `set ± 18 min`
- Rahukaal / Yamaghanta / Gulik use 8-slot system `(set-rise)/8`.

## Inauspicious yogas

### Bhadra (Vishti Karana)
`isBhadra(elongation)`: karana index `k = floor(elongation/6)`. k=0 or k>=57 → fixed karanas (not Vishti). Otherwise Vishti when `(k-1) % 7 === 6`.
End time: `bhadraEndsInHours = (nextBoundary - elongation) / 12.19 * 24`.

### Vishaghati
Each nakshatra has a 24-min "poison ghati" at fixed ghati position. `VISHA_GHATI[27]` indexed by nakshatra 0=Ashwini.
Detection: `ghati = floor((moonV % nkSize) / nkSize * 60) + 1; isActive = ghati === VISHA_GHATI[nkIdx]`.

### Dur Muhurta
Weekday-specific inauspicious muhurta numbers (1-indexed within 15 day muhurtas):
Sun:[5], Mon:[7,8], Tue:[6,7], Wed:[3], Thu:[6], Fri:[10,11], Sat:[6].
