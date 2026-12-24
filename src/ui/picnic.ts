/* Bunny's picnic: catch falling strawberries in a basket. */
import { store } from "../study/store";
import type { App } from "./context";
import { h, iconButton, setIcon } from "./dom";
import { scenery } from "./scenery";
import { sticker } from "./stickers";

export function picnicView(app: App): Node[] {
  const status = h("p", { class: "score-line", role: "status" });
  const field = h("div", { class: "field", tabindex: 0, role: "application", "aria-label": "Picnic field. Move the basket with the left and right arrow keys or by dragging." });
  const basket = h("div", { class: "basket" }, sticker("bunny"), h("div", { class: "weave" }));
  field.append(scenery(), basket);
  let x = 50;
  let running = false;
  let frame = 0;
  let score = 0;
  let misses = 0;
  let drops: { el: HTMLElement; x: number; y: number }[] = [];
  let last = 0;
  let wait = 0;

  const say = (extra = "") => (status.textContent = `Caught ${score} · Dropped ${misses} of 3 · Best ${store.data.best.picnic}${extra}`);
  const move = (to: number) => {
    x = Math.min(90, Math.max(10, to));
    basket.style.left = `${x}%`;
  };
  const stop = () => {
    running = false;
    cancelAnimationFrame(frame);
  };
  app.onLeave(stop);

  function loop(now: number) {
    if (!running) return;
    const dt = Math.min(50, now - last) / 1000;
    last = now;
    wait -= dt;
    if (wait <= 0) {
      const el = h("div", { class: "drop" }, sticker("strawberry"));
      const drop = { el, x: 10 + Math.random() * 80, y: -8 };
      el.style.left = `${drop.x}%`;
      drops.push(drop);
      field.append(el);
      wait = Math.max(0.55, 1.4 - score * 0.03);
    }
    for (const d of [...drops]) {
      d.y += dt * (28 + score * 1.4);
      d.el.style.top = `${d.y}%`;
      const caught = d.y > 76 && d.y < 90 && Math.abs(d.x - x) < 13;
      if (!caught && d.y < 100) continue;
      d.el.remove();
      drops = drops.filter((o) => o !== d);
      if (caught) score++;
      else misses++;
      say();
    }
    if (misses >= 3) {
      stop();
      const newBest = score > store.data.best.picnic;
      if (newBest) store.data.best.picnic = score;
      store.save();
      say(newBest ? " · New best." : " · Picnic over.");
      setIcon(start, "again", "Play again");
      return;
    }
    frame = requestAnimationFrame(loop);
  }

  const start = iconButton(
    "play",
    "Start",
    {
      class: "main",
      onclick: () => {
        stop();
        drops.forEach((d) => d.el.remove());
        drops = [];
        score = misses = wait = 0;
        running = true;
        last = performance.now();
        say();
        field.focus();
        frame = requestAnimationFrame(loop);
      },
    },
  );
  const drag = (e: PointerEvent) => {
    const r = field.getBoundingClientRect();
    move(((e.clientX - r.left) / r.width) * 100);
  };
  field.addEventListener("pointerdown", drag);
  field.addEventListener("pointermove", drag);
  field.addEventListener("keydown", (e) => {
    const by = e.key === "ArrowLeft" ? -8 : e.key === "ArrowRight" ? 8 : 0;
    if (!by) return;
    e.preventDefault();
    move(x + by);
  });
  move(50);
  say();
  return [
    h(
      "section",
      { class: "card center-text" },
      h("h2", {}, "Bunny's picnic"),
      status,
      field,
      h("div", { class: "actions center" }, start),
      h("p", { class: "hint" }, "Drag, or use the arrow keys."),
    ),
  ];
}
