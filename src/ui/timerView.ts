/* Teacup Pomodoro: tea drains while you focus and pours back on your break. */
import { duration, remaining } from "../study/model";
import { store } from "../study/store";
import { listeners } from "../study/timer";
import type { App } from "./context";
import { h, iconButton, setIcon } from "./dom";

const CUP = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 180" class="cup" aria-hidden="true">
  <defs><clipPath id="bowl"><path d="M38 58h116c0 56-22 90-58 90S38 114 38 58z"/></clipPath></defs>
  <g class="steam"><path d="M70 44c-12-14 12-18 0-34M96 44c-12-14 12-18 0-34M122 44c-12-14 12-18 0-34"/></g>
  <path class="cup-line" d="M152 72c40-8 40 46-8 42"/>
  <ellipse class="saucer" cx="96" cy="149" rx="78" ry="16"/>
  <ellipse class="saucer-well" cx="96" cy="146" rx="42" ry="8"/>
  <path class="cup-body" d="M38 58h116c0 56-22 90-58 90S38 114 38 58z"/>
  <g clip-path="url(#bowl)"><rect class="tea" x="30" y="66" width="132" height="90"/></g>
  <path class="cup-line" d="M38 58h116c0 56-22 90-58 90S38 114 38 58z"/>
  <g class="cup-bow"><path d="M96 108c-9-13-27-10-25 1s16 10 25-1zM96 108c9-13 27-10 25 1s-16 10-25-1z"/><path d="M93 110l-10 17M99 110l10 17"/></g>
</svg>`;

const clock = (ms: number) => {
  const s = Math.ceil(ms / 1000);
  return `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;
};

export function timerView(app: App): Node[] {
  const cup = document.importNode(new DOMParser().parseFromString(CUP, "image/svg+xml").documentElement, true);
  const tea = cup.querySelector<SVGRectElement>(".tea")!;
  const phase = h("p", { class: "eyebrow" });
  const time = h("strong", { class: "time", role: "timer" });
  const main = iconButton("play", "Start", { class: "main", "data-key": "timer-go" });
  const t = () => store.data.timer;

  const finished = t().done;
  const update = () => {
    const timer = t();
    // a session just ended: redraw so the new sticker shows in the book below
    if (timer.done !== finished) return app.render();
    const left = remaining(timer, Date.now());
    const share = left / duration(timer);
    const fill = timer.phase === "focus" ? share : 1 - share;
    tea.setAttribute("y", String(66 + (1 - fill) * 84));
    cup.classList.toggle("running", timer.endsAt !== null);
    phase.textContent = timer.phase === "focus" ? "Focus time" : "Tea break";
    time.textContent = clock(left);
    if (timer.endsAt !== null) setIcon(main, "pause", "Pause");
    else setIcon(main, "play", timer.left !== null ? "Resume" : "Start");
  };
  main.addEventListener("click", () => {
    const timer = t();
    if (timer.endsAt !== null) Object.assign(timer, { left: remaining(timer, Date.now()), endsAt: null });
    else Object.assign(timer, { endsAt: Date.now() + remaining(timer, Date.now()), left: null });
    store.save(false);
    update();
  });
  listeners.add(update);
  app.onLeave(() => listeners.delete(update));

  const reset = (changes: object) => {
    Object.assign(t(), { endsAt: null, left: null }, changes);
    store.save(false);
    update();
  };
  const minutes = (label: string, key: "focus" | "rest", max: number) => {
    const input = h("input", {
      type: "number",
      inputmode: "numeric",
      min: 1,
      max,
      value: t()[key],
      onchange: () => {
        const n = Math.round(Number(input.value));
        if (n >= 1 && n <= max) reset({ [key]: n });
        input.value = String(t()[key]);
      },
    });
    return h("label", {}, label, input);
  };
  update();
  return [
    h(
      "section",
      { class: "card hero center-text" },
      h("h2", {}, "Teacup Pomodoro"),
      phase,
      cup,
      time,
      h(
        "div",
        { class: "actions center" },
        iconButton("again", "Reset", { onclick: () => reset({}) }),
        main,
        iconButton("skip", "Skip", { onclick: () => reset({ phase: t().phase === "focus" ? "break" : "focus" }) }),
      ),
      h("div", { class: "grid" }, minutes("Focus minutes", "focus", 180), minutes("Break minutes", "rest", 60)),
      h("p", { class: "hint" }, `Finished focus sessions: ${t().done}. Each one earns a sticker. Skipping earns none.`),
    ),
  ];
}
