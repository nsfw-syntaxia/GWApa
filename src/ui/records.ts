import { DEFAULT_GOAL, SEMESTERS, computeGwa, groupByYear, isValidGrade, toNumber } from "../calc";
import type { Subject, Term } from "../types";
import type { App } from "./context";
import { confirmDialog, formDialog } from "./dialog";
import { sticker } from "./stickers";
import { h, icon } from "./dom";
import { importButton } from "./backup";
import { openGradeCard } from "./gradecard";
import { summary } from "./summary";

export function recordsView(app: App): Node[] {
  const { terms } = app.data;
  if (!terms.length) {
    return [
      h(
        "section",
        { class: "card empty" },
        sticker("bunny"),
        h("h2", {}, "Your diary is still blank"),
        h("p", {}, "Start your first term, or bring back a backup you saved before."),
        h(
          "div",
          { class: "actions center" },
          h("button", { type: "button", class: "main", "data-key": "add-term", onclick: () => addTerm(app) }, icon("plus"), "Add a term"),
          importButton(app),
        ),
      ),
    ];
  }
  return [
    summary(app.data),
    ...groupByYear(terms).map((group) =>
      h(
        "section",
        { class: "year" },
        h("h2", { class: "divider" }, group.year ? `Academic Year ${group.year}` : "Other terms"),
        h("div", { class: "terms" }, group.terms.map((t) => termCard(app, t))),
      ),
    ),
    h(
      "div",
      { class: "actions center" },
      h("button", { type: "button", class: "main", "data-key": "add-term", onclick: () => addTerm(app) }, icon("plus"), "Add a term"),
    ),
  ];
}

/** The term name without its academic year, which the group heading already shows. */
function shortName(name: string): string {
  const rest = name
    .replace(/(\b(A\.?Y\.?|S\.?Y\.?|Academic Year|School Year)\s*)?\b20\d{2}\s*[-–—/]\s*(20\d{2}|\d{2})\b/i, "")
    .replace(/^[\s·•,|:\-–—]+|[\s·•,|:\-–—]+$/g, "");
  return rest || name;
}

function termCard(app: App, term: Term): HTMLElement {
  const index = app.data.terms.indexOf(term);
  const key = (k: string) => `${k}-${index}`;
  const { gwa } = computeGwa(term.subjects);
  const units = term.subjects.reduce((sum, s) => sum + s.units, 0);

  const table = h(
    "table",
    { class: "records" },
    h("caption", { class: "sr" }, term.name),
    h(
      "thead",
      {},
      h(
        "tr",
        {},
        h("th", { scope: "col" }, "Code / Description"),
        h("th", { scope: "col" }, "Units"),
        h("th", { scope: "col" }, h("abbr", { title: "Midterm" }, "Mid")),
        h("th", { scope: "col" }, "Final"),
        h("th", { scope: "col" }, h("span", { class: "sr" }, "Edit")),
      ),
    ),
    h(
      "tbody",
      {},
      term.subjects.map((s, i) =>
        h(
          "tr",
          {},
          h(
            "th",
            { scope: "row" },
            h("span", { class: "code" }, s.code || "(no code)"),
            s.excl && h("span", { class: "pill" }, "not in GWA"),
            h("small", {}, s.desc),
            s.note && h("details", { class: "note" }, h("summary", {}, "Diary note"), h("p", { class: "lined" }, s.note)),
          ),
          h("td", {}, s.units),
          h("td", {}, s.mid || "–"),
          h("td", { class: "final" }, s.final || "–"),
          h(
            "td",
            {},
            h(
              "button",
              {
                type: "button",
                class: "icon quiet",
                "data-key": key(`edit-${i}`),
                "aria-label": `Edit ${s.code || "subject"}`,
                onclick: () => editSubject(app, term, s, key(`edit-${i}`)),
              },
              icon("edit"),
            ),
          ),
        ),
      ),
    ),
  );

  const tool = (name: "edit" | "trash" | "image", label: string, k: string, run: () => void) =>
    h("button", { type: "button", class: "icon quiet", "data-key": key(k), "aria-label": label, onclick: run }, icon(name));

  return h(
    "article",
    { class: "card term" },
    sticker((["cherries", "rose", "strawberry", "teacup"] as const)[index % 4]!),
    h(
      "header",
      { class: "term-head" },
      h("h3", {}, shortName(term.name)),
      tool("image", "Make a grade card", "card", () => openGradeCard(term, key("card"))),
      tool("edit", "Rename term", "rename", () => renameTerm(app, term, key("rename"))),
      tool("trash", "Delete term", "delete", () => deleteTerm(app, term, key("delete"))),
    ),
    term.subjects.length ? table : h("p", { class: "hint center-text" }, "No subjects here yet. Add your first one."),
    h(
      "footer",
      { class: "term-foot" },
      h("button", { type: "button", class: "small", "data-key": key("add-sub"), onclick: () => editSubject(app, term, null, key("add-sub")) }, icon("plus"), "Add subject"),
      h(
        "dl",
        { class: "totals" },
        h("div", {}, h("dt", {}, "Units"), h("dd", {}, units)),
        h("div", {}, h("dt", {}, "Term GWA"), h("dd", {}, gwa === null ? "–" : gwa.toFixed(3))),
      ),
    ),
  );
}

