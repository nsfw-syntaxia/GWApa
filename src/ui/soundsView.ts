import { play, playing, setVolume, stop, volume, type Ambience } from "../study/sound";
import type { App } from "./context";
import { h } from "./dom";
import { cover, disc, knobArt, playerArm, playerBase } from "./recordPlayer";

const SOUNDS: [Ambience, string, string][] = [
  ["rain", "Rain on the window", "soft drops and a low hush"],
  ["cafe", "Café corner", "a warm murmur and clinking cups"],
  ["musicbox", "Music box", "slow, wandering little notes"],
  ["waves", "Ocean waves", "slow tides rolling in and out"],
  ["fire", "Fireplace", "a low glow with tiny crackles"],
  ["garden", "Night garden", "crickets and a soft breeze"],
];

// how far a disc must rise, as a share of its own height, to clear its sleeve
const RISE = 0.74;

const still = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Where a disc sits once it has slid all the way up out of its album. */
function above(album: HTMLElement): DOMRect {
  const r = album.getBoundingClientRect();
  const size = r.width * 0.88;
  return new DOMRect(r.left + r.width * 0.06, r.top - size * RISE, size, size);
}

/** Slides a disc up out of its sleeve, or back down into it. */
async function slide(slot: HTMLElement, way: "out" | "in"): Promise<void> {
  if (still()) return;
  const album = slot.parentElement!;
  const down = { translate: "0 0" };
  const up = { translate: `0 -${RISE * 100}%` };
  album.classList.add("sliding");
  const move = slot.animate(way === "out" ? [down, up] : [up, down], { duration: 320, easing: "ease-in-out", fill: "forwards" });
  await move.finished;
  album.classList.remove("sliding");
  // once out, stay unseen until the travelling copy has taken over
  if (way === "out") slot.classList.add("awaiting");
  move.cancel();
}

/* A disc on the move gets its own layer on the page, so nothing can ever cover it. */
function lift(kind: Ambience, from: DOMRect): HTMLElement {
  const flying = h("div", { class: "flying", style: `left:${from.left}px;top:${from.top}px;width:${from.width}px` }, disc(kind));
  document.body.append(flying);
  return flying;
}

/** Carries a lifted disc to `to`. */
async function fly(flying: HTMLElement, to: DOMRect): Promise<void> {
  if (still()) return;
  const from = flying.getBoundingClientRect();
  const dx = to.left + to.width / 2 - (from.left + from.width / 2);
  const dy = to.top + to.height / 2 - (from.top + from.height / 2);
  Object.assign(flying.style, { left: `${from.left}px`, top: `${from.top}px`, translate: "" });
  await flying.animate([{ translate: "0 0", scale: "1" }, { translate: `${dx}px ${dy}px`, scale: String(to.width / from.width) }], { duration: 450, easing: "ease-in-out", fill: "forwards" }).finished;
}

/** Lets a disc be pulled about. A tap (or Enter) still counts as a plain click. */
function draggable(el: HTMLElement, pick: () => HTMLElement | null, tap: () => void, release: (flying: HTMLElement, x: number, y: number) => void): void {
  let start: { x: number; y: number } | null = null;
  let flying: HTMLElement | null = null;
  let dragged = false;
  el.addEventListener("pointerdown", (e) => {
    if (e.button !== 0) return;
    start = { x: e.clientX, y: e.clientY };
    dragged = false;
    el.setPointerCapture(e.pointerId);
  });
  el.addEventListener("pointermove", (e) => {
    if (!start) return;
    const dx = e.clientX - start.x;
    const dy = e.clientY - start.y;
    if (!dragged && Math.hypot(dx, dy) > 6) {
      dragged = true;
      flying = pick();
    }
    if (flying) flying.style.translate = `${dx}px ${dy}px`;
  });
  const letGo = (x: number, y: number) => {
    start = null;
    if (flying) release(flying, x, y);
    flying = null;
  };
  el.addEventListener("pointerup", (e) => letGo(e.clientX, e.clientY));
  el.addEventListener("pointercancel", () => letGo(-1, -1));
  el.addEventListener("click", (e) => {
    if (e.detail === 0 || !dragged) tap();
    dragged = false;
  });
}

/** The volume knob: drag around it, scroll on it or use the arrow keys. */
function volumeKnob(): HTMLElement {
  const turn = h("span", { class: "knob-turn" }, knobArt());
  const knob = h("div", { class: "knob", role: "slider", tabindex: "0", "aria-label": "Volume", "aria-valuemin": "0", "aria-valuemax": "100" }, turn);
  const set = (v: number) => {
    const level = Math.round(Math.max(0, Math.min(1, v)) * 100) / 100;
    setVolume(level);
    turn.style.rotate = `${level * 270 - 135}deg`;
    knob.setAttribute("aria-valuenow", String(Math.round(level * 100)));
    knob.setAttribute("aria-valuetext", `${Math.round(level * 100)}%`);
  };
  const point = (e: PointerEvent) => {
    const r = knob.getBoundingClientRect();
    const angle = (Math.atan2(e.clientX - (r.left + r.width / 2), r.top + r.height / 2 - e.clientY) * 180) / Math.PI;
    return Math.max(0, Math.min(1, (angle + 135) / 270));
  };
  knob.addEventListener("pointerdown", (e) => {
    knob.setPointerCapture(e.pointerId);
    set(point(e));
  });
  knob.addEventListener("pointermove", (e) => {
    if (!knob.hasPointerCapture(e.pointerId)) return;
    const next = point(e);
    // don't leap from loudest to silent when the finger crosses underneath
    if (Math.abs(next - volume) < 0.5) set(next);
  });
  knob.addEventListener("wheel", (e) => (e.preventDefault(), set(volume - Math.sign(e.deltaY) * 0.05)), { passive: false });
  knob.addEventListener("keydown", (e) => {
    const step: Record<string, number> = { ArrowUp: 0.05, ArrowRight: 0.05, ArrowDown: -0.05, ArrowLeft: -0.05, PageUp: 0.2, PageDown: -0.2, Home: -1, End: 1 };
    const by = step[e.key];
    if (by === undefined) return;
    e.preventDefault();
    set(volume + by);
  });
  set(volume);
  return knob;
}

