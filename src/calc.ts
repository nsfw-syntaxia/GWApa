/* Pure grade math. No DOM, no storage. */
import type { Part, Scheme, Subject, Term } from "./types";

const EPS = 1e-9;

export const DEFAULT_GOAL = 4.5;
export const DEFAULT_PASS = 60;
export const DEFAULT_TARGET = 4.6;

export const HONORS = [
  { min: 4.4, name: "Cum Laude" },
  { min: 4.6, name: "Magna Cum Laude" },
  { min: 4.8, name: "Summa Cum Laude" },
] as const;

export const PLANNER_AVERAGES = [4.3, 4.4, 4.5, 4.6, 4.7, 4.8, 4.9, 5.0] as const;

const part = (name: string, w: number): Part => ({ name, w, scores: [] });

export const defaultScheme = (): Scheme => ({
  mw: 50,
  mid: [
    part("Formative (seatworks, assignments, quizzes)", 40),
    part("Prelim Exam", 25),
    part("Midterm Exam", 35),
  ],
  fin: [
    part("Formative (seatworks, assignments, quizzes)", 15),
    part("Prefinal Exam", 15),
    part("Final Exam", 20),
  ],
});

/** A number, or null for "", "INC" and other non-numeric text. */
export function toNumber(v: number | string | null | undefined): number | null {
  if (v == null || (typeof v === "string" && v.trim() === "")) return null;
  const n = Number(v);
  return Number.isFinite(n) ? n : null;
}

/** A grade box takes blank, a number from 1.0 to 5.0, or a short mark like INC. */
export function isValidGrade(value: string): boolean {
  const n = toNumber(value);
  return n !== null ? n >= 1 && n <= 5 : /^[A-Z]{0,4}$/.test(value);
}

/* ---------- GWA ---------- */

export interface Gwa {
  /** sum(final × units) */
  points: number;
  /** graded units that count */
  units: number;
  gwa: number | null;
}

export function computeGwa(subjects: readonly Subject[]): Gwa {
  let points = 0;
  let units = 0;
  for (const s of subjects) {
    const g = toNumber(s.final);
    if (s.excl || g === null) continue;
    points += g * s.units;
    units += s.units;
  }
  return { points, units, gwa: units > 0 ? points / units : null };
}

/** Units still waiting for a grade: final is blank or INC, and the subject counts. */
export function remainingUnits(subjects: readonly Subject[]): number {
  return subjects
    .filter((s) => !s.excl && ["", "INC"].includes(s.final.trim().toUpperCase()))
    .reduce((sum, s) => sum + s.units, 0);
}

/** Average needed on the remaining units to finish at `target`. */
export function neededOnRemaining(target: number, current: Gwa, remaining: number): number | null {
  if (remaining <= 0) return null;
  return (target * (current.units + remaining) - current.points) / remaining;
}

export function projectedGwa(current: Gwa, remaining: number, average: number): number | null {
  const units = current.units + remaining;
  return units > 0 ? (current.points + average * remaining) / units : null;
}

export function honorsRange(gwa: number | null): string {
  if (gwa === null) return "No grades yet";
  const hit = [...HONORS].reverse().find((h) => gwa >= h.min - EPS);
  return hit ? `${hit.name} range` : "Below honors";
}

export type Need = "secured" | "unreachable" | "possible";

export function needStatus(need: number): Need {
  if (need > 5 + EPS) return "unreachable";
  if (need <= 1 + EPS) return "secured";
  return "possible";
}

/** Round UP to 2 decimals, ignoring floating point noise. */
export function roundUp2(v: number): string {
  return (Math.ceil(v * 100 - 1e-7) / 100).toFixed(2);
}

/* ---------- percent <-> 5.0 scale (an assumption, not a school rule) ---------- */

export function percentToGrade(percent: number, pass = DEFAULT_PASS): number {
  const p = Math.max(0, Math.min(100, percent));
  return p >= pass ? 3 + (2 * (p - pass)) / (100 - pass) : 1 + (2 * p) / pass;
}

export function gradeToPercent(grade: number, pass = DEFAULT_PASS): number {
  const g = Math.max(1, Math.min(5, grade));
  return g >= 3 ? pass + ((g - 3) / 2) * (100 - pass) : ((g - 1) / 2) * pass;
}

/** Combined percent of a part's scores, or null when none are usable. */
export function partPercent(p: Part): number | null {
  let got = 0;
  let of = 0;
  for (const s of p.scores) {
    const g = toNumber(s.got);
    const o = toNumber(s.of);
    if (g !== null && o !== null && o > 0) {
      got += g;
      of += o;
    }
  }
  return of > 0 ? (got / of) * 100 : null;
}

/* ---------- finals calculator ---------- */

export interface MidtermEstimate {
  grade: number;
  /** false when some weighted midterm part has no scores or is not complete */
  allComplete: boolean;
}

/** Estimate from the scores entered so far, weighted over the parts that have any. */
export function estimateMidterm(parts: readonly Part[], pass = DEFAULT_PASS): MidtermEstimate | null {
  let sum = 0;
  let weight = 0;
  let allComplete = true;
  for (const p of parts) {
    const pct = partPercent(p);
    if (p.w > 0 && (pct === null || !p.complete)) allComplete = false;
    if (pct === null) continue;
    sum += percentToGrade(pct, pass) * p.w;
    weight += p.w;
  }
  return weight > 0 ? { grade: sum / weight, allComplete } : null;
}

