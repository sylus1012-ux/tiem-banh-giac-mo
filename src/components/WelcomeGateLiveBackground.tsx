import React from 'react';
import type { WelcomeGateBgEffect } from '../data/welcomeEntryAnimationsData';

interface WelcomeGateLiveBackgroundProps {
  bgId: string;
  bgUrl: string;
  effect?: WelcomeGateBgEffect;
  enabled: boolean;
}

const AQUA_SILHOUETTE_FISH = [
  { id: 0, top: '24%', size: 46, delay: '0s', dur: '14s', reverse: false, opacity: 0.42 },
  { id: 1, top: '38%', size: 32, delay: '3.2s', dur: '17s', reverse: true, opacity: 0.34 },
  { id: 2, top: '54%', size: 54, delay: '6.8s', dur: '15.5s', reverse: false, opacity: 0.36 },
  { id: 3, top: '70%', size: 36, delay: '1.6s', dur: '13.5s', reverse: true, opacity: 0.32 },
  { id: 4, top: '46%', size: 28, delay: '9.4s', dur: '18s', reverse: false, opacity: 0.28 },
] as const;

const AQUA_BUBBLES = [
  { id: 0, left: '26%', size: 7, delay: '0s', dur: '7.2s' },
  { id: 1, left: '42%', size: 5, delay: '1.8s', dur: '6.4s' },
  { id: 2, left: '58%', size: 9, delay: '3.1s', dur: '8.0s' },
  { id: 3, left: '70%', size: 6, delay: '4.4s', dur: '6.9s' },
  { id: 4, left: '35%', size: 8, delay: '5.5s', dur: '7.6s' },
] as const;

const NIGHT_METEOR_STREAKS = [
  { id: 0, left: '68%', top: '4%', width: 135, delay: '0s', dur: '4.2s' },
  { id: 1, left: '92%', top: '14%', width: 165, delay: '1.6s', dur: '4.8s' },
  { id: 2, left: '48%', top: '2%', width: 120, delay: '3.0s', dur: '4.5s' },
  { id: 3, left: '82%', top: '28%', width: 145, delay: '4.1s', dur: '5.1s' },
] as const;

const CYBER_GRID_NODES = [
  { id: 0, left: '62%', top: '8.5%', size: 38, delay: '0s', color: '#7dd3fc' },
  { id: 1, left: '38%', top: '31%', size: 42, delay: '0.9s', color: '#e879f9' },
  { id: 2, left: '14%', top: '57.5%', size: 34, delay: '1.7s', color: '#38bdf8' },
  { id: 3, left: '44%', top: '82.5%', size: 40, delay: '2.3s', color: '#67e8f9' },
] as const;

const MINI_CRYSTAL_BUTTERFLIES = [
  { id: 0, startLeft: '-12%', startTop: '72%', size: 58, delay: '0s', dur: '11.5s', hue: 0, path: 'a', flapDur: '0.78s' },
  { id: 1, startLeft: '108%', startTop: '62%', size: 46, delay: '2.4s', dur: '13s', hue: 26, path: 'b', flapDur: '0.68s' },
  { id: 2, startLeft: '-10%', startTop: '44%', size: 40, delay: '5.1s', dur: '10.8s', hue: -22, path: 'a', flapDur: '0.62s' },
  { id: 3, startLeft: '106%', startTop: '82%', size: 52, delay: '7.4s', dur: '12.4s', hue: 14, path: 'b', flapDur: '0.74s' },
  { id: 4, startLeft: '-14%', startTop: '86%', size: 36, delay: '9.2s', dur: '14s', hue: -12, path: 'a', flapDur: '0.66s' },
] as const;

/**
 * True Live-Wallpaper Background Engine for the Welcome Gate.
 * Animates the ACTUAL objects inside each background artwork (flapping & flying giant crystal butterfly,
 * rolling & drifting seamless cloud seas, floating spinning painted stars, 3D parallax crystal stars,
 * rotating sacred underwater mandala, directional cyber circuitry energy waves, living blue flame, etc.).
 * Strictly GPU-composited (translate3d / scale / rotate / rotateY / opacity) for permanent 60fps smoothness.
 */
