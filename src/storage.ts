import { emptyData, parseData } from "./data";
import type { Data } from "./types";

const KEY = "gwapa-v1";

export function load(): { data: Data; warning: string | null } {
  let raw: string | null = null;
  try {
    raw = localStorage.getItem(KEY);
    if (raw === null) return { data: emptyData(), warning: null };
    return { data: parseData(JSON.parse(raw)), warning: null };
  } catch {
    if (raw === null) {
      return { data: emptyData(), warning: "This browser is blocking storage, so changes won't be kept." };
    }
    // Keep the unreadable copy so the next save doesn't destroy it.
    try {
      localStorage.setItem(`${KEY}-unreadable`, raw);
    } catch {
      /* nothing more we can do */
    }
    return {
      data: emptyData(),
      warning: `Saved data couldn't be read. A copy is kept in this browser under "${KEY}-unreadable". Import your latest backup.`,
    };
  }
}

export function save(data: Data): boolean {
  try {
    localStorage.setItem(KEY, JSON.stringify(data));
    return true;
  } catch {
    return false;
  }
}
