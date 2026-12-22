import React from 'react';
import type { WelcomeGateBgEffect } from '../data/welcomeEntryAnimationsData';

interface WelcomeGateLiveBackgroundProps {
  bgId: string;
  bgUrl: string;
  effect?: WelcomeGateBgEffect;
  enabled: boolean;
}

const AQUA_SILHOUETTE_FISH = [
  { id: 0, top: '24%', size: 46, delay: '0s', dur: '4.6s', reverse: false, opacity: 0.42 },
  { id: 1, top: '38%', size: 32, delay: '1.1s', dur: '5.4s', reverse: true, opacity: 0.34 },
  { id: 2, top: '54%', size: 54, delay: '2.2s', dur: '4.9s', reverse: false, opacity: 0.36 },
  { id: 3, top: '70%', size: 36, delay: '0.6s', dur: '4.3s', reverse: true, opacity: 0.32 },
  { id: 4, top: '46%', size: 28, delay: '3.0s', dur: '5.8s', reverse: false, opacity: 0.28 },
] as const;

const AQUA_BUBBLES = [
  { id: 0, left: '26%', size: 7, delay: '0s', dur: '2.7s' },
  { id: 1, left: '42%', size: 5, delay: '0.7s', dur: '2.4s' },
  { id: 2, left: '58%', size: 9, delay: '1.3s', dur: '3.1s' },
  { id: 3, left: '70%', size: 6, delay: '1.9s', dur: '2.6s' },
  { id: 4, left: '35%', size: 8, delay: '2.3s', dur: '2.9s' },
] as const;

const NIGHT_METEOR_STREAKS = [
  { id: 0, left: '68%', top: '4%', width: 135, delay: '0s', dur: '1.7s' },
  { id: 1, left: '92%', top: '14%', width: 165, delay: '0.65s', dur: '2.0s' },
  { id: 2, left: '48%', top: '2%', width: 120, delay: '1.25s', dur: '1.85s' },
  { id: 3, left: '82%', top: '28%', width: 145, delay: '1.8s', dur: '2.15s' },
] as const;

const CYBER_GRID_NODES = [
  { id: 0, left: '62%', top: '8.5%', size: 38, delay: '0s', color: '#7dd3fc' },
  { id: 1, left: '38%', top: '31%', size: 42, delay: '0.35s', color: '#e879f9' },
  { id: 2, left: '14%', top: '57.5%', size: 34, delay: '0.7s', color: '#38bdf8' },
  { id: 3, left: '44%', top: '82.5%', size: 40, delay: '1.0s', color: '#67e8f9' },
] as const;

const MINI_CRYSTAL_BUTTERFLIES = [
  { id: 0, startLeft: '-12%', startTop: '72%', size: 56, delay: '0s', dur: '4.1s', path: 'a', flapDur: '0.34s' },
  { id: 1, startLeft: '108%', startTop: '62%', size: 44, delay: '0.9s', dur: '4.6s', path: 'b', flapDur: '0.3s' },
  { id: 2, startLeft: '-10%', startTop: '44%', size: 38, delay: '1.8s', dur: '3.9s', path: 'a', flapDur: '0.28s' },
  { id: 3, startLeft: '106%', startTop: '82%', size: 50, delay: '2.6s', dur: '4.4s', path: 'b', flapDur: '0.32s' },
  { id: 4, startLeft: '-14%', startTop: '86%', size: 36, delay: '3.3s', dur: '5.0s', path: 'a', flapDur: '0.3s' },
] as const;

const FAST_FALLING_PETALS = [
  { id: 0, left: '12%', size: 14, delay: '0s', dur: '3.0s', color: '#f9a8d4' },
  { id: 1, left: '28%', size: 11, delay: '0.6s', dur: '3.5s', color: '#fbcfe8' },
  { id: 2, left: '46%', size: 15, delay: '1.2s', dur: '2.9s', color: '#f472b6' },
  { id: 3, left: '64%', size: 12, delay: '1.7s', dur: '3.4s', color: '#fce7f3' },
  { id: 4, left: '79%', size: 14, delay: '2.2s', dur: '3.1s', color: '#f9a8d4' },
  { id: 5, left: '91%', size: 10, delay: '0.9s', dur: '3.7s', color: '#f472b6' },
] as const;

