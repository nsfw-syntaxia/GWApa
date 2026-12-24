import { h } from "./dom";

/** The little row of choices inside Study and Play. */
export function subnav<T extends string>(label: string, items: readonly (readonly [T, string])[], current: T, pick: (id: T) => void): HTMLElement {
  return h(
    "nav",
    { class: "subnav", "aria-label": label },
    items.map(([id, name]) =>
      h("button", { type: "button", class: "small", "aria-pressed": String(id === current), "data-key": `sub-${id}`, onclick: () => pick(id) }, name),
    ),
  );
}
