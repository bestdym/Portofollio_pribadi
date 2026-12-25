import { useEffect, useRef, useState } from 'react';
import { useReducedMotion } from 'framer-motion';
import { routeBoard, slicePath, type Board, type Rect } from '../../lib/circuit';

const PULSE_SPEED = 300; // px per detik
const PULSE_TAIL = 120;
// Putih, merah muda pucat, lavender, ungu
const PULSE_COLORS = ['255, 255, 255', '245, 208, 254', '216, 180, 254', '192, 132, 252'];
const TAIL_SLICES = 6;
const PAD_FLASH_MS = 650;

/**
 * Papan sirkuit di belakang seluruh halaman. Harus menjadi anak dari elemen
 * `relative` yang membungkus halaman.
 *
 * - `data-ic` pada elemen: jalur keluar dari kaki-kakinya.
 * - `data-keepout` pada elemen: jalur tidak lewat di belakangnya.
 *
 * Jalur digambar sekali sebagai SVG. Hanya pulsa yang digambar tiap frame,
 * di canvas seukuran layar.
 */
export function CircuitBoard() {
  const rootRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [board, setBoard] = useState<(Board & { width: number; height: number }) | null>(null);
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    const page = rootRef.current?.parentElement;
    if (!page) return;
    let timer = 0;

    const layout = () => {
      const origin = page.getBoundingClientRect();
      const measure = (selector: string): Rect[] =>
        Array.from(page.querySelectorAll<HTMLElement>(selector))
          .map((el) => el.getBoundingClientRect())
          .filter((r) => r.width > 0 && r.height > 0)
          .map((r) => ({ x: r.left - origin.left, y: r.top - origin.top, w: r.width, h: r.height }));
      const width = Math.round(origin.width);
      const height = Math.round(origin.height);
      setBoard({
        ...routeBoard(width, height, measure('[data-keepout]'), measure('[data-ic]')),
        width,
        height,
      });
    };
    const schedule = () => {
      window.clearTimeout(timer);
      timer = window.setTimeout(layout, 120);
    };

    const observer = new ResizeObserver(schedule);
    observer.observe(page);
    document.fonts?.ready.then(schedule);
    return () => {
      observer.disconnect();
      window.clearTimeout(timer);
    };
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    const root = rootRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !root || !ctx || !board || reduceMotion) return;

    const pulses = board.traces
      .filter((t) => t.length > 150)
      .filter((_, i) => i % 3 === 0)
      .map((trace, i) => {
        const travel = ((trace.length + PULSE_TAIL) / PULSE_SPEED) * 1000;
        const cycle = travel + 1800 + ((i * 977) % 4200);
        return {
          trace,
          cycle,
          phase: (i * 1613) % cycle,
          color: PULSE_COLORS[i % PULSE_COLORS.length],
        };
      });
    const sparks = board.pads.filter((_, i) => i % 4 === 0);

    let frame = 0;
    const draw = (now: number) => {
      frame = requestAnimationFrame(draw);
      const ratio = Math.min(2, window.devicePixelRatio || 1);
      const w = canvas.clientWidth;
      const h = canvas.clientHeight;
      if (canvas.width !== Math.round(w * ratio) || canvas.height !== Math.round(h * ratio)) {
        canvas.width = Math.round(w * ratio);
        canvas.height = Math.round(h * ratio);
      }
      const top = canvas.getBoundingClientRect().top - root.getBoundingClientRect().top;
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      ctx.clearRect(0, 0, w, h);
      ctx.translate(0, -top);
      ctx.lineWidth = 3;
      ctx.lineJoin = 'round';

      // Sebagian pad berkedip pelan, masing-masing dengan irama sendiri
      sparks.forEach(([x, y], i) => {
        if (y < top - 10 || y > top + h + 10) return;
        const glow = 0.5 - 0.5 * Math.cos((now / (3200 + (i % 3) * 1000)) * Math.PI * 2 + i);
        ctx.fillStyle = `rgba(255, 255, 255, ${0.1 + glow * 0.7})`;
        ctx.beginPath();
        ctx.arc(x, y, 3, 0, Math.PI * 2);
        ctx.fill();
      });

      for (const { trace, cycle, phase, color } of pulses) {
        if (trace.maxY < top - 20 || trace.minY > top + h + 20) continue;
        const elapsed = (now + phase) % cycle;
        const head = (elapsed / 1000) * PULSE_SPEED;

        if (head - PULSE_TAIL < trace.length) {
          for (let s = 0; s < TAIL_SLICES; s++) {
            const from = Math.max(0, head - PULSE_TAIL + (s * PULSE_TAIL) / TAIL_SLICES);
            const to = Math.min(trace.length, head - PULSE_TAIL + ((s + 1) * PULSE_TAIL) / TAIL_SLICES);
            if (to <= from) continue;
            ctx.strokeStyle = `rgba(${color}, ${(s + 1) / TAIL_SLICES})`;
            ctx.beginPath();
            slicePath(trace.points, from, to).forEach(([x, y], i) =>
              i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)
            );
            ctx.stroke();
          }
        }

        // Pad menyala sebentar saat pulsa sampai
        const sinceArrival = elapsed - (trace.length / PULSE_SPEED) * 1000;
        if (trace.endsInPad && sinceArrival > 0 && sinceArrival < PAD_FLASH_MS) {
          const t = sinceArrival / PAD_FLASH_MS;
          const [x, y] = trace.points[trace.points.length - 1];
          ctx.strokeStyle = `rgba(${color}, ${1 - t})`;
          ctx.beginPath();
          ctx.arc(x, y, 5 + t * 11, 0, Math.PI * 2);
          ctx.stroke();
        }
      }
    };
    frame = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(frame);
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
    };
  }, [board, reduceMotion]);

  return (
    <div ref={rootRef} aria-hidden="true" className="absolute inset-0 pointer-events-none">
      <div className="board-glow sticky top-0 h-screen -mb-[100vh]" />
      {board && (
        <svg
          width={board.width}
          height={board.height}
          className="absolute top-0 left-0"
          fill="none"
        >
          <path d={board.planePath} fill="var(--color-trace)" fillOpacity="0.14" stroke="var(--color-trace)" strokeOpacity="0.4" strokeWidth="2" />
          <path d={board.tracePath} stroke="var(--color-trace)" strokeOpacity="0.6" strokeWidth="2" />
          <path d={board.thickPath} stroke="var(--color-pad)" strokeOpacity="0.6" strokeWidth="3.5" />
          <g fill="var(--color-board)" stroke="var(--color-pad)" strokeOpacity="0.8" strokeWidth="2">
            {board.pads.map(([x, y], i) => (
              <circle key={i} cx={x} cy={y} r="4.5" />
            ))}
          </g>
        </svg>
      )}
      <canvas ref={canvasRef} className="sticky top-0 block w-full h-screen" />
    </div>
  );
}
