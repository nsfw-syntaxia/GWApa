import { describe, expect, it } from "vitest";
import { PRESETS, chartColors } from "../src/theme";

describe("chart colours", () => {
  it("gives two different #rrggbb colours for every preset and for grey", () => {
    for (const color of [...PRESETS.map((p) => p.color), "#555555"]) {
      const [a, b] = chartColors(color);
      expect(a).toMatch(/^#[0-9a-f]{6}$/);
      expect(a).not.toBe(b);
    }
  });
});
