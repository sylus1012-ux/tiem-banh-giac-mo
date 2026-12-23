import React, { useEffect, useState } from 'react';
import { useBakery } from '../context/BakeryContext';
import { GLOBAL_SITE_BG_IMAGE, MIDNIGHT_SITE_BG_IMAGE } from '../data/presets';
import { GOTHIC_FEATURE_WALLPAPERS } from '../data/gothicFeatureWallpapers';
import hauntedCircusStageImg from '../assets/images/haunted_circus_stage_1795933752478.jpg';
import {
  HORROR_WALLPAPER_CHANGE_EVENT,
  readHorrorWallpaperState,
  resolveActiveHorrorWallpaper,
  type HorrorWallpaperState,
} from '../utils/horrorWallpaper';
import { useMidnightCursedMode } from '../utils/dreamNightStore';

interface SparkleBackgroundLayerProps {
  viewportBgSrc: string;
  isHorrorOrCircus: boolean;
  isHalloweenCorner: boolean;
  isMidnight: boolean;
  showMotifs: boolean;
  animationsEnabled: boolean;
}

const SparkleBackgroundLayer: React.FC<SparkleBackgroundLayerProps> = React.memo(
  ({ viewportBgSrc, isHorrorOrCircus, isHalloweenCorner, isMidnight, showMotifs, animationsEnabled }) => (
    <div
      aria-hidden="true"
      className={`fixed inset-0 -z-10 pointer-events-none overflow-hidden select-none ${
        isMidnight ? 'bg-[#05030a]' : 'bg-[#fff8fa] dark:bg-[#141c30]'
      }`}
      style={{ contain: 'strict', transform: 'translateZ(0)' }}
    >
      {/* Crisp full-viewport edge-to-edge wallpaper on an isolated compositor layer */}
      <img
        src={viewportBgSrc}
        alt=""
        decoding="async"
        fetchPriority="high"
        referrerPolicy="no-referrer"
        className={`absolute inset-0 w-full h-full object-cover object-center ${
          isMidnight ? 'brightness-125 contrast-105 saturate-110' : ''
        }`}
      />

      {isMidnight ? (
        <div
          className="absolute inset-0"
          style={{
            background:
              'radial-gradient(circle at 50% 28%, rgba(20, 10, 42, 0.04) 0%, rgba(10, 5, 24, 0.18) 100%)',
          }}
        />
      ) : isHorrorOrCircus ? (
        /* Soft Gothic vignette keeping the Horror / Circus wallpaper bright and atmospheric */
        <div
          className="absolute inset-0"
          style={{
            background:
              'radial-gradient(circle at 50% 25%, rgba(25, 4, 14, 0.08) 0%, rgba(12, 2, 10, 0.28) 100%)',
          }}
        />
      ) : isHalloweenCorner ? (
        <div
          className="absolute inset-0"
          style={{
            background:
              'radial-gradient(circle at 50% 35%, rgba(16, 33, 46, 0.02) 0%, rgba(12, 24, 36, 0.14) 100%)',
          }}
        />
      ) : (
        /* Light, crystal-clear adaptive veil so background artwork shines brightly in both light & dark mode */
        <div className="absolute inset-0 bg-transparent dark:bg-[#1a0d16]/16" />
      )}

      {/* Subtle decorative motifs — gothic candles/moon in Horror Corner, bakery motifs elsewhere */}
      {showMotifs && !isHorrorOrCircus && !isHalloweenCorner && (
        <div
          className={`absolute inset-0 select-none ${
            isMidnight ? 'opacity-[0.06] text-purple-300' : 'opacity-[0.14] dark:opacity-[0.10] text-rose-400'
          }`}
        >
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
  )
);

export const SparkleBackground: React.FC = React.memo(() => {
  const { settings, route, activeEntertainmentLocation, entertainment } = useBakery();
  const midnightMode = useMidnightCursedMode();
  const { randomBg, animationsEnabled } = settings;

  const isHorrorCorner =
    route === 'entertainment' && activeEntertainmentLocation === 'goc-kinh-di-trinh-tham';
  const isHauntedCircus =
    route === 'entertainment' && activeEntertainmentLocation === 'rap-xiec-quy-am';
  const isHalloweenCorner =
    route === 'entertainment' && activeEntertainmentLocation === 'dem-halloween-ma-quai';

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
    ? resolveActiveHorrorWallpaper(horrorBgState, entertainment.customCharacterImages, midnightMode)
    : null;

  const viewportBgSrc =
    isHorrorCorner && activeHorrorWallpaper?.url
      ? activeHorrorWallpaper.url
      : isHauntedCircus
        ? hauntedCircusStageImg
        : isHalloweenCorner
          ? midnightMode
            ? GOTHIC_FEATURE_WALLPAPERS.eternalGraveyard
            : '/assets/aistudio/6565012c913f38e950433712a61278b2_d86a3472.jpg'
          : midnightMode
            ? MIDNIGHT_SITE_BG_IMAGE
            : GLOBAL_SITE_BG_IMAGE;

  return (
    <SparkleBackgroundLayer
      viewportBgSrc={viewportBgSrc}
      isHorrorOrCircus={isHorrorCorner || isHauntedCircus}
      isHalloweenCorner={isHalloweenCorner}
      isMidnight={midnightMode}
      showMotifs={showMotifs}
      animationsEnabled={animationsEnabled}
    />
  );
});
