import { useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { BlogArticle } from '../components/blog/BlogArticle';
import { PixelEdge } from '../components/motion/PixelEdge';
import { PixelIcon } from '../components/motion/PixelIcon';
import { ScrollProgressBar } from '../components/motion/ScrollMotion';
import { SocialLinksBar } from '../components/SocialLinksBar';
import { siteProfile } from '../config/siteProfile';
import { useBlogPost } from '../hooks/useBlogPost';
import { formatDate } from '../lib/blogContent';
import { blogPath } from '../lib/blogRoute';

/** Halaman satu tulisan. Judul dan preview untuk Google dibuat server di api/post.js. */
export default function BlogPostPage() {
  const { slug = '' } = useParams();
  const { post, failed, others } = useBlogPost(slug);

  useEffect(() => {
    if (post === undefined) return;
    document.title = `${post ? post.title : 'Post not found'} | ${siteProfile.name}`;
  }, [post]);

  return (
    <div className="site min-h-screen flex flex-col bg-white text-pixel-ink font-sans selection:bg-pixel-blue selection:text-white overflow-x-clip">
      <ScrollProgressBar />

      <header className="bg-tint-blue">
        <div className="max-w-3xl mx-auto px-5 md:px-8 pt-6 pb-10 md:pb-14">
          {/* Tautan biasa, supaya judul dan preview halaman utama ikut dimuat ulang */}
          <a
            href="/#blog"
            className="pixel-frame w-fit inline-flex items-center gap-3 h-11 px-3 text-sm font-semibold transition-colors hover:bg-pixel-yellow focus-visible:outline-2 focus-visible:outline-offset-6 focus-visible:outline-pixel-blue"
          >
            <PixelIcon name="bit" size={2} />
            Back to all posts
          </a>

          {post && (
            <>
              <h1 className="mt-10 md:mt-14 font-sans text-3xl md:text-[2.75rem] font-black leading-[1.15] text-balance">
                {post.title}
              </h1>
              <p className="mt-5 font-semibold text-neutral-700">
                By{' '}
                <a href="/" className="text-pixel-blue underline underline-offset-4 hover:text-pixel-ink">
                  {siteProfile.name}
                </a>
                {post.created_at && `, ${formatDate(post.created_at)}`}
              </p>
            </>
          )}
        </div>
      </header>

      <div className="relative flex-1 pt-24 pb-24">
        <PixelEdge from="#E3EAFF" />
        <main className="relative max-w-3xl mx-auto px-5 md:px-8 space-y-7">
          {post ? (
            <BlogArticle key={post.id} post={post} />
          ) : failed ? (
            <>
              <h1 className="font-sans text-3xl font-black">This post couldn&apos;t load</h1>
              <p className="text-neutral-700">Check your connection, then reload the page.</p>
            </>
          ) : post === null ? (
            <>
              <h1 className="font-sans text-3xl font-black">This post doesn&apos;t exist</h1>
              <p className="text-neutral-700">
                It may have been removed or the link is mistyped. The rest are on the homepage.
              </p>
            </>
          ) : (
            <div role="status" className="space-y-4 animate-pulse">
              <span className="sr-only">Loading post</span>
              <div className="aspect-video bg-tint-blue" />
              <div className="h-5 bg-tint-blue" />
              <div className="h-5 w-3/4 bg-tint-blue" />
            </div>
          )}

          {others.length > 0 && (
            <nav aria-labelledby="more-posts" className="pt-10">
              <h2 id="more-posts" className="font-sans text-2xl font-black">
                More posts
              </h2>
              <ul className="mt-5 space-y-3">
                {others.map((other) => (
                  <li key={other.id}>
                    <a
                      href={blogPath(other.slug)}
                      className="block p-4 bg-tint-blue transition-colors hover:bg-pixel-yellow focus-visible:outline-3 focus-visible:outline-pixel-blue"
                    >
                      <span className="block font-bold">{other.title}</span>
                      <span className="block mt-1 text-sm text-neutral-700">
                        {formatDate(other.created_at)}
                      </span>
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
          )}
        </main>
      </div>

      <footer className="bg-pixel-ink text-neutral-300 text-sm">
        <div className="max-w-3xl mx-auto px-5 md:px-8 py-8 flex flex-wrap items-center justify-between gap-4">
          <p>
            © {new Date().getFullYear()} {siteProfile.name}
          </p>
          <SocialLinksBar variant="footer" />
        </div>
      </footer>
    </div>
  );
}
