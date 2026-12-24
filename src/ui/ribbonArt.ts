/* Draws the ribbon trail: a lace band with satin threaded through it and a bow leading. */
type Point = readonly [number, number];
export interface TrailColours { satin: string; soft: string; edge: string }

/** Points an even distance apart from head to tail, with the turns rounded off. */
function along(body: readonly Point[], gap: number): Point[] {
  const mid = (a: Point, b: Point): Point => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  const path: Point[] = [];
  const curve = (a: Point, via: Point, b: Point) => {
    for (let i = 0; i < 24; i++) {
      const t = i / 24;
      const at = (n: 0 | 1) => (1 - t) ** 2 * a[n] + 2 * (1 - t) * t * via[n] + t ** 2 * b[n];
      path.push([at(0), at(1)]);
    }
  };
  const last = body.length - 1;
  curve(body[0]!, mid(body[0]!, mid(body[0]!, body[1]!)), mid(body[0]!, body[1]!));
  for (let i = 1; i < last; i++) curve(mid(body[i - 1]!, body[i]!), body[i]!, mid(body[i]!, body[i + 1]!));
  const end = mid(body[last - 1]!, body[last]!);
  curve(end, mid(end, body[last]!), body[last]!);
  path.push(body[last]!);

  const out: Point[] = [path[0]!];
  let carry = 0;
  for (let i = 1; i < path.length; i++) {
    let [ax, ay] = path[i - 1]!;
    const [bx, by] = path[i]!;
    let left = Math.hypot(bx - ax, by - ay);
    while (carry + left >= gap) {
      const t = (gap - carry) / left;
      ax += (bx - ax) * t;
      ay += (by - ay) * t;
      left = Math.hypot(bx - ax, by - ay);
      carry = 0;
      out.push([ax, ay]);
    }
    carry += left;
  }
  return out;
}

function dot(c: CanvasRenderingContext2D, x: number, y: number, r: number, fill: string | CanvasGradient): void {
  c.beginPath();
  c.arc(x, y, r, 0, Math.PI * 2);
  c.fillStyle = fill;
  c.fill();
}

function line(c: CanvasRenderingContext2D, points: readonly Point[], width: number, style: string, dash: number[] = []): void {
  c.beginPath();
  points.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
  c.lineWidth = width;
  c.strokeStyle = style;
  c.lineCap = c.lineJoin = "round";
  c.setLineDash(dash);
  c.stroke();
  c.setLineDash([]);
}

export function drawPearl(c: CanvasRenderingContext2D, x: number, y: number, r: number, { satin, soft }: TrailColours): void {
  const shine = c.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.1, x, y, r);
  shine.addColorStop(0, "#ffffff");
  shine.addColorStop(0.55, "#fbe9ee");
  shine.addColorStop(1, soft);
  dot(c, x, y, r, shine);
  c.lineWidth = 1.8;
  c.strokeStyle = satin;
  c.stroke();
}

function bow(c: CanvasRenderingContext2D, x: number, y: number, size: number, { satin, edge }: TrailColours): void {
  c.save();
  c.translate(x, y);
  c.scale(size, size);
  c.lineJoin = "round";
  const part = (draw: () => void) => {
    c.beginPath();
    draw();
    c.closePath();
    c.fillStyle = satin;
    c.fill();
    c.lineWidth = 2.2 / size;
    c.strokeStyle = edge;
    c.stroke();
  };
  for (const k of [-1, 1]) {
    // streamer, then loop on top of it
    part(() => {
      c.moveTo(k * 0.05, 0.05);
      c.quadraticCurveTo(k * 0.3, 0.35, k * 0.52, 0.78);
      c.lineTo(k * 0.34, 0.68);
      c.lineTo(k * 0.2, 0.84);
      c.quadraticCurveTo(k * 0.18, 0.4, 0, 0.12);
    });
    part(() => {
      c.moveTo(0, 0);
      c.bezierCurveTo(k * 0.25, -0.55, k * 0.95, -0.62, k * 0.9, -0.1);
      c.bezierCurveTo(k * 0.86, 0.34, k * 0.3, 0.22, 0, 0);
    });
  }
  part(() => c.ellipse(0, 0, 0.17, 0.19, 0, 0, Math.PI * 2));
  c.restore();
}

export function drawTrail(c: CanvasRenderingContext2D, body: readonly Point[], cell: number, colours: TrailColours): void {
  // scalloped lace: overlapping rounds, outlined first and filled after
  const scallops = along(body, cell * 0.24);
  scallops.forEach(([x, y]) => dot(c, x, y, cell * 0.33, colours.satin));
  scallops.forEach(([x, y]) => dot(c, x, y, cell * 0.33 - 1.5, "#ffffff"));
  // then the satin threaded down the middle, with its stitching
  const fine = along(body, 3);
  line(c, fine, cell * 0.44, "#ffffff");
  line(c, fine, cell * 0.24, colours.satin);
  line(c, fine, 2, "#ffffff", [5, 7]);
  const [x, y] = body[0]!;
  bow(c, x, y, cell * 0.7, colours);
}
