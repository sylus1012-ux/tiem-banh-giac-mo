import React, { useEffect, useRef, useState } from 'react';
import { useBakery } from '../context/BakeryContext';
import {
  useMagicWeather,
  type MagicWeatherId,
  type MagicWeatherIntensity,
} from '../utils/magicWeather';

interface WeatherParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  alpha: number;
  phase: number;
  phaseSpeed: number;
  rotation: number;
  rotationSpeed: number;
  tiltPhase: number;
  tiltSpeed: number;
  variant: number;
  color: string;
  glowColor: string;
}

const LEAF_PALETTE = [
  { fill: '#f59e0b', glow: 'rgba(251, 191, 36, 0.28)' },
  { fill: '#f97316', glow: 'rgba(251, 146, 60, 0.25)' },
  { fill: '#fbbf24', glow: 'rgba(253, 224, 71, 0.30)' },
  { fill: '#ea580c', glow: 'rgba(249, 115, 22, 0.22)' },
  { fill: '#fcd34d', glow: 'rgba(254, 240, 138, 0.32)' },
  { fill: '#fb7185', glow: 'rgba(253, 164, 175, 0.24)' },
];

const SNOW_PALETTE_LIGHT = [
  { fill: '#ffffff', glow: 'rgba(147, 197, 253, 0.45)' },
  { fill: '#f0f9ff', glow: 'rgba(186, 230, 253, 0.42)' },
  { fill: '#fff1f2', glow: 'rgba(251, 207, 232, 0.40)' },
];

const SNOW_PALETTE_DARK = [
  { fill: '#ffffff', glow: 'rgba(191, 219, 254, 0.55)' },
  { fill: '#e0f2fe', glow: 'rgba(125, 211, 252, 0.48)' },
  { fill: '#f5f3ff', glow: 'rgba(221, 214, 254, 0.48)' },
];

const MIDNIGHT_PALETTE = [
  { fill: '#ffffff', glow: 'rgba(196, 181, 253, 0.55)' },
  { fill: '#f3e8ff', glow: 'rgba(216, 180, 254, 0.52)' },
  { fill: '#fef9c3', glow: 'rgba(253, 224, 71, 0.48)' },
  { fill: '#e0e7ff', glow: 'rgba(165, 180, 252, 0.50)' },
];

const FIREFLY_PALETTE = [
  { fill: '#fef08a', glow: 'rgba(250, 204, 21, 0.55)' },
  { fill: '#fde047', glow: 'rgba(234, 179, 8, 0.50)' },
  { fill: '#d9f99d', glow: 'rgba(163, 230, 53, 0.46)' },
  { fill: '#fed7aa', glow: 'rgba(251, 146, 60, 0.44)' },
];

// Adaptive frame pacing: ultra-smooth ~24fps desktop / ~18fps mobile for zero scroll jank
const getFrameIntervalMs = (width: number) => (width < 768 ? 55 : 42);

function getParticleCount(
  weatherId: MagicWeatherId,
  intensity: MagicWeatherIntensity,
  width: number
): number {
  const isCompact = width < 768;
  const baseMap: Record<MagicWeatherId, number> = {
    snow: 22,
    'autumn-leaves': 14,
    fireflies: 18,
    'midnight-snow': 24,
  };
  const scaleMap: Record<MagicWeatherIntensity, number> = {
    gentle: 0.6,
    balanced: 0.9,
    lush: 1.2,
  };
  const raw = Math.round(baseMap[weatherId] * scaleMap[intensity] * (isCompact ? 0.5 : 1));
  return Math.max(6, Math.min(isCompact ? 14 : 30, raw));
}

