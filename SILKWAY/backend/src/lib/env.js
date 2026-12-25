import 'dotenv/config';
import { z } from 'zod';

const schema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.coerce.number().int().min(0).default(5000),
  DATABASE_URL: z.string().min(1, 'DATABASE_URL kerak'),
  JWT_SECRET: z.string().min(32, "JWT_SECRET kamida 32 belgi bo'lishi kerak"),
  JWT_EXPIRES_IN: z.string().default('7d'),
  CORS_ORIGIN: z.string().default('http://localhost:5173,http://localhost:5174,http://localhost:8081'),
  AUTH_RATE_LIMIT: z.coerce.number().int().positive().default(20),
  REGISTER_RATE_LIMIT: z.coerce.number().int().positive().default(20),
  TRACK_RATE_LIMIT: z.coerce.number().int().positive().default(60),
  UPLOAD_RATE_LIMIT: z.coerce.number().int().positive().default(100),
  // Yuklangan rasmlar papkasi (production'da loyihadan tashqarida bo'lgani ma'qul)
  UPLOAD_DIR: z.string().trim().min(1).default('uploads'),
  // Server oldidagi proksilar soni (Nginx bo'lsa 1); noto'g'ri qiymat cheklovni aylanib o'tishga yo'l ochadi
  TRUST_PROXY: z.coerce.number().int().min(0).default(0),
  TELEGRAM_BOT_TOKEN: z.string().trim().default(''),
  TELEGRAM_ADMIN_CHAT_ID: z.string().trim().default(''),
  TELEGRAM_API_ROOT: z.string().default('https://api.telegram.org'),
}).superRefine((env, ctx) => {
  // Unutilgan sozlama bilan internetga chiqib ketmasin
  if (env.NODE_ENV !== 'production') return;
  for (const origin of env.CORS_ORIGIN.split(',').map((o) => o.trim())) {
    if (!/^https?:\/\/[^/*]+$/.test(origin) || /\/\/(localhost|127\.0\.0\.1)/.test(origin)) {
      ctx.addIssue({ code: 'custom', path: ['CORS_ORIGIN'], message: `production uchun sayt va CRM manzilini yozing (masalan https://silkway.uz), hozir: ${origin}` });
    }
  }
});

const parsed = schema.safeParse(process.env);
if (!parsed.success) {
  console.error(".env sozlamalari noto'g'ri (.env.example ga qarang):");
  for (const issue of parsed.error.issues) console.error(`  - ${issue.path.join('.')}: ${issue.message}`);
  process.exit(1);
}

export const env = parsed.data;
