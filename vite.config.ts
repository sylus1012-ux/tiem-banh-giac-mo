import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';
import {fileURLToPath} from 'url';
import {defineConfig} from 'vite';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

export default defineConfig(() => {
  let releaseTag = 'v4.32.73';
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
            const shouldCopyFullPublic = Boolean(
              process.env.VERCEL || process.env.COPY_PUBLIC_DIR === 'true'
            );
            const publicDir = path.resolve(__dirname, 'public');
            if (!shouldCopyFullPublic) {
              for (const iconFile of [
                'apple-touch-icon.png',
                'icon.svg',
                'pwa-192x192.png',
                'pwa-512x512.png',
                'pwa-maskable-512x512.png',
              ]) {
                try {
                  const srcFile = path.join(publicDir, iconFile);
                  if (fs.existsSync(srcFile)) {
                    fs.copyFileSync(srcFile, path.join(distDir, iconFile));
                  }
                } catch {
                  // Ignore optional icon copy error
                }
              }
            }
            // Always stamp a unique build version into dist/sw.js so Vercel deploys trigger SW byte-diff detection
            try {
              const swSrcPath = path.join(publicDir, 'sw.js');
              if (fs.existsSync(swSrcPath)) {
                const swTemplate = fs.readFileSync(swSrcPath, 'utf8');
                const stampedSw = swTemplate
                  .replace(/__TBGM_SW_RELEASE_VERSION__/g, releaseTag)
                  .replace(/__TBGM_SW_BUILD_VERSION__/g, APP_BUILD_VERSION);
                fs.writeFileSync(path.join(distDir, 'sw.js'), stampedSw, 'utf8');
                fs.writeFileSync(
                  path.join(distDir, 'registerSW.js'),
                  `// Tiệm Bánh Giấc Mơ Live SW Register (${APP_BUILD_VERSION})\nif ('serviceWorker' in navigator && window.self === window.top) {\n  window.addEventListener('load', () => {\n    navigator.serviceWorker.register('/sw.js', { scope: '/', updateViaCache: 'none' }).then((reg) => {\n      reg.update().catch(() => {});\n    }).catch(() => {});\n  });\n}\n`,
                  'utf8'
                );
              }
            } catch {
              // Ignore optional SW stamp error
            }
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
                  'Nơi những giấc mơ được nướng thành câu chuyện — Lưu trữ nhân vật, trò chuyện và Góc Giải Trí phép thuật với 345 địa điểm & hoạt động ngọt ngào đa sắc màu.',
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
      copyPublicDir: Boolean(process.env.VERCEL || process.env.COPY_PUBLIC_DIR === 'true'),
      sourcemap: false,
      cssCodeSplit: true,
      target: 'es2020',
      rolldownOptions: {
        output: {
          codeSplitting: {
            groups: [
              { name: 'vendor-react', test: /node_modules\/(react|react-dom|scheduler)\//, priority: 50 },
              { name: 'vendor-firebase-net', test: /node_modules\/(@firebase\/webchannel-wrapper|@firebase\/util|@firebase\/component|@firebase\/logger)/, priority: 50 },
              { name: 'vendor-firestore', test: /node_modules\/(@firebase\/firestore|firebase\/firestore)/, priority: 45 },
              { name: 'vendor-firebase', test: /node_modules\/(firebase|@firebase)\//, priority: 40 },
              { name: 'vendor-icons', test: /node_modules\/lucide-react\//, priority: 40 },
              { name: 'vendor-motion', test: /node_modules\/motion\//, priority: 40 },
              { name: 'vendor-charts', test: /node_modules\/(recharts|d3-|victory-vendor|lodash)/, priority: 40 },
              {
                name: 'fx-confetti',
                test: /(node_modules\/canvas-confetti|\/src\/utils\/(confetti|sparkleEffects|seasonalEffects))/,
                priority: 35,
              },
              { name: 'data-presets', test: /\/src\/data\/(presets|fonts)/, priority: 30 },
              {
                name: 'data-release',
                test: /\/src\/data\/(releaseHistory|welcomeEntryAnimationsData|expandedEntertainmentIdeas)/,
                priority: 30,
              },
              { name: 'data-seasonal', test: /\/src\/data\/seasonalFestivalData/, priority: 30 },
              { name: 'data-frames', test: /\/src\/data\/avatarFramesData/, priority: 30 },
              { name: 'data-spirits', test: /\/src\/data\/spiritCatalog/, priority: 30 },
              { name: 'data-catalogs', test: /\/src\/data\/(pokemonCatalog|pokemon1025|plushieTownData)/, priority: 30 },
              { name: 'data-sweet-corner', test: /\/src\/data\/sweetCornerData/, priority: 30 },
              { name: 'data-lucky-gift', test: /\/src\/data\/luckyGiftShopData/, priority: 30 },
              { name: 'data-fishing', test: /\/src\/data\/fishingSpeciesData/, priority: 30 },
              { name: 'data-entertainment', test: /\/src\/data\/(entertainmentData|memoryBadgesData)/, priority: 30 },
              { name: 'data-food-menus', test: /\/src\/data\/foodStreetFullMenus/, priority: 30 },
              { name: 'data-horror-engine', test: /\/src\/data\/(horror850ChaptersEngine|horrorIdeasData)/, priority: 30 },
              { name: 'data-scarlet-kingdom', test: /\/src\/data\/(scarletKingdomZonesData|scarletKingdomScenarios)/, priority: 30 },
              { name: 'data-starlight-kingdom', test: /\/src\/(?:data\/(starlightKingdomData|starlightExpansionData)|utils\/starlightKingdomStore)/, priority: 30 },
              { name: 'data-ggai-world', test: /\/src\/data\/ggaiSweetWorldData/, priority: 30 },
              { name: 'data-aikatsu-world', test: /\/src\/data\/aikatsuWorldData/, priority: 30 },
              { name: 'data-crystal-chicken', test: /\/src\/data\/crystalChickenData/, priority: 30 },
              {
                name: 'data-shops',
                test: /\/src\/data\/(foodStreetData|milkTeaData|magicItemsData|gardenSeasons)/,
                priority: 30,
              },
              { name: 'bakery-context', test: /\/src\/context\/BakeryContext/, priority: 15 },
              { name: 'ui-bubbles', test: /\/src\/components\/FloatingBubbles/, priority: 15 },
              {
                name: 'ui-modals',
                test: /\/src\/components\/(UserAccountModal|UpdateNotificationModal|QuickSearchModal|AdminAuthModal|LuckyGiftShopModal)/,
                priority: 15,
              },
            ],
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
