import { Platform } from 'react-native';
import http from '../lib/axios';

export const uploadService = {
  /** Galereyadan tanlangan rasmlarni yuklaydi, serverdagi manzillarini qaytaradi */
  images: async (assets) => {
    const form = new FormData();
    assets.forEach((asset, i) => {
      if (Platform.OS === 'web') form.append('images', asset.file);
      else form.append('images', { uri: asset.uri, name: asset.fileName ?? `rasm-${i}.jpg`, type: asset.mimeType ?? 'image/jpeg' });
    });
    return (await http.post('/upload', form, { timeout: 120000, headers: { 'Content-Type': 'multipart/form-data' } })).urls;
  },
};
