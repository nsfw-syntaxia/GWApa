import type { Data, Subject } from "../types";

export type View = "records" | "calc" | "honors" | "study" | "play" | "backup";

export interface App {
  data: Data;
  /** Subject open in the calculator. */
  pick: Subject | null;
  /** Save without redrawing. */
  commit(): void;
  /** Redraw, then focus the element with this data-key. */
  render(focusKey?: string): void;
  go(view: View): void;
  /** Runs when the current screen is replaced: stop timers, game loops. */
  onLeave(stop: () => void): void;
  replace(data: Data): void;
}
