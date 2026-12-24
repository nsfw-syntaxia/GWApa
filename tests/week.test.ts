import { describe, expect, it } from "vitest";
import { hourRange, layoutDay } from "../src/study/week";

const c = (start: string, end: string) => ({ start, end });

describe("week calendar", () => {
  it("puts overlapping classes side by side and leaves others full width", () => {
    const [a, b, d] = layoutDay([c("09:00", "10:30"), c("10:00", "11:00"), c("11:00", "12:00")]);
    expect([a!.lane, a!.lanes, b!.lane, b!.lanes]).toEqual([0, 2, 1, 2]);
    expect([d!.lane, d!.lanes]).toEqual([0, 1]);
  });

  it("reuses a free lane inside one busy stretch", () => {
    const slots = layoutDay([c("08:00", "12:00"), c("08:00", "09:00"), c("09:00", "10:00")]);
    expect(slots.map((s) => s.lane)).toEqual([0, 1, 0].map((_, i) => slots[i]!.lane));
    expect(Math.max(...slots.map((s) => s.lanes))).toBe(2);
  });

  it("covers office hours and stretches for early or late classes", () => {
    expect(hourRange([])).toEqual([8, 17]);
    expect(hourRange([c("07:30", "09:00"), c("18:00", "19:30")])).toEqual([7, 20]);
  });
});
