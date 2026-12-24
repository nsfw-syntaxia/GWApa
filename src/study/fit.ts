/** Splits a title into at most two short lines, ending in "…" when it can't all fit. */
export function twoLines(text: string, width = 22): string[] {
  const words = text.trim().split(/\s+/);
  const lines: string[] = [""];
  for (let word of words) {
    const line = lines[lines.length - 1]!;
    if (line && `${line} ${word}`.length <= width) {
      lines[lines.length - 1] = `${line} ${word}`;
      continue;
    }
    if (line) lines.push("");
    // a single word longer than a line gets broken
    while (word.length > width) {
      lines[lines.length - 1] = word.slice(0, width);
      word = word.slice(width);
      lines.push("");
    }
    lines[lines.length - 1] = word;
  }
  const used = lines.filter(Boolean);
  if (used.length <= 2) return used;
  return [used[0]!, `${used[1]!.slice(0, width - 1)}…`];
}
