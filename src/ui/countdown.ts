/* The exam countdown: a scrapbook ticket for the nearest exam. */
import { twoLines } from "../study/fit";
import { daysUntil, nextExam, type Todo } from "../study/model";
import { store } from "../study/store";
import type { App } from "./context";
import { h } from "./dom";
import { sticker } from "./stickers";
import { ticketArt } from "./ticketArt";

function ticket(exam: Todo, today: Date): HTMLElement {
  const date = new Date(`${exam.due}T00:00`);
  const left = daysUntil(exam.due, today);
  const when = left === 0 ? "exam is today" : left === 1 ? "1 day to go" : `${left} days to go`;
  const svg = document.importNode(new DOMParser().parseFromString(ticketArt(), "image/svg+xml").documentElement, true) as unknown as SVGSVGElement;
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

  const cherries = sticker("cherries") as SVGSVGElement;
  cherries.setAttribute("x", "2");
  cherries.setAttribute("y", "132");
  cherries.setAttribute("width", "46");
  cherries.setAttribute("height", "46");
  svg.append(cherries);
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

/** Nothing until an exam is on the list. Re-checked each minute so the days stay true. */
export function countdownView(app: App): HTMLElement {
  const holder = h("div", {});
  let shown = "";
  const draw = () => {
    const today = new Date();
    const exam = nextExam(store.data.todos, today);
    const state = exam ? `${exam.due} ${exam.text} ${today.toDateString()}` : "";
    if (state === shown) return;
    shown = state;
    holder.replaceChildren(...(exam ? [ticket(exam, today)] : []));
  };
  draw();
  const timer = window.setInterval(draw, 60_000);
  app.onLeave(() => window.clearInterval(timer));
  return holder;
}
