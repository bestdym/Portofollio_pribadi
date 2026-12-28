import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  GUIDE_SECTIONS,
  LINES,
  NAV_SECTIONS,
  ROBOT_NAME,
  buildQuestions,
  type GuideSection,
  type NavSection,
} from '../data/robotLines';
import { useActiveSection } from '../hooks/useActiveSection';
import type { Project } from '../hooks/usePortfolioData';
import Navbar from './layout/Navbar';
import { createRooftopRun, findRoofs } from '../lib/rooftops';
import {
  CHEER_MS,
  ROBOT_COLS,
  ROBOT_H,
  ROBOT_ROWS,
  ROBOT_W,
  drawRobot,
  type RobotEvent,
  type RobotPose,
} from '../lib/robot';

const WALK_SPEED = 240; // px per detik
const RUN_SPEED = 460;
const KEEP_AWAY = 120; // berhenti sebelum menutupi kursor
const HOP_MS = 480;
const READ_MS = 2000; // lama melihat section sampai dianggap sudah dibaca
const SLEEP_MS = 25000;
const INVITE_EVERY_MS = 10000; // jeda ajakan bertanya selama robot belum disentuh
const LEDGE_MIN_TOP = 150;
const RAIL_LINE = 0.5; // tinggi kaki robot di layar saat memanjat garis
const BUBBLE_W = 232;
const PANEL_W = 300;
const SCREEN_GAP = 20;
const BUBBLE_GAP = 14;

const ACTIVITY: Record<string, RobotPose> = {
  awards: 'trophy',
  blog: 'type',
  projects: 'build',
  skills: 'juggle',
  contact: 'mail',
};

interface Bubble {
  text: string;
  goTo?: GuideSection;
  menu?: boolean;
  /** Pertanyaan yang sedang dijawab */
  question?: string;
  /** Ajakan bertanya: balonnya bisa diklik untuk membuka menu */
  invite?: boolean;
}

/** Menu dan jawaban tetap terbuka sampai ditutup pengunjung */
const isPanel = (bubble: Bubble | null) => Boolean(bubble?.menu || bubble?.question);

const clamp = (v: number, min: number, max: number) => Math.max(min, Math.min(max, v));

/**
 * Satu robot pemandu. Ia berjalan di tepi bawah layar mengikuti kursor, dan
 * naik ke elemen bertanda `data-robot-ledge` saat elemen itu terlihat. Di atas
 * deretan elemen `data-robot-roof` ia berlari dan melompat sendiri, dan pada garis
 * `data-robot-rail` ia memanjat mengikuti gulir.
 */
