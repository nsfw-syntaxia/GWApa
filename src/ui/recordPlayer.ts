/* The record player and its three discs. Constant artwork only. */
import type { Ambience } from "../study/sound";

const svg = (source: string): Node =>
  document.importNode(new DOMParser().parseFromString(source, "image/svg+xml").documentElement, true);

const open = (box: string, name: string) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${box}" class="${name}" aria-hidden="true">`;

const note = (x: number, y: number) =>
  `<g class="rp-note" style="fill:var(--satin-deep);stroke:var(--satin-deep)"><ellipse cx="${x}" cy="${y}" rx="5" ry="3.8"/><path d="M${x + 4.5} ${y}v-17q2 5 8 7" style="fill:none" stroke-width="2" stroke-linecap="round"/></g>`;

const star = (x: number, y: number, r: number) =>
  `<path transform="translate(${x} ${y}) scale(${r / 8})" d="M0-8Q1.500-1.500 8 0Q1.500 1.500 0 8Q-1.500 1.500-8 0Q-1.500-1.500 0-8z"/>`;

// a lace hem under the case
const hem = Array.from({ length: 16 }, (_, i) => {
  const x = 68 + i * 14;
  return `<path d="M${x} 192a7 7 0 0 0 14 0" fill="#fff" style="stroke:var(--wine)" stroke-width="1.400"/><circle cx="${x + 7}" cy="194.500" r="1.300" style="fill:var(--satin)"/>`;
}).join("");

// the open lid: lined in gingham, edged in lace, dressed with a ribbon and a cameo
const valance = Array.from({ length: 21 }, (_, i) => {
  const w = 296 / 21;
  const x = 32 + i * w;
  return `<path d="M${x.toFixed(2)} 29a${(w / 2).toFixed(2)} ${(w / 2).toFixed(2)} 0 0 0 ${w.toFixed(2)} 0" fill="#fff" style="stroke:var(--wine)" stroke-width="1.400"/><circle cx="${(x + w / 2).toFixed(2)}" cy="31.500" r="1.300" style="fill:var(--satin)"/>`;
}).join("");

const ring = (cx: number, cy: number, rx: number, ry: number, n: number, r: number) =>
  Array.from({ length: n }, (_, i) => {
    const a = (i / n) * Math.PI * 2;
    return `<circle cx="${(cx + rx * Math.cos(a)).toFixed(1)}" cy="${(cy + ry * Math.sin(a)).toFixed(1)}" r="${r}"/>`;
  }).join("");

const sprig = (x: number, y: number, flip: number) =>
  `<g transform="translate(${x} ${y}) scale(${flip} 1)">
    <path d="M-18 24Q-4 14 0 0M-6 14Q8 16 18 6" fill="none" style="stroke:var(--wine)" stroke-width="1.600" stroke-linecap="round"/>
    <g style="fill:var(--satin-light);stroke:var(--wine)" stroke-width="1"><ellipse cx="-13" cy="13" rx="7" ry="3.500" transform="rotate(35 -13 13)"/><ellipse cx="5" cy="19" rx="7" ry="3.500" transform="rotate(15 5 19)"/></g>
    ${[[0, -2, 1.25], [19, 4, 0.85], [-19, 4, 0.7]].map(([fx, fy, s]) => `<g transform="translate(${fx} ${fy}) scale(${s})"><g fill="#fff" style="stroke:var(--wine)" stroke-width="1">${[0, 72, 144, 216, 288].map((a) => `<ellipse cy="-6.500" rx="4" ry="6" transform="rotate(${a})"/>`).join("")}</g><circle r="3.400" style="fill:var(--satin);stroke:var(--wine)" stroke-width="1"/></g>`).join("")}
  </g>`;

