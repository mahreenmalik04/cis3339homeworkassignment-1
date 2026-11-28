import { defineConfig } from 'vite';
import vue from '@vitejs/plugin-vue';

export default defineConfig({
  plugins: [vue()],
  server: {
    port: 5173,
    // In development, forward API calls to the Express server.
    proxy: { '/api': 'http://localhost:3000' },
  },
  build: {
    outDir: 'dist', // Express serves this folder in production
    emptyOutDir: true,
  },
});
