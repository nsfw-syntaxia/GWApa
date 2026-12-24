/* Sticker book: place the stickers you've earned on a diary page. */
import type { Placed, Sticker } from "../study/model";
import { store } from "../study/store";
import type { App } from "./context";
import { h } from "./dom";
import { sticker } from "./stickers";

const clamp = (v: number) => Math.min(90, Math.max(10, v));

export function bookView(app: App): Node[] {
  const { earned, page } = store.data;
  const spare = new Map<Sticker, number>();
  for (const s of earned) spare.set(s, (spare.get(s) ?? 0) + 1);
  for (const p of page) spare.set(p.name, (spare.get(p.name) ?? 0) - 1);

  const sheet = h("div", { class: "diary-page", "aria-label": "Your diary page" });
  const remove = (p: Placed) => {
    page.splice(page.indexOf(p), 1);
    store.save();
    app.render("sheet");
  };
  page.forEach((p, i) => {
    const name = p.name;
    const el = h("button", { type: "button", class: "placed", "data-key": `placed-${i}`, "aria-label": `${name} sticker. Arrow keys move it, Delete puts it back.` }, sticker(name));
    const position = () => {
      el.style.left = `${p.x}%`;
      el.style.top = `${p.y}%`;
    };
    position();
    el.addEventListener("pointerdown", (e) => {
      el.setPointerCapture(e.pointerId);
      const move = (ev: PointerEvent) => {
        const r = sheet.getBoundingClientRect();
        p.x = clamp(((ev.clientX - r.left) / r.width) * 100);
        p.y = clamp(((ev.clientY - r.top) / r.height) * 100);
        position();
      };
      const up = () => {
        el.removeEventListener("pointermove", move);
        store.save();
      };
      el.addEventListener("pointermove", move);
      el.addEventListener("pointerup", up, { once: true });
    });
    el.addEventListener("dblclick", () => remove(p));
    el.addEventListener("keydown", (e) => {
      const by: Record<string, [number, number]> = { ArrowLeft: [-3, 0], ArrowRight: [3, 0], ArrowUp: [0, -3], ArrowDown: [0, 3] };
      const d = by[e.key];
      if (d) {
        e.preventDefault();
        p.x = clamp(p.x + d[0]);
        p.y = clamp(p.y + d[1]);
        position();
        store.save();
      } else if (e.key === "Delete" || e.key === "Backspace") remove(p);
    });
    sheet.append(el);
  });

  const tray = [...spare].filter(([, n]) => n > 0);
  return [
    h(
      "section",
      { class: "card" },
      h("h2", {}, "Sticker book"),
      h("p", { class: "hint" }, "Finish a focus session to earn a sticker. Tap one below to stick it, drag to arrange, double-tap to take it back."),
      sheet,
      h(
        "div",
        { class: "tray", "data-key": "sheet", tabindex: -1 },
        tray.length
          ? tray.map(([name, n]) =>
              h(
                "button",
                {
                  type: "button",
                  class: "tray-item",
                  "aria-label": `Stick a ${name}, ${n} left`,
                  onclick: () => {
                    page.push({ name, x: 15 + Math.random() * 70, y: 15 + Math.random() * 70 });
                    store.save();
                    app.render(`placed-${page.length - 1}`);
                  },
                },
                sticker(name),
                h("span", {}, `x${n}`),
              ),
            )
          : h("p", { class: "hint" }, earned.length ? "All your stickers are on the page." : "No stickers yet. Your first one is one focus session away."),
      ),
    ),
  ];
}
