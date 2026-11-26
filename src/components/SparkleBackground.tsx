import React from 'react';
import { useBakery } from '../context/BakeryContext';
import { GLOBAL_SITE_BG_IMAGE } from '../data/presets';

export const SparkleBackground: React.FC = React.memo(() => {
  const { settings } = useBakery();
  const { randomBg, animationsEnabled } = settings;

  const showMotifs = randomBg.sparkleEffect && randomBg.lightEffect !== 'none';

  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 -z-10 pointer-events-none overflow-hidden select-none"
    >
      {/* Crisp full-viewport edge-to-edge wallpaper without GPU-heavy full-screen blur filters */}
      <img
        src={GLOBAL_SITE_BG_IMAGE}
        alt=""
        decoding="async"
        referrerPolicy="no-referrer"
        className="absolute inset-0 w-full h-full object-cover object-center"
      />

      {/* Light, crystal-clear adaptive veil so background artwork shines brightly in both light & dark mode */}
      <div className="absolute inset-0 bg-transparent dark:bg-[#1a0d16]/16" />

      {/* Subtle decorative bakery motifs — ultra low opacity so text stays crisp */}
      {showMotifs && (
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
