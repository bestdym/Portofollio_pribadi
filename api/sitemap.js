import { SITE_URL, escapeHtml, postPath, query } from './_lib.js';

export default async function handler(_req, res) {
  try {
    const posts = await query('blogs', {
      select: 'slug,created_at,updated_at',
      published: 'eq.true',
      order: 'created_at.desc',
    });
    const urls = [
      `<url><loc>${SITE_URL}/</loc></url>`,
      ...posts.map(
        (p) =>
          `<url><loc>${escapeHtml(SITE_URL + postPath(p.slug))}</loc><lastmod>${escapeHtml(
            p.updated_at ?? p.created_at
          )}</lastmod></url>`
      ),
    ];
    res.statusCode = 200;
    res.setHeader('Content-Type', 'application/xml; charset=utf-8');
    res.setHeader('Cache-Control', 'public, max-age=0, s-maxage=600, stale-while-revalidate=86400');
    res.end(
      `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>\n`
    );
  } catch (error) {
    console.error(error);
    res.statusCode = 503;
    res.setHeader('Retry-After', '60');
    res.end();
  }
}
