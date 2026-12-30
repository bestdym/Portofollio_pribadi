import { useRef } from 'react';
import { motion, useInView, useReducedMotion, useScroll } from 'framer-motion';
import { experienceByYear, type ExperienceItem } from '../../data/experienceData';
import { Artifact } from '../experience/Artifacts';
import { PixelEdge } from '../motion/PixelEdge';
import { ParallaxSectionBackdrop } from '../motion/ScrollMotion';

const startOf = (item: ExperienceItem) => {
  const month = item.period.slice(0, 3);
  const year = item.period.match(/\d{4}/)?.[0];
  return Date.parse(`1 ${month} ${year}`) || 0;
};

const items = experienceByYear
  .flatMap((group) => group.items)
  .sort((a, b) => startOf(b) - startOf(a));
const journey = items.filter(({ type }) => ['Work', 'Internship', 'Education'].includes(type));

/** Satu perhentian di garis: bendanya di satu sisi, ceritanya di sisi lain */
function Stop({ item, flip }: { item: ExperienceItem; flip: boolean }) {
  const ref = useRef<HTMLLIElement>(null);
  const passed = useInView(ref, { margin: '0px 0px -50% 0px' });
  const reduceMotion = useReducedMotion();
  const tilt = flip ? 3 : -3;

  return (
    <li
      ref={ref}
      className="relative pl-14 md:pl-0 md:grid md:grid-cols-2 md:items-center md:gap-x-44"
    >
      {/* Sambungan dari garis ke benda */}
      <span
        aria-hidden="true"
        className={`rail-link absolute top-10 left-6 w-7 md:top-1/2 md:w-16 ${
          flip ? 'md:left-1/2' : 'md:left-auto md:right-1/2'
        } ${passed ? 'text-pixel-blue' : 'text-[#B4C4F5]'}`}
      />
      <span
        aria-hidden="true"
        className={`absolute top-8 left-[13px] w-5 h-5 border-4 transition-colors duration-300 md:top-1/2 md:left-1/2 md:-ml-2.5 md:-mt-2 ${
          passed ? 'bg-pixel-yellow border-pixel-ink' : 'bg-tint-blue border-[#B4C4F5]'
        }`}
      />

      <motion.div
        initial={reduceMotion ? false : { rotate: tilt * 4, opacity: 0 }}
        whileInView={{ rotate: tilt, opacity: 1 }}
        whileHover={{ rotate: 0 }}
        viewport={{ once: true, margin: '0px 0px -18% 0px' }}
        transition={{ type: 'spring', stiffness: 120, damping: 9, opacity: { duration: 0.25 } }}
        className={`w-fit origin-top ${flip ? 'md:order-2' : 'md:justify-self-end'}`}
      >
        <Artifact item={item} />
      </motion.div>

      <div className={`mt-8 md:mt-0 max-w-md ${flip ? 'md:order-1 md:justify-self-end' : ''}`}>
        <p className="font-bold text-pixel-blue">{item.period}</p>
        <h3 className="mt-1 text-2xl md:text-[1.75rem] font-black leading-tight text-pixel-ink text-balance">
          {item.role}
        </h3>
        <p className="mt-1.5 font-semibold text-neutral-700">{item.organization}</p>
        <p className="mt-4 text-neutral-800 leading-relaxed">{item.summary}</p>
        <ul className="mt-3 space-y-2 text-[0.9375rem] text-neutral-700 leading-relaxed">
          {item.highlights.map((line) => (
            <li key={line} className="relative pl-5">
              <span aria-hidden="true" className="absolute left-0 top-[0.55em] w-2 h-2 bg-pixel-blue" />
              {line}
            </li>
          ))}
        </ul>
        <p className="mt-4 text-sm font-semibold text-neutral-600">{item.tags.join(', ')}</p>
      </div>
    </li>
  );
}

export default function ExperienceSection() {
  const railRef = useRef<HTMLDivElement>(null);
  // Garis terisi sampai tengah layar, tempat Bit memanjat (lihat RAIL_LINE di Robot)
  const { scrollYProgress } = useScroll({
    target: railRef,
    offset: ['start 0.5', 'end 0.5'],
  });

  return (
    <section id="experience" className="relative overflow-x-clip bg-tint-blue pt-32 pb-28">
      <PixelEdge from="#FFFFFF" />
      <ParallaxSectionBackdrop label="CAREER" direction="left" sticky />

      <div className="relative max-w-6xl mx-auto px-4 md:px-8">
        <header className="text-center">
          <h2 className="text-5xl md:text-6xl text-neutral-950">Experience</h2>
          <p className="mt-4 mx-auto max-w-md text-neutral-700">
            Work, internship and school, newest first. Bit climbs down with you.
          </p>
        </header>

        <div className="relative mt-14 md:mt-16">
          <div
            ref={railRef}
            data-robot-rail
            aria-hidden="true"
            className="rail absolute inset-y-0 left-5 w-1.5 md:left-1/2 md:-ml-[3px]"
          >
            <motion.div
              style={{ scaleY: scrollYProgress }}
              className="h-full origin-top bg-pixel-blue"
            />
          </div>
          <ol className="relative py-14 md:py-20 space-y-24 md:space-y-28">
            {journey.map((item, i) => (
              <Stop key={item.id} item={item} flip={i % 2 === 1} />
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
