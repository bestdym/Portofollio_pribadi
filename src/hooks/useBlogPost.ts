import { useEffect, useState } from 'react';
import { supabase, isPlaceholder } from '../lib/supabase';
import { dummyBlogs, type BlogPost } from './usePortfolioData';

const TEXT_COLUMNS = 'id, title, slug, category, excerpt, content, published, created_at';

/** Data yang sudah disisipkan server ke HTML (lihat api/post.js) */
function embeddedPost(slug: string): BlogPost | null {
  try {
    const post = JSON.parse(document.getElementById('post-data')?.textContent ?? 'null');
    return post?.slug === slug ? post : null;
  } catch {
    return null;
  }
}

export type OtherPost = Pick<BlogPost, 'id' | 'title' | 'slug' | 'created_at'>;

/** Satu tulisan untuk halamannya sendiri. `post` null = tidak ditemukan. */
export function useBlogPost(slug: string) {
  const [post, setPost] = useState<BlogPost | null | undefined>(
    () => embeddedPost(slug) ?? undefined
  );
  const [failed, setFailed] = useState(false);
  const [others, setOthers] = useState<OtherPost[]>([]);

  useEffect(() => {
    let cancelled = false;

    const load = async () => {
      if (isPlaceholder) {
        setPost(dummyBlogs.find((b) => b.slug === slug) ?? null);
        return;
      }

      const embedded = embeddedPost(slug);
      let current = embedded;
      if (!current) {
        const { data, error } = await supabase
          .from('blogs')
          .select(TEXT_COLUMNS)
          .eq('slug', slug)
          .eq('published', true)
          .maybeSingle();
        if (cancelled) return;
        if (error) {
          console.error('Error fetching blog post:', error);
          setFailed(true);
          return;
        }
        current = data as BlogPost | null;
        setPost(current);
        if (!current) return;
      }

      // Foto jauh lebih besar daripada teks, jadi menyusul
      const { data: images } = await supabase
        .from('blogs')
        .select(embedded ? 'gallery_images' : 'cover_image, gallery_images')
        .eq('id', current.id)
        .maybeSingle();
      if (!cancelled && images) setPost({ ...current, ...(images as Partial<BlogPost>) });
    };

    const loadOthers = async () => {
      if (isPlaceholder) return;
      const { data } = await supabase
        .from('blogs')
        .select('id, title, slug, created_at')
        .eq('published', true)
        .neq('slug', slug)
        .order('created_at', { ascending: false })
        .limit(3);
      if (!cancelled && data) setOthers(data);
    };

    void load();
    void loadOthers();
    return () => {
      cancelled = true;
    };
  }, [slug]);

  return { post, failed, others };
}
