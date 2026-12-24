/* Flashcards in your own decks. */
import { shuffle } from "../play/logic";
import type { Deck, Flashcard } from "../study/model";
import { store } from "../study/store";
import type { App } from "./context";
import { confirmDialog } from "./dialog";
import { h, icon } from "./dom";

let open: Deck | null = null;
let queue: Flashcard[] = [];
let flipped = false;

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
                { type: "button", class: "deck", "data-key": `deck-${i}`, onclick: () => ((open = d), (queue = []), app.render("back")) },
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
  const next = (known: boolean) => {
    const card = queue.shift()!;
    card.known = known;
    if (!known) queue.push(card);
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
        h("button", { type: "button", class: "small", "data-key": "back", onclick: () => ((open = null), app.render("deck-name")) }, "All decks"),
        h(
          "button",
          {
            type: "button",
            class: "small main",
            "data-key": "study",
            disabled: deck.cards.length === 0,
            onclick: () => ((queue = shuffle(deck.cards)), (flipped = false), app.render("flip")),
          },
          "Study this deck",
        ),
        h(
          "button",
          {
            type: "button",
            class: "small danger",
            onclick: async () => {
              if (!(await confirmDialog("Delete deck?", `"${deck.name}" and its ${deck.cards.length} cards will be removed.`, "Delete deck"))) return;
              store.data.decks.splice(store.data.decks.indexOf(deck), 1);
              store.save();
              app.render("deck-name");
            },
          },
          "Delete deck",
        ),
      ),
      current && [
        flashcard(current),
        h(
          "div",
          { class: "actions center" },
          h("button", { type: "button", onclick: () => next(false) }, "Again"),
          h("button", { type: "button", class: "main", onclick: () => next(true) }, "Got it"),
        ),
        h("p", { class: "hint" }, `${queue.length} left`),
      ],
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
            h("span", {}, h("strong", {}, c.front), h("small", {}, c.back)),
            h(
              "button",
              {
                type: "button",
                class: "icon quiet",
                "aria-label": `Delete card: ${c.front}`,
                onclick: () => {
                  deck.cards.splice(deck.cards.indexOf(c), 1);
                  queue = queue.filter((q) => q !== c);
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
