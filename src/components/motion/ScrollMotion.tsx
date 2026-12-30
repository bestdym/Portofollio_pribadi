import React, { useRef, useState, useEffect } from 'react';
import {
  motion,
  useScroll,
  useTransform,
  useSpring,
} from 'framer-motion';

/**
 * Ultra-thin top progress bar synced to page scroll
 */
export function ScrollProgressBar() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 30,
    restDelta: 0.001,
  });

  return (
    <motion.div
      style={{ scaleX }}
      className="fixed top-0 left-0 right-0 h-1 origin-left bg-pixel-blue z-[60] pointer-events-none"
    />
  );
}

type RevealVariant = 'scale' | 'left' | 'right' | 'up' | 'tilt3d';

interface ScrollRevealProps {
  children: React.ReactNode;
  variant?: RevealVariant;
  delay?: number;
  duration?: number;
  className?: string;
}

/**
 * Clean viewport-triggered scroll reveal:
 * - scale: kecil -> besar
 * - left: kanan -> kiri
 * - right: kiri -> kanan
 * - up: bawah -> atas
 * - tilt3d: 3D perspective unfold + scale
 */
export function ScrollReveal({
  children,
  variant = 'scale',
  delay = 0,
  duration = 0.7,
  className = '',
}: ScrollRevealProps) {
  const initialMap: Record<RevealVariant, Record<string, number>> = {
    scale: { opacity: 0, scale: 0.88, y: 26 },
    left: { opacity: 0, x: 64, scale: 0.96 },
    right: { opacity: 0, x: -64, scale: 0.96 },
    up: { opacity: 0, y: 36 },
    tilt3d: { opacity: 0, scale: 0.9, y: 36, rotateX: 16, rotateY: -6 },
  };

  const animateMap: Record<RevealVariant, Record<string, number>> = {
    scale: { opacity: 1, scale: 1, y: 0 },
    left: { opacity: 1, x: 0, scale: 1 },
    right: { opacity: 1, x: 0, scale: 1 },
    up: { opacity: 1, y: 0 },
    tilt3d: { opacity: 1, scale: 1, y: 0, rotateX: 0, rotateY: 0 },
  };

  return (
    <div style={{ perspective: 1200 }} className={className}>
      <motion.div
        initial={initialMap[variant]}
        whileInView={animateMap[variant]}
        viewport={{ once: true, amount: 'some' }}
        transition={{
          duration,
          delay,
          ease: [0.22, 1, 0.36, 1],
        }}
        style={{ transformStyle: 'preserve-3d' }}
      >
        {children}
      </motion.div>
    </div>
  );
}

interface ScrollZoomSectionProps {
  children: React.ReactNode;
  className?: string;
}

/**
 * Continuous scroll-linked zoom (kecil -> besar) as element scrolls into view
 */
export function ScrollZoomSection({
  children,
  className = '',
}: ScrollZoomSectionProps) {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start end', 'center center'],
  });

  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 200,
    damping: 36,
    restDelta: 0.001,
  });

  const scale = useTransform(smoothProgress, [0, 1], [0.84, 1]);
  const y = useTransform(smoothProgress, [0, 1], [85, 0]);
  const opacity = useTransform(smoothProgress, [0, 0.35, 1], [0.2, 0.88, 1]);

  return (
    <div ref={ref} className={className}>
      <motion.div style={{ scale, y, opacity, transformOrigin: 'center bottom' }}>
        {children}
      </motion.div>
    </div>
  );
}

interface ScrollHorizontalTrackProps {
  children: React.ReactNode;
  direction?: 'left' | 'right';
  distance?: number;
  className?: string;
}

/**
 * Continuous scroll-linked horizontal parallax (kanan -> kiri atau kiri -> kanan)
 */
export function ScrollHorizontalTrack({
  children,
  direction = 'left',
  distance = 64,
  className = '',
}: ScrollHorizontalTrackProps) {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start end', 'end start'],
  });

  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 200,
    damping: 36,
    restDelta: 0.001,
  });

  // Di layar kecil geseran penuh akan mendorong isinya keluar layar
  const reach = window.innerWidth < 768 ? Math.min(distance, 16) : distance;
  const x = useTransform(
    smoothProgress,
    [0, 1],
    direction === 'left' ? [reach, -reach] : [-reach, reach]
  );

  return (
    <div ref={ref} className={`overflow-visible ${className}`}>
      <motion.div style={{ x }}>{children}</motion.div>
    </div>
  );
}

interface ParallaxLayerProps {
  children: React.ReactNode;
  offsetY?: number;
  offsetX?: number;
  desktopOnly?: boolean;
  className?: string;
}

/**
 * Smooth continuous vertical/horizontal parallax wrapper synced to viewport scroll
 */
export function ParallaxLayer({
  children,
  offsetY = 36,
  offsetX = 0,
  desktopOnly = false,
  className = '',
}: ParallaxLayerProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [enabled, setEnabled] = useState(!desktopOnly);

  useEffect(() => {
    if (!desktopOnly) return;
    const check = () => setEnabled(window.innerWidth >= 1024);
    check();
    window.addEventListener('resize', check);
    return () => window.removeEventListener('resize', check);
  }, [desktopOnly]);

  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start end', 'end start'],
  });

  const smooth = useSpring(scrollYProgress, {
    stiffness: 200,
    damping: 36,
    restDelta: 0.001,
  });

  const y = useTransform(smooth, [0, 1], enabled ? [offsetY, -offsetY] : [0, 0]);
  const x = useTransform(smooth, [0, 1], enabled ? [offsetX, -offsetX] : [0, 0]);

  return (
    <div ref={ref} className={className}>
      <motion.div style={{ y, x }} className="h-full will-change-transform">
        {children}
      </motion.div>
    </div>
  );
}

interface ParallaxSectionBackdropProps {
  label: string;
  direction?: 'left' | 'right';
  dark?: boolean;
  /** Untuk section panjang: tulisannya ikut menempel di layar selama section terlihat */
  sticky?: boolean;
}

/** Latar section: tulisan besar yang bergeser saat digulir */
export function ParallaxSectionBackdrop({
  label,
  direction = 'left',
  dark = false,
  sticky = false,
}: ParallaxSectionBackdropProps) {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start end', 'end start'],
  });

  const smooth = useSpring(scrollYProgress, {
    stiffness: 200,
    damping: 36,
    restDelta: 0.001,
  });

  const left = direction === 'left';
  const textX = useTransform(smooth, [0, 1], left ? ['26%', '-28%'] : ['-28%', '26%']);

  return (
    <div
      ref={ref}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-clip select-none z-0"
    >
      <motion.div
        style={{ x: textX }}
        className={`${
          sticky ? 'sticky top-[30vh] mt-[30vh] w-max' : 'absolute top-[22%]'
        } left-1/2 -translate-x-1/2 whitespace-nowrap text-[7rem] sm:text-[10rem] md:text-[13.5rem] font-black tracking-[0.1em] uppercase will-change-transform ${
          dark ? 'text-white/[0.07]' : 'text-pixel-ink/[0.045]'
        }`}
      >
        {label}
      </motion.div>
    </div>
  );
}
