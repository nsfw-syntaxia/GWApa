/* The scrapbook tickets: backing paper, a taped admission stub and a postage stamp.
   Constant artwork only; anything typed by the user is added later as plain text. */
const INK = "style=\"fill:var(--wine)\"";
const SATIN = "style=\"fill:var(--satin)\"";

// same ragged edges every time it's drawn
let seed = 7;
const rand = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);

/** Points from a to b, roughened like torn paper. */
function torn(ax: number, ay: number, bx: number, by: number, rough = 2.2, step = 7): string {
  const length = Math.hypot(bx - ax, by - ay) || 1;
  const n = Math.max(1, Math.round(length / step));
  return Array.from({ length: n + 1 }, (_, i) => {
    const j = i === 0 || i === n ? 0 : (rand() - 0.5) * 2 * rough;
    const x = ax + ((bx - ax) * i) / n - ((by - ay) / length) * j;
    const y = ay + ((by - ay) * i) / n + ((bx - ax) / length) * j;
    return `${x.toFixed(1)} ${y.toFixed(1)}`;
  }).join(" L");
}

function tape(x: number, y: number, width: number, angle: number, fill: string): string {
  const l = -width / 2;
  const r = width / 2;
  const h = 11;
  return `<g transform="translate(${x} ${y}) rotate(${angle})" opacity="0.92"><path d="M${torn(l, -h, r, -h, 0.4)} L${torn(r, -h, r, h, 2.4, 4)} L${torn(r, h, l, h, 0.4)} L${torn(l, h, l, -h, 2.4, 4)}Z" fill="url(#${fill})" style="stroke:var(--line)" stroke-width="0.6"/></g>`;
}

