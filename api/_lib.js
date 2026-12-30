// Dipakai bersama oleh fungsi di folder ini. Nama berawalan "_" tidak dijadikan endpoint oleh Vercel.

export const SITE_URL = 'https://www.nurdiansyah.web.id';
export const AUTHOR = 'Dimas Nurdiansyah';

/** Baca tabel lewat REST Supabase dengan kunci publik yang sama seperti di browser */
export async function query(table, params) {
  const base = process.env.VITE_SUPABASE_URL;
  const key = process.env.VITE_SUPABASE_ANON_KEY;
  if (!base || !key) throw new Error('Supabase env is missing');
  const get = () =>
    fetch(`${base}/rest/v1/${table}?${new URLSearchParams(params)}`, {
      headers: { apikey: key, Authorization: `Bearer ${key}` },
      signal: AbortSignal.timeout(4000),
    });
  // Supabase kadang lambat menjawab permintaan pertama, jadi dicoba sekali lagi
  const res = await get().catch(get);
  if (!res.ok) throw new Error(`Supabase ${res.status}`);
  return res.json();
}

export const escapeHtml = (text) =>
  String(text ?? '').replace(
    /[&<>"']/g,
    (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]
  );

/** JSON yang aman ditaruh di dalam <script> */
export const safeJson = (value) => JSON.stringify(value).replace(/</g, '\\u003c');

export const postPath = (slug) => `/blog/${encodeURIComponent(slug)}`;

export const slugOf = (req) => {
  const { slug } = req.query ?? {};
  return String((Array.isArray(slug) ? slug[0] : slug) ?? '');
};