const totalWeight = (parts: readonly Part[]) => parts.reduce((sum, p) => sum + p.w, 0);
const is100 = (v: number) => Math.abs(v - 100) < 1e-6;

export interface FinalsResult {
  midtermTotal: number;
  finalTotal: number;
  midtermWeightsOk: boolean;
  finalWeightsOk: boolean;
  midterm: { grade: number; source: "official" } | { grade: number; source: "estimate"; allComplete: boolean } | null;
  /** Needed average on the finals parts that are not complete. */
  need: number | null;
  /** Final grade when every weighted finals part is complete and scored. */
  projected: number | null;
}

export function computeFinals(
  subject: Pick<Subject, "mid" | "goal">,
  scheme: Scheme,
  pass = DEFAULT_PASS,
): FinalsResult {
  const midtermTotal = totalWeight(scheme.mid);
  const finalTotal = scheme.mw + totalWeight(scheme.fin);
  const official = toNumber(subject.mid);
  const estimate = official === null ? estimateMidterm(scheme.mid, pass) : null;
  const midterm: FinalsResult["midterm"] =
    official !== null
      ? { grade: official, source: "official" }
      : estimate
        ? { ...estimate, source: "estimate" }
        : null;

  const result: FinalsResult = {
    midtermTotal,
    finalTotal,
    midtermWeightsOk: is100(midtermTotal),
    finalWeightsOk: is100(finalTotal),
    midterm,
    need: null,
    projected: null,
  };
  if (!midterm || !result.finalWeightsOk) return result;

  let have = midterm.grade * scheme.mw;
  let unscored = 0;
  for (const p of scheme.fin) {
    const pct = p.complete ? partPercent(p) : null;
    if (pct === null) unscored += p.w;
    else have += percentToGrade(pct, pass) * p.w;
  }
  if (unscored > 0) result.need = (subject.goal * 100 - have) / unscored;
  else result.projected = have / 100;
  return result;
}

/* ---------- terms grouped by academic year ---------- */

export const SEMESTERS = ["1st Semester", "2nd Semester", "Summer"] as const;

export function parseTermName(name: string): { year: string | null; sem: string | null; order: number } {
  const y = /\b(20\d{2})\s*[-–—/]\s*(20\d{2}|\d{2})\b/.exec(name);
  const year = y ? `${y[1]}-${y[2]!.length === 2 ? "20" + y[2] : y[2]}` : null;
  const order: number = /\b(1st|first)\b/i.test(name)
    ? 0
    : /\b(2nd|second)\b/i.test(name)
      ? 1
      : /\b(summer|mid-?year)\b/i.test(name)
        ? 2
        : 3;
  return { year, sem: SEMESTERS[order] ?? null, order };
}

export interface YearGroup {
  year: string | null;
  terms: Term[];
}

/** Years ascending, semesters in order. Terms without a readable year go last. */
export function groupByYear(terms: readonly Term[]): YearGroup[] {
  const map = new Map<string | null, Term[]>();
  for (const t of terms) {
    const { year } = parseTermName(t.name);
    const list = map.get(year);
    if (list) list.push(t);
    else map.set(year, [t]);
  }
  return [...map]
    .sort(([a], [b]) => (a === null ? 1 : b === null ? -1 : a.localeCompare(b)))
    .map(([year, list]) => ({
      year,
      terms: year === null ? list : list.sort((a, b) => parseTermName(a.name).order - parseTermName(b.name).order),
    }));
}

/* ---------- warnings, what-if, trend ---------- */

/** A grade below 3.0, or an NC / F mark. Includes PE and NSTP. */
export function isFailed(s: Subject): boolean {
  const g = toNumber(s.final);
  return g !== null ? g < 3 - EPS : ["NC", "F"].includes(s.final.trim().toUpperCase());
}

export const isPending = (s: Subject) => !s.excl && ["", "INC"].includes(s.final.trim().toUpperCase());

/** GWA if the pending subjects got these pretend grades. Invalid entries are ignored. */
export function whatIf(subjects: readonly Subject[], pretend: ReadonlyMap<Subject, string>): Gwa {
  return computeGwa(
    subjects.map((s) => {
      const value = pretend.get(s) ?? "";
      const g = toNumber(value);
      return isPending(s) && g !== null && g >= 1 && g <= 5 ? { ...s, final: value } : s;
    }),
  );
}

export interface TrendPoint {
  name: string;
  term: number;
  cumulative: number;
}

/** Term and running GWA, in school order, for terms that have grades. */
export function trend(terms: readonly Term[]): TrendPoint[] {
  const seen: Subject[] = [];
  return groupByYear(terms)
    .flatMap((g) => g.terms)
    .flatMap((t) => {
      const own = computeGwa(t.subjects).gwa;
      if (own === null) return [];
      seen.push(...t.subjects);
      return [{ name: t.name, term: own, cumulative: computeGwa(seen).gwa! }];
    });
}
