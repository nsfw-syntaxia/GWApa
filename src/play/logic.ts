/* Game rules, kept apart from the screen so they can be tested. */
export type Rng = () => number;

export function shuffle<T>(items: readonly T[], rng: Rng = Math.random): T[] {
  const a = [...items];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j]!, a[i]!];
  }
  return a;
}

export const matchDeck = <T>(names: readonly T[], rng: Rng = Math.random): T[] => shuffle([...names, ...names], rng);

/* ---------- 6 x 6 sudoku with 2 x 3 boxes; 0 is blank ---------- */
export function fits(grid: readonly number[], at: number, value: number): boolean {
  const r = Math.floor(at / 6);
  const c = at % 6;
  for (let i = 0; i < 36; i++) {
    if (i === at || grid[i] !== value) continue;
    const r2 = Math.floor(i / 6);
    const c2 = i % 6;
    if (r2 === r || c2 === c || (Math.floor(r2 / 2) === Math.floor(r / 2) && Math.floor(c2 / 3) === Math.floor(c / 3))) return false;
  }
  return true;
}

export function countSolutions(grid: number[], limit = 2): number {
  const at = grid.indexOf(0);
  if (at < 0) return 1;
  let found = 0;
  for (let v = 1; v <= 6 && found < limit; v++) {
    if (!fits(grid, at, v)) continue;
    grid[at] = v;
    found += countSolutions(grid, limit - found);
    grid[at] = 0;
  }
  return found;
}

/** A puzzle with exactly one answer, plus that answer. */
export function sudoku(rng: Rng = Math.random, blanks = 18): { puzzle: number[]; solution: number[] } {
  const order = (groups: number, size: number) => shuffle([...Array(groups).keys()], rng).flatMap((g) => shuffle([...Array(size).keys()], rng).map((i) => g * size + i));
  const digits = shuffle([1, 2, 3, 4, 5, 6], rng);
  const rows = order(3, 2);
  const cols = order(2, 3);
  const solution = rows.flatMap((r) => cols.map((c) => digits[(3 * (r % 2) + Math.floor(r / 2) + c) % 6]!));
  const puzzle = [...solution];
  let removed = 0;
  for (const at of shuffle([...puzzle.keys()], rng)) {
    if (removed === blanks) break;
    const keep = puzzle[at]!;
    puzzle[at] = 0;
    if (countSolutions([...puzzle]) === 1) removed++;
    else puzzle[at] = keep;
  }
  return { puzzle, solution };
}

/* ---------- ribbon snake ---------- */
export type Cell = readonly [number, number];
export type Dir = "up" | "down" | "left" | "right";
const STEP: Record<Dir, Cell> = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };
const OPPOSITE: Record<Dir, Dir> = { up: "down", down: "up", left: "right", right: "left" };

export interface Snake { size: number; body: Cell[]; dir: Dir; moved: Dir; pearl: Cell; score: number; over: boolean }

const same = (a: Cell, b: Cell) => a[0] === b[0] && a[1] === b[1];

function freeCell(size: number, body: readonly Cell[], rng: Rng): Cell {
  const free: Cell[] = [];
  for (let x = 0; x < size; x++) for (let y = 0; y < size; y++) if (!body.some((b) => same(b, [x, y]))) free.push([x, y]);
  return free[Math.floor(rng() * free.length)] ?? [0, 0];
}

export function newSnake(size = 13, rng: Rng = Math.random): Snake {
  const mid = Math.floor(size / 2);
  const body: Cell[] = [[3, mid], [2, mid], [1, mid]];
  return { size, body, dir: "right", moved: "right", pearl: freeCell(size, body, rng), score: 0, over: false };
}

/** Turning straight back into yourself is ignored. */
export const turn = (s: Snake, dir: Dir): Snake => (dir === OPPOSITE[s.moved] ? s : { ...s, dir });

export function step(s: Snake, rng: Rng = Math.random): Snake {
  if (s.over) return s;
  const [dx, dy] = STEP[s.dir];
  const head: Cell = [s.body[0]![0] + dx, s.body[0]![1] + dy];
  const eats = same(head, s.pearl);
  const rest = eats ? s.body : s.body.slice(0, -1);
  if (head[0] < 0 || head[1] < 0 || head[0] >= s.size || head[1] >= s.size || rest.some((b) => same(b, head))) return { ...s, over: true };
  const body = [head, ...rest];
  return { ...s, body, moved: s.dir, pearl: eats ? freeCell(s.size, body, rng) : s.pearl, score: s.score + (eats ? 1 : 0) };
}
