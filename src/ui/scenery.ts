/* The picnic meadow. Constant artwork: colours lean on the theme where they can. */
const scallops = (y: number, fill: string) => `<path fill="${fill}" d="M0 ${y}${"q15 -16 30 0".repeat(14)}V380H0z"/>`;

const cloud = (x: number, y: number, s: number) =>
  `<g transform="translate(${x} ${y}) scale(${s})" fill="#fff"><ellipse cx="0" cy="6" rx="34" ry="11"/><circle cx="-12" cy="0" r="13"/><circle cx="8" cy="-4" r="17"/></g>`;

const flower = (x: number, y: number, petal: string) =>
  `<g transform="translate(${x} ${y})" fill="${petal}">${[0, 72, 144, 216, 288].map((a) => `<ellipse cy="-4.500" rx="3" ry="4.500" transform="rotate(${a})"/>`).join("")}<circle r="2.600" fill="#f2c96d"/></g>`;

const berry = (x: number, y: number) => `<circle cx="${x}" cy="${y}" r="5" style="fill:var(--satin)"/><circle cx="${x - 1.5}" cy="${y - 1.5}" r="1.400" fill="#fff" opacity="0.8"/>`;

const fence = Array.from({ length: 7 }, (_, i) => `<path d="M${262 + i * 24} 286v-34l7-8 7 8v34z"/>`).join("");

const SCENE = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 420 380" preserveAspectRatio="xMidYMax slice" class="scenery" aria-hidden="true">
  <defs>
    <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#dcebf5"/><stop offset="0.55" stop-color="#fbe9ee"/><stop offset="1" stop-color="#fff4e2"/>
    </linearGradient>
    <pattern id="blanket" width="24" height="24" patternUnits="userSpaceOnUse">
      <rect width="24" height="24" fill="#fffaf6"/>
      <rect width="12" height="24" style="fill:var(--satin-light)" opacity="0.45"/>
      <rect width="24" height="12" style="fill:var(--satin-light)" opacity="0.45"/>
    </pattern>
  </defs>
  <rect width="420" height="380" fill="url(#sky)"/>
  <circle cx="318" cy="70" r="34" fill="#ffe9b8" opacity="0.6"/><circle cx="318" cy="70" r="23" fill="#ffdf9a"/>
  ${cloud(92, 62, 1)}${cloud(226, 126, 0.7)}${cloud(386, 150, 0.6)}
  <path fill="#cfdfc4" d="M0 262C50 208 112 206 176 250S300 214 352 222s56 20 68 24v134H0z"/>
  <path fill="#bcd3ad" d="M0 284c62-34 128-28 190-4s150-36 230-10v110H0z"/>
  <g>
    <path fill="#a9805c" d="M50 292c6-30 4-56 0-72h16c-4 20-3 46 4 72z"/>
    <g fill="#98ba8b"><circle cx="30" cy="206" r="30"/><circle cx="70" cy="190" r="38"/><circle cx="100" cy="218" r="26"/><circle cx="58" cy="226" r="28"/></g>
    ${berry(34, 200)}${berry(72, 176)}${berry(96, 214)}${berry(58, 226)}${berry(82, 200)}
  </g>
  <g fill="#fffaf6" stroke="#d9b7a0" stroke-width="1.500">${fence}<path d="M256 262h170M256 276h170" fill="none" stroke="#fffaf6" stroke-width="5"/></g>
  ${scallops(304, "#a8c597")}
  ${flower(24, 322, "#fff")}${flower(66, 336, "#f6c3d2")}${flower(356, 318, "#fff")}${flower(398, 340, "#f6c3d2")}${flower(148, 316, "#f6c3d2")}${flower(282, 330, "#fff")}
  ${scallops(352, "#fffaf6")}
  <rect y="352" width="420" height="28" fill="url(#blanket)"/>
</svg>`;

export const scenery = (): Node => document.importNode(new DOMParser().parseFromString(SCENE, "image/svg+xml").documentElement, true);
