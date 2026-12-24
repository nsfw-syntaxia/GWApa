/* Draws one semester onto a canvas so it can be saved as a picture. No names on it. */
import { computeGwa } from "../calc";
import { loadAccent, mix } from "../theme";
import type { Subject, Term } from "../types";
import { formlessDialog } from "./dialog";
import { h } from "./dom";

const W = 1080;

/** The header bow, as canvas paths in its 160 x 94 box. */
function drawBow(c: CanvasRenderingContext2D, x: number, y: number, scale: number): void {
  const loop = new Path2D("M77 30C60 12 31 3 21 14c-10 12 14 29 56 21zM68 30C55 18 35 12 29 19c-5 7 14 17 39 13z");
  const tails = [
    new Path2D("M76 35C70 52 57 62 48 86l9-5 5 9c3-24 15-37 21-53z"),
    new Path2D("M84 35c5 18 19 28 27 49l-9-4-6 8c-1-23-14-37-19-51z"),
    new Path2D("M73 25h14v15H73z"),
  ];
  c.save();
  c.translate(x - 80 * scale, y);
  c.scale(scale, scale);
  c.fill(loop, "evenodd");
  for (const t of tails) c.fill(t);
  c.translate(160, 0);
  c.scale(-1, 1);
  c.fill(loop, "evenodd");
  c.restore();
}

function wrap(c: CanvasRenderingContext2D, text: string, width: number): string[] {
  const lines = [""];
  for (const word of text.split(/\s+/)) {
    const next = lines[lines.length - 1] ? `${lines[lines.length - 1]} ${word}` : word;
    if (c.measureText(next).width <= width || !lines[lines.length - 1]) lines[lines.length - 1] = next;
    else lines.push(word);
  }
  return lines.slice(0, 2);
}

function paint(canvas: HTMLCanvasElement, term: Term): void {
  const accent = loadAccent();
  const wine = mix(accent, "#16060c", 0.76);
  const soft = mix(accent, "#56464c", 0.42);
  const c = canvas.getContext("2d")!;
  const rowHeight = 108;
  const height = 650 + term.subjects.length * rowHeight;
  canvas.width = W;
  canvas.height = height;
  c.fillStyle = mix(accent, "#ffffff", 0.08);
  c.fillRect(0, 0, W, height);
  c.fillStyle = "#fffcfa";
  c.strokeStyle = mix(accent, "#ffffff", 0.3);
  c.lineWidth = 3;
  for (const inset of [40, 54]) {
    c.beginPath();
    c.roundRect(inset, inset, W - inset * 2, height - inset * 2, 44 - (inset - 40));
    if (inset === 40) c.fill();
    c.stroke();
  }
  c.fillStyle = accent;
  drawBow(c, W / 2, 78, 1.5);
  c.textAlign = "center";
  c.fillStyle = wine;
  c.font = '600 46px "Playfair Display", serif';
  c.fillText(term.name, W / 2, 285, W - 180);

  const columns = [760, 860, 960];
  c.font = '700 22px "Quicksand", sans-serif';
  c.fillStyle = accent;
  ["UNITS", "MID", "FINAL"].forEach((t, i) => c.fillText(t, columns[i]!, 355));
  c.textAlign = "left";
  c.fillText("CODE / DESCRIPTION", 110, 355);

  term.subjects.forEach((s: Subject, i) => {
    const y = 385 + i * rowHeight;
    c.fillStyle = mix(accent, "#ffffff", 0.16);
    c.fillRect(100, y - 8, W - 200, 2);
    c.textAlign = "left";
    c.fillStyle = wine;
    c.font = '700 30px "Quicksand", sans-serif';
    c.fillText(s.excl ? `${s.code} (not in GWA)` : s.code, 110, y + 36, 580);
    c.fillStyle = soft;
    c.font = '500 22px "Quicksand", sans-serif';
    wrap(c, s.desc, 560).forEach((line, n) => c.fillText(line, 110, y + 66 + n * 24, 580));
    c.textAlign = "center";
    c.fillStyle = wine;
    c.font = '500 30px "Quicksand", sans-serif';
    [String(s.units), s.mid || "–", s.final || "–"].forEach((t, n) => c.fillText(t, columns[n]!, y + 48, 90));
  });

  const gwa = computeGwa(term.subjects).gwa;
  const bottom = height - 180;
  c.textAlign = "center";
  c.fillStyle = accent;
  c.font = '700 22px "Quicksand", sans-serif';
  c.fillText("TERM GWA", W / 2, bottom - 34);
  c.fillStyle = wine;
  c.font = '600 62px "Playfair Display", serif';
  c.fillText(gwa === null ? "–" : gwa.toFixed(3), W / 2, bottom + 28);
  c.font = '400 44px "Parisienne", cursive';
  c.fillText("gwapa", W / 2, height - 84);
}

export function openGradeCard(term: Term, focusKey: string): void {
  const canvas = h("canvas", { class: "gradecard", role: "img", "aria-label": `Grade card for ${term.name}` });
  const save = () =>
    canvas.toBlob((blob) => {
      if (!blob) return;
      const url = URL.createObjectURL(blob);
      h("a", { href: url, download: "gwapa-grade-card.png" }).click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    });
  formlessDialog(
    "Grade card",
    [canvas, h("p", { class: "hint" }, "It stays on your device unless you share it."), h("button", { type: "button", class: "save-card", onclick: save }, "Save image")],
    focusKey,
  );
  const fonts = ['600 46px "Playfair Display"', '500 30px "Quicksand"', '700 30px "Quicksand"', '400 44px "Parisienne"'];
  paint(canvas, term);
  void Promise.all(fonts.map((f) => document.fonts.load(f))).then(() => paint(canvas, term));
}
