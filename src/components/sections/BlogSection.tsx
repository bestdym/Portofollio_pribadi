import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import SkeletonCard from '../SkeletonCard';
import { BlogArticle } from '../blog/BlogArticle';
import { InteractiveQAAccordion } from '../blog/QAAccordion';
import type { BlogPost } from '../../hooks/usePortfolioData';
import {
  fetchBlogCommentCounts,
  subscribeToBlogComments,
} from '../../services/blogCommentService';
import {
  ScrollReveal,
  ParallaxLayer,
  ParallaxSectionBackdrop,
} from '../motion/ScrollMotion';
import { PixelEdge } from '../motion/PixelEdge';
import { siteProfile } from '../../config/siteProfile';
import { formatDate, parseBlogContent } from '../../lib/blogContent';
import { blogPath, overlayState } from '../../lib/blogRoute';
import {
  Calendar,
  X,
  Images,
  Sparkles,
  MessageCircleQuestion,
  MessageSquare,
} from 'lucide-react';

/**
 * Determine flexible asymmetric bento span & layout direction per post
 * so rows alternate naturally (kanan-kiri) without orphaned gaps.
 */
function getCardLayout(index: number, total: number, hasPhoto: boolean) {
  // Single post: centered wide editorial feature
  if (total === 1) {
    return {
      colSpan: 'md:col-span-10 md:col-start-2',
      horizontal: hasPhoto,
      photoSide: 'left' as const,
      reveal: 'scale' as const,
      parallaxOffset: 0,
    };
  }

  // Last orphaned item on an odd count (e.g. 3rd, 5th, 7th post) -> full-width spotlight alternating side
  if (total % 2 === 1 && index === total - 1) {
    const photoSide = index % 4 === 2 ? ('right' as const) : ('left' as const);
    return {
      colSpan: 'md:col-span-12',
      horizontal: hasPhoto,
      photoSide,
      reveal: photoSide === 'right' ? ('right' as const) : ('left' as const),
      parallaxOffset: 0,
    };
  }

  // Alternating asymmetric pairs: Row A = (7, 5), Row B = (5, 7)
  const pairIndex = Math.floor(index / 2);
  const isLeftSlot = index % 2 === 0;
  const isEvenRow = pairIndex % 2 === 0;

  const isWide = isEvenRow ? isLeftSlot : !isLeftSlot;

  return {
    colSpan: isWide ? 'md:col-span-7' : 'md:col-span-5',
    horizontal: isWide && hasPhoto,
    photoSide: isLeftSlot ? ('left' as const) : ('right' as const),
    reveal: isLeftSlot ? ('right' as const) : ('left' as const),
    parallaxOffset: isWide ? -55 : 75,
  };
}

