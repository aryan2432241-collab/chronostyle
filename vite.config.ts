import path from 'path';
import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig(({ mode }) => {
    const env = loadEnv(mode, '.', '');
    return {
      server: {
        port: 3000,
        host: true,
        proxy: {
          '/api': {
            target: 'http://localhost:5001',
            changeOrigin: true,
          }
        }
      },
      plugins: [
        react(),
        VitePWA({
          registerType: 'autoUpdate',
          includeAssets: ['optistyle-logo.svg', 'robots.txt', 'sitemap.xml'],
          manifest: {
            name: 'OptiStyle India',
            short_name: 'OptiStyle',
            description: 'OptiStyle is India\'s trusted online optical store for prescription glasses, computer glasses and sunglasses.',
            theme_color: '#2563EB',
            background_color: '#ffffff',
            display: 'standalone',
            start_url: '/',
            icons: [
              {
                src: '/optistyle-logo.svg',
                sizes: '192x192',
                type: 'image/svg+xml'
              },
              {
                src: '/optistyle-logo.svg',
                sizes: '512x512',
                type: 'image/svg+xml'
              }
            ]
          },
          workbox: {
            globPatterns: ['**/*.{js,css,html,ico,png,svg,webp}']
          }
        })
      ],
      define: {
        'process.env.API_KEY': JSON.stringify(env.GEMINI_API_KEY),
        'process.env.GEMINI_API_KEY': JSON.stringify(env.GEMINI_API_KEY)
      },
      resolve: {
        alias: {
          '@': path.resolve(__dirname, '.'),
        }
      }
    };
});
