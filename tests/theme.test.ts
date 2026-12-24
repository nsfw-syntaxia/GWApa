import { describe, expect, it } from "vitest";
import { DEFAULT_ACCENT, PRESETS, contrastWithWhite, readableAccent } from "../src/theme";

describe("colour themes", () => {
  it("keeps every preset as picked", () => {
    for (const p of PRESETS) expect(readableAccent(p.color)).toBe(p.color);
  });

  it("deepens pale colours until readable", () => {
    for (const pale of ["#ffffff", "#ffd1dc", "#ffff00"]) {
      expect(contrastWithWhite(readableAccent(pale))).toBeGreaterThanOrEqual(5.5);
    }
  });

  it("ignores anything that is not a colour", () => {
    expect(readableAccent("red; } body {")).toBe(DEFAULT_ACCENT);
  });
});
