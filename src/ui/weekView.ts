/* The class schedule drawn as a week calendar. */
import { DAYS, type ClassTime } from "../study/model";
import { store } from "../study/store";
import { hourRange, layoutDay } from "../study/week";
import type { App } from "./context";
import { confirmDialog } from "./dialog";
import { h } from "./dom";

const HOUR = 52;
const TINTS = 5;

type PickSlot = (day: number, hour: number) => void;

/** The calendar, redrawn each minute so the dates, today and the time line stay true. */
export function weekView(app: App, pickSlot: PickSlot): HTMLElement {
  let node = drawWeek(app, pickSlot);
  const timer = window.setInterval(() => {
    // leave it alone while someone is on it
    if (node.contains(document.activeElement)) return;
    const next = drawWeek(app, pickSlot);
    node.replaceWith(next);
    node = next;
  }, 60_000);
  app.onLeave(() => window.clearInterval(timer));
  return node;
}

function drawWeek(app: App, pickSlot: PickSlot): HTMLElement {
  const { classes } = store.data;
  const now = new Date();
  const today = (now.getDay() + 6) % 7;
  // weekends only take up room when they are today or have a class
  const days = DAYS.map((name, i) => ({ name, i })).filter(({ i }) => i < 5 || i === today || classes.some((c) => c.day === i));
  const [first, last] = hourRange(classes);
  const hours = Array.from({ length: last - first }, (_, i) => first + i);
  const codes = [...new Set(classes.map((c) => c.code))].sort();
  const y = (mins: number) => ((mins - first * 60) / 60) * HOUR;
  const clock = (hour: number) => `${hour % 12 || 12}${hour < 12 ? "am" : "pm"}`;

  const remove = async (c: ClassTime) => {
    const where = c.room ? ` · ${c.room}` : "";
    if (!(await confirmDialog(c.code, `${DAYS[c.day]}, ${c.start} to ${c.end}${where}`, "Remove class"))) return;
    store.data.classes.splice(store.data.classes.indexOf(c), 1);
    store.save();
    app.render("class-code");
  };

  const column = ({ name, i }: (typeof days)[number]) => {
    const node = h("div", { class: i === today ? "cal-day today" : "cal-day", style: `height:${hours.length * HOUR}px` });
    // tapping an empty spot fills the form in with that day and hour
    node.addEventListener("click", (e) => {
      if (e.target !== node) return;
      pickSlot(i, first + Math.floor((e.clientY - node.getBoundingClientRect().top) / HOUR));
    });
    for (const s of layoutDay(classes.filter((c) => c.day === i))) {
      const c = s.item;
      node.append(
        h(
          "button",
          {
            type: "button",
            class: `event tint${codes.indexOf(c.code) % TINTS}`,
            style: `top:${y(s.from)}px;height:${y(s.to) - y(s.from) - 2}px;left:${(s.lane / s.lanes) * 100}%;width:${100 / s.lanes}%`,
            "aria-label": `${c.code}, ${name} ${c.start} to ${c.end}${c.room ? `, ${c.room}` : ""}`,
            onclick: () => void remove(c),
          },
          h("strong", {}, c.code.split(/(?<=[A-Za-z])(?=\d)/).flatMap((part, i) => (i ? [h("wbr"), part] : [part]))),
          h("span", { class: "when" }, `${c.start} - ${c.end}`),
          c.room && h("span", {}, c.room),
        ),
      );
    }
    const mins = now.getHours() * 60 + now.getMinutes();
    if (i === today && mins >= first * 60 && mins <= last * 60) node.append(h("div", { class: "now", style: `top:${y(mins)}px` }));
    return node;
  };

  const date = (i: number) => new Date(now.getFullYear(), now.getMonth(), now.getDate() - today + i).getDate();
  return h(
    "div",
    { class: "cal", style: `grid-template-columns:34px repeat(${days.length}, minmax(0, 1fr))` },
    h("div", {}),
    days.map(({ name, i }) => h("div", { class: i === today ? "cal-head today" : "cal-head" }, h("span", {}, name.slice(0, 3)), h("b", {}, date(i)))),
    h("div", { class: "cal-hours", "aria-hidden": "true" }, hours.map((hour) => h("span", { style: `height:${HOUR}px` }, clock(hour)))),
    days.map(column),
  );
}
