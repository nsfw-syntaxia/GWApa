import "@fontsource/parisienne/latin-400.css";
import "@fontsource/playfair-display/latin-600.css";
import "@fontsource/quicksand/latin-500.css";
import "@fontsource/quicksand/latin-700.css";
import "./style.css";
import "./extras.css";
import { loadBackupState, markDirty, markSaved, needsBackup, saveBackupState, snooze } from "./reminder";
import { load, save } from "./storage";
import { startClock } from "./study/timer";
import { backupView, download } from "./ui/backup";
import { calculatorView } from "./ui/calculator";
import { applyAccent, applyPattern, loadAccent, loadPattern } from "./theme";
import { openColors } from "./ui/colors";
import type { App, View } from "./ui/context";
import { h } from "./ui/dom";
import { honorsView } from "./ui/honors";
import { playView } from "./ui/play";
import { studyView } from "./ui/study";
import { lace } from "./ui/lace";
import { sticker } from "./ui/stickers";
import { recordsView } from "./ui/records";

const views: { id: View; label: string; draw: (app: App) => Node[] }[] = [
  { id: "records", label: "Records", draw: recordsView },
  { id: "calc", label: "Calculator", draw: calculatorView },
  { id: "honors", label: "Honors", draw: honorsView },
  { id: "study", label: "Study", draw: studyView },
  { id: "play", label: "Play", draw: playView },
  { id: "backup", label: "Backup", draw: backupView },
];

const tabs = document.querySelector<HTMLElement>("#tabs")!;
const panel = document.querySelector<HTMLElement>("#app")!;
const notice = document.querySelector<HTMLElement>("#notice")!;

const warn = (message: string) => {
  notice.textContent = message;
  notice.hidden = false;
};

applyAccent(loadAccent());
applyPattern(loadPattern());
document.querySelector(".wrap > header")!.append(sticker("cherries", "head-left"), sticker("bunny", "head-right"), lace());
const shelf = document.querySelector("#shelf")!;
shelf.append(...(["swan", "cupcake", "bear", "perfume", "kitten"] as const).map((name) => sticker(name)));
shelf.after(lace());
document.body.append(...(["daisy", "swan", "locket", "kitten", "book", "bear"] as const).map((name, i) => sticker(name, `side s${i}`)));
const CORNERS = ["daisy", "kitten", "locket", "book", "swan", "perfume", "cupcake", "bear"] as const;
document.querySelector("#colors")!.addEventListener("click", openColors);

const reminder = document.querySelector<HTMLElement>("#reminder")!;
document.querySelector("#remind-export")!.addEventListener("click", () => {
  download(app);
  reminder.hidden = true;
});
document.querySelector("#remind-later")!.addEventListener("click", () => {
  saveBackupState(snooze(loadBackupState(), Date.now()));
  reminder.hidden = true;
});

const loaded = load();
if (loaded.warning) warn(loaded.warning);
let view: View = "records";

let leaving: (() => void)[] = [];

const app: App = {
  data: loaded.data,
  pick: null,
  commit() {
    saveBackupState(markDirty(loadBackupState(), Date.now()));
    if (!save(app.data)) warn("This browser won't save your changes. Export a backup now.");
  },
  onLeave(stop) {
    leaving.push(stop);
  },
  render(focusKey) {
    leaving.forEach((stop) => stop());
    leaving = [];
    const scroll = window.scrollY;
    for (const tab of tabButtons) {
      const on = tab.dataset.view === view;
      tab.setAttribute("aria-selected", String(on));
      tab.tabIndex = on ? 0 : -1;
    }
    panel.setAttribute("aria-labelledby", `tab-${view}`);
    reminder.hidden = !app.data.terms.length || !needsBackup(loadBackupState(), Date.now());
    panel.replaceChildren(...views.find((v) => v.id === view)!.draw(app));
    panel.querySelectorAll(".card:not(.empty)").forEach((card, i) => card.append(sticker(CORNERS[i % CORNERS.length]!, "corner")));
    window.scrollTo(0, scroll);
    if (focusKey) panel.querySelector<HTMLElement>(`[data-key="${focusKey}"]`)?.focus();
  },
  go(next) {
    view = next;
    app.render();
    window.scrollTo(0, 0);
  },
  replace(data) {
    app.data = data;
    app.pick = null;
    app.commit();
    // freshly imported or erased: nothing new to lose
    markSaved();
    app.go("records");
    panel.focus();
  },
};

const tabButtons = views.map(({ id, label }) =>
  h(
    "button",
    {
      type: "button",
      role: "tab",
      id: `tab-${id}`,
      "data-view": id,
      "aria-controls": "app",
      onclick: () => app.go(id),
    },
    label,
  ),
);
tabs.append(...tabButtons);
tabs.addEventListener("keydown", (e) => {
  const at = views.findIndex((v) => v.id === view);
  const last = views.length - 1;
  const to = { ArrowRight: at === last ? 0 : at + 1, ArrowLeft: at === 0 ? last : at - 1, Home: 0, End: last }[e.key];
  if (to === undefined) return;
  e.preventDefault();
  app.go(views[to]!.id);
  tabButtons[to]!.focus();
});

app.render();
startClock();

if (import.meta.env.PROD && "serviceWorker" in navigator) {
  void navigator.serviceWorker.register(`${import.meta.env.BASE_URL}sw.js`);
}
