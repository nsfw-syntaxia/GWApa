import { describe, expect, it } from "vitest";
import { daysUntil, dueLabel, emptyExtras, finishIfDue, hasExtras, parseExtras, remaining, upcomingExams } from "../src/study/model";

/* All values here are made up. */
describe("exam countdown", () => {
  const today = new Date(2026, 11, 24);
  const todo = (due: string, extra: object = {}) => ({ text: due, due, done: false, exam: true, ...extra });

  it("picks the nearest exam that is still ahead", () => {
    const list = [todo("2026-12-30"), todo("2026-12-23"), todo("2026-12-25", { exam: false }), todo("2026-12-26", { done: true }), todo("2026-12-28")];
    expect(upcomingExams(list, today)[0]?.due).toBe("2026-12-28");
    expect(upcomingExams([todo("2026-12-24")], today)[0]?.due).toBe("2026-12-24");
    expect(upcomingExams([todo(""), todo("2026-12-01")], today)).toEqual([]);
  });

  it("keeps the exam mark through a backup", () => {
    const [a, b] = parseExtras({ todos: [todo("2026-12-28"), todo("2026-12-28", { exam: "yes" })] }).todos;
    expect([a!.exam, b!.exam]).toEqual([true, undefined]);
  });
});

describe("extras from a backup", () => {
  it("round-trips and fills gaps safely", () => {
    const e = emptyExtras();
    e.todos.push({ text: "read", due: "2030-01-02", done: false });
    expect(parseExtras(JSON.parse(JSON.stringify(e)))).toEqual(e);
    expect(parseExtras(null)).toEqual(emptyExtras());
    expect(hasExtras(emptyExtras())).toBe(false);
    expect(hasExtras(e)).toBe(true);
  });

  it("drops things that do not belong", () => {
    const e = parseExtras({ earned: ["bunny", "<img>"], page: [{ name: "x" }], timer: { focus: 9999 }, classes: [{ day: 40, start: "soon" }] });
    expect(e.earned).toEqual(["bunny"]);
    expect(e.page).toEqual([]);
    expect(e.timer.focus).toBe(180);
    expect(e.classes[0]).toMatchObject({ day: 6, start: "08:00" });
  });
});

describe("timer", () => {
  it("counts down, then earns a sticker once", () => {
    const e = emptyExtras();
    e.timer.endsAt = 1000;
    expect(remaining(e.timer, 400)).toBe(600);
    expect(finishIfDue(e, 999)).toBeNull();
    expect(finishIfDue(e, 1000, () => 0)).toBe("focus");
    expect([e.timer.phase, e.timer.done, e.earned]).toEqual(["break", 1, ["bunny"]]);
    expect(finishIfDue(e, 2000)).toBeNull();
    expect(remaining(e.timer, 2000)).toBe(5 * 60_000);
  });
});

describe("deadlines", () => {
  const today = new Date(2030, 0, 30, 23, 0);
  it("counts whole days across months", () => {
    expect(daysUntil("2030-02-02", today)).toBe(3);
    expect(dueLabel("2030-01-30", today)).toBe("due today");
    expect(dueLabel("2030-01-28", today)).toBe("2 days late");
    expect(dueLabel("", today)).toBe("no deadline");
  });
});

describe("flashcard misses", () => {
  it("keeps a miss count through a backup and drops junk", () => {
    const e = parseExtras({ decks: [{ name: "d", cards: [{ front: "a", back: "b", misses: 2 }, { front: "c", back: "d", misses: "lots" }] }] });
    expect(e.decks[0]!.cards[0]!.misses).toBe(2);
    expect(e.decks[0]!.cards[1]!.misses).toBeUndefined();
  });
});
