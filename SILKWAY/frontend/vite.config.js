import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: { port: 5173, strictPort: true },
  build: {
    rolldownOptions: {
      output: {
        codeSplitting: {
          groups: [
            { name: 'react', test: /node_modules[\\/](react|react-dom|scheduler|react-router|react-router-dom)[\\/]/ },
            { name: 'swiper', test: /node_modules[\\/]swiper[\\/]/ },
            { name: 'vendor', test: /node_modules[\\/](@tanstack|axios|i18next|react-i18next|zustand)[\\/]/ },
          ],
        },
      },
    },
  },
})
