/* Original sticker art, drawn as SVG. The strings are constants: no user text goes in. */
import type { Sticker } from "../study/model";

const ink = `stroke="var(--wine)" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"`;
const thin = `fill="none" stroke="var(--wine)" stroke-width="2" stroke-linecap="round"`;
const leaf = `#a9c4a0`;
const miniBow = (x: number, y: number, s: number) =>
  `<g transform="translate(${x} ${y}) scale(${s})" fill="var(--satin)" ${ink}><path d="M0 0C-7-9-19-9-17 0s10 9 17 0zM0 0C7-9 19-9 17 0S7 9 0 0z"/><path d="M-2 3l-8 13M2 3l8 13" fill="none"/><circle r="3.6"/></g>`;

const ART = {
  bunny: `<g fill="#fff" ${ink}><path d="M37 46C24 34 20 8 30 6s18 20 17 38z"/><path d="M58 44C58 24 68 4 78 8s0 30-12 40z"/></g>
    <g fill="var(--blush)"><path d="M38 40C31 31 27 15 32 14s10 14 10 27z"/><path d="M62 40c1-13 8-27 13-25s-2 20-9 27z"/></g>
    <path d="M50 40c19 0 32 13 32 29 0 15-14 23-32 23S18 84 18 69c0-16 13-29 32-29z" fill="#fff" ${ink}/>
    <g fill="var(--wine)"><ellipse cx="38" cy="66" rx="3" ry="4"/><ellipse cx="62" cy="66" rx="3" ry="4"/></g>
    <g fill="var(--satin-light)" opacity=".55"><ellipse cx="29" cy="75" rx="6" ry="3.6"/><ellipse cx="71" cy="75" rx="6" ry="3.6"/></g>
    <path d="M47 73h6l-3 3.5z" fill="var(--satin)"/><path d="M50 77c-1 5-7 5-8 1M50 77c1 5 7 5 8 1" ${thin}/>
    ${miniBow(69, 42, 0.8)}`,
  cherries: `<path d="M32 62C36 40 46 24 60 14M68 66C68 44 66 28 60 14" ${thin}/>
    <path d="M60 14c8-10 24-10 30-2-8 10-22 12-30 2z" fill="${leaf}" ${ink}/>
    <g fill="var(--satin)" ${ink}><circle cx="30" cy="74" r="17"/><circle cx="70" cy="77" r="17"/></g>
    <path d="M22 69q2-6 8-7M62 72q2-6 8-7" fill="none" stroke="#fff" stroke-width="3.5" stroke-linecap="round"/>
    ${miniBow(60, 24, 0.75)}`,
  strawberry: `<path d="M50 92C28 82 12 60 16 44c3-13 22-16 34-7 12-9 31-6 34 7 4 16-12 38-34 48z" fill="var(--satin)" ${ink}/>
    <g fill="#fff6ee"><ellipse cx="34" cy="52" rx="2" ry="3"/><ellipse cx="50" cy="58" rx="2" ry="3"/><ellipse cx="66" cy="52" rx="2" ry="3"/><ellipse cx="41" cy="70" rx="2" ry="3"/><ellipse cx="59" cy="70" rx="2" ry="3"/><ellipse cx="50" cy="81" rx="2" ry="3"/></g>
    <path d="M50 38C38 46 30 40 26 32c10-2 16 0 20 3-4-8-2-17 4-23 6 6 8 15 4 23 4-3 10-5 20-3-4 8-12 14-24 6z" fill="${leaf}" ${ink}/>`,
  letter: `<rect x="10" y="26" width="80" height="54" rx="6" fill="#fff" ${ink}/>
    <path d="M12 30l38 30 38-30M12 78l28-27M88 78L60 51" ${thin}/>
    <circle cx="50" cy="60" r="12" fill="var(--satin)" ${ink}/><circle cx="50" cy="60" r="6.5" fill="none" stroke="var(--blush)" stroke-width="2"/>`,
  teacup: `<path d="M40 30c-6-8 6-10 0-20M56 30c-6-8 6-10 0-20" ${thin} opacity=".55"/>
    <path d="M72 48c22-4 22 24-2 22" fill="none" ${ink}/>
    <path d="M20 40h56c0 24-10 40-28 40S20 64 20 40z" fill="#fff" ${ink}/>
    <path d="M23 52q7 8 13 0t12 0 12 0 13 0" ${thin}/>
    <ellipse cx="48" cy="84" rx="38" ry="7" fill="var(--blush)" ${ink}/>
    ${miniBow(48, 65, 0.7)}`,
  rose: `<g fill="${leaf}" ${ink}><path d="M28 62C12 60 6 70 6 80c14 2 24-6 22-18z"/><path d="M72 62c16-2 22 8 22 18-14 2-24-6-22-18z"/></g>
    <circle cx="50" cy="48" r="30" fill="var(--satin-light)" ${ink}/>
    <path d="M50 48c5-6 13 1 8 7s-17 4-16-7 16-17 25-7 2 27-14 25-25-17-15-30 32-16 40 0" ${thin}/>`,
  swan: `<path d="M14 62c0 20 18 28 38 28s36-10 36-32c-8 8-18 6-24 2 2 10-10 16-20 10 14-8 16-22 8-32-8-9-4-20 6-20 6 0 10 4 10 10l12 4-12 5c-2-6-8-8-10-4-3 5 8 12 8 22" fill="#fff" ${ink}/><path d="M28 66q12 12 28 6M32 78q14 8 30 0" ${thin}/><circle cx="62" cy="20" r="2.4" fill="var(--wine)"/>${miniBow(52, 44, 0.75)}`,
  bear: `<g fill="#e9cbb4" ${ink}><circle cx="24" cy="30" r="14"/><circle cx="76" cy="30" r="14"/><circle cx="50" cy="54" r="34"/></g><g fill="var(--blush)"><circle cx="24" cy="30" r="6"/><circle cx="76" cy="30" r="6"/></g><ellipse cx="50" cy="65" rx="15" ry="12" fill="#fff6ee" ${ink}/><g fill="var(--wine)"><ellipse cx="37" cy="49" rx="3" ry="4"/><ellipse cx="63" cy="49" rx="3" ry="4"/><ellipse cx="50" cy="60" rx="5" ry="3.5"/></g><path d="M50 63v6M44 70q6 4 12 0" ${thin}/>${miniBow(50, 90, 1)}`,
  kitten: `<path d="M20 56L16 12l24 16q10-3 20 0l24-16-4 44c0 22-14 32-30 32S20 78 20 56z" fill="#fff" ${ink}/><path d="M23 24l12 8-10 10zM77 24l-12 8 10 10z" fill="var(--blush)"/><path d="M34 55q6-7 12 0M54 55q6-7 12 0" ${thin}/><path d="M47 64h6l-3 3.5z" fill="var(--satin)"/><path d="M50 68c-2 5-7 4-8 1M50 68c2 5 7 4 8 1M8 58l18 4M8 72l18-3M92 58l-18 4M92 72l-18-3" ${thin}/>${miniBow(71, 25, 0.8)}`,
  perfume: `<path d="M42 24h16v16H42z" fill="#fff" ${ink}/><circle cx="50" cy="16" r="10" fill="var(--satin-light)" ${ink}/><path d="M50 40c26 0 34 14 34 26 0 16-16 26-34 26S16 82 16 66c0-12 8-26 34-26z" fill="var(--blush)" ${ink}/><path d="M26 62q2-10 14-13" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round"/>${miniBow(50, 40, 1)}`,
  cupcake: `<path d="M22 56h56l-8 36H30z" fill="var(--satin-light)" ${ink}/><path d="M36 58l3 32M50 58v32M64 58l-3 32" ${thin}/><path d="M16 56c-4-12 8-18 16-15-2-14 14-20 22-13 8-6 22 0 18 13 10-2 18 8 12 15z" fill="#fff" ${ink}/><circle cx="52" cy="20" r="9" fill="var(--satin)" ${ink}/><path d="M54 12q4-8 12-8" ${thin}/>`,
  book: `<path d="M22 12h54a6 6 0 016 6v68H26a10 10 0 01-10-10V18a6 6 0 016-6z" fill="var(--satin)" ${ink}/><path d="M26 74h56v12H26a6 6 0 010-12z" fill="#fff6ee" ${ink}/><rect x="32" y="24" width="38" height="26" rx="4" fill="#fff" ${ink}/><path d="M39 34h24M39 41h16" ${thin}/>${miniBow(62, 66, 0.9)}`,
  daisy: `<g fill="#fff" ${ink}>${[0, 45, 90, 135, 180, 225, 270, 315].map((a) => `<ellipse cx="50" cy="22" rx="11" ry="20" transform="rotate(${a} 50 50)"/>`).join("")}</g><circle cx="50" cy="50" r="14" fill="#f3cf7a" ${ink}/>`,
  locket: `<path d="M50 88C24 72 12 56 12 40c0-12 9-20 19-20 8 0 15 5 19 12 4-7 11-12 19-12 10 0 19 8 19 20 0 16-12 32-38 48z" fill="var(--satin-light)" ${ink}/><path d="M50 77C32 65 22 53 22 41c0-7 5-11 10-11 8 0 14 8 18 15 4-7 10-15 18-15 5 0 10 4 10 11 0 12-10 24-28 36z" fill="none" stroke="#fff" stroke-width="3" stroke-dasharray="1 7" stroke-linecap="round"/>${miniBow(50, 26, 1.1)}`,
} as const;

export type StickerName = keyof typeof ART;

export function sticker(name: StickerName, extra = ""): Node {
  const source = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" class="sticker ${extra}" aria-hidden="true" focusable="false">${ART[name]}</svg>`;
  return document.importNode(new DOMParser().parseFromString(source, "image/svg+xml").documentElement, true);
}

// compile-time check: every saved sticker name has art
const covered: Record<Sticker, string> = ART;
void covered;
