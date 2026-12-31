import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

export default defineConfig({
  plugins: [react(), tailwindcss()],
  // No Netlify o site, o CRM e a API ficam no mesmo endereço; em desenvolvimento, a API roda na 8787.
  server: { proxy: { '/api': 'http://localhost:8787' } },
});
