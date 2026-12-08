import react from '@vitejs/plugin-react';
import { defineConfig, loadEnv } from 'vite';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig(({ mode }) => {
  const API = (loadEnv(mode, process.cwd()).VITE_API_URL ?? 'http://localhost:3000').replace(/\/$/, '');
  const apiEscapada = API.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  return {
    plugins: [
      react(),
      VitePWA({
        registerType: 'autoUpdate',
        injectRegister: 'script',
        devOptions: { enabled: false },
        manifest: {
          id: '/',
          scope: '/',
          description: 'Clases y horarios del Gimnasio Titanes, disponibles también sin conexión después de visitarlos.',
          name: 'Gimnasio Titanes',
          short_name: 'Titanes',
          lang: 'es',
          screenshots: [
            { src: '/screenshots/catalogo-escritorio.png', sizes: '1280x900', type: 'image/png', form_factor: 'wide', label: 'Catálogo de clases en escritorio' },
            { src: '/screenshots/catalogo-movil.png', sizes: '390x844', type: 'image/png', form_factor: 'narrow', label: 'Catálogo de clases en el teléfono' },
          ],
          start_url: '/',
          display: 'standalone',
          theme_color: '#0f2233',
          background_color: '#f4f7fa',
          icons: [
            { src: '/icons/icon-192.png', sizes: '192x192', type: 'image/png' },
            { src: '/icons/icon-512.png', sizes: '512x512', type: 'image/png' },
            { src: '/icons/icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
          ],
        },
        workbox: {
          skipWaiting: true,
          clientsClaim: true,
          globPatterns: ['**/*.{js,css,html,svg,png}'],
          navigateFallback: '/index.html',
          runtimeCaching: [
            {
              urlPattern: new RegExp(`^${apiEscapada}/clases(?:/|\\?|$)`),
              handler: 'NetworkFirst',
              method: 'GET',
              options: {
                cacheName: 'api-clases',
                networkTimeoutSeconds: 4,
                cacheableResponse: { statuses: [200] },
                expiration: { maxEntries: 40, maxAgeSeconds: 86400 },
              },
            },
            {
              urlPattern: new RegExp(`^${apiEscapada}/img/`),
              handler: 'CacheFirst',
              method: 'GET',
              options: {
                cacheName: 'api-imagenes',
                cacheableResponse: { statuses: [0, 200] },
                expiration: { maxEntries: 64, maxAgeSeconds: 604800 },
              },
            },
          ],
        },
      }),
    ],
  };
});
