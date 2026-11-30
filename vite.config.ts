import { defineConfig } from 'vite';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig({
  server: {
    host: true, // expõe na rede local para testar no celular
  },
  plugins: [
    VitePWA({
      registerType: 'autoUpdate',
      injectRegister: 'auto',
      // Gera favicon/ícones PNG a partir de public/favicon.svg (pwa-assets.config.ts)
      pwaAssets: { config: true, overrideManifestIcons: true },
      manifest: {
        name: 'Fala Sim',
        short_name: 'Fala Sim',
        description: 'App de comunicação alternativa com pictogramas e voz',
        lang: 'pt-BR',
        start_url: '/',
        display: 'standalone',
        orientation: 'any',
        theme_color: '#24324A',
        background_color: '#EEF1F4',
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,svg,png,ico,webmanifest,woff2}'],
        runtimeCaching: [
          {
            // Pictogramas ARASAAC: cache-first para funcionar offline depois do primeiro uso
            urlPattern: ({ url }) => url.origin === 'https://api.arasaac.org' && url.pathname.startsWith('/api/pictograms/'),
            handler: 'CacheFirst',
            options: {
              cacheName: 'arasaac-pictogramas',
              expiration: { maxEntries: 2000, maxAgeSeconds: 60 * 60 * 24 * 365 },
              // <img> cross-origin gera respostas opacas (status 0)
              cacheableResponse: { statuses: [0, 200] },
            },
          },
        ],
      },
      devOptions: {
        enabled: false, // ative para depurar o SW no `npm run dev`
      },
    }),
  ],
});
