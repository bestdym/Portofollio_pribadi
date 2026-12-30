import { AUTHOR, SITE_URL, escapeHtml, postPath, query, safeJson, slugOf } from './_lib.js';

const COLUMNS = 'id,title,slug,category,excerpt,content,published,created_at,updated_at';

/** Halaman aplikasi hasil build, dari deployment yang sama */
async function loadShell(req) {
  const host = req.headers['x-forwarded-host'] ?? req.headers.host;
  const proto = req.headers['x-forwarded-proto'] ?? 'https';
  const res = await fetch(`${proto}://${host}/index.html`, { signal: AbortSignal.timeout(8000) });
  if (!res.ok) throw new Error(`Shell ${res.status}`);
  return res.text();
}

/** Ganti blok SEO halaman utama dengan milik halaman ini */
const withHead = (shell, head) =>
  shell.replace(/<!-- seo:start -->[\s\S]*?<!-- seo:end -->/, () => head);

function describe(post) {
  const text = (post.excerpt || post.content).replace(/\s+/g, ' ').trim();
  return text.length > 160 ? `${text.slice(0, 157).trimEnd()}...` : text;
}

function renderPost(shell, post, hasCover) {
  const url = SITE_URL + postPath(post.slug);
  const version = Date.parse(post.updated_at ?? post.created_at) || 0;
  const coverPath = hasCover ? `${postPath(post.slug)}/cover?v=${version}` : null;
  const image = SITE_URL + (coverPath ?? '/og.png');
  const title = `${post.title} | ${AUTHOR}`;
  const description = describe(post);

  const structured = {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: post.title,
    description,
    image: [image],
    datePublished: post.created_at,
    dateModified: post.updated_at ?? post.created_at,
    mainEntityOfPage: url,
    author: { '@type': 'Person', name: AUTHOR, url: `${SITE_URL}/` },
  };

  const head = `<title>${escapeHtml(title)}</title>
    <meta name="description" content="${escapeHtml(description)}" />
    <link rel="canonical" href="${escapeHtml(url)}" />
    <meta property="og:type" content="article" />
    <meta property="og:site_name" content="${AUTHOR}" />
    <meta property="og:title" content="${escapeHtml(post.title)}" />
    <meta property="og:description" content="${escapeHtml(description)}" />
    <meta property="og:url" content="${escapeHtml(url)}" />
    <meta property="og:image" content="${escapeHtml(image)}" />
    <meta property="article:published_time" content="${escapeHtml(post.created_at)}" />
    <meta name="twitter:card" content="summary_large_image" />
    <script type="application/ld+json">${safeJson(structured)}</script>
    <script type="application/json" id="post-data">${safeJson({ ...post, cover_image: coverPath })}</script>`;

  // Isi tulisan ikut dikirim di HTML; React menggantinya begitu aplikasi berjalan
  const paragraphs = post.content
    .split(/\n\s*\n/)
    .map((p) => `<p class="whitespace-pre-line">${escapeHtml(p.trim())}</p>`)
    .join('');
  const body = `<div id="root"><main class="site font-sans max-w-3xl mx-auto px-4 py-24 space-y-5"><a href="/">${AUTHOR}</a><h1 class="font-sans text-3xl font-black">${escapeHtml(post.title)}</h1>${
    coverPath ? `<img src="${escapeHtml(coverPath)}" alt="${escapeHtml(post.title)}" />` : ''
  }${paragraphs}</main></div>`;

  return withHead(shell, head).replace('<div id="root"></div>', () => body);
}

export default async function handler(req, res) {
  res.setHeader('Content-Type', 'text/html; charset=utf-8');

  let shell;
  try {
    shell = await loadShell(req);
  } catch (error) {
    console.error(error);
    res.statusCode = 503;
    res.setHeader('Retry-After', '60');
    res.end('<!doctype html><title>Try again shortly</title><p>This page is unavailable right now. Please try again in a minute.</p>');
    return;
  }

  try {
    const slug = slugOf(req);
    const filter = { slug: `eq.${slug}`, published: 'eq.true', limit: '1' };
    const [[post], [cover]] = await Promise.all([
      query('blogs', { ...filter, select: COLUMNS }),
      query('blogs', { ...filter, select: 'id', cover_image: 'neq.' }),
    ]);

    if (!post) {
      res.statusCode = 404;
      res.setHeader('Cache-Control', 'public, max-age=0, s-maxage=60');
      res.end(
        withHead(
          shell,
          `<title>Post not found | ${AUTHOR}</title>\n    <meta name="robots" content="noindex" />`
        )
      );
      return;
    }

    res.statusCode = 200;
    res.setHeader('Cache-Control', 'public, max-age=0, s-maxage=300, stale-while-revalidate=86400');
    res.end(renderPost(shell, post, Boolean(cover)));
  } catch (error) {
    // Database sedang tidak bisa dihubungi: browser tetap mendapat aplikasinya dan mencoba sendiri
    console.error(error);
    res.statusCode = 503;
    res.setHeader('Retry-After', '60');
    res.end(shell);
  }
}
