/* One clock for the whole app, so the timer keeps going on every tab. */
import { toast } from "../ui/toast";
import { finishIfDue } from "./model";
import { chime } from "./sound";
import { store } from "./store";

export const listeners = new Set<() => void>();

function tick(): void {
  const ended = finishIfDue(store.data, Date.now());
  if (ended) {
    store.save(ended === "focus");
    // browsers only allow sound after a tap or key press
    if (navigator.userActivation?.hasBeenActive !== false) chime();
    toast(ended === "focus" ? "Focus done. You earned a sticker. Time for tea." : "Break over. Ready when you are.");
  }
  listeners.forEach((f) => f());
}

export function startClock(): void {
  tick();
  window.setInterval(tick, 250);
}
