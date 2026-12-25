import { z } from 'zod';

const DAY = 24 * 3600 * 1000;
const TASHKENT_OFFSET = 5 * 3600 * 1000;

/** ?from=2026-12-01&to=2026-12-31 (ikkala kun ham kiradi, Toshkent vaqti) */
export const dateRange = {
  from: z.iso.date('Sana noto‘g‘ri').optional(),
  to: z.iso.date('Sana noto‘g‘ri').optional(),
};
export const dayStart = (date) => (date ? new Date(`${date}T00:00:00+05:00`) : undefined);
export const dayEnd = (date) => (date ? new Date(dayStart(date).getTime() + DAY) : undefined);

const localNow = () => new Date(Date.now() + TASHKENT_OFFSET);
export const startOfToday = () => dayStart(localNow().toISOString().slice(0, 10));
export const startOfMonth = () => dayStart(`${localNow().toISOString().slice(0, 7)}-01`);
