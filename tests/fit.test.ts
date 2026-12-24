import { describe, expect, it } from "vitest";
import { twoLines } from "../src/study/fit";

describe("ticket titles", () => {
  it("keeps a short name on one line and wraps a longer one", () => {
    expect(twoLines("DEMO 101 midterm")).toEqual(["DEMO 101 midterm"]);
    expect(twoLines("Demo subject final practical exam")).toEqual(["Demo subject final", "practical exam"]);
  });

  it("cuts what will not fit, including one giant word", () => {
    expect(twoLines("x".repeat(70))).toEqual(["x".repeat(22), `${"x".repeat(21)}…`]);
    expect(twoLines("one two three four five six seven eight nine ten")[1]!.endsWith("…")).toBe(true);
  });
});
