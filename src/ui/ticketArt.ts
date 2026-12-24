/* The scrapbook ticket: ruled paper, a taped admission stub and a postage stamp.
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

export function ticketArt(): string {
  seed = 7;
  const sheet = `M${torn(12, 16, 346, 16)} L${torn(346, 16, 346, 176)} L${torn(346, 176, 12, 176)} L${torn(12, 176, 12, 16)}Z`;
  const stub = "M30 40H322a10 10 0 0 0 10 10V84a11 11 0 0 0 0 22V146a10 10 0 0 0-10 10H30a10 10 0 0 0-10-10V106a11 11 0 0 0 0-22V50A10 10 0 0 0 30 40z";
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="8 0 343 186" aria-hidden="true">
  <defs>
    <pattern id="tk-gingham" width="12" height="12" patternUnits="userSpaceOnUse"><rect width="12" height="12" fill="#fff"/><rect width="6" height="12" ${SATIN} opacity="0.28"/><rect width="12" height="6" ${SATIN} opacity="0.28"/></pattern>
    <pattern id="tk-dots" width="10" height="10" patternUnits="userSpaceOnUse"><rect width="10" height="10" style="fill:var(--blush)"/><circle cx="5" cy="5" r="1.700" fill="#fff"/></pattern>
    <pattern id="tk-ruled" width="10" height="17" patternUnits="userSpaceOnUse"><rect width="10" height="17" fill="#fffdfb"/><path d="M0 16.500h10" style="stroke:var(--line)"/></pattern>
  </defs>
  <g class="tk-lift" transform="rotate(-2.500 181 90)"><path d="${sheet}" fill="url(#tk-ruled)"/></g>
  <g transform="rotate(1.200 181 98)">
    <path class="tk-lift" d="${stub}" fill="#fff8ee"/>
    <path d="M34 50h208v96H34z" fill="none" style="stroke:var(--satin)" stroke-dasharray="3 3"/>
    <text x="138" y="70" class="tk-eyebrow" ${SATIN}>· EXAM ADMISSION ·</text>
    <text class="tk-title" x="138" ${INK}></text>
    <text class="tk-title" x="138" ${INK}></text>
    <text class="tk-date ticket-date" x="138" ${SATIN}></text>
    <path d="M253 48v102" style="stroke:var(--satin)" stroke-width="1.500" stroke-dasharray="4 4"/>
  </g>
  <g class="tk-lift" transform="translate(266 54) rotate(5 31 40)">${stamp()}
    <text class="tk-days ticket-left" x="31" y="46" ${INK}></text>
    <text class="tk-unit" x="31" y="63" ${INK}></text>
  </g>
  ${tape(52, 36, 78, -24, "tk-gingham")}${tape(312, 162, 70, -28, "tk-dots")}${bow}
</svg>`;
}
