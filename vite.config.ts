import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';
import {fileURLToPath} from 'url';
import {defineConfig} from 'vite';
import {VitePWA} from 'vite-plugin-pwa';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

export default defineConfig(() => {
  const APP_BUILD_VERSION = String(Date.now());
  return {
    define: {
      __TBGM_BUILD_VERSION__: JSON.stringify(APP_BUILD_VERSION),
    },
    plugins: [
      react(),
      tailwindcss(),
      // Forces Samsung Browser & installed WebAPK / PWA apps in dev middleware mode to fetch fresh
      // /src/* ES modules on every build/restart instead of reusing stale disk-cached sub-modules.
      {
        name: 'tbgm-cache-bust-dev-modules',
        apply: 'serve',
        enforce: 'post',
        transformIndexHtml(html: string): string {
          return html.replace(
            'src="/src/main.tsx"',
            `src="/src/main.tsx?v=${APP_BUILD_VERSION}"`
          );
        },
        transform(code: string, id: string) {
          if (!id.includes('/src/') || id.includes('node_modules')) {
            return null;
          }
          const busted = code.replace(
            /((?:from|import)\s+["']|import\(["'])(\/src\/[^"'?]+\.(?:tsx?|jsx?|json|css))(["'])/g,
            `$1$2?v=${APP_BUILD_VERSION}$3`
          );
          return busted !== code ? { code: busted, map: null } : null;
        },
      },
      // Copies src/assets into dist/ and writes dist/build-version.json so installed PWAs
      // always compare their exact compiled bundle ID against the live server build.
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
          if (fs.existsSync(distDir)) {
            if (fs.existsSync(srcAssets)) {
              fs.cpSync(srcAssets, distAssets, {recursive: true, force: true});
            }
            fs.writeFileSync(
              path.join(distDir, 'build-version.json'),
              JSON.stringify({buildVersion: APP_BUILD_VERSION, builtAt: Date.now()}),
              'utf8'
            );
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
              id.includes('node_modules/recharts') ||
              id.includes('node_modules/d3-') ||
              id.includes('node_modules/victory-vendor') ||
              id.includes('node_modules/lodash')
            ) {
              return 'vendor-charts';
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
