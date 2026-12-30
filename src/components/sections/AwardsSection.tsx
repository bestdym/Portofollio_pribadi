import { motion, useReducedMotion } from 'framer-motion';
import { certificates, experienceByYear, type ExperienceItem } from '../../data/experienceData';
import { PixelEdge } from '../motion/PixelEdge';
import { ParallaxSectionBackdrop } from '../motion/ScrollMotion';
import { PixelIcon } from '../motion/PixelIcon';

const awards = experienceByYear
  .flatMap((group) => group.items)
  .filter(({ type }) => type === 'Award')
  .map((item) => {
    const [place, title = item.role] = item.role.split(' — ');
    return { item, title, place: Number.parseInt(place, 10) };
  });

// Urutan podium: juara 2 di kiri, juara 1 di tengah, juara 3 di kanan
const PODIUM = [
  { place: 2, label: '2nd', height: 'h-36 md:h-52', look: 'bg-white' },
  { place: 1, label: '1st', height: 'h-48 md:h-72', look: 'bg-pixel-yellow' },
  { place: 3, label: '3rd', height: 'h-24 md:h-36', look: 'bg-pixel-blue text-white' },
];

function AwardStory({ item, title }: { item: ExperienceItem; title: string }) {
  return (
    <>
      <p className="font-bold text-pixel-yellow">{item.period}</p>
      <h3 className="mt-1 text-2xl font-black leading-tight text-white text-balance">{title}</h3>
      <p className="mt-1.5 font-semibold text-neutral-300">{item.organization}</p>
      <p className="mt-3 text-neutral-200 leading-relaxed">{item.summary}</p>
      <p className="mt-3 text-sm font-semibold text-neutral-300">
        {item.tags.filter((tag) => !/place/i.test(tag)).join(', ')}
      </p>
    </>
  );
}

export default function AwardsSection() {
  const reduceMotion = useReducedMotion();

  return (
    <section id="awards" className="relative overflow-x-clip bg-pixel-ink pt-32 pb-28">
      <PixelEdge from="#E3EAFF" />
      <ParallaxSectionBackdrop label="TROPHY" direction="right" dark sticky />

      <div className="relative max-w-6xl mx-auto px-4 md:px-8">
        <header className="text-center">
          <h2 className="text-5xl md:text-6xl text-white">Awards</h2>
          <p className="mt-4 mx-auto max-w-md text-neutral-300">
            Two podium finishes in software competitions, and one spot still open.
          </p>
        </header>

        {/* Bit berlari dan melompat di atas podium ini */}
        <div className="mt-28 md:mt-32 grid grid-cols-3 items-end">
          {PODIUM.map(({ place, label, height, look }) => (
            <div key={place} data-robot-roof className={`${height} ${look} grid place-items-center`}>
              <p className="font-display text-5xl md:text-8xl leading-none">{label}</p>
            </div>
          ))}
        </div>
        <div className="mt-10 grid gap-12 md:grid-cols-3 md:gap-x-10">
          {PODIUM.map(({ place, label }) => {
            const award = awards.find((a) => a.place === place);
            return (
              <div key={place} className={award ? '' : 'max-md:hidden md:text-center'}>
                {award ? (
                  <>
                    <span className="sr-only">{label} place</span>
                    <AwardStory {...award} />
                  </>
                ) : (
                  <p className="font-semibold text-neutral-300">Still chasing this one.</p>
                )}
              </div>
            );
          })}
        </div>

        <h3 className="mt-24 text-3xl md:text-4xl font-black text-white">Certificates</h3>
        <ul className="mt-9 grid gap-8 md:grid-cols-3 md:gap-7">
          {certificates.map((cert, i) => {
            const tilt = [-2, 1.5, -1][i % 3];
            return (
              <motion.li
                key={cert.name}
                initial={reduceMotion ? false : { rotate: tilt * 5, y: 40, opacity: 0 }}
                whileInView={{ rotate: tilt, y: 0, opacity: 1 }}
                whileHover={{ rotate: 0 }}
                viewport={{ once: true, margin: '0px 0px -12% 0px' }}
                transition={{ type: 'spring', stiffness: 150, damping: 14, delay: i * 0.08 }}
                className="bg-white p-2"
              >
                <div className="h-full min-h-60 border-4 border-pixel-blue p-5 flex flex-col text-pixel-ink">
                  <p className="text-4xl font-black leading-none">{cert.name}</p>
                  <p className="mt-3 font-semibold leading-snug text-neutral-700">{cert.title}</p>
                  <div className="mt-auto pt-6 flex items-end justify-between gap-4">
                    <div className="text-sm">
                      <p className="font-bold">{cert.issuer}</p>
                      <p className="text-neutral-600">{cert.date}</p>
                    </div>
                    <PixelIcon name="seal" size={5} />
                  </div>
                </div>
              </motion.li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