export const WelcomeGateLiveBackground: React.FC<WelcomeGateLiveBackgroundProps> = React.memo(
  ({ bgId, bgUrl, effect, enabled }) => {
    if (!enabled) {
      return (
        <div
          className="fixed inset-0 bg-cover bg-center opacity-100 pointer-events-none"
          style={{
            backgroundImage: `url('${bgUrl}')`,
            contain: 'strict',
          }}
          aria-hidden="true"
        />
      );
    }

    // -------------------------------------------------------------------------
    // 1. GIANT CRYSTAL BUTTERFLY — Real Giant Butterfly Flapping 3D Wings & Flying!
    // -------------------------------------------------------------------------
    if (bgId === 'gate-bg-crystal-butterfly') {
      return (
        <div
          className="fixed inset-0 overflow-hidden pointer-events-none bg-[#0a0816]"
          style={{ contain: 'strict' }}
          aria-hidden="true"
        >
          {/* Clean dark indigo backdrop with sweeping silver crystal ribbons & shards */}
          <div
            className="absolute inset-[-4%] bg-cover bg-center tbgm-live-bg-breathe"
            style={{
              backgroundImage: "url('/assets/welcome/live/bf_bg_clean.jpg?v=1')",
            }}
          />

          {/* Sweeping luminous crystal shimmer gliding along the silver ribbons */}
          <div
            className="absolute inset-0 tbgm-live-shimmer-sweep opacity-35"
            style={{
              mixBlendMode: 'screen',
              background:
                'linear-gradient(125deg, transparent 28%, rgba(232, 121, 249, 0.28) 46%, rgba(255, 255, 255, 0.36) 50%, rgba(168, 85, 247, 0.24) 54%, transparent 72%)',
            }}
          />

          {/* THE ACTUAL GIANT CRYSTAL BUTTERFLY: 3D Flapping Left + Right Wings Flying Gracefully */}
          <div
            className="absolute inset-0 flex items-center justify-center"
            style={{ perspective: '900px' }}
          >
            <div className="relative w-[min(92vw,520px)] aspect-[620/660] tbgm-live-butterfly-flight">
              {/* Tilted natural butterfly orientation container (-17.5deg) */}
              <div
                className="relative w-full h-full flex items-center justify-center"
                style={{
                  transform: 'rotate(-17.5deg)',
                  transformStyle: 'preserve-3d',
                }}
              >
                {/* Soft radiant wing aura behind thorax (pure radial gradient, zero blur cost) */}
                <div
                  className="absolute w-[74%] h-[74%] rounded-full opacity-55 tbgm-live-pulse-soft"
                  style={{
                    background:
                      'radial-gradient(circle, rgba(232,121,249,0.34) 0%, rgba(168,85,247,0.12) 48%, transparent 72%)',
                  }}
                />

                {/* REAL LEFT CRYSTAL WING — Hinged at inner right edge (thorax spine) */}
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

                {/* REAL RIGHT CRYSTAL WING — Hinged at inner left edge (thorax spine) */}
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

          {/* 5 SMALL GLOWING 3D-FLAPPING CRYSTAL BUTTERFLIES Fluttering Across the Night Sky */}
          <div className="absolute inset-0 overflow-hidden" style={{ perspective: '600px' }}>
            {MINI_CRYSTAL_BUTTERFLIES.map((mb) => (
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
                    filter: mb.hue !== 0 ? `hue-rotate(${mb.hue}deg)` : undefined,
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
    // 2. NIGHT METEORS & DRIFTING CLOUD SEA — Real Seamless Drifting Clouds + Shooting Stars!
    // -------------------------------------------------------------------------
    if (bgId === 'gate-bg-night-meteors') {
      return (
        <div
          className="fixed inset-0 overflow-hidden pointer-events-none bg-[#161c46]"
          style={{ contain: 'strict' }}
          aria-hidden="true"
        >
          {/* Starry twilight sky base slowly breathing */}
          <div
            className="absolute inset-[-4%] bg-cover bg-top tbgm-live-bg-breathe"
            style={{
              backgroundImage: `url('${bgUrl}')`,
            }}
          />

          {/* Real diagonal shooting stars streaking across the upper night sky */}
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

          {/* REAL MIDDLE LAVENDER-PINK CLOUDS — Continuously Drifting Left Across the Sky (seamless mirrored 2x tile!) */}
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

          {/* REAL FOREGROUND BILLOWING BLUE-WHITE CLOUD SEA — Continuously Rolling & Drifting Faster! */}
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
    // 3. PINK WAVE & BIG STARS — Real Pink Cloud Waves Swaying + 3 Real Painted Stars Floating & Twirling!
    // -------------------------------------------------------------------------
    if (bgId === 'gate-bg-pink-wave-stars') {
      return (
        <div
          className="fixed inset-0 overflow-hidden pointer-events-none bg-[#f2cedd]"
          style={{ contain: 'strict' }}
          aria-hidden="true"
        >
          {/* Clean stars-removed pink-violet wave backdrop undulating gently like flowing pastel clouds */}
          <div
            className="absolute inset-[-6%] bg-cover bg-center tbgm-live-wave-flow"
            style={{
              backgroundImage: "url('/assets/welcome/live/pink_wave_base.jpg?v=1')",
            }}
          />

          {/* Soft luminous pastel cloud mist drifting diagonally across the waves */}
          <div
            className="absolute inset-[-8%] tbgm-live-shimmer-sweep opacity-40"
            style={{
              mixBlendMode: 'screen',
              background:
                'linear-gradient(135deg, transparent 24%, rgba(255,244,214,0.45) 48%, rgba(245,208,254,0.35) 56%, transparent 76%)',
            }}
          />

          {/* REAL PAINTED TOP-RIGHT BIG GLOWING STAR — Floating, Rocking & Shimmering! */}
          <img
            src="/assets/welcome/live/pink_star_tr.png?v=1"
            alt=""
            draggable={false}
            decoding="async"
            className="absolute top-[5%] right-[5%] w-[26vw] max-w-[148px] h-auto select-none tbgm-live-star-orbit-a"
            style={{ filter: 'drop-shadow(0 0 14px rgba(254,240,138,0.75))' }}
          />

          {/* REAL PAINTED MID-LEFT VIOLET-GOLD STAR — Gently Floating & Spinning! */}
          <img
            src="/assets/welcome/live/pink_star_ml.png?v=1"
            alt=""
            draggable={false}
            decoding="async"
            className="absolute top-[33%] left-[3%] w-[20vw] max-w-[108px] h-auto select-none tbgm-live-star-orbit-b"
            style={{ filter: 'drop-shadow(0 0 12px rgba(196,181,253,0.75))' }}
          />

          {/* REAL PAINTED BOTTOM-RIGHT BIG GLOWING STAR — Floating, Rocking & Shimmering! */}
          <img
            src="/assets/welcome/live/pink_star_br.png?v=1"
            alt=""
            draggable={false}
            decoding="async"
            className="absolute bottom-[7%] right-[6%] w-[24vw] max-w-[136px] h-auto select-none tbgm-live-star-orbit-c"
            style={{ filter: 'drop-shadow(0 0 14px rgba(254,240,138,0.75))' }}
          />
        </div>
      );
    }

    // -------------------------------------------------------------------------
    // 4. CRYSTAL SKY STARS — Real Giant Crystal Stars Floating in 3D Counter-Parallax!
    // -------------------------------------------------------------------------
    if (bgId === 'gate-bg-crystal-sky-stars') {
      return (
        <div
          className="fixed inset-0 overflow-hidden pointer-events-none bg-[#170e3b]"
          style={{ contain: 'strict' }}
          aria-hidden="true"
        >
          {/* Deep purple-blue giant stars plane drifting in smooth orbital figure-8 */}
          <div
            className="absolute inset-[-10%] bg-cover bg-center tbgm-live-cosmos-drift"
            style={{
              backgroundImage: `url('${bgUrl}')`,
            }}
          />

          {/* REAL LUMINOUS CRYSTAL STAR FACETS & FLARES gliding on a counter-drifting 3D depth plane */}
          <div
            className="absolute inset-[-12%] bg-cover bg-center tbgm-live-cosmos-counter opacity-70"
            style={{
              backgroundImage: "url('/assets/welcome/live/crystal_stars_parallax.jpg?v=1')",
              mixBlendMode: 'screen',
            }}
          />

          {/* Prismatic starlight sweep across crystal facets */}
          <div
            className="absolute inset-0 tbgm-live-shimmer-sweep opacity-45"
            style={{
              mixBlendMode: 'screen',
              background:
                'linear-gradient(118deg, transparent 30%, rgba(103,232,249,0.34) 47%, rgba(255,255,255,0.42) 51%, rgba(232,121,249,0.28) 56%, transparent 74%)',
            }}
          />
        </div>
      );
    }

    // -------------------------------------------------------------------------
    // 5. AQUARIUM ARCH — Rotating Real Sacred Mandala + Sweeping Underwater Rays + Silhouette Fish!
    // -------------------------------------------------------------------------
    if (bgId === 'gate-bg-aquarium-arch') {
      return (
        <div
          className="fixed inset-0 overflow-hidden pointer-events-none bg-[#0b1f4d]"
          style={{ contain: 'strict' }}
          aria-hidden="true"
        >
          {/* Stained-glass underwater cathedral arch base */}
          <div
            className="absolute inset-[-2%] bg-cover bg-center tbgm-live-bg-breathe"
            style={{
              backgroundImage: `url('${bgUrl}')`,
            }}
          />

          {/* REAL GLOWING SACRED MANDALA Rotating Smoothly Inside the Arch Top! */}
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

          {/* Sweeping underwater caustic sunbeams */}
          <div
            className="absolute inset-[-10%] tbgm-live-water-rays opacity-35"
            style={{
              mixBlendMode: 'screen',
              background:
                'repeating-linear-gradient(104deg, transparent 0%, rgba(165,243,252,0.28) 6%, transparent 14%, rgba(56,189,248,0.20) 20%, transparent 28%)',
            }}
          />

          {/* Realistic translucent silhouette fish schools swimming smoothly across the arch */}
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

          {/* Fine rising underwater bubbles */}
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
    // 6. CYBER GRID — Dual Directional Energy Waves Lighting Up the Real Up/Down Chevrons & Circuitry!
    // -------------------------------------------------------------------------
    if (bgId === 'gate-bg-cyber-grid') {
      return (
        <div
          className="fixed inset-0 overflow-hidden pointer-events-none bg-[#101242]"
          style={{ contain: 'strict' }}
          aria-hidden="true"
        >
          {/* Base cyber grid artwork */}
          <div
            className="absolute inset-0 bg-cover bg-center"
            style={{ backgroundImage: `url('${bgUrl}')` }}
          />

          {/* TOP HALF: Real Luminous Circuitry & Downward Chevrons (v v v) Streaming Energy DOWNWARD! */}
          <div className="absolute inset-x-0 top-0 h-[54%] overflow-hidden">
            <div
              className="absolute inset-0 bg-cover bg-top opacity-85 tbgm-live-cyber-scroll-down"
              style={{
                backgroundImage: "url('/assets/welcome/live/cyber_grid_glow.jpg?v=1')",
                mixBlendMode: 'screen',
              }}
            />
            {/* Electric downward light wave sweeping through the actual top chevrons */}
            <div
              className="absolute inset-x-0 top-0 h-[42%] tbgm-live-beam-down"
              style={{
                mixBlendMode: 'screen',
                background:
                  'linear-gradient(180deg, transparent 0%, rgba(103,232,249,0.34) 45%, rgba(232,121,249,0.38) 55%, transparent 100%)',
              }}
            />
          </div>

          {/* BOTTOM HALF: Real Luminous Circuitry & Upward Chevrons (^ ^ ^) Streaming Energy UPWARD! */}
          <div className="absolute inset-x-0 bottom-0 h-[52%] overflow-hidden">
            <div
              className="absolute inset-0 bg-cover bg-bottom opacity-85 tbgm-live-cyber-scroll-up"
              style={{
                backgroundImage: "url('/assets/welcome/live/cyber_grid_glow.jpg?v=1')",
                mixBlendMode: 'screen',
              }}
            />
            {/* Electric upward light wave sweeping through the actual bottom chevrons */}
            <div
              className="absolute inset-x-0 bottom-0 h-[42%] tbgm-live-beam-up"
              style={{
                mixBlendMode: 'screen',
                background:
                  'linear-gradient(0deg, transparent 0%, rgba(34,211,238,0.38) 45%, rgba(168,85,247,0.34) 55%, transparent 100%)',
              }}
            />
          </div>

          {/* Pulsing neon sonar rings synced over the real circular cyber power nodes */}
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
    // 7. CYBER GALAXY — Real Diagonal Tech Rails, <<< Chevrons & Hexagons Streaming Cosmic Data!
    // -------------------------------------------------------------------------
    if (bgId === 'gate-bg-cyber-galaxy') {
      return (
        <div
          className="fixed inset-0 overflow-hidden pointer-events-none bg-[#0d0824]"
          style={{ contain: 'strict' }}
          aria-hidden="true"
        >
          {/* Base diagonal space tech bands */}
          <div
            className="absolute inset-0 bg-cover bg-center"
            style={{ backgroundImage: `url('${bgUrl}')` }}
          />

          {/* REAL LUMINOUS DIAGONAL TECH LAYER gently drifting & pulsing with cosmic energy */}
          <div
            className="absolute inset-[-4%] bg-cover bg-center opacity-75 tbgm-live-cyber-diag-drift"
            style={{
              backgroundImage: "url('/assets/welcome/live/cyber_galaxy_glow.jpg?v=1')",
              mixBlendMode: 'screen',
            }}
          />

          {/* Live diagonal energy laser pulse racing along the exact 24deg diagonal tech band angle! */}
          <div
            className="absolute inset-[-25%] tbgm-live-diag-pulse-a"
            style={{
              mixBlendMode: 'screen',
              background:
                'linear-gradient(66deg, transparent 36%, rgba(129,140,248,0.28) 47%, rgba(255,255,255,0.45) 50%, rgba(192,132,252,0.32) 53%, transparent 64%)',
            }}
          />
          <div
            className="absolute inset-[-25%] tbgm-live-diag-pulse-b"
            style={{
              mixBlendMode: 'screen',
              background:
                'linear-gradient(66deg, transparent 40%, rgba(56,189,248,0.30) 49%, rgba(224,242,254,0.42) 51%, transparent 60%)',
            }}
          />
        </div>
      );
    }

    // -------------------------------------------------------------------------
    // 8. BLUE FLAME BANNER — Real Rising Flickering Blue Flame Wave Inside Golden Frame!
    // -------------------------------------------------------------------------
    if (bgId === 'gate-bg-blue-flame') {
      return (
        <div
          className="fixed inset-0 overflow-hidden pointer-events-none bg-black"
          style={{ contain: 'strict' }}
          aria-hidden="true"
        >
          <div
            className="absolute inset-0 bg-cover bg-center"
            style={{ backgroundImage: `url('${bgUrl}')` }}
          />
          {/* Rising flickering blue flame highlight strictly inside the center banner column */}
          <div className="absolute inset-y-[6%] left-[18%] right-[18%] overflow-hidden">
            <div
              className="absolute inset-[-8%] bg-cover bg-center opacity-65 tbgm-live-flame-rise"
              style={{
                backgroundImage: `url('${bgUrl}')`,
                mixBlendMode: 'screen',
              }}
            />
            <div
              className="absolute inset-x-0 bottom-0 h-[70%] tbgm-live-beam-up opacity-75"
              style={{
                mixBlendMode: 'screen',
                background:
                  'radial-gradient(ellipse at 50% 85%, rgba(56,189,248,0.42) 0%, rgba(37,99,235,0.22) 45%, transparent 72%)',
              }}
            />
          </div>
        </div>
      );
    }

    // -------------------------------------------------------------------------
    // 9. ALL OTHER TECH BACKGROUNDS (neon-circuit, cyber-moon, cyber-stars)
    // -------------------------------------------------------------------------
    if (effect === 'tech') {
      return (
        <div
          className="fixed inset-0 overflow-hidden pointer-events-none bg-[#0d102c]"
          style={{ contain: 'strict' }}
          aria-hidden="true"
        >
          <div
            className="absolute inset-[-3%] bg-cover bg-center tbgm-live-bg-breathe"
            style={{ backgroundImage: `url('${bgUrl}')` }}
          />
          {/* Live electric energy sweep lighting up the actual neon lines & geometry */}
          <div
            className="absolute inset-0 tbgm-live-shimmer-sweep opacity-55"
            style={{
              mixBlendMode: 'screen',
              background:
                'linear-gradient(122deg, transparent 32%, rgba(56,189,248,0.32) 46%, rgba(255,255,255,0.40) 50%, rgba(232,121,249,0.34) 54%, transparent 68%)',
            }}
          />
          <div
            className="absolute inset-x-0 top-0 h-[28%] tbgm-live-beam-down opacity-55"
            style={{
              mixBlendMode: 'screen',
              background:
                'linear-gradient(180deg, transparent 0%, rgba(56,189,248,0.28) 50%, transparent 100%)',
            }}
          />
        </div>
      );
    }

    // -------------------------------------------------------------------------
    // 10. ALL OTHER STAR / METEOR / CLOUD / SAKURA / FEATHER BACKGROUNDS
    //     Smooth Living Wallpaper Drift + Atmospheric Shimmer (never frozen static!)
    // -------------------------------------------------------------------------
    const isMotionScene = effect && effect !== 'none';
    return (
      <div
        className="fixed inset-0 overflow-hidden pointer-events-none"
        style={{ contain: 'strict' }}
        aria-hidden="true"
      >
        <div
          className={`absolute inset-[-5%] bg-cover bg-center ${
            isMotionScene ? 'tbgm-live-wave-flow' : ''
          }`}
          style={{ backgroundImage: `url('${bgUrl}')` }}
        />

        {/* Luminous atmospheric sweep over starry / sakura / feather / cloud artwork */}
        {isMotionScene && (
          <div
            className="absolute inset-0 tbgm-live-shimmer-sweep opacity-35"
            style={{
              mixBlendMode: 'screen',
              background:
                'linear-gradient(125deg, transparent 28%, rgba(255,255,255,0.38) 50%, transparent 72%)',
            }}
          />
        )}

        {/* Mini fluttering butterflies on pastel butterfly-cloud backgrounds (e.g. pearl-clouds) */}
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
                    filter: `hue-rotate(${mb.hue + 40}deg)`,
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

        {/* Real shooting stars when effect === 'meteors' (e.g. golden-meteors) */}
        {effect === 'meteors' && (
          <div className="absolute inset-x-0 top-0 h-[55%] overflow-hidden">
            {NIGHT_METEOR_STREAKS.map((m) => (
              <span
                key={`gm-${m.id}`}
                className="absolute h-[2px] rounded-full tbgm-bg-meteor-streak"
                style={{
                  left: m.left,
                  top: m.top,
                  width: `${m.width}px`,
                  background:
                    'linear-gradient(90deg, #fef9c3 0%, #fde68a 24%, transparent 100%)',
                  animationDelay: m.delay,
                  animationDuration: m.dur,
                }}
              />
            ))}
          </div>
        )}
      </div>
    );
  }
);
