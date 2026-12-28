import { ICONS, PIXEL_COLORS } from './pixelArt';

export type RobotPose = 'stand' | 'walk' | 'run' | 'jump' | 'climb' | 'cling' | 'held' | 'trophy' | 'type' | 'build' | 'juggle' | 'mail' | 'sleep';

export type RobotEvent = 'busy' | 'sent' | 'failed';
/** Beri tahu robot tentang kejadian di halaman, misalnya pesan terkirim. */
export const tellRobot = (event: RobotEvent) =>
  window.dispatchEvent(new CustomEvent<RobotEvent>('robot', { detail: event }));

export const ROBOT_COLS = 46;
export const ROBOT_ROWS = 36;
export const ROBOT_W = 14;
export const ROBOT_H = 16;

const HEAD = [
  '......YY......',
  '......DD......',
  '.BBBBBBBBBBBB.',
  'BBBBBBBBBBBBBB',
  'BBKKKKKKKKKKBB',
  'BBKKKKKKKKKKBB',
  'BBKKKKKKKKKKBB',
  'BBKKKKKKKKKKBB',
  'BBBBBBBBBBBBBB',
  '.DDDDDDDDDDDD.',
];
const BODY = ['...BBBBBBBB...', '...BBWBYBBB...', '...DDDDDDDD...'];

const BITS = ['#FFC42E', '#2B59FF', '#14181F', '#8FA9FF'];
export const CHEER_MS = 1040;

export interface RobotFrame {
  now: number;
  pose: RobotPose;
  /** Milidetik sejak mulai bersorak */
  cheer: number;
  sad: boolean;
  /** Arah pandang, masing-masing -1, 0, atau 1 */
  lookX: number;
  lookY: number;
  /** Membawa piala: di tangan kanan (1), kiri (-1), atau tidak (0) */
  trophy: -1 | 0 | 1;
}

/** Garis tepi putih, supaya robot biru tetap terlihat di atas section biru */
function outline(ctx: CanvasRenderingContext2D) {
  const { data } = ctx.getImageData(0, 0, ROBOT_COLS, ROBOT_ROWS);
  const filled = (x: number, y: number) =>
    x >= 0 && y >= 0 && x < ROBOT_COLS && y < ROBOT_ROWS && data[(y * ROBOT_COLS + x) * 4 + 3] > 0;
  ctx.fillStyle = '#FFFFFF';
  for (let y = 0; y < ROBOT_ROWS; y++) {
    for (let x = 0; x < ROBOT_COLS; x++) {
      if (filled(x, y)) continue;
      if (filled(x - 1, y) || filled(x + 1, y) || filled(x, y - 1) || filled(x, y + 1)) {
        ctx.fillRect(x, y, 1, 1);
      }
    }
  }
}

export function drawRobot(ctx: CanvasRenderingContext2D, frame: RobotFrame) {
  drawBody(ctx, frame);
  outline(ctx);
  // Huruf Z digambar terakhir supaya tidak ikut diberi garis tepi
  if (frame.pose === 'sleep') drawSnore(ctx, frame.now);
}

function drawSnore(ctx: CanvasRenderingContext2D, now: number) {
  ctx.fillStyle = '#FFFFFF';
  for (let i = 0; i < 2; i++) {
    const t = (now / 3600 + i / 2) % 1;
    const x = Math.round((ROBOT_COLS + ROBOT_W) / 2 + 2 + t * 6);
    const y = Math.round(ROBOT_ROWS - ROBOT_H + 1 - t * 13);
    ctx.fillRect(x, y, 4, 1);
    ctx.fillRect(x + 2, y + 1, 1, 1);
    ctx.fillRect(x + 1, y + 2, 1, 1);
    ctx.fillRect(x, y + 3, 4, 1);
  }
}