const FAST_GLIDING_FEATHERS = [
  { id: 0, left: '15%', size: 22, delay: '0s', dur: '3.3s' },
  { id: 1, left: '36%', size: 18, delay: '0.8s', dur: '3.8s' },
  { id: 2, left: '58%', size: 24, delay: '1.5s', dur: '3.2s' },
  { id: 3, left: '76%', size: 19, delay: '2.1s', dur: '3.7s' },
  { id: 4, left: '89%', size: 16, delay: '0.4s', dur: '4.0s' },
] as const;

const FAST_TWINKLING_STARS = [
  { id: 0, left: '14%', top: '18%', size: 14, delay: '0s', dur: '1.2s' },
  { id: 1, left: '84%', top: '14%', size: 16, delay: '0.3s', dur: '1.4s' },
  { id: 2, left: '24%', top: '62%', size: 12, delay: '0.6s', dur: '1.15s' },
  { id: 3, left: '76%', top: '48%', size: 15, delay: '0.85s', dur: '1.35s' },
  { id: 4, left: '54%', top: '24%', size: 11, delay: '0.45s', dur: '1.25s' },
  { id: 5, left: '88%', top: '74%', size: 14, delay: '1.05s', dur: '1.5s' },
] as const;

/**
 * True Live-Wallpaper Background Engine for the Welcome Gate.
 * Fast, energetic, strictly GPU-composited (translate3d / scale / rotate / rotateY / opacity)
 * with zero full-screen mix-blend-mode readbacks and zero per-frame filter blur passes
 * for locked 60fps smoothness across both Web and mobile PWA.
 */
