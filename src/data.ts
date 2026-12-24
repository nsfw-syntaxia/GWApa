/* Validates untrusted backup/localStorage content into the Data shape. Pure. */
import { DEFAULT_GOAL, DEFAULT_PASS, DEFAULT_TARGET } from "./calc";
import type { Data, Part, Scheme, Score, Subject, Term } from "./types";

export const emptyData = (): Data => ({ target: DEFAULT_TARGET, pass: DEFAULT_PASS, terms: [] });

export const clampPass = (v: number) => Math.min(99, Math.max(1, v));

type Obj = Record<string, unknown>;

function fail(where: string, expected: string): never {
  throw new Error(`${where} should be ${expected}.`);
}

function obj(v: unknown, where: string): Obj {
  if (typeof v !== "object" || v === null || Array.isArray(v)) fail(where, "an object");
  return v as Obj;
}

function list(v: unknown, where: string): unknown[] {
  if (!Array.isArray(v)) fail(where, "a list");
  return v;
}

/** Missing values become the fallback; wrong types are rejected. */
function text(v: unknown, where: string): string {
  if (v === undefined || v === null) return "";
  if (typeof v === "string") return v;
  if (typeof v === "number" && Number.isFinite(v)) return String(v);
  return fail(where, "text");
}

function number(v: unknown, fallback: number, where: string): number {
  if (v === undefined || v === null || v === "") return fallback;
  const n = typeof v === "number" || typeof v === "string" ? Number(v) : NaN;
  if (!Number.isFinite(n) || n < 0) fail(where, "a number, zero or higher");
  return n;
}

function score(v: unknown, where: string): Score {
  const o = obj(v, where);
  const value = (x: unknown, key: string): number | string =>
    typeof x === "number" && Number.isFinite(x) ? x : text(x, `${where} ${key}`);
  return { name: text(o.name, `${where} name`), got: value(o.got, "got"), of: value(o.of, "of") };
}

function part(v: unknown, where: string): Part {
  const o = obj(v, where);
  const p: Part = {
    name: text(o.name, `${where} name`),
    w: number(o.w, 0, `${where} weight`),
    scores: list(o.scores ?? [], `${where} scores`).map((s, i) => score(s, `${where} score ${i + 1}`)),
  };
  if (o.complete === true) p.complete = true;
  return p;
}

function scheme(v: unknown, where: string): Scheme {
  const o = obj(v, where);
  return {
    mw: number(o.mw, 50, `${where} mw`),
    mid: list(o.mid, `${where} mid`).map((p, i) => part(p, `${where} midterm part ${i + 1}`)),
    fin: list(o.fin, `${where} fin`).map((p, i) => part(p, `${where} finals part ${i + 1}`)),
  };
}

function subject(v: unknown, where: string): Subject {
  const o = obj(v, where);
  const s: Subject = {
    code: text(o.code, `${where} code`),
    desc: text(o.desc, `${where} desc`),
    units: number(o.units, 0, `${where} units`),
    mid: text(o.mid, `${where} mid`),
    final: text(o.final, `${where} final`),
    excl: o.excl === true,
    goal: number(o.goal, DEFAULT_GOAL, `${where} goal`),
  };
  if (o.scheme !== undefined && o.scheme !== null) s.scheme = scheme(o.scheme, `${where} scheme`);
  const note = text(o.note, `${where} note`);
  if (note) s.note = note;
  return s;
}

function term(v: unknown, where: string): Term {
  const o = obj(v, where);
  return {
    name: text(o.name, `${where} name`),
    subjects: list(o.subjects, `${where} subjects`).map((s, i) => subject(s, `${where}, subject ${i + 1}`)),
  };
}

export function parseData(v: unknown): Data {
  const o = obj(v, "The backup");
  return {
    target: number(o.target, DEFAULT_TARGET, "target"),
    pass: clampPass(number(o.pass, DEFAULT_PASS, "pass")),
    terms: list(o.terms, "terms").map((t, i) => term(t, `Term ${i + 1}`)),
  };
}

export function parseBackup(json: string): Data {
  let value: unknown;
  try {
    value = JSON.parse(json.replace(/^\uFEFF/, ""));
  } catch {
    throw new Error("That file isn't valid JSON.");
  }
  return parseData(value);
}
