import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';
import {fileURLToPath} from 'url';
import {defineConfig} from 'vite';
import {VitePWA} from 'vite-plugin-pwa';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

export default defineConfig(() => {
  return {
    plugins: [
      react(),
      tailwindcss(),
      VitePWA({
        registerType: 'autoUpdate',
        includeAssets: [
          'icon.svg',
          'apple-touch-icon.png',
          'pwa-192x192.png',
          'pwa-512x512.png',
          'pwa-maskable-512x512.png',
        ],
        manifest: {
          id: '/',
          name: 'Tiệm Bánh Giấc Mơ',
          short_name: 'Tiệm Bánh',
          description:
            'Nơi những giấc mơ được nướng thành câu chuyện — Lưu trữ nhân vật, trò chuyện và Góc Giải Trí phép thuật.',
          theme_color: '#fb7185',
          background_color: '#fff1f5',
          display: 'standalone',
          start_url: '/',
          scope: '/',
          icons: [
            {
              src: '/pwa-192x192.png',
              sizes: '192x192',
              type: 'image/png',
              purpose: 'any',
            },
            {
              src: '/pwa-512x512.png',
              sizes: '512x512',
              type: 'image/png',
              purpose: 'any',
            },
            {
              src: '/pwa-maskable-512x512.png',
              sizes: '512x512',
              type: 'image/png',
              purpose: 'maskable',
            },
          ],
        },
        workbox: {
          cleanupOutdatedCaches: true,
          skipWaiting: true,
          clientsClaim: true,
          navigateFallbackDenylist: [/^\/api\//],
          globPatterns: ['**/*.{js,css,html,ico,png,svg,woff,woff2}'],
          maximumFileSizeToCacheInBytes: 5 * 1024 * 1024,
          runtimeCaching: [
            {
              urlPattern: /^https:\/\/fonts\.googleapis\.com\/.*/i,
              handler: 'CacheFirst',
              options: {
                cacheName: 'google-fonts-cache',
                expiration: {
                  maxEntries: 15,
                  maxAgeSeconds: 60 * 60 * 24 * 365,
                },
                cacheableResponse: {
                  statuses: [0, 200],
                },
              },
            },
            {
              urlPattern: /^https:\/\/fonts\.gstatic\.com\/.*/i,
              handler: 'CacheFirst',
              options: {
                cacheName: 'gstatic-fonts-cache',
                expiration: {
                  maxEntries: 30,
                  maxAgeSeconds: 60 * 60 * 24 * 365,
                },
                cacheableResponse: {
                  statuses: [0, 200],
                },
              },
            },
            {
              urlPattern: /^https:\/\/raw\.githubusercontent\.com\/PokeAPI\/sprites\/.*/i,
              handler: 'CacheFirst',
              options: {
                cacheName: 'pokeapi-sprites-cache',
                expiration: {
                  maxEntries: 350,
                  maxAgeSeconds: 60 * 60 * 24 * 30,
                },
                cacheableResponse: {
                  statuses: [0, 200],
                },
              },
            },
          ],
        },
        devOptions: {
          enabled: false,
          type: 'module',
        },
      }),
      // Copies src/assets into dist/ so root-relative URLs like
      // "/src/assets/images/..." (e.g. generate_image output) still resolve
      // in production builds. Do not remove.
      {
        name: 'copy-unbundled-src-assets',
        apply: 'build',
        closeBundle(error?: Error): void {
          if (error) {
            return;
          }
          const distDir = path.resolve(__dirname, 'dist');
          const srcAssets = path.resolve(__dirname, 'src/assets');
          const distAssets = path.resolve(distDir, 'src/assets');
          if (fs.existsSync(distDir) && fs.existsSync(srcAssets)) {
            fs.cpSync(srcAssets, distAssets, {recursive: true, force: true});
          }
        },
      },
    ],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
      dedupe: ['react', 'react-dom', 'react/jsx-runtime', 'react/jsx-dev-runtime'],
    },
    optimizeDeps: {
      include: [
        'react',
        'react-dom',
        'react-dom/client',
        'react/jsx-runtime',
        'react/jsx-dev-runtime',
        'lucide-react',
        'canvas-confetti',
      ],
    },
    build: {
      sourcemap: false,
      cssCodeSplit: true,
      target: 'es2020',
      rollupOptions: {
        output: {
          manualChunks(id) {
            if (id.includes('node_modules/react') || id.includes('node_modules/react-dom')) {
              return 'vendor-react';
            }
            if (id.includes('node_modules/lucide-react')) {
              return 'vendor-icons';
            }
            if (id.includes('node_modules/motion')) {
              return 'vendor-motion';
            }
            if (
              id.includes('node_modules/canvas-confetti') ||
              id.includes('/src/utils/confetti') ||
              id.includes('/src/utils/sparkleEffects') ||
              id.includes('/src/utils/seasonalEffects')
            ) {
              return 'fx-confetti';
            }
            if (
              id.includes('/src/data/presets') ||
              id.includes('/src/data/fonts')
            ) {
              return 'data-presets';
            }
            if (id.includes('/src/data/seasonalFestivalData')) {
              return 'data-seasonal';
            }
            if (id.includes('/src/data/avatarFramesData')) {
              return 'data-frames';
            }
            if (id.includes('/src/data/spiritCatalog')) {
              return 'data-spirits';
            }
            if (
              id.includes('/src/data/pokemonCatalog') ||
              id.includes('/src/data/pokemon1025') ||
              id.includes('/src/data/plushieTownData')
            ) {
              return 'data-catalogs';
            }
            if (id.includes('/src/data/sweetCornerData')) {
              return 'data-sweet-corner';
            }
            if (id.includes('/src/data/luckyGiftShopData')) {
              return 'data-lucky-gift';
            }
            if (
              id.includes('/src/data/entertainmentData') ||
              id.includes('/src/data/memoryBadgesData')
            ) {
              return 'data-entertainment';
            }
            if (id.includes('/src/data/foodStreetFullMenus')) {
              return 'data-food-menus';
            }
            if (
              id.includes('/src/data/horror850ChaptersEngine') ||
              id.includes('/src/data/horrorIdeasData')
            ) {
              return 'data-horror-engine';
            }
            if (
              id.includes('/src/data/foodStreetData') ||
              id.includes('/src/data/milkTeaData') ||
              id.includes('/src/data/magicItemsData') ||
              id.includes('/src/data/gardenSeasons')
            ) {
              return 'data-shops';
            }
          },
        },
      },
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
