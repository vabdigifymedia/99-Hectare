import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import {defineConfig} from 'vite';

export default defineConfig(() => {
  return {
    plugins: [react(), tailwindcss()],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    server: {
      port: 3000,
      host: '0.0.0.0',
      allowedHosts: true as const,
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      hmr: process.env.DISABLE_HMR !== 'true',
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
      // Proxy only /api requests to the FastAPI backend during local dev.
      // Never proxy frontend routes like /admin to the backend API server.
      proxy: {
        '/api': {
          target: process.env.VITE_API_BASE_URL || 'https://interest-experience-plants-airport.trycloudflare.com',
          changeOrigin: true,
        },
      },
    },
  };
});
