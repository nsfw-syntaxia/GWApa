import { describe, expect, it } from "vitest";
import { countSolutions, fits, matchDeck, newSnake, step, sudoku, turn } from "../src/play/logic";

const seeded = (seed: number) => () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;

describe("sticker match", () => {
  it("deals every sticker twice", () => {
    expect(matchDeck(["a", "b"], seeded(3)).sort()).toEqual(["a", "a", "b", "b"]);
  });
});

describe("tea party sudoku", () => {
  it("makes a valid puzzle with one answer", () => {
    for (const seed of [1, 42, 999]) {
      const { puzzle, solution } = sudoku(seeded(seed));
      expect(solution.every((v, i) => fits(solution, i, v))).toBe(true);
      expect(puzzle.filter((v) => v === 0).length).toBeGreaterThanOrEqual(14);
      expect(puzzle.every((v, i) => v === 0 || v === solution[i])).toBe(true);
      expect(countSolutions([...puzzle])).toBe(1);
    }
  });
});

describe("ribbon trail", () => {
  it("moves, grows on a pearl, and cannot reverse", () => {
    let s = { ...newSnake(13, seeded(1)), pearl: [4, 6] as const };
    expect(turn(s, "left").dir).toBe("right");
    s = step(s, seeded(2)) as typeof s;
    expect([s.score, s.body.length, s.body[0]]).toEqual([1, 4, [4, 6]]);
  });

  it("ends at the wall", () => {
    let s = newSnake(5, () => 0);
    for (let i = 0; i < 5; i++) s = step(s, () => 0);
    expect(s.over).toBe(true);
  });
});
