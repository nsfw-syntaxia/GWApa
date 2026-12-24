/* Everything for the study space and games that gets saved. Pure: no DOM, no storage. */
export const STICKER_NAMES = ["bunny", "cherries", "strawberry", "letter", "teacup", "rose", "swan", "bear", "kitten", "perfume", "cupcake", "book", "daisy", "locket"] as const;
export type Sticker = (typeof STICKER_NAMES)[number];

export const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"] as const;

export interface Todo { text: string; due: string; done: boolean; exam?: boolean }
export interface ClassTime { code: string; room: string; day: number; start: string; end: string }
export interface Flashcard {
  front: string;
  back: string;
  known: boolean;
  /** how many times it has been marked wrong */
  misses?: number;
}
export interface Deck { name: string; cards: Flashcard[] }
export interface Placed { name: Sticker; x: number; y: number }
export interface Timer {
  focus: number;
  rest: number;
  phase: "focus" | "break";
  /** set while running */
  endsAt: number | null;
  /** milliseconds left while paused */
  left: number | null;
  done: number;
}
export interface Extras {
  todos: Todo[];
  classes: ClassTime[];
  decks: Deck[];
  earned: Sticker[];
  page: Placed[];
  timer: Timer;
  best: { match: number; picnic: number; ribbon: number; sudoku: number };
}

export const emptyExtras = (): Extras => ({
  todos: [],
  classes: [],
  decks: [],
  earned: [],
  page: [],
  timer: { focus: 25, rest: 5, phase: "focus", endsAt: null, left: null, done: 0 },
  best: { match: 0, picnic: 0, ribbon: 0, sudoku: 0 },
});

type Obj = Record<string, unknown>;
const obj = (v: unknown): Obj => (typeof v === "object" && v !== null && !Array.isArray(v) ? (v as Obj) : {});
const list = (v: unknown): Obj[] => (Array.isArray(v) ? v.slice(0, 2000).map(obj) : []);
const text = (v: unknown, max = 500): string => (typeof v === "string" ? v.slice(0, max) : "");
const num = (v: unknown, fallback: number, min: number, max: number): number =>
  typeof v === "number" && Number.isFinite(v) ? Math.min(max, Math.max(min, v)) : fallback;
const isSticker = (v: unknown): v is Sticker => (STICKER_NAMES as readonly unknown[]).includes(v);

/** Reads untrusted extras. Anything odd is dropped or replaced with a safe default. */
export function parseExtras(value: unknown): Extras {
  const o = obj(value);
  const t = obj(o.timer);
  const best = obj(o.best);
  const count = (v: unknown) => num(v, 0, 0, 1e9);
  const time = (v: unknown) => (/^\d{2}:\d{2}$/.test(text(v)) ? text(v) : "08:00");
  return {
    todos: list(o.todos).map((x) => ({ text: text(x.text), due: /^\d{4}-\d{2}-\d{2}$/.test(text(x.due)) ? text(x.due) : "", done: x.done === true, ...(x.exam === true && { exam: true }) })),
    classes: list(o.classes).map((x) => ({ code: text(x.code, 40), room: text(x.room, 40), day: Math.floor(num(x.day, 0, 0, 6)), start: time(x.start), end: time(x.end) })),
    decks: list(o.decks).map((x) => ({ name: text(x.name, 80), cards: list(x.cards).map((c) => ({ front: text(c.front), back: text(c.back), known: c.known === true, ...(num(c.misses, 0, 0, 1e6) > 0 && { misses: num(c.misses, 0, 0, 1e6) }) })) })),
    earned: (Array.isArray(o.earned) ? o.earned : []).filter(isSticker).slice(0, 2000),
    page: list(o.page).flatMap((p) => (isSticker(p.name) ? [{ name: p.name, x: num(p.x, 50, 0, 100), y: num(p.y, 50, 0, 100) }] : [])),
    timer: {
      focus: num(t.focus, 25, 1, 180),
      rest: num(t.rest, 5, 1, 60),
      phase: t.phase === "break" ? "break" : "focus",
      endsAt: typeof t.endsAt === "number" ? t.endsAt : null,
      left: typeof t.left === "number" ? t.left : null,
      done: count(t.done),
    },
    best: { match: count(best.match), picnic: count(best.picnic), ribbon: count(best.ribbon), sudoku: count(best.sudoku) },
  };
}

export const hasExtras = (e: Extras): boolean => JSON.stringify(e) !== JSON.stringify(emptyExtras());

/* ---------- timer ---------- */
export const duration = (t: Timer): number => (t.phase === "focus" ? t.focus : t.rest) * 60_000;
export const remaining = (t: Timer, now: number): number => (t.endsAt !== null ? Math.max(0, t.endsAt - now) : (t.left ?? duration(t)));

/** Moves on to the next phase once a running timer has run out. Returns the phase that ended. */
export function finishIfDue(e: Extras, now: number, pick = Math.random): "focus" | "break" | null {
  const t = e.timer;
  if (t.endsAt === null || now < t.endsAt) return null;
  const ended = t.phase;
  if (ended === "focus") {
    t.done++;
    e.earned.push(STICKER_NAMES[Math.floor(pick() * STICKER_NAMES.length)]!);
  }
  Object.assign(t, { phase: ended === "focus" ? "break" : "focus", endsAt: null, left: null });
  return ended;
}

/* ---------- deadlines ---------- */
/** Whole calendar days from today to a YYYY-MM-DD date. */
export function daysUntil(due: string, today: Date): number {
  const [y, m, d] = due.split("-").map(Number);
  return Math.round((Date.UTC(y!, m! - 1, d!) - Date.UTC(today.getFullYear(), today.getMonth(), today.getDate())) / 86_400_000);
}

export function dueLabel(due: string, today: Date): string {
  if (!due) return "no deadline";
  const n = daysUntil(due, today);
  if (n === 0) return "due today";
  if (n === 1) return "due tomorrow";
  if (n > 1) return `in ${n} days`;
  return n === -1 ? "1 day late" : `${-n} days late`;
}

/** Every exam still ahead (today counts), soonest first. */
export function upcomingExams(todos: readonly Todo[], today: Date): Todo[] {
  return todos.filter((t) => t.exam && !t.done && t.due && daysUntil(t.due, today) >= 0).sort((a, b) => a.due.localeCompare(b.due));
}
