---
name: Panchang engine
description: Sunrise/sunset algorithm, muhurta calculations, and inauspicious yoga detection in Panchang.tsx
---

## Sunrise/Sunset — NOAA method (getSunriseSunset)
Old formula used simple declination only → ±15 min error (missed equation of time).
New formula: full NOAA algorithm with equation of time (EoT) + atmospheric refraction (zenith = 90.833°).
Accuracy: ±2 min for Indian latitudes.
IST solar noon = `12.0 + (82.5 - lon) / 15 - eotMin / 60` (82.5°E = IST standard meridian).

## Geolocation
Component uses `navigator.geolocation.getCurrentPosition` on mount; defaults to Delhi (28.6139°N, 77.209°E).
`loc` state passed to all `getSunriseSunset` calls including the 7-day weekly tab — Choghadiya auto-updates.

## Muhurta formulas
- Day is divided into 15 equal muhurtas: `muhurtaLen = (set - rise) / 15`
- Solar noon: `noon = (rise + set) / 2`
- **Brahma muhurta**: `rise - 1.6h` to `rise - 0.8h` (1h36m to 48m before sunrise)
- **Abhijit muhurta**: `noon - muhurtaLen/2` to `noon + muhurtaLen/2` (noon-centred). **Excluded on Wednesday (vara === 3)**.
- **Vijay muhurta**: `noon + muhurtaLen` to `noon + 2*muhurtaLen`
- **Godhuli**: `set ± 18 min`
- Rahukaal / Yamaghanta / Gulik still use the 8-slot system `(set-rise)/8` — correct per tradition.

## Inauspicious yogas added

### Bhadra (Vishti Karana)
`isBhadra(elongation)`: karana index `k = floor(elongation/6)`. k=0 or k>=57 → fixed karanas (not Vishti). Otherwise Vishti when `(k-1) % 7 === 6`.
End time: `bhadraEndsInHours = (nextBoundary - elongation) / 12.19 * 24` where elongation grows at ~12.19°/day.

### Vishaghati
Each nakshatra has a 24-min "poison ghati" at a fixed ghati position (1-60). Table: `VISHA_GHATI[27]` indexed by nakshatra 0=Ashwini.
Detection: `ghati = floor((moonV % nkSize) / nkSize * 60) + 1; isActive = ghati === VISHA_GHATI[nkIdx]`.

### Dur Muhurta
Weekday-specific inauspicious muhurta numbers (1-indexed within 15 day muhurtas):
Sun:[5], Mon:[7,8], Tue:[6,7], Wed:[3], Thu:[6], Fri:[10,11], Sat:[6].
Appended dynamically to the muhurtas array.

**Why:** Traditional Vedic panchang requires all five types of inauspicious time markers for completeness.