/* ---------- dialogs ---------- */

const field = (label: string, name: string, value: string | number, attrs: Record<string, string> = {}) =>
  h("label", {}, label, h("input", { name, value, autocomplete: "off", ...attrs }));

function addTerm(app: App): void {
  const now = new Date();
  const start = now.getMonth() >= 6 ? now.getFullYear() : now.getFullYear() - 1;
  formDialog(
    "New term",
    [
      field("Academic year starts in", "year", start, { type: "number", min: "2000", max: "2099", inputmode: "numeric" }),
      h(
        "fieldset",
        { class: "segments" },
        h("legend", {}, "Semester"),
        SEMESTERS.map((s, i) =>
          h("label", {}, h("input", { type: "radio", name: "sem", value: s, checked: i === 0 }), h("span", {}, s.replace(" Semester", " Sem"))),
        ),
      ),
    ],
    (form) => {
      const year = Number(form.get("year"));
      if (!Number.isInteger(year) || year < 2000 || year > 2099) return "Enter a year between 2000 and 2099.";
      app.data.terms.push({ name: `AY ${year}-${year + 1} · ${String(form.get("sem"))}`, subjects: [] });
      app.commit();
    },
    () => app.render("add-term"),
  );
}

function renameTerm(app: App, term: Term, focusKey: string): void {
  formDialog(
    "Rename term",
    [field("Term name", "name", term.name)],
    (form) => {
      const name = String(form.get("name")).trim();
      if (!name) return "Give the term a name.";
      term.name = name;
      app.commit();
    },
    () => app.render(focusKey),
  );
}

async function deleteTerm(app: App, term: Term, focusKey: string): Promise<void> {
  const count = term.subjects.length;
  const ok = await confirmDialog("Delete term?", `"${term.name}" and its ${count} subject${count === 1 ? "" : "s"} will be removed.`, "Delete term");
  if (ok) {
    app.data.terms.splice(app.data.terms.indexOf(term), 1);
    if (app.pick && term.subjects.includes(app.pick)) app.pick = null;
    app.commit();
  }
  app.render(ok ? "add-term" : focusKey);
}

function editSubject(app: App, term: Term, subject: Subject | null, focusKey: string): void {
  const s: Subject = subject ?? { code: "", desc: "", units: 3, mid: "", final: "", excl: false, goal: DEFAULT_GOAL };
  const grade = { inputmode: "text", placeholder: "not yet out" };
  let removed = false;
  formDialog(
    subject ? "Edit subject" : "New subject",
    [
      field("Code", "code", s.code),
      field("Description", "desc", s.desc),
      h(
        "div",
        { class: "grid" },
        field("Units", "units", s.units, { type: "number", min: "0", step: "any", inputmode: "decimal" }),
        field("Goal final grade", "goal", s.goal, { type: "number", min: "1", max: "5", step: "any", inputmode: "decimal" }),
        field("Midterm grade", "mid", s.mid, grade),
        field("Final grade", "final", s.final, grade),
      ),
      h("label", { class: "check" }, h("input", { type: "checkbox", name: "excl", checked: s.excl }), "Leave out of GWA (NSTP)"),
      h("label", {}, "Diary note", h("textarea", { name: "note", class: "lined", rows: 3, maxlength: 1000, value: s.note ?? "", placeholder: "Dear diary..." })),
    ],
    (form) => {
      const get = (name: string) => String(form.get(name) ?? "").trim();
      const code = get("code");
      const units = toNumber(get("units"));
      const goal = toNumber(get("goal"));
      const mid = get("mid").toUpperCase();
      const final = get("final").toUpperCase();
      if (!code) return "Add a subject code.";
      if (units === null || units < 0) return "Units must be zero or more.";
      if (goal === null || goal < 1 || goal > 5) return "Goal must be between 1.0 and 5.0.";
      // only check grades that were edited, so odd imported values don't block other changes
      const bad = [["Midterm", mid, s.mid], ["Final", final, s.final]].find(([, now, was]) => now !== was && !isValidGrade(now!));
      if (bad) return `${bad[0]} must be 1.0 to 5.0, a mark like INC, or blank.`;
      Object.assign(s, { code, desc: get("desc"), units, goal, mid, final, excl: form.has("excl") });
      const note = get("note");
      if (note) s.note = note;
      else delete s.note;
      if (!subject) term.subjects.push(s);
      app.commit();
    },
    () => {
      if (!removed) app.render(focusKey);
    },
    subject
      ? {
          label: "Delete",
          run: async () => {
            removed = true;
            const ok = await confirmDialog("Delete subject?", `"${s.code}" and its scores will be removed.`, "Delete subject");
            if (ok) {
              term.subjects.splice(term.subjects.indexOf(s), 1);
              if (app.pick === s) app.pick = null;
              app.commit();
            }
            app.render(ok ? "add-term" : focusKey);
          },
        }
      : undefined,
  );
}
