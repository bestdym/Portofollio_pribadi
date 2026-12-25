import { useEffect, useState } from 'react';
import { NAV_SECTIONS, type NavSection } from '../data/robotLines';

/** Section yang sedang dilihat pengunjung */
export function useActiveSection() {
  const [activeSection, setActiveSection] = useState<NavSection>('hero');

  useEffect(() => {
    let rafId = 0;

    const updateActiveSection = () => {
      const scrollY = window.scrollY;
      const viewportHeight = window.innerHeight;
      const docHeight = document.documentElement.scrollHeight;

      if (scrollY + viewportHeight >= docHeight - 60) {
        setActiveSection('contact');
        return;
      }

      const triggerPoint = viewportHeight * 0.35;
      let current: NavSection = 'hero';

      for (const item of NAV_SECTIONS) {
        const el = document.getElementById(item.id);
        if (!el) continue;
        const rect = el.getBoundingClientRect();
        if (rect.top <= triggerPoint) {
          current = item.id;
        }
      }

      setActiveSection(current);
    };

    const onScroll = () => {
      cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(updateActiveSection);
    };

    updateActiveSection();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);

  return activeSection;
}
