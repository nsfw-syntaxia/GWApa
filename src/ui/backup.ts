import { emptyData, parseBackup } from "../data";
import { markSaved } from "../reminder";
import { emptyExtras, hasExtras, parseExtras } from "../study/model";
import { store } from "../study/store";
import type { App } from "./context";
import { confirmDialog } from "./dialog";
import { sticker } from "./stickers";
import { h } from "./dom";

const MAX_BYTES = 2_000_000;

export function importButton(app: App): HTMLElement {
  const message = h("p", { class: "error", role: "alert" });
  const input = h("input", {
    type: "file",
    accept: ".json,application/json",
    hidden: true,
    onchange: async () => {
      const file = input.files?.[0];
      input.value = "";
      if (!file) return;
      try {
        if (file.size > MAX_BYTES) throw new Error("That file is too big to be a GWApa backup.");
        const json = await file.text();
        const next = parseBackup(json);
        // study space and games travel as an optional extra; older backups leave them alone
        const extras = (JSON.parse(json.replace(/^\uFEFF/, "")) as { extras?: unknown }).extras;
        if (app.data.terms.length && !(await confirmDialog("Replace your data?", "Everything here now will be replaced by the backup.", "Replace"))) return;
        if (extras !== undefined) store.replace(parseExtras(extras));
        app.replace(next);
      } catch (e) {
        message.textContent = `Couldn't import. ${e instanceof Error ? e.message : ""}`;
      }
    },
  });
  return h(
    "div",
    { class: "import" },
    h("button", { type: "button", "data-key": "import", onclick: () => input.click() }, "Import backup"),
    input,
    message,
  );
}

export function download(app: App): void {
  const url = URL.createObjectURL(new Blob([JSON.stringify(hasExtras(store.data) ? { ...app.data, extras: store.data } : app.data, null, 2)], { type: "application/json" }));
  const link = h("a", { href: url, download: `gwapa-backup-${new Date().toLocaleDateString("en-CA")}.json` });
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  markSaved();
}

export function backupView(app: App): Node[] {
  const cards = [
    h(
      "section",
      { class: "card" },
      sticker("letter"),
      h("h2", {}, "Keep it safe"),
      h("p", {}, "Your grades live only in this browser. Clearing site data erases them, so export a backup after every change you care about."),
      h(
        "div",
        { class: "actions" },
        h("button", { type: "button", class: "main", onclick: () => download(app) }, "Export backup"),
        importButton(app),
      ),
      h("p", { class: "hint" }, "Importing replaces what is here."),
    ),
    h(
      "section",
      { class: "card" },
      sticker("teacup"),
      h("h2", {}, "Start over"),
      h("p", {}, "Remove every term, subject and score from this browser."),
      h(
        "button",
        {
          type: "button",
          class: "danger",
          "data-key": "erase",
          onclick: async () => {
            if (await confirmDialog("Erase everything?", "Grades, study space and game progress all go. This can't be undone unless you have a backup.", "Erase")) {
              store.replace(emptyExtras());
              app.replace(emptyData());
            } else app.render("erase");
          },
        },
        "Erase everything",
      ),
    ),
  ];
  return [h("div", { class: "columns" }, cards)];
}
