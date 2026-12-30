import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronDown, MessageCircleQuestion } from 'lucide-react';
import type { QAItem } from '../../lib/blogContent';

/**
 * Reusable interactive accordion for Q&A items (works both on cards and in modal)
 */
export function InteractiveQAAccordion({
  items,
  compact = false,
  defaultOpenIndex = 0,
  dark = false,
}: {
  items: QAItem[];
  compact?: boolean;
  defaultOpenIndex?: number | null;
  dark?: boolean;
}) {
  const [openIndices, setOpenIndices] = useState<number[]>(
    defaultOpenIndex !== null && items.length > defaultOpenIndex ? [defaultOpenIndex] : []
  );

  const toggleIndex = (idx: number, e: React.MouseEvent) => {
    e.stopPropagation();
    setOpenIndices((prev) =>
      prev.includes(idx) ? prev.filter((i) => i !== idx) : [...prev, idx]
    );
  };

  const toggleAll = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (openIndices.length === items.length) {
      setOpenIndices([]);
    } else {
      setOpenIndices(items.map((_, i) => i));
    }
  };

  return (
    <div className="space-y-2.5" onClick={(e) => e.stopPropagation()}>
      {!compact && items.length > 1 && (
        <div className="flex items-center justify-between mb-1">
          <span className="text-xs font-bold text-neutral-600 flex items-center gap-1.5">
            <MessageCircleQuestion className="w-3.5 h-3.5" />
            {items.length} Interactive Questions
          </span>
          <button
            type="button"
            onClick={toggleAll}
            className="text-xs font-medium text-neutral-500 hover:text-neutral-950 transition-colors cursor-pointer"
          >
            {openIndices.length === items.length ? 'Collapse all' : 'Expand all'}
          </button>
        </div>
      )}

      {items.map((item, idx) => {
        const isOpen = openIndices.includes(idx);
        return (
          <div
            key={idx}
            className={`border-2 transition-colors duration-200 overflow-hidden ${
              dark
                ? isOpen
                  ? 'bg-neutral-900 border-neutral-700'
                  : 'bg-neutral-900/60 border-neutral-800 hover:border-neutral-700'
                : isOpen
                ? 'bg-white border-pixel-ink'
                : 'bg-tint-blue border-tint-blue hover:border-pixel-ink'
            }`}
          >
            <button
              type="button"
              onClick={(e) => toggleIndex(idx, e)}
              className={`w-full text-left flex items-start justify-between gap-3 cursor-pointer ${
                compact ? 'px-3.5 py-3' : 'px-4 py-3.5'
              }`}
              aria-expanded={isOpen}
            >
              <div className="flex items-start gap-2.5 min-w-0">
                <span
                  className={`shrink-0 mt-0.5 px-2 py-0.5 text-[10px] font-black ${
                    dark
                      ? 'bg-white text-neutral-950'
                      : 'bg-pixel-blue text-white'
                  }`}
                >
                  Q
                </span>
                <span
                  className={`font-semibold leading-snug ${
                    compact ? 'text-xs sm:text-sm' : 'text-sm sm:text-base'
                  } ${dark ? 'text-white' : 'text-neutral-900'}`}
                >
                  {item.question}
                </span>
              </div>

              <ChevronDown
                className={`w-4 h-4 shrink-0 mt-0.5 transition-transform duration-300 ${
                  isOpen ? 'rotate-180' : ''
                } ${dark ? 'text-neutral-400' : 'text-neutral-500'}`}
              />
            </button>

            <AnimatePresence initial={false}>
              {isOpen && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
                  className="overflow-hidden"
                >
                  <div
                    className={`border-t ${
                      compact ? 'px-3.5 py-3' : 'px-4 py-3.5'
                    } ${
                      dark
                        ? 'border-neutral-800 bg-neutral-950/50'
                        : 'border-tint-blue bg-white'
                    }`}
                  >
                    <div className="flex items-start gap-2.5">
                      <span
                        className={`shrink-0 mt-0.5 px-2 py-0.5 text-[10px] font-black ${
                          dark
                            ? 'bg-neutral-800 text-neutral-200'
                            : 'bg-pixel-yellow text-pixel-ink'
                        }`}
                      >
                        A
                      </span>
                      <p
                        className={`leading-relaxed whitespace-pre-line ${
                          compact ? 'text-xs sm:text-sm' : 'text-sm sm:text-base'
                        } ${dark ? 'text-neutral-300' : 'text-neutral-600'}`}
                      >
                        {item.answer || 'No answer yet.'}
                      </p>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        );
      })}
    </div>
  );
}