const LID = `
  <defs><pattern id="rp-gingham" width="18" height="18" patternUnits="userSpaceOnUse"><rect width="18" height="18" fill="#fff"/><g style="fill:var(--satin)" opacity="0.22"><rect width="9" height="18"/><rect width="18" height="9"/></g></pattern></defs>
  <rect x="20" y="12" width="320" height="132" rx="26" style="fill:var(--satin);stroke:var(--wine)" stroke-width="3"/>
  <rect x="32" y="24" width="296" height="108" rx="14" fill="url(#rp-gingham)" style="stroke:var(--wine)" stroke-width="2"/>
  <clipPath id="rp-lining"><rect x="32" y="24" width="296" height="108" rx="14"/></clipPath>
  <g clip-path="url(#rp-lining)"><rect x="32" y="24" width="296" height="5.500" fill="#fff"/>${valance}</g>
  <rect x="32" y="24" width="296" height="108" rx="14" fill="none" style="stroke:var(--wine)" stroke-width="2"/>
  <g transform="translate(180 88) scale(0.920) translate(-180 -88)">
  <g fill="#fff" style="stroke:var(--wine)" stroke-width="1.200">${ring(180, 88, 34, 38, 26, 5)}</g>
  <ellipse cx="180" cy="88" rx="33" ry="37" fill="#fff"/>
  <ellipse cx="180" cy="88" rx="28" ry="32" style="fill:var(--satin);stroke:var(--wine)" stroke-width="1.600"/>
  <g fill="#fff"><ellipse cx="172" cy="73" rx="5.500" ry="15" transform="rotate(-12 172 73)"/><ellipse cx="188" cy="73" rx="5.500" ry="15" transform="rotate(12 188 73)"/><ellipse cx="180" cy="97" rx="18" ry="15"/></g>
  <g style="fill:var(--satin-light)"><ellipse cx="172" cy="73" rx="2" ry="9" transform="rotate(-12 172 73)"/><ellipse cx="188" cy="73" rx="2" ry="9" transform="rotate(12 188 73)"/><circle cx="169" cy="100" r="3"/><circle cx="191" cy="100" r="3"/></g>
  <g style="fill:var(--wine)"><circle cx="173.500" cy="95" r="2"/><circle cx="186.500" cy="95" r="2"/><path d="M177.500 100h5l-2.500 3z"/></g>
  <g transform="translate(192 83) rotate(14) scale(0.480)" style="fill:var(--satin);stroke:var(--wine)" stroke-width="2.800" stroke-linejoin="round">
    <path d="M0 0C-8-13-23-12-22 0s14 12 22 0zM0 0C8-13 23-12 22 0S8 12 0 0z"/>
    <rect x="-5" y="-6" width="10" height="12" rx="4"/>
  </g>
  </g>
  ${sprig(84, 90, 1)}${sprig(276, 90, -1)}
  <g fill="#fff" style="stroke:var(--wine)" stroke-width="0.800">${star(52, 68, 6)}${star(308, 68, 6)}</g>`;

// the doily the record rests on
const DOILY = `<g fill="#fff" style="stroke:var(--wine)" stroke-width="1.200">${ring(122, 102, 80, 80, 40, 7)}</g>
  <circle cx="122" cy="102" r="81" fill="#fff"/><g style="fill:var(--satin-light)">${ring(122, 102, 82, 82, 40, 1.6)}</g>`;

const BLOOM = `<g transform="translate(330 170)"><g fill="#fff" style="stroke:var(--wine)" stroke-width="1">${[0, 72, 144, 216, 288].map((a) => `<ellipse cy="-5.500" rx="3.500" ry="5" transform="rotate(${a})"/>`).join("")}</g><circle r="3" style="fill:var(--satin-light);stroke:var(--wine)" stroke-width="1"/></g>`;

const BASE = `${open("0 0 360 330", "rp-base")}
  ${LID}
  <g style="fill:#fff;stroke:var(--wine)" stroke-width="2"><rect x="62" y="128" width="30" height="14" rx="6"/><rect x="268" y="128" width="30" height="14" rx="6"/></g>
  <g transform="translate(0 124)">
  <g style="fill:var(--wine)"><rect x="34" y="186" width="30" height="14" rx="6"/><rect x="296" y="186" width="30" height="14" rx="6"/></g>
  <rect x="8" y="10" width="344" height="182" rx="24" style="fill:var(--blush);stroke:var(--wine)" stroke-width="3"/>
  <rect x="16" y="18" width="328" height="166" rx="17" fill="none" style="stroke:var(--satin)" stroke-width="1.6" stroke-dasharray="1 6" stroke-linecap="round"/>
  ${DOILY}
  <circle cx="122" cy="102" r="77" fill="#fff" style="stroke:var(--wine)" stroke-width="2"/>
  <circle cx="122" cy="102" r="72" fill="none" style="stroke:var(--line)" stroke-width="1.5" stroke-dasharray="3 5"/>
  <circle cx="122" cy="102" r="5" style="fill:var(--wine)"/>
  ${hem}${BLOOM}
  </g>
</svg>`;

