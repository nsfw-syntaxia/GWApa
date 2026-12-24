/* Ribbon trail: the lace grows with each pearl. */
import { newSnake, step, turn, type Dir, type Snake } from "../play/logic";
import { store } from "../study/store";
import { mix } from "../theme";
import type { App } from "./context";
import { h, iconButton, setIcon } from "./dom";
import { drawPearl, drawTrail } from "./ribbonArt";

export function ribbonView(app: App): Node[] {
  const canvas = h("canvas", { class: "trail", width: 520, height: 520, tabindex: 0, "aria-label": "Ribbon trail board. Steer with arrow keys, swipes, or the buttons." });
  const status = h("p", { class: "score-line", role: "status" });
  let state: Snake = newSnake(11);
  let timer = 0;

  const colour = (name: string) => getComputedStyle(document.documentElement).getPropertyValue(name).trim() || "#a02f58";
  const say = (extra = "") => (status.textContent = `Pearls ${state.score} · Best ${store.data.best.ribbon}${extra}`);

  function paint() {
    const c = canvas.getContext("2d")!;
    const cell = canvas.width / state.size;
    const at = (v: number) => v * cell + cell / 2;
    const accent = colour("--accent");
    c.clearRect(0, 0, canvas.width, canvas.height);
    c.fillStyle = "#fffcfa";
    c.fillRect(0, 0, canvas.width, canvas.height);
    // soft gingham cloth
    c.fillStyle = accent;
    c.globalAlpha = 0.05;
    for (let i = 1; i < state.size; i += 2) {
      c.fillRect(i * cell, 0, cell, canvas.height);
      c.fillRect(0, i * cell, canvas.width, cell);
    }
    c.globalAlpha = 1;
    const colours = { satin: mix(accent, "#ffffff", 0.82), soft: mix(accent, "#ffffff", 0.4), edge: mix(accent, "#16060c", 0.72) };
    const [px, py] = state.pearl;
    drawPearl(c, at(px), at(py), cell * 0.34, colours);
    drawTrail(c, state.body.map(([x, y]) => [at(x), at(y)] as const), cell, colours);
  }

  const stop = () => window.clearInterval(timer);
  app.onLeave(stop);
  function tick() {
    if (document.hidden) return;
    state = step(state);
    paint();
    if (!state.over) return void say();
    stop();
    if (state.score > store.data.best.ribbon) store.data.best.ribbon = state.score;
    store.save();
    say(" · Tangled. Try again.");
    setIcon(start, "again", "Play again");
  }
  const start = iconButton(
    "play",
    "Start",
    {
      class: "main middle",
      onclick: () => {
        stop();
        state = newSnake(11);
        paint();
        say();
        canvas.focus();
        timer = window.setInterval(tick, 170);
      },
    },
  );
  const steer = (dir: Dir) => (state = turn(state, dir));
  canvas.addEventListener("keydown", (e) => {
    const key: Record<string, Dir> = { ArrowUp: "up", ArrowDown: "down", ArrowLeft: "left", ArrowRight: "right", w: "up", s: "down", a: "left", d: "right" };
    const dir = key[e.key];
    if (!dir) return;
    e.preventDefault();
    steer(dir);
  });
  let from: [number, number] | null = null;
  canvas.addEventListener("pointerdown", (e) => (from = [e.clientX, e.clientY]));
  canvas.addEventListener("pointerup", (e) => {
    if (!from) return;
    const dx = e.clientX - from[0];
    const dy = e.clientY - from[1];
    from = null;
    if (Math.max(Math.abs(dx), Math.abs(dy)) > 20) steer(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? "right" : "left") : dy > 0 ? "down" : "up");
  });
  const pad = (dir: Dir, label: string) => iconButton("chevron", label, { class: dir, onclick: () => steer(dir) });
  paint();
  say();
  return [
    h(
      "section",
      { class: "card center-text" },
      h("h2", {}, "Ribbon trail"),
      status,
      h(
        "div",
        { class: "arena" },
        canvas,
        h("div", { class: "dpad" }, pad("up", "Up"), pad("left", "Left"), start, pad("right", "Right"), pad("down", "Down")),
      ),
      h("p", { class: "hint" }, "Every pearl makes your ribbon longer."),
    ),
  ];
}
