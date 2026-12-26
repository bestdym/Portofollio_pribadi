import React, { useRef, useState, useCallback } from 'react';
import {
  motion,
  useScroll,
  useTransform,
  useSpring,
  useMotionValue,
  useReducedMotion,
  type MotionValue,
} from 'framer-motion';
import { ArrowDown } from 'lucide-react';
import { siteProfile } from '../../config/siteProfile';
import { SocialLinksBar } from '../SocialLinksBar';
import { PixelIcon } from '../motion/PixelIcon';
import type { IconName } from '../../lib/pixelArt';

// Posisi benda piksel di sekitar judul. `depth` menentukan seberapa jauh ia ikut kursor.
const HERO_ITEMS: { icon: IconName; size: number; depth: number; className: string }[] = [
  { icon: 'window', size: 8, depth: 1, className: 'top-[13%] md:top-[17%] left-[6%]' },
  { icon: 'coffee', size: 7, depth: 0.8, className: 'bottom-[15%] left-[10%] hidden md:block' },
  { icon: 'phone', size: 7, depth: -1.1, className: 'bottom-[17%] right-[9%] hidden md:block' },
  { icon: 'cursor', size: 6, depth: -1.6, className: 'top-[20%] right-[10%] hidden md:block' },
];

const LETTER_GAP = 0.07; // jeda antarhuruf, detik

/** Tiap huruf datang dari ukuran raksasa lalu mendarat di tempatnya, satu per satu. */
function LandingWord({
  text,
  delay = 0,
  className = '',
}: {
  text: string;
  delay?: number;
  className?: string;
}) {
  const reduceMotion = useReducedMotion();
  return (
    <span className={`inline-flex justify-center ${className}`}>
      {[...text].map((letter, i) => (
        <motion.span
          key={i}
          initial={reduceMotion ? false : { scale: 9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{
            delay: delay + i * LETTER_GAP,
            scale: { type: 'spring', stiffness: 210, damping: 21, delay: delay + i * LETTER_GAP },
            opacity: { duration: 0.4, ease: 'easeIn', delay: delay + i * LETTER_GAP },
          }}
          className="relative inline-block"
        >
          <motion.span
            whileHover={{ scale: 1.18 }}
            transition={{ type: 'spring', stiffness: 420, damping: 22 }}
            className="inline-block cursor-default"
          >
            {letter}
          </motion.span>
        </motion.span>
      ))}
    </span>
  );
}

function HeroItem({
  icon,
  size,
  depth,
  className,
  index,
  pointerX,
  pointerY,
}: (typeof HERO_ITEMS)[number] & {
  index: number;
  pointerX: MotionValue<number>;
  pointerY: MotionValue<number>;
}) {
  const x = useTransform(pointerX, (v) => v * depth);
  const y = useTransform(pointerY, (v) => v * depth);
  return (
    <motion.div style={{ x, y }} className={`absolute ${className}`}>
      <div className="pixel-float max-md:[zoom:0.6]" style={{ animationDelay: `${index * -0.7}s` }}>
        <PixelIcon name={icon} size={size} />
      </div>
    </motion.div>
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

  // Layer 1 (Background): benda piksel
  const itemsY = useTransform(smoothProgress, [0, 1], [0, 220]);

  // Layer 3 (Foreground Content): Clear staggered Z-depth speeds on scroll
  const contentScale = useTransform(smoothProgress, [0, 1], [1, 0.86]);
  const contentOpacity = useTransform(smoothProgress, [0, 0.88], [1, 0.05]);

  const headingY = useTransform(smoothProgress, [0, 1], [0, -155]);
  const lineOneX = useTransform(smoothProgress, [0, 1], [0, -150]);
  const lineTwoX = useTransform(smoothProgress, [0, 1], [0, 150]);
  const bioY = useTransform(smoothProgress, [0, 1], [0, -95]);
  const ctaY = useTransform(smoothProgress, [0, 1], [0, -35]);

  const firstWord = 'Software';
  const secondWord = 'Developer';
  const [landKey, setLandKey] = useState(0);

  const replayLanding = useCallback(() => {
    setLandKey((prev) => prev + 1);
  }, []);

  return (
    <section
      ref={sectionRef}
      id="hero"
      onMouseMove={handleMouseMove}
      className="relative min-h-screen flex items-center justify-center overflow-hidden pt-24 pb-16"
    >
      {/* Layer 1: benda piksel yang melayang dan ikut kursor */}
      <motion.div
        aria-hidden="true"
        style={{ y: itemsY }}
        className="absolute inset-0 z-0 pointer-events-none select-none"
      >
        {HERO_ITEMS.map((item, i) => (
          <HeroItem key={item.icon} {...item} index={i} pointerX={smoothPointerX} pointerY={smoothPointerY} />
        ))}
      </motion.div>

      {/* Layer 3: Staggered Foreground Hero Content */}
      <div className="relative z-10 text-center px-4 max-w-5xl mx-auto">
        <motion.div
          style={{
            scale: contentScale,
            opacity: contentOpacity,
          }}
        >
          <div className="mb-8">
            {/* Animated Bold Display Headline (huruf mendarat saat dimuat, klik untuk mengulang) */}
            <motion.h1
              style={{ y: headingY }}
              onClick={replayLanding}
              aria-label="Software Developer"
              className="font-display font-black leading-[0.94] mb-8 select-none"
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
                  className="relative inline-block"
                >
                  {/* Bit berdiri di atas huruf "ware" yang tingginya rata */}
                  <span data-robot-ledge className="absolute left-[46%] right-0 top-[31%]" />
                  <LandingWord
                    key={landKey}
                    text={firstWord}
                    delay={0.15}
                    className="text-6xl sm:text-8xl md:text-9xl lg:text-[8.5rem] text-neutral-950"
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
                  <LandingWord
                    key={landKey}
                    text={secondWord}
                    delay={0.15 + firstWord.length * LETTER_GAP}
                    className="text-6xl sm:text-8xl md:text-9xl lg:text-[8.5rem] text-neutral-950"
                  />
                </motion.span>
              </motion.span>

            </motion.h1>

            {/* Bio layer (outer: scroll parallax, inner: entrance — no y conflict!) */}
            <motion.div style={{ y: bioY }}>
              <motion.p
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.9, delay: 0.65, ease: [0.16, 1, 0.3, 1] }}
                className="text-base sm:text-lg md:text-xl text-neutral-700 max-w-2xl mx-auto mb-7 leading-relaxed"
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
                  className="px-8 py-4 bg-pixel-blue text-white rounded-full font-semibold hover:bg-[#1A3BC2] transition-colors duration-300 cursor-pointer"
                >
                  Read My Blog
                </motion.button>
                <motion.button
                  whileHover={{ scale: 1.04, y: -2 }}
                  whileTap={{ scale: 0.96 }}
                  onClick={() =>
                    document.getElementById('projects')?.scrollIntoView({ behavior: 'smooth' })
                  }
                  className="px-7 py-4 bg-tint-blue text-pixel-ink rounded-full font-semibold hover:bg-[#CDD9FF] transition-colors duration-300 cursor-pointer"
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
