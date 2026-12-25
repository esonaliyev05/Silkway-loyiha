import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  // Sayt (5173) bilan to'qnashmasin; backend CORS shu portga ruxsat beradi
  server: { port: 5174, strictPort: true },
  preview: { port: 5174, strictPort: true },
});
