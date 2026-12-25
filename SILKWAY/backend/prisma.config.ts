import 'dotenv/config';
import { defineConfig } from 'prisma/config';

export default defineConfig({
  schema: 'prisma/schema.prisma',
  migrations: { path: 'prisma/migrations', seed: 'node prisma/seed.js' },
  // process.env (env() emas): `prisma generate` bazasiz ham ishlashi kerak
  datasource: { url: process.env.DATABASE_URL ?? '' },
});
