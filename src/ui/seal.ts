/* A pressed wax seal with satin tails, for reaching an honors range. */
export function waxSeal(honor: string): Node {
  // a soft, uneven pool of wax: each radius is one lobe of the outline
  const radii = [44, 46, 42, 45, 47, 43, 44, 48, 43, 45, 42, 46];
  const at = (i: number, r: number) => {
    const a = (i / radii.length) * Math.PI * 2;
    return `${(50 + r * Math.cos(a)).toFixed(1)} ${(50 + r * Math.sin(a)).toFixed(1)}`;
  };
  const pool = `M${at(0, radii[0]!)}${radii.map((r, i) => `Q${at(i + 0.5, r + 5)} ${at(i + 1, radii[(i + 1) % radii.length]!)}`).join("")}z`;
  // lowercase script, like the wordmark; only ever our own honor names
  const initials = honor.split(" ").map((w) => w[0]).join("").toLowerCase();
  // a laurel sprig up each side, open at the top
  const leaves = [-58, -32, -6, 20, 46, 70]
    .map((deg) => {
      const a = (deg * Math.PI) / 180;
      const x = (50 - 23.5 * Math.cos(a)).toFixed(1);
      const y = (50 + 23.5 * Math.sin(a)).toFixed(1);
      return `<ellipse cx="${x}" cy="${y}" rx="2" ry="4.4" transform="rotate(${28 - deg} ${x} ${y})"/>`;
    })
    .join("");
  const laurel = `<g class="press-leaf">${leaves}<g transform="matrix(-1 0 0 1 100 0)">${leaves}</g></g>`;
  const source = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 126" class="seal" role="img" aria-label="${honor} seal">
    <defs><radialGradient id="wax" cx=".34" cy=".28" r=".85"><stop offset="0" class="wax-hi"/><stop offset=".5" class="wax-mid"/><stop offset="1" class="wax-low"/></radialGradient></defs>
    <g class="seal-tails"><path d="M40 70L22 118l12-4 7 11 17-50z"/><path d="M60 70l18 48-12-4-7 11-17-50z"/></g>
    <path d="${pool}" fill="url(#wax)"/>
    <circle cx="49" cy="49" r="32" class="press-shade"/><circle cx="51" cy="51" r="32" class="press-light"/>
    <circle cx="50" cy="50" r="31" class="press-face"/>
    <circle cx="50" cy="50" r="28.5" class="press-beads"/>
    ${laurel}
    <text x="50" y="56" text-anchor="middle" class="seal-text">${initials}</text>
  </svg>`;
  return document.importNode(new DOMParser().parseFromString(source, "image/svg+xml").documentElement, true);
}
