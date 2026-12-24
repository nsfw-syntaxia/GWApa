import { describe, expect, it } from "vitest";
import { isFailed, trend, whatIf } from "../src/calc";
import { parseData } from "../src/data";
import { markDirty, needsBackup, snooze } from "../src/reminder";
import type { Subject } from "../src/types";

/* All values here are made up. */
const s = (over: Partial<Subject>): Subject => ({ code: "X", desc: "", units: 3, mid: "", final: "", excl: false, goal: 4.5, ...over });

describe("failed or NC", () => {
  it("flags low grades and marks, even on excluded subjects", () => {
    expect(isFailed(s({ final: "2.9" }))).toBe(true);
    expect(isFailed(s({ final: "NC", excl: true }))).toBe(true);
    for (const final of ["3.0", "", "INC"]) expect(isFailed(s({ final }))).toBe(false);
  });
});

describe("what-if", () => {
  it("counts pretend grades for pending subjects only, without changing them", () => {
    const done = s({ final: "4.0" });
    const open = s({});
    const bad = s({});
    const result = whatIf([done, open, bad], new Map([[done, "1"], [open, "5"], [bad, "9"]]));
    expect(result).toEqual({ points: 27, units: 6, gwa: 4.5 });
    expect(open.final).toBe("");
  });
});

describe("trend", () => {
  it("lists graded terms in order with a running GWA", () => {
    const t = (name: string, final: string) => ({ name, subjects: [s({ final })] });
    expect(trend([t("AY 2031-2032 1st Semester", "5"), t("AY 2030-2031 1st Semester", "4"), t("AY 2032-2033 1st Semester", "")])).toEqual([
      { name: "AY 2030-2031 1st Semester", term: 4, cumulative: 4 },
      { name: "AY 2031-2032 1st Semester", term: 5, cumulative: 4.5 },
    ]);
  });
});

describe("notes", () => {
  it("keeps a note when there is one and omits it when empty", () => {
    const read = (note: unknown) => parseData({ terms: [{ name: "T", subjects: [{ note }] }] }).terms[0]!.subjects[0]!;
    expect(read("hello").note).toBe("hello");
    expect("note" in read("")).toBe(false);
  });
});

describe("backup reminder", () => {
  const day = 86_400_000;
  it("waits three days after a change and can be snoozed", () => {
    const state = markDirty({ dirtySince: null, snoozedUntil: 0 }, 0);
    expect(markDirty(state, 5).dirtySince).toBe(0);
    expect(needsBackup(state, 2 * day)).toBe(false);
    expect(needsBackup(state, 3 * day)).toBe(true);
    expect(needsBackup(snooze(state, 3 * day), 3.5 * day)).toBe(false);
  });
});