export default function BlogSection({
  blogs,
  loading,
  openSlug,
}: {
  blogs: BlogPost[];
  loading: boolean;
  /** Tulisan yang sedang dibuka di jendela, dari alamat /blog/... */
  openSlug?: string;
}) {
  const navigate = useNavigate();
  const selectedPost = (openSlug && blogs.find((b) => b.slug === openSlug)) || null;
  const selectedTitle = selectedPost?.title;
  const closePost = useCallback(() => navigate(-1), [navigate]);

  /** Klik biasa membuka jendela; Ctrl/klik tengah tetap membuka tab baru */
  const openPost = (post: BlogPost, e: React.MouseEvent) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    navigate(blogPath(post.slug), { state: overlayState });
  };
  const hasBlogs = blogs.length > 0;
  const [commentCounts, setCommentCounts] = useState<Record<string, number>>({});

  useEffect(() => {
    if (!hasBlogs) return;

    const refreshCounts = () => {
      fetchBlogCommentCounts().then(setCommentCounts);
    };

    refreshCounts();
    const unsubscribe = subscribeToBlogComments(refreshCounts);

    const pollId = window.setInterval(() => {
      if (document.visibilityState === 'visible') {
        refreshCounts();
      }
    }, 15000);

    return () => {
      unsubscribe();
      window.clearInterval(pollId);
    };
  }, [hasBlogs]);

  const handleCommentCountChange = useCallback((blogId: string, nextCount: number) => {
    setCommentCounts((prev) =>
      prev[blogId] === nextCount ? prev : { ...prev, [blogId]: nextCount }
    );
  }, []);

  useEffect(() => {
    if (!selectedTitle) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closePost();
    };
    document.title = `${selectedTitle} | ${siteProfile.name}`;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.title = siteProfile.pageTitle;
      document.body.style.overflow = '';
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [selectedTitle, closePost]);

  return (
    <section id="blog" className="pt-32 pb-24 relative overflow-hidden bg-white">
      <PixelEdge from="#14181F" />
      <ParallaxSectionBackdrop label="JOURNAL" direction="left" />

      <div className="relative z-10 max-w-7xl mx-auto px-4 md:px-8">
        {/* Section Header */}
        <ParallaxLayer offsetY={-30} desktopOnly>
          <ScrollReveal variant="scale" className="text-center mb-16">
            <h2 className="text-5xl md:text-6xl font-extrabold text-neutral-950 mb-4 tracking-tight">
              Blog
            </h2>
            <p className="text-neutral-700 max-w-lg mx-auto text-sm md:text-base">
              Experiences, short stories, and open discussions on every post.
            </p>
          </ScrollReveal>
        </ParallaxLayer>

        {/* Flexible Asymmetric Kanan-Kiri Bento Grid */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 justify-items-center">
            {[1, 2, 3].map((i) => (
              <SkeletonCard key={i} />
            ))}
          </div>
        ) : blogs.length === 0 ? (
          <ScrollReveal variant="scale">
            <div className="pixel-border bg-white p-12 text-center max-w-lg mx-auto">
              <Sparkles className="w-8 h-8 text-neutral-400 mx-auto mb-3" />
              <p className="text-neutral-900 font-semibold text-base mb-1">
                No blog posts yet
              </p>
              <p className="text-neutral-500 text-sm">
                Experiences, stories, and Q&amp;A posts will appear here soon.
              </p>
            </div>
          </ScrollReveal>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-12 gap-6 lg:gap-8 items-stretch">
            {blogs.map((post, index) => {
              const photoLoading = post.cover_image === undefined;
              const hasPhoto = photoLoading || Boolean(post.cover_image?.trim());
              const extraPhotosCount = post.gallery_images?.length || 0;
              const { qaItems } = parseBlogContent(post.content);
              const isInteractiveQA = qaItems.length > 0;
              const layout = getCardLayout(index, blogs.length, hasPhoto);

              // Subtle editorial dark contrast card for selected text-only posts (optional variety)
              const isDarkEditorial = !hasPhoto && !isInteractiveQA && index % 3 === 1;

              return (
                <ParallaxLayer
                  key={post.id}
                  offsetY={layout.parallaxOffset}
                  desktopOnly
                  className={`${layout.colSpan} h-full`}
                >
                  <ScrollReveal
                    variant={layout.reveal}
                    delay={(index % 3) * 0.08}
                    className="h-full"
                  >
                    <div
                      onClick={(e) => openPost(post, e)}
                      className="pixel-lift relative isolate h-full cursor-pointer"
                    >
                      <article
                        className={`pixel-border h-full flex overflow-hidden group ${
                          layout.horizontal
                            ? layout.photoSide === 'right'
                              ? 'flex-col lg:flex-row-reverse'
                              : 'flex-col lg:flex-row'
                            : 'flex-col'
                        } ${
                          isDarkEditorial
                            ? 'bg-pixel-ink text-white'
                            : 'bg-white text-pixel-ink'
                        }`}
                      >
                        {/* Optional Photo — only rendered when the post has one */}
                        {hasPhoto && (
                          <div
                            className={`relative bg-tint-blue overflow-hidden shrink-0 border-pixel-ink ${
                              layout.horizontal
                                ? `aspect-video border-b-4 lg:aspect-auto lg:w-[46%] lg:border-b-0 ${
                                    layout.photoSide === 'right' ? 'lg:border-l-4' : 'lg:border-r-4'
                                  }`
                                : 'aspect-video w-full border-b-4'
                            }`}
                          >
                            {post.cover_image ? (
                              <img
                                src={post.cover_image}
                                alt={post.title}
                                draggable={false}
                                className="w-full h-full object-cover lg:absolute lg:inset-0"
                              />
                            ) : (
                              <div className="w-full h-full bg-[#CDD9FF] animate-pulse" />
                            )}

                            {extraPhotosCount > 0 && (
                              <div className="absolute bottom-0 right-0 inline-flex items-center gap-1.5 text-xs font-bold px-2.5 py-1.5 bg-pixel-ink text-white">
                                <Images className="w-3.5 h-3.5" />+{extraPhotosCount} photos
                              </div>
                            )}
                          </div>
                        )}

                        {/* Card Body */}
                        <div className="p-6 sm:p-7 flex flex-col flex-1 justify-between min-w-0">
                          <div>
                            {/* Top Meta Row */}
                            <div className="flex items-center justify-between gap-2 mb-3">
                              {post.created_at ? (
                                <p
                                  className={`text-sm font-bold ${
                                    isDarkEditorial ? 'text-pixel-yellow' : 'text-pixel-blue'
                                  }`}
                                >
                                  {formatDate(post.created_at)}
                                </p>
                              ) : (
                                <span />
                              )}

                              {isInteractiveQA && (
                                <span className="inline-flex items-center gap-1 text-xs font-bold px-2 py-1 bg-pixel-yellow text-pixel-ink">
                                  <MessageCircleQuestion className="w-3 h-3" />
                                  Q&amp;A
                                </span>
                              )}

                              {!hasPhoto && extraPhotosCount > 0 && (
                                <span
                                  className={`inline-flex items-center gap-1 text-xs font-bold px-2 py-1 ${
                                    isDarkEditorial
                                      ? 'bg-neutral-700 text-white'
                                      : 'bg-tint-blue text-pixel-ink'
                                  }`}
                                >
                                  <Images className="w-3 h-3" />
                                  {extraPhotosCount} photos
                                </span>
                              )}
                            </div>

                            {/* Title */}
                            <h3
                              className={`font-black leading-tight text-balance mb-3 ${
                                !hasPhoto && !isInteractiveQA
                                  ? 'text-2xl sm:text-[1.6rem]'
                                  : 'text-xl'
                              }`}
                            >
                              {post.title}
                            </h3>

                            {/* Interactive Q&A right on the card OR clean editorial excerpt */}
                            {isInteractiveQA ? (
                              <div className="mt-4 mb-5">
                                <InteractiveQAAccordion
                                  items={qaItems.slice(0, 3)}
                                  compact
                                  defaultOpenIndex={0}
                                />
                                {qaItems.length > 3 && (
                                  <p className="mt-2.5 text-xs font-semibold text-neutral-600">
                                    +{qaItems.length - 3} more questions...
                                  </p>
                                )}
                              </div>
                            ) : (
                              <p
                                className={`text-[0.9375rem] leading-relaxed mb-6 ${
                                  !hasPhoto ? 'line-clamp-5' : 'line-clamp-3'
                                } ${
                                  isDarkEditorial
                                    ? 'text-neutral-300'
                                    : 'text-neutral-700'
                                }`}
                              >
                                {post.excerpt || post.content}
                              </p>
                            )}
                          </div>

                          {/* Footer Read More & Live Discussion Count */}
                          <div className="mt-auto pt-2 flex items-center justify-between gap-3">
                            <a
                              href={blogPath(post.slug)}
                              className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-bold bg-pixel-blue text-white hover:bg-[#1A3BC2] transition-colors cursor-pointer focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-pixel-yellow"
                            >
                              {isInteractiveQA ? 'Open & Discuss' : 'Read & Discuss'}
                            </a>

                            <span
                              className={`inline-flex items-center gap-1.5 text-sm font-bold ${
                                isDarkEditorial ? 'text-neutral-300' : 'text-neutral-600'
                              }`}
                            >
                              <MessageSquare className="w-4 h-4" />
                              <span className="sr-only">Comments:</span>
                              {commentCounts[post.id] || 0}
                            </span>
                          </div>
                        </div>
                      </article>
                    </div>
                  </ScrollReveal>
                </ParallaxLayer>
              );
            })}
          </div>
        )}
      </div>

      {/* Article Reader Modal */}
      {selectedPost && (
        <div
          onClick={closePost}
          className="fixed inset-0 z-50 bg-pixel-ink/75 overflow-y-auto flex items-start sm:items-center justify-center p-4 pt-20 sm:p-6"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="pixel-border relative bg-white max-w-3xl w-full overflow-hidden sm:my-6 max-h-[calc(100dvh-6rem)] sm:max-h-[90vh] flex flex-col"
          >
            {/* Top Sticky Bar */}
            <div className="px-6 py-4 border-b-4 border-pixel-ink flex items-center justify-between gap-4 bg-tint-blue shrink-0">
              <div className="flex items-center gap-2.5">
                {selectedPost.created_at && (
                  <span className="inline-flex items-center gap-1.5 text-sm font-bold text-pixel-ink">
                    <Calendar className="w-4 h-4" />
                    {formatDate(selectedPost.created_at)}
                  </span>
                )}
              </div>

              <button
                onClick={closePost}
                className="p-2 bg-pixel-ink text-white hover:bg-pixel-blue transition-colors cursor-pointer"
                aria-label="Close article"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Scrollable Article Content */}
            <div className="overflow-y-auto p-6 sm:p-8 space-y-6">
              <h2 className="font-sans text-2xl sm:text-3xl font-black text-pixel-ink leading-tight">
                {selectedPost.title}
              </h2>

              <BlogArticle
                post={selectedPost}
                onCommentCountChange={handleCommentCountChange}
              />
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
