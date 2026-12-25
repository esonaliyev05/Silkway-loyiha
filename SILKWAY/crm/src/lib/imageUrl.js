const API_ORIGIN = (import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api').replace(/\/api\/?$/, '');

/** Bazadagi rasm manzilini brauzer ochadigan havolaga aylantiradi: /uploads/... backenddan olinadi */
export const imageUrl = (value) => {
  const src = value?.trim();
  if (!src) return null;
  if (src.startsWith('//')) return `https:${src}`;
  if (src.startsWith('/uploads/')) return API_ORIGIN + src;
  if (/^(https?:|data:image\/|blob:|\/)/i.test(src)) return src;
  return `https://${src}`; // "example.com/a.jpg" kabi, http(s) siz yozilgan
};