function createParticle(
  weatherId: MagicWeatherId,
  width: number,
  height: number,
  isDark: boolean,
  spawnAnywhere: boolean
): WeatherParticle {
  const rand = (min: number, max: number) => min + Math.random() * (max - min);

  if (weatherId === 'snow' || weatherId === 'midnight-snow') {
    const palette =
      weatherId === 'midnight-snow'
        ? MIDNIGHT_PALETTE
        : isDark
          ? SNOW_PALETTE_DARK
          : SNOW_PALETTE_LIGHT;
    const pick = palette[Math.floor(Math.random() * palette.length)];
    const isStarOrCrystal = Math.random() < (weatherId === 'midnight-snow' ? 0.42 : 0.34);
    const size = isStarOrCrystal ? rand(4.5, 8.8) : rand(2.2, 4.8);
    return {
      x: rand(-20, width + 20),
      y: spawnAnywhere ? rand(-20, height + 20) : rand(-60, -10),
      vx: rand(-10, 12),
      vy: weatherId === 'midnight-snow' ? rand(14, 28) : rand(18, 36),
      size,
      alpha: rand(0.45, 0.85),
      phase: rand(0, Math.PI * 2),
      phaseSpeed: rand(0.7, 1.4),
      rotation: rand(0, Math.PI * 2),
      rotationSpeed: rand(-0.55, 0.55),
      tiltPhase: rand(0, Math.PI * 2),
      tiltSpeed: rand(0.8, 1.6),
      variant: isStarOrCrystal
        ? weatherId === 'midnight-snow' && Math.random() < 0.45
          ? 2
          : 1
        : 0,
      color: pick.fill,
      glowColor: pick.glow,
    };
  }

  if (weatherId === 'autumn-leaves') {
    const pick = LEAF_PALETTE[Math.floor(Math.random() * LEAF_PALETTE.length)];
    const isDustMote = Math.random() < 0.24;
    return {
      x: spawnAnywhere ? rand(-40, width + 40) : rand(-60, width * 0.95),
      y: spawnAnywhere ? rand(-40, height + 40) : rand(-70, -15),
      vx: isDustMote ? rand(8, 18) : rand(14, 32),
      vy: isDustMote ? rand(12, 22) : rand(20, 42),
      size: isDustMote ? rand(2.2, 3.8) : rand(8.5, 13.8),
      alpha: isDustMote ? rand(0.36, 0.68) : rand(0.55, 0.84),
      phase: rand(0, Math.PI * 2),
      phaseSpeed: rand(0.9, 1.7),
      rotation: rand(0, Math.PI * 2),
      rotationSpeed: rand(-1.1, 1.1),
      tiltPhase: rand(0, Math.PI * 2),
      tiltSpeed: rand(1.1, 2.2),
      variant: isDustMote ? 2 : Math.random() < 0.58 ? 0 : 1,
      color: pick.fill,
      glowColor: pick.glow,
    };
  }

  const pick = FIREFLY_PALETTE[Math.floor(Math.random() * FIREFLY_PALETTE.length)];
  return {
    x: rand(16, width - 16),
    y: spawnAnywhere ? rand(20, height - 20) : rand(height * 0.65, height + 24),
    vx: rand(-12, 12),
    vy: rand(-16, -6),
    size: rand(2.4, 4.2),
    alpha: rand(0.42, 0.9),
    phase: rand(0, Math.PI * 2),
    phaseSpeed: rand(1.0, 2.2),
    rotation: 0,
    rotationSpeed: 0,
    tiltPhase: rand(0, Math.PI * 2),
    tiltSpeed: rand(0.5, 1.1),
    variant: 0,
    color: pick.fill,
    glowColor: pick.glow,
  };
}

function drawSnowflakeCrystal(ctx: CanvasRenderingContext2D, r: number) {
  ctx.beginPath();
  for (let i = 0; i < 6; i += 1) {
    const angle = (i * Math.PI) / 3;
    const cos = Math.cos(angle);
    const sin = Math.sin(angle);
    ctx.moveTo(0, 0);
    ctx.lineTo(cos * r, sin * r);

    const twigStart = r * 0.55;
    const twigLen = r * 0.26;
    const bx = cos * twigStart;
    const by = sin * twigStart;
    ctx.moveTo(bx, by);
    ctx.lineTo(bx + Math.cos(angle + 0.65) * twigLen, by + Math.sin(angle + 0.65) * twigLen);
    ctx.moveTo(bx, by);
    ctx.lineTo(bx + Math.cos(angle - 0.65) * twigLen, by + Math.sin(angle - 0.65) * twigLen);
  }
  ctx.stroke();
}

