import { HONORS, PLANNER_AVERAGES, computeGwa, projectedGwa, remainingUnits } from "../calc";
import type { App } from "./context";
import { sticker } from "./stickers";
import { h } from "./dom";
import { summary } from "./summary";
import { trendCard } from "./trend";
import { whatIfCard } from "./whatif";

const REMINDERS = [
  "No failed or NC subject, including PE and NSTP.",
  "Carry the minimum load every regular semester, except your last.",
  "No official disciplinary sanction.",
  "Take at least 75% of your units at CIT-U.",
  "Apply for honors with Admissions and Scholarships, and state it in your graduation application.",
];

export function honorsView(app: App): Node[] {
  const subjects = app.data.terms.flatMap((t) => t.subjects);
  const current = computeGwa(subjects);
  const left = remainingUnits(subjects);
  const { target } = app.data;

  const options: { min: number; name: string }[] = [...HONORS];
  if (!options.some((o) => o.min === target)) options.push({ min: target, name: "Custom" });

  const cards = [
    h(
      "section",
      { class: "card" },
      sticker("rose"),
      h("h2", {}, "Honors planner"),
      h(
        "fieldset",
        { class: "targets" },
        h("legend", {}, "My target"),
        options.map((o) =>
          h(
            "label",
            {},
            h("input", {
              type: "radio",
              name: "target",
              value: o.min,
              checked: o.min === target,
              "data-key": `target-${o.min}`,
              onchange: () => {
                app.data.target = o.min;
                app.commit();
                app.render(`target-${o.min}`);
              },
            }),
            h("span", {}, o.name, h("strong", {}, o.min.toFixed(1))),
          ),
        ),
      ),
      left > 0
        ? h(
            "table",
            { class: "planner" },
            h("caption", {}, `Your final GWA, by what you average on the remaining ${left} units`),
            h("thead", {}, h("tr", {}, h("th", { scope: "col" }, "If you average"), h("th", { scope: "col" }, "Final GWA"), h("th", { scope: "col" }, "Target"))),
            h(
              "tbody",
              {},
              PLANNER_AVERAGES.map((avg) => {
                const gwa = projectedGwa(current, left, avg)!;
                const met = gwa >= target - 1e-9;
                return h(
                  "tr",
                  { class: met ? "met" : "" },
                  h("th", { scope: "row" }, avg.toFixed(1)),
                  h("td", {}, gwa.toFixed(3)),
                  h("td", {}, met ? h("span", { class: "pill" }, "Met") : "–"),
                );
              }),
            ),
          )
        : h("p", { class: "hint" }, "No units are waiting for a grade. Add your upcoming subjects in Records to plan ahead."),
    ),
    h(
      "section",
      { class: "card" },
      sticker("letter"),
      h("h2", {}, "Don't forget"),
      h("ul", { class: "pearls" }, REMINDERS.map((r) => h("li", {}, r))),
    ),
  ];
  return [summary(app.data), h("div", { class: "columns" }, whatIfCard(app), trendCard(app), cards)];
}
