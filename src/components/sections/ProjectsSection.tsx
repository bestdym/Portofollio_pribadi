import React, { useRef, useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import SkeletonCard from '../SkeletonCard';
import type { Project } from '../../hooks/usePortfolioData';
import {
  ScrollReveal,
  Tilt3DCard,
  ParallaxLayer,
  ParallaxSectionBackdrop,
} from '../motion/ScrollMotion';
import { PixelEdge } from '../motion/PixelEdge';
import { ExternalLink, Code, ChevronLeft, ChevronRight } from 'lucide-react';

export default function ProjectsSection({
  projects,
  loading,
}: {
  projects: Project[];
  loading: boolean;
}) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const cardRefs = useRef<(HTMLDivElement | null)[]>([]);
  const [activeIndex, setActiveIndex] = useState(0);
  const hasInitializedRef = useRef(false);

  // Mouse drag-to-scroll state (works alongside native touchpad 2-finger swipe)
  const dragState = useRef({
    isDown: false,
    startX: 0,
    startScrollLeft: 0,
    didDrag: false,
  });
  const [isDragging, setIsDragging] = useState(false);

  const scrollToCard = useCallback((index: number, behavior: ScrollBehavior = 'smooth') => {
    const container = scrollRef.current;
    const card = cardRefs.current[index];
    if (!container || !card) return;

    const targetLeft =
      card.offsetLeft - (container.clientWidth - card.clientWidth) / 2;
    container.scrollTo({ left: targetLeft, behavior });
    setActiveIndex(index);
  }, []);

  // Center the middle card initially once projects load (without vertical scroll jump)
  useEffect(() => {
    if (loading || projects.length === 0 || hasInitializedRef.current) return;
    const initialIdx = projects.length >= 3 ? 1 : 0;
    hasInitializedRef.current = true;

    const raf = requestAnimationFrame(() => {
      scrollToCard(initialIdx, 'auto');
    });
    return () => cancelAnimationFrame(raf);
  }, [loading, projects.length, scrollToCard]);

  // Detect whichever card is closest to the horizontal center (with hysteresis to prevent jitter)
  const handleScroll = useCallback(() => {
    const container = scrollRef.current;
    if (!container) return;

    const containerCenter = container.scrollLeft + container.clientWidth / 2;
    let closestIdx = 0;
    let minDistance = Infinity;
    let activeDistance = Infinity;

    cardRefs.current.forEach((card, idx) => {
      if (!card) return;
      const cardCenter = card.offsetLeft + card.clientWidth / 2;
      const distance = Math.abs(containerCenter - cardCenter);
      if (idx === activeIndex) {
        activeDistance = distance;
      }
      if (distance < minDistance) {
        minDistance = distance;
        closestIdx = idx;
      }
    });

    // Only switch active card when clearly closer (prevents rapid flip-flop shake)
    if (closestIdx !== activeIndex && minDistance + 24 < activeDistance) {
      setActiveIndex(closestIdx);
    }
  }, [activeIndex]);

  // Smooth mouse/touchpad drag handlers
  const handleMouseDown = (e: React.MouseEvent<HTMLDivElement>) => {
    const container = scrollRef.current;
    if (!container) return;
    dragState.current = {
      isDown: true,
      startX: e.pageX,
      startScrollLeft: container.scrollLeft,
      didDrag: false,
    };
    setIsDragging(true);
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const container = scrollRef.current;
    if (!dragState.current.isDown || !container) return;

    const walk = e.pageX - dragState.current.startX;
    if (Math.abs(walk) > 6) {
      dragState.current.didDrag = true;
    }
    container.scrollLeft = dragState.current.startScrollLeft - walk * 1.15;
  };

  const endDrag = () => {
    if (!dragState.current.isDown) return;
    dragState.current.isDown = false;
    setIsDragging(false);
    // Gently snap to the closest centered card after drag release
    if (dragState.current.didDrag) {
      scrollToCard(activeIndex, 'smooth');
    }
  };

  const handlePrev = () => {
    if (projects.length === 0) return;
    const nextIdx = activeIndex > 0 ? activeIndex - 1 : projects.length - 1;
    scrollToCard(nextIdx, 'smooth');
  };

  const handleNext = () => {
    if (projects.length === 0) return;
    const nextIdx = activeIndex < projects.length - 1 ? activeIndex + 1 : 0;
    scrollToCard(nextIdx, 'smooth');
  };

  return (
    <section id="projects" className="pt-32 pb-24 relative overflow-hidden bg-pixel-blue">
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
          <div className="relative max-w-[1480px] mx-auto">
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

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handlePrev}
                    aria-label="Previous project"
                    className="w-10 h-10 rounded-full flex items-center justify-center bg-white border border-neutral-200 text-neutral-700 hover:text-neutral-950 hover:border-neutral-400 hover:bg-neutral-50 active:scale-95 shadow-2xs transition-colors cursor-pointer"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={handleNext}
                    aria-label="Next project"
                    className="w-10 h-10 rounded-full flex items-center justify-center bg-white border border-neutral-200 text-neutral-700 hover:text-neutral-950 hover:border-neutral-400 hover:bg-neutral-50 active:scale-95 shadow-2xs transition-colors cursor-pointer"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}

            {/* Horizontal Center-Focus Carousel Track with Pronounced Vertical Parallax */}
            <ParallaxLayer offsetY={58} desktopOnly>
              <div
                ref={scrollRef}
                onScroll={handleScroll}
                onMouseDown={handleMouseDown}
                onMouseMove={handleMouseMove}
                onMouseUp={endDrag}
                onMouseLeave={endDrag}
                className={`flex items-stretch gap-5 sm:gap-6 lg:gap-7 overflow-x-auto overscroll-x-contain pt-10 pb-10 px-[calc(50%-145px)] sm:px-[calc(50%-175px)] lg:px-[calc(50%-195px)] select-none [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none] ${
                  isDragging ? 'cursor-grabbing' : 'cursor-grab'
                }`}
                style={{ perspective: 1200 }}
              >
              {projects.map((project, index) => {
                const isActive = index === activeIndex;
                const offset = index - activeIndex;

                return (
                  <div
                    key={project.id}
                    ref={(el) => {
                      cardRefs.current[index] = el;
                    }}
                    onClick={() => {
                      if (dragState.current.didDrag) return;
                      if (!isActive) scrollToCard(index, 'smooth');
                    }}
                    className="snap-center shrink-0 w-[290px] sm:w-[350px] lg:w-[390px]"
                  >
                    <motion.div
                      animate={{
                        scale: isActive ? 1.06 : 0.91,
                        opacity: isActive ? 1 : 0.85,
                        y: isActive ? -8 : 8,
                        rotateY: isActive ? 0 : offset < 0 ? 5 : -5,
                      }}
                      transition={{
                        type: 'spring',
                        stiffness: 260,
                        damping: 26,
                      }}
                      style={{ transformStyle: 'preserve-3d' }}
                      className={`relative h-full will-change-transform ${
                        !isActive ? 'cursor-pointer' : ''
                      }`}
                    >
                      <Tilt3DCard
                        maxTilt={isActive && !isDragging ? 5 : 0}
                        className="rounded-3xl"
                      >
                        <div
                          className={`h-full flex flex-col rounded-3xl overflow-hidden transition-all duration-300 border group ${
                            isActive
                              ? 'bg-white border-transparent shadow-[0_24px_56px_rgba(0,0,0,0.28)]'
                              : 'bg-white border-transparent shadow-[0_6px_22px_rgba(0,0,0,0.04)] hover:opacity-95'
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
                                    className="text-xs font-medium px-2.5 py-1 bg-neutral-950/75 backdrop-blur-md text-white rounded-md"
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
              })}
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
                      onClick={() => scrollToCard(idx, 'smooth')}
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
