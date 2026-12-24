/* Study space: timer, to-do, schedule, flashcards, sounds. The sticker book sits under the timer. */
import { DAYS, dueLabel } from "../study/model";
import { store } from "../study/store";
import { bookView } from "./book";
import { cardsView } from "./cards";
import type { App } from "./context";
import { countdownView } from "./countdown";
import { h, icon } from "./dom";
import { datePicker } from "./datepicker";
import { dropdown } from "./dropdown";
import { soundsView } from "./soundsView";
import { subnav } from "./subnav";
import { timerView } from "./timerView";
import { weekView } from "./weekView";

const SECTIONS = [["timer", "Timer"], ["todo", "To-do"], ["schedule", "Schedule"], ["cards", "Flashcards"], ["sounds", "Sounds"]] as const;
type Section = (typeof SECTIONS)[number][0];
let section: Section = "timer";

export function studyView(app: App): Node[] {
  const draw: Record<Section, (app: App) => Node[]> = { timer: (a) => [...timerView(a), ...bookView(a)], todo: todoView, schedule: scheduleView, cards: cardsView, sounds: soundsView };
  return [
    subnav("Study space", SECTIONS, section, (id) => {
      section = id;
      app.render(`sub-${id}`);
    }),
    ...draw[section](app),
  ];
}

function todoView(app: App): Node[] {
  const text = h("input", { "data-key": "todo-text", placeholder: "Finish lab report", maxlength: 500 });
  const due = datePicker("Deadline");
  const exam = h("input", { type: "checkbox" });
  const error = h("p", { class: "error", role: "alert" });
  const form = h(
    "form",
    {
      onsubmit: (e) => {
        e.preventDefault();
        if (!text.value.trim()) return text.focus();
        if (exam.checked && !due.value()) return void (error.textContent = "Pick the exam date.");
        store.data.todos.push({ text: text.value.trim(), due: due.value(), done: false, ...(exam.checked && { exam: true }) });
        store.save();
        app.render("todo-text");
      },
    },
    h("label", {}, "What needs doing?", text),
    due.node,
    h("label", { class: "check" }, exam, "This is an exam"),
    error,
    h("button", { type: "submit", class: "main" }, icon("plus"), "Add"),
  );

  const today = new Date();
  // unfinished first, nearest deadline on top, undated last
  const items = [...store.data.todos].sort((a, b) => Number(a.done) - Number(b.done) || (a.due || "9999").localeCompare(b.due || "9999"));
  return [
    countdownView(app),
    h("div", { class: "pair" },
    h("section", { class: "card stack" }, h("h2", {}, "To-do and deadlines"), form),
    h(
      "section",
      { class: "card" },
      h("h2", {}, "Your list"),
      items.length
        ? h(
            "ul",
            { class: "plain" },
            items.map((t, i) => {
              const label = dueLabel(t.due, today);
              const box = h("input", {
                type: "checkbox",
                checked: t.done,
                "data-key": `todo-${i}`,
                onchange: () => {
                  t.done = box.checked;
                  store.save();
                  app.render("todo-text");
                },
              });
              return h(
                "li",
                { class: t.done ? "done" : "" },
                h("label", { class: "check" }, box, h("span", {}, t.text, h("small", { class: /late|today|tomorrow/.test(label) && !t.done ? "urgent" : "" }, t.exam ? `exam · ${label}` : label))),
                h(
                  "button",
                  {
                    type: "button",
                    class: "icon quiet",
                    "aria-label": `Delete ${t.text}`,
                    onclick: () => {
                      store.data.todos.splice(store.data.todos.indexOf(t), 1);
                      store.save();
                      app.render("todo-text");
                    },
                  },
                  icon("trash"),
                ),
              );
            }),
          )
        : h("p", { class: "hint" }, "Nothing on your list. Enjoy the calm."),
    )),
  ];
}

const TIMES = Array.from({ length: 31 }, (_, i) => `${String(7 + Math.floor(i / 2)).padStart(2, "0")}:${i % 2 ? "30" : "00"}`);
let draft = { day: 0, start: 1, end: 4 };

function scheduleView(app: App): Node[] {
  const code = h("input", { "data-key": "class-code", placeholder: "Subject code", maxlength: 40 });
  const room = h("input", { "data-key": "class-room", placeholder: "Room (optional)", maxlength: 40 });
  const error = h("p", { class: "error", role: "alert" });
  const choose = (label: string, key: keyof typeof draft, options: readonly string[]) => {
    const node: HTMLElement = dropdown(label, options.map((o) => ({ label: o })), draft[key], `class-${key}`, (i) => {
      draft = { ...draft, [key]: i };
      // swap just this control, so what is typed in the boxes stays
      const next = choose(label, key, options);
      node.replaceWith(next);
      next.querySelector("button")!.focus();
    });
    return node;
  };
  const form = h(
    "form",
    {
      onsubmit: (e) => {
        e.preventDefault();
        if (!code.value.trim()) return void (error.textContent = "Add a subject code.");
        if (draft.end <= draft.start) return void (error.textContent = "The class should end after it starts.");
        store.data.classes.push({ code: code.value.trim(), room: room.value.trim(), day: draft.day, start: TIMES[draft.start]!, end: TIMES[draft.end]! });
        store.save();
        app.render("class-code");
      },
    },
    h("label", {}, "Subject", code),
    h("label", {}, "Room", room),
    choose("Day", "day", DAYS),
    h("div", { class: "grid" }, choose("Starts", "start", TIMES), choose("Ends", "end", TIMES)),
    error,
    h("button", { type: "submit", class: "main" }, icon("plus"), "Add class"),
  );

  const pickSlot = (day: number, hour: number) => {
    const start = Math.max(0, Math.min(TIMES.length - 3, (hour - 7) * 2));
    draft = { day, start, end: start + 2 };
    app.render("class-code");
  };
  return [
    h(
      "section",
      { class: "card cal-card" },
      h("h2", {}, "Your week"),
      weekView(app, pickSlot),
      h("p", { class: "hint" }, "Tap an empty spot to start a class there, or tap a class to remove it."),
    ),
    h("section", { class: "card stack" }, h("h2", {}, "Add a class"), form),
  ];
}
