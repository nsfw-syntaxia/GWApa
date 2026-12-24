/* The exam countdown: a scrapbook ticket for each exam ahead, soonest first. */
import { shuffle } from "../play/logic";
import { twoLines } from "../study/fit";
import { daysUntil, upcomingExams, type Todo } from "../study/model";
import { store } from "../study/store";
import type { App } from "./context";
import { h, iconButton } from "./dom";
import { sticker } from "./stickers";
import { TICKET_STYLES, ticketArt, ticketSticker } from "./ticketArt";

// each exam draws a style at random; none repeats until all of them have been used
const styles = new WeakMap<Todo, number>();
let bag: number[] = [];
function styleOf(exam: Todo): number {
  let style = styles.get(exam);
  if (style === undefined) {
    if (!bag.length) bag = shuffle([...Array(TICKET_STYLES).keys()]);
    styles.set(exam, (style = bag.pop()!));
  }
  return style;
}

function ticket(exam: Todo, today: Date): HTMLElement {
  const date = new Date(`${exam.due}T00:00`);
  const left = daysUntil(exam.due, today);
  const when = left === 0 ? "exam is today" : left === 1 ? "1 day to go" : `${left} days to go`;
  const style = styleOf(exam);
  const svg = document.importNode(new DOMParser().parseFromString(ticketArt(style), "image/svg+xml").documentElement, true) as unknown as SVGSVGElement;
  const set = (node: Element, text: string | number) => (node.textContent = String(text));

  const lines = twoLines(exam.text);
  const titles = [...svg.querySelectorAll<SVGTextElement>(".tk-title")];
  const two = lines.length === 2;
  titles.forEach((node, i) => {
    node.setAttribute("y", String(two ? 92 + i * 17 : 99));
    node.classList.toggle("small", two);
    set(node, lines[i] ?? "");
  });
  const dateLine = svg.querySelector<SVGTextElement>(".tk-date")!;
  dateLine.setAttribute("y", two ? "137" : "127");
  set(dateLine, date.toLocaleDateString(undefined, { weekday: "long", month: "short", day: "numeric" }));
  const days = svg.querySelector(".tk-days")!;
  days.classList.toggle("today", left === 0);
  set(days, left === 0 ? "Today" : left);
  set(svg.querySelector(".tk-unit")!, left === 0 ? "" : left === 1 ? "DAY" : "DAYS");

  const [name, x, y] = ticketSticker(style);
  const corner = sticker(name) as SVGSVGElement;
  corner.setAttribute("x", String(x));
  corner.setAttribute("y", String(y));
  corner.setAttribute("width", "46");
  corner.setAttribute("height", "46");
  svg.append(corner);
  // very wide letters can still overrun: squeeze those lines to the paper
  requestAnimationFrame(() => {
    for (const node of [...titles, dateLine]) if (node.getComputedTextLength() > 196) {
      node.setAttribute("textLength", "196");
      node.setAttribute("lengthAdjust", "spacingAndGlyphs");
    }
  });
  const node = h("section", { class: "ticket", "aria-label": `Exam countdown: ${exam.text}, ${when}` });
  node.append(svg);
  return node;
}

// which ticket is on top, kept while moving around the app
let at = 0;

/** Nothing until an exam is on the list. Re-checked each minute so the days stay true. */
export function countdownView(app: App): HTMLElement {
  const holder = h("div", { class: "tickets" });
  let shown = "";
  const draw = () => {
    const today = new Date();
    const exams = upcomingExams(store.data.todos, today);
    at = Math.max(0, Math.min(at, exams.length - 1));
    const state = `${at} ${today.toDateString()} ${exams.map((e) => `${e.due} ${e.text}`).join("|")}`;
    if (state === shown) return;
    shown = state;
    const exam = exams[at];
    if (!exam) return holder.replaceChildren();
    const turn = (by: number, key: string) => {
      at = (at + by + exams.length) % exams.length;
      draw();
      holder.querySelector<HTMLElement>(`[data-key="${key}"]`)?.focus();
    };
    const card = ticket(exam, today);
    // a sideways swipe turns to the next ticket too
    let from: number | null = null;
    card.addEventListener("pointerdown", (e) => (from = e.clientX));
    card.addEventListener("pointerup", (e) => {
      const moved = from === null ? 0 : e.clientX - from;
      from = null;
      if (exams.length > 1 && Math.abs(moved) > 40) turn(moved < 0 ? 1 : -1, "ticket-next");
    });
    holder.replaceChildren(
      card,
      ...(exams.length > 1
        ? [
            h(
              "div",
              { class: "pager" },
              iconButton("chevron", "Previous exam", { class: "prev", "data-key": "ticket-prev", onclick: () => turn(-1, "ticket-prev") }),
              h("span", { "aria-live": "polite" }, `${at + 1} of ${exams.length}`),
              iconButton("chevron", "Next exam", { class: "next", "data-key": "ticket-next", onclick: () => turn(1, "ticket-next") }),
            ),
          ]
        : []),
    );
  };
  draw();
  const timer = window.setInterval(draw, 60_000);
  app.onLeave(() => window.clearInterval(timer));
  return holder;
}
