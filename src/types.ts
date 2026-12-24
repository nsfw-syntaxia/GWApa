/** Shape of the saved data and of backup files. */
export interface Score {
  name: string;
  got: number | string;
  of: number | string;
}

export interface Part {
  name: string;
  w: number;
  scores: Score[];
  /** All of this part's scores are in. Absent means false. */
  complete?: boolean;
}

export interface Scheme {
  /** Midterm grade's share of the final grade, in percent. */
  mw: number;
  mid: Part[];
  fin: Part[];
}

export interface Subject {
  code: string;
  desc: string;
  units: number;
  /** "" = not yet out, may be "INC" */
  mid: string;
  /** "" = not yet out */
  final: string;
  /** Left out of GWA (NSTP). */
  excl: boolean;
  goal: number;
  scheme?: Scheme;
  /** Diary note. */
  note?: string;
}

export interface Term {
  name: string;
  subjects: Subject[];
}

export interface Data {
  target: number;
  pass: number;
  terms: Term[];
}
