import { useCallback, useEffect, useRef, useState } from 'react';
import {
  animate,
  motion,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from 'framer-motion';
import { ArrowDown } from 'lucide-react';
import { siteProfile } from '../../config/siteProfile';
import { SocialLinksBar } from '../SocialLinksBar';

// Ukuran terbesar judul saat datang dan saat pergi
const ZOOM = 6;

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

export default function HeroSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const reduceMotion = useReducedMotion();

  // 0 → 1 selama hero menempel di layar (tinggi section dikurangi satu layar)
  const { scrollY } = useScroll();
  const rawProgress = useTransform(scrollY, (y) => {
    const pinned = (sectionRef.current?.offsetHeight ?? 0) - window.innerHeight;
    return Math.min(1, y / Math.max(pinned, window.innerHeight * 0.45));
  });
  const progress = useSpring(rawProgress, { stiffness: 140, damping: 28, restDelta: 0.0005 });

  // Saat digulir, judul membesar ke arah pengunjung lalu hilang sebelum section
  // berikutnya naik. Pangkat membuat laju membesarnya terasa rata.
  const headingScale = useTransform(progress, (v) => (reduceMotion ? 1 : ZOOM ** v));
  const headingY = useTransform(progress, (v) =>
    reduceMotion ? 0 : v * window.innerHeight * 0.12
  );
  // Pudar mengikuti gulir langsung bila pegas tertinggal, jadi gulir cepat pun
  // tidak memperlihatkan huruf yang terpotong section berikutnya
  const headingOpacity = useTransform([progress, rawProgress], ([eased, raw]: number[]) =>
    Math.min(1, Math.max(0, (0.98 - Math.max(eased, raw)) / 0.65))
  );
  const headingVisibility = useTransform(headingOpacity, (v) => (v <= 0.01 ? 'hidden' : 'visible'));

  // Kebalikannya saat halaman dibuka: datang besar dan transparan, lalu mengecil dan jelas
  const entrance = useMotionValue(reduceMotion ? 1 : 0);
  const entranceScale = useTransform(entrance, (v) => ZOOM ** (1 - v));
  const [landKey, setLandKey] = useState(0);

  useEffect(() => {
    if (reduceMotion) {
      entrance.set(1);
      return;
    }
    let controls: ReturnType<typeof animate> | undefined;
    let cancelled = false;
    entrance.set(0);
    // Tunggu font judul supaya bentuk huruf tidak berganti di tengah animasi
    const font = document.fonts.load('1em Fruktur', 'Software Developer').catch(() => {});
    const timeout = new Promise((resolve) => window.setTimeout(resolve, 1200));
    void Promise.race([font, timeout]).then(() => {
      if (cancelled) return;
      controls = animate(entrance, 1, { duration: 1.5, ease: [0.33, 0, 0.15, 1] });
    });
    return () => {
      cancelled = true;
      controls?.stop();
    };
  }, [entrance, landKey, reduceMotion]);

  // Isi di bawah judul memudar lebih dulu supaya tidak bertumpuk dengan huruf besar
  const detailsOpacity = useTransform(progress, [0, 0.18], [1, 0]);
  const detailsVisibility = useTransform(detailsOpacity, (v) => (v <= 0.01 ? 'hidden' : 'visible'));

  const replayLanding = useCallback(() => {
    setLandKey((prev) => prev + 1);
  }, []);

  return (
    <section
      ref={sectionRef}
      id="hero"
      className="relative motion-safe:[@media(min-height:640px)]:h-[180svh]"
    >
      <div className="sticky top-0 min-h-svh flex items-center justify-center overflow-hidden pt-24 pb-16">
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
                <motion.span style={{ scale: entranceScale, opacity: entrance }} className="block">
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
        <motion.div style={{ opacity: detailsOpacity, visibility: detailsVisibility }}>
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
        </motion.div>
      </div>
    </section>
  );
}
