export const blogPath = (slug: string) => `/blog/${encodeURIComponent(slug)}`;

// Penanda tulisan yang dibuka sebagai jendela di atas halaman utama. Nilainya baru
// setiap halaman dimuat, jadi setelah refresh yang tampil adalah halaman tulisannya.
const session = String(Math.random());
export const overlayState = { overlay: session };
export const isOverlay = (state: unknown) =>
  (state as { overlay?: string } | null)?.overlay === session;
