import { h } from "./dom";

export function toast(message: string): void {
  const el = h("div", { class: "toast", role: "status" }, message);
  document.body.append(el);
  window.setTimeout(() => el.remove(), 6000);
}
