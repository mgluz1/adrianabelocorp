import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

export default defineConfig({
  base: '/crm/',
  plugins: [react()],
  server: { proxy: { '/api': 'http://localhost:8787' } },
});
