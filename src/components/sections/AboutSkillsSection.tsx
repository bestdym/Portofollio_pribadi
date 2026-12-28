import {
  ScrollReveal,
  ScrollHorizontalTrack,
  ParallaxLayer,
  ParallaxSectionBackdrop,
} from '../motion/ScrollMotion';
import { PixelEdge } from '../motion/PixelEdge';
import { databases, languages } from '../../data/skills';

const GROUPS = [
  { skills: languages, direction: 'left', distance: 190 },
  { skills: databases, direction: 'right', distance: 175 },
] as const;

/** Satu teknologi dalam bingkai piksel */
function SkillTile({ name, icon }: { name: string; icon: string }) {
  return (
    <div className="group w-[6.25rem] md:w-[7.25rem] transition-transform duration-150 ease-out hover:-translate-y-1.5">
      <div className="pixel-corners bg-pixel-ink p-2 transition-colors duration-150 group-hover:bg-pixel-blue">
        <div className="h-16 md:h-[4.5rem] bg-white grid place-items-center">
          <img
            src={icon}
            alt=""
            className="w-9 h-9 md:w-10 md:h-10 object-contain grayscale group-hover:grayscale-0 transition-[filter] duration-300"
          />
        </div>
        <p className="pt-2 pb-0.5 text-[0.8125rem] font-bold leading-tight text-white whitespace-nowrap">
          {name}
        </p>
      </div>
    </div>
  );
}

export default function AboutSkillsSection() {
  return (
    <section
      id="skills"
      className="pt-32 pb-24 bg-tint-blue relative overflow-hidden flex flex-col items-center justify-center min-h-[45vh]"
    >
      <PixelEdge from="#2B59FF" />
      <ParallaxSectionBackdrop label="STACK" direction="left" />

      <div className="relative z-10 max-w-5xl mx-auto px-6 text-center w-full">
        {/* Heading: Kecil -> Besar with upward parallax */}
        <ParallaxLayer offsetY={-28} desktopOnly>
          <ScrollReveal variant="scale" className="text-center mb-16">
            <h2 className="text-5xl md:text-6xl font-extrabold text-neutral-950 mb-4 tracking-tight">
              Tech Stack
            </h2>
            <p className="text-neutral-700 max-w-lg mx-auto text-sm md:text-base">
              Technologies, frameworks, and databases I use to build modern software.
            </p>
          </ScrollReveal>
        </ParallaxLayer>

        <div className="flex flex-col gap-8">
          {GROUPS.map(({ skills, direction, distance }) => (
            <ScrollHorizontalTrack key={direction} direction={direction} distance={distance}>
              <ul className="flex flex-wrap justify-center gap-3 md:gap-5">
                {skills.map((skill, idx) => (
                  <li key={skill.name}>
                    <ScrollReveal variant="scale" delay={idx * 0.04}>
                      <SkillTile {...skill} />
                    </ScrollReveal>
                  </li>
                ))}
              </ul>
            </ScrollHorizontalTrack>
          ))}
        </div>
      </div>
    </section>
  );
}
