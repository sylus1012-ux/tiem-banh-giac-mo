import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';
import {fileURLToPath} from 'url';
import {defineConfig} from 'vite';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

export default defineConfig(() => {
  let releaseTag = 'v4.32.53';
  let releaseNotes: unknown[] = [];
  try {
    const raw = fs.readFileSync(path.resolve(__dirname, 'src', 'data', 'releaseHistory.json'), 'utf8');
    const parsed = JSON.parse(raw) as { currentVersion?: string; releases?: unknown[] };
    if (typeof parsed.currentVersion === 'string' && parsed.currentVersion.trim()) {
      releaseTag = parsed.currentVersion.trim();
    }
    if (Array.isArray(parsed.releases)) {
      releaseNotes = parsed.releases;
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
      // Writes dist/build-version.json, dist/version.json, dist/manifest.webmanifest, and sanitized static snapshots
      // so both Express and static/Vercel PWAs load public catalog, music & progress reliably without stale caches.
      {
        name: 'copy-unbundled-src-assets',
        apply: 'build',
        closeBundle(error?: Error): void {
          if (error) {
            return;
          }
          const distDir = path.resolve(__dirname, 'dist');
          if (fs.existsSync(distDir)) {
            const builtAt = Date.now();
            fs.writeFileSync(
              path.join(distDir, 'build-version.json'),
              JSON.stringify({ buildVersion: APP_BUILD_VERSION, releaseVersion: releaseTag, builtAt }),
              'utf8'
            );
            fs.writeFileSync(
              path.join(distDir, 'version.json'),
              JSON.stringify({
                version: `${releaseTag}-${APP_BUILD_VERSION}`,
                releaseVersion: releaseTag,
                buildVersion: APP_BUILD_VERSION,
                builtAt: String(builtAt),
                releases: releaseNotes,
              }),
              'utf8'
            );
            fs.writeFileSync(
              path.join(distDir, 'manifest.webmanifest'),
              JSON.stringify({
                id: '/',
                name: 'Tiệm Bánh Giấc Mơ',
                short_name: 'Tiệm Bánh',
                description:
                  'Nơi những giấc mơ được nướng thành câu chuyện — Lưu trữ nhân vật, trò chuyện và Góc Giải Trí phép thuật với 347 địa điểm & hoạt động ngọt ngào đa sắc màu.',
                theme_color: '#fb7185',
                background_color: '#fff1f5',
                display: 'standalone',
                start_url: '/',
                scope: '/',
                icons: [
                  { src: '/pwa-192x192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
                  { src: '/pwa-512x512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
                  { src: '/pwa-maskable-512x512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
                ],
              }),
              'utf8'
            );

            // Emit strictly public, non-secret static snapshots for Vercel / static CDN builds
            const dataDir = path.resolve(__dirname, 'data');
            try {
              const catPath = path.join(dataDir, 'shared-catalog.json');
              if (fs.existsSync(catPath)) {
                const rawCat = JSON.parse(fs.readFileSync(catPath, 'utf8')) as Record<string, unknown>;
                const chars = Array.isArray(rawCat.characters)
                  ? rawCat.characters.filter(
                      (c) => Boolean(c && typeof c === 'object' && (c as Record<string, unknown>).visibility === 'public')
                    )
                  : [];
                fs.writeFileSync(
                  path.join(distDir, 'static-catalog.json'),
                  JSON.stringify({
                    initialized: true,
                    updatedAt: typeof rawCat.updatedAt === 'number' ? rawCat.updatedAt : builtAt,
                    characters: chars,
                    deletedCharacterIds: Array.isArray(rawCat.deletedCharacterIds) ? rawCat.deletedCharacterIds : [],
                    collections: Array.isArray(rawCat.collections) ? rawCat.collections : [],
                    deletedCollectionIds: Array.isArray(rawCat.deletedCollectionIds) ? rawCat.deletedCollectionIds : [],
                    worlds: Array.isArray(rawCat.worlds) ? rawCat.worlds : [],
                    tags: Array.isArray(rawCat.tags) ? rawCat.tags : [],
                    deletedTagNames: Array.isArray(rawCat.deletedTagNames) ? rawCat.deletedTagNames : [],
                    prompts: Array.isArray(rawCat.prompts) ? rawCat.prompts : [],
                    deletedPromptIds: Array.isArray(rawCat.deletedPromptIds) ? rawCat.deletedPromptIds : [],
                    customCharacterImages: Array.isArray(rawCat.customCharacterImages) ? rawCat.customCharacterImages : [],
                    deletedCustomImageIds: Array.isArray(rawCat.deletedCustomImageIds) ? rawCat.deletedCustomImageIds : [],
                  }),
                  'utf8'
                );
              }
            } catch {
              // Ignore optional static catalog snapshot errors
            }
            try {
              const musicPath = path.join(dataDir, 'shared-music.json');
              if (fs.existsSync(musicPath)) {
                const rawMusic = JSON.parse(fs.readFileSync(musicPath, 'utf8')) as Record<string, unknown>;
                fs.writeFileSync(
                  path.join(distDir, 'static-music.json'),
                  JSON.stringify({
                    tracks: Array.isArray(rawMusic.tracks) ? rawMusic.tracks : [],
                    deletedPresetIds: Array.isArray(rawMusic.deletedPresetIds) ? rawMusic.deletedPresetIds : [],
                    deletedTrackIds: Array.isArray(rawMusic.deletedTrackIds) ? rawMusic.deletedTrackIds : [],
                  }),
                  'utf8'
                );
              }
            } catch {
              // Ignore optional static music snapshot errors
            }
            try {
              const progPath = path.join(dataDir, 'permanent-progress.json');
              if (fs.existsSync(progPath)) {
                const rawProg = JSON.parse(fs.readFileSync(progPath, 'utf8')) as Record<string, unknown>;
                fs.writeFileSync(
                  path.join(distDir, 'static-progress.json'),
                  JSON.stringify({
                    ownedAvatarFrames: Array.isArray(rawProg.ownedAvatarFrames) ? rawProg.ownedAvatarFrames : [],
                    equippedAvatarFrameId: typeof rawProg.equippedAvatarFrameId === 'string' ? rawProg.equippedAvatarFrameId : null,
                    checkedDaysByMonth: rawProg.checkedDaysByMonth && typeof rawProg.checkedDaysByMonth === 'object' ? rawProg.checkedDaysByMonth : {},
                    checkInStreak: typeof rawProg.checkInStreak === 'number' ? rawProg.checkInStreak : 0,
                    exp: typeof rawProg.exp === 'number' ? rawProg.exp : 0,
                    claimedLevelRewards: Array.isArray(rawProg.claimedLevelRewards) ? rawProg.claimedLevelRewards : [],
                    themeSettings: rawProg.themeSettings && typeof rawProg.themeSettings === 'object' ? rawProg.themeSettings : null,
                    updatedAt: typeof rawProg.updatedAt === 'number' ? rawProg.updatedAt : builtAt,
                  }),
                  'utf8'
                );
              }
            } catch {
              // Ignore optional static progress snapshot errors
            }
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
      copyPublicDir: true,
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