// drawn on its own layer so the needle stays above whatever disc is on the platter
const ARM = `${open("0 0 360 330", "rp-top")}
  <g transform="translate(0 124)">
  <circle cx="256" cy="52" r="19" fill="#fff" style="stroke:var(--wine)" stroke-width="2.5"/>
  <g class="rp-arm">
    <rect x="251" y="28" width="10" height="16" rx="4" style="fill:var(--wine)"/>
    <path d="M256 52v72l-6 22" fill="none" style="stroke:var(--wine)" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>
    <rect x="243" y="138" width="14" height="22" rx="5" transform="rotate(15 250 149)" style="fill:var(--satin);stroke:var(--wine)" stroke-width="2"/>
  </g>
  <circle cx="256" cy="52" r="7" style="fill:var(--satin);stroke:var(--wine)" stroke-width="2"/>
  ${note(290, 56)}${note(314, 42)}${note(334, 60)}
  </g>
</svg>`;

const drop = (x: number, y: number, s: number) =>
  `<path transform="translate(${x} ${y}) scale(${s})" d="M0-8C3-3 6 0 6 3a6 6 0 0 1-12 0C-6 0-3-3 0-8z"/>`;

const PRINTS: Record<Ambience, string> = {
  // a cloud letting go of its drops
  rain: `<circle cx="50" cy="50" r="48" style="fill:var(--satin-light)"/>
    <path d="M33 30a9 9 0 0 1 3-17 13 13 0 0 1 24-2 10 10 0 0 1 8 19z" fill="#fff" style="stroke:var(--wine)" stroke-width="1.6" stroke-linejoin="round"/>
    <g fill="#fff" style="stroke:var(--wine)" stroke-width="1.4">${drop(21, 46, 1)}${drop(80, 45, 0.9)}${drop(30, 74, 0.85)}${drop(52, 83, 1)}${drop(73, 70, 0.8)}${drop(13, 65, 0.6)}${drop(88, 63, 0.6)}</g>`,
  // a teacup on a gingham cloth
  cafe: `<circle cx="50" cy="50" r="48" fill="#fff6ee"/>
    <g style="stroke:var(--satin)" stroke-width="7" opacity="0.28"><path d="M22 12v76M36 4v92M50 2v96M64 4v92M78 12v76"/><path d="M12 22h76M4 36h92M2 50h96M4 64h92M12 78h76"/></g>
    <g fill="#fff" style="stroke:var(--wine)" stroke-width="1.6" stroke-linejoin="round"><ellipse cx="50" cy="31" rx="21" ry="4.5"/><path d="M34 14h32q-1 17-16 17T34 14z"/><path d="M66 17q9 0 6 6t-9 4" fill="none"/></g>
    <path d="M44 10q-4-3 0-6M55 10q-4-3 0-6" fill="none" style="stroke:var(--wine)" stroke-width="1.4" stroke-linecap="round"/>
    <g style="fill:var(--satin);stroke:var(--wine)" stroke-width="1.2"><ellipse cx="24" cy="70" rx="6" ry="8" transform="rotate(35 24 70)"/><ellipse cx="78" cy="68" rx="6" ry="8" transform="rotate(-30 78 68)"/><ellipse cx="51" cy="84" rx="6" ry="8" transform="rotate(75 51 84)"/></g>`,
  // a night of little notes and stars
  musicbox: `<circle cx="50" cy="50" r="48" style="fill:var(--wine)"/>
    <g fill="#fff">${star(50, 15, 9)}${star(23, 30, 5)}${star(79, 31, 6)}${star(17, 62, 6)}${star(84, 62, 4)}${star(50, 88, 5)}</g>
    <g style="fill:var(--satin-light);stroke:var(--satin-light)"><ellipse cx="29" cy="79" rx="5.500" ry="4"/><path d="M34 79V63q2 5 8 6" style="fill:none" stroke-width="2" stroke-linecap="round"/><ellipse cx="66" cy="78" rx="5.500" ry="4"/><ellipse cx="80" cy="74" rx="5.500" ry="4"/><path d="M71 78V65l14-4v13" style="fill:none" stroke-width="2"/></g>`,
  // scalloped waves under a little sun
  waves: `<circle cx="50" cy="50" r="48" fill="#fff6ee"/>
    <circle cx="50" cy="19" r="10" style="fill:var(--satin-light);stroke:var(--wine)" stroke-width="1.5"/>
    <g style="stroke:var(--wine)" stroke-width="1.5" stroke-linejoin="round">
      <path style="fill:var(--blush)" d="M3 56q8-9 16 0t16 0t16 0t16 0t16 0t14 0C94 80 74 98 50 98S6 80 3 56z"/>
      <path style="fill:var(--satin-light)" d="M7 70q7-8 14 0t14 0t15 0t15 0t14 0t14 0C86 87 70 98 50 98S14 87 7 70z"/>
      <path style="fill:var(--satin)" d="M17 84q8-8 17 0t16 0t17 0t16 0C75 93 63 98 50 98S25 93 17 84z"/></g>`,
  // a small fire on two logs
  fire: `<circle cx="50" cy="50" r="48" style="fill:var(--blush)"/>
    <path d="M50 5c2 9 17 13 17 24a17 14 0 0 1-34 0c0-6 4-9 6-13 2 4 4 5 6 5 3-4 1-11 5-16z" style="fill:var(--satin);stroke:var(--wine)" stroke-width="1.6" stroke-linejoin="round"/>
    <path d="M50 21c2 5 8 7 8 13a8 7 0 0 1-16 0c0-5 6-7 8-13z" fill="#fff"/>
    <g style="fill:var(--wine)" stroke="#fff" stroke-width="1.5"><rect x="22" y="71" width="56" height="10" rx="5" transform="rotate(16 50 76)"/><rect x="22" y="71" width="56" height="10" rx="5" transform="rotate(-16 50 76)"/></g>
    <g style="fill:var(--satin)">${star(17, 46, 5)}${star(83, 42, 6)}${star(25, 22, 4)}${star(77, 20, 3)}</g>`,
  // a crescent moon over daisies
  garden: `<circle cx="50" cy="50" r="48" style="fill:var(--satin)"/>
    <path d="M55 6a15 15 0 1 0 13 24 12 12 0 0 1-13-24z" fill="#fff" style="stroke:var(--wine)" stroke-width="1.5" stroke-linejoin="round"/>
    <g fill="#fff">${star(24, 25, 5)}${star(80, 46, 4)}${star(15, 50, 3)}</g>
    ${[[27, 72, 1], [52, 84, 1.15], [76, 69, 0.9]].map(([x, y, s]) => `<g transform="translate(${x} ${y}) scale(${s})"><g fill="#fff" style="stroke:var(--wine)" stroke-width="1">${[0, 72, 144, 216, 288].map((a) => `<ellipse cx="0" cy="-7" rx="4.500" ry="6.500" transform="rotate(${a})"/>`).join("")}</g><circle r="3.800" style="fill:var(--satin-light);stroke:var(--wine)" stroke-width="1"/></g>`).join("")}`,
};

