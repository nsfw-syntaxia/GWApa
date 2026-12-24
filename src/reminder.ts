/* When to nudge about backups. */
export interface BackupState {
  /** First change since the last export or import. */
  dirtySince: number | null;
  snoozedUntil: number;
}

const DAY = 86_400_000;
const KEY = "gwapa-backup-state";
const clean: BackupState = { dirtySince: null, snoozedUntil: 0 };

export const markDirty = (s: BackupState, now: number): BackupState => (s.dirtySince === null ? { ...s, dirtySince: now } : s);
export const snooze = (s: BackupState, now: number): BackupState => ({ ...s, snoozedUntil: now + DAY });
export const needsBackup = (s: BackupState, now: number): boolean =>
  s.dirtySince !== null && now - s.dirtySince >= 3 * DAY && now >= s.snoozedUntil;

export function loadBackupState(): BackupState {
  try {
    const v = JSON.parse(localStorage.getItem(KEY) ?? "null") as Partial<BackupState> | null;
    return {
      dirtySince: typeof v?.dirtySince === "number" ? v.dirtySince : null,
      snoozedUntil: typeof v?.snoozedUntil === "number" ? v.snoozedUntil : 0,
    };
  } catch {
    return clean;
  }
}

export function saveBackupState(s: BackupState): void {
  try {
    localStorage.setItem(KEY, JSON.stringify(s));
  } catch {
    /* no reminder without storage */
  }
}

export const markSaved = () => saveBackupState(clean);
