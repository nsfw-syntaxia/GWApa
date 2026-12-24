/* A styled, keyboard-accessible replacement for <select>. */
import { h, icon } from "./dom";

export interface Option {
  label: string;
  group?: string;
}

let made = 0;

export function dropdown(label: string, options: Option[], selected: number, focusKey: string, pick: (i: number) => void): HTMLElement {
  let active = selected;
  const uid = `dd${++made}`;
  const list = h("div", { class: "menu", role: "listbox", id: `${uid}-menu`, tabindex: -1, "aria-labelledby": `${uid}-label`, hidden: true });
  const items: HTMLElement[] = [];
  let group: HTMLElement | undefined;
  options.forEach((o, i) => {
    if (!group || o.group !== options[i - 1]?.group) {
      group = h("div", { role: "group", "aria-label": o.group ?? label }, o.group !== undefined && h("div", { class: "menu-head", "aria-hidden": "true" }, o.group));
      list.append(group);
    }
    const item = h(
      "div",
      { class: "option", role: "option", id: `${uid}-option-${i}`, "aria-selected": String(i === selected), onclick: () => choose(i) },
      o.label,
    );
    items.push(item);
    group!.append(item);
  });

  const button = h(
    "button",
    {
      type: "button",
      class: "picker",
      "data-key": focusKey,
      "aria-haspopup": "listbox",
      "aria-expanded": "false",
      "aria-controls": `${uid}-menu`,
      "aria-labelledby": `${uid}-label ${uid}-value`,
      onclick: () => open(list.hidden === true),
      onkeydown: (e) => {
        const key = (e as KeyboardEvent).key;
        if (key === "ArrowDown" || key === "ArrowUp") {
          e.preventDefault();
          open(true);
        }
      },
    },
    h("span", { id: `${uid}-value` }, h("strong", {}, options[selected]!.label), options[selected]!.group !== undefined && h("small", {}, options[selected]!.group)),
    icon("chevron"),
  );

  function mark(i: number) {
    items[active]?.classList.remove("active");
    active = Math.max(0, Math.min(items.length - 1, i));
    items[active]!.classList.add("active");
    items[active]!.scrollIntoView({ block: "nearest" });
    list.setAttribute("aria-activedescendant", `${uid}-option-${active}`);
  }
  function open(on: boolean) {
    list.hidden = !on;
    button.setAttribute("aria-expanded", String(on));
    if (on) {
      list.focus();
      mark(selected);
    }
  }
  function choose(i: number) {
    open(false);
    pick(i);
  }

  list.addEventListener("keydown", (e) => {
    const moves: Record<string, number> = { ArrowDown: active + 1, ArrowUp: active - 1, Home: 0, End: items.length - 1 };
    if (e.key in moves) {
      e.preventDefault();
      mark(moves[e.key]!);
    } else if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      choose(active);
    } else if (e.key === "Escape" || e.key === "Tab") {
      if (e.key === "Escape") e.preventDefault();
      open(false);
      button.focus();
    }
  });

  const root = h("div", { class: "dropdown" }, h("span", { class: "field-label", id: `${uid}-label` }, label), button, list);
  root.addEventListener("focusout", (e) => {
    if (!root.contains(e.relatedTarget as Node | null)) open(false);
  });
  return root;
}
