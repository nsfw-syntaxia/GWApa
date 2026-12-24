/* In-app dialogs built on <dialog>: focus trapping and Esc come for free. */
import { h, type Child } from "./dom";

function show(title: string, body: Child[], onClose: () => void): HTMLDialogElement {
  const dialog = h("dialog", { "aria-labelledby": "dialog-title" }, h("div", { class: "dialog-body" }, h("h2", { id: "dialog-title" }, title), ...body));
  dialog.addEventListener("close", () => {
    dialog.remove();
    onClose();
  });
  document.body.append(dialog);
  dialog.showModal();
  return dialog;
}

export function confirmDialog(title: string, message: string, action: string): Promise<boolean> {
  return new Promise((resolve) => {
    let ok = false;
    const dialog: HTMLDialogElement = show(
      title,
      [
        h("p", {}, message),
        h(
          "div",
          { class: "actions" },
          h("button", { type: "button", class: "main", onclick: () => ((ok = true), dialog.close()) }, action),
          h("button", { type: "button", autofocus: true, onclick: () => dialog.close() }, "Cancel"),
        ),
      ],
      () => resolve(ok),
    );
  });
}

/** `save` returns an error message to keep the dialog open. */
export function formDialog(
  title: string,
  fields: Child[],
  save: (form: FormData) => string | void,
  onClose: () => void,
  extra?: { label: string; run: () => void },
): void {
  const error = h("p", { class: "error", role: "alert" });
  const form = h(
    "form",
    {
      novalidate: true,
      onsubmit: (e) => {
        e.preventDefault();
        const message = save(new FormData(form));
        if (message) error.textContent = message;
        else dialog.close();
      },
    },
    ...fields,
    error,
    h(
      "div",
      { class: "actions" },
      h("button", { type: "submit", class: "main" }, "Save"),
      h("button", { type: "button", onclick: () => dialog.close() }, "Cancel"),
      extra && h("button", { type: "button", class: "danger", onclick: () => (dialog.close(), extra.run()) }, extra.label),
    ),
  );
  const dialog: HTMLDialogElement = show(title, [form], onClose);
}

/** For settings that apply as soon as they're picked. */
export function formlessDialog(title: string, body: Child[], focusKey?: string): void {
  const dialog: HTMLDialogElement = show(
    title,
    [...body, h("div", { class: "actions" }, h("button", { type: "button", class: "main", onclick: () => dialog.close() }, "Done"))],
    () => document.querySelector<HTMLElement>(focusKey ? `[data-key="${focusKey}"]` : "#colors")?.focus(),
  );
}
