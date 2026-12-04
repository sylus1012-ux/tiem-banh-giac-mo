import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';
import {fileURLToPath} from 'url';
import {defineConfig} from 'vite';
import {VitePWA} from 'vite-plugin-pwa';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

export default defineConfig(() => {
  let releaseTag = 'v4.32.29';
  try {
    const raw = fs.readFileSync(path.resolve(__dirname, 'src', 'data', 'releaseHistory.json'), 'utf8');
    const parsed = JSON.parse(raw) as { currentVersion?: string };
    if (typeof parsed.currentVersion === 'string' && parsed.currentVersion.trim()) {
      releaseTag = parsed.currentVersion.trim();
    }
  } catch {
    // ignore
  }
  const APP_BUILD_VERSION = `${releaseTag}-${Date.now()}`;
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
            /((?:from|import)\s+["']|import\(["'])(\/src\/[^"']+)(["'])/g,
            (_match, prefix: string, spec: string, quote: string) => {
              const cleaned = spec.replace(/([?&])v=[^&"']+/g, '').replace(/[?&]$/, '');
              const sep = cleaned.includes('?') ? '&' : '?';
              return `${prefix}${cleaned}${sep}v=${APP_BUILD_VERSION}${quote}`;
            }
          );
          return busted !== code ? { code: busted, map: null } : null;
        },
      },
      // Writes dist/build-version.json so installed PWAs always compare their exact
      // compiled bundle ID against the live server build without duplicating public/ or src/assets.
      {
        name: 'copy-unbundled-src-assets',
        apply: 'build',
        closeBundle(error?: Error): void {
          if (error) {
            return;
          }
          const distDir = path.resolve(__dirname, 'dist');
          if (fs.existsSync(distDir)) {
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
      holdUntilCrawlEnd: true,
      entries: ['index.html', 'src/main.tsx', 'src/App.tsx', 'src/pages/**/*.tsx'],
      include: [
        'react',
        'react-dom',
        'react-dom/client',
        'react/jsx-runtime',
        'react/jsx-dev-runtime',
        'lucide-react',
        'canvas-confetti',
        'recharts',
        'firebase/app',
        'firebase/auth',
        'firebase/firestore',
      ],
    },
    build: {
      copyPublicDir: false,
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
