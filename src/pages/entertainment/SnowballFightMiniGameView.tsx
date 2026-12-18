import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  Flame,
  Heart,
  RotateCcw,
  Shield,
  Snowflake,
  Sparkles,
  Trophy,
  Zap,
} from 'lucide-react';
import { useBakery } from '../../context/BakeryContext';
import { CandyIcon, KonpeitoIcon, StarIcon } from '../../components/KonpeitoIcon';
import { bakeryAudio } from '../../utils/helpers';
import { triggerSweetHarvestEffect, triggerSweetMissionEffect } from '../../utils/confetti';
import {
  loadChristmasEventState,
  recordSnowballRun,
  subscribeChristmasEventState,
  syncChristmasLeaderboardRecord,
} from '../../services/christmasEventStore';
import snowballArenaImg from '../../assets/images/snowball_arena_courtyard_1797058137091.jpg';

type GameState = 'TITLE_MENU' | 'PLAYING' | 'GAME_OVER';
type DifficultyId = 'breeze' | 'blizzard' | 'legend';

interface DifficultyMeta {
  id: DifficultyId;
  label: string;
  durationSec: number;
  spawnMs: number;
  maxTargets: number;
  enemyThrowChance: number;
  scoreMult: number;
  desc: string;
}

const DIFFICULTIES: DifficultyMeta[] = [
  {
    id: 'breeze',
    label: 'Tuyết Nhẹ · 45s',
    durationSec: 45,
    spawnMs: 1050,
    maxTargets: 4,
    enemyThrowChance: 0.25,
    scoreMult: 1,
    desc: 'Nhịp vừa phải, dễ làm quen và giữ chuỗi combo.',
  },
  {
    id: 'blizzard',
    label: 'Bão Tuyết · 60s',
    durationSec: 60,
    spawnMs: 820,
    maxTargets: 5,
    enemyThrowChance: 0.42,
    scoreMult: 1.35,
    desc: 'Nhiều Yêu Tinh & Tuần Lộc, thưởng điểm cao hơn.',
  },
  {
    id: 'legend',
    label: 'Đêm Thánh · 75s',
    durationSec: 75,
    spawnMs: 650,
    maxTargets: 6,
    enemyThrowChance: 0.56,
    scoreMult: 1.7,
    desc: 'Tốc độ cực đại! Chặn mưa tuyết & săn Hộp Quà Hoàng Kim.',
  },
];

type TargetKind = 'snowman' | 'elf' | 'reindeer' | 'gift';

interface ArenaTarget {
  id: number;
  kind: TargetKind;
  emoji: string;
  label: string;
  x: number; // normalized 0..1
  y: number; // normalized 0..1
  vx: number;
  radius: number; // px on 860x480 base
  points: number;
  ttlMs: number;
  maxTtlMs: number;
  throwCooldownMs: number;
}

interface PlayerSnowball {
  id: number;
  startX: number;
  startY: number;
  targetX: number;
  targetY: number;
  progress: number; // 0..1
  durationMs: number;
  isMega: boolean;
}

interface EnemySnowball {
  id: number;
  startX: number;
  startY: number;
  x: number;
  y: number;
  targetX: number;
  targetY: number;
  progress: number;
  durationMs: number;
  radius: number;
}

interface SnowParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  color: string;
  size: number;
}

interface FloatingCallout {
  id: number;
  x: number;
  y: number;
  text: string;
  color: string;
  life: number;
}

interface AmbientFlake {
  x: number;
  y: number;
  r: number;
  vy: number;
  vx: number;
}

interface RoundRewards {
  dreamTotal: number;
  candyTotal: number;
  starTotal: number;
  expGained: number;
  pointsEarned: number;
  snowflakesEarned: number;
}

const CANVAS_W = 860;
const CANVAS_H = 480;
const MAX_AMMO = 6;
const MAX_HP = 5;

export interface SnowballFightMiniGameViewProps {
  onBack: () => void;
  embedded?: boolean;
}

