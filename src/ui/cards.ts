/* Flashcards in your own decks. */
import { shuffle } from "../play/logic";
import type { Deck, Flashcard } from "../study/model";
import { store } from "../study/store";
import type { App } from "./context";
import { confirmDialog } from "./dialog";
import { h, icon, iconButton } from "./dom";
import { sticker } from "./stickers";

let open: Deck | null = null;
let queue: Flashcard[] = [];
let flipped = false;
/** The round being studied; each card is asked once so the score means something. */
let round: { total: number; right: number; missed: Flashcard[] } | null = null;

export function cardsView(app: App): Node[] {
  if (open && !store.data.decks.includes(open)) open = null;
  return open ? deckView(app, open) : deckList(app);
}

function deckList(app: App): Node[] {
  const name = h("input", { "data-key": "deck-name", placeholder: "Deck name", maxlength: 80 });
  return [
    h(
      "section",
      { class: "card stack" },
      h("h2", {}, "Flashcards"),
      h(
        "form",
        {
          onsubmit: (e) => {
            e.preventDefault();
            if (!name.value.trim()) return name.focus();
            open = { name: name.value.trim(), cards: [] };
            queue = [];
            round = null;
            store.data.decks.push(open);
            store.save();
            app.render("card-front");
          },
        },
        h("label", {}, "New deck", name),
        h("button", { type: "submit", class: "main" }, icon("plus"), "Create"),
      ),
      store.data.decks.length
        ? h(
            "div",
            { class: "decks" },
            store.data.decks.map((d, i) =>
              h(
                "button",
                { type: "button", class: "deck", "data-key": `deck-${i}`, onclick: () => ((open = d), (queue = []), (round = null), app.render("back")) },
                h("strong", {}, d.name),
                h("small", {}, `${d.cards.filter((c) => c.known).length} of ${d.cards.length} known`),
              ),
            ),
          )
        : h("p", { class: "hint" }, "No decks yet. Make one for a subject."),
    ),
  ];
}

function deckView(app: App, deck: Deck): Node[] {
  const front = h("textarea", { "data-key": "card-front", rows: 2, maxlength: 500 });
  const back = h("textarea", { "data-key": "card-back", rows: 2, maxlength: 500 });
  const current = queue[0];
  const study = (chosen: Flashcard[]) => {
    queue = shuffle(chosen);
    round = { total: queue.length, right: 0, missed: [] };
    flipped = false;
    app.render("flip");
  };
  const next = (right: boolean) => {
    const card = queue.shift()!;
    card.known = right;
    if (right) round!.right++;
    else {
      card.misses = (card.misses ?? 0) + 1;
      round!.missed.push(card);
    }
    flipped = false;
    store.save();
    app.render(queue.length ? "flip" : "study");
  };

  return [
    h(
      "section",
      { class: "card center-text" },
      h("h2", {}, deck.name),
      h(
        "div",
        { class: "actions center" },
        iconButton("back", "All decks", { "data-key": "back", onclick: () => ((open = null), app.render("deck-name")) }),
        iconButton("play", "Study this deck", {
          class: "main",
          "data-key": "study",
          disabled: deck.cards.length === 0,
          onclick: () => study(deck.cards),
        }),
        iconButton("trash", "Delete deck", {
          class: "danger",
          onclick: async () => {
            if (!(await confirmDialog("Delete deck?", `"${deck.name}" and its ${deck.cards.length} cards will be removed.`, "Delete deck"))) return;
            store.data.decks.splice(store.data.decks.indexOf(deck), 1);
            store.save();
            app.render("deck-name");
          },
        }),
      ),
      current &&
        round && [
          h("p", { class: "tally" }, `Card ${round.total - queue.length + 1} of ${round.total} · ${round.right} right · ${round.missed.length} missed`),
          flashcard(current),
          h(
            "div",
            { class: "actions center" },
            iconButton("cross", "Missed it", { onclick: () => next(false) }),
            iconButton("check", "Got it", { onclick: () => next(true) }),
          ),
          h("p", { class: "hint" }, "Flip the card, then mark whether you got it."),
        ],
      !current && round && results(round, study, deck),
    ),
    h(
      "section",
      { class: "card stack" },
      h("h2", {}, "Add a card"),
      h(
        "form",
        {
          onsubmit: (e) => {
            e.preventDefault();
            if (!front.value.trim() || !back.value.trim()) return (front.value.trim() ? back : front).focus();
            deck.cards.push({ front: front.value.trim(), back: back.value.trim(), known: false });
            store.save();
            app.render("card-front");
          },
        },
        h("label", {}, "Question", front),
        h("label", {}, "Answer", back),
        h("button", { type: "submit", class: "main" }, icon("plus"), "Add card"),
      ),
      h(
        "ul",
        { class: "plain" },
        deck.cards.map((c) =>
          h(
            "li",
            {},
            h("span", {}, h("strong", {}, c.front), h("small", {}, c.back), c.misses ? h("small", { class: "misses" }, `missed ${c.misses} ${c.misses === 1 ? "time" : "times"}`) : null),
            h(
              "button",
              {
                type: "button",
                class: "icon quiet",
                "aria-label": `Delete card: ${c.front}`,
                onclick: () => {
                  deck.cards.splice(deck.cards.indexOf(c), 1);
                  if (round && queue.includes(c)) round.total--;
                  queue = queue.filter((q) => q !== c);
                  if (round) round.missed = round.missed.filter((q) => q !== c);
                  store.save();
                  app.render("card-front");
                },
              },
              icon("trash"),
            ),
          ),
        ),
      ),
    ),
  ];
}

/** The score, and the questions worth another look. */
function results(done: NonNullable<typeof round>, study: (chosen: Flashcard[]) => void, deck: Deck): HTMLElement | null {
  const asked = done.right + done.missed.length;
  if (!asked) return null;
  const share = done.right / asked;
  const cheer = share === 1 ? "Perfect. Beauty and brains." : share >= 0.7 ? "So close. A quick review and you have it." : "Keep going. These ones need a little more love.";
  return h(
    "div",
    { class: "results", role: "status" },
    h("div", { class: "medal" }, h("b", {}, `${done.right}/${asked}`), h("small", {}, "correct"), sticker("daisy")),
    h("p", { class: "cheer" }, cheer),
    done.missed.length > 0 && [
      h("h3", {}, "Study these more"),
      h("ul", { class: "review" }, done.missed.map((c) => h("li", {}, h("strong", {}, c.front), h("small", {}, c.back)))),
    ],
    h(
      "div",
      { class: "actions center" },
      done.missed.length > 0 && h("button", { type: "button", class: "main", onclick: () => study(done.missed) }, "Review missed"),
      h("button", { type: "button", onclick: () => study(deck.cards) }, "Study all again"),
    ),
  );
}

/** Two faces on one card, turned over in place so the flip can be seen. */
function flashcard(card: Flashcard): HTMLElement {
  const face = (side: "front" | "back", label: string, text: string) =>
    h("span", { class: `face ${side}` }, h("span", { class: "eyebrow" }, label), h("span", {}, text), h("small", {}, "tap to flip"));
  const front = face("front", "Question", card.front);
  const back = face("back", "Answer", card.back);
  const show = () => {
    button.classList.toggle("flipped", flipped);
    front.setAttribute("aria-hidden", String(flipped));
    back.setAttribute("aria-hidden", String(!flipped));
  };
  const button: HTMLButtonElement = h(
    "button",
    { type: "button", class: "flash", "data-key": "flip", "aria-live": "polite", onclick: () => ((flipped = !flipped), show()) },
    h("span", { class: "turn" }, front, back),
  );
  show();
  return button;
}
