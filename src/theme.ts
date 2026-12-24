/* Colour themes: one accent colour drives the whole palette (see style.css). */
import { applyCursor } from "./cursor";

export const PRESETS = [
  { name: "Rosewater", color: "#a02f58" },
  { name: "Cherry", color: "#9e1b32" },
  { name: "Mauve", color: "#87466b" },
  { name: "Lilac", color: "#6c4a8c" },
  { name: "Blue satin", color: "#3f5f8a" },
  { name: "Sage", color: "#4f6b4c" },
  { name: "Cocoa", color: "#7a4b3a" },
] as const;

export const DEFAULT_ACCENT: string = PRESETS[0].color;
const KEY = "gwapa-theme";

const isHex = (v: string) => /^#[0-9a-f]{6}$/i.test(v);
const channels = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));

/** WCAG contrast of a colour against white. */
export function contrastWithWhite(hex: string): number {
  const [r, g, b] = channels(hex).map((c) => {
    const s = c / 255;
    return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  });
  return 1.05 / (0.2126 * r! + 0.7152 * g! + 0.0722 * b! + 0.05);
}

/** Deepen a colour until text in it, and white text on it, stay readable. */
export function readableAccent(hex: string): string {
  if (!isHex(hex)) return DEFAULT_ACCENT;
  let color = hex.toLowerCase();
  while (contrastWithWhite(color) < 5.5) {
    color = "#" + channels(color).map((c) => Math.floor(c * 0.93).toString(16).padStart(2, "0")).join("");
  }
  return color;
}

export function loadAccent(): string {
  try {
    return readableAccent(localStorage.getItem(KEY) ?? DEFAULT_ACCENT);
  } catch {
    return DEFAULT_ACCENT;
  }
}

/**
 * The two chart line colours: a richer take on the theme colour (muted ones read
 * as grey in a thin line), and a partner that stays distinct from it.
 */
export function chartColors(accent: string): [string, string] {
  const [r, g, b] = channels(accent).map((c) => c / 255) as [number, number, number];
  const max = Math.max(r, g, b);
  const d = max - Math.min(r, g, b);
  const l = max - d / 2;
  const hue = d === 0 ? 0 : 60 * (max === r ? ((g - b) / d + 6) % 6 : max === g ? (b - r) / d + 2 : (r - g) / d + 4);
  const sat = Math.max(0.6, d === 0 ? 0 : d / (1 - Math.abs(2 * l - 1)));
  const light = Math.min(0.5, Math.max(0.37, l));
  const f = (n: number) => {
    const k = (n + hue / 30) % 12;
    const v = light - sat * Math.min(light, 1 - light) * Math.max(-1, Math.min(k - 3, 9 - k, 1));
    return Math.round(v * 255).toString(16).padStart(2, "0");
  };
  const warm = hue >= 10 && hue <= 90;
  const green = hue > 90 && hue < 180;
  return ["#" + f(0) + f(8) + f(4), warm ? "#2f6fb0" : green ? "#a62956" : "#b7791f"];
}

export function applyAccent(accent: string): void {
  const style = document.documentElement.style;
  const [first, second] = chartColors(accent);
  style.setProperty("--accent", accent);
  applyCursor(accent);
  style.setProperty("--series-1", first);
  style.setProperty("--series-2", second);
}

export function saveAccent(accent: string): void {
  try {
    localStorage.setItem(KEY, accent);
  } catch {
    /* the colour just won't be remembered */
  }
}

export const PATTERNS = [
  { id: "gingham", name: "Gingham" },
  { id: "lace", name: "Lace" },
  { id: "toile", name: "Toile roses" },
  { id: "pearls", name: "Polka pearls" },
] as const;

const PATTERN_KEY = "gwapa-pattern";

export function loadPattern(): string {
  try {
    const saved = localStorage.getItem(PATTERN_KEY);
    return PATTERNS.some((p) => p.id === saved) ? saved! : "gingham";
  } catch {
    return "gingham";
  }
}

export function applyPattern(id: string): void {
  document.documentElement.dataset.pattern = id;
}

export function savePattern(id: string): void {
  try {
    localStorage.setItem(PATTERN_KEY, id);
  } catch {
    /* not remembered */
  }
}

/** Blend two #rrggbb colours; share is how much of the first. For canvas drawing. */
export function mix(a: string, b: string, share: number): string {
  const x = channels(a);
  const y = channels(b);
  return "#" + x.map((c, i) => Math.round(c * share + y[i]! * (1 - share)).toString(16).padStart(2, "0")).join("");
}
