import React, { useRef, useState, useEffect, useCallback } from 'react';
import {
  motion,
  useScroll,
  useTransform,
  useSpring,
  useMotionValue,
} from 'framer-motion';
import { ArrowDown } from 'lucide-react';
import { siteProfile } from '../../config/siteProfile';
import { SocialLinksBar } from '../SocialLinksBar';

const SCRAMBLE_CHARS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#$%&*+';

interface ScrambleWordProps {
  text: string;
  startDelayMs?: number;
  durationMs?: number;
  className?: string;
  scramblingClassName?: string;
  hoverColor?: string;
  replayKey?: number;
}

function ScrambleWord({
  text,
  startDelayMs = 0,
  durationMs = 950,
  className = '',
  scramblingClassName = 'text-neutral-400',
  hoverColor,
  replayKey = 0,
}: ScrambleWordProps) {
  const [displayChars, setDisplayChars] = useState<string[]>(() =>
    text.split('').map((ch) =>
      ch === ' '
        ? ' '
        : SCRAMBLE_CHARS[Math.floor(Math.random() * SCRAMBLE_CHARS.length)]
    )
  );
  const [resolvedCount, setResolvedCount] = useState(0);

  useEffect(() => {
    let rafId = 0;
    let lastScrambleTick = 0;
    const startTime = performance.now();
    const totalChars = text.length;

    setResolvedCount(0);

    const animate = (now: number) => {
      const elapsed = now - startTime;
      const decodeElapsed = Math.max(0, elapsed - startDelayMs);
      const progress = Math.min(1, decodeElapsed / durationMs);
      // Smooth ease-out curve so letters lock in briskly at first and settle crisply
      const eased = 1 - Math.pow(1 - progress, 1.4);
      const locked = Math.floor(eased * totalChars);

      if (locked >= totalChars) {
        setDisplayChars(text.split(''));
        setResolvedCount(totalChars);
        return;
      }

      if (now - lastScrambleTick >= 36) {
        lastScrambleTick = now;
        setResolvedCount(locked);
        setDisplayChars(
          text.split('').map((targetChar, idx) => {
            if (targetChar === ' ' || idx < locked) {
              return targetChar;
            }
            return SCRAMBLE_CHARS[
              Math.floor(Math.random() * SCRAMBLE_CHARS.length)
            ];
          })
        );
      }

      rafId = requestAnimationFrame(animate);
    };

    rafId = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(rafId);
  }, [text, startDelayMs, durationMs, replayKey]);

  return (
    <span className={`inline-flex justify-center ${className}`}>
      {text.split('').map((targetChar, i) => {
        const isLocked = i < resolvedCount;
        const shownChar = displayChars[i] ?? targetChar;

        return (
          <motion.span
            key={`${text}-${i}`}
            whileHover={{
              y: -6,
              scale: 1.04,
              ...(hoverColor ? { color: hoverColor } : {}),
            }}
            transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
            className="relative inline-block will-change-transform cursor-default"
          >
            {/* Invisible target glyph preserves exact native kerning width (zero horizontal wobble) */}
            <span aria-hidden="true" className="invisible">
              {targetChar}
            </span>
            <span
              className={`absolute inset-0 flex items-center justify-center transition-colors duration-150 ${
                isLocked ? '' : scramblingClassName
              }`}
            >
              {shownChar}
            </span>
          </motion.span>
        );
      })}
    </span>
  );
}