export function soundsView(app: App): Node[] {
  const caption = h("p", { class: "playing-caption", "aria-live": "polite" });
  const loaded = h("button", { type: "button", class: "loaded", "data-key": "sound-loaded" });
  const deck = h("div", { class: "rp" }, playerBase(), loaded, playerArm(), volumeKnob());
  const turntable = h("div", { class: "turntable" }, deck, caption);

  const albums = SOUNDS.map(([id, name, about]) => {
    const slot = h("span", { class: "slot" }, disc(id));
    const button = h(
      "button",
      { type: "button", class: "cd", "data-key": `sound-${id}` },
      h("span", { class: "album" }, slot, h("span", { class: "cover" }, cover(id))),
      h("strong", {}, name),
      h("small", {}, about),
    );
    return { id, name, button, slot };
  });
  type Album = (typeof albums)[number];
  const current = () => albums.find((a) => a.id === playing);

  const inside = (el: Element, x: number, y: number) => {
    const r = el.getBoundingClientRect();
    return x >= r.left && x <= r.right && y >= r.top && y <= r.bottom;
  };

  // updated in place so the needle can swing and the disc can travel
  const show = () => {
    const on = current();
    for (const a of albums) a.button.setAttribute("aria-pressed", String(a === on));
    turntable.classList.toggle("playing", Boolean(on));
    loaded.hidden = !on;
    if (on) {
      loaded.replaceChildren(h("span", { class: "spin" }, disc(on.id)));
      loaded.setAttribute("aria-label", `Stop ${on.name}`);
    }
    caption.textContent = on ? `now playing: ${on.name.toLowerCase()}` : "drop a disc on the player";
  };

  // one journey at a time, so a quick double tap can't leave a disc behind
  let busy = false;
  const travel = async (...journeys: Promise<void>[]) => {
    busy = true;
    await Promise.all(journeys);
    busy = false;
  };
  const emerging = new WeakMap<HTMLElement, Promise<void>>();

  /** Slides a disc out of its album and hands back the copy that can travel. */
  const pull = (album: Album): HTMLElement => {
    const flying = lift(album.id, above(album.slot.parentElement!));
    flying.style.visibility = "hidden";
    emerging.set(flying, slide(album.slot, "out").then(() => void (flying.style.visibility = "")));
    return flying;
  };

  const toPlayer = async (flying: HTMLElement) => {
    loaded.classList.add("awaiting");
    await emerging.get(flying);
    await fly(flying, loaded.getBoundingClientRect());
    flying.remove();
    loaded.classList.remove("awaiting");
  };

  /** Over the album first, then down into the sleeve. */
  const toSleeve = async (flying: HTMLElement, album: Album) => {
    album.slot.classList.add("awaiting");
    await emerging.get(flying);
    album.slot.classList.add("awaiting");
    await fly(flying, above(album.slot.parentElement!));
    flying.remove();
    album.slot.classList.remove("awaiting");
    await slide(album.slot, "in");
  };

  const load = (album: Album, held?: HTMLElement) => {
    const before = current();
    const flying = held ?? pull(album);
    const old = before ? lift(before.id, loaded.getBoundingClientRect()) : null;
    play(album.id);
    show();
    if (held) album.slot.classList.remove("awaiting");
    void travel(toPlayer(flying), before && old ? toSleeve(old, before) : Promise.resolve()).then(() => album.slot.classList.remove("awaiting"));
  };

  const eject = (held?: HTMLElement) => {
    const on = current();
    if (!on) return;
    const flying = held ?? lift(on.id, loaded.getBoundingClientRect());
    stop();
    show();
    void travel(toSleeve(flying, on));
  };

  for (const album of albums) {
    draggable(
      album.button,
      () => (busy || playing === album.id ? null : pull(album)), // nothing to pull from an empty sleeve
      () => !busy && (playing === album.id ? eject() : load(album)),
      (flying, x, y) => (inside(deck, x, y) ? load(album, flying) : void travel(toSleeve(flying, album))),
    );
  }
  // pulling the disc off the player puts it away too
  draggable(
    loaded,
    () => {
      const on = current();
      if (!on || busy) return null;
      const flying = lift(on.id, loaded.getBoundingClientRect());
      loaded.classList.add("awaiting");
      return flying;
    },
    () => !busy && eject(),
    (flying, x, y) => {
      if (inside(deck, x, y)) return void travel(toPlayer(flying));
      loaded.classList.remove("awaiting");
      eject(flying);
    },
  );
  app.onLeave(() => document.querySelectorAll(".flying").forEach((f) => f.remove()));

  show();
  return [
    h(
      "section",
      { class: "card" },
      h("h2", {}, "Cozy sounds"),
      h("p", { class: "hint" }, "Drag a disc onto the player, or just tap its album. Tap the spinning disc to put it back."),
      turntable,
      h("div", { class: "rack" }, albums.map((a) => a.button)),
    ),
  ];
}
