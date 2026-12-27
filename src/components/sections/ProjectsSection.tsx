import React, { memo, useCallback, useEffect, useRef, useState } from 'react';
import {
  animate,
  motion,
  useInView,
  useMotionValue,
  useReducedMotion,
  useTransform,
  type MotionValue,
} from 'framer-motion';
import SkeletonCard from '../SkeletonCard';
import type { Project } from '../../hooks/usePortfolioData';
import {
  ScrollReveal,
  Tilt3DCard,
  ParallaxLayer,
  ParallaxSectionBackdrop,
} from '../motion/ScrollMotion';
import { PixelEdge } from '../motion/PixelEdge';
import { ExternalLink, Code } from 'lucide-react';

// Lama satu kartu tampil sebelum bergeser sendiri, milidetik
const AUTO_DELAY = 3500;
const SLIDE_SECONDS = 0.95;

const mod = (n: number, size: number) => ((n % size) + size) % size;

/**
 * Satu kartu. Ukuran dan kemiringannya dihitung langsung dari posisi geser,
 * jadi selalu seirama. Jaraknya melingkar: setiap salinan kartu yang sama
 * tampil persis sama, sehingga perpindahan antarsalinan tidak terlihat.
 */
const ProjectCard = memo(function ProjectCard({
  project,
  index,
  count,
  position,
  isActive,
  isCopy,
  canTilt,
  onSelect,
}: {
  project: Project;
  index: number;
  count: number;
  position: MotionValue<number>;
  isActive: boolean;
  isCopy: boolean;
  canTilt: boolean;
  onSelect: (index: number) => void;
}) {
  const offset = useTransform(position, (p) => {
    const d = mod(index - p + count / 2, count) - count / 2;
    return Math.max(-1, Math.min(1, d));
  });
  const scale = useTransform(offset, (d) => 1.06 - 0.15 * Math.abs(d));
  const opacity = useTransform(offset, (d) => 1 - 0.15 * Math.abs(d));
  const y = useTransform(offset, (d) => -8 + 16 * Math.abs(d));
  const rotateY = useTransform(offset, (d) => -5 * d);

  return (
    <div
      aria-hidden={isCopy || undefined}
      onClick={() => onSelect(index)}
      className="shrink-0 w-[290px] sm:w-[350px] lg:w-[390px]"
    >
      <motion.div
        data-robot-roof
        style={{ scale, opacity, y, rotateY, transformPerspective: 1200 }}
        className={`relative h-full will-change-transform ${!isActive ? 'cursor-pointer' : ''}`}
      >
        <Tilt3DCard
          maxTilt={isActive && canTilt ? 5 : 0}
          className="rounded-3xl"
        >
          <div
            className={`h-full flex flex-col rounded-3xl overflow-hidden transition-shadow duration-500 border group ${
              isActive
                ? 'bg-white border-transparent shadow-[0_24px_56px_rgba(0,0,0,0.28)]'
                : 'bg-white border-transparent shadow-[0_6px_22px_rgba(0,0,0,0.04)]'
            }`}
          >
            {/* Thumbnail */}
            <div className="relative h-52 sm:h-56 w-full bg-neutral-100 overflow-hidden flex items-center justify-center">
              {project.thumbnail_url ? (
                <img
                  src={project.thumbnail_url}
                  alt={project.title}
                  draggable={false}
                  className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                  onError={(e) => {
                    (e.target as HTMLElement).style.display = 'none';
                  }}
                />
              ) : project.thumbnail_url === undefined ? (
                <div className="w-full h-full bg-tint-blue animate-pulse" />
              ) : (
                <div className="text-neutral-400 text-sm font-medium flex flex-col items-center gap-1">
                  <Code className="w-6 h-6 text-neutral-300" />
                  <span className="text-xs font-mono text-neutral-400">
                    Project Showcase
                  </span>
                </div>
              )}

              {/* Overlay Tags */}
              {project.tags && project.tags.length > 0 && (
                <div className="absolute bottom-3 left-3 flex flex-wrap gap-1.5">
                  {project.tags.slice(0, 3).map((tag) => (
                    <span
                      key={tag}
                      className="text-xs font-medium px-2.5 py-1 bg-neutral-950/80 text-white rounded-md"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              )}
            </div>

            {/* Body */}
            <div className="p-6 flex flex-col flex-1">
              <h3 className="font-extrabold text-[1.375rem] text-neutral-950 mb-2 leading-tight group-hover:text-neutral-700 transition-colors">
                {project.title}
              </h3>
              <p className="text-sm text-neutral-600 line-clamp-3 mb-6 flex-1 leading-relaxed">
                {project.description || 'No project description provided.'}
              </p>

              <div className="flex items-center gap-5 mt-auto pt-4 border-t border-neutral-200/70">
                {project.demo_url && (
                  <a
                    href={project.demo_url}
                    target="_blank"
                    rel="noreferrer"
                    tabIndex={isCopy ? -1 : undefined}
                    onClick={(e) => e.stopPropagation()}
                    className="flex items-center gap-1.5 text-sm font-semibold text-neutral-900 hover:text-neutral-600 transition-colors"
                  >
                    <ExternalLink size={16} /> Live Demo
                  </a>
                )}
                {project.github_url && (
                  <a
                    href={project.github_url}
                    target="_blank"
                    rel="noreferrer"
                    tabIndex={isCopy ? -1 : undefined}
                    onClick={(e) => e.stopPropagation()}
                    className="flex items-center gap-1.5 text-sm font-semibold text-neutral-500 hover:text-neutral-950 transition-colors"
                  >
                    <Code size={16} /> Repo
                  </a>
                )}
              </div>
            </div>
          </div>
        </Tilt3DCard>
      </motion.div>
    </div>
  );
});

export default function ProjectsSection({
  projects,
  loading,
}: {
  projects: Project[];
  loading: boolean;
}) {
  const sectionRef = useRef<HTMLElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const reduceMotion = useReducedMotion();
  // Section selalu ada, sedangkan carousel baru muncul setelah data datang
  const inView = useInView(sectionRef, { margin: '-40% 0px -40% 0px' });

  // Deretan kartu ditulis tiga kali dan pengunjung selalu berada di salinan
  // tengah, jadi setelah kartu terakhir langsung menyambung ke kartu pertama
  const count = projects.length;
  const loops = count >= 3;
  const base = loops ? count : 0;
  const cards = loops ? [...projects, ...projects, ...projects] : projects;

  const [activeIndex, setActiveIndex] = useState(0); // 0 … count - 1
  const [isDragging, setIsDragging] = useState(false);
  const position = useMotionValue(0); // posisi geser dalam satuan kartu
  const slide = useRef<{ stop: () => void } | null>(null);
  const lastActivity = useRef(0);
  const touching = useRef(false);
  const settleTimer = useRef(0);
  const drag = useRef({ isDown: false, startX: 0, startScrollLeft: 0, didDrag: false });

  /** Jarak antara dua kartu bersebelahan, piksel */
  const getStride = useCallback(() => {
    const track = scrollRef.current;
    const [first, second] = (track?.children ?? []) as unknown as HTMLElement[];
    return first && second ? second.offsetLeft - first.offsetLeft : 1;
  }, []);

  const jumpTo = useCallback(
    (index: number) => {
      const track = scrollRef.current;
      if (!track) return;
      track.scrollLeft = index * getStride();
      position.set(index);
    },
    [getStride, position]
  );

  /** Kembali ke salinan tengah tanpa terlihat */
  const recenter = useCallback(() => {
    const track = scrollRef.current;
    if (!track || !loops) return;
    const stride = getStride();
    const current = track.scrollLeft / stride;
    const shift = Math.floor((Math.round(current) - count) / count) * count;
    if (shift !== 0) {
      track.scrollLeft -= shift * stride;
      position.set(current - shift);
    }
    return shift;
  }, [count, getStride, loops, position]);

  const slideTo = useCallback(
    (index: number) => {
      const track = scrollRef.current;
      if (!track) return;
      slide.current?.stop();
      const target = index - (recenter() ?? 0);
      setActiveIndex(mod(target, count));
      lastActivity.current = performance.now();
      if (reduceMotion) {
        jumpTo(target);
        return;
      }
      const controls = animate(track.scrollLeft, target * getStride(), {
        duration: SLIDE_SECONDS,
        ease: [0.6, 0, 0.2, 1],
        onUpdate: (left) => {
          track.scrollLeft = left;
        },
        onComplete: () => {
          slide.current = null;
          recenter();
        },
      });
      slide.current = {
        stop: () => {
          controls.stop();
          slide.current = null;
        },
      };
    },
    [count, getStride, jumpTo, recenter, reduceMotion]
  );

  const markActivity = () => {
    lastActivity.current = performance.now();
  };
  const takeOver = () => {
    slide.current?.stop();
    markActivity();
  };

  // Mulai dari kartu kedua, dan jaga kartu aktif tetap di tengah saat layar berubah ukuran
  const activeRef = useRef(0);
  useEffect(() => {
    activeRef.current = activeIndex;
  }, [activeIndex]);
  useEffect(() => {
    if (loading || count === 0) return;
    const start = count >= 3 ? 1 : 0;
    setActiveIndex(start);
    jumpTo(base + start);
    const onResize = () => {
      slide.current?.stop();
      jumpTo(base + activeRef.current);
    };
    window.addEventListener('resize', onResize);
    return () => {
      window.removeEventListener('resize', onResize);
      window.clearTimeout(settleTimer.current);
      slide.current?.stop();
    };
  }, [loading, count, base, jumpTo]);

  const running = !reduceMotion && inView && count > 1;
  useEffect(() => {
    if (!running) return;
    lastActivity.current = performance.now();
    const timer = window.setInterval(() => {
      const busy =
        document.hidden ||
        touching.current ||
        drag.current.isDown ||
        scrollRef.current?.querySelector('a:hover, a:focus-visible');
      if (busy) lastActivity.current = performance.now();
      else if (performance.now() - lastActivity.current >= AUTO_DELAY) {
        const next = Math.round(position.get()) + 1;
        slideTo(loops ? next : next % count);
      }
    }, 100);
    return () => window.clearInterval(timer);
  }, [running, count, loops, position, slideTo]);

  const settle = () => {
    if (slide.current || touching.current || drag.current.isDown) return;
    const nearest = Math.round(position.get());
    if (Math.abs(position.get() - nearest) > 0.02) slideTo(nearest);
    else recenter();
  };

  const handleScroll = () => {
    const track = scrollRef.current;
    if (!track) return;
    position.set(track.scrollLeft / getStride());
    if (slide.current) return;

    // Digeser langsung oleh pengunjung: rapikan ke kartu terdekat setelah berhenti
    setActiveIndex(mod(Math.round(position.get()), count));
    window.clearTimeout(settleTimer.current);
    settleTimer.current = window.setTimeout(settle, 140);
  };

  const handleMouseDown = (e: React.MouseEvent<HTMLDivElement>) => {
    const track = scrollRef.current;
    if (!track) return;
    takeOver();
    recenter();
    drag.current = {
      isDown: true,
      startX: e.pageX,
      startScrollLeft: track.scrollLeft,
      didDrag: false,
    };
    setIsDragging(true);
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const track = scrollRef.current;
    if (e.movementX || e.movementY) markActivity();
    if (!drag.current.isDown || !track) return;
    const walk = e.pageX - drag.current.startX;
    if (Math.abs(walk) > 6) drag.current.didDrag = true;
    track.scrollLeft = drag.current.startScrollLeft - walk * 1.15;
  };

  const endDrag = () => {
    if (!drag.current.isDown) return;
    drag.current.isDown = false;
    setIsDragging(false);
    settle();
  };

  const endTouch = () => {
    touching.current = false;
    markActivity();
    window.clearTimeout(settleTimer.current);
    settleTimer.current = window.setTimeout(settle, 140);
  };

  const handleSelect = useCallback(
    (index: number) => {
      if (drag.current.didDrag) return;
      if (index !== Math.round(position.get())) slideTo(index);
    },
    [position, slideTo]
  );

  return (
    <section ref={sectionRef} id="projects" className="pt-32 pb-24 relative overflow-hidden bg-pixel-blue">
      <PixelEdge from="#FFFFFF" />
      <ParallaxSectionBackdrop label="WORKS" direction="right" dark />

      <div className="relative z-10 w-full">
        {/* Section Header */}
        <div className="max-w-7xl mx-auto px-4 md:px-8">
          <ParallaxLayer offsetY={-32} desktopOnly>
            <ScrollReveal variant="scale" className="text-center mb-12">
              <h2 className="text-5xl md:text-6xl font-extrabold text-white mb-4 tracking-tight">
                Featured Projects
              </h2>
              <p className="text-white/90 max-w-lg mx-auto text-sm md:text-base">
                Explore a selection of my recent work and personal projects.
              </p>
            </ScrollReveal>
          </ParallaxLayer>
        </div>

        {loading ? (
          <div className="max-w-7xl mx-auto px-4 md:px-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 justify-items-center">
            {[1, 2, 3].map((i) => (
              <SkeletonCard key={i} />
            ))}
          </div>
        ) : projects.length === 0 ? (
          <div className="max-w-7xl mx-auto px-4 md:px-8">
            <div className="bg-neutral-50 rounded-2xl border border-neutral-200 p-12 text-center max-w-lg mx-auto">
              <p className="text-neutral-900 font-semibold text-base mb-1">
                No projects yet
              </p>
              <p className="text-neutral-500 text-sm">
                Featured projects will appear here soon.
              </p>
            </div>
          </div>
        ) : (
          <div className="relative">
            {/* Top Controls Bar (matching Experience section style) */}
            {projects.length > 1 && (
              <div className="max-w-7xl mx-auto px-4 md:px-8 flex items-center justify-between gap-3 mb-2">
                <div className="flex items-center gap-2.5 text-xs sm:text-sm text-white/90">
                  <span className="font-bold text-white">
                    {String(activeIndex + 1).padStart(2, '0')}
                    <span className="text-white/70 mx-1">/</span>
                    <span className="text-white/80">
                      {String(projects.length).padStart(2, '0')}
                    </span>
                  </span>
                  <span className="hidden sm:inline text-white/60">•</span>
                  <span className="hidden sm:inline truncate max-w-[260px] text-white/90">
                    {projects[activeIndex]?.title}
                  </span>
                </div>
              </div>
            )}

            {/* Horizontal Center-Focus Carousel Track with Pronounced Vertical Parallax */}
            <ParallaxLayer offsetY={58} desktopOnly>
              <div
                ref={scrollRef}
                onScroll={handleScroll}
                onWheel={(e) => {
                  // Gulir halaman ke bawah bukan berarti memakai carousel
                  if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) takeOver();
                }}
                onTouchStart={() => {
                  touching.current = true;
                  takeOver();
                }}
                onTouchEnd={endTouch}
                onTouchCancel={endTouch}
                onMouseDown={handleMouseDown}
                onMouseMove={handleMouseMove}
                onMouseUp={endDrag}
                onMouseLeave={endDrag}
                className={`flex items-stretch gap-5 sm:gap-6 lg:gap-7 overflow-x-auto overscroll-x-contain pt-10 pb-10 px-[calc(50%-145px)] sm:px-[calc(50%-175px)] lg:px-[calc(50%-195px)] select-none [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none] ${
                  isDragging ? 'cursor-grabbing' : 'cursor-grab'
                }`}
              >
                {cards.map((project, index) => (
                  <ProjectCard
                    key={index}
                    project={project}
                    index={index}
                    count={count}
                    position={position}
                    isActive={index % count === activeIndex}
                    isCopy={index < base || index >= base + count}
                    canTilt={!isDragging}
                    onSelect={handleSelect}
                  />
                ))}
              </div>
            </ParallaxLayer>

            {/* Pagination Dots */}
            {projects.length > 1 && (
              <div className="mt-2 flex items-center justify-center gap-2">
                {projects.map((project, idx) => {
                  const isActive = idx === activeIndex;
                  return (
                    <button
                      key={project.id}
                      type="button"
                      onClick={() => slideTo(base + idx)}
                      aria-label={`View ${project.title}`}
                      className={`h-2 rounded-full transition-all duration-300 cursor-pointer ${
                        isActive
                          ? 'w-7 bg-pixel-yellow'
                          : 'w-2 bg-white/50 hover:bg-white'
                      }`}
                    />
                  );
                })}
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