export const SnowballFightMiniGameView: React.FC<SnowballFightMiniGameViewProps> = ({
  onBack,
  embedded = false,
}) => {
  const { isAdmin, entertainment, settings, activeUserAccount, rewardActivity } = useBakery();

  const [gameState, setGameState] = useState<GameState>('TITLE_MENU');
  const [difficultyId, setDifficultyId] = useState<DifficultyId>('breeze');
  const [eventStats, setEventStats] = useState(() => loadChristmasEventState());

  // Live HUD mirrored safely via throttled state updates
  const [hud, setHud] = useState({
    score: 0,
    hits: 0,
    parries: 0,
    combo: 0,
    bestCombo: 0,
    hp: MAX_HP,
    ammo: MAX_AMMO,
    megaCharge: 0, // 0..5
    timeLeftSec: 45,
  });
  const [lastRewards, setLastRewards] = useState<RoundRewards | null>(null);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const bgImageRef = useRef<HTMLImageElement | null>(null);
  const rafRef = useRef<number>(0);

  // Mutable simulation state inside ref to prevent stale closures in rAF
  const simRef = useRef({
    running: false,
    difficulty: DIFFICULTIES[0],
    score: 0,
    hits: 0,
    parries: 0,
    combo: 0,
    bestCombo: 0,
    hp: MAX_HP,
    ammo: MAX_AMMO,
    ammoRechargeMs: 0,
    megaCharge: 0,
    timeLeftMs: 45_000,
    spawnTimerMs: 350,
    nextId: 1,
    targets: [] as ArenaTarget[],
    playerBalls: [] as PlayerSnowball[],
    enemyBalls: [] as EnemySnowball[],
    particles: [] as SnowParticle[],
    callouts: [] as FloatingCallout[],
    ambientSnow: Array.from({ length: 42 }, () => ({
      x: Math.random() * CANVAS_W,
      y: Math.random() * CANVAS_H,
      r: 1.5 + Math.random() * 2.5,
      vy: 24 + Math.random() * 34,
      vx: -12 + Math.random() * 24,
    })) as AmbientFlake[],
    pointerX: CANVAS_W * 0.5,
    pointerY: CANVAS_H * 0.45,
    screenShakeMs: 0,
  });

  useEffect(() => {
    return subscribeChristmasEventState(setEventStats);
  }, []);

  useEffect(() => {
    const img = new Image();
    img.referrerPolicy = 'no-referrer';
    img.onload = () => {
      bgImageRef.current = img;
    };
    img.src = snowballArenaImg;
  }, []);

  const difficultyMeta = DIFFICULTIES.find((d) => d.id === difficultyId) || DIFFICULTIES[0];

  const syncHudFromSim = useCallback(() => {
    const s = simRef.current;
    setHud({
      score: s.score,
      hits: s.hits,
      parries: s.parries,
      combo: s.combo,
      bestCombo: s.bestCombo,
      hp: s.hp,
      ammo: s.ammo,
      megaCharge: s.megaCharge,
      timeLeftSec: Math.max(0, Math.ceil(s.timeLeftMs / 1000)),
    });
  }, []);

  const spawnParticles = (x: number, y: number, color: string, count: number) => {
    const s = simRef.current;
    for (let i = 0; i < count; i += 1) {
      const ang = Math.random() * Math.PI * 2;
      const spd = 45 + Math.random() * 190;
      s.particles.push({
        x,
        y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 35,
        life: 0.45 + Math.random() * 0.35,
        maxLife: 0.8,
        color,
        size: 2.5 + Math.random() * 4.5,
      });
    }
  };

  const addCallout = (x: number, y: number, text: string, color: string) => {
    const s = simRef.current;
    s.callouts.push({
      id: s.nextId++,
      x,
      y,
      text,
      color,
      life: 0.9,
    });
  };

  const finalizeRound = useCallback(() => {
    const s = simRef.current;
    if (!s.running) return;
    s.running = false;
    cancelAnimationFrame(rafRef.current);

    const finalScore = s.score;
    const finalHits = s.hits;
    const finalBestCombo = s.bestCombo;

    const reward = rewardActivity({
      locationId: 'minigame-nem-bong-tuyet',
      coins: Math.max(240, Math.round(finalScore * 0.75)),
      exp: Math.max(280, Math.round(300 + finalHits * 6)),
      spiritExp: 30,
      toastText: `❄️ Tuyệt vời! Ghi ${finalScore.toLocaleString('vi-VN')} điểm trong Đại Chiến Ném Bóng Tuyết!`,
    });

    const xmasRes = recordSnowballRun({
      score: finalScore,
      hits: finalHits,
      bestCombo: finalBestCombo,
    });

    setLastRewards({
      ...reward,
      pointsEarned: xmasRes.pointsEarned,
      snowflakesEarned: xmasRes.snowflakesEarned,
    });

    // Background sync to Christmas Event Leaderboard
    void syncChristmasLeaderboardRecord({
      isAdmin,
      entertainment,
      settings,
      activeUserAccount,
    });

    if (finalScore >= 350) {
      triggerSweetMissionEffect({
        questTitle: '☃️ Đại Chiến Ném Bóng Tuyết Noel',
        dreamTotal: reward.dreamTotal,
        candyTotal: reward.candyTotal,
        starTotal: reward.starTotal,
        rewardExp: reward.expGained,
      });
    } else {
      triggerSweetHarvestEffect({ emojis: ['❄️', '☃️', '🎁'], isBulk: false });
    }
    bakeryAudio.playChime();
    syncHudFromSim();
    setGameState('GAME_OVER');
  }, [
    activeUserAccount,
    entertainment,
    isAdmin,
    rewardActivity,
    settings,
    syncHudFromSim,
  ]);

  const spawnRandomTarget = () => {
    const s = simRef.current;
    const roll = Math.random();
    let kind: TargetKind = 'snowman';
    let emoji = '⛄';
    let label = 'Người Tuyết';
    let points = 30;
    let radius = 34;
    let ttlMs = 3400;
    let vx = (Math.random() - 0.5) * 0.08;

    if (roll > 0.88) {
      kind = 'gift';
      emoji = '🎁';
      label = 'Hộp Quà Vàng';
      points = 110;
      radius = 30;
      ttlMs = 2400;
      vx = (Math.random() - 0.5) * 0.12;
    } else if (roll > 0.68) {
      kind = 'reindeer';
      emoji = '🦌';
      label = 'Tuần Lộc';
      points = 80;
      radius = 31;
      ttlMs = 2500;
      vx = (Math.random() < 0.5 ? -1 : 1) * (0.14 + Math.random() * 0.08);
    } else if (roll > 0.36) {
      kind = 'elf';
      emoji = '🧝';
      label = 'Yêu Tinh Tuyết';
      points = 55;
      radius = 31;
      ttlMs = 2900;
      vx = (Math.random() - 0.5) * 0.14;
    }

    const x = 0.13 + Math.random() * 0.74;
    const y = 0.24 + Math.random() * 0.42;

    s.targets.push({
      id: s.nextId++,
      kind,
      emoji,
      label,
      x,
      y,
      vx,
      radius,
      points,
      ttlMs,
      maxTtlMs: ttlMs,
      throwCooldownMs: 900 + Math.random() * 900,
    });
  };

  const startRound = useCallback(
    (chosenDifficultyId?: DifficultyId) => {
      const diff =
        DIFFICULTIES.find((d) => d.id === (chosenDifficultyId || difficultyId)) || DIFFICULTIES[0];
      const s = simRef.current;
      s.running = true;
      s.difficulty = diff;
      s.score = 0;
      s.hits = 0;
      s.parries = 0;
      s.combo = 0;
      s.bestCombo = 0;
      s.hp = MAX_HP;
      s.ammo = MAX_AMMO;
      s.ammoRechargeMs = 0;
      s.megaCharge = 0;
      s.timeLeftMs = diff.durationSec * 1000;
      s.spawnTimerMs = 250;
      s.targets = [];
      s.playerBalls = [];
      s.enemyBalls = [];
      s.particles = [];
      s.callouts = [];
      s.screenShakeMs = 0;

      // Immediate opening targets so player acts right away
      spawnRandomTarget();
      spawnRandomTarget();

      setLastRewards(null);
      syncHudFromSim();
      setGameState('PLAYING');
      bakeryAudio.playChime(540);
    },
    [difficultyId, syncHudFromSim]
  );

  const reloadSnowAmmo = useCallback(() => {
    const s = simRef.current;
    if (!s.running) return;
    s.ammo = MAX_AMMO;
    s.ammoRechargeMs = 0;
    addCallout(CANVAS_W * 0.5, CANVAS_H - 58, 'NẠP ĐẦY TUYẾT ❄️', '#38bdf8');
    bakeryAudio.playChime(540);
    syncHudFromSim();
  }, [syncHudFromSim]);

  const throwSnowballAt = useCallback(
    (canvasX: number, canvasY: number) => {
      const s = simRef.current;
      if (!s.running) return;

      // 1. Check direct parry click on incoming enemy snowball first (doesn't require ammo!)
      for (let i = s.enemyBalls.length - 1; i >= 0; i -= 1) {
        const eb = s.enemyBalls[i];
        const dist = Math.hypot(canvasX - eb.x, canvasY - eb.y);
        if (dist <= eb.radius + 32) {
          s.enemyBalls.splice(i, 1);
          s.parries += 1;
          s.combo += 1;
          s.bestCombo = Math.max(s.bestCombo, s.combo);
          const pts = Math.round(45 * s.difficulty.scoreMult * (1 + Math.min(2, s.combo * 0.1)));
          s.score += pts;
          s.megaCharge = Math.min(5, s.megaCharge + 1);
          spawnParticles(eb.x, eb.y, '#7dd3fc', 16);
          addCallout(eb.x, eb.y - 12, `CHẶN ĐỈNH +${pts}!`, '#22d3ee');
          bakeryAudio.playChime();
          syncHudFromSim();
          return;
        }
      }

      if (s.ammo <= 0) {
        addCallout(canvasX, canvasY - 12, 'Hết tuyết! Nhấn Nạp Tuyết (R)', '#fca5a5');
        return;
      }

      const isMega = s.megaCharge >= 5;
      if (isMega) {
        s.megaCharge = 0;
      } else {
        s.ammo = Math.max(0, s.ammo - 1);
      }

      s.playerBalls.push({
        id: s.nextId++,
        startX: CANVAS_W * 0.5,
        startY: CANVAS_H - 28,
        targetX: canvasX,
        targetY: canvasY,
        progress: 0,
        durationMs: isMega ? 230 : 210,
        isMega,
      });

      bakeryAudio.playChime(540);
      syncHudFromSim();
    },
    [syncHudFromSim]
  );

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (gameState !== 'PLAYING') return;
      if (e.key === 'r' || e.key === 'R' || e.code === 'Space') {
        e.preventDefault();
        reloadSnowAmmo();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [gameState, reloadSnowAmmo]);

  // Core Canvas 60fps simulation & render loop
  useEffect(() => {
    if (gameState !== 'PLAYING') {
      cancelAnimationFrame(rafRef.current);
      return;
    }

    let lastTs = performance.now();
    let hudAccumulatorMs = 0;

    const tick = (now: number) => {
      const dtMs = Math.min(50, Math.max(1, now - lastTs));
      const dt = dtMs / 1000;
      lastTs = now;
      const s = simRef.current;

      if (!s.running) return;

      // 1. Update round timer & passive ammo recharge
      s.timeLeftMs -= dtMs;
      if (s.timeLeftMs <= 0) {
        s.timeLeftMs = 0;
        finalizeRound();
        return;
      }

      if (s.ammo < MAX_AMMO) {
        s.ammoRechargeMs += dtMs;
        if (s.ammoRechargeMs >= 1050) {
          s.ammoRechargeMs = 0;
          s.ammo = Math.min(MAX_AMMO, s.ammo + 1);
        }
      }

      if (s.screenShakeMs > 0) {
        s.screenShakeMs = Math.max(0, s.screenShakeMs - dtMs);
      }

      // 2. Spawn targets
      s.spawnTimerMs -= dtMs;
      if (s.spawnTimerMs <= 0 && s.targets.length < s.difficulty.maxTargets) {
        spawnRandomTarget();
        s.spawnTimerMs = s.difficulty.spawnMs * (0.75 + Math.random() * 0.5);
      }

      // 3. Update targets & enemy snowballs
      for (let i = s.targets.length - 1; i >= 0; i -= 1) {
        const t = s.targets[i];
        t.ttlMs -= dtMs;
        t.x += t.vx * dt;
        if (t.x < 0.09) {
          t.x = 0.09;
          t.vx = Math.abs(t.vx);
        } else if (t.x > 0.91) {
          t.x = 0.91;
          t.vx = -Math.abs(t.vx);
        }
        t.throwCooldownMs -= dtMs;
        if (
          t.throwCooldownMs <= 0 &&
          t.kind !== 'gift' &&
          t.ttlMs > 700 &&
          Math.random() < s.difficulty.enemyThrowChance
        ) {
          t.throwCooldownMs = 2200;
          const sx = t.x * CANVAS_W;
          const sy = t.y * CANVAS_H;
          s.enemyBalls.push({
            id: s.nextId++,
            startX: sx,
            startY: sy,
            x: sx,
            y: sy,
            targetX: CANVAS_W * (0.28 + Math.random() * 0.44),
            targetY: CANVAS_H - 22,
            progress: 0,
            durationMs: Math.max(1250, 1950 - (s.difficulty.scoreMult - 1) * 380),
            radius: 15,
          });
        }
        if (t.ttlMs <= 0) {
          s.targets.splice(i, 1);
        }
      }

      // 4. Update player thrown snowballs
      for (let i = s.playerBalls.length - 1; i >= 0; i -= 1) {
        const pb = s.playerBalls[i];
        pb.progress += dtMs / pb.durationMs;
        if (pb.progress >= 1) {
          const hitX = pb.targetX;
          const hitY = pb.targetY;
          s.playerBalls.splice(i, 1);

          if (pb.isMega) {
            // Mega Blizzard Blast clears all targets on board!
            const cleared = s.targets.length;
            let megaPts = 0;
            for (const t of s.targets) {
              const tx = t.x * CANVAS_W;
              const ty = t.y * CANVAS_H;
              megaPts += Math.round(t.points * s.difficulty.scoreMult * 1.4);
              spawnParticles(tx, ty, '#38bdf8', 18);
            }
            s.targets = [];
            s.enemyBalls = [];
            s.hits += Math.max(1, cleared);
            s.combo += Math.max(1, cleared);
            s.bestCombo = Math.max(s.bestCombo, s.combo);
            const totalGain = Math.max(150, megaPts);
            s.score += totalGain;
            s.screenShakeMs = 220;
            spawnParticles(hitX, hitY, '#e0f2fe', 28);
            addCallout(hitX, hitY - 14, `BÃO TUYẾT MEGA +${totalGain}!`, '#facc15');
            bakeryAudio.playChime();
            continue;
          }

          let hitTargetIdx = -1;
          let bestDist = Infinity;
          for (let j = 0; j < s.targets.length; j += 1) {
            const t = s.targets[j];
            const tx = t.x * CANVAS_W;
            const ty = t.y * CANVAS_H;
            const d = Math.hypot(hitX - tx, hitY - ty);
            if (d <= t.radius + 18 && d < bestDist) {
              bestDist = d;
              hitTargetIdx = j;
            }
          }

          if (hitTargetIdx >= 0) {
            const hit = s.targets[hitTargetIdx];
            const tx = hit.x * CANVAS_W;
            const ty = hit.y * CANVAS_H;
            s.targets.splice(hitTargetIdx, 1);
            s.hits += 1;
            s.combo += 1;
            s.bestCombo = Math.max(s.bestCombo, s.combo);
            s.megaCharge = Math.min(5, s.megaCharge + 1);
            const comboMult = 1 + Math.min(1.5, (s.combo - 1) * 0.12);
            const pts = Math.round(hit.points * s.difficulty.scoreMult * comboMult);
            s.score += pts;

            if (hit.kind === 'gift') {
              s.hp = Math.min(MAX_HP, s.hp + 1);
              s.ammo = Math.min(MAX_AMMO, s.ammo + 2);
              addCallout(tx, ty - 16, `QUÀ +${pts} & +1❤️`, '#fde047');
            } else {
              addCallout(
                tx,
                ty - 14,
                s.combo >= 3 ? `+${pts} (${s.combo}x!)` : `+${pts}`,
                '#ffffff'
              );
            }
            spawnParticles(tx, ty, '#ffffff', 14);
            bakeryAudio.playChime();
          } else {
            s.combo = 0;
            spawnParticles(hitX, hitY, '#cbd5e1', 7);
          }
        }
      }

      // 5. Update incoming enemy snowballs
      for (let i = s.enemyBalls.length - 1; i >= 0; i -= 1) {
        const eb = s.enemyBalls[i];
        eb.progress += dtMs / eb.durationMs;
        const arc = Math.sin(eb.progress * Math.PI) * 55;
        eb.x = eb.startX + (eb.targetX - eb.startX) * eb.progress;
        eb.y = eb.startY + (eb.targetY - eb.startY) * eb.progress - arc;
        eb.radius = 12 + eb.progress * 18;

        if (eb.progress >= 1) {
          s.enemyBalls.splice(i, 1);
          s.hp = Math.max(0, s.hp - 1);
          s.combo = 0;
          s.screenShakeMs = 250;
          spawnParticles(eb.targetX, CANVAS_H - 36, '#fecaca', 18);
          addCallout(eb.targetX, CANVAS_H - 64, 'TRÚNG ĐÒN -1❤️', '#f87171');
          if (s.hp <= 0) {
            finalizeRound();
            return;
          }
        }
      }

      // 6. Update particles, callouts, ambient flakes
      for (let i = s.particles.length - 1; i >= 0; i -= 1) {
        const p = s.particles[i];
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.vy += 280 * dt;
        p.life -= dt;
        if (p.life <= 0) s.particles.splice(i, 1);
      }

      for (let i = s.callouts.length - 1; i >= 0; i -= 1) {
        const c = s.callouts[i];
        c.y -= 36 * dt;
        c.life -= dt;
        if (c.life <= 0) s.callouts.splice(i, 1);
      }

      for (const fl of s.ambientSnow) {
        fl.x += fl.vx * dt;
        fl.y += fl.vy * dt;
        if (fl.y > CANVAS_H) {
          fl.y = -4;
          fl.x = Math.random() * CANVAS_W;
        }
        if (fl.x < 0) fl.x = CANVAS_W;
        if (fl.x > CANVAS_W) fl.x = 0;
      }

      // 7. Render frame
      const canvas = canvasRef.current;
      const ctx = canvas?.getContext('2d');
      if (ctx) {
        ctx.save();
        if (s.screenShakeMs > 0) {
          const mag = (s.screenShakeMs / 250) * 6;
          ctx.translate((Math.random() - 0.5) * mag * 2, (Math.random() - 0.5) * mag * 2);
        }

        // Backdrop image + fallback twilight winter gradient
        const grad = ctx.createLinearGradient(0, 0, 0, CANVAS_H);
        grad.addColorStop(0, '#0f2547');
        grad.addColorStop(0.55, '#1d4473');
        grad.addColorStop(1, '#dbeafe');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

        if (bgImageRef.current && bgImageRef.current.complete) {
          ctx.globalAlpha = 0.86;
          ctx.drawImage(bgImageRef.current, 0, 0, CANVAS_W, CANVAS_H);
          ctx.globalAlpha = 1;
        }

        // Subtle atmospheric night-sky scrim for crisp target contrast
        const scrim = ctx.createLinearGradient(0, 0, 0, CANVAS_H);
        scrim.addColorStop(0, 'rgba(12, 24, 52, 0.36)');
        scrim.addColorStop(0.65, 'rgba(15, 32, 68, 0.14)');
        scrim.addColorStop(1, 'rgba(255, 255, 255, 0.25)');
        ctx.fillStyle = scrim;
        ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

        // Ambient snowflakes
        ctx.fillStyle = 'rgba(255,255,255,0.75)';
        for (const fl of s.ambientSnow) {
          ctx.beginPath();
          ctx.arc(fl.x, fl.y, fl.r, 0, Math.PI * 2);
          ctx.fill();
        }

        // Targets
        for (const t of s.targets) {
          const tx = t.x * CANVAS_W;
          const ty = t.y * CANVAS_H;
          const fade = Math.min(1, t.ttlMs / 400);
          ctx.save();
          ctx.globalAlpha = fade;

          // Snow mound pedestal
          ctx.fillStyle = 'rgba(240, 249, 255, 0.92)';
          ctx.beginPath();
          ctx.ellipse(tx, ty + t.radius * 0.72, t.radius * 0.95, 11, 0, 0, Math.PI * 2);
          ctx.fill();

          // Glow ring
          ctx.beginPath();
          ctx.arc(tx, ty, t.radius, 0, Math.PI * 2);
          ctx.fillStyle =
            t.kind === 'gift'
              ? 'rgba(250, 204, 21, 0.34)'
              : t.kind === 'reindeer'
                ? 'rgba(244, 63, 94, 0.28)'
                : 'rgba(186, 230, 253, 0.30)';
          ctx.fill();
          ctx.lineWidth = 2.5;
          ctx.strokeStyle = t.kind === 'gift' ? '#fde047' : '#ffffff';
          ctx.stroke();

          ctx.font = `${Math.round(t.radius * 1.15)}px sans-serif`;
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(t.emoji, tx, ty + 2);

          // Tiny TTL bar
          const pct = Math.max(0, t.ttlMs / t.maxTtlMs);
          ctx.fillStyle = 'rgba(15, 23, 42, 0.5)';
          ctx.fillRect(tx - 22, ty - t.radius - 10, 44, 4);
          ctx.fillStyle = t.kind === 'gift' ? '#facc15' : '#38bdf8';
          ctx.fillRect(tx - 22, ty - t.radius - 10, 44 * pct, 4);

          ctx.restore();
        }

        // Player foreground snow fort edge
        ctx.fillStyle = '#eff6ff';
        ctx.beginPath();
        ctx.moveTo(0, CANVAS_H);
        ctx.lineTo(0, CANVAS_H - 36);
        ctx.quadraticCurveTo(CANVAS_W * 0.25, CANVAS_H - 54, CANVAS_W * 0.5, CANVAS_H - 38);
        ctx.quadraticCurveTo(CANVAS_W * 0.75, CANVAS_H - 54, CANVAS_W, CANVAS_H - 36);
        ctx.lineTo(CANVAS_W, CANVAS_H);
        ctx.closePath();
        ctx.fill();

        // Player flying snowballs (curved arc + scale down into depth)
        for (const pb of s.playerBalls) {
          const p = Math.min(1, pb.progress);
          const arc = Math.sin(p * Math.PI) * 85;
          const x = pb.startX + (pb.targetX - pb.startX) * p;
          const y = pb.startY + (pb.targetY - pb.startY) * p - arc;
          const size = (pb.isMega ? 32 : 18) * (1.25 - p * 0.58);

          ctx.save();
          ctx.beginPath();
          ctx.arc(x, y, size, 0, Math.PI * 2);
          ctx.fillStyle = pb.isMega ? '#7dd3fc' : '#ffffff';
          ctx.shadowColor = pb.isMega ? '#38bdf8' : '#bae6fd';
          ctx.shadowBlur = pb.isMega ? 18 : 8;
          ctx.fill();
          ctx.lineWidth = 2;
          ctx.strokeStyle = pb.isMega ? '#fef08a' : '#bae6fd';
          ctx.stroke();
          ctx.restore();
        }

        // Incoming enemy snowballs (grow bigger & glow red warning ring so player taps to parry!)
        for (const eb of s.enemyBalls) {
          ctx.save();
          ctx.beginPath();
          ctx.arc(eb.x, eb.y, eb.radius + 7, 0, Math.PI * 2);
          ctx.strokeStyle = 'rgba(248, 113, 113, 0.85)';
          ctx.lineWidth = 2.5;
          ctx.stroke();

          ctx.beginPath();
          ctx.arc(eb.x, eb.y, eb.radius, 0, Math.PI * 2);
          ctx.fillStyle = '#f8fafc';
          ctx.fill();
          ctx.strokeStyle = '#ef4444';
          ctx.lineWidth = 2;
          ctx.stroke();
          ctx.restore();
        }

        // Particles
        for (const pt of s.particles) {
          ctx.save();
          ctx.globalAlpha = Math.max(0, pt.life / pt.maxLife);
          ctx.fillStyle = pt.color;
          ctx.beginPath();
          ctx.arc(pt.x, pt.y, pt.size, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }

        // Score callouts
        for (const c of s.callouts) {
          ctx.save();
          ctx.globalAlpha = Math.min(1, c.life * 1.4);
          ctx.font = 'bold 16px sans-serif';
          ctx.textAlign = 'center';
          ctx.lineWidth = 3;
          ctx.strokeStyle = 'rgba(15, 23, 42, 0.78)';
          ctx.strokeText(c.text, c.x, c.y);
          ctx.fillStyle = c.color;
          ctx.fillText(c.text, c.x, c.y);
          ctx.restore();
        }

        // Aim reticle
        ctx.save();
        ctx.strokeStyle = s.megaCharge >= 5 ? '#facc15' : 'rgba(255,255,255,0.9)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(s.pointerX, s.pointerY, s.megaCharge >= 5 ? 24 : 16, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();

        ctx.restore();
      }

      hudAccumulatorMs += dtMs;
      if (hudAccumulatorMs >= 90) {
        hudAccumulatorMs = 0;
        syncHudFromSim();
      }

      rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafRef.current);
  }, [finalizeRound, gameState, syncHudFromSim]);

  const mapEventToCanvas = (clientX: number, clientY: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: CANVAS_W * 0.5, y: CANVAS_H * 0.5 };
    const rect = canvas.getBoundingClientRect();
    const x = ((clientX - rect.left) / Math.max(1, rect.width)) * CANVAS_W;
    const y = ((clientY - rect.top) / Math.max(1, rect.height)) * CANVAS_H;
    return {
      x: Math.max(12, Math.min(CANVAS_W - 12, x)),
      y: Math.max(12, Math.min(CANVAS_H - 12, y)),
    };
  };

  const handleCanvasPointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const { x, y } = mapEventToCanvas(e.clientX, e.clientY);
    simRef.current.pointerX = x;
    simRef.current.pointerY = y;
    throwSnowballAt(x, y);
  };

  const handleCanvasPointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const { x, y } = mapEventToCanvas(e.clientX, e.clientY);
    simRef.current.pointerX = x;
    simRef.current.pointerY = y;
  };

  return (
    <div className="space-y-5">
      {!embedded && (
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={onBack}
            className="h-10 px-4 rounded-full border border-[var(--tbgm-border)] bg-white/85 dark:bg-black/35 text-xs sm:text-sm font-bold text-[var(--tbgm-text)] hover:border-sky-400 inline-flex items-center gap-1.5 cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Quay lại Góc Giải Trí</span>
          </button>
          <div className="flex items-center gap-3 text-xs font-bold font-mono-num text-[var(--tbgm-text)]">
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-sky-50 dark:bg-sky-950/50 border border-sky-200 dark:border-sky-800">
              <Trophy className="w-3.5 h-3.5 text-amber-500" />
              <span>Kỷ lục: {eventStats.snowballBestScore.toLocaleString('vi-VN')}đ</span>
            </span>
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-800">
              <Snowflake className="w-3.5 h-3.5 text-sky-500" />
              <span>{eventStats.snowflakes.toLocaleString('vi-VN')} Bông Tuyết</span>
            </span>
          </div>
        </div>
      )}

      <section className="bakery-card rounded-3xl overflow-hidden border-2 border-sky-300/90 dark:border-sky-800 shadow-lg">
        {gameState === 'TITLE_MENU' && (
          <div className="relative min-h-[440px] flex items-center justify-center p-6 sm:p-10">
            <img
              src={snowballArenaImg}
              alt="Đấu Trường Ném Bóng Tuyết Noel"
              referrerPolicy="no-referrer"
              className="absolute inset-0 w-full h-full object-cover"
            />
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-b from-slate-950/80 via-sky-950/75 to-slate-950/90"
            />
            <div className="relative z-10 max-w-2xl w-full text-center space-y-5 text-white">
              <div className="text-xs font-extrabold uppercase tracking-widest text-sky-300">
                Chuỗi Sự Kiện Giáng Sinh · Giới hạn đến hết 25/12/2026
              </div>
              <h2 className="font-display font-extrabold text-2xl sm:text-4xl leading-tight">
                ☃️ Đại Chiến Ném Bóng Tuyết Noel
              </h2>
              <p className="text-xs sm:text-sm text-sky-100/90 leading-relaxed max-w-xl mx-auto">
                Chạm hoặc click thẳng vào Người Tuyết, Yêu Tinh &amp; Tuần Lộc để ném bóng tuyết. Chạm vào quả cầu đỏ bay tới để chặn đòn, tích 5 combo phóng <strong>Bão Tuyết Mega-Ball</strong> quét sạch cả sân!
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-left">
                {DIFFICULTIES.map((diff) => {
                  const selected = difficultyId === diff.id;
                  return (
                    <button
                      key={diff.id}
                      type="button"
                      onClick={() => setDifficultyId(diff.id)}
                      className={`p-3.5 rounded-2xl border text-left transition-all cursor-pointer ${
                        selected
                          ? 'bg-sky-500/30 border-amber-300 shadow-md ring-2 ring-amber-300/60'
                          : 'bg-white/10 border-white/25 hover:bg-white/20'
                      }`}
                    >
                      <div className="text-xs font-extrabold text-white">{diff.label}</div>
                      <div className="text-[11px] text-sky-100/85 mt-1 leading-snug">{diff.desc}</div>
                    </button>
                  );
                })}
              </div>

              <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => startRound(difficultyId)}
                  className="h-12 px-8 rounded-full bg-gradient-to-r from-sky-400 via-cyan-400 to-amber-300 text-slate-950 font-extrabold text-sm sm:text-base shadow-lg hover:brightness-105 transition cursor-pointer inline-flex items-center gap-2"
                >
                  <Snowflake className="w-5 h-5" />
                  <span>Bắt Đầu Ném Tuyết ({difficultyMeta.label.split(' · ')[0]})</span>
                </button>
              </div>
            </div>
          </div>
        )}

        {gameState === 'PLAYING' && (
          <div className="p-4 sm:p-5 space-y-3 bg-slate-950 text-white">
            {/* Compact Live HUD */}
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 text-xs font-mono-num">
              <div className="px-3 py-2 rounded-xl bg-white/10 border border-white/15 flex items-center justify-between">
                <span className="text-sky-200">Điểm</span>
                <strong className="text-base text-amber-300">
                  {hud.score.toLocaleString('vi-VN')}
                </strong>
              </div>
              <div className="px-3 py-2 rounded-xl bg-white/10 border border-white/15 flex items-center justify-between">
                <span className="text-sky-200">Thời gian</span>
                <strong className="text-base text-white">{hud.timeLeftSec}s</strong>
              </div>
              <div className="px-3 py-2 rounded-xl bg-white/10 border border-white/15 flex items-center justify-between">
                <span className="text-sky-200 flex items-center gap-1">
                  <Heart className="w-3.5 h-3.5 text-rose-400" />
                  <span>Khiên</span>
                </span>
                <strong className="text-base text-rose-300">
                  {hud.hp}/{MAX_HP}
                </strong>
              </div>
              <div className="px-3 py-2 rounded-xl bg-white/10 border border-white/15 flex items-center justify-between">
                <span className="text-sky-200 flex items-center gap-1">
                  <Flame className="w-3.5 h-3.5 text-amber-400" />
                  <span>Combo</span>
                </span>
                <strong className="text-base text-emerald-300">{hud.combo}x</strong>
              </div>
              <div className="col-span-2 sm:col-span-1 px-3 py-2 rounded-xl bg-white/10 border border-white/15 flex items-center justify-between">
                <span className="text-sky-200 flex items-center gap-1">
                  <Zap className="w-3.5 h-3.5 text-cyan-300" />
                  <span>Mega</span>
                </span>
                <strong className={hud.megaCharge >= 5 ? 'text-amber-300' : 'text-cyan-200'}>
                  {hud.megaCharge >= 5 ? 'SẴN SÀNG!' : `${hud.megaCharge}/5`}
                </strong>
              </div>
            </div>

            {/* 2D Canvas Arena */}
            <div className="relative rounded-2xl overflow-hidden border border-sky-400/50 bg-slate-900 select-none">
              <canvas
                ref={canvasRef}
                width={CANVAS_W}
                height={CANVAS_H}
                onPointerDown={handleCanvasPointerDown}
                onPointerMove={handleCanvasPointerMove}
                className="w-full h-auto block touch-none cursor-crosshair"
              />
            </div>

            {/* Bottom Controls: Snowball magazine + Quick Reload + Quit */}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-sky-200">Tuyết dự trữ:</span>
                <div className="flex items-center gap-1 font-mono-num">
                  {Array.from({ length: MAX_AMMO }, (_, idx) => (
                    <span
                      key={idx}
                      className={`w-6 h-6 rounded-full inline-flex items-center justify-center text-xs border transition-all ${
                        idx < hud.ammo
                          ? 'bg-white text-sky-700 border-sky-300 shadow-xs'
                          : 'bg-white/10 text-white/30 border-white/15'
                      }`}
                    >
                      ❄️
                    </span>
                  ))}
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={reloadSnowAmmo}
                  className="h-9 px-4 rounded-xl bg-sky-500 hover:bg-sky-400 text-slate-950 font-extrabold text-xs inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Shield className="w-3.5 h-3.5" />
                  <span>Nạp Đầy Tuyết (R)</span>
                </button>
                <button
                  type="button"
                  onClick={() => finalizeRound()}
                  className="h-9 px-4 rounded-xl border border-white/25 bg-white/10 hover:bg-white/20 text-white font-bold text-xs cursor-pointer"
                >
                  Kết Thúc &amp; Nhận Thưởng
                </button>
              </div>
            </div>
          </div>
        )}

        {gameState === 'GAME_OVER' && (
          <div className="p-6 sm:p-8 text-center space-y-5 bg-gradient-to-b from-sky-50 to-white dark:from-slate-900 dark:to-slate-950">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-sky-100 dark:bg-sky-900/60 text-4xl">
              🏆
            </div>
            <div className="space-y-1">
              <div className="text-xs font-extrabold uppercase tracking-wider text-sky-600 dark:text-sky-300">
                Tổng Kết Trận Đấu Trường Tuyết
              </div>
              <h3 className="font-display font-extrabold text-2xl sm:text-3xl text-[var(--tbgm-text)] font-mono-num">
                {hud.score.toLocaleString('vi-VN')} Điểm
              </h3>
              <p className="text-xs sm:text-sm text-[var(--tbgm-muted)] font-mono-num">
                Trúng {hud.hits} mục tiêu · Chặn {hud.parries} đòn · Combo cao nhất {hud.bestCombo}x
              </p>
            </div>

            {lastRewards && (
              <div className="max-w-xl mx-auto p-4 rounded-2xl border border-sky-200 dark:border-sky-800 bg-white/90 dark:bg-black/35 space-y-3">
                <div className="text-xs font-bold text-[var(--tbgm-text)]">
                  Phần thưởng đã cộng trực tiếp vào Kho &amp; Sự Kiện Noel:
                </div>
                <div className="flex flex-wrap items-center justify-center gap-3 text-xs sm:text-sm font-mono-num font-bold">
                  <span className="inline-flex items-center gap-1">
                    <KonpeitoIcon size="sm" tier="A" />
                    <span>+{lastRewards.dreamTotal} Dream</span>
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <CandyIcon size="sm" />
                    <span>+{lastRewards.candyTotal} Candy</span>
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <StarIcon size="sm" />
                    <span>+{lastRewards.starTotal} Star</span>
                  </span>
                  <span className="text-amber-600 dark:text-amber-300">
                    +{lastRewards.expGained} EXP
                  </span>
                </div>
                <div className="flex flex-wrap items-center justify-center gap-3 text-xs font-mono-num font-extrabold text-sky-700 dark:text-sky-300 pt-1 border-t border-sky-100 dark:border-sky-900">
                  <span>🎄 +{lastRewards.pointsEarned} Điểm Sự Kiện 25/12</span>
                  <span>❄️ +{lastRewards.snowflakesEarned} Bông Tuyết Vàng</span>
                </div>
              </div>
            )}

            <div className="flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => startRound(difficultyId)}
                className="h-11 px-7 rounded-full bakery-btn-primary text-sm font-extrabold inline-flex items-center gap-2 cursor-pointer shadow-md"
              >
                <RotateCcw className="w-4 h-4" />
                <span>Chơi Lại Ngay</span>
              </button>
              <button
                type="button"
                onClick={() => setGameState('TITLE_MENU')}
                className="h-11 px-5 rounded-full border border-[var(--tbgm-border)] bg-white/85 dark:bg-black/30 text-sm font-bold text-[var(--tbgm-text)] inline-flex items-center gap-2 cursor-pointer"
              >
                <Sparkles className="w-4 h-4 text-sky-500" />
                <span>Đổi Độ Khó</span>
              </button>
            </div>
          </div>
        )}
      </section>
    </div>
  );
};