/** A postage stamp with bitten edges. */
function stamp(): string {
  const w = 62;
  const hgt = 80;
  const holes: [number, number][] = [];
  for (let i = 0; i <= 7; i++) holes.push([(i * w) / 7, 0], [(i * w) / 7, hgt]);
  for (let j = 1; j < 9; j++) holes.push([0, (j * hgt) / 9], [w, (j * hgt) / 9]);
  return `<mask id="tk-bite"><rect width="${w}" height="${hgt}" fill="#fff"/>${holes.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3" fill="#000"/>`).join("")}</mask>
    <rect width="${w}" height="${hgt}" fill="#fff" mask="url(#tk-bite)"/><rect x="7" y="7" width="48" height="66" fill="url(#tk-dots)" style="stroke:var(--satin)"/>`;
}

const bow = `<g transform="translate(216 30) rotate(6) scale(0.75)" style="fill:var(--satin);stroke:var(--wine)" stroke-width="1.3" stroke-linejoin="round">
  <path d="M-2 3Q-6 14 -13 24l7-2 2 6Q0 15 1 4M2 3Q6 14 13 24l-7-2-2 6Q0 15 -1 4"/><path d="M0 0C-4-13-25-15-23-1S-6 9 0 0zM0 0C4-13 25-15 23-1S6 9 0 0z"/><ellipse rx="5" ry="5.500"/></g>`;

const seal = `<g transform="translate(216 36)">
  <g style="fill:var(--satin);stroke:var(--wine)" stroke-width="1.200">${Array.from({ length: 10 }, (_, i) => `<circle cx="${(13 * Math.cos((i * Math.PI) / 5)).toFixed(1)}" cy="${(13 * Math.sin((i * Math.PI) / 5)).toFixed(1)}" r="6"/>`).join("")}</g>
  <circle r="14" ${SATIN}/><circle r="10" fill="none" stroke="#fff" stroke-dasharray="1.500 2.500"/>
  <path d="M0 0C-2-6-10-6-9 0S-3 4 0 0zM0 0C2-6 10-6 9 0S3 4 0 0z" fill="#fff"/></g>`;

const daisy = (x: number, y: number, s: number) =>
  `<g transform="translate(${x} ${y}) scale(${s})"><g fill="#fff" style="stroke:var(--wine)" stroke-width="1">${[0, 60, 120, 180, 240, 300].map((a) => `<ellipse cy="-9" rx="4.500" ry="8" transform="rotate(${a})"/>`).join("")}</g><circle r="5" style="fill:var(--satin-light);stroke:var(--wine)" stroke-width="1"/></g>`;

const spark = (x: number, y: number, r: number) =>
  `<path transform="translate(${x} ${y}) scale(${r / 8})" d="M0-8Q1.500-1.500 8 0Q1.500 1.500 0 8Q-1.500 1.500-8 0Q-1.500-1.500 0-8z" fill="#fff"/>`;

/** A scalloped doily edge instead of torn paper. */
function doily(): string {
  const dots: string[] = [];
  for (let x = 22; x <= 338; x += 15.8) dots.push(`<circle cx="${x.toFixed(1)}" cy="24" r="9"/><circle cx="${x.toFixed(1)}" cy="170" r="9"/>`);
  for (let y = 24; y <= 170; y += 14.6) dots.push(`<circle cx="22" cy="${y.toFixed(1)}" r="9"/><circle cx="338" cy="${y.toFixed(1)}" r="9"/>`);
  return `<g fill="#fff">${dots.join("")}<rect x="22" y="24" width="316" height="146"/></g><rect x="22" y="24" width="316" height="146" fill="none" style="stroke:var(--satin-light)" stroke-width="2" stroke-dasharray="1 6" stroke-linecap="round"/>`;
}

/* scrapbook odds and ends */
const clip = (x: number, y: number, angle: number) =>
  `<path transform="translate(${x} ${y}) rotate(${angle})" d="M0 0v28a7 7 0 0 0 14 0V5a5 5 0 0 0-10 0v21a2.500 2.500 0 0 0 5 0V8" fill="none" style="stroke:var(--wine)" stroke-width="2.200" stroke-linecap="round"/>`;

const postmark = (x: number, y: number) =>
  `<g transform="translate(${x} ${y}) rotate(-12)" fill="none" style="stroke:var(--satin)" stroke-width="1.300" opacity="0.750"><circle r="17"/><circle r="12" stroke-dasharray="3 2.500"/><path d="M16-8q6-4 12 0t12 0t12 0M18 0q6-4 12 0t12 0t12 0M16 8q6-4 12 0t12 0t12 0"/></g>`;

const butterfly = (x: number, y: number) =>
  `<g transform="translate(${x} ${y}) rotate(-10)" style="stroke:var(--wine)" stroke-width="1.200" stroke-linejoin="round">
    <path d="M0-3C-5-17-22-17-20-5-19 2-9 3 0 0zM0-3C5-17 22-17 20-5 19 2 9 3 0 0z" style="fill:var(--satin-light)"/>
    <path d="M0 1C-8 0-17 4-13 11-9 16-2 10 0 3zM0 1C8 0 17 4 13 11 9 16 2 10 0 3z" fill="#fff"/>
    <g fill="#fff" stroke="none"><circle cx="-12" cy="-7" r="2.500"/><circle cx="12" cy="-7" r="2.500"/></g>
    <path d="M0-5V9M0-5Q-2-11-6-13M0-5Q2-11 6-13" fill="none" stroke-width="1.600" stroke-linecap="round"/></g>`;

const sewn = (x: number, y: number) =>
  `<g transform="translate(${x} ${y})"><circle r="11" style="fill:var(--satin-light);stroke:var(--wine)" stroke-width="1.300"/><circle r="7.500" fill="none" style="stroke:var(--wine)" stroke-width="0.700"/><path d="M-3-3l6 6M3-3l-6 6" stroke="#fff" stroke-width="1.400" stroke-linecap="round"/><g ${INK}><circle cx="-3" cy="-3" r="1.300"/><circle cx="3" cy="-3" r="1.300"/><circle cx="-3" cy="3" r="1.300"/><circle cx="3" cy="3" r="1.300"/></g></g>`;

// little pockets holding the corners of the ticket, like a photo album
const corners = `<g transform="rotate(1.200 181 98)" ${INK}><path d="M34 50h18L34 68zM242 146h-18l18-18z"/></g>`;

const moon = `<path transform="translate(216 34)" d="M4-16A17 17 0 1 0 17 9 14 14 0 0 1 4-16z" fill="#fff" style="stroke:var(--wine)" stroke-width="1.400" stroke-linejoin="round"/>`;

/* what the number of days sits on; each is drawn in the same 62 by 80 space */
// a note tucked into an envelope
const envelope = `<rect x="6" y="11" width="50" height="57" rx="4" fill="#fff" style="stroke:var(--wine)" stroke-width="1.300"/>
  <path d="M0 55L31 68L62 55V76a4 4 0 0 1-4 4H4a4 4 0 0 1-4-4z" style="fill:var(--blush);stroke:var(--wine)" stroke-width="1.400" stroke-linejoin="round"/>
  <path d="M2 79l20-15M60 79L40 64" fill="none" style="stroke:var(--satin)" stroke-width="1.100"/>`;

const berry = `<path d="M31 80C13 73-2 53 0 36 2 21 17 14 31 19 45 14 60 21 62 36 64 53 49 73 31 80z" style="fill:var(--blush);stroke:var(--wine)" stroke-width="1.600" stroke-linejoin="round"/>
  <path d="M31 14V4" style="stroke:var(--wine)" stroke-width="2.400" stroke-linecap="round"/>
  <path d="M31 12C36 8 44 9 50 12 46 14 44 15 42 17 45 19 46 21 46 24 40 24 35 21 31 17 27 21 22 24 16 24 16 21 17 19 20 17 18 15 16 14 12 12 18 9 26 8 31 12z" style="fill:var(--satin);stroke:var(--wine)" stroke-width="1.300" stroke-linejoin="round"/>
  <g ${SATIN}>${[[9, 32], [53, 32], [7, 45], [55, 45], [13, 58], [49, 58], [31, 74]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="1.600" ry="2.500"/>`).join("")}</g>`;

// a lace-edged oval frame
const frame = `<g fill="#fff" style="stroke:var(--satin)" stroke-width="1">${Array.from({ length: 22 }, (_, i) => `<circle cx="${(31 + 30 * Math.cos((i * Math.PI) / 11)).toFixed(1)}" cy="${(40 + 38 * Math.sin((i * Math.PI) / 11)).toFixed(1)}" r="5.500"/>`).join("")}</g>
  <ellipse cx="31" cy="40" rx="30" ry="38" fill="#fff"/><ellipse cx="31" cy="40" rx="26" ry="34" fill="none" style="stroke:var(--wine)" stroke-width="1.300"/>`;

const coin = `<circle cx="31" cy="40" r="35" fill="#fff"/><circle cx="31" cy="40" r="30" fill="none" style="stroke:var(--wine)" stroke-width="1.400"/>
  <circle cx="31" cy="40" r="33" fill="none" style="stroke:var(--satin)" stroke-width="2" stroke-dasharray="0.100 6" stroke-linecap="round"/>`;

type Tape = [pattern: string, x: number, y: number, width: number, angle: number];

interface Style {
  /** backing paper: a pattern id, or "doily" */
  paper: string;
  stub: string;
  /** colours of the words on the stub */
  ink: string;
  accent: string;
  tapes: Tape[];
  /** what is stuck on around the ticket */
  top: string;
  /** what the day count is written on */
  holder: string;
  /** moves the count up or down to suit that shape */
  shift?: number;
  sticker: ["cherries" | "rose" | "bear" | "bunny" | "teacup", number, number];
}

const WINE = "var(--wine)";
const STYLES: Style[] = [
  { paper: "tk-ruled", stub: "#fff8ee", ink: WINE, accent: "var(--satin)", tapes: [["tk-gingham", 52, 36, 78, -24], ["tk-dots", 312, 162, 70, -28]], top: bow + postmark(256, 153), holder: stamp(), sticker: ["cherries", 2, 132] },
  // love letter
  { paper: "tk-grid", stub: "var(--blush)", ink: WINE, accent: WINE, tapes: [["tk-stripes", 180, 172, 74, -3]], top: corners + `<g transform="translate(-178 112)">${seal}</g>`, holder: envelope, shift: -6, sticker: ["rose", 214, 4] },
  // picnic
  { paper: "tk-gingham", stub: "#fff", ink: WINE, accent: "var(--satin)", tapes: [["tk-dots", 140, 20, 72, 4]], top: daisy(318, 34, 1.1) + daisy(336, 46, 0.65) + sewn(44, 152), holder: berry, shift: 4, sticker: ["bear", 8, 6] },
  // evening
  { paper: "tk-dots", stub: WINE, ink: "#fff", accent: "var(--blush)", tapes: [["tk-gingham", 58, 160, 72, 24]], top: `<g transform="translate(-170 8)">${moon}</g>` + spark(230, 58, 6) + spark(228, 136, 8) + spark(72, 52, 4) + spark(206, 32, 6), holder: coin, sticker: ["bunny", 296, 2] },
  // lace
  { paper: "doily", stub: "#fff8ee", ink: WINE, accent: "var(--satin)", tapes: [["tk-stripes", 310, 36, 70, 32]], top: clip(52, 14, -16) + butterfly(184, 164), holder: frame, sticker: ["teacup", 300, 138] },
];

export const TICKET_STYLES = STYLES.length;
export const ticketSticker = (style: number) => STYLES[style]!.sticker;

export function ticketArt(style: number): string {
  seed = 7;
  const { paper, stub: fill, ink, accent, tapes, top, holder, shift = 0 } = STYLES[style]!;
  const sheet = `M${torn(12, 16, 346, 16)} L${torn(346, 16, 346, 176)} L${torn(346, 176, 12, 176)} L${torn(12, 176, 12, 16)}Z`;
  const stub = "M30 40H322a10 10 0 0 0 10 10V84a11 11 0 0 0 0 22V146a10 10 0 0 0-10 10H30a10 10 0 0 0-10-10V106a11 11 0 0 0 0-22V50A10 10 0 0 0 30 40z";
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="8 0 343 186" aria-hidden="true" data-style="${style}">
  <defs>
    <pattern id="tk-gingham" width="12" height="12" patternUnits="userSpaceOnUse"><rect width="12" height="12" fill="#fff"/><rect width="6" height="12" ${SATIN} opacity="0.28"/><rect width="12" height="6" ${SATIN} opacity="0.28"/></pattern>
    <pattern id="tk-dots" width="10" height="10" patternUnits="userSpaceOnUse"><rect width="10" height="10" style="fill:var(--blush)"/><circle cx="5" cy="5" r="1.700" fill="#fff"/></pattern>
    <pattern id="tk-ruled" width="10" height="17" patternUnits="userSpaceOnUse"><rect width="10" height="17" fill="#fffdfb"/><path d="M0 16.500h10" style="stroke:var(--line)"/></pattern>
    <pattern id="tk-grid" width="13" height="13" patternUnits="userSpaceOnUse"><rect width="13" height="13" fill="#fffdfb"/><path d="M0 12.500h13M12.500 0v13" style="stroke:var(--line)" fill="none"/></pattern>
    <pattern id="tk-stripes" width="10" height="10" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="10" height="10" fill="#fff"/><rect width="5" height="10" ${SATIN} opacity="0.400"/></pattern>
  </defs>
  <g class="tk-lift" transform="rotate(-2.500 181 90)">${paper === "doily" ? doily() : `<path d="${sheet}" fill="url(#${paper})"/>`}</g>
  <g transform="rotate(1.200 181 98)">
    <path class="tk-lift" d="${stub}" style="fill:${fill}"/>
    <path d="M34 50h208v96H34z" fill="none" style="stroke:${accent}" stroke-dasharray="3 3"/>
    <text x="138" y="70" class="tk-eyebrow" style="fill:${accent}">· EXAM ADMISSION ·</text>
    <text class="tk-title" x="138" style="fill:${ink}"></text>
    <text class="tk-title" x="138" style="fill:${ink}"></text>
    <text class="tk-date ticket-date" x="138" style="fill:${accent}"></text>
    <path d="M253 48v102" style="stroke:${accent}" stroke-width="1.500" stroke-dasharray="4 4"/>
  </g>
  <g class="tk-lift" transform="translate(266 54) rotate(5 31 40)">${holder}
    <g transform="translate(0 ${shift})">
    <text class="tk-days ticket-left" x="31" y="47" ${INK}></text>
    <text class="tk-unit" x="31" y="61" ${INK}></text>
    </g>
  </g>
  ${tapes.map(([pattern, x, y, width, angle]) => tape(x, y, width, angle, pattern)).join("")}${top}
</svg>`;
}
