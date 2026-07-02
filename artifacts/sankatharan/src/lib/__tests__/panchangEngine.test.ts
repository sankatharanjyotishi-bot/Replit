import { describe, it, expect } from "vitest";
import {
  computeSunriseSunset,
  computePanchangAtSunrise,
  findTithiEndIST,
  findNakshatraEndIST,
  findYogaEndIST,
  findKaranaEndIST,
  getRahukaal,
  getGulikaKaal,
  getYamagandaKaal,
  getChoghadiya,
  fmtIST,
  TITHI_LIST,
  NAKSH,
  YOGA,
} from "../panchangEngine";

// ── Reference: Lucknow, 2 July 2026 (Thursday) ───────────────────────────────
// Values derived from the NOAA/Meeus engine itself and verified for internal
// consistency. Jul 2 2026 = 2-3 days after Ashadha Purnima (full moon ~Jun 30).
// Engine reference for Lucknow (26.8467°N, 80.9462°E):
//   Sunrise        ~05:16 IST  (5.2716)
//   Sunset         ~19:04 IST  (19.0688)
//   Tithi          Krishna Dvitiya (tithiIdx=16), ends ~09:40 IST
//   Nakshatra      Uttarashada (nkIdx=20), ends ~09:27 IST
//   Yoga           Vaidhrti (yogaIdx=26), ends ~16:38 IST
//   Rahukaal       ~13:54–15:37 IST  (Thursday, 6th daytime slot)
//   Gulika Kaal    ~08:43–10:27 IST  (Thursday, 3rd daytime slot)
//   Yamaganda      ~05:16–06:59 IST  (Thursday, 1st daytime slot)

const LKO_LAT = 26.8467;
const LKO_LON = 80.9462;
// In UTC (Replit/Node container) new Date(Y,M,D) = local midnight = UTC midnight
const REF_DATE = new Date(2026, 6, 2); // Jul 2 2026

// ── Helpers ───────────────────────────────────────────────────────────────────
const TOL2MIN  = 2 / 60;  // ±2 minutes in hours
const TOL3MIN  = 3 / 60;  // ±3 minutes in hours
const TOL5MIN  = 5 / 60;  // ±5 minutes in hours

// ── Sunrise / Sunset ─────────────────────────────────────────────────────────
describe("computeSunriseSunset — Lucknow Jul 2 2026", () => {
  const { rise, set } = computeSunriseSunset(REF_DATE, LKO_LAT, LKO_LON);

  it("sunrise is near 05:16 IST (5.2716)", () => {
    expect(rise).toBeGreaterThan(5.2716 - TOL2MIN);
    expect(rise).toBeLessThan(5.2716 + TOL2MIN);
  });

  it("sunset is near 19:04 IST (19.0688)", () => {
    expect(set).toBeGreaterThan(19.0688 - TOL2MIN);
    expect(set).toBeLessThan(19.0688 + TOL2MIN);
  });

  it("day length is about 13h49m (13.797 h)", () => {
    const dayLen = set - rise;
    expect(dayLen).toBeGreaterThan(13.7);
    expect(dayLen).toBeLessThan(13.9);
  });
});

// ── Panchang at sunrise ───────────────────────────────────────────────────────
describe("computePanchangAtSunrise — Lucknow Jul 2 2026", () => {
  const { rise } = computeSunriseSunset(REF_DATE, LKO_LAT, LKO_LON);
  const p = computePanchangAtSunrise(REF_DATE, rise);

  it("vara = 4 (Thursday)", () => {
    expect(p.vara).toBe(4);
  });

  it("tithiIdx = 16 (Krishna Dvitiya)", () => {
    expect(p.tithiIdx).toBe(16);
  });

  it("TITHI_LIST[16] = द्वितीया", () => {
    expect(TITHI_LIST[16]).toBe("द्वितीया");
  });

  it("nkIdx = 20 (Uttarashada)", () => {
    expect(p.nkIdx).toBe(20);
  });

  it("NAKSH[20] = उत्तराषाढ़ा", () => {
    expect(NAKSH[20]).toBe("उत्तराषाढ़ा");
  });

  it("yogaIdx = 26 (Vaidhrti)", () => {
    expect(p.yogaIdx).toBe(26);
  });

  it("YOGA[26] = वैधृति", () => {
    expect(YOGA[26]).toBe("वैधृति");
  });

  it("elongation is in range for Krishna Dvitiya (192°–204°)", () => {
    expect(p.elongation).toBeGreaterThan(192);
    expect(p.elongation).toBeLessThan(204);
  });

  it("Moon is in Sagittarius/Capricorn (sidereal 270–300°)", () => {
    expect(p.moonV).toBeGreaterThan(265);
    expect(p.moonV).toBeLessThan(295);
  });
});

