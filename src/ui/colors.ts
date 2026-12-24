import { PATTERNS, PRESETS, applyAccent, applyPattern, loadAccent, loadPattern, readableAccent, saveAccent, savePattern } from "../theme";
import { formlessDialog } from "./dialog";
import { h } from "./dom";

export function openColors(): void {
  let current = loadAccent();
  const note = h("p", { class: "hint", role: "status" });
  const set = (color: string) => {
    current = readableAccent(color);
    applyAccent(current);
    saveAccent(current);
    note.textContent = current === color.toLowerCase() ? "" : "Deepened a little so the words stay readable.";
  };

  const custom = h("input", {
    type: "color",
    value: current,
    "aria-label": "Your own colour",
    oninput: () => {
      set(custom.value);
      for (const radio of radios) radio.checked = false;
    },
  });
  const radios = PRESETS.map((p) =>
    h("input", { type: "radio", name: "accent", checked: p.color === current, onchange: () => ((custom.value = p.color), set(p.color)) }),
  );

  const pattern = loadPattern();
  const patterns = h(
    "fieldset",
    { class: "patterns" },
    h("legend", {}, "Background"),
    PATTERNS.map((p) =>
      h(
        "label",
        {},
        h("input", { type: "radio", name: "pattern", checked: p.id === pattern, onchange: () => (applyPattern(p.id), savePattern(p.id)) }),
        h("span", {}, p.name),
      ),
    ),
  );

  formlessDialog("Make it yours", [
    h(
      "div",
      { class: "swatches" },
      PRESETS.map((p, i) => h("label", {}, radios[i], h("span", { class: "swatch", style: `--swatch:${p.color}` }), p.name)),
      h("label", {}, custom, "Your own"),
    ),
    note,
    patterns,
  ]);
}
