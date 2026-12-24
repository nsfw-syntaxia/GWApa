/* Offline games. */
import { matchDeck, sudoku, fits } from "../play/logic";
import { STICKER_NAMES, type Sticker } from "../study/model";
import { store } from "../study/store";
import type { App } from "./context";
import { h, icon, iconButton } from "./dom";
import { picnicView } from "./picnic";
import { ribbonView } from "./ribbon";
import { sticker } from "./stickers";
import { subnav } from "./subnav";

const GAMES = [["match", "Sticker match"], ["picnic", "Picnic"], ["ribbon", "Ribbon trail"], ["sudoku", "Sudoku"]] as const;
type Game = (typeof GAMES)[number][0];
let game: Game = "match";

export function playView(app: App): Node[] {
  const draw: Record<Game, (app: App) => Node[]> = { match: matchView, picnic: picnicView, ribbon: ribbonView, sudoku: sudokuView };
  return [
    subnav("Games", GAMES, game, (id) => {
      game = id;
      app.render(`sub-${id}`);
    }),
    ...draw[game](app),
  ];
}

function matchView(app: App): Node[] {
  const cards = matchDeck(matchDeck(STICKER_NAMES).filter((s, i, all) => all.indexOf(s) === i).slice(0, 8));
  const status = h("p", { class: "score-line", role: "status" });
  let turns = 0;
  let pairs = 0;
  let open: number[] = [];
  let timeout = 0;
  app.onLeave(() => window.clearTimeout(timeout));
  const say = (extra = "") => {
    const best = store.data.best.match;
    status.textContent = `Turns ${turns} · Pairs ${pairs} of 8${best ? ` · Best ${best}` : ""}${extra}`;
  };
  const tiles: HTMLButtonElement[] = cards.map((name, i) => h("button", { type: "button", class: "tile", "aria-label": `Card ${i + 1}, face down`, onclick: () => flip(i, name) }));
  function face(i: number, up: boolean) {
    const tile = tiles[i]!;
    tile.classList.toggle("up", up);
    tile.replaceChildren(...(up ? [sticker(cards[i]!)] : []));
    tile.setAttribute("aria-label", up ? `Card ${i + 1}, ${cards[i]}` : `Card ${i + 1}, face down`);
  }
  function flip(i: number, name: Sticker) {
    if (open.length === 2 || tiles[i]!.classList.contains("up")) return;
    face(i, true);
    open.push(i);
    if (open.length < 2) return;
    turns++;
    const [a, b] = open as [number, number];
    if (cards[a] === name) {
      pairs++;
      open = [];
      if (pairs === 8) {
        const { best } = store.data;
        if (!best.match || turns < best.match) best.match = turns;
        store.save();
        say(" · You matched them all.");
        return;
      }
    } else {
      timeout = window.setTimeout(() => {
        face(a, false);
        face(b, false);
        open = [];
      }, 800);
    }
    say();
  }
  say();
  return [
    h(
      "section",
      { class: "card center-text" },
      h("h2", {}, "Sticker match"),
      status,
      h("div", { class: "match" }, tiles),
      h("div", { class: "actions center" }, iconButton("again", "New game", { class: "main", "data-key": "again", onclick: () => app.render("again") })),
    ),
  ];
}

const PIECES: Sticker[] = ["bunny", "cherries", "strawberry", "teacup", "rose", "bear"];
let board: { puzzle: number[]; grid: number[] } | null = null;
let selected = 0;

function sudokuView(app: App): Node[] {
  if (!board) {
    const { puzzle } = sudoku();
    board = { puzzle, grid: [...puzzle] };
    selected = puzzle.indexOf(0);
  }
  const { puzzle, grid } = board;
  const solved = () => grid.every((v, i) => v > 0 && fits(grid, i, v));
  const status = h("p", { class: "score-line", role: "status" });
  const cells: HTMLButtonElement[] = grid.map((_, i) =>
    h("button", {
      type: "button",
      "data-key": `cell-${i}`,
      onfocus: () => {
        selected = i;
        paint();
      },
      onclick: () => {
        selected = i;
        paint();
      },
      onkeydown: (e) => {
        const key = (e as KeyboardEvent).key;
        const moves: Record<string, number> = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -6, ArrowDown: 6 };
        if (key in moves) {
          e.preventDefault();
          selected = (i + moves[key]! + 36) % 36;
          paint();
          cells[selected]!.focus();
        } else if (/^[1-6]$/.test(key)) put(Number(key));
        else if (key === "Backspace" || key === "Delete" || key === "0") put(0);
      },
    }),
  );
  function paint() {
    cells.forEach((cell, i) => {
      const v = grid[i]!;
      const clash = v > 0 && !fits(grid, i, v);
      cell.className = `cell${puzzle[i] ? " given" : ""}${i === selected ? " picked" : ""}${clash ? " clash" : ""}`;
      cell.replaceChildren(...(v ? [sticker(PIECES[v - 1]!)] : []));
      cell.setAttribute("aria-label", `Row ${Math.floor(i / 6) + 1}, column ${(i % 6) + 1}: ${v ? PIECES[v - 1] : "empty"}${clash ? ", repeated" : ""}`);
    });
    status.textContent = solved() ? "Solved. The tea party is perfectly set." : "Each row, column and box needs all six, once each.";
  }
  function put(v: number) {
    if (puzzle[selected] || solved()) return;
    grid[selected] = v;
    paint();
    if (solved()) {
      store.data.best.sudoku++;
      store.save();
    }
  }
  paint();
  return [
    h(
      "section",
      { class: "card center-text" },
      h("h2", {}, "Tea party sudoku"),
      status,
      h("div", { class: "sudoku" }, cells),
      h(
        "div",
        { class: "palette" },
        PIECES.map((name, i) => h("button", { type: "button", "aria-label": `Place ${name}`, onclick: () => put(i + 1) }, sticker(name))),
        h("button", { type: "button", "aria-label": "Erase", title: "Erase", onclick: () => put(0) }, icon("eraser")),
      ),
      h("div", { class: "actions center" }, iconButton("again", "New puzzle", { class: "main", "data-key": "new-board", onclick: () => ((board = null), app.render("new-board")) })),
      h("p", { class: "hint" }, `Puzzles solved: ${store.data.best.sudoku}`),
    ),
  ];
}