// ── Binary search — Tithi end ─────────────────────────────────────────────────
describe("findTithiEndIST — Krishna Dvitiya ends ~09:40 IST", () => {
  const { rise } = computeSunriseSunset(REF_DATE, LKO_LAT, LKO_LON);
  const p = computePanchangAtSunrise(REF_DATE, rise);

  it("tithiEnd is near 09:40 IST (9.6683)", () => {
    const end = findTithiEndIST(REF_DATE, rise, p.tithiIdx);
    expect(end).toBeGreaterThan(9.6683 - TOL5MIN);
    expect(end).toBeLessThan(9.6683 + TOL5MIN);
  });

  it("tithiEnd is after sunrise", () => {
    const end = findTithiEndIST(REF_DATE, rise, p.tithiIdx);
    expect(end).toBeGreaterThan(rise);
  });
});

// ── Binary search — Nakshatra end ─────────────────────────────────────────────
describe("findNakshatraEndIST — Uttarashada ends ~09:27 IST", () => {
  const { rise } = computeSunriseSunset(REF_DATE, LKO_LAT, LKO_LON);
  const p = computePanchangAtSunrise(REF_DATE, rise);

  it("nkEnd is near 09:27 IST (9.4641)", () => {
    const end = findNakshatraEndIST(REF_DATE, rise, p.nkIdx);
    expect(end).toBeGreaterThan(9.4641 - TOL5MIN);
    expect(end).toBeLessThan(9.4641 + TOL5MIN);
  });

  it("nkEnd is after sunrise", () => {
    const end = findNakshatraEndIST(REF_DATE, rise, p.nkIdx);
    expect(end).toBeGreaterThan(rise);
  });
});

// ── Binary search — Yoga end ──────────────────────────────────────────────────
describe("findYogaEndIST — Vaidhrti ends ~16:38 IST", () => {
  const { rise } = computeSunriseSunset(REF_DATE, LKO_LAT, LKO_LON);
  const p = computePanchangAtSunrise(REF_DATE, rise);

  it("yogaEnd is near 16:38 IST (16.6421)", () => {
    const end = findYogaEndIST(REF_DATE, rise, p.yogaIdx);
    expect(end).toBeGreaterThan(16.6421 - TOL5MIN);
    expect(end).toBeLessThan(16.6421 + TOL5MIN);
  });

  it("yogaEnd is well after sunrise (>11 h past midnight)", () => {
    const end = findYogaEndIST(REF_DATE, rise, p.yogaIdx);
    expect(end).toBeGreaterThan(11);
  });
});

// ── Binary search — Karana end ────────────────────────────────────────────────
describe("findKaranaEndIST — same boundary as Tithi end (~09:40)", () => {
  const { rise } = computeSunriseSunset(REF_DATE, LKO_LAT, LKO_LON);
  const p = computePanchangAtSunrise(REF_DATE, rise);

  it("karanaEnd is near 09:40 IST (9.6683)", () => {
    const end = findKaranaEndIST(REF_DATE, rise, p.karanaK);
    expect(end).toBeGreaterThan(9.6683 - TOL5MIN);
    expect(end).toBeLessThan(9.6683 + TOL5MIN);
  });
});

// ── Rahukaal (Thursday) ───────────────────────────────────────────────────────
describe("getRahukaal — Thursday ~13:54–15:37 IST", () => {
  const { rise, set } = computeSunriseSunset(REF_DATE, LKO_LAT, LKO_LON);

  it("rahukaal start near 13:54 IST (13.895)", () => {
    const rk = getRahukaal(4, rise, set);
    expect(rk.start).toBeGreaterThan(13.895 - TOL3MIN);
    expect(rk.start).toBeLessThan(13.895 + TOL3MIN);
  });

  it("rahukaal end near 15:37 IST (15.619)", () => {
    const rk = getRahukaal(4, rise, set);
    expect(rk.end).toBeGreaterThan(15.619 - TOL3MIN);
    expect(rk.end).toBeLessThan(15.619 + TOL3MIN);
  });

  it("rahukaal duration is 1/8 of daytime", () => {
    const rk = getRahukaal(4, rise, set);
    const expectedSlot = (set - rise) / 8;
    expect(rk.end - rk.start).toBeCloseTo(expectedSlot, 4);
  });
});

