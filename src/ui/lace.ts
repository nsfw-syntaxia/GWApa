/* One whole piece of lace, drawn to its full width so it is never sliced. All constants. */
const W = 360;
const SCALLOPS = 9;
const step = (W - 24) / SCALLOPS;
const each = (n: number, draw: (i: number) => string) => Array.from({ length: n }, (_, i) => draw(i)).join("");

function art(): string {
  const edge = each(SCALLOPS, () => `q${step / 2} 26 ${step} 0`);
  const body = `M12 8H${W - 12}V24${`q-${step / 2} 26 -${step} 0`.repeat(SCALLOPS)}V8z`;
  const flowers = each(SCALLOPS, (i) => {
    const x = 12 + step * (i + 0.5);
    const petals = each(5, (p) => {
      const a = (p / 5) * Math.PI * 2 - Math.PI / 2;
      return `<circle cx="${(x + 4.6 * Math.cos(a)).toFixed(1)}" cy="${(27 + 4.6 * Math.sin(a)).toFixed(1)}" r="2.3"/>`;
    });
    return `${petals}<circle cx="${x}" cy="27" r="1.4"/>`;
  });
  // little picots following the scalloped edge
  const picots = each(SCALLOPS, (i) =>
    each(7, (k) => {
      const t = (k + 0.5) / 7;
      const x = 12 + step * i + step * t;
      const y = 24 + 4 * t * (1 - t) * 13 + 3.4;
      return `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="1.5"/>`;
    }),
  );
  // satin ribbon woven in and out through the top of the lace
  const weave = each(21, (i) => `<rect x="${18 + i * 16}" y="11.500" width="10" height="5" rx="2.500"/>`);
  return `<g class="lace-cloth"><path d="${body}"/></g>
    <g class="lace-stitch"><path d="M12 8H${W - 12}M12 20H${W - 12}M12 24${edge}"/></g>
    <g class="lace-holes">${flowers}</g>
    <g class="lace-picot">${picots}</g>
    <g class="lace-ribbon">${weave}
      <path d="M180 14c-8-11-24-10-22 0s14 9 22 0zM180 14c8-11 24-10 22 0s-14 9-22 0z"/>
      <path d="M177 16l-10 20 6-3 3 5 7-21zM183 16l10 20-6-3-3 5-7-21z"/><circle cx="180" cy="14" r="4.500"/></g>`;
}

export function lace(): Node {
  const source = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} 46" class="lace" aria-hidden="true" focusable="false">${art()}</svg>`;
  return document.importNode(new DOMParser().parseFromString(source, "image/svg+xml").documentElement, true);
}