// one sleeve design each; a square version of what is printed on the disc
const cloud = `<path d="M33 30a9 9 0 0 1 3-17 13 13 0 0 1 24-2 10 10 0 0 1 8 19z" fill="#fff" style="stroke:var(--wine)" stroke-width="1.6" stroke-linejoin="round"/>`;

const daisy = (x: number, y: number, s: number) =>
  `<g transform="translate(${x} ${y}) scale(${s})"><g fill="#fff" style="stroke:var(--wine)" stroke-width="1">${[0, 72, 144, 216, 288].map((a) => `<ellipse cy="-7" rx="4.500" ry="6.500" transform="rotate(${a})"/>`).join("")}</g><circle r="3.800" style="fill:var(--satin-light);stroke:var(--wine)" stroke-width="1"/></g>`;

const COVERS: Record<Ambience, [string, string]> = {
  rain: ["var(--satin-light)", `<g transform="translate(-22 2) scale(1.450)">${cloud}</g><g fill="#fff" style="stroke:var(--wine)" stroke-width="1.400">${drop(22, 66, 1.1)}${drop(42, 80, 1.2)}${drop(62, 64, 1)}${drop(78, 82, 1.1)}</g>`],
  cafe: ["#fff6ee", `<g style="stroke:var(--satin)" stroke-width="9" opacity="0.25"><path d="M14 0v100M38 0v100M62 0v100M86 0v100M0 14h100M0 38h100M0 62h100M0 86h100"/></g>
    <g fill="#fff" style="stroke:var(--wine)" stroke-width="2" stroke-linejoin="round"><ellipse cx="48" cy="77" rx="33" ry="7"/><path d="M23 44h50q-1 30-25 30T23 44z"/><path d="M73 49q14 0 10 10t-15 7" fill="none"/></g>
    <path d="M40 36q-6-6 0-12M56 36q-6-6 0-12" fill="none" style="stroke:var(--wine)" stroke-width="2" stroke-linecap="round"/>`],
  musicbox: ["var(--wine)", `<g fill="#fff">${star(24, 24, 11)}${star(76, 20, 7)}${star(86, 52, 5)}${star(16, 60, 5)}</g>
    <g style="fill:var(--satin-light);stroke:var(--satin-light)"><ellipse cx="36" cy="76" rx="9" ry="7"/><ellipse cx="66" cy="69" rx="9" ry="7"/><path d="M44 76V42l30-8v35" style="fill:none" stroke-width="4" stroke-linejoin="round"/></g>`],
  waves: ["#fff6ee", `<circle cx="70" cy="28" r="14" style="fill:var(--satin-light);stroke:var(--wine)" stroke-width="1.800"/>
    <g style="stroke:var(--wine)" stroke-width="1.800" stroke-linejoin="round">
      <path style="fill:var(--blush)" d="M0 54q12.500-12 25 0t25 0t25 0t25 0V100H0z"/>
      <path style="fill:var(--satin-light)" d="M0 70q12.500-11 25 0t25 0t25 0t25 0V100H0z"/>
      <path style="fill:var(--satin)" d="M0 85q12.500-10 25 0t25 0t25 0t25 0V100H0z"/></g>`],
  fire: ["var(--blush)", `<path d="M50 10c3 13 23 18 23 34a23 19 0 0 1-46 0c0-8 5-12 8-18 3 6 6 7 8 7 4-6 1-15 7-23z" style="fill:var(--satin);stroke:var(--wine)" stroke-width="2" stroke-linejoin="round"/>
    <path d="M50 33c3 7 11 10 11 18a11 10 0 0 1-22 0c0-7 8-10 11-18z" fill="#fff"/>
    <g style="fill:var(--wine)" stroke="#fff" stroke-width="1.800"><rect x="12" y="70" width="76" height="13" rx="6.500" transform="rotate(12 50 76)"/><rect x="12" y="70" width="76" height="13" rx="6.500" transform="rotate(-12 50 76)"/></g>`],
  garden: ["var(--satin)", `<path d="M60 10a21 21 0 1 0 18 34 17 17 0 0 1-18-34z" fill="#fff" style="stroke:var(--wine)" stroke-width="1.800" stroke-linejoin="round"/>
    <g fill="#fff">${star(22, 24, 7)}${star(30, 49, 4)}${star(84, 62, 4)}</g>${daisy(22, 78, 1.3)}${daisy(52, 88, 1.1)}${daisy(80, 82, 1.35)}`],
};

