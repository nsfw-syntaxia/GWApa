import { computeGwa, honorsRange, isPending, whatIf } from "../calc";
import type { Subject } from "../types";
import type { App } from "./context";
import { sticker } from "./stickers";
import { h } from "./dom";

/** Pretend grades live only in memory: never saved, gone on reload. */
const pretend = new Map<Subject, string>();

export function whatIfCard(app: App): HTMLElement {
  const subjects = app.data.terms.flatMap((t) => t.subjects);
  const pending = subjects.filter(isPending);
  const result = h("div", { class: "answer", "aria-live": "polite" });
  const update = () => {
    const now = computeGwa(subjects);
    const then = whatIf(subjects, pretend);
    const filled = then.units - now.units;
    const total = pending.reduce((sum, s) => sum + s.units, 0);
    result.replaceChildren(
      h("span", {}, "Pretend GWA"),
      h("strong", {}, then.gwa === null ? "–" : then.gwa.toFixed(3)),
      h("small", {}, `${honorsRange(then.gwa)} · ${filled} of ${total} pending units filled`),
    );
  };

  const inputs = pending.map((s) => {
    const input = h("input", {
      type: "number",
      inputmode: "decimal",
      min: 1,
      max: 5,
      step: "any",
      placeholder: "1–5",
      value: pretend.get(s) ?? "",
      oninput: () => (pretend.set(s, input.value), update()),
    });
    return h("label", { class: "pretend" }, h("span", {}, s.code || "(no code)", h("small", {}, `${s.units} units`)), input);
  });
  update();

  return h(
    "section",
    { class: "card" },
    sticker("strawberry"),
    h("h2", {}, "What if"),
    h("p", { class: "hint" }, "Try pretend grades and watch your GWA move. Nothing here is saved."),
    pending.length
      ? [
          ...inputs,
          result,
          h(
            "button",
            { type: "button", class: "small", "data-key": "clear-whatif", onclick: () => (pretend.clear(), app.render("clear-whatif")) },
            "Clear",
          ),
        ]
      : h("p", { class: "hint" }, "No subjects are waiting for a grade."),
  );
}
