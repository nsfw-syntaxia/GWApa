/* Mouse cursors drawn for the app, in the current theme colour. */
import { mix } from "./theme";

const svg = (art: string) => `<svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 32 32" stroke-linejoin="round" stroke-linecap="round">${art}</svg>`;

export function cursorArt(accent: string): { arrow: string; point: string; text: string } {
  const edge = mix(accent, "#16060c", 0.72);
  const satin = mix(accent, "#ffffff", 0.82);
  const pale = mix(accent, "#ffffff", 0.14);
  const bow = (x: number, y: number) =>
    `<g transform="translate(${x} ${y})" fill="${satin}" stroke="${edge}" stroke-width="1.1"><path d="M0 0L-3 6M0 0L3 6" fill="none" stroke-width="1.6"/><path d="M0 0C-2-4-7-4-6.500 0S-2 3.500 0 0zM0 0C2-4 7-4 6.500 0S2 3.500 0 0z"/><circle r="1.600"/></g>`;
  const petals = [0, 72, 144, 216, 288].map((a) => `<ellipse cx="9" cy="4.800" rx="3.300" ry="4.200" transform="rotate(${a} 9 9)"/>`).join("");
  return {
    // a soft arrow with a bow tied to it
    arrow: svg(`<path d="M3 2v21l5.500-4.500L12 27l5-2-3.500-8.500H21z" fill="${pale}" stroke="${edge}" stroke-width="1.8"/>${bow(21.5, 22)}`),
    // a blossom wand for anything you can tap
    point: svg(`<path d="M12 12l16 16" stroke="${edge}" stroke-width="5"/><path d="M12 12l16 16" stroke="${pale}" stroke-width="2"/><g fill="#fff" stroke="${edge}" stroke-width="1.3">${petals}</g><circle cx="9" cy="9" r="2.800" fill="#f2c96d" stroke="${edge}" stroke-width="1"/>${bow(20, 19)}`),
    // a text caret with a little waist bow
    text: svg(`<path d="M11 4q5 0 5 4v16q0 4-5 4M21 4q-5 0-5 4M16 24q0 4 5 4" fill="none" stroke="#fff" stroke-width="4"/><path d="M11 4q5 0 5 4v16q0 4-5 4M21 4q-5 0-5 4M16 24q0 4 5 4" fill="none" stroke="${edge}" stroke-width="1.8"/>${bow(16, 15)}`),
  };
}

/** Puts the three cursors where the stylesheet can use them. */
export function applyCursor(accent: string): void {
  const { arrow, point, text } = cursorArt(accent);
  const style = document.documentElement.style;
  const value = (art: string, x: number, y: number, fallback: string) => `url("data:image/svg+xml,${encodeURIComponent(art)}") ${x} ${y}, ${fallback}`;
  style.setProperty("--cursor-arrow", value(arrow, 3, 2, "auto"));
  style.setProperty("--cursor-point", value(point, 9, 9, "pointer"));
  style.setProperty("--cursor-text", value(text, 16, 16, "text"));
}
