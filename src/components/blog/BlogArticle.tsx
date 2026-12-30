import { useEffect, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import { Images, X } from 'lucide-react';
import type { BlogPost } from '../../hooks/usePortfolioData';
import { parseBlogContent } from '../../lib/blogContent';
import BlogDiscussion from '../sections/BlogDiscussion';
import { InteractiveQAAccordion } from './QAAccordion';

/** Isi tulisan di bawah judul: foto, teks, galeri dan diskusi. Dipakai jendela dan halaman blog. */
export function BlogArticle({
  post,
  onCommentCountChange,
}: {
  post: BlogPost;
  onCommentCountChange?: (blogId: string, count: number) => void;
}) {
  const [lightboxImage, setLightboxImage] = useState<string | null>(null);
  const parsed = useMemo(() => parseBlogContent(post.content), [post.content]);

  useEffect(() => {
    if (!lightboxImage) return;
    // Fase capture: Escape menutup foto dulu, bukan jendela artikel di belakangnya
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      e.stopPropagation();
      setLightboxImage(null);
    };
    const overflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKeyDown, true);
    return () => {
      document.body.style.overflow = overflow;
      window.removeEventListener('keydown', onKeyDown, true);
    };
  }, [lightboxImage]);

  return (
    <>
      {post.cover_image && (
        <div
          onClick={() => setLightboxImage(post.cover_image || null)}
          className="overflow-hidden border-4 border-pixel-ink bg-tint-blue cursor-zoom-in group"
        >
          <img
            src={post.cover_image}
            alt={post.title}
            className="w-full max-h-96 object-cover transition-transform duration-300 group-hover:scale-[1.02]"
          />
        </div>
      )}

      {/* Article Body with Interactive Q&A */}
      <div className="space-y-5">
        {parsed.blocks.map((block, idx) =>
          block.type === 'qa' ? (
            <InteractiveQAAccordion
              key={idx}
              items={block.items}
              defaultOpenIndex={0}
            />
          ) : (
            <p
              key={idx}
              className="text-neutral-700 text-base leading-relaxed whitespace-pre-line"
            >
              {block.text}
            </p>
          )
        )}
      </div>

      {/* Photo Gallery */}
      {post.gallery_images && post.gallery_images.length > 0 && (
        <div className="pt-6 border-t-4 border-tint-blue space-y-3">
          <h4 className="text-sm font-bold text-neutral-900 flex items-center gap-2">
            <Images className="w-4 h-4 text-neutral-600" />
            Photo Gallery ({post.gallery_images.length})
          </h4>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {post.gallery_images.map((imgUrl, idx) => (
              <div
                key={idx}
                onClick={() => setLightboxImage(imgUrl)}
                className="overflow-hidden border-4 border-pixel-ink bg-tint-blue aspect-video cursor-zoom-in group"
              >
                <img
                  src={imgUrl}
                  alt={`${post.title} - photo ${idx + 1}`}
                  className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                />
              </div>
            ))}
          </div>
        </div>
      )}
      {/* Live Two-Way Discussion & Q&A with Visitors */}
      <BlogDiscussion
        blogId={post.id}
        onCommentCountChange={onCommentCountChange}
      />
      {lightboxImage &&
        createPortal(
          <div
            onClick={() => setLightboxImage(null)}
            className="fixed inset-0 z-[60] bg-pixel-ink/95 flex items-center justify-center p-4 cursor-zoom-out"
          >
            <button
              onClick={() => setLightboxImage(null)}
              className="absolute top-5 right-5 p-2.5 bg-white text-pixel-ink hover:bg-pixel-yellow transition-colors cursor-pointer"
              aria-label="Close photo preview"
            >
              <X className="w-5 h-5" />
            </button>
            <img
              src={lightboxImage}
              alt="Photo preview"
              onClick={(e) => e.stopPropagation()}
              className="max-w-full max-h-[88vh] object-contain border-4 border-white cursor-default"
            />
          </div>,
          document.body
        )}
    </>
  );
}
