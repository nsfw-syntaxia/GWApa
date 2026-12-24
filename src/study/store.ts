import { markDirty, loadBackupState, saveBackupState } from "../reminder";
import { emptyExtras, parseExtras, type Extras } from "./model";

const KEY = "gwapa-study";

function load(): Extras {
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? parseExtras(JSON.parse(raw)) : emptyExtras();
  } catch {
    return emptyExtras();
  }
}

export const store = {
  data: load(),
  /** `worthBackingUp` is false for things like a running timer. */
  save(worthBackingUp = true): void {
    try {
      localStorage.setItem(KEY, JSON.stringify(store.data));
    } catch {
      /* kept in memory until the page closes */
    }
    if (worthBackingUp) saveBackupState(markDirty(loadBackupState(), Date.now()));
  },
  replace(next: Extras): void {
    store.data = next;
    store.save(false);
  },
};
