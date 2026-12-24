/* Tiny DOM builder. Strings become text nodes, so user data is never parsed as HTML. */
export type Child = Node | string | number | false | null | undefined;
type Attrs = Record<string, string | number | boolean | ((e: Event) => void) | undefined>;

export function h<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  attrs: Attrs = {},
  ...children: (Child | Child[])[]
): HTMLElementTagNameMap[K] {
  const el = document.createElement(tag);
  let value: string | undefined;
  for (const [key, v] of Object.entries(attrs)) {
    if (v === undefined || v === false) continue;
    if (typeof v === "function") el.addEventListener(key.slice(2), v);
    else if (key === "value") value = String(v);
    else el.setAttribute(key, v === true ? "" : String(v));
  }
  for (const c of children.flat()) {
    if (c === null || c === undefined || c === false) continue;
    el.append(typeof c === "number" ? String(c) : c);
  }
  // after children, so a <select> already has its options
  if (value !== undefined) (el as HTMLInputElement).value = value;
  return el;
}

/* Icons drawn for this app. Constant markup; colours come from CSS (--soft, --core). */
const bow = (x: number, y: number) =>
  `<path transform="translate(${x} ${y})" d="M0 0C-2-3-6-3-5.500 0S-2 3 0 0zM0 0C2-3 6-3 5.500 0S2 3 0 0zM-.500 1l-2 3.500M.500 1l2 3.500" fill="var(--soft)"/>`;
const petals = [0, 72, 144, 216, 288].map((a) => `<ellipse cx="12" cy="6.500" rx="3.600" ry="4.600" transform="rotate(${a} 12 12)"/>`).join("");

const ICONS = {
  plus: `<g fill="var(--soft)">${petals}</g><circle cx="12" cy="12" r="4.400" fill="var(--core)"/><path d="M12 10v4M10 12h4"/>`,
  edit: `<path d="M20.500 3C12 4 7 9 6.500 17c8-.500 13-5 14-14z" fill="var(--soft)"/><path d="M3.500 21L15 9M9 13.500h4M12 10.500h4"/>`,
  trash: `<path d="M5.500 9h13l-1.500 12h-10z" fill="var(--soft)"/><path d="M4 9h16M9.500 12.500l.500 5M14.500 12.500l-.500 5"/>${bow(12, 5)}`,
  image: `<rect x="3" y="6" width="18" height="15" rx="3" fill="var(--soft)"/><path d="M5.500 18.500l4.500-5 3.500 3.500 2-2 3 3.500"/><circle cx="16.500" cy="10.500" r="1.200"/>${bow(8, 5)}`,
  close: `<circle cx="12" cy="12" r="9.500" fill="var(--soft)" stroke-dasharray="1.500 2.700"/><path d="M9 9l6 6M15 9l-6 6"/>`,
  back: `<rect x="4" y="4" width="7" height="7" rx="2.200" fill="var(--soft)"/><rect x="13" y="4" width="7" height="7" rx="2.200" fill="var(--soft)"/><rect x="4" y="13" width="7" height="7" rx="2.200" fill="var(--soft)"/><rect x="13" y="13" width="7" height="7" rx="2.200" fill="var(--soft)"/>`,
  check: `<path d="M4 12.500l5.500 5.500L20 6.500" stroke-width="2.300"/>`,
  cross: `<path d="M6 6l12 12M18 6L6 18" stroke-width="2.300"/>`,
  chevron: `<path d="M6 9.500l6 6 6-6"/>`,
  play: `<path d="M8 5.500c0-1.500 1.300-2 2.500-1.300l9 6c1.200.800 1.200 2.800 0 3.600l-9 6c-1.200.700-2.500.200-2.500-1.300z" fill="var(--soft)"/>`,
  pause: `<rect x="5.500" y="4.500" width="5" height="15" rx="2.500" fill="var(--soft)"/><rect x="13.500" y="4.500" width="5" height="15" rx="2.500" fill="var(--soft)"/>`,
  again: `<path d="M19.500 12a7.500 7.500 0 1 1-2.400-5.500"/><path d="M18 2.500v4.500h-4.500"/><circle cx="12" cy="12" r="2.200" fill="var(--soft)"/>`,
  skip: `<path d="M5 6.500c0-1.300 1.100-1.800 2.100-1.100l7.500 5.300c.9.600.9 2 0 2.600l-7.500 5.300c-1 .7-2.100.2-2.100-1.100z" fill="var(--soft)"/><path d="M18.500 5.500v13"/>`,
  eraser: `<g transform="rotate(-40 12 12)"><rect x="1.500" y="7.500" width="21" height="10" rx="3" fill="var(--soft)"/><path d="M9.500 7.500h10a3 3 0 0 1 3 3v4a3 3 0 0 1-3 3h-10z" fill="none"/><path d="M13 7.500v10M16 7.500v10"/><g transform="translate(9.500 12.500) scale(0.750)">${bow(0, 0)}</g></g><path d="M11 22h10" stroke-dasharray="1.500 2.700"/>`,
};

export function icon(name: keyof typeof ICONS): Node {
  const source = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" class="i i-${name}" aria-hidden="true">${ICONS[name]}</svg>`;
  return document.importNode(new DOMParser().parseFromString(source, "image/svg+xml").documentElement, true);
}

/** A round button that shows only an icon; the label is read aloud and shown on hover. */
export function iconButton(name: keyof typeof ICONS, label: string, attrs: Attrs = {}): HTMLButtonElement {
  return h("button", { type: "button", "aria-label": label, title: label, ...attrs, class: `round ${attrs.class ?? ""}`.trim() }, icon(name));
}

export function setIcon(button: HTMLButtonElement, name: keyof typeof ICONS, label: string): void {
  if (button.getAttribute("aria-label") === label) return;
  button.setAttribute("aria-label", label);
  button.title = label;
  button.replaceChildren(icon(name));
}
