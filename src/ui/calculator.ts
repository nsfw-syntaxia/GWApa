import {
  computeFinals,
  defaultScheme,
  gradeToPercent,
  isValidGrade,
  needStatus,
  partPercent,
  percentToGrade,
  roundUp2,
  toNumber,
} from "../calc";
import { clampPass } from "../data";
import type { Part, Scheme, Score, Subject } from "../types";
import type { App } from "./context";
import { confirmDialog } from "./dialog";
import { sticker } from "./stickers";
import { h, icon } from "./dom";
import { dropdown } from "./dropdown";

const tidy = (v: number) => Math.round(v * 100) / 100;

/** Grow a one-line textarea so long part names wrap and are never cut off. */
function fit(area: HTMLTextAreaElement): void {
  area.style.height = "auto";
  area.style.height = `${area.scrollHeight + 2}px`;
}

export function calculatorView(app: App): Node[] {
  const all = app.data.terms.flatMap((t) => t.subjects.map((s) => ({ s, term: t.name })));
  if (!all.length) {
    return [
      h(
        "section",
        { class: "card empty" },
        sticker("bunny"),
        h("h2", {}, "Nothing to calculate yet"),
        h("p", {}, "Add a term and a subject in Records, then come back to plan your finals."),
        h("div", { class: "actions center" }, h("button", { type: "button", class: "main", onclick: () => app.go("records") }, "Go to Records")),
      ),
    ];
  }

  const current = all.find((x) => x.s === app.pick) ?? all.find((x) => x.s.final === "" && !x.s.excl) ?? all[all.length - 1]!;
  const subject: Subject = current.s;
  app.pick = subject;
  // The default scheme is only stored on the subject once something is changed.
  const scheme: Scheme = subject.scheme ?? defaultScheme();

  const updaters: (() => void)[] = [];
  const update = () => updaters.forEach((f) => f());
  const changed = (touchesScheme = true) => {
    if (touchesScheme) subject.scheme = scheme;
    app.commit();
    update();
  };

  const answer = h("div", { class: "answer", "aria-live": "polite" });
  const warnings = h("div", { role: "status" });
  updaters.push(() => {
    const r = computeFinals(subject, scheme, app.data.pass);
    warnings.replaceChildren(
      ...[
        !r.midtermWeightsOk && `Midterm parts total ${tidy(r.midtermTotal)}%, not 100%.`,
        !r.finalWeightsOk && `Midterm share plus finals parts total ${tidy(r.finalTotal)}%, not 100%.`,
      ]
        .filter((m): m is string => !!m)
        .map((m) => h("p", { class: "warn" }, m)),
    );

    let head: string;
    let big = "–";
    let note: string;
    if (!r.finalWeightsOk) {
      head = "Check your weights";
      note = "Fix the totals and your answer will show up here.";
    } else if (!r.midterm) {
      head = "Waiting on your midterm";
      note = "Type the official midterm grade, or enter midterm scores for an estimate.";
    } else if (r.need !== null) {
      const status = needStatus(r.need);
      if (status === "unreachable") {
        head = "Not reachable with this goal";
        big = roundUp2(r.need);
        note = "That is above 5.0. Try a lower goal.";
      } else if (status === "secured") {
        head = "Goal already secured";
        big = "Secured";
        note = "Even the lowest grade on what's left keeps your goal.";
      } else {
        head = "Average needed on unfinished finals parts";
        big = roundUp2(r.need);
        note = `About ${Math.ceil(gradeToPercent(Number(big), app.data.pass) - 1e-7)}% raw score (estimated conversion).`;
      }
    } else {
      head = "Estimated final grade";
      big = r.projected === null ? "–" : r.projected.toFixed(2);
      note = "Every finals part is complete.";
    }

    const tags: string[] = [];
    if (r.midterm?.source === "estimate") {
      tags.push(`Midterm ESTIMATE ${r.midterm.grade.toFixed(2)} from your scores${r.midterm.allComplete ? "" : " so far"}`);
    }
    if (subject.final) tags.push(`Official final grade: ${subject.final}`);
    answer.replaceChildren(
      h("span", {}, head),
      h("strong", {}, big),
      h("small", {}, note),
      ...tags.map((t) => h("span", { class: "pill" }, t)),
    );
  });

  /* ---------- top inputs ---------- */
  const select = dropdown(
    "Subject",
    all.map((x) => ({ label: x.s.code || "(no code)", group: x.term })),
    all.indexOf(current),
    "pick",
    (i) => {
      app.pick = all[i]!.s;
      app.render("pick");
    },
  );

  const mid = h("input", {
    value: subject.mid,
    autocomplete: "off",
    placeholder: "not yet out",
    oninput: () => {
      const value = mid.value.trim().toUpperCase();
      if (!isValidGrade(value)) return;
      subject.mid = value;
      changed(false);
    },
    onblur: () => (mid.value = subject.mid),
  });
  const bounded = (value: number, min: number, max: number, set: (n: number) => void, get: () => number) => {
    const input = h("input", {
      type: "number",
      inputmode: "decimal",
      step: "any",
      min,
      max,
      value,
      oninput: () => {
        const n = toNumber(input.value);
        if (n !== null && n >= min && n <= max) set(n);
      },
      onblur: () => (input.value = String(get())),
    });
    return input;
  };
  const goal = bounded(subject.goal, 1, 5, (n) => ((subject.goal = n), changed(false)), () => subject.goal);
  const mw = bounded(scheme.mw, 0, 100, (n) => ((scheme.mw = n), changed()), () => scheme.mw);
  const pass = bounded(app.data.pass, 1, 99, (n) => ((app.data.pass = clampPass(n)), changed(false)), () => app.data.pass);

  /* ---------- parts ---------- */
  const partBox = (kind: "mid" | "fin", p: Part, i: number) => {
    const key = (k: string) => `${kind}-${i}-${k}`;
    const status = h("p", { class: "status" });
    const fill = h("span");
    updaters.push(() => {
      const pct = partPercent(p);
      fill.style.width = `${pct === null ? 0 : Math.max(0, Math.min(100, pct))}%`;
      status.textContent =
        pct === null
          ? p.complete
            ? "Marked complete, but there are no scores yet"
            : "No scores yet"
          : `${pct.toFixed(1)}%, about ${percentToGrade(pct, app.data.pass).toFixed(2)} (estimate)${p.complete ? "" : " · still in progress"}`;
    });

    const name = h("textarea", {
      class: "part-name",
      rows: 1,
      value: p.name,
      "data-key": key("name"),
      "aria-label": "Part name",
      onkeydown: (e) => (e as KeyboardEvent).key === "Enter" && e.preventDefault(),
      oninput: () => ((p.name = name.value.replace(/\n/g, " ")), fit(name), changed()),
    });
    const weight = h("input", {
      type: "number",
      inputmode: "decimal",
      min: 0,
      max: 100,
      step: "any",
      value: p.w,
      oninput: () => ((p.w = Math.max(0, toNumber(weight.value) ?? 0)), changed()),
    });

    const scoreRow = (score: Score, j: number) => {
      const who = score.name || `score ${j + 1}`;
      const num = (field: "got" | "of", label: string) => {
        const input = h("input", {
          type: "number",
          inputmode: "decimal",
          step: "any",
          min: 0,
          value: score[field],
          placeholder: label,
          "aria-label": `${p.name}, ${who}: ${label}`,
          oninput: () => ((score[field] = toNumber(input.value) ?? ""), changed()),
        });
        return input;
      };
      const label = h("input", {
        value: score.name,
        placeholder: `Quiz ${j + 1}`,
        "data-key": key(`score-${j}`),
        "aria-label": `${p.name}: name of score ${j + 1}`,
        oninput: () => ((score.name = label.value), changed()),
      });
      return h(
        "div",
        { class: "score" },
        label,
        num("got", "score"),
        h("span", { "aria-hidden": "true" }, "/"),
        num("of", "total"),
        h(
          "button",
          {
            type: "button",
            class: "icon quiet",
            "aria-label": `Remove ${who} from ${p.name}`,
            onclick: () => {
              p.scores.splice(j, 1);
              changed();
              app.render(key("add-score"));
            },
          },
          icon("close"),
        ),
      );
    };

    const done = h("input", {
      type: "checkbox",
      checked: p.complete === true,
      "data-key": key("done"),
      onchange: () => {
        if (done.checked) p.complete = true;
        else delete p.complete;
        changed();
      },
    });

    return h(
      "fieldset",
      { class: "part" },
      h("legend", { class: "sr" }, p.name || "Part"),
      h(
        "div",
        { class: "part-head" },
        name,
        h(
          "button",
          {
            type: "button",
            class: "icon quiet",
            "aria-label": `Remove part ${p.name}`,
            onclick: async () => {
              if (p.scores.length && !(await confirmDialog("Remove part?", `"${p.name}" and its scores will be removed.`, "Remove part"))) return;
              scheme[kind].splice(i, 1);
              changed();
              app.render(`${kind}-add-part`);
            },
          },
          icon("trash"),
        ),
      ),
      h("label", { class: "weight" }, "Weight", weight, h("span", { "aria-hidden": "true" }, "%")),
      p.scores.map(scoreRow),
      h("div", { class: "bar", "aria-hidden": "true" }, fill),
      status,
      h(
        "div",
        { class: "part-foot" },
        h(
          "button",
          {
            type: "button",
            class: "small",
            "data-key": key("add-score"),
            onclick: () => {
              p.scores.push({ name: "", got: "", of: "" });
              changed();
              app.render(key(`score-${p.scores.length - 1}`));
            },
          },
          icon("plus"),
          "Add score",
        ),
        h("label", { class: "check switch" }, done, "All scores in"),
      ),
    );
  };

  const partsCard = (kind: "mid" | "fin", title: string, hint: string) =>
    h(
      "section",
      { class: "card" },
      sticker(kind === "mid" ? "teacup" : "strawberry"),
      h("h2", {}, title),
      h("p", { class: "hint" }, hint),
      scheme[kind].map((p, i) => partBox(kind, p, i)),
      h(
        "button",
        {
          type: "button",
          class: "small",
          "data-key": `${kind}-add-part`,
          onclick: () => {
            scheme[kind].push({ name: "New part", w: 0, scores: [] });
            changed();
            app.render(`${kind}-${scheme[kind].length - 1}-name`);
          },
        },
        icon("plus"),
        "Add part",
      ),
    );

  const nodes = [
    h(
      "div",
      { class: "calc" },
      h(
        "div",
        { class: "calc-side" },
        h(
          "section",
          { class: "card hero" },
          sticker("bunny"),
          h("h2", {}, "Finals calculator"),
          select,
          h(
            "div",
            { class: "grid" },
            h("label", {}, "Official midterm", mid),
            h("label", {}, "Goal grade", goal),
            h("label", {}, "Midterm share %", mw),
            h("label", {}, "Passing % (= 3.0)", pass),
          ),
          warnings,
          answer,
          h(
            "p",
            { class: "hint" },
            "Percent-to-grade is an estimate, not a school rule: 0% = 1.0, the passing % = 3.0, 100% = 5.0. Scores are optional, and a finals part only counts once you mark all its scores in.",
          ),
        ),
      ),
      h(
        "div",
        { class: "calc-parts" },
        partsCard("mid", "Midterm parts", "Percent of the midterm grade. Used only when there is no official midterm."),
        partsCard("fin", "Finals parts", "Percent of the final grade, on top of the midterm's share."),
      ),
    ),
  ];
  update();
  // heights can only be measured once the view is on the page
  requestAnimationFrame(() => document.querySelectorAll<HTMLTextAreaElement>(".part-name").forEach(fit));
  return nodes;
}
