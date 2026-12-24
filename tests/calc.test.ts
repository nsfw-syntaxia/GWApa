import { describe, expect, it } from "vitest";
import {
  computeFinals,
  computeGwa,
  defaultScheme,
  estimateMidterm,
  gradeToPercent,
  groupByYear,
  honorsRange,
  isValidGrade,
  needStatus,
  neededOnRemaining,
  parseTermName,
  partPercent,
  percentToGrade,
  projectedGwa,
  remainingUnits,
  roundUp2,
} from "../src/calc";
import type { Part, Subject } from "../src/types";

/* All numbers here are made up. */
const subject = (over: Partial<Subject> = {}): Subject => ({
  code: "SUBJ1",
  desc: "Sample",
  units: 3,
  mid: "",
  final: "",
  excl: false,
  goal: 4.5,
  ...over,
});
const scored = (w: number, got: number, of: number, complete = true): Part => ({
  name: "p",
  w,
  scores: [{ name: "s", got, of }],
  ...(complete ? { complete } : {}),
});

describe("GWA", () => {
  const list = [
    subject({ units: 3, final: "4.0" }),
    subject({ units: 1, final: "5.0" }),
    subject({ units: 3, final: "5.0", excl: true }),
    subject({ units: 2, final: "" }),
    subject({ units: 2, final: "INC" }),
    subject({ units: 2, final: "NC" }),
  ];

  it("weights by units and skips excluded and ungraded subjects", () => {
    expect(computeGwa(list)).toEqual({ points: 17, units: 4, gwa: 4.25 });
    expect(computeGwa([]).gwa).toBeNull();
  });

  it("counts blank and INC finals as remaining", () => {
    expect(remainingUnits(list)).toBe(4);
  });

  it("finds the average needed and projects the final GWA", () => {
    const current = computeGwa(list);
    expect(neededOnRemaining(4.6, current, 4)).toBeCloseTo(4.95);
    expect(neededOnRemaining(4.6, current, 0)).toBeNull();
    expect(projectedGwa(current, 4, 4.95)).toBeCloseTo(4.6);
  });

  it("names honors ranges at the boundaries", () => {
    expect(honorsRange(null)).toBe("No grades yet");
    expect(honorsRange(4.399)).toBe("Below honors");
    expect(honorsRange(4.4)).toBe("Cum Laude range");
    expect(honorsRange(4.6)).toBe("Magna Cum Laude range");
    expect(honorsRange(4.8)).toBe("Summa Cum Laude range");
  });
});

describe("rounding and thresholds", () => {
  it("rounds up to 2 decimals without float noise", () => {
    expect(roundUp2(4.001)).toBe("4.01");
    expect(roundUp2(4.1)).toBe("4.10");
    expect(roundUp2(1.1 + 2.2)).toBe("3.30");
  });

  it("classifies a needed grade", () => {
    expect(needStatus(5.001)).toBe("unreachable");
    expect(needStatus(5)).toBe("possible");
    expect(needStatus(1.001)).toBe("possible");
    expect(needStatus(1)).toBe("secured");
    expect(needStatus(-2)).toBe("secured");
  });
});

describe("grade entry", () => {
  it("takes blank, 1.0 to 5.0, or a short mark", () => {
    for (const ok of ["", "1", "4.75", "5.0", "INC", "NC"]) expect(isValidGrade(ok)).toBe(true);
    for (const bad of ["0.5", "5.1", "9", "abcde", "4a"]) expect(isValidGrade(bad)).toBe(false);
  });
});