function drawSparkleStar(ctx: CanvasRenderingContext2D, r: number) {
  ctx.beginPath();
  const inner = r * 0.26;
  for (let i = 0; i < 8; i += 1) {
    const radius = i % 2 === 0 ? r : inner;
    const angle = (i * Math.PI) / 4;
    const px = Math.cos(angle) * radius;
    const py = Math.sin(angle) * radius;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fill();
}

function drawAutumnLeaf(ctx: CanvasRenderingContext2D, r: number, variant: number) {
  ctx.beginPath();
  if (variant === 0) {
    ctx.moveTo(0, -r);
    ctx.bezierCurveTo(r * 0.72, -r * 0.55, r * 0.85, r * 0.25, 0, r * 0.88);
    ctx.bezierCurveTo(-r * 0.85, r * 0.25, -r * 0.72, -r * 0.55, 0, -r);
  } else {
    ctx.moveTo(0, r * 0.78);
    ctx.bezierCurveTo(r * 0.95, r * 0.2, r * 0.98, -r * 0.62, r * 0.22, -r * 0.92);
    ctx.quadraticCurveTo(0, -r * 0.55, -r * 0.22, -r * 0.92);
    ctx.bezierCurveTo(-r * 0.98, -r * 0.62, -r * 0.95, r * 0.2, 0, r * 0.78);
  }
  ctx.closePath();
  ctx.fill();

  ctx.beginPath();
  ctx.moveTo(0, -r * 0.62);
  ctx.lineTo(0, r * 1.12);
  ctx.strokeStyle = 'rgba(120, 53, 15, 0.34)';
  ctx.lineWidth = Math.max(0.8, r * 0.08);
  ctx.stroke();
}

export const MagicWeatherOverlay: React.FC = React.memo(() => {
  const { settings } = useBakery();
  const { prefs, activeWeatherId, activeWeather } = useMagicWeather();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const sync = () => setReducedMotion(mq.matches);
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, []);

  const shouldRender = prefs.enabled && settings.animationsEnabled && !reducedMotion;
  const isDark = settings.theme === 'dark';

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !shouldRender) return;

    const ctx = canvas.getContext('2d', { alpha: true });
    if (!ctx) return;

    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = 1;

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      // Keep DPR at 1 everywhere for crisp soft weather particles at 2.25x-4x lower GPU fill cost
      dpr = 1;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();

    const targetCount = getParticleCount(activeWeatherId, prefs.intensity, width);
    const particles: WeatherParticle[] = Array.from({ length: targetCount }, () =>
      createParticle(activeWeatherId, width, height, isDark, true)
    );

    let resizeTimer = 0;
    const onResize = () => {
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(() => {
        resize();
        const desired = getParticleCount(activeWeatherId, prefs.intensity, width);
        while (particles.length < desired) {
          particles.push(createParticle(activeWeatherId, width, height, isDark, true));
        }
        if (particles.length > desired) {
          particles.length = desired;
        }
      }, 160);
    };
    window.addEventListener('resize', onResize, { passive: true });

    // Pause and cancel rAF completely during active scrolling or hidden tab so touch/wheel scrolling stays locked at 60fps
    let isScrolling = false;
    let scrollResumeTimer = 0;
    let rafId = 0;
    let lastRenderTs = performance.now();

    const stopLoop = () => {
      if (rafId) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      }
    };

    const tick = (nowTs: number) => {
      if (document.hidden || isScrolling) {
        rafId = 0;
        return;
      }
      rafId = window.requestAnimationFrame(tick);

      const elapsedMs = nowTs - lastRenderTs;
      if (elapsedMs < getFrameIntervalMs(width)) return;

      const dt = Math.min(elapsedMs / 1000, 0.06);
      lastRenderTs = nowTs;

      ctx.clearRect(0, 0, width, height);

      for (let i = 0; i < particles.length; i += 1) {
        const p = particles[i];
        p.phase += p.phaseSpeed * dt;
        p.rotation += p.rotationSpeed * dt;
        p.tiltPhase += p.tiltSpeed * dt;

        if (activeWeatherId === 'snow' || activeWeatherId === 'midnight-snow') {
          const sway = Math.sin(p.phase) * 18;
          p.x += (p.vx + sway) * dt;
          p.y += p.vy * dt;

          if (p.y > height + 24) {
            particles[i] = createParticle(activeWeatherId, width, height, isDark, false);
            continue;
          }
          if (p.x < -30) p.x = width + 25;
          if (p.x > width + 30) p.x = -25;

          const twinkle = 0.65 + 0.35 * Math.sin(p.tiltPhase);
          ctx.save();
          ctx.translate(p.x, p.y);
          ctx.rotate(p.rotation);
          ctx.globalAlpha = p.alpha * twinkle * (isDark ? 0.9 : 0.82);

          if (p.variant === 1) {
            // Fast 2-pass halo + crisp 6-point snowflake (zero shadowBlur!)
            ctx.fillStyle = p.glowColor;
            ctx.beginPath();
            ctx.arc(0, 0, p.size * 1.15, 0, Math.PI * 2);
            ctx.fill();
            ctx.strokeStyle = isDark ? p.color : 'rgba(255, 255, 255, 0.96)';
            ctx.lineWidth = Math.max(1.05, p.size * 0.16);
            ctx.lineCap = 'round';
            drawSnowflakeCrystal(ctx, p.size);
          } else if (p.variant === 2) {
            ctx.fillStyle = p.glowColor;
            ctx.beginPath();
            ctx.arc(0, 0, p.size * 1.1, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = p.color;
            drawSparkleStar(ctx, p.size * 0.85);
          } else {
            ctx.fillStyle = p.glowColor;
            ctx.beginPath();
            ctx.arc(0, 0, p.size * 1.35, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = p.color;
            ctx.beginPath();
            ctx.arc(0, 0, p.size * 0.72, 0, Math.PI * 2);
            ctx.fill();
          }
          ctx.restore();
        } else if (activeWeatherId === 'autumn-leaves') {
          const breeze = Math.sin(p.phase) * 24 + Math.cos(p.phase * 0.5) * 9;
          p.x += (p.vx + breeze) * dt;
          p.y += (p.vy + Math.sin(p.tiltPhase) * 8) * dt;

          if (p.y > height + 36 || p.x > width + 50) {
            particles[i] = createParticle('autumn-leaves', width, height, isDark, false);
            continue;
          }
          if (p.x < -55) p.x = width + 30;

          ctx.save();
          ctx.translate(p.x, p.y);
          ctx.rotate(p.rotation);

          if (p.variant === 2) {
            const pulse = 0.5 + 0.5 * Math.sin(p.tiltPhase);
            ctx.globalAlpha = p.alpha * pulse;
            ctx.fillStyle = p.glowColor;
            ctx.beginPath();
            ctx.arc(0, 0, p.size * 1.9, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = '#fef3c7';
            ctx.beginPath();
            ctx.arc(0, 0, p.size * 0.75, 0, Math.PI * 2);
            ctx.fill();
          } else {
            const flutterScaleX = 0.38 + 0.62 * Math.abs(Math.cos(p.tiltPhase));
            ctx.scale(flutterScaleX, 1);
            ctx.globalAlpha = p.alpha * (isDark ? 0.84 : 0.78);
            ctx.fillStyle = p.color;
            drawAutumnLeaf(ctx, p.size, p.variant);
          }
          ctx.restore();
        } else {
          // Enchanted Fireflies (fast layered soft circles, zero shadowBlur)
          const driftX = Math.sin(p.phase) * 20 + Math.cos(p.phase * 0.65) * 10;
          const driftY = Math.cos(p.phase * 0.85) * 12;
          p.x += (p.vx * 0.45 + driftX) * dt;
          p.y += (p.vy + driftY) * dt;

          if (p.y < -30) {
            p.y = height + 22;
            p.x = 20 + Math.random() * Math.max(100, width - 40);
          }
          if (p.x < -25) p.x = width + 20;
          if (p.x > width + 25) p.x = -20;

          const glowWave = Math.pow(0.5 + 0.5 * Math.sin(p.phase * 1.4), 1.6);
          const haloRadius = p.size * (2.6 + glowWave * 2.0);

          ctx.save();
          ctx.translate(p.x, p.y);
          ctx.globalAlpha = p.alpha * (0.28 + glowWave * 0.72);

          // Fast concentric bioluminescent glow (zero shadowBlur)
          ctx.fillStyle = p.glowColor;
          ctx.globalAlpha = p.alpha * (0.14 + glowWave * 0.24);
          ctx.beginPath();
          ctx.arc(0, 0, haloRadius, 0, Math.PI * 2);
          ctx.fill();

          ctx.fillStyle = p.color;
          ctx.globalAlpha = p.alpha * (0.34 + glowWave * 0.48);
          ctx.beginPath();
          ctx.arc(0, 0, haloRadius * 0.48, 0, Math.PI * 2);
          ctx.fill();

          ctx.fillStyle = '#fffbeb';
          ctx.globalAlpha = p.alpha * (0.55 + glowWave * 0.45);
          ctx.beginPath();
          ctx.arc(0, 0, p.size * (0.48 + glowWave * 0.22), 0, Math.PI * 2);
          ctx.fill();

          if (!isDark) {
            ctx.strokeStyle = 'rgba(217, 119, 6, 0.35)';
            ctx.lineWidth = 0.8;
            ctx.stroke();
          }

          ctx.restore();
        }
      }
    };

    const startLoop = () => {
      if (rafId || document.hidden || isScrolling) return;
      lastRenderTs = performance.now();
      rafId = window.requestAnimationFrame(tick);
    };

    const onScroll = () => {
      isScrolling = true;
      stopLoop();
      window.clearTimeout(scrollResumeTimer);
      scrollResumeTimer = window.setTimeout(() => {
        isScrolling = false;
        startLoop();
      }, 200);
    };

    const onVisibility = () => {
      if (document.hidden) {
        stopLoop();
      } else {
        startLoop();
      }
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    document.addEventListener('visibilitychange', onVisibility);

    startLoop();

    return () => {
      stopLoop();
      window.clearTimeout(resizeTimer);
      window.clearTimeout(scrollResumeTimer);
      window.removeEventListener('resize', onResize);
      window.removeEventListener('scroll', onScroll);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [activeWeatherId, prefs.intensity, shouldRender, isDark]);

  if (!shouldRender) return null;

  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 z-[25] pointer-events-none select-none overflow-hidden"
      style={{ contain: 'strict' }}
    >
      <div
        className="absolute inset-0 transition-opacity duration-700"
        style={{
          background: isDark ? activeWeather.veilDark : activeWeather.veilLight,
        }}
      />
      <canvas ref={canvasRef} className="block w-full h-full" />
    </div>
  );
});
