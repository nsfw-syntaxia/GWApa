import { describe, expect, it } from "vitest";
import { parseBackup, parseData } from "../src/data";

/* All values here are made up. */
const full = {
  target: 4.6,
  pass: 60,
  terms: [
    {
      name: "AY 2030-2031 · 1st Semester",
      subjects: [
        {
          code: "SUBJ1",
          desc: "Sample",
          units: 3,
          mid: "INC",
          final: "",
          excl: false,
          goal: 4.5,
          scheme: {
            mw: 50,
            mid: [{ name: "Quizzes", w: 100, scores: [{ name: "Q1", got: "8", of: 10 }] }],
            fin: [{ name: "Exam", w: 50, scores: [], complete: true }],
          },
        },
        { code: "SUBJ2", desc: "", units: 1, mid: "", final: "4.2", excl: true, goal: 4.5 },
      ],
    },
  ],
};

describe("backup import", () => {
  it("keeps the documented shape exactly", () => {
    expect(parseBackup(JSON.stringify(full))).toEqual(full);
    expect(parseBackup("\uFEFF" + JSON.stringify(full))).toEqual(full);
  });

  it("accepts older backups with ids, a null scheme and no goal", () => {
    const data = parseData({ terms: [{ name: "T", subjects: [{ id: "x", code: "A", units: "3", final: 4, scheme: null }] }] });
    expect(data.terms[0]!.subjects[0]).toEqual({ code: "A", desc: "", units: 3, mid: "", final: "4", excl: false, goal: 4.5 });
    expect([data.target, data.pass]).toEqual([4.6, 60]);
  });

  it("rejects things that are not backups", () => {
    for (const bad of ["nope", "[]", "{}", '{"terms":1}', '{"terms":[{"name":"T"}]}']) {
      expect(() => parseBackup(bad)).toThrow();
    }
    expect(() => parseData({ terms: [{ name: "T", subjects: [{ units: -1 }] }] })).toThrow(/units/);
    expect(() => parseData({ terms: [{ name: { a: 1 }, subjects: [] }] })).toThrow(/name/);
  });
});
