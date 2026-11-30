import react from '@vitejs/plugin-react';
import path from 'node:path';
import { defineConfig } from 'vite';

export default defineConfig({
  plugins: [react()],
  resolve: { alias: { '@': path.resolve(import.meta.dirname, 'src') } },
  // In development the API runs on :8787 (see server/index.js).
  server: { proxy: { '/api': 'http://localhost:8787' } },
});
