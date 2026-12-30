import { query, slugOf } from './_lib.js';

/**
 * Foto sampul tersimpan sebagai teks base64 di database, sedangkan Google dan
 * WhatsApp butuh alamat gambar biasa. Fungsi ini mengubahnya menjadi berkas gambar.
 */
export default async function handler(req, res) {
  try {
    const [post] = await query('blogs', {
      select: 'cover_image',
      slug: `eq.${slugOf(req)}`,
      published: 'eq.true',
      limit: '1',
    });
    const cover = post?.cover_image?.trim() ?? '';
    const data = cover.match(/^data:(image\/(?:jpeg|png|webp|gif));base64,([\s\S]+)$/);

    if (data) {
      res.statusCode = 200;
      res.setHeader('Content-Type', data[1]);
      res.setHeader('X-Content-Type-Options', 'nosniff');
      res.setHeader('Cache-Control', 'public, max-age=86400, s-maxage=604800');
      res.end(Buffer.from(data[2], 'base64'));
    } else if (/^https:\/\//.test(cover)) {
      res.statusCode = 302;
      res.setHeader('Location', cover);
      res.end();
    } else {
      res.statusCode = 404;
      res.end();
    }
  } catch (error) {
    console.error(error);
    res.statusCode = 503;
    res.end();
  }
}
