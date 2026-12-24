/* GWA per semester: term (solid, round marks) and cumulative (dashed, diamond marks). */
import { HONORS, parseTermName, trend, type TrendPoint } from "../calc";
import type { App } from "./context";
import { sticker } from "./stickers";
import { h } from "./dom";

const NS = "http://www.w3.org/2000/svg";
const HEIGHT = 230;

function svg(tag: string, attrs: Record<string, string | number>, text?: string): SVGElement {
  const el = document.createElementNS(NS, tag);
  for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, String(v));
  if (text !== undefined) el.textContent = text;
  return el;
}

/** "AY 2030-2031 · 2nd Semester" -> "30-31 S2" */
function shortLabel(name: string, i: number): string {
  const { year, order } = parseTermName(name);
  return year ? `${year.slice(2, 4)}-${year.slice(7)} ${["S1", "S2", "Su", ""][order]}` : `Term ${i + 1}`;
}

function draw(box: HTMLElement, points: TrendPoint[], tip: HTMLElement): void {
  const width = box.clientWidth;
  if (!width) return;
  const left = 30;
  const right = 34;
  const top = 12;
  const bottom = 26;
  const low = Math.min(4, Math.floor((Math.min(...points.flatMap((p) => [p.term, p.cumulative])) - 0.1) * 2) / 2);
  const x = (i: number) => (points.length === 1 ? (left + width - right) / 2 : left + 8 + (i * (width - left - right - 16)) / (points.length - 1));
  const y = (g: number) => top + ((5 - g) / (5 - low)) * (HEIGHT - top - bottom);
  const chart = svg("svg", { width, height: HEIGHT, role: "group", "aria-label": "GWA by semester" });

  for (let g = 5; g >= low - 1e-9; g -= 0.5) {
    chart.append(
      svg("line", { x1: left, x2: width - right, y1: y(g), y2: y(g), class: "grid-line" }),
      svg("text", { x: left - 6, y: y(g) + 4, "text-anchor": "end", class: "axis" }, g.toFixed(1)),
    );
  }
  for (const o of HONORS) {
    chart.append(
      svg("line", { x1: left, x2: width - right, y1: y(o.min), y2: y(o.min), class: "honor-line" }),
      svg("text", { x: width - right + 4, y: y(o.min) + 4, class: "axis" }, o.name.split(" ").map((w) => w[0]).join("")),
    );
  }
  const every = Math.ceil(points.length / Math.max(1, Math.floor((width - left - right) / 58)));
  points.forEach((p, i) => {
    if (i % every === 0) chart.append(svg("text", { x: x(i), y: HEIGHT - 8, "text-anchor": "middle", class: "axis" }, shortLabel(p.name, i)));
  });
  for (const [series, look] of [["cumulative", "s2"], ["term", "s1"]] as const) {
    chart.append(svg("polyline", { points: points.map((p, i) => `${x(i)},${y(p[series])}`).join(" "), class: `line ${look}` }));
  }
  points.forEach((p, i) => {
    const cy = y(p.cumulative);
    chart.append(
      svg("path", { d: `M${x(i)} ${cy - 5}l5 5-5 5-5-5z`, class: "mark s2" }),
      svg("circle", { cx: x(i), cy: y(p.term), r: 4.5, class: "mark s1" }),
    );
  });
  // one wide hover and focus target per semester, with a guide line on the chosen one
  const guide = svg("line", { y1: top, y2: HEIGHT - bottom, class: "guide" });
  chart.prepend(guide);
  const step = points.length > 1 ? x(1) - x(0) : width - left - right;
  points.forEach((p, i) => {
    const words = `${p.name}: term ${p.term.toFixed(3)}, cumulative ${p.cumulative.toFixed(3)}`;
    const hit = svg("rect", { x: x(i) - step / 2, y: 0, width: step, height: HEIGHT - bottom, class: "hit", tabindex: 0, role: "img", "aria-label": words });
    const show = () => {
      tip.textContent = words;
      guide.setAttribute("x1", String(x(i)));
      guide.setAttribute("x2", String(x(i)));
      guide.classList.add("on");
    };
    hit.addEventListener("pointerenter", show);
    hit.addEventListener("focus", show);
    hit.addEventListener("click", show);
    // a tap or click must not leave a focus box behind; keyboard focus still works
    hit.addEventListener("mousedown", (e) => e.preventDefault());
    chart.append(hit);
  });
  box.replaceChildren(chart);
}

export function trendCard(app: App): HTMLElement {
  const points = trend(app.data.terms);
  const box = h("div", { class: "chart" });
  const tip = h("p", { class: "tip", "aria-live": "polite" }, "Tap a semester to see its numbers.");
  if (points.length) new ResizeObserver(() => draw(box, points, tip)).observe(box);
  return h(
    "section",
    { class: "card" },
    sticker("cherries"),
    h("h2", {}, "GWA trend"),
    points.length
      ? [
          h("p", { class: "legend" }, h("span", { class: "key s1" }), "Term", h("span", { class: "key s2" }), "Cumulative"),
          box,
          tip,
          h(
            "details",
            {},
            h("summary", {}, "Show as a table"),
            h(
              "table",
              {},
              h("thead", {}, h("tr", {}, h("th", { scope: "col" }, "Semester"), h("th", { scope: "col" }, "Term"), h("th", { scope: "col" }, "Cumulative"))),
              h("tbody", {}, points.map((p) => h("tr", {}, h("th", { scope: "row" }, p.name), h("td", {}, p.term.toFixed(3)), h("td", {}, p.cumulative.toFixed(3))))),
            ),
          ),
        ]
      : h("p", { class: "hint" }, "Your trend appears once a semester has final grades."),
  );
}
