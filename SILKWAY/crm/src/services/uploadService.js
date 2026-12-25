import http from '../lib/axios';

export const uploadService = {
  /** Fayllarni yuklaydi, serverdagi manzillarini qaytaradi: ['/uploads/products/....webp'] */
  images: async (files) => {
    const form = new FormData();
    files.forEach((file) => form.append('images', file));
    return (await http.post('/upload', form, { timeout: 120000 })).urls;
  },
};
