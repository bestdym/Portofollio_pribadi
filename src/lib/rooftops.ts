import type { RobotPose } from './robot';

/**
 * Robot berlari di atas deretan kartu seperti di atap gedung. Kartunya sendiri
 * ikut bergeser, jadi posisi robot disimpan relatif terhadap atap yang diinjak.
 */
export interface Roof {
  el: Element;
  left: number;
  right: number;
  top: number;
  center: number;
}

const RUN_SPEED = 270; // px per detik
const EDGE = 32; // jarak kaki dari ujung atap yang melengkung
const LAND_IN = 34; // seberapa jauh dari ujung saat mendarat
const TRICK_LENGTH = 130; // panjang lompatan di atap yang sama
const TELEPORT = 200; // carousel berpindah salinan: atap melompat sejauh ini

const clamp = (v: number, min: number, max: number) => Math.max(min, Math.min(max, v));

/** Atap yang terlihat dan bisa diinjak, urut dari kiri ke kanan */
export function findRoofs(minX: number, maxX: number, minTop: number, maxTop: number): Roof[] {
  const roofs: Roof[] = [];
  document.querySelectorAll('[data-robot-roof]').forEach((el) => {
    const { left, right, top } = el.getBoundingClientRect();
    if (top < minTop || top > maxTop || right - EDGE < minX || left + EDGE > maxX) return;
    roofs.push({ el, left, right, top, center: (left + right) / 2 });
  });
  return roofs;
}

export function createRooftopRun(scale: number) {
  let roof: Roof | null = null; // atap yang diinjak atau dituju
  let offset = 0; // jarak dari tengah atap
  let dir: 1 | -1 = 1;
  let leap: { at: number; ms: number; height: number; fromX: number; fromY: number } | null = null;
  let restUntil = 0;
  let nextTrick = 0;

  const limit = (r: Roof) => (r.right - r.left) / 2 - EDGE;

  const leapTo = (to: Roof, at: number, pos: { x: number; y: number }, now: number) => {
    const distance = Math.hypot(to.center + at - pos.x, to.top - pos.y);
    leap = {
      at: now,
      ms: clamp(380 + distance * 0.55, 440, 850),
      height: 17 * scale,
      fromX: pos.x,
      fromY: pos.y,
    };
    roof = to;
    offset = at;
  };

  const nearest = (roofs: Roof[], x: number) =>
    roofs.reduce((a, b) => (Math.abs(b.center - x) < Math.abs(a.center - x) ? b : a));

  return {
    direction: () => dir,

    /** Turun dari atap. Mengembalikan true kalau tadinya memang di atas atap. */
    leave() {
      const was = roof !== null;
      roof = null;
      leap = null;
      return was;
    },

    /** Satu frame. Mengubah `pos` dan mengembalikan pose robot. `pace` 0 berarti diam. */
    step(
      roofs: Roof[],
      pos: { x: number; y: number },
      now: number,
      dt: number,
      pace: number
    ): RobotPose {
      const minX = 8 + 7 * scale;
      const maxX = window.innerWidth - 23 * scale;

      // Cari lagi atap yang sama; setelah carousel berpindah salinan, pakai
      // kembarannya yang kini berada di tempat itu
      if (roof) {
        const previous: Roof = roof;
        const same = roofs.find((r) => r.el === previous.el);
        const twin = nearest(roofs, previous.center);
        if (same && Math.abs(same.center - previous.center) < TELEPORT) roof = same;
        else if (Math.abs(twin.center - previous.center) < TELEPORT / 2) roof = twin;
        else roof = null;
      }
      if (!roof) {
        const to = nearest(roofs, pos.x);
        const at = clamp(clamp(pos.x, minX, maxX) - to.center, -limit(to), limit(to));
        leapTo(to, at, pos, now);
      }
      const on = roof as unknown as Roof;

      if (leap) {
        const t = (now - leap.at) / leap.ms;
        // Kartu tujuan bisa bergeser keluar layar selagi robot di udara
        const landX = clamp(on.center + offset, minX, maxX);
        if (t < 1) {
          pos.x = leap.fromX + (landX - leap.fromX) * t;
          pos.y =
            leap.fromY + (on.top - leap.fromY) * t - Math.sin(t * Math.PI) * leap.height;
          return 'jump';
        }
        leap = null;
        offset = landX - on.center;
        if (Math.random() < 0.2) restUntil = now + 900;
        nextTrick = now + 500 + Math.random() * 1800;
      }

      const still = pace === 0 || now < restUntil;
      if (!still) offset += dir * RUN_SPEED * pace * dt;

      // Terbawa kartu ke tepi layar: berbalik dan berlari ke dalam
      if (on.center + offset < minX) {
        offset = minX - on.center;
        dir = 1;
      } else if (on.center + offset > maxX) {
        offset = maxX - on.center;
        dir = -1;
      }

      const edge = limit(on);
      if (offset * dir >= edge) {
        const next = roofs[roofs.findIndex((r) => r.el === on.el) + dir];
        const at = next ? -dir * (limit(next) - LAND_IN) : 0;
        const landing = next ? next.center + at : -1;
        pos.x = on.center + offset;
        pos.y = on.top;
        if (next && landing > minX && landing < maxX) {
          leapTo(next, at, pos, now);
          return 'jump';
        }
        offset = dir * edge;
        dir = dir === 1 ? -1 : 1;
      } else if (!still && pace === 1 && now > nextTrick) {
        // Sesekali melompat di atap yang sama
        nextTrick = now + 1500 + Math.random() * 2000;
        const at = offset + dir * TRICK_LENGTH;
        if (at * dir < edge && on.center + at > minX && on.center + at < maxX) {
          pos.x = on.center + offset;
          pos.y = on.top;
          leapTo(on, at, pos, now);
          return 'jump';
        }
      }

      pos.x = on.center + offset;
      pos.y = on.top;
      if (still) return 'stand';
      return pace < 1 ? 'walk' : 'run';
    },
  };
}
