/* A small calendar in place of the browser's date box. */
import { h, icon } from "./dom";

const pad = (n: number) => String(n).padStart(2, "0");

export function datePicker(label: string): { node: HTMLElement; value: () => string } {
  let chosen = "";
  const now = new Date();
  let month = new Date(now.getFullYear(), now.getMonth(), 1);
  const panel = h("div", { class: "calendar", role: "group", "aria-label": `${label} calendar`, hidden: true });
  const button = h("button", { type: "button", class: "picker", "aria-expanded": "false", onclick: () => open(panel.hidden === true) });
  const show = () => {
    button.replaceChildren(h("span", {}, chosen ? new Date(`${chosen}T00:00`).toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" }) : "no date"), icon("chevron"));
    button.setAttribute("aria-label", `${label}: ${chosen || "no date"}`);
  };
  function open(on: boolean) {
    panel.hidden = !on;
    button.setAttribute("aria-expanded", String(on));
    if (!on) return document.removeEventListener("pointerdown", outside, true);
    document.addEventListener("pointerdown", outside, true);
    draw();
  }
  function outside(e: Event) {
    if (!node.contains(e.target as Node)) open(false);
  }
  const pick = (value: string) => {
    chosen = value;
    show();
    open(false);
    button.focus();
  };
  function draw(focus?: string) {
    const y = month.getFullYear();
    const m = month.getMonth();
    const turn = (by: number, key: string) => () => {
      month = new Date(y, m + by, 1);
      draw(key);
    };
    const blanks = (month.getDay() + 6) % 7;
    const days = new Date(y, m + 1, 0).getDate();
    panel.replaceChildren(
      h(
        "div",
        { class: "calendar-head" },
        h("button", { type: "button", class: "small prev", "aria-label": "Previous month", onclick: turn(-1, ".prev") }, icon("chevron")),
        h("strong", { "aria-live": "polite" }, month.toLocaleDateString(undefined, { month: "long", year: "numeric" })),
        h("button", { type: "button", class: "small next", "aria-label": "Next month", onclick: turn(1, ".next") }, icon("chevron")),
      ),
      h(
        "div",
        { class: "calendar-grid" },
        ["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"].map((d) => h("span", { class: "dow", "aria-hidden": "true" }, d)),
        Array.from({ length: blanks }, () => h("span")),
        Array.from({ length: days }, (_, i) => {
          const value = `${y}-${pad(m + 1)}-${pad(i + 1)}`;
          return h("button", { type: "button", class: "day", "aria-label": value, "aria-pressed": String(value === chosen), onclick: () => pick(value) }, i + 1);
        }),
      ),
      h("button", { type: "button", class: "small", onclick: () => pick("") }, "No date"),
    );
    if (focus) panel.querySelector<HTMLElement>(focus)?.focus();
  }
  const node = h("div", { class: "dropdown" }, h("span", { class: "field-label" }, label), button, panel);
  node.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !panel.hidden) {
      open(false);
      button.focus();
    }
  });
  node.addEventListener("focusout", (e) => {
    if (e.relatedTarget && !node.contains(e.relatedTarget as Node)) open(false);
  });
  show();
  return { node, value: () => chosen };
}
