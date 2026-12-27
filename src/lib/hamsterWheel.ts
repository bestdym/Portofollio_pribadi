import type { RobotPose } from './robot';

/**
 * Roda hamster: robot berlari di dalam lingkaran bertanda `data-robot-wheel`,
 * dan bagian `data-robot-wheel-spin` berputar mengikuti langkahnya.
 */
export interface Wheel {
  x: number;
  y: number;
  /** Jari-jari lintasan tempat kaki berpijak */
  r: number;
}

const RUN_RATE = 2.4; // putaran roda saat berlari, radian per detik
const LOOP_RATE = 6; // saat robot ikut terbawa berputar
const JUMP_MS = 620;
const TURN = Math.PI * 2;

/** Roda yang bagian bawahnya terlihat di layar */
export function findWheel(minBottom: number, maxBottom: number): Wheel | null {
  const el = document.querySelector('[data-robot-wheel]');
  if (!el) return null;
  const { left, top, width, bottom } = el.getBoundingClientRect();
  if (!width || bottom < minBottom || bottom > maxBottom) return null;
  return { x: left + width / 2, y: top + width / 2, r: width / 2 };
}

export function createHamsterWheel(scale: number) {
  let inside = false;
  let leap: { at: number; fromX: number; fromY: number } | null = null;
  let angle = 0; // posisi robot, 0 di dasar roda, positif ke kanan
  let rate = 0; // kecepatan roda, positif saat robot berlari ke kanan
  let spin = 0; // sudut roda
  let dir: 1 | -1 = 1;
  let turnAt = 0;
  let loopAt = 0;
  let looped: number | null = null; // sudut yang sudah ditempuh saat terbawa

  const turnWheel = (dt: number) => {
    if (Math.abs(rate) < 0.01) return;
    spin = (spin + rate * dt) % TURN;
    const el = document.querySelector<SVGElement>('[data-robot-wheel-spin]');
    if (el) el.style.transform = `rotate(${spin}rad)`;
  };

  return {
    direction: () => (rate < 0 ? -1 : 1),

    /** Kemiringan badan supaya kaki selalu menghadap lintasan, radian */
    tilt: () => (inside && !leap ? -angle : 0),

    /** Robot tidak di dalam roda: rodanya melambat sendiri. True kalau baru keluar. */
    leave(dt: number) {
      const was = inside;
      inside = false;
      leap = null;
      looped = null;
      angle = 0;
      rate *= Math.exp(-1.6 * dt);
      turnWheel(dt);
      return was;
    },

    /** Satu frame. Mengubah `pos` dan mengembalikan pose robot. `pace` 0 berarti diam. */
    step(
      wheel: Wheel,
      pos: { x: number; y: number },
      now: number,
      dt: number,
      pace: number
    ): RobotPose {
      if (!inside) {
        inside = true;
        leap = { at: now, fromX: pos.x, fromY: pos.y };
      }
      if (leap) {
        const t = (now - leap.at) / JUMP_MS;
        if (t < 1) {
          const floor = wheel.y + wheel.r;
          pos.x = leap.fromX + (wheel.x - leap.fromX) * t;
          pos.y = leap.fromY + (floor - leap.fromY) * t - Math.sin(t * Math.PI) * 20 * scale;
          return 'jump';
        }
        leap = null;
        turnAt = now + 5000;
        loopAt = now + 4000;
      }

      // Sesekali berhenti melangkah dan ikut terbawa roda satu putaran penuh
      if (looped === null && pace === 1 && now > loopAt && Math.abs(rate) > RUN_RATE * 0.9) {
        looped = 0;
      }
      if (looped !== null) {
        rate += (dir * LOOP_RATE - rate) * Math.min(1, dt * 5);
        turnWheel(dt);
        angle -= rate * dt;
        looped += Math.abs(rate) * dt;
        if (looped >= TURN) {
          angle += dir * TURN;
          looped = null;
          loopAt = now + 7000 + Math.random() * 6000;
          turnAt = Math.max(turnAt, now + 2000);
        }
      } else {
        if (now > turnAt) {
          dir = dir === 1 ? -1 : 1;
          turnAt = now + 5000 + Math.random() * 4000;
        }
        rate += (dir * RUN_RATE * pace - rate) * Math.min(1, dt * 3);
        turnWheel(dt);
        // Berlari sedikit menanjak, naik turun seperti hamster yang mengejar roda
        const climb = (rate / RUN_RATE) * (0.34 + 0.16 * Math.sin(now / 650));
        angle += (climb - angle) * Math.min(1, dt * 5);
      }

      pos.x = wheel.x + Math.sin(angle) * wheel.r;
      pos.y = wheel.y + Math.cos(angle) * wheel.r;
      if (looped !== null) return 'held';
      if (Math.abs(rate) < 0.25) return 'stand';
      return Math.abs(rate) < RUN_RATE * 0.6 ? 'walk' : 'run';
    },
  };
}
