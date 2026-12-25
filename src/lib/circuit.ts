/**
 * Autorouter kecil untuk latar papan sirkuit.
 * Jalur berjalan per bundel (bus), hanya menekuk 45 derajat, tidak saling
 * menabrak, dan berhenti di sebuah pad sebelum mengenai teks (keepout).
 */
export type Point = [number, number];

export interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface Trace {
  points: Point[];
  length: number;
  minY: number;
  maxY: number;
  endsInPad: boolean;
  thick: boolean;
}

export interface Board {
  traces: Trace[];
  tracePath: string;
  thickPath: string;
  planePath: string;
  pads: Point[];
}

/** Jarak antar jalur, sama dengan jarak antar kaki chip di CSS (.ic-pins). */
export const PITCH = 14;
const PIN_INSET = 21;
const PIN_LENGTH = 9;

// 8 arah mata angin, searah jarum jam mulai dari timur
const DIRS: Point[] = [
  [1, 0], [Math.SQRT1_2, Math.SQRT1_2], [0, 1], [-Math.SQRT1_2, Math.SQRT1_2],
  [-1, 0], [-Math.SQRT1_2, -Math.SQRT1_2], [0, -1], [Math.SQRT1_2, -Math.SQRT1_2],
];

function seededRandom(seed: number) {
  let s = seed;
  return () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Titik-titik satu jalur yang digeser sejajar sejauh `offset` dari jalur induk. */
function offsetLane(start: Point, steps: { dir: number; len: number }[], offset: number): Point[] {
  const base: Point[] = [start];
  for (const { dir, len } of steps) {
    const [px, py] = base[base.length - 1];
    base.push([px + DIRS[dir][0] * len, py + DIRS[dir][1] * len]);
  }
  return base.map(([x, y], i) => {
    const a = DIRS[steps[Math.max(0, i - 1)].dir];
    const b = DIRS[steps[Math.min(steps.length - 1, i)].dir];
    const nx = -a[1] - b[1];
    const ny = a[0] + b[0];
    const scale = (2 * offset) / (nx * nx + ny * ny);
    return [x + nx * scale, y + ny * scale];
  });
}

export function pointAt(points: Point[], distance: number): Point {
  let rest = distance;
  for (let i = 1; i < points.length; i++) {
    const [ax, ay] = points[i - 1];
    const [bx, by] = points[i];
    const seg = Math.hypot(bx - ax, by - ay);
    if (rest <= seg) {
      const t = seg === 0 ? 0 : rest / seg;
      return [ax + (bx - ax) * t, ay + (by - ay) * t];
    }
    rest -= seg;
  }
  return points[points.length - 1];
}

/** Potongan jalur antara dua jarak, termasuk titik tekuk di antaranya. */
export function slicePath(points: Point[], from: number, to: number): Point[] {
  const out: Point[] = [pointAt(points, from)];
  let walked = 0;
  for (let i = 1; i < points.length - 1; i++) {
    walked += Math.hypot(points[i][0] - points[i - 1][0], points[i][1] - points[i - 1][1]);
    if (walked > from && walked < to) out.push(points[i]);
  }
  out.push(pointAt(points, to));
  return out;
}

const pathLength = (p: Point[]) =>
  p.reduce((sum, pt, i) => (i ? sum + Math.hypot(pt[0] - p[i - 1][0], pt[1] - p[i - 1][1]) : 0), 0);

export function routeBoard(width: number, height: number, keepouts: Rect[], chips: Rect[]): Board {
  const random = seededRandom(8);
  const between = (min: number, max: number) => min + random() * (max - min);
  const cols = Math.ceil(width / PITCH) + 1;
  const rows = Math.ceil(height / PITCH) + 1;
  const taken = new Uint8Array(cols * rows);

  const mark = (x0: number, y0: number, x1: number, y1: number) => {
    for (let r = Math.max(0, Math.floor(y0 / PITCH)); r <= Math.min(rows - 1, Math.floor(y1 / PITCH)); r++)
      for (let c = Math.max(0, Math.floor(x0 / PITCH)); c <= Math.min(cols - 1, Math.floor(x1 / PITCH)); c++)
        taken[r * cols + c] = 1;
  };
  const isTaken = ([x, y]: Point) => taken[Math.floor(y / PITCH) * cols + Math.floor(x / PITCH)] === 1;
  const isOutside = ([x, y]: Point) => x < 0 || y < 0 || x >= width || y >= height;

  for (const k of keepouts) mark(k.x - 16, k.y - 12, k.x + k.w + 16, k.y + k.h + 12);
  for (const c of chips) mark(c.x, c.y, c.x + c.w, c.y + c.h);

  const traces: Trace[] = [];
  const pads: Point[] = [];

  const addBus = (
    start: Point,
    steps: { dir: number; len: number }[],
    lanes: number,
    origin: 'chip' | 'edge' | 'pad'
  ) => {
    // Bus latar diberi jarak lebih lega daripada bus dari kaki chip
    const gap = origin === 'chip' ? PITCH : PITCH * 2;
    const thickLane = origin === 'chip' ? -1 : Math.floor(random() * lanes * 1.6);
    const added: Point[][] = [];
    for (let lane = 0; lane < lanes; lane++) {
      const full = offsetLane(start, steps, (lane - (lanes - 1) / 2) * gap);
      const total = pathLength(full);
      const grace = origin === 'pad' ? 0 : PITCH * 1.5;
      let reach = total;
      let leavesBoard = false;
      for (let d = grace; d <= total; d += PITCH / 2) {
        const p = pointAt(full, d);
        if (isOutside(p)) {
          reach = d;
          leavesBoard = true;
          break;
        }
        if (isTaken(p)) {
          reach = d - PITCH * 1.5;
          break;
        }
      }
      // Ujung dibuat bertingkat supaya pad dalam satu bundel tidak menumpuk
      if (!leavesBoard && reach === total) reach -= lane * gap;
      if (reach < PITCH * 3) continue;

      const points = slicePath(full, 0, reach);
      const ys = points.map((p) => p[1]);
      traces.push({
        points,
        length: reach,
        minY: Math.min(...ys),
        maxY: Math.max(...ys),
        endsInPad: !leavesBoard,
        thick: lane === thickLane,
      });
      if (!leavesBoard) pads.push(points[points.length - 1]);
      if (origin === 'pad') pads.push(points[0]);
      added.push(points);
    }
    for (const points of added) {
      const len = pathLength(points);
      for (let d = 0; d <= len; d += PITCH / 2) {
        const [x, y] = pointAt(points, d);
        mark(x - PITCH, y - PITCH, x + PITCH, y + PITCH);
      }
    }
  };

  const wander = (dir: number, scale = 1) => {
    const turn = random() < 0.5 ? 1 : 7;
    const second = (dir + turn) % 8;
    const third = random() < 0.65 ? dir : (second + turn) % 8;
    return [
      { dir, len: between(90, 300) * scale },
      { dir: second, len: between(70, 220) * scale },
      { dir: third, len: between(200, 620) * scale },
    ];
  };

  // 1. Bus yang keluar dari kaki chip
  for (const chip of chips) {
    const isLarge = chip.h > 150;
    const sides = isLarge ? [0, 2, 4, 6] : [2, 6];
    for (const dir of sides) {
      const horizontal = dir === 0 || dir === 4;
      const side = horizontal ? chip.h : chip.w;
      const pins = Math.floor((side - PIN_INSET * 2) / PITCH);
      const lanes = Math.min(pins, isLarge ? 8 : 4);
      const groups = isLarge && !horizontal ? [0.24, 0.76] : [0.5];
      for (const g of groups) {
        const first = Math.round(pins * g - lanes / 2);
        const along = PIN_INSET + PITCH * (first + lanes / 2);
        const start: Point = horizontal
          ? [dir === 0 ? chip.x + chip.w + PIN_LENGTH : chip.x - PIN_LENGTH, chip.y + along]
          : [chip.x + along, dir === 2 ? chip.y + chip.h + PIN_LENGTH : chip.y - PIN_LENGTH];
        addBus(start, wander(dir, isLarge ? 0.8 : 0.35), lanes, 'chip');
      }
    }
  }

  // 2. Bus yang masuk dari tepi kiri dan kanan papan
  for (let y = 110; y < height; y += 210) {
    addBus([-4, y + between(-40, 40)], wander(0), 2 + Math.floor(random() * 3), 'edge');
    addBus([width + 4, y + between(-40, 40)], wander(4), 2 + Math.floor(random() * 3), 'edge');
  }

  // 3. Bus pengisi di area yang masih kosong
  const fillers = Math.round((width * height) / 60000);
  for (let i = 0; i < fillers; i++) {
    const start: Point = [between(0, width), between(0, height)];
    if (isTaken(start)) continue;
    addBus(start, wander(Math.floor(random() * 4) * 2, 0.9), 1 + Math.floor(random() * 3), 'pad');
  }

  // 4. Bidang tembaga samar di sisi papan
  let planePath = '';
  for (let y = 520, i = 0; y < height - 300; y += 860, i++) {
    const w = Math.min(width * 0.24, 340);
    const [edge, inward] = i % 2 ? [width, -1] : [0, 1];
    const x = (d: number) => (edge + inward * d).toFixed(1);
    planePath += `M${x(0)} ${y}L${x(w * 0.6)} ${y}L${x(w)} ${y + w * 0.4}L${x(w)} ${y + 190}L${x(w * 0.7)} ${y + 190 + w * 0.3}L${x(0)} ${y + 190 + w * 0.3}Z`;
  }

  const toPath = (list: Trace[]) =>
    list
    .map((t) => 'M' + t.points.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join('L'))
    .join('');
  return {
    traces,
    tracePath: toPath(traces.filter((t) => !t.thick)),
    thickPath: toPath(traces.filter((t) => t.thick)),
    planePath,
    pads,
  };
}