/** The album sleeve a disc lives in. */
export const cover = (kind: Ambience): Node => {
  const [paper, art] = COVERS[kind];
  return svg(`${open("0 0 100 100", "cover-art")}
    <rect width="100" height="100" style="fill:${paper}"/>
    ${art}
    <rect x="4.500" y="4.500" width="91" height="91" rx="6" fill="none" stroke="#fff" stroke-width="1.600" stroke-dasharray="0.100 4.500" stroke-linecap="round"/>
  </svg>`);
};

/** A plain volume knob with a mark that shows the level. */
export const knobArt = (): Node =>
  svg(`${open("0 0 52 52", "knob-art")}
    <circle cx="26" cy="26" r="24" fill="#fff" style="stroke:var(--wine)" stroke-width="2.200"/>
    <circle cx="26" cy="26" r="17" style="fill:var(--blush)"/>
    <path d="M26 12v9" style="stroke:var(--wine)" stroke-width="4" stroke-linecap="round"/>
  </svg>`);

/** A disc with its printed side up and a clear hub in the middle. */
export const disc = (kind: Ambience): Node =>
  svg(`${open("0 0 100 100", "disc")}
    ${PRINTS[kind]}
    <circle cx="50" cy="50" r="48" fill="none" style="stroke:var(--wine)" stroke-width="1.8"/>
    <path d="M13 44a38 38 0 0 1 20-28M87 56a38 38 0 0 1-20 28" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity="0.35"/>
    <circle cx="50" cy="50" r="16" fill="#fff" style="stroke:var(--wine)" stroke-width="1.4"/>
    <circle cx="50" cy="50" r="11" fill="none" style="stroke:var(--line)" stroke-width="2"/>
    <circle cx="50" cy="50" r="6.500" style="fill:var(--blush);stroke:var(--wine)" stroke-width="1.4"/>
  </svg>`);

export const playerBase = (): Node => svg(BASE);
export const playerArm = (): Node => svg(ARM);