function drawBody(ctx: CanvasRenderingContext2D, frame: RobotFrame) {
  const { now, pose, cheer, sad, lookX, lookY } = frame;
  const px = (color: string, x: number, y: number, w = 1, h = 1) => {
    ctx.fillStyle = PIXEL_COLORS[color] ?? color;
    ctx.fillRect(Math.round(x), Math.round(y), w, h);
  };
  const sprite = (rows: string[], x: number, y: number) =>
    rows.forEach((row, r) =>
      [...row].forEach((key, c) => {
        if (key !== '.') px(key, x + c, y + r);
      })
    );

  ctx.clearRect(0, 0, ROBOT_COLS, ROBOT_ROWS);
  const beat = Math.floor(now / (pose === 'run' ? 75 : 130));
  const cheering = cheer >= 0 && cheer < CHEER_MS && pose !== 'held';
  const hop = cheering ? (cheer % (CHEER_MS / 2)) / (CHEER_MS / 2) : 0;
  const x = (ROBOT_COLS - ROBOT_W) / 2;
  const floor = ROBOT_ROWS - Math.round(Math.sin(hop * Math.PI) * 7);
  const walking = pose === 'walk' || pose === 'run';
  const bob = pose === 'sleep' ? Math.floor(now / 900) % 2 : walking ? beat % 2 : 0;
  const top = floor - ROBOT_H + bob;

  const legs = (lx: number, i: number) => {
    // Memanjat: kaki menjepit garis dan bergantian turun
    if (pose === 'climb' || pose === 'cling') {
      px('D', x + (i ? 8 : 4), floor - 3, 2, pose === 'climb' && beat % 2 === i ? 1 : 3);
      return;
    }
    // Melompat: kaki terbuka dan terlipat
    if (pose === 'jump') {
      px('D', lx + (i ? 1 : -1), floor - 3, 2, 2);
      return;
    }
    const raised = walking && beat % 2 === i ? 1 : 0;
    const dangle = pose === 'held' ? (beat + i) % 2 : 0;
    px('D', lx, floor - 3 + bob, 2, 3 - bob - raised - dangle);
  };
  legs(x + 4, 0);
  legs(x + 8, 1);
  sprite(BODY, x, top + 10);
  sprite(HEAD, x, top);
  if (pose !== 'sleep' && Math.floor(now / 700) % 2) px('W', x + 6, top, 2, 1);

  for (const ex of [x + 4, x + 8]) {
    if (cheering) {
      px('Y', ex, top + 6);
      px('Y', ex + 1, top + 5);
      px('Y', ex + 2, top + 6);
    } else if (pose === 'held') {
      px('W', ex, top + 4, 2, 3);
    } else if (pose === 'sleep' || sad || now % 3600 < 140) {
      px('W', ex, top + 6, 2, 1);
    } else {
      px('W', ex + lookX, top + 5 + lookY, 2, 2);
    }
  }

  const arm = (left: boolean, up: boolean) =>
    px('D', left ? x + 1 : x + 11, up ? top + 8 : top + 10, 2, up ? 4 : 3);

  if (frame.trophy) {
    const right = frame.trophy > 0;
    const lift = pose === 'run' || pose === 'walk' ? beat % 2 : Math.floor(now / 600) % 2;
    px('D', right ? x + 13 : x - 1, top + 5, 2, 7);
    sprite(ICONS.trophy, right ? x + 13 : x - 10, top - 4 - lift);
    if (cheering || pose === 'held' || pose === 'jump') px('D', right ? x - 1 : x + 13, top + 7, 2, 4);
    else arm(right, walking && beat % 2 === 0);
    return;
  }

  if (cheering || pose === 'held') {
    px('D', x - 1, top + 6 + (beat % 2), 2, 4);
    px('D', x + 13, top + 7 - (beat % 2), 2, 4);
    return;
  }

  switch (pose) {
    case 'trophy':
      arm(true, false);
      px('D', x + 13, top + 5, 2, 7);
      sprite(ICONS.trophy, x + 13, top - 4 - (Math.floor(now / 600) % 2));
      break;
    case 'type':
      arm(true, false);
      px('D', x + 11, top + 11 + (beat % 2), 5, 2);
      px('G', x + 15, ROBOT_ROWS - 3, 9, 1);
      px('K', x + 15, ROBOT_ROWS - 2, 9, 2);
      px('K', x + 23, ROBOT_ROWS - 9, 2, 8);
      break;
    case 'build': {
      const placed = Math.floor(now / 1100) % 6;
      const strike = now % 550 < 160;
      arm(true, false);
      for (let i = 0; i < Math.min(4, placed + 1); i++) {
        const drop = i === placed ? Math.max(0, 5 - Math.floor((now % 1100) / 70)) : 0;
        px(i % 2 ? 'Y' : 'W', x + 19 + (i % 2), ROBOT_ROWS - 5 * (i + 1) - drop, 8, 5);
        px('K', x + 21 + (i % 2), ROBOT_ROWS - 5 * (i + 1) - drop + 2, 4, 1);
      }
      px('D', x + 12, strike ? top + 10 : top + 7, 2, 3);
      px('K', x + 14, strike ? top + 10 : top + 3, strike ? 3 : 1, strike ? 1 : 5);
      px('G', strike ? x + 16 : x + 12, strike ? top + 9 : top + 1, strike ? 3 : 5, strike ? 4 : 3);
      break;
    }
    case 'climb':
    case 'cling': {
      const reach = pose === 'climb' ? (beat % 2) * 3 : 0;
      px('D', x - 1, top + 3 + reach, 2, 8 - reach);
      px('D', x + 13, top + 6 - reach, 2, 5 + reach);
      break;
    }
    case 'run':
      arm(true, beat % 2 === 0);
      arm(false, beat % 2 === 1);
      break;
    case 'jump':
      px('D', x - 1, top + 7, 2, 4);
      px('D', x + 13, top + 7, 2, 4);
      break;
    case 'juggle':
      arm(true, beat % 4 < 2);
      arm(false, beat % 4 >= 2);
      BITS.forEach((color, i) => {
        const t = (now / 1500 + i / BITS.length) % 1;
        px(color, x - 4 + t * 20, top + 6 - Math.sin(t * Math.PI) * 20, 3, 3);
      });
      break;
    case 'mail':
      arm(true, false);
      px('D', x + 12, top + 10, 3, 2);
      sprite(ICONS.mail, x + 14, top + 5);
      break;
    case 'sleep':
      arm(true, false);
      arm(false, false);
      break;
    default:
      arm(true, false);
      arm(false, false);
  }
}