export default function Robot({ projects }: { projects: Project[] }) {
  const rootRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const navRef = useRef<HTMLButtonElement>(null);
  const activeSection = useActiveSection();
  const questions = useMemo(() => buildQuestions(projects), [projects]);
  const [scale] = useState(() => (window.innerWidth < 768 ? 3 : 4));
  const [bubble, setBubble] = useState<Bubble | null>(null);
  const [muted, setMuted] = useState(false);
  const [unread, setUnread] = useState<GuideSection[]>(() => GUIDE_SECTIONS.map((s) => s.id));
  const reduceMotion = useReducedMotion();

  // Dibaca oleh loop animasi, jadi tidak perlu memicu render
  const live = useRef({
    bubble,
    muted,
    cheerAt: -Infinity,
    sad: false,
    busy: false,
    quietUntil: 0,
    /** Dipanggil lewat tombol menu: robot berdiri di bawah tombol itu */
    summoned: false,
    /** Sedang memanjat garis Experience di tengah layar */
    climbing: false,
    /** Sudah pernah diklik atau diangkat */
    touched: false,
    /** Section yang sengaja dipilih pengunjung, jadi tidak perlu ditegur di sana */
    chosen: null as NavSection | null,
  });
  useEffect(() => {
    live.current.bubble = bubble;
    live.current.muted = muted;
  }, [bubble, muted]);

  const hideTimer = useRef(0);
  const say = useCallback((next: Bubble, ms = 5500) => {
    window.clearTimeout(hideTimer.current);
    setBubble(next);
    live.current.bubble = next;
    if (isPanel(next)) return;
    live.current.summoned = false;
    hideTimer.current = window.setTimeout(() => setBubble(null), ms);
  }, []);
  const close = useCallback(() => {
    window.clearTimeout(hideTimer.current);
    live.current.summoned = false;
    setBubble(null);
  }, []);
  useEffect(() => () => window.clearTimeout(hideTimer.current), []);

  const goTo = (id: NavSection) => {
    close();
    live.current.chosen = id;
    // Tunggu gulirnya selesai sebelum bicara lagi
    live.current.quietUntil = performance.now() + 1500;
    document
      .getElementById(id)
      ?.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth' });
  };

  useEffect(() => {
    const onEvent = (e: Event) => {
      const event = (e as CustomEvent<RobotEvent>).detail;
      live.current.busy = event === 'busy';
      live.current.sad = event === 'failed';
      if (event === 'sent') live.current.cheerAt = performance.now();
      if (event === 'failed') window.setTimeout(() => (live.current.sad = false), 6000);
      say({ text: LINES[event] });
    };
    window.addEventListener('robot', onEvent);
    return () => window.removeEventListener('robot', onEvent);
  }, [say]);

  // Panel: fokus masuk ke dalam, tutup dengan Escape atau klik di luar
  const panelOpen = isPanel(bubble);
  const panelText = panelOpen ? bubble?.text : null;
  useEffect(() => {
    if (!panelText) return;
    const panels = rootRef.current?.querySelectorAll('[data-bubble]');
    panels?.[panels.length - 1]?.querySelector('button')?.focus({ preventScroll: true });
  }, [panelText]);
  useEffect(() => {
    if (!panelOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      close();
      navRef.current?.focus({ preventScroll: true });
    };
    const onOutside = (e: PointerEvent) => {
      const at = e.target as Node;
      if (!rootRef.current?.contains(at) && !navRef.current?.contains(at)) close();
    };
    window.addEventListener('keydown', onKey);
    window.addEventListener('pointerdown', onOutside);
    return () => {
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('pointerdown', onOutside);
    };
  }, [panelOpen, close]);

  // Pemandu: tahu section mana yang sudah dibaca, dilewati, atau baru dibuka
  useEffect(() => {
    const read = new Set<GuideSection>();
    const hinted = new Set<GuideSection>();
    const nagged = new Set<GuideSection>();
    let current: GuideSection | null = null;
    let since = performance.now();

    const hello = window.setTimeout(() => {
      if (!live.current.muted && !live.current.bubble) say({ text: LINES.hello, invite: true }, 6000);
    }, 2000);

    const tick = window.setInterval(() => {
      const middle = window.innerHeight / 2;
      const index = GUIDE_SECTIONS.findIndex(({ id }) => {
        const r = document.getElementById(id)?.getBoundingClientRect();
        return r && r.top <= middle && r.bottom > middle;
      });
      const now = performance.now();
      const id = index < 0 ? null : GUIDE_SECTIONS[index].id;
      if (id !== current) {
        current = id;
        since = now;
        return;
      }
      if (!id) return;
      if (now - since > READ_MS && !read.has(id)) {
        read.add(id);
        setUnread(GUIDE_SECTIONS.map((s) => s.id).filter((s) => !read.has(s)));
      }
      // Bicara hanya setelah pengunjung berhenti di satu tempat
      if (now - since < 900 || now < live.current.quietUntil) return;
      if (live.current.muted || live.current.bubble) return;
      const missed = GUIDE_SECTIONS.slice(0, index).filter(
        (s) => !read.has(s.id) && !nagged.has(s.id)
      );
      if (missed.length && live.current.chosen !== id) {
        // Cukup menegur sekali per lompatan
        const [skipped] = missed;
        missed.forEach((s) => nagged.add(s.id));
        say({ text: LINES.skipped(skipped.label), goTo: skipped.id }, 8000);
      } else if (!hinted.has(id)) {
        hinted.add(id);
        say({ text: GUIDE_SECTIONS[index].hint });
      }
    }, 300);

    return () => {
      window.clearTimeout(hello);
      window.clearInterval(tick);
    };
  }, [say]);

  // Mengajak bertanya setiap beberapa detik, berhenti setelah robot disentuh
  useEffect(() => {
    let quietSince = performance.now();
    let next = 0;
    const timer = window.setInterval(() => {
      const { bubble: open, muted: silent, touched } = live.current;
      const now = performance.now();
      if (touched) {
        window.clearInterval(timer);
        return;
      }
      // Jangan menyela orang yang sedang mengetik atau membaca artikel
      const occupied =
        live.current.climbing ||
        document.hidden ||
        document.body.style.overflow === 'hidden' ||
        document.activeElement?.matches('input, textarea');
      if (open || silent || occupied) {
        quietSince = now;
        return;
      }
      if (now - quietSince < INVITE_EVERY_MS) return;
      say({ text: LINES.invites[next % LINES.invites.length], invite: true }, 4500);
      next += 1;
    }, 500);
    return () => window.clearInterval(timer);
  }, [say]);

  // Gerak dan gambar
  useEffect(() => {
    const root = rootRef.current;
    const canvas = canvasRef.current;
    const button = buttonRef.current;
    const ctx = canvas?.getContext('2d', { willReadFrequently: true });
    if (!root || !canvas || !button || !ctx) return;

    const half = (ROBOT_W * scale) / 2;
    const reach = (ROBOT_COLS * scale) / 2; // termasuk barang yang dibawa di kanan
    const pointer = { x: -1, y: -1, movedAt: -Infinity };
    const rooftops = createRooftopRun(scale);
    const pos = { x: window.innerWidth - reach, y: window.innerHeight };
    let goal = pos.x;
    let ledge: Element | null = null;
    let hop: { at: number; fromX: number; fromY: number } | null = null;
    let drag: { startX: number; startY: number; moved: boolean } | null = null;
    let suppressClick = false;
    let activeAt = performance.now();
    let stillSince = 0;
    let scrolledAt = -Infinity;
    let last = performance.now();
    let lastDraw = 0;
    let carrying = false; // sedang membawa piala
    let frame = 0;

    const onMove = (e: PointerEvent) => {
      activeAt = performance.now();
      if (e.pointerType === 'touch' && !drag) return;
      pointer.x = e.clientX;
      pointer.y = e.clientY;
      pointer.movedAt = activeAt;
      if (drag && Math.hypot(e.clientX - drag.startX, e.clientY - drag.startY) > 8 && !drag.moved) {
        drag.moved = true;
        live.current.touched = true;
        say({ text: LINES.held });
      }
    };
    const onDown = (e: PointerEvent) => {
      activeAt = performance.now();
      // Di layar sentuh, robot mendatangi tempat yang diketuk
      if (e.pointerType === 'touch') {
        pointer.x = e.clientX;
        pointer.y = e.clientY;
      }
    };
    const onGrab = (e: PointerEvent) => {
      drag = { startX: e.clientX, startY: e.clientY, moved: false };
      suppressClick = false;
      button.setPointerCapture(e.pointerId);
    };
    const onDrop = () => {
      if (drag?.moved) {
        suppressClick = true;
        hop = null;
        ledge = null;
        falling = 1;
        goal = pos.x;
      }
      drag = null;
    };
    const onClickCapture = (e: MouseEvent) => {
      if (!suppressClick) return;
      suppressClick = false;
      e.preventDefault();
      e.stopPropagation();
    };
    const onScroll = () => {
      activeAt = performance.now();
      scrolledAt = activeAt;
    };
    let falling = 0; // kecepatan jatuh, 0 berarti sedang berpijak

    const loop = (now: number) => {
      frame = requestAnimationFrame(loop);
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const state = live.current;

      // Pijakan: elemen bertanda yang terlihat, selain itu tepi bawah layar
      let target: Element | null = null;
      let floor = vh;
      let min = half + 8;
      let max = vw - reach;
      const atEnd = window.scrollY + vh > document.documentElement.scrollHeight - 60;
      document.querySelectorAll('[data-robot-ledge]').forEach((el) => {
        const r = el.getBoundingClientRect();
        // Garis footer baru dipakai saat halaman sudah habis
        if (el.closest('footer') && !atEnd) return;
        if (r.top > LEDGE_MIN_TOP && r.top < vh - 12) {
          target = el;
          floor = r.top;
          min = Math.max(half + 8, r.left + half);
          max = Math.min(vw - reach, r.right - half);
        }
      });

      // Garis Experience: robot berpegangan di tengah layar dan ikut turun
      const line = reduceMotion ? null : document.querySelector('[data-robot-rail]');
      const rail = line?.getBoundingClientRect();
      const onRail = Boolean(rail && rail.top < vh * RAIL_LINE && rail.bottom > vh * RAIL_LINE);
      state.climbing = onRail;
      if (rail && onRail) {
        target = line;
        floor = vh * RAIL_LINE;
        min = max = rail.left + rail.width / 2;
      }

      if (state.summoned && navRef.current) {
        const r = navRef.current.getBoundingClientRect();
        target = navRef.current;
        floor = r.bottom + 12 + ROBOT_H * scale;
        min = max = vw - PANEL_W / 2 - SCREEN_GAP;
      }

      // Atap: robot berlari di atasnya, kecuali sedang dipanggil atau diangkat
      const roofs =
        reduceMotion || state.summoned ? [] : findRoofs(half + 8, vw - reach, 90 + ROBOT_H, vh - 60);
      let playPose: RobotPose | null = null;

      let moving = false;
      const held = Boolean(drag?.moved);
      if (held) {
        pos.x = clamp(pointer.x, half, vw - half);
        pos.y = clamp(pointer.y + (ROBOT_H * scale) / 2, ROBOT_H * scale, vh);
        rooftops.leave();
      } else if (roofs.length && !falling) {
        // Berhenti kalau kursor mendekat supaya mudah diklik
        const near =
          now - pointer.movedAt < 2500 &&
          Math.hypot(pointer.x - pos.x, pointer.y - (pos.y - half)) < (state.bubble ? 190 : 110);
        const stay = isPanel(state.bubble) || state.bubble?.goTo || drag || near;
        // Sambil bicara ia berjalan pelan supaya balonnya terbaca
        const pace = stay ? 0 : state.bubble ? 0.45 : 1;
        playPose = rooftops.step(roofs, pos, now, dt, pace);
        hop = null;
        ledge = null;
        goal = pos.x;
      } else {
        if (rooftops.leave()) {
          ledge = target;
          hop = { at: now, fromX: pos.x, fromY: pos.y };
        }
        // Dijatuhkan di atas atap
        const under = falling
          ? roofs.find((r) => pos.x > r.left && pos.x < r.right && pos.y <= r.top + 40)
          : undefined;
        if (under) floor = under.top;
        // Diam saat ada tombol di balon supaya bisa diklik
        const waiting = isPanel(state.bubble) || state.bubble?.goTo || drag;
        if (!waiting && !reduceMotion && pointer.x >= 0 && Math.abs(pointer.x - pos.x) > KEEP_AWAY) {
          goal = pointer.x + (pos.x > pointer.x ? 1 : -1) * (KEEP_AWAY * 0.65);
        } else if (waiting) {
          goal = pos.x;
        }
        goal = clamp(goal, min, max);
        const gap = goal - pos.x;
        if (Math.abs(gap) > 3) {
          const speed = Math.abs(gap) > 420 ? RUN_SPEED : WALK_SPEED;
          pos.x += reduceMotion ? gap : Math.sign(gap) * Math.min(Math.abs(gap), speed * dt);
          moving = !reduceMotion;
        }

        if (falling) {
          falling += 2600 * dt;
          pos.y += falling * dt;
          ledge = target;
          if (pos.y >= floor) {
            pos.y = floor;
            falling = 0;
            state.cheerAt = now;
            say({ text: LINES.landed[Math.floor(Math.random() * LINES.landed.length)] }, 2500);
          }
        } else {
          if (target !== ledge) {
            ledge = target;
            if (!reduceMotion) hop = { at: now, fromX: pos.x, fromY: pos.y };
          }
          const t = hop ? (now - hop.at) / HOP_MS : 1;
          // Mendarat di atas pijakan, bukan di udara sebelahnya. Panggilan dari
          // tombol menu: lompat langsung ke sana
          const landX = hop && (state.summoned ? goal : clamp(hop.fromX, min, max));
          const leaps = hop !== null && landX !== null && landX !== hop.fromX;
          if (hop && t < 1) {
            if (leaps) pos.x = hop.fromX + (landX - hop.fromX) * t;
            pos.y = hop.fromY + (floor - hop.fromY) * t - Math.sin(t * Math.PI) * 70;
          } else {
            if (leaps) pos.x = landX;
            hop = null;
            pos.y = floor;
          }
        }
      }

      root.style.transform = `translate3d(${Math.round(pos.x)}px, ${Math.round(pos.y)}px, 0)`;
      // Balon tetap di dalam layar. Saat berganti ucapan ada dua balon sesaat;
      // yang terakhir adalah yang baru.
      const bubbles = root.querySelectorAll<HTMLElement>('[data-bubble]');
      const box = bubbles[bubbles.length - 1];
      const boxH = box?.offsetHeight ?? 0;
      const boxHalf = (box?.offsetWidth ?? 0) / 2 + SCREEN_GAP - 4;
      const shift = clamp(pos.x, boxHalf, Math.max(boxHalf, vw - boxHalf)) - pos.x;
      root.style.setProperty('--shift', `${Math.round(shift)}px`);

      // Kalau di atas kepala tertutup tombol menu, balon pindah ke bawah kaki
      let rise = ROBOT_H * scale + BUBBLE_GAP + (carrying ? 3 * scale : 0);
      const nav = navRef.current?.getBoundingClientRect();
      const underNav = nav && pos.x + shift + boxHalf > nav.left;
      if (pos.y - rise - boxH < (underNav ? nav.bottom + 6 : 10)) {
        rise = -boxH - (state.summoned ? 0 : BUBBLE_GAP);
        rise = Math.max(rise, pos.y - vh + 8);
      }
      root.style.setProperty('--rise', `${Math.round(rise)}px`);

      if (now - lastDraw < 1000 / 14) return;
      lastDraw = now;
      if (moving || held || state.bubble) stillSince = now;

      let section = '';
      for (const { id } of GUIDE_SECTIONS) {
        const r = document.getElementById(id)?.getBoundingClientRect();
        if (!r) continue;
        if (r.top <= vh * 0.6 && r.bottom > vh * 0.6) section = id;
      }
      const atFooter = target !== null && (target as Element).closest('footer') !== null;

      let pose: RobotPose = 'stand';
      if (held) pose = 'held';
      else if (playPose) pose = playPose;
      else if (onRail && !state.summoned && !hop && !falling)
        pose = now - scrolledAt < 160 ? 'climb' : 'cling';
      else if (moving || state.busy) pose = 'walk';
      else if (!state.bubble && (atFooter || now - activeAt > SLEEP_MS)) pose = 'sleep';
      else if (now - stillSince > 900) pose = ACTIVITY[section] ?? 'stand';

      // Di Awards ia mengantar piala, juga selagi berlari di atas podium
      carrying = !held && pose !== 'sleep' && section === 'awards';

      const running = pose === 'run' || pose === 'jump';
      const look = (d: number) => (pointer.x < 0 || Math.abs(d) < 40 ? 0 : Math.sign(d));
      drawRobot(ctx, {
        now: reduceMotion ? 1000 : now,
        pose,
        cheer: reduceMotion ? CHEER_MS : now - state.cheerAt,
        sad: state.sad,
        trophy: !carrying ? 0 : playPose && rooftops.direction() < 0 ? -1 : 1,
        lookX: running ? rooftops.direction() : look(pointer.x - pos.x),
        lookY: running ? 0 : Math.max(0, look(pointer.y - (pos.y - 10 * scale))),
      });
    };

    frame = requestAnimationFrame(loop);
    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('pointerdown', onDown, { passive: true });
    window.addEventListener('scroll', onScroll, { passive: true });
    button.addEventListener('pointerdown', onGrab);
    button.addEventListener('pointerup', onDrop);
    button.addEventListener('pointercancel', onDrop);
    button.addEventListener('click', onClickCapture, true);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerdown', onDown);
      window.removeEventListener('scroll', onScroll);
      button.removeEventListener('pointerdown', onGrab);
      button.removeEventListener('pointerup', onDrop);
      button.removeEventListener('pointercancel', onDrop);
      button.removeEventListener('click', onClickCapture, true);
    };
  }, [scale, reduceMotion, say]);

  const openMenu = () =>
    say({ text: unread.length ? LINES.menu : LINES.menuDone, menu: true });

  const toggleMenu = (summon: boolean) => {
    live.current.touched = true;
    if (panelOpen) {
      close();
      return;
    }
    live.current.summoned = summon;
    live.current.cheerAt = performance.now();
    openMenu();
  };

  const toggleMuted = () => {
    say({ text: muted ? LINES.talkReply : LINES.quietReply }, 2500);
    setMuted(!muted);
  };

  const choice =
    'px-2.5 py-2 text-xs font-semibold cursor-pointer transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pixel-blue';

  const quiet = `${choice} text-neutral-600 hover:text-pixel-ink underline underline-offset-2`;
  const sectionLabel = (id: NavSection) => NAV_SECTIONS.find((s) => s.id === id)?.label ?? '';

  return (
    <>
      <Navbar
        ref={navRef}
        label={sectionLabel(activeSection)}
        open={panelOpen}
        onToggle={() => toggleMenu(true)}
      />
      <div
        ref={rootRef}
        className="fixed top-0 left-0 z-[45] w-0 h-0 pointer-events-none"
      >
        <canvas
          ref={canvasRef}
          width={ROBOT_COLS}
          height={ROBOT_ROWS}
          aria-hidden="true"
          className="absolute bottom-0 max-w-none [image-rendering:pixelated]"
          style={{
            width: ROBOT_COLS * scale,
            height: ROBOT_ROWS * scale,
            left: (-ROBOT_COLS * scale) / 2,
          }}
        />
        <button
          ref={buttonRef}
          type="button"
          onClick={() => toggleMenu(false)}
          aria-label={`Talk to ${ROBOT_NAME} the robot`}
          aria-expanded={panelOpen}
          className="absolute bottom-0 pointer-events-auto touch-none cursor-grab active:cursor-grabbing focus-visible:outline-2 focus-visible:outline-pixel-blue"
          style={{ width: ROBOT_W * scale, height: ROBOT_H * scale, left: (-ROBOT_W * scale) / 2 }}
        />

        <AnimatePresence>
          {bubble && (
            <motion.div
              key={bubble.text}
              data-bubble
              // Ajakan berulang tidak dibacakan pembaca layar supaya tidak mengganggu
              role={panelOpen ? 'dialog' : bubble.invite ? undefined : 'status'}
              onClick={bubble.invite ? () => toggleMenu(false) : undefined}
              aria-label={panelOpen ? `${ROBOT_NAME} menu` : undefined}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.14 }}
              className={`absolute w-max ${bubble.invite ? 'cursor-pointer' : ''}`}
              style={{ bottom: 'var(--rise)', left: 'var(--shift)', x: '-50%' }}
            >
              <div
                className="pixel-frame pointer-events-auto max-h-[calc(100vh-7rem)] overflow-y-auto px-3.5 py-3 text-sm leading-snug font-medium text-pixel-ink"
                style={panelOpen ? { width: PANEL_W } : { maxWidth: BUBBLE_W }}
              >
                {bubble.question && <p className="mb-1.5 font-bold">{bubble.question}</p>}
                <p className={`whitespace-pre-line ${bubble.menu ? 'font-bold' : ''}`}>{bubble.text}</p>

                {bubble.goTo && (
                  <div className="mt-3 flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => goTo(bubble.goTo!)}
                      className={`${choice} bg-pixel-blue text-white hover:bg-pixel-ink`}
                    >
                      {bubble.question ? LINES.goTo(sectionLabel(bubble.goTo)) : LINES.takeMe}
                    </button>
                    {bubble.question && (
                      <button type="button" onClick={openMenu} className={quiet}>
                        {LINES.back}
                      </button>
                    )}
                  </div>
                )}

                {bubble.menu && (
                  <>
                    <div className="mt-2.5 grid grid-cols-3 gap-1.5">
                      {NAV_SECTIONS.map(({ id, label }) => (
                        <button
                          key={id}
                          type="button"
                          onClick={() => goTo(id)}
                          aria-current={id === activeSection ? 'page' : undefined}
                          className={`${choice} first:col-span-3 ${
                            id === activeSection
                              ? 'bg-pixel-ink text-white'
                              : unread.includes(id as GuideSection)
                                ? 'bg-pixel-blue text-white hover:bg-pixel-ink'
                                : 'bg-tint-blue text-pixel-ink hover:bg-pixel-blue hover:text-white'
                          }`}
                        >
                          {label}
                        </button>
                      ))}
                    </div>
                    <p className="mt-4 mb-1 font-bold">{LINES.ask}</p>
                    {questions.map((q) => (
                      <button
                        key={q.ask}
                        type="button"
                        onClick={() => say({ text: q.answer, question: q.ask, goTo: q.goTo })}
                        className={`${choice} block w-full text-left hover:bg-tint-blue`}
                      >
                        {q.ask}
                      </button>
                    ))}
                    <button type="button" onClick={toggleMuted} className={`${quiet} mt-2`}>
                      {muted ? LINES.talk : LINES.quiet}
                    </button>
                  </>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </>
  );
}
