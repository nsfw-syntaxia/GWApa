/* Placement maths for the week calendar. Pure. */
export const minutes = (time: string): number => {
  const [h, m] = time.split(":").map(Number);
  return h! * 60 + m!;
};

export interface Slot<T> { item: T; from: number; to: number; lane: number; lanes: number }

/** Lays out one day. Classes that overlap share the column side by side. */
export function layoutDay<T extends { start: string; end: string }>(items: readonly T[]): Slot<T>[] {
  const sorted = items
    .map((item) => ({ item, from: minutes(item.start), to: Math.max(minutes(item.end), minutes(item.start) + 30), lane: 0, lanes: 1 }))
    .sort((a, b) => a.from - b.from || a.to - b.to);
  let group: Slot<T>[] = [];
  let ends: number[] = [];
  const close = () => {
    for (const s of group) s.lanes = ends.length;
    group = [];
    ends = [];
  };
  for (const slot of sorted) {
    if (ends.every((end) => end <= slot.from)) close();
    const free = ends.findIndex((end) => end <= slot.from);
    slot.lane = free < 0 ? ends.length : free;
    ends[slot.lane] = slot.to;
    group.push(slot);
  }
  close();
  return sorted;
}

/** Whole hours the grid has to cover: at least 8am to 5pm. */
export function hourRange(items: readonly { start: string; end: string }[]): [number, number] {
  const from = Math.min(8, ...items.map((c) => Math.floor(minutes(c.start) / 60)));
  const to = Math.max(17, ...items.map((c) => Math.ceil(minutes(c.end) / 60)));
  return [from, to];
}
