import React, { useEffect, useState } from 'react';
import { useBakery } from '../context/BakeryContext';
import { GLOBAL_SITE_BG_IMAGE } from '../data/presets';
import {
  HORROR_WALLPAPER_CHANGE_EVENT,
  readHorrorWallpaperState,
  resolveActiveHorrorWallpaper,
  type HorrorWallpaperState,
} from '../utils/horrorWallpaper';

export const SparkleBackground: React.FC = React.memo(() => {
  const { settings, route, activeEntertainmentLocation, entertainment } = useBakery();
  const { randomBg, animationsEnabled } = settings;

  const isHorrorCorner =
    route === 'entertainment' && activeEntertainmentLocation === 'goc-kinh-di-trinh-tham';

  const [horrorBgState, setHorrorBgState] = useState<HorrorWallpaperState>(() =>
    readHorrorWallpaperState()
  );

  useEffect(() => {
    const refresh = () => setHorrorBgState(readHorrorWallpaperState());
    window.addEventListener(HORROR_WALLPAPER_CHANGE_EVENT, refresh);
    window.addEventListener('storage', refresh);
    return () => {
      window.removeEventListener(HORROR_WALLPAPER_CHANGE_EVENT, refresh);
      window.removeEventListener('storage', refresh);
    };
  }, []);

  const showMotifs = randomBg.sparkleEffect && randomBg.lightEffect !== 'none';
  const activeHorrorWallpaper = isHorrorCorner
    ? resolveActiveHorrorWallpaper(horrorBgState, entertainment.customCharacterImages)
    : null;

  const viewportBgSrc =
    isHorrorCorner && activeHorrorWallpaper?.url
      ? activeHorrorWallpaper.url
      : GLOBAL_SITE_BG_IMAGE;

  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 -z-10 pointer-events-none overflow-hidden select-none"
    >
      {/* Crisp full-viewport edge-to-edge wallpaper without GPU-heavy full-screen blur filters */}
      <img
        src={viewportBgSrc}
        alt=""
        decoding="async"
        referrerPolicy="no-referrer"
        className="absolute inset-0 w-full h-full object-cover object-center"
      />

      {isHorrorCorner ? (
        /* Moody Gothic vignette so Góc Kinh Dị never looks like the cute pastel bakery */
        <div
          className="absolute inset-0"
          style={{
            background:
              'radial-gradient(circle at 50% 25%, rgba(25, 4, 14, 0.14) 0%, rgba(12, 2, 10, 0.42) 100%)',
          }}
        />
      ) : (
        /* Light, crystal-clear adaptive veil so background artwork shines brightly in both light & dark mode */
        <div className="absolute inset-0 bg-transparent dark:bg-[#1a0d16]/16" />
      )}

      {/* Subtle decorative motifs — gothic candles/moon in Horror Corner, bakery motifs elsewhere */}
      {showMotifs && !isHorrorCorner && (
        <div className="absolute inset-0 opacity-[0.14] dark:opacity-[0.10] select-none text-rose-400">
          <span
            className={`absolute top-[12%] left-[8%] text-2xl ${animationsEnabled ? 'animate-tbgm-float' : ''}`}
            style={{ animationDelay: '0s' }}
          >
            ✦
          </span>
          <span
            className={`absolute top-[24%] right-[12%] text-xl ${animationsEnabled ? 'animate-tbgm-float' : ''}`}
            style={{ animationDelay: '1.2s' }}
          >
            ♡
          </span>
          <span
            className={`absolute top-[55%] left-[5%] text-2xl ${animationsEnabled ? 'animate-tbgm-float' : ''}`}
            style={{ animationDelay: '2.4s' }}
          >
            🧁
          </span>
          <span
            className={`absolute top-[70%] right-[9%] text-xl ${animationsEnabled ? 'animate-tbgm-float' : ''}`}
            style={{ animationDelay: '3.1s' }}
          >
            ✿
          </span>
          <span
            className={`absolute top-[38%] left-[48%] text-lg ${animationsEnabled ? 'animate-tbgm-float' : ''}`}
            style={{ animationDelay: '4s' }}
          >
            ✧
          </span>
          <span
            className={`absolute bottom-[14%] left-[22%] text-xl ${animationsEnabled ? 'animate-tbgm-float' : ''}`}
            style={{ animationDelay: '1.8s' }}
          >
            🍓
          </span>
          <span
            className={`absolute bottom-[18%] right-[24%] text-2xl ${animationsEnabled ? 'animate-tbgm-float' : ''}`}
            style={{ animationDelay: '2.8s' }}
          >
            ★
          </span>
        </div>
      )}
    </div>
  );
});