describe("percent conversion", () => {
  it("is linear through 0% = 1, pass = 3, 100% = 5", () => {
    expect(percentToGrade(0)).toBe(1);
    expect(percentToGrade(30)).toBe(2);
    expect(percentToGrade(60)).toBe(3);
    expect(percentToGrade(80)).toBe(4);
    expect(percentToGrade(100)).toBe(5);
    expect(percentToGrade(120)).toBe(5);
    expect(percentToGrade(75, 75)).toBe(3);
  });

  it("inverts", () => {
    for (const p of [0, 35, 60, 83, 100]) expect(gradeToPercent(percentToGrade(p, 70), 70)).toBeCloseTo(p);
  });

  it("combines scores and ignores unfinished ones", () => {
    const part: Part = {
      name: "p",
      w: 10,
      scores: [
        { name: "a", got: "8", of: "10" },
        { name: "b", got: 20, of: 30 },
        { name: "c", got: "", of: 50 },
        { name: "d", got: 5, of: 0 },
      ],
    };
    expect(partPercent(part)).toBeCloseTo(70);
    expect(partPercent({ name: "p", w: 1, scores: [] })).toBeNull();
  });
});

describe("finals calculator", () => {
  it("uses the default scheme totals", () => {
    const r = computeFinals(subject(), defaultScheme());
    expect([r.midtermTotal, r.finalTotal, r.midtermWeightsOk, r.finalWeightsOk]).toEqual([100, 100, true, true]);
    expect(r.midterm).toBeNull();
    expect(r.need).toBeNull();
  });

  it("solves for the unfinished finals parts", () => {
    // (4.5*100 - 4.0*50) / 50 = 5
    expect(computeFinals(subject({ mid: "4.0" }), defaultScheme()).need).toBeCloseTo(5);
  });

  it("uses complete parts only", () => {
    const scheme = defaultScheme();
    scheme.fin = [scored(15, 100, 100), scored(15, 100, 100, false), { name: "f", w: 20, scores: [] }];
    // (450 - 200 - 5*15) / 35
    expect(computeFinals(subject({ mid: "4.0" }), scheme).need).toBeCloseTo(5);
  });

  it("projects the final grade once every part is complete", () => {
    const scheme = defaultScheme();
    scheme.fin = [scored(15, 80, 100), scored(15, 80, 100), scored(20, 80, 100)];
    const r = computeFinals(subject({ mid: "4.0" }), scheme);
    expect(r.need).toBeNull();
    expect(r.projected).toBeCloseTo(4);
  });

  it("lets an official midterm override the estimate", () => {
    const scheme = defaultScheme();
    scheme.mid = [scored(100, 60, 100)];
    expect(computeFinals(subject({ mid: "4.5" }), scheme).midterm).toEqual({ grade: 4.5, source: "official" });
    expect(computeFinals(subject({ mid: "INC" }), scheme).midterm).toEqual({ grade: 3, source: "estimate", allComplete: true });
  });

  it("estimates the midterm from the parts that have scores", () => {
    expect(estimateMidterm([scored(40, 80, 100, false), scored(60, 0, 0)])).toEqual({ grade: 4, allComplete: false });
    expect(estimateMidterm([])).toBeNull();
  });

  it("flags bad weights", () => {
    const scheme = defaultScheme();
    scheme.mw = 40;
    scheme.mid[0]!.w = 50;
    const r = computeFinals(subject({ mid: "4.0" }), scheme);
    expect([r.midtermWeightsOk, r.finalWeightsOk, r.need]).toEqual([false, false, null]);
  });
});

describe("terms", () => {
  it("reads year and semester from a name", () => {
    expect(parseTermName("AY 2030-2031 · 2nd Semester")).toEqual({ year: "2030-2031", sem: "2nd Semester", order: 1 });
    expect(parseTermName("First Semester SY 2030-31")).toEqual({ year: "2030-2031", sem: "1st Semester", order: 0 });
    expect(parseTermName("Bridging")).toEqual({ year: null, sem: null, order: 3 });
  });

  it("groups by year in order, unknown names last", () => {
    const names = ["Bridging", "AY 2031-2032 1st Semester", "AY 2030-2031 Summer", "AY 2030-2031 1st Semester"];
    const groups = groupByYear(names.map((name) => ({ name, subjects: [] })));
    expect(groups.map((g) => [g.year, g.terms.map((t) => t.name)])).toEqual([
      ["2030-2031", ["AY 2030-2031 1st Semester", "AY 2030-2031 Summer"]],
      ["2031-2032", ["AY 2031-2032 1st Semester"]],
      [null, ["Bridging"]],
    ]);
  });
});
