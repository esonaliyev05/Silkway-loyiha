import path from 'node:path';
import { z } from 'zod';
import { env } from './env.js';

export const UPLOAD_DIR = path.resolve(env.UPLOAD_DIR);

/**
 * Rasm bazada ikki xil saqlanadi: tashqi http(s) havola yoki shu serverdagi /uploads/... yo'li.
 * Yo'l nisbiy qoladi, server manzilini har bir ilova o'zi qo'shadi: domen o'zgarsa baza o'zgarmaydi.
 */
const LOCAL_IMAGE = /^\/uploads\/[a-z]+\/[\w-]+\.webp$/;
const httpUrl = z.url({ protocol: /^https?$/, error: 'Rasm havolasi http(s) bilan boshlanishi kerak' });
export const imageRef = z.string().trim().max(2000).refine(
  (value) => LOCAL_IMAGE.test(value) || httpUrl.safeParse(value).success,
  'Rasm havolasi http(s) bilan boshlanishi yoki /uploads/ dan bo‘lishi kerak',
);