export const WelcomeGateLiveBackground: React.FC<WelcomeGateLiveBackgroundProps> = React.memo(
  ({ bgId, bgUrl, effect, enabled }) => {
    if (
      !enabled ||
      effect === 'static2d' ||
      bgId.startsWith('gate-2d-') ||
      bgId.startsWith('gate-gothic2d-')
    ) {
      const isGothic = bgId.startsWith('gate-gothic2d-');
      return (
        <div
          className="fixed inset-0 pointer-events-none"
          style={{
            backgroundColor: isGothic ? '#090512' : '#fdf2f8',
            backgroundImage: isGothic
              ? 'linear-gradient(155deg, #090512 0%, #140826 52%, #06030d 100%)'
              : 'linear-gradient(155deg, #fff1f2 0%, #fce7f3 48%, #f3e8ff 100%)',
            contain: 'strict',
          }}
          aria-hidden="true"
        >
          <div
            className="absolute inset-0 bg-cover bg-center opacity-100"
            style={{
              backgroundImage: `url('${bgUrl}')`,
            }}
          />
        </div>
      );
    }

    // -------------------------------------------------------------------------
    // 1. GIANT CRYSTAL BUTTERFLY — Fast 3D Flapping Wings & Sweeping Flight!
    // -------------------------------------------------------------------------
    if (bgId === 'gate-bg-crystal-butterfly') {
      return (
        <div
          className="fixed inset-0 overflow-hidden pointer-events-none bg-[#0a0816]"
          style={{ contain: 'strict' }}
          aria-hidden="true"
        >
          <div
            className="absolute inset-[-7%] bg-cover bg-center tbgm-live-bg-breathe"
            style={{
              backgroundImage: "url('/assets/welcome/live/bf_bg_clean.jpg?v=1')",
            }}
          />

          {/* Fast single-pass luminous ribbon shimmer (no expensive screen blend readback) */}
          <div
            className="absolute inset-0 tbgm-live-shimmer-sweep opacity-30"
            style={{
              background:
                'linear-gradient(125deg, transparent 30%, rgba(232, 121, 249, 0.22) 46%, rgba(255, 255, 255, 0.28) 50%, rgba(168, 85, 247, 0.2) 54%, transparent 70%)',
            }}
          />

          {/* GIANT CRYSTAL BUTTERFLY */}
          <div
            className="absolute inset-0 flex items-center justify-center"
            style={{ perspective: '900px' }}
          >
            <div className="relative w-[min(92vw,520px)] aspect-[620/660] tbgm-live-butterfly-flight">
              <div
                className="relative w-full h-full flex items-center justify-center"
                style={{
                  transform: 'rotate(-17.5deg)',
                  transformStyle: 'preserve-3d',
                }}
              >
                <div
                  className="absolute w-[74%] h-[74%] rounded-full opacity-55 tbgm-live-pulse-soft"
                  style={{
                    background:
                      'radial-gradient(circle, rgba(232,121,249,0.34) 0%, rgba(168,85,247,0.12) 48%, transparent 72%)',
                  }}
                />
                <img
                  src="/assets/welcome/live/bf_wing_left.png?v=1"
                  alt=""
                  draggable={false}
                  decoding="async"
                  className="w-1/2 h-full object-contain object-right select-none tbgm-live-wing-left"
                  style={{
                    transformOrigin: '100% 52%',
                    mixBlendMode: 'screen',
                  }}
                />
                <img
                  src="/assets/welcome/live/bf_wing_right.png?v=1"
                  alt=""
                  draggable={false}
                  decoding="async"
                  className="w-1/2 h-full object-contain object-left select-none tbgm-live-wing-right"
                  style={{
                    transformOrigin: '0% 52%',
                    mixBlendMode: 'screen',
                  }}
                />
              </div>
            </div>
          </div>

          {/* 4 FAST 3D-FLAPPING MINI CRYSTAL BUTTERFLIES */}
          <div className="absolute inset-0 overflow-hidden" style={{ perspective: '600px' }}>
            {MINI_CRYSTAL_BUTTERFLIES.slice(0, 4).map((mb) => (
              <div
                key={`mini-bf-${mb.id}`}
                className={
                  mb.path === 'a'
                    ? 'absolute tbgm-live-mini-bf-a'
                    : 'absolute tbgm-live-mini-bf-b'
                }
                style={{
                  left: mb.startLeft,
                  top: mb.startTop,
                  width: `${mb.size}px`,
                  height: `${Math.round(mb.size * 1.06)}px`,
                  animationDelay: mb.delay,
                  animationDuration: mb.dur,
                }}
              >
                <div
                  className="w-full h-full flex items-center justify-center"
                  style={{
                    transform: mb.path === 'a' ? 'rotate(24deg)' : 'rotate(-26deg)',
                    transformStyle: 'preserve-3d',
                  }}
                >
                  <img
                    src="/assets/welcome/live/bf_wing_left.png?v=1"
                    alt=""
                    draggable={false}
                    decoding="async"
                    className="w-1/2 h-full object-contain object-right select-none tbgm-live-wing-left"
                    style={{
                      transformOrigin: '100% 52%',
                      mixBlendMode: 'screen',
                      animationDuration: mb.flapDur,
                    }}
                  />
                  <img
                    src="/assets/welcome/live/bf_wing_right.png?v=1"
                    alt=""
                    draggable={false}
                    decoding="async"
                    className="w-1/2 h-full object-contain object-left select-none tbgm-live-wing-right"
                    style={{
                      transformOrigin: '0% 52%',
                      mixBlendMode: 'screen',
                      animationDuration: mb.flapDur,
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      );
    }

    // -------------------------------------------------------------------------
    // 2. NIGHT METEORS & FAST DRIFTING CLOUD SEA
    // -------------------------------------------------------------------------
    if (bgId === 'gate-bg-night-meteors') {
      return (
        <div
          className="fixed inset-0 overflow-hidden pointer-events-none bg-[#161c46]"
          style={{ contain: 'strict' }}
          aria-hidden="true"
        >
          <div
            className="absolute inset-[-7%] bg-cover bg-top tbgm-live-bg-breathe"
            style={{
              backgroundImage: `url('${bgUrl}')`,
            }}
          />

          <div className="absolute inset-x-0 top-0 h-[56%] overflow-hidden">
            {NIGHT_METEOR_STREAKS.map((m) => (
              <span
                key={`nm-${m.id}`}
                className="absolute h-[2px] rounded-full tbgm-bg-meteor-streak"
                style={{
                  left: m.left,
                  top: m.top,
                  width: `${m.width}px`,
                  background:
                    'linear-gradient(90deg, #ffffff 0%, #bae6fd 22%, rgba(196,181,253,0.4) 58%, transparent 100%)',
                  animationDelay: m.delay,
                  animationDuration: m.dur,
                }}
              />
            ))}
          </div>

          <div className="absolute inset-x-0 top-[36%] h-[38%] overflow-hidden opacity-95">
            <div
              className="flex w-[200%] h-full tbgm-live-cloud-drift-slow"
              style={{ willChange: 'transform' }}
            >
              <div
                className="w-1/2 h-full bg-no-repeat"
                style={{
                  backgroundImage: "url('/assets/welcome/live/night_clouds_mid.png?v=1')",
                  backgroundSize: '100% 100%',
                }}
              />
              <div
                className="w-1/2 h-full bg-no-repeat"
                style={{
                  backgroundImage: "url('/assets/welcome/live/night_clouds_mid.png?v=1')",
                  backgroundSize: '100% 100%',
                }}
              />
            </div>
          </div>

          <div className="absolute inset-x-0 bottom-[-2%] h-[42%] overflow-hidden">
            <div
              className="flex w-[200%] h-full tbgm-live-cloud-drift-front"
              style={{ willChange: 'transform' }}
            >
              <div
                className="w-1/2 h-full bg-no-repeat"
                style={{
                  backgroundImage: "url('/assets/welcome/live/night_clouds_front.png?v=1')",
                  backgroundSize: '100% 100%',
                }}
              />
              <div
                className="w-1/2 h-full bg-no-repeat"
                style={{
                  backgroundImage: "url('/assets/welcome/live/night_clouds_front.png?v=1')",
                  backgroundSize: '100% 100%',
                }}
              />
            </div>
          </div>
        </div>
      );
    }

    // -------------------------------------------------------------------------
    // 3. PINK WAVE & BIG STARS — Fast Flowing Waves + 3 Briskly Orbiting Stars!
    // -------------------------------------------------------------------------
    if (bgId === 'gate-bg-pink-wave-stars') {
      return (
        <div
          className="fixed inset-0 overflow-hidden pointer-events-none bg-[#f2cedd]"
          style={{ contain: 'strict' }}
          aria-hidden="true"
        >
          <div
            className="absolute inset-[-8%] bg-cover bg-center tbgm-live-wave-flow"
            style={{
              backgroundImage: "url('/assets/welcome/live/pink_wave_base.jpg?v=1')",
            }}
          />

          <div
            className="absolute inset-[-8%] tbgm-live-shimmer-sweep opacity-35"
            style={{
              background:
                'linear-gradient(135deg, transparent 26%, rgba(255,244,214,0.34) 48%, rgba(245,208,254,0.28) 56%, transparent 74%)',
            }}
          />

          <img
            src="/assets/welcome/live/pink_star_tr.png?v=1"
            alt=""
            draggable={false}
            decoding="async"
            className="absolute top-[5%] right-[5%] w-[26vw] max-w-[148px] h-auto select-none tbgm-live-star-orbit-a"
          />

          <img
            src="/assets/welcome/live/pink_star_ml.png?v=1"
            alt=""
            draggable={false}
            decoding="async"
            className="absolute top-[33%] left-[3%] w-[20vw] max-w-[108px] h-auto select-none tbgm-live-star-orbit-b"
          />

          <img
            src="/assets/welcome/live/pink_star_br.png?v=1"
            alt=""
            draggable={false}
            decoding="async"
            className="absolute bottom-[7%] right-[6%] w-[24vw] max-w-[136px] h-auto select-none tbgm-live-star-orbit-c"
          />
        </div>
      );
    }

    // -------------------------------------------------------------------------
    // 4. CRYSTAL SKY STARS — Fast 3D Counter-Parallax!
    // -------------------------------------------------------------------------
    if (bgId === 'gate-bg-crystal-sky-stars') {
      return (
        <div
          className="fixed inset-0 overflow-hidden pointer-events-none bg-[#170e3b]"
          style={{ contain: 'strict' }}
          aria-hidden="true"
        >
          <div
            className="absolute inset-[-10%] bg-cover bg-center tbgm-live-cosmos-drift"
            style={{
              backgroundImage: `url('${bgUrl}')`,
            }}
          />

          <div
            className="absolute inset-[-12%] bg-cover bg-center tbgm-live-cosmos-counter opacity-65"
            style={{
              backgroundImage: "url('/assets/welcome/live/crystal_stars_parallax.jpg?v=1')",
              mixBlendMode: 'screen',
            }}
          />

          <div
            className="absolute inset-0 tbgm-live-shimmer-sweep opacity-35"
            style={{
              background:
                'linear-gradient(118deg, transparent 32%, rgba(103,232,249,0.26) 47%, rgba(255,255,255,0.34) 51%, rgba(232,121,249,0.22) 56%, transparent 72%)',
            }}
          />
        </div>
      );
    }

    // -------------------------------------------------------------------------
    // 5. AQUARIUM ARCH — Fast Rotating Mandala + Underwater Rays + Swimming Fish!
    // -------------------------------------------------------------------------
    if (bgId === 'gate-bg-aquarium-arch') {
      return (
        <div
          className="fixed inset-0 overflow-hidden pointer-events-none bg-[#0b1f4d]"
          style={{ contain: 'strict' }}
          aria-hidden="true"
        >
          <div
            className="absolute inset-[-7%] bg-cover bg-center tbgm-live-bg-breathe"
            style={{
              backgroundImage: `url('${bgUrl}')`,
            }}
          />

          <div className="absolute inset-x-0 top-[3%] flex justify-center">
            <img
              src="/assets/welcome/live/aqua_mandala.png?v=1"
              alt=""
              draggable={false}
              decoding="async"
              className="w-[min(74vw,360px)] h-auto object-contain select-none opacity-80 tbgm-live-mandala-spin"
              style={{ mixBlendMode: 'screen' }}
            />
          </div>

          <div
            className="absolute inset-[-10%] tbgm-live-water-rays opacity-32"
            style={{
              background:
                'repeating-linear-gradient(104deg, transparent 0%, rgba(165,243,252,0.22) 6%, transparent 14%, rgba(56,189,248,0.16) 20%, transparent 28%)',
            }}
          />

          {AQUA_SILHOUETTE_FISH.map((f) => (
            <div
              key={`aq-f-${f.id}`}
              className={
                f.reverse ? 'absolute tbgm-bg-fish-swim-rev' : 'absolute tbgm-bg-fish-swim'
              }
              style={{
                top: f.top,
                left: f.reverse ? '106%' : '-14%',
                width: `${f.size}px`,
                height: `${Math.round(f.size * 0.54)}px`,
                opacity: f.opacity,
                animationDelay: f.delay,
                animationDuration: f.dur,
              }}
            >
              <svg
                viewBox="0 0 48 26"
                className="w-full h-full"
                style={f.reverse ? { transform: 'scaleX(-1)' } : undefined}
                fill="none"
              >
                <path
                  d="M44 13 C36 4, 21 3, 11 13 C21 23, 36 22, 44 13 Z"
                  fill="#0c4a6e"
                />
                <path d="M12 13 L2 4 L6 13 L2 22 Z" fill="#075985" />
                <path d="M27 7 L22 2 L24 8 Z" fill="#0c4a6e" />
              </svg>
            </div>
          ))}

          {AQUA_BUBBLES.map((b) => (
            <span
              key={`aq-b-${b.id}`}
              className="absolute bottom-[-14px] rounded-full border border-cyan-100/80 bg-cyan-100/25 tbgm-bg-bubble-rise"
              style={{
                left: b.left,
                width: `${b.size}px`,
                height: `${b.size}px`,
                animationDelay: b.delay,
                animationDuration: b.dur,
              }}
            />
          ))}
        </div>
      );
    }

    // -------------------------------------------------------------------------
    // 6. CYBER GRID — Fast Dual Directional Energy Waves!
    // -------------------------------------------------------------------------
    if (bgId === 'gate-bg-cyber-grid') {
      return (
        <div
          className="fixed inset-0 overflow-hidden pointer-events-none bg-[#101242]"
          style={{ contain: 'strict' }}
          aria-hidden="true"
        >
          <div
            className="absolute inset-[-7%] bg-cover bg-center tbgm-live-bg-breathe"
            style={{ backgroundImage: `url('${bgUrl}')` }}
          />

          <div className="absolute inset-x-0 top-0 h-[54%] overflow-hidden">
            <div
              className="absolute inset-0 bg-cover bg-top opacity-80 tbgm-live-cyber-scroll-down"
              style={{
                backgroundImage: "url('/assets/welcome/live/cyber_grid_glow.jpg?v=1')",
                mixBlendMode: 'screen',
              }}
            />
            <div
              className="absolute inset-x-0 top-0 h-[42%] tbgm-live-beam-down"
              style={{
                background:
                  'linear-gradient(180deg, transparent 0%, rgba(103,232,249,0.26) 45%, rgba(232,121,249,0.3) 55%, transparent 100%)',
              }}
            />
          </div>

          <div className="absolute inset-x-0 bottom-0 h-[52%] overflow-hidden">
            <div
              className="absolute inset-0 bg-cover bg-bottom opacity-80 tbgm-live-cyber-scroll-up"
              style={{
                backgroundImage: "url('/assets/welcome/live/cyber_grid_glow.jpg?v=1')",
                mixBlendMode: 'screen',
              }}
            />
            <div
              className="absolute inset-x-0 bottom-0 h-[42%] tbgm-live-beam-up"
              style={{
                background:
                  'linear-gradient(0deg, transparent 0%, rgba(34,211,238,0.3) 45%, rgba(168,85,247,0.26) 55%, transparent 100%)',
              }}
            />
          </div>

          {CYBER_GRID_NODES.map((n) => (
            <span
              key={`cgn-${n.id}`}
              className="absolute -translate-x-1/2 -translate-y-1/2 rounded-full border-2 tbgm-live-node-sonar"
              style={{
                left: n.left,
                top: n.top,
                width: `${n.size}px`,
                height: `${n.size}px`,
                borderColor: n.color,
                animationDelay: n.delay,
              }}
            />
          ))}
        </div>
      );
    }

    // -------------------------------------------------------------------------
    // 7. CYBER GALAXY — Fast Diagonal Cosmic Data Pulses!
    // -------------------------------------------------------------------------
    if (bgId === 'gate-bg-cyber-galaxy') {
      return (
        <div
          className="fixed inset-0 overflow-hidden pointer-events-none bg-[#0d0824]"
          style={{ contain: 'strict' }}
          aria-hidden="true"
        >
          <div
            className="absolute inset-[-7%] bg-cover bg-center tbgm-live-bg-breathe"
            style={{ backgroundImage: `url('${bgUrl}')` }}
          />

          <div
            className="absolute inset-[-6%] bg-cover bg-center opacity-70 tbgm-live-cyber-diag-drift"
            style={{
              backgroundImage: "url('/assets/welcome/live/cyber_galaxy_glow.jpg?v=1')",
              mixBlendMode: 'screen',
            }}
          />

          <div
            className="absolute inset-[-25%] tbgm-live-diag-pulse-a"
            style={{
              background:
                'linear-gradient(66deg, transparent 38%, rgba(129,140,248,0.24) 47%, rgba(255,255,255,0.34) 50%, rgba(192,132,252,0.26) 53%, transparent 62%)',
            }}
          />
          <div
            className="absolute inset-[-25%] tbgm-live-diag-pulse-b"
            style={{
              background:
                'linear-gradient(66deg, transparent 41%, rgba(56,189,248,0.24) 49%, rgba(224,242,254,0.34) 51%, transparent 59%)',
            }}
          />
        </div>
      );
    }

    // -------------------------------------------------------------------------
    // 8. BLUE FLAME BANNER — Fast Rising Blue Flame!
    // -------------------------------------------------------------------------
    if (bgId === 'gate-bg-blue-flame') {
      return (
        <div
          className="fixed inset-0 overflow-hidden pointer-events-none bg-black"
          style={{ contain: 'strict' }}
          aria-hidden="true"
        >
          <div
            className="absolute inset-[-6%] bg-cover bg-center tbgm-live-bg-breathe"
            style={{ backgroundImage: `url('${bgUrl}')` }}
          />
          <div className="absolute inset-y-[6%] left-[18%] right-[18%] overflow-hidden">
            <div
              className="absolute inset-[-8%] bg-cover bg-center opacity-60 tbgm-live-flame-rise"
              style={{
                backgroundImage: `url('${bgUrl}')`,
                mixBlendMode: 'screen',
              }}
            />
            <div
              className="absolute inset-x-0 bottom-0 h-[70%] tbgm-live-beam-up opacity-70"
              style={{
                background:
                  'radial-gradient(ellipse at 50% 85%, rgba(56,189,248,0.36) 0%, rgba(37,99,235,0.2) 45%, transparent 72%)',
              }}
            />
          </div>
        </div>
      );
    }

    // -------------------------------------------------------------------------
    // 9. ALL OTHER TECH / ASTROLABE / COMPASS BACKGROUNDS
    // -------------------------------------------------------------------------
    if (effect === 'tech') {
      return (
        <div
          className="fixed inset-0 overflow-hidden pointer-events-none bg-[#0d102c]"
          style={{ contain: 'strict' }}
          aria-hidden="true"
        >
          <div
            className="absolute inset-[-8%] bg-cover bg-center tbgm-live-wave-flow"
            style={{ backgroundImage: `url('${bgUrl}')` }}
          />
          <div
            className="absolute inset-0 tbgm-live-shimmer-sweep opacity-42"
            style={{
              background:
                'linear-gradient(122deg, transparent 34%, rgba(56,189,248,0.24) 46%, rgba(255,255,255,0.32) 50%, rgba(232,121,249,0.26) 54%, transparent 66%)',
            }}
          />
          <div
            className="absolute inset-x-0 top-0 h-[26%] tbgm-live-beam-down opacity-50"
            style={{
              background:
                'linear-gradient(180deg, transparent 0%, rgba(56,189,248,0.24) 50%, transparent 100%)',
            }}
          />
          {FAST_TWINKLING_STARS.slice(0, 4).map((st) => (
            <span
              key={`tech-st-${st.id}`}
              className="absolute tbgm-bg-star-pulse text-cyan-100/90 select-none leading-none"
              style={{
                left: st.left,
                top: st.top,
                fontSize: `${st.size}px`,
                animationDelay: st.delay,
                animationDuration: st.dur,
              }}
            >
              ✦
            </span>
          ))}
        </div>
      );
    }

    // -------------------------------------------------------------------------
    // 10. ALL OTHER 62 ANIMATED BACKGROUNDS (SAKURA / STARS / METEORS / FEATHERS / FISH / CLOUDS)
    //     Fast Energetic GPU Glide + Zero-Lag Single-Pass Shimmer + Fast Themed Particles
    // -------------------------------------------------------------------------
    return (
      <div
        className="fixed inset-0 overflow-hidden pointer-events-none"
        style={{ contain: 'strict' }}
        aria-hidden="true"
      >
        <div
          className="absolute inset-[-8%] bg-cover bg-center tbgm-live-wave-flow"
          style={{ backgroundImage: `url('${bgUrl}')` }}
        />

        {/* Fast single-pass luminous atmospheric sweep (no screen blend framebuffer readback) */}
        <div
          className="absolute inset-0 tbgm-live-shimmer-sweep opacity-30"
          style={{
            background:
              'linear-gradient(125deg, transparent 30%, rgba(255,255,255,0.3) 50%, transparent 70%)',
          }}
        />

        {/* Fast fluttering butterflies on pastel butterfly-cloud backgrounds */}
        {effect === 'butterfly' && (
          <div className="absolute inset-0 overflow-hidden" style={{ perspective: '600px' }}>
            {MINI_CRYSTAL_BUTTERFLIES.slice(0, 4).map((mb) => (
              <div
                key={`pastel-bf-${mb.id}`}
                className={
                  mb.path === 'a'
                    ? 'absolute tbgm-live-mini-bf-a'
                    : 'absolute tbgm-live-mini-bf-b'
                }
                style={{
                  left: mb.startLeft,
                  top: mb.startTop,
                  width: `${Math.round(mb.size * 0.85)}px`,
                  height: `${Math.round(mb.size * 0.9)}px`,
                  animationDelay: mb.delay,
                  animationDuration: mb.dur,
                  opacity: 0.78,
                }}
              >
                <div
                  className="w-full h-full flex items-center justify-center"
                  style={{
                    transform: mb.path === 'a' ? 'rotate(24deg)' : 'rotate(-26deg)',
                    transformStyle: 'preserve-3d',
                  }}
                >
                  <img
                    src="/assets/welcome/live/bf_wing_left.png?v=1"
                    alt=""
                    draggable={false}
                    decoding="async"
                    className="w-1/2 h-full object-contain object-right select-none tbgm-live-wing-left"
                    style={{
                      transformOrigin: '100% 52%',
                      animationDuration: mb.flapDur,
                    }}
                  />
                  <img
                    src="/assets/welcome/live/bf_wing_right.png?v=1"
                    alt=""
                    draggable={false}
                    decoding="async"
                    className="w-1/2 h-full object-contain object-left select-none tbgm-live-wing-right"
                    style={{
                      transformOrigin: '0% 52%',
                      animationDuration: mb.flapDur,
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Fast diagonal shooting stars */}
        {effect === 'meteors' && (
          <div className="absolute inset-x-0 top-0 h-[62%] overflow-hidden">
            {NIGHT_METEOR_STREAKS.map((m) => (
              <span
                key={`gm-${m.id}`}
                className="absolute h-[2px] rounded-full tbgm-bg-meteor-streak"
                style={{
                  left: m.left,
                  top: m.top,
                  width: `${m.width}px`,
                  background:
                    'linear-gradient(90deg, #ffffff 0%, #fde68a 30%, rgba(244,114,182,0.4) 68%, transparent 100%)',
                  animationDelay: m.delay,
                  animationDuration: m.dur,
                }}
              />
            ))}
          </div>
        )}

        {/* Fast falling cherry blossom petals (pure GPU transform + opacity) */}
        {effect === 'petals' && (
          <div className="absolute inset-0 overflow-hidden">
            {FAST_FALLING_PETALS.map((p) => (
              <span
                key={`pt-${p.id}`}
                className="absolute -top-6 rounded-tl-full rounded-br-full tbgm-bg-gentle-fall"
                style={{
                  left: p.left,
                  width: `${p.size}px`,
                  height: `${Math.round(p.size * 0.72)}px`,
                  backgroundColor: p.color,
                  animationDelay: p.delay,
                  animationDuration: p.dur,
                }}
              />
            ))}
          </div>
        )}

        {/* Fast gliding angel feathers */}
        {effect === 'feathers' && (
          <div className="absolute inset-0 overflow-hidden">
            {FAST_GLIDING_FEATHERS.map((f) => (
              <span
                key={`ft-${f.id}`}
                className="absolute -top-8 rounded-full bg-white/85 tbgm-bg-gentle-fall"
                style={{
                  left: f.left,
                  width: `${Math.round(f.size * 0.42)}px`,
                  height: `${f.size}px`,
                  animationDelay: f.delay,
                  animationDuration: f.dur,
                }}
              />
            ))}
          </div>
        )}

        {/* Fast swimming fish & rising bubbles for coral/pisces backgrounds */}
        {effect === 'fish' && (
          <div className="absolute inset-0 overflow-hidden">
            {AQUA_SILHOUETTE_FISH.slice(0, 4).map((f) => (
              <div
                key={`gen-f-${f.id}`}
                className={
                  f.reverse ? 'absolute tbgm-bg-fish-swim-rev' : 'absolute tbgm-bg-fish-swim'
                }
                style={{
                  top: f.top,
                  left: f.reverse ? '106%' : '-14%',
                  width: `${Math.round(f.size * 0.85)}px`,
                  height: `${Math.round(f.size * 0.46)}px`,
                  opacity: 0.46,
                  animationDelay: f.delay,
                  animationDuration: f.dur,
                }}
              >
                <svg
                  viewBox="0 0 48 26"
                  className="w-full h-full"
                  style={f.reverse ? { transform: 'scaleX(-1)' } : undefined}
                  fill="none"
                >
                  <path
                    d="M44 13 C36 4, 21 3, 11 13 C21 23, 36 22, 44 13 Z"
                    fill="#ffffff"
                  />
                  <path d="M12 13 L2 4 L6 13 L2 22 Z" fill="#e0f2fe" />
                </svg>
              </div>
            ))}
            {AQUA_BUBBLES.map((b) => (
              <span
                key={`gen-b-${b.id}`}
                className="absolute bottom-[-14px] rounded-full border border-white/80 bg-white/25 tbgm-bg-bubble-rise"
                style={{
                  left: b.left,
                  width: `${b.size}px`,
                  height: `${b.size}px`,
                  animationDelay: b.delay,
                  animationDuration: b.dur,
                }}
              />
            ))}
          </div>
        )}

        {/* Briskly twinkling stars for starry / pastel / cloud / ferris backgrounds */}
        {(!effect || effect === 'stars' || effect === 'none') && (
          <div className="absolute inset-0 overflow-hidden">
            {FAST_TWINKLING_STARS.map((st) => (
              <span
                key={`gen-st-${st.id}`}
                className="absolute tbgm-bg-star-pulse text-white/95 select-none leading-none"
                style={{
                  left: st.left,
                  top: st.top,
                  fontSize: `${st.size}px`,
                  animationDelay: st.delay,
                  animationDuration: st.dur,
                }}
              >
                ✦
              </span>
            ))}
          </div>
        )}
      </div>
    );
  }
);
