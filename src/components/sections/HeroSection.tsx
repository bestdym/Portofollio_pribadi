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

/** Satu baris judul; tiap huruf membesar sedikit saat disentuh kursor. */
function HeadlineWord({ text }: { text: string }) {
  return (
    <span className="inline-flex justify-center text-6xl sm:text-8xl md:text-9xl lg:text-[8.5rem] text-neutral-950">
      {[...text].map((letter, i) => (
        <motion.span
          key={i}
          whileHover={{ scale: 1.18 }}
          transition={{ type: 'spring', stiffness: 420, damping: 22 }}
          className="inline-block cursor-default"
        >
          {letter}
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

  // Saat digulir, judul membesar ke arah pengunjung lalu hilang. Posisinya ikut
  // turun sebagian supaya membesar di tempat, bukan langsung terbawa ke atas.
  const reduceMotion = useReducedMotion();
  const headingScale = useTransform(smoothProgress, (v) =>
    reduceMotion ? 1 : 1 + 7 * Math.min(1, v / 0.5) ** 2
  );
  const headingY = useTransform(smoothProgress, (v) =>
    reduceMotion ? 0 : v * window.innerHeight * 0.65
  );
  const headingOpacity = useTransform(smoothProgress, [0, 0.2, 0.48], [1, 1, 0]);
  const headingVisibility = useTransform(headingOpacity, (v) => (v <= 0.01 ? 'hidden' : 'visible'));

  // Isi di bawah judul memudar lebih dulu supaya tidak bertumpuk dengan huruf besar
  const detailsOpacity = useTransform(smoothProgress, [0, 0.1], [1, 0]);
  const detailsVisibility = useTransform(detailsOpacity, (v) => (v <= 0.01 ? 'hidden' : 'visible'));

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
        <div>
          <div className="mb-8">
            {/* Animated Bold Display Headline (klik untuk mengulang animasi masuk) */}
            <motion.h1
              style={{
                y: headingY,
                scale: headingScale,
                opacity: headingOpacity,
                visibility: headingVisibility,
              }}
              onClick={replayLanding}
              aria-label="Software Developer"
              className="font-display font-black leading-[0.94] mb-8 select-none"
            >
              {/* Kebalikan dari efek gulir: datang besar dan transparan, lalu mengecil dan jelas */}
              <motion.span
                key={landKey}
                initial={reduceMotion ? false : { scale: 8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{
                  scale: { duration: 1.3, ease: [0.45, 0, 0.15, 1] },
                  opacity: { duration: 1.1, ease: 'easeIn' },
                }}
                className="block"
              >
                <span className="block py-1">
                  <span className="relative inline-block">
                    {/* Bit berdiri di atas huruf "ware" yang tingginya rata */}
                    <span data-robot-ledge className="absolute left-[46%] right-0 top-[31%]" />
                    <HeadlineWord text="Software" />
                  </span>
                </span>
                <span className="block py-1">
                  <HeadlineWord text="Developer" />
                </span>
              </motion.span>
            </motion.h1>

            {/* Bio layer (outer: memudar saat digulir, inner: animasi masuk) */}
            <motion.div style={{ opacity: detailsOpacity, visibility: detailsVisibility }}>
              <motion.p
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.9, delay: 1, ease: [0.16, 1, 0.3, 1] }}
                className="text-base sm:text-lg md:text-xl text-neutral-700 max-w-2xl mx-auto mb-7 leading-relaxed"
              >
                {siteProfile.bio}
              </motion.p>

              {/* Social Links right below bio */}
              <motion.div
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.9, delay: 1.1, ease: [0.16, 1, 0.3, 1] }}
                className="mb-9"
              >
                <SocialLinksBar variant="hero" />
              </motion.div>
            </motion.div>

            {/* Buttons layer (outer: memudar saat digulir, inner: animasi masuk) */}
            <motion.div style={{ opacity: detailsOpacity, visibility: detailsVisibility }}>
              <motion.div
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.9, delay: 1.2, ease: [0.16, 1, 0.3, 1] }}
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
        </div>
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
