import { reactRouter } from '@react-router/dev/vite';
import tailwindcss from '@tailwindcss/vite';
import { defineConfig } from 'vite';
import { fileURLToPath } from 'node:url';

const API = process.env.API_ORIGIN ?? 'http://localhost:4000';

export default defineConfig({
  plugins: [tailwindcss(), reactRouter()],
  resolve: { alias: { '~': fileURLToPath(new URL('./app', import.meta.url)) } },
  server: {
    port: 5173,
    // Same-origin in dev so the session cookie and CSRF header flow exactly as in production.
    proxy: {
      '/api': API,
      '/socket.io': { target: API, ws: true },
      '/robots.txt': API,
      '/sitemap.xml': API,
    },
  },
});