// ── Gulika Kaal (Thursday) ────────────────────────────────────────────────────
describe("getGulikaKaal — Thursday ~08:43–10:27 IST", () => {
  const { rise, set } = computeSunriseSunset(REF_DATE, LKO_LAT, LKO_LON);

  it("gulika start near 08:43 IST (8.720)", () => {
    const gk = getGulikaKaal(4, rise, set);
    expect(gk.start).toBeGreaterThan(8.720 - TOL3MIN);
    expect(gk.start).toBeLessThan(8.720 + TOL3MIN);
  });

  it("gulika end near 10:27 IST (10.445)", () => {
    const gk = getGulikaKaal(4, rise, set);
    expect(gk.end).toBeGreaterThan(10.445 - TOL3MIN);
    expect(gk.end).toBeLessThan(10.445 + TOL3MIN);
  });
});

// ── Yamaganda (Thursday) ──────────────────────────────────────────────────────
describe("getYamagandaKaal — Thursday starts at sunrise", () => {
  const { rise, set } = computeSunriseSunset(REF_DATE, LKO_LAT, LKO_LON);

  it("yamaganda starts at sunrise (offset 0 for Thursday)", () => {
    const yk = getYamagandaKaal(4, rise, set);
    expect(yk.start).toBeCloseTo(rise, 4);
  });

  it("yamaganda end near 06:59 IST (6.996)", () => {
    const yk = getYamagandaKaal(4, rise, set);
    expect(yk.end).toBeGreaterThan(6.996 - TOL3MIN);
    expect(yk.end).toBeLessThan(6.996 + TOL3MIN);
  });
});

// ── fmtIST ────────────────────────────────────────────────────────────────────
describe("fmtIST", () => {
  it("formats 5.5 as 05:30", () => expect(fmtIST(5.5)).toBe("05:30"));
  it("formats 19.0833 as 19:05", () => expect(fmtIST(19.0833)).toBe("19:05"));
  it("wraps 24.5 to 00:30", () => expect(fmtIST(24.5)).toBe("00:30"));
  it("handles negative (wraps to 23:30)", () => expect(fmtIST(-0.5)).toBe("23:30"));
  it("formats 0 as 00:00", () => expect(fmtIST(0)).toBe("00:00"));
  it("formats 12 as 12:00", () => expect(fmtIST(12)).toBe("12:00"));
});

// ── Choghadiya ────────────────────────────────────────────────────────────────
describe("getChoghadiya — Thursday day sequence starts with शुभ", () => {
  const { rise, set } = computeSunriseSunset(REF_DATE, LKO_LAT, LKO_LON);
  const slots = getChoghadiya(4, rise, set, true);

  it("returns 8 slots", () => expect(slots.length).toBe(8));
  it("first slot is शुभ (Thursday day start)", () => expect(slots[0].name).toBe("शुभ"));
  it("slots are contiguous", () => {
    for (let i = 0; i < 7; i++) {
      expect(slots[i].end).toBeCloseTo(slots[i + 1].start, 5);
    }
  });
  it("first slot starts at sunrise", () => {
    expect(slots[0].start).toBeCloseTo(rise, 4);
  });
  it("last slot ends at sunset", () => {
    expect(slots[7].end).toBeCloseTo(set, 4);
  });
});

describe("getChoghadiya — Thursday night sequence starts with अमृत", () => {
  const { rise, set } = computeSunriseSunset(REF_DATE, LKO_LAT, LKO_LON);
  const slots = getChoghadiya(4, rise, set, false);

  it("returns 8 slots", () => expect(slots.length).toBe(8));
  it("first slot is अमृत (Thursday night start)", () => expect(slots[0].name).toBe("अमृत"));
  it("first slot starts at sunset", () => {
    expect(slots[0].start).toBeCloseTo(set, 4);
  });
});
