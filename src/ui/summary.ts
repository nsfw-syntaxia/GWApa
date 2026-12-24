import { HONORS, computeGwa, honorsRange, isFailed, needStatus, neededOnRemaining, remainingUnits, roundUp2 } from "../calc";
import { waxSeal } from "./seal";
import type { Data } from "../types";
import { h } from "./dom";

/** Position on a 3.0 to 5.0 track, as a percent. */
const at = (grade: number) => `${Math.max(0, Math.min(100, ((grade - 3) / 2) * 100))}%`;

export function summary(data: Data): HTMLElement {
  const subjects = data.terms.flatMap((t) => t.subjects);
  const current = computeGwa(subjects);
  const left = remainingUnits(subjects);
  const need = neededOnRemaining(data.target, current, left);
  const status = need === null ? null : needStatus(need);

  const failed = subjects.filter(isFailed);
  const reached = current.gwa === null ? undefined : [...HONORS].reverse().find((o) => current.gwa! >= o.min - 1e-9);

  const scale = h(
    "div",
    { class: "scale", "aria-hidden": "true" },
    HONORS.map((o) => h("span", { class: "tick", style: `left:${at(o.min)}` }, o.min.toFixed(1))),
    current.gwa !== null && h("span", { class: "pearl", style: `left:${at(current.gwa)}` }),
  );

  const stat = (label: string, value: string, note: string) =>
    h("div", { class: "stat" }, h("span", { class: "eyebrow" }, label), h("strong", {}, value), h("small", {}, note));

  return h(
    "section",
    { class: "card hero", "aria-label": "Summary" },
    h("span", { class: "eyebrow" }, "Cumulative GWA"),
    h("strong", { class: "gwa" }, current.gwa === null ? "–" : current.gwa.toFixed(3)),
    h(
      "div",
      { class: "standing" },
      reached && !failed.length && waxSeal(reached.name),
      h("span", { class: "pill" }, honorsRange(current.gwa)),
    ),
    failed.length > 0 &&
      h("p", { class: "warn" }, `Honors warning: ${failed.map((s) => s.code || "a subject").join(", ")} has a failed or NC grade.`),
    scale,
    h(
      "div",
      { class: "stats" },
      stat("Graded units", String(current.units), `${left} remaining`),
      stat(
        "Need on remaining",
        need === null ? "–" : status === "secured" ? "Secured" : roundUp2(need),
        status === null
          ? "no units left"
          : status === "unreachable"
            ? `${data.target} is out of reach`
            : status === "secured"
              ? `your ${data.target} target`
              : `average to finish at ${data.target}`,
      ),
    ),
  );
}