export default function HeroSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start start', 'end start'],
  });

  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 200,
    damping: 36,
    restDelta: 0.001,
  });

  // Subtle pointer-reactive parallax for midground ambient shapes
  const pointerX = useMotionValue(0);
  const pointerY = useMotionValue(0);
  const smoothPointerX = useSpring(pointerX, { stiffness: 120, damping: 30 });
  const smoothPointerY = useSpring(pointerY, { stiffness: 120, damping: 30 });

  const handleMouseMove = (e: React.MouseEvent<HTMLElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    pointerX.set(nx * 40);
    pointerY.set(ny * 28);
  };

  // Layer 1 (Far Background): Wide-drifting watermark & counter-rotating rings
  const bgWatermarkY = useTransform(smoothProgress, [0, 1], [0, 320]);
  const bgWatermarkScale = useTransform(smoothProgress, [0, 1], [1, 1.24]);
  const ringRotate = useTransform(smoothProgress, [0, 1], [0, 140]);
  const ringY = useTransform(smoothProgress, [0, 1], [0, 240]);
  const innerRingRotate = useTransform(smoothProgress, [0, 1], [0, -90]);
  const innerRingY = useTransform(smoothProgress, [0, 1], [0, 150]);

  // Layer 2 (Midground Orbs): Strong opposite horizontal + vertical drift
  const orbLeftX = useTransform(smoothProgress, [0, 1], [0, -210]);
  const orbLeftY = useTransform(smoothProgress, [0, 1], [0, 240]);
  const orbRightX = useTransform(smoothProgress, [0, 1], [0, 210]);
  const orbRightY = useTransform(smoothProgress, [0, 1], [0, -190]);

  // Layer 3 (Foreground Content): Clear staggered Z-depth speeds on scroll
  const contentScale = useTransform(smoothProgress, [0, 1], [1, 0.86]);
  const contentOpacity = useTransform(smoothProgress, [0, 0.88], [1, 0.05]);

  const headingY = useTransform(smoothProgress, [0, 1], [0, -155]);
  const lineOneX = useTransform(smoothProgress, [0, 1], [0, -150]);
  const lineTwoX = useTransform(smoothProgress, [0, 1], [0, 150]);
  const bioY = useTransform(smoothProgress, [0, 1], [0, -95]);
  const ctaY = useTransform(smoothProgress, [0, 1], [0, -35]);

  const firstWord = 'SOFTWARE';
  const secondWord = 'DEVELOPER';
  const [scrambleKey, setScrambleKey] = useState(0);

  const replayScramble = useCallback(() => {
    setScrambleKey((prev) => prev + 1);
  }, []);

  return (
    <section
      ref={sectionRef}
      id="hero"
      onMouseMove={handleMouseMove}
      className="relative min-h-screen flex items-center justify-center overflow-hidden pt-24 pb-16"
    >
      {/* Layer 1 & 2: Multi-Plane Monochrome Parallax Backdrop */}
      <div
        className="absolute inset-0 z-0 pointer-events-none overflow-hidden select-none"
        style={{
          maskImage: 'linear-gradient(to bottom, black 0%, black 82%, transparent 100%)',
          WebkitMaskImage: 'linear-gradient(to bottom, black 0%, black 82%, transparent 100%)',
        }}
      >
        {/* Far background editorial watermark */}
        <motion.div
          style={{ y: bgWatermarkY, scale: bgWatermarkScale }}
          className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 whitespace-nowrap text-[7rem] sm:text-[11rem] md:text-[15rem] font-black tracking-[0.16em] text-neutral-950/[0.045] uppercase will-change-transform"
        >
          PORTFOLIO
        </motion.div>

        {/* Soft Gray Ambient Orbs (radial-gradient instead of blur-3xl for 60fps scroll) */}
        <motion.div
          style={{
            x: orbLeftX,
            y: orbLeftY,
            background:
              'radial-gradient(circle, rgba(229,229,229,0.65) 0%, rgba(229,229,229,0) 70%)',
          }}
          className="absolute -top-28 -left-28 w-[28rem] h-[28rem] rounded-full will-change-transform"
        />
        <motion.div
          style={{
            x: orbRightX,
            y: orbRightY,
            background:
              'radial-gradient(circle, rgba(212,212,212,0.45) 0%, rgba(212,212,212,0) 70%)',
          }}
          className="absolute bottom-2 -right-28 w-[32rem] h-[32rem] rounded-full will-change-transform"
        />

        {/* Rotating concentric architectural rings */}
        <motion.div
          style={{
            y: ringY,
            rotate: ringRotate,
            x: smoothPointerX,
          }}
          className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[34rem] h-[34rem] md:w-[42rem] md:h-[42rem] rounded-full border border-neutral-200/80 will-change-transform"
        >
          <span className="absolute -top-1.5 left-1/2 -translate-x-1/2 w-3 h-3 rounded-full bg-neutral-400/70" />
          <span className="absolute -bottom-1.5 left-1/2 -translate-x-1/2 w-2.5 h-2.5 rounded-full bg-neutral-900/35" />
        </motion.div>

        <motion.div
          style={{
            y: innerRingY,
            rotate: innerRingRotate,
            x: smoothPointerX,
          }}
          className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[22rem] h-[22rem] md:w-[28rem] md:h-[28rem] rounded-full border border-dashed border-neutral-300/80 will-change-transform"
        >
          <span className="absolute top-1/2 -left-1 -translate-y-1/2 w-2 h-2 rounded-full bg-neutral-400/70" />
          <span className="absolute top-1/2 -right-1 -translate-y-1/2 w-2 h-2 rounded-full bg-neutral-400/70" />
        </motion.div>
      </div>

      {/* Layer 3: Staggered Foreground Hero Content */}
      <div className="relative z-10 text-center px-4 max-w-5xl mx-auto">
        <motion.div
          style={{
            scale: contentScale,
            opacity: contentOpacity,
          }}
        >
          <div className="mb-8">
            {/* Animated Bold Display Headline (Text Scramble decode on load, click to replay) */}
            <motion.h1
              style={{ y: headingY }}
              onClick={replayScramble}
              aria-label="Software Developer"
              className="font-display font-black uppercase tracking-[-0.04em] leading-[0.94] mb-8 select-none"
            >
              {/* Line 1: SOFTWARE */}
              <motion.span
                style={{ x: lineOneX }}
                className="block py-1"
              >
                <motion.span
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ duration: 0.35, ease: 'easeOut' }}
                  className="inline-block"
                >
                  <ScrambleWord
                    text={firstWord}
                    startDelayMs={90}
                    durationMs={900}
                    replayKey={scrambleKey}
                    className="text-5xl sm:text-7xl md:text-8xl lg:text-[6.75rem] text-neutral-950"
                    scramblingClassName="text-neutral-400"
                  />
                </motion.span>
              </motion.span>

              {/* Line 2: DEVELOPER */}
              <motion.span
                style={{ x: lineTwoX }}
                className="block py-1"
              >
                <motion.span
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ duration: 0.35, delay: 0.12, ease: 'easeOut' }}
                  className="inline-block"
                >
                  <ScrambleWord
                    text={secondWord}
                    startDelayMs={320}
                    durationMs={1000}
                    replayKey={scrambleKey}
                    className="text-5xl sm:text-7xl md:text-8xl lg:text-[6.75rem] text-neutral-500"
                    scramblingClassName="text-neutral-300"
                    hoverColor="#0a0a0a"
                  />
                </motion.span>
              </motion.span>

              {/* Minimalist animated accent rule */}
              <motion.span
                initial={{ scaleX: 0, opacity: 0 }}
                animate={{ scaleX: 1, opacity: 1 }}
                transition={{ duration: 1.0, delay: 0.75, ease: [0.16, 1, 0.3, 1] }}
                className="block mx-auto mt-6 h-[3px] w-24 sm:w-32 bg-gradient-to-r from-transparent via-neutral-900 to-transparent origin-center"
              />
            </motion.h1>

            {/* Bio layer (outer: scroll parallax, inner: entrance — no y conflict!) */}
            <motion.div style={{ y: bioY }}>
              <motion.p
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.9, delay: 0.65, ease: [0.16, 1, 0.3, 1] }}
                className="text-base sm:text-lg md:text-xl text-neutral-500 max-w-2xl mx-auto mb-7 leading-relaxed"
              >
                {siteProfile.bio}
              </motion.p>

              {/* Social Links right below bio */}
              <motion.div
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.9, delay: 0.75, ease: [0.16, 1, 0.3, 1] }}
                className="mb-9"
              >
                <SocialLinksBar variant="hero" />
              </motion.div>
            </motion.div>

            {/* Buttons layer (outer: scroll parallax, inner: entrance — no y conflict!) */}
            <motion.div style={{ y: ctaY }}>
              <motion.div
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.9, delay: 0.8, ease: [0.16, 1, 0.3, 1] }}
                className="flex items-center justify-center gap-3 flex-wrap"
              >
                <motion.button
                  whileHover={{ scale: 1.04, y: -2 }}
                  whileTap={{ scale: 0.96 }}
                  onClick={() =>
                    document.getElementById('blog')?.scrollIntoView({ behavior: 'smooth' })
                  }
                  className="px-8 py-4 bg-neutral-950 text-white rounded-full font-medium hover:bg-neutral-800 transition-colors duration-300 shadow-[0_14px_30px_rgba(0,0,0,0.14)] cursor-pointer"
                >
                  Read My Blog
                </motion.button>
                <motion.button
                  whileHover={{ scale: 1.04, y: -2 }}
                  whileTap={{ scale: 0.96 }}
                  onClick={() =>
                    document.getElementById('projects')?.scrollIntoView({ behavior: 'smooth' })
                  }
                  className="px-7 py-4 bg-neutral-50 text-neutral-900 border border-neutral-300 rounded-full font-medium hover:border-neutral-900 hover:bg-neutral-100 transition-colors duration-300 cursor-pointer"
                >
                  View Projects
                </motion.button>
              </motion.div>
            </motion.div>
          </div>
        </motion.div>
      </div>

      {/* Subtle Scroll Hint */}
      <motion.button
        onClick={() =>
          document.getElementById('experience')?.scrollIntoView({ behavior: 'smooth' })
        }
        initial={{ opacity: 0 }}
        animate={{ opacity: 1, y: [0, 6, 0] }}
        transition={{
          opacity: { delay: 1, duration: 0.6 },
          y: { duration: 2.2, repeat: Infinity, ease: 'easeInOut' },
        }}
        className="absolute bottom-8 left-1/2 -translate-x-1/2 text-neutral-400 hover:text-neutral-900 transition-colors flex flex-col items-center gap-1.5 text-[11px] uppercase tracking-[0.2em] cursor-pointer z-10"
        aria-label="Scroll down"
      >
        <span>Scroll</span>
        <ArrowDown className="w-4 h-4" />
      </motion.button>
    </section>
  );
}
