import React, { useEffect, useMemo, useState } from 'react';
import { Dices, Music, RefreshCw, Sparkles, Wind } from 'lucide-react';
import {
  type ConcreteEntryAnimationMode,
  ENVELOPE_SWEET_MESSAGES,
  HOURGLASS_CLIP_PATHS,
  HOURGLASS_TIME_WHISPERS,
  MUSICBOX_MELODY_WHISPERS,
  paletteFromHex,
  pickRandomItem,
  rollUnlimitedPalette,
  SPIRIT_BLESSING_WISHES,
  type UnlimitedEntryPalette,
  WELCOME_ENTRY_ASSETS,
  WINDCHIME_SWEET_EFFECTS,
} from '../data/welcomeEntryAnimationsData';
import { bakeryAudio } from '../utils/helpers';
import { rollSealAutoColors, useSealAutoColors } from '../utils/sealAutoColor';
import { AoiHeartCrestAvatar } from './AoiHeartCrestAvatar';

interface WelcomeEntryAnimationStageProps {
  mode: ConcreteEntryAnimationMode;
  autoRandomColor: boolean;
  autoRandomWish: boolean;
  onToggleAutoRandomWish?: () => void;
  customColorHex?: string;
  fontCssFamily: string;
  // Props forwarded when classic 'seal' mode is chosen
  avatarUrl: string;
  frameId: string;
  displayName: string;
  gateCaption: string;
  knocking: boolean;
  onEnterShop: () => void;
}

interface FloatingParticle {
  id: number;
  leftPct: number;
  topPct: number;
  sizePx: number;
  delaySec: number;
  durationSec: number;
  driftX: number;
  symbolIdx: number;
}

const SWEET_PARTICLES: readonly FloatingParticle[] = [
  { id: 0, leftPct: 12, topPct: 20, sizePx: 18, delaySec: 0.0, durationSec: 3.4, driftX: -18, symbolIdx: 0 },
  { id: 1, leftPct: 84, topPct: 18, sizePx: 16, delaySec: 0.4, durationSec: 3.8, driftX: 20, symbolIdx: 1 },
  { id: 2, leftPct: 22, topPct: 72, sizePx: 15, delaySec: 0.9, durationSec: 3.2, driftX: -14, symbolIdx: 2 },
  { id: 3, leftPct: 78, topPct: 68, sizePx: 19, delaySec: 0.2, durationSec: 3.9, driftX: 16, symbolIdx: 0 },
  { id: 4, leftPct: 8, topPct: 48, sizePx: 14, delaySec: 1.3, durationSec: 3.5, driftX: -22, symbolIdx: 1 },
  { id: 5, leftPct: 90, topPct: 44, sizePx: 15, delaySec: 1.7, durationSec: 3.1, driftX: 22, symbolIdx: 2 },
  { id: 6, leftPct: 35, topPct: 12, sizePx: 14, delaySec: 0.6, durationSec: 3.7, driftX: -10, symbolIdx: 2 },
  { id: 7, leftPct: 64, topPct: 14, sizePx: 17, delaySec: 1.1, durationSec: 3.3, driftX: 12, symbolIdx: 0 },
];

// Ultra-fine luminous stardust grains drifting strictly INSIDE the glass waist & upper funnel
const INTERNAL_NECK_GRAINS = [
  { id: 0, cx: 167, r: 1.5, delaySec: 0.0, durationSec: 1.35 },
  { id: 1, cx: 165.4, r: 1.15, delaySec: 0.24, durationSec: 1.48 },
  { id: 2, cx: 168.5, r: 1.35, delaySec: 0.52, durationSec: 1.28 },
  { id: 3, cx: 166.6, r: 1.65, delaySec: 0.78, durationSec: 1.52 },
  { id: 4, cx: 167.8, r: 1.1, delaySec: 1.06, durationSec: 1.38 },
  { id: 5, cx: 166.1, r: 1.3, delaySec: 1.28, durationSec: 1.44 },
] as const;

const INTERNAL_UPPER_SPARKLES = [
  { id: 0, cx: 148, cy: 158, r: 1.5, delaySec: 0.0, durationSec: 2.5 },
  { id: 1, cx: 184, cy: 152, r: 1.3, delaySec: 0.65, durationSec: 2.8 },
  { id: 2, cx: 166, cy: 170, r: 1.6, delaySec: 1.25, durationSec: 2.3 },
  { id: 3, cx: 158, cy: 184, r: 1.2, delaySec: 1.85, durationSec: 2.6 },
  { id: 4, cx: 176, cy: 178, r: 1.4, delaySec: 2.2, durationSec: 2.4 },
] as const;

const REAL_PAINTED_DROPS = [
  { id: 0, delaySec: 0.0 },
  { id: 1, delaySec: 0.98 },
] as const;

export const WelcomeEntryAnimationStage: React.FC<WelcomeEntryAnimationStageProps> = ({
  mode,
  autoRandomColor,
  autoRandomWish,
  onToggleAutoRandomWish,
  customColorHex,
  fontCssFamily,
  avatarUrl,
  frameId,
  displayName,
  gateCaption,
  knocking,
  onEnterShop,
}) => {
  const autoColors = useSealAutoColors(autoRandomColor);

  // Manual color override tick (when user clicks "Đổi màu" directly on stage)
  const [manualPalette, setManualPalette] = useState<UnlimitedEntryPalette | null>(null);

  // Reset manual stage override when mode changes or user picks a new custom hex
  useEffect(() => {
    setManualPalette(null);
  }, [mode, customColorHex]);

  // Continuous unlimited rainbow drift for hourglass, windchime & carousel musicbox when autoRandomColor is ON
  const [liveHueOffset, setLiveHueOffset] = useState<number>(() => Math.floor(Math.random() * 360));
  useEffect(() => {
    if (
      !autoRandomColor ||
      (mode !== 'hourglass' && mode !== 'windchime' && mode !== 'musicbox')
    ) {
      return;
    }
    const id = window.setInterval(() => {
      if (typeof document !== 'undefined' && document.visibilityState === 'hidden') return;
      setLiveHueOffset((prev) => (prev + 30) % 360);
    }, 2600);
    return () => window.clearInterval(id);
  }, [autoRandomColor, mode]);

  // Resolve active unlimited palette
  const palette: UnlimitedEntryPalette = useMemo(() => {
    if (manualPalette) return manualPalette;
    if (autoRandomColor) {
      if (mode === 'hourglass' || mode === 'windchime' || mode === 'musicbox') {
        const baseHex = autoColors?.ringHex;
        const base = paletteFromHex(baseHex, mode);
        const shiftedHue = (base.hueDeg + liveHueOffset) % 360;
        const baseArtHue = mode === 'musicbox' ? 256 : mode === 'hourglass' ? 268 : 274;
        return {
          ...base,
          hueDeg: shiftedHue,
          hueShiftDeg: ((shiftedHue - baseArtHue + 540) % 360) - 180,
          primaryHex: `hsl(${shiftedHue}, 82%, 58%)`,
          secondaryHex: `hsl(${(shiftedHue + 54) % 360}, 86%, 62%)`,
          tertiaryHex: `hsl(${(shiftedHue + 308) % 360}, 84%, 64%)`,
          sandColors: [
            `hsl(${shiftedHue}, 90%, 62%)`,
            `hsl(${(shiftedHue + 54) % 360}, 92%, 64%)`,
            `hsl(${(shiftedHue + 124) % 360}, 88%, 60%)`,
            `hsl(${(shiftedHue + 204) % 360}, 92%, 63%)`,
            `hsl(${(shiftedHue + 288) % 360}, 90%, 66%)`,
          ],
        };
      }
      if (autoColors?.ringHex) {
        return paletteFromHex(autoColors.ringHex, mode);
      }
      return rollUnlimitedPalette(mode);
    }
    return paletteFromHex(customColorHex, mode);
  }, [manualPalette, autoRandomColor, autoColors?.ringHex, customColorHex, mode, liveHueOffset]);

  // 1. Envelope 3-phase real 3D opening state + 165+ random sweet messages
  // 'closed' -> 'opening' (wax sparkle + flap hinges open 175deg) -> 'open' (flap behind + letter slides UP out of pocket!)
  const [envelopePhase, setEnvelopePhase] = useState<'closed' | 'opening' | 'open'>('closed');
  const [flapBehind, setFlapBehind] = useState(false);
  const [envelopeMsgState, setEnvelopeMsgState] = useState(() =>
    pickRandomItem(ENVELOPE_SWEET_MESSAGES)
  );
  const [envelopeAnimKey, setEnvelopeAnimKey] = useState(0);

  useEffect(() => {
    if (mode !== 'envelope') return;
    setEnvelopePhase('closed');
    setFlapBehind(false);
    const tOpen = window.setTimeout(() => {
      setEnvelopePhase('opening');
    }, 460);
    const tSwapZ = window.setTimeout(() => {
      setFlapBehind(true);
    }, 780);
    const tRise = window.setTimeout(() => {
      setEnvelopePhase('open');
    }, 900);
    return () => {
      window.clearTimeout(tOpen);
      window.clearTimeout(tSwapZ);
      window.clearTimeout(tRise);
    };
  }, [mode, envelopeAnimKey]);

  // 2. Spirit pet random wish / blessing state
  const [spiritWishState, setSpiritWishState] = useState(() =>
    pickRandomItem(SPIRIT_BLESSING_WISHES)
  );
  const [spiritPulseKey, setSpiritPulseKey] = useState(0);

  // 3. Hourglass flip + whisper state
  const [hourglassWhisperState, setHourglassWhisperState] = useState(() =>
    pickRandomItem(HOURGLASS_TIME_WHISPERS)
  );
  const [hourglassFlipping, setHourglassFlipping] = useState(false);

  // 4. Wind chime random sweet effect state
  const [chimeEffectState, setChimeEffectState] = useState(() =>
    pickRandomItem(WINDCHIME_SWEET_EFFECTS)
  );
  const [chimeBurstKey, setChimeBurstKey] = useState(0);

  // 5. Carousel music box melody & wind-up state
  const [musicBoxState, setMusicBoxState] = useState(() =>
    pickRandomItem(MUSICBOX_MELODY_WHISPERS)
  );
  const [musicBoxBurstKey, setMusicBoxBurstKey] = useState(0);
  const [musicBoxWinding, setMusicBoxWinding] = useState(false);

  // Automatic random wish / sweet message rotation across all 5 animations
  useEffect(() => {
    if (!autoRandomWish || mode === 'seal') return;
    const intervalMs = mode === 'envelope' ? 7000 : 6200;
    const id = window.setInterval(() => {
      if (typeof document !== 'undefined' && document.visibilityState === 'hidden') return;
      if (mode === 'envelope') {
        setEnvelopeMsgState((prev) => pickRandomItem(ENVELOPE_SWEET_MESSAGES, prev.index));
      } else if (mode === 'spirit') {
        setSpiritWishState((prev) => pickRandomItem(SPIRIT_BLESSING_WISHES, prev.index));
        setSpiritPulseKey((k) => k + 1);
      } else if (mode === 'hourglass') {
        setHourglassWhisperState((prev) => pickRandomItem(HOURGLASS_TIME_WHISPERS, prev.index));
      } else if (mode === 'windchime') {
        setChimeEffectState((prev) => pickRandomItem(WINDCHIME_SWEET_EFFECTS, prev.index));
        setChimeBurstKey((k) => k + 1);
      } else if (mode === 'musicbox') {
        setMusicBoxState((prev) => pickRandomItem(MUSICBOX_MELODY_WHISPERS, prev.index));
        setMusicBoxBurstKey((k) => k + 1);
      }
    }, intervalMs);
    return () => window.clearInterval(id);
  }, [autoRandomWish, mode]);

  const handleRollColor = (e?: React.MouseEvent) => {
    e?.stopPropagation();
    const next = rollUnlimitedPalette(mode);
    setManualPalette(next);
    if (autoRandomColor) {
      rollSealAutoColors();
    }
  };

  const handleOpenNewLetter = (e?: React.MouseEvent) => {
    e?.stopPropagation();
    bakeryAudio.playBakeryBell('gate');
    setEnvelopeMsgState((prev) => pickRandomItem(ENVELOPE_SWEET_MESSAGES, prev.index));
    setManualPalette(rollUnlimitedPalette('envelope'));
    setEnvelopeAnimKey((k) => k + 1);
  };

  const handleNewSpiritWish = (e?: React.MouseEvent) => {
    e?.stopPropagation();
    bakeryAudio.playBakeryBell('gate');
    setSpiritWishState((prev) => pickRandomItem(SPIRIT_BLESSING_WISHES, prev.index));
    setManualPalette(rollUnlimitedPalette('spirit'));
    setSpiritPulseKey((k) => k + 1);
  };

  const handleFlipHourglass = (e?: React.MouseEvent) => {
    e?.stopPropagation();
    bakeryAudio.playBakeryBell('gate');
    setHourglassFlipping(true);
    setHourglassWhisperState((prev) => pickRandomItem(HOURGLASS_TIME_WHISPERS, prev.index));
    setManualPalette(rollUnlimitedPalette('hourglass'));
    window.setTimeout(() => setHourglassFlipping(false), 680);
  };

  const handleRingWindChime = (e?: React.MouseEvent) => {
    e?.stopPropagation();
    bakeryAudio.playBakeryBell('gate');
    setChimeEffectState((prev) => pickRandomItem(WINDCHIME_SWEET_EFFECTS, prev.index));
    setManualPalette(rollUnlimitedPalette('windchime'));
    setChimeBurstKey((k) => k + 1);
  };

  const handleWindMusicBox = (e?: React.MouseEvent) => {
    e?.stopPropagation();
    bakeryAudio.playBakeryBell('gate');
    setMusicBoxWinding(true);
    setMusicBoxState((prev) => pickRandomItem(MUSICBOX_MELODY_WHISPERS, prev.index));
    setManualPalette(rollUnlimitedPalette('musicbox'));
    setMusicBoxBurstKey((k) => k + 1);
    window.setTimeout(() => setMusicBoxWinding(false), 620);
  };

  // Classic Kuromi Seal Mode
  if (mode === 'seal') {
    return (
      <AoiHeartCrestAvatar
        avatarUrl={avatarUrl}
        frameId={frameId}
        displayName={displayName || 'Kuromi'}
        sealMotto={gateCaption}
        size="gate"
        showSeal
        sealInteractive
        sealKnocking={knocking}
        onSealClick={onEnterShop}
      />
    );
  }

  // ---------------------------------------------------------------------------
  // MODE 1: PHONG THƯ ĐỂ THẲNG TỰ ĐỘNG MỞ NẮP 3D + GIẤY THƯ TRỒI LÊN TỪ BÊN TRONG
  // ---------------------------------------------------------------------------
  if (mode === 'envelope') {
    const isFlapLifted = envelopePhase === 'opening' || envelopePhase === 'open';
    const isLetterOut = envelopePhase === 'open';
    const tintFilter = `hue-rotate(${palette.hueShiftDeg}deg) saturate(1.12)`;

    return (
      <div className="relative z-20 flex flex-col items-center w-full max-w-[390px] sm:max-w-[430px] mx-auto px-2 select-none">
        {/* 3D Straight Envelope Stage with Generous Top Headroom for Open Flap + Rising Letter */}
        <div className="relative w-full flex flex-col items-center pt-[124px] sm:pt-[142px] pb-2">
          {/* Lightweight GPU Radial Aura Glow Behind Envelope (zero blur filter cost) */}
          <div
            className="pointer-events-none absolute top-[54%] left-1/2 -translate-x-1/2 -translate-y-1/2 w-80 h-80 rounded-full opacity-60 transition-colors duration-700"
            style={{
              background: `radial-gradient(circle, ${palette.primaryHex}66 0%, ${palette.secondaryHex}28 42%, transparent 70%)`,
            }}
            aria-hidden="true"
          />

          {/* Interactive 3D Straight Envelope Assembly (aspect 560:368 = dead level rectangle!) */}
          <div
            key={`env-stage-${envelopeAnimKey}`}
            onClick={onEnterShop}
            role="button"
            tabIndex={0}
            aria-label="Mở phong thư ghé tiệm mua bánh"
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                onEnterShop();
              }
            }}
            className={`relative w-[290px] sm:w-[330px] aspect-[560/368] cursor-pointer focus:outline-none transition-transform duration-500 ${
              knocking ? 'scale-95' : 'hover:scale-[1.02]'
            }`}
            style={{
              perspective: '1050px',
              filter: `drop-shadow(0 16px 26px ${palette.primaryHex}4d)`,
            }}
          >
            {/* Ambient Twinkles Around Envelope */}
            <span
              className="pointer-events-none absolute -top-24 -left-3 text-lg tbgm-sweet-twinkle"
              style={{ color: palette.primaryHex }}
              aria-hidden="true"
            >
              ✦
            </span>
            <span
              className="pointer-events-none absolute -top-16 -right-3 text-base tbgm-sweet-twinkle"
              style={{ color: palette.secondaryHex, animationDelay: '0.55s' }}
              aria-hidden="true"
            >
              ✿
            </span>
            <span
              className="pointer-events-none absolute -bottom-2 -right-4 text-sm tbgm-sweet-twinkle"
              style={{ color: palette.tertiaryHex, animationDelay: '1.05s' }}
              aria-hidden="true"
            >
              ✦
            </span>

            {/* LAYER 1 (z-10): Inner Dark Envelope Back Cavity (visible once top flap lifts!) */}
            <div
              className="absolute left-[2.3%] right-[2.3%] top-[3.4%] bottom-[3.4%] rounded-[10px] border-2 border-[#1f1338] overflow-hidden"
              style={{
                zIndex: 10,
                background:
                  'linear-gradient(180deg, #2b1d4c 0%, #3d2a69 52%, #4a357d 100%)',
                filter: tintFilter,
                boxShadow: 'inset 0 12px 24px rgba(15, 7, 36, 0.55)',
              }}
              aria-hidden="true"
            />

            {/* LAYER 2 (z-30 while closed -> z-12 once flipped past 90deg): REAL 3D Hinged Top Flap with Cat Crest & Wax Seal */}
            <div
              className="absolute inset-0 pointer-events-none"
              style={{
                zIndex: flapBehind ? 12 : 30,
                transformOrigin: '50% 3.5%',
                transformStyle: 'preserve-3d',
                transform: isFlapLifted ? 'rotateX(174deg)' : 'rotateX(0deg)',
                transition: 'transform 760ms cubic-bezier(0.32, 0.92, 0.28, 1)',
              }}
              aria-hidden="true"
            >
              {/* Front side of the cat-face + paws + wax seal flap */}
              <img
                src={WELCOME_ENTRY_ASSETS.envelopeFlap}
                alt=""
                draggable={false}
                className="w-full h-full object-contain select-none"
                style={{
                  filter: tintFilter,
                  backfaceVisibility: 'hidden',
                }}
              />
              {/* Inner underside of the opened flap (visible when hinged up behind the letter) */}
              <div
                className="absolute left-[2.3%] right-[2.3%] top-[3.5%] h-[68%] rounded-b-[20px] border-2 border-[#231642]"
                style={{
                  background:
                    'linear-gradient(180deg, #4b3582 0%, #684ea8 65%, #7c61bd 100%)',
                  filter: tintFilter,
                  transform: 'rotateX(180deg)',
                  backfaceVisibility: 'hidden',
                  boxShadow: 'inset 0 -8px 18px rgba(24, 12, 54, 0.35)',
                }}
              />
            </div>

            {/* LAYER 3 (z-20): Stationary Letter Sheet Tucked INSIDE Pocket -> Physically Slides STRAIGHT UP Out! */}
            <div
              className="absolute left-[5.5%] right-[5.5%] bottom-[4%] overflow-hidden pointer-events-none"
              style={{
                zIndex: 20,
                // Clip strictly at the bottom of the envelope pocket while extending generous height above the top opening
                top: '-148px',
              }}
            >
              <div
                className="absolute left-0 right-0 bottom-0 px-1 pt-2 pb-14 transition-transform duration-[860ms] ease-[cubic-bezier(0.2,1.06,0.34,1)]"
                style={{
                  transform: isLetterOut ? 'translate3d(0, -14%, 0)' : 'translate3d(0, 92%, 0)',
                }}
              >
                {/* Cute Cream Lined Stationary Paper Sheet */}
                <div
                  className="relative w-full rounded-2xl border-2 px-3.5 sm:px-4 pt-3 pb-5 text-center shadow-[0_10px_28px_rgba(46,24,84,0.22)]"
                  style={{
                    backgroundColor: '#fffdf9',
                    backgroundImage: `linear-gradient(180deg, rgba(255,255,255,0.96) 0%, ${palette.softBgHex}f2 100%), repeating-linear-gradient(transparent, transparent 22px, ${palette.primaryHex}18 23px)`,
                    borderColor: `${palette.primaryHex}66`,
                  }}
                >
                  {/* Tiny Decorative Stationery Top Ribbon & Number Stamp */}
                  <div className="flex items-center justify-center gap-1.5 mb-1.5">
                    <span
                      className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-extrabold tracking-wider uppercase text-white shadow-xs transition-colors duration-500"
                      style={{
                        background: `linear-gradient(135deg, ${palette.primaryHex}, ${palette.secondaryHex})`,
                      }}
                    >
                      <Sparkles className="w-3 h-3" />
                      Thư Ngọt #{String(envelopeMsgState.index + 1).padStart(3, '0')} /{' '}
                      {ENVELOPE_SWEET_MESSAGES.length}
                    </span>
                  </div>

                  {/* Sweet Random Letter Content */}
                  <p
                    style={{ fontFamily: fontCssFamily, color: palette.deepTextHex }}
                    className="text-[12.5px] sm:text-[13.5px] font-bold leading-relaxed"
                  >
                    “{envelopeMsgState.item}”
                  </p>

                  {/* Tiny Signature Flourish at Bottom of Letter */}
                  <div
                    className="mt-1.5 text-[10px] font-bold tracking-widest uppercase opacity-75"
                    style={{ color: palette.primaryHex }}
                  >
                    ✦ Tiệm Bánh Giấc Mơ ✦
                  </div>
                </div>
              </div>
            </div>

            {/* LAYER 4 (z-25): Front Lower Envelope Pocket (sits IN FRONT of letter bottom so letter genuinely emerges from inside!) */}
            <img
              src={WELCOME_ENTRY_ASSETS.envelopePocket}
              alt=""
              draggable={false}
              aria-hidden="true"
              className="absolute inset-0 w-full h-full object-contain select-none pointer-events-none"
              style={{
                zIndex: 25,
                filter: tintFilter,
              }}
            />

            {/* Subtle Front Side Envelope Borders to Frame the Open Mouth Cleanly */}
            <div
              className="absolute left-[2.3%] right-[2.3%] top-[44%] bottom-[3.4%] rounded-b-[10px] pointer-events-none"
              style={{
                zIndex: 24,
                borderLeft: '2.5px solid #1f1338',
                borderRight: '2.5px solid #1f1338',
                borderBottom: '2.5px solid #1f1338',
                background:
                  'linear-gradient(180deg, rgba(94,70,152,0) 0%, rgba(94,70,152,0.22) 60%, rgba(72,50,124,0.75) 100%)',
                filter: tintFilter,
              }}
              aria-hidden="true"
            />
          </div>
        </div>

        {/* Mini Action Row: Replay Open Animation + Auto Random Wish Toggle + Unlimited Color */}
        <div className="flex flex-wrap items-center justify-center gap-1.5 mt-2 mb-1">
          <button
            type="button"
            onClick={handleOpenNewLetter}
            className="min-h-[34px] px-3 rounded-full bg-white/88 hover:bg-white border border-purple-200/90 text-[11px] font-extrabold text-[#3b1d68] inline-flex items-center gap-1.5 shadow-sm backdrop-blur-md cursor-pointer transition-transform active:scale-95"
          >
            <RefreshCw className="w-3.5 h-3.5" style={{ color: palette.primaryHex }} />
            <span>Mở thư khác</span>
          </button>
          {onToggleAutoRandomWish && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onToggleAutoRandomWish();
              }}
              className={`min-h-[34px] px-3 rounded-full border text-[11px] font-extrabold inline-flex items-center gap-1 shadow-sm backdrop-blur-md cursor-pointer transition-all active:scale-95 ${
                autoRandomWish
                  ? 'bg-[#6d28d9] border-purple-500 text-white'
                  : 'bg-white/88 hover:bg-white border-purple-200/90 text-[#3b1d68]'
              }`}
            >
              <Sparkles className="w-3 h-3" />
              <span>Tự đổi lời chúc: {autoRandomWish ? 'Bật' : 'Tắt'}</span>
            </button>
          )}
          <button
            type="button"
            onClick={handleRollColor}
            className="min-h-[34px] px-3 rounded-full bg-white/88 hover:bg-white border border-purple-200/90 text-[11px] font-extrabold text-[#3b1d68] inline-flex items-center gap-1.5 shadow-sm backdrop-blur-md cursor-pointer transition-transform active:scale-95"
          >
            <Dices className="w-3.5 h-3.5" style={{ color: palette.secondaryHex }} />
            <span>Đổi màu</span>
          </button>
        </div>
      </div>
    );
  }

  // ---------------------------------------------------------------------------
  // MODE 2: LINH THÚ BAN ĐIỀU ƯỚC / LỜI CHÚC PHÚC RANDOM
  // ---------------------------------------------------------------------------
  if (mode === 'spirit') {
    const wish = spiritWishState.item;
    return (
      <div className="relative z-20 flex flex-col items-center w-full max-w-[390px] sm:max-w-[430px] mx-auto px-2 select-none">
        {/* Transparent Celestial Spirit Pet Hovering in Unlimited Aura */}
        <div className="relative flex items-center justify-center pt-1 pb-1">
          {/* Radiant Lightweight Halo (zero blur filter cost) */}
          <div
            className="pointer-events-none absolute w-72 h-72 sm:w-80 sm:h-80 rounded-full opacity-65 transition-colors duration-700"
            style={{
              background: `radial-gradient(circle, ${palette.primaryHex}77 0%, ${palette.secondaryHex}30 42%, transparent 70%)`,
            }}
            aria-hidden="true"
          />
          <div
            className="pointer-events-none absolute w-52 h-52 sm:w-60 sm:h-60 rounded-full border-2 border-dashed opacity-45 tbgm-orbit-slow transition-colors duration-700"
            style={{ borderColor: palette.primaryHex }}
            aria-hidden="true"
          />

          {/* Floating Wish Sparkle Motes */}
          {SWEET_PARTICLES.slice(0, 7).map((p) => (
            <span
              key={`spirit-mote-${spiritPulseKey}-${p.id}`}
              className="pointer-events-none absolute tbgm-sweet-drift font-bold"
              style={{
                left: `${p.leftPct}%`,
                top: `${p.topPct}%`,
                fontSize: `${p.sizePx - 2}px`,
                color: p.id % 2 === 0 ? palette.primaryHex : palette.secondaryHex,
                animationDelay: `${p.delaySec}s`,
                animationDuration: `${p.durationSec}s`,
                textShadow: `0 0 10px ${palette.primaryHex}99`,
              }}
              aria-hidden="true"
            >
              {p.id % 3 === 0 ? '✦' : p.id % 3 === 1 ? '☾' : '✧'}
            </span>
          ))}

          <button
            type="button"
            onClick={onEnterShop}
            aria-label="Nhận chúc phúc từ Linh Thú và ghé tiệm mua bánh"
            className={`relative z-10 cursor-pointer focus:outline-none transition-transform duration-500 ${
              knocking ? 'scale-95' : 'hover:scale-105'
            }`}
          >
            <img
              key={`spirit-img-${spiritPulseKey}`}
              src={WELCOME_ENTRY_ASSETS.spirit}
              alt="Linh thú ban điều ước ngọt ngào"
              draggable={false}
              className="w-[188px] sm:w-[220px] h-auto object-contain select-none tbgm-float-gentle transition-all duration-700"
              style={{
                filter: `hue-rotate(${palette.hueShiftDeg}deg) saturate(1.1) drop-shadow(0 12px 24px ${palette.primaryHex}66)`,
              }}
            />
          </button>
        </div>

        {/* Spirit Blessing Card */}
        <div
          key={`wish-${spiritPulseKey}`}
          onClick={onEnterShop}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              onEnterShop();
            }
          }}
          className="relative z-20 -mt-1 w-full max-w-[354px] rounded-2xl border px-4 py-3 text-center backdrop-blur-md cursor-pointer transition-all duration-500 tbgm-letter-rise"
          style={{
            background: `linear-gradient(155deg, rgba(255,255,255,0.95) 0%, ${palette.softBgHex}f0 100%)`,
            borderColor: `${palette.primaryHex}66`,
            boxShadow: `0 12px 32px ${palette.primaryHex}2e`,
          }}
        >
          <div className="flex items-center justify-center gap-1.5 mb-1 flex-wrap">
            <span
              className="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase tracking-wider text-white"
              style={{
                background: `linear-gradient(135deg, ${palette.primaryHex}, ${palette.secondaryHex})`,
              }}
            >
              ☾ {wish.auraTag}
            </span>
            <span
              className="text-xs font-extrabold"
              style={{ color: palette.deepTextHex, fontFamily: fontCssFamily }}
            >
              {wish.title}
            </span>
          </div>
          <p
            style={{ fontFamily: fontCssFamily, color: palette.deepTextHex }}
            className="text-[12.5px] sm:text-[13.5px] font-semibold leading-relaxed"
          >
            {wish.blessing}
          </p>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-1.5 mt-2 mb-1">
          <button
            type="button"
            onClick={handleNewSpiritWish}
            className="min-h-[34px] px-3 rounded-full bg-white/88 hover:bg-white border border-purple-200/90 text-[11px] font-extrabold text-[#3b1d68] inline-flex items-center gap-1.5 shadow-sm backdrop-blur-md cursor-pointer transition-transform active:scale-95"
          >
            <Sparkles className="w-3.5 h-3.5" style={{ color: palette.primaryHex }} />
            <span>Lời chúc khác</span>
          </button>
          {onToggleAutoRandomWish && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onToggleAutoRandomWish();
              }}
              className={`min-h-[34px] px-3 rounded-full border text-[11px] font-extrabold inline-flex items-center gap-1 shadow-sm backdrop-blur-md cursor-pointer transition-all active:scale-95 ${
                autoRandomWish
                  ? 'bg-[#6d28d9] border-purple-500 text-white'
                  : 'bg-white/88 hover:bg-white border-purple-200/90 text-[#3b1d68]'
              }`}
            >
              <Sparkles className="w-3 h-3" />
              <span>Tự đổi: {autoRandomWish ? 'Bật' : 'Tắt'}</span>
            </button>
          )}
          <button
            type="button"
            onClick={handleRollColor}
            className="min-h-[34px] px-3 rounded-full bg-white/88 hover:bg-white border border-purple-200/90 text-[11px] font-extrabold text-[#3b1d68] inline-flex items-center gap-1.5 shadow-sm backdrop-blur-md cursor-pointer transition-transform active:scale-95"
          >
            <Dices className="w-3.5 h-3.5" style={{ color: palette.secondaryHex }} />
            <span>Đổi màu</span>
          </button>
        </div>
      </div>
    );
  }

  // ---------------------------------------------------------------------------
  // MODE 3: ĐỒNG HỒ CÁT NGÂN HÀ — CÁT THẬT CHẢY BÊN TRONG KÍNH & ĐỔI MÀU VÔ HẠN
  // ---------------------------------------------------------------------------
  if (mode === 'hourglass') {
    return (
      <div className="relative z-20 flex flex-col items-center w-full max-w-[390px] sm:max-w-[430px] mx-auto px-2 select-none">
        <div className="relative flex items-center justify-center pt-1 pb-1">
          {/* Lightweight Soft Cosmic Aura Behind Hourglass */}
          <div
            className="pointer-events-none absolute w-72 h-72 sm:w-80 sm:h-80 rounded-full opacity-60 transition-colors duration-700"
            style={{
              background: `radial-gradient(circle, ${palette.primaryHex}60 0%, ${palette.secondaryHex}28 44%, transparent 70%)`,
            }}
            aria-hidden="true"
          />

          <button
            type="button"
            onClick={onEnterShop}
            aria-label="Chạm đồng hồ cát ngân hà đang chảy để ghé tiệm mua bánh"
            className={`relative z-10 cursor-pointer focus:outline-none transition-transform duration-700 ${
              hourglassFlipping ? 'rotate-180 scale-95' : knocking ? 'scale-95' : 'hover:scale-105'
            }`}
          >
            {/* Layered True-Interior Cosmic Hourglass: Galaxy drains inside upper bulb, real painted drop & fine stardust fall inside neck, lower galaxy rises inside lower bulb — ALL behind the crisp glass shell & moon reflection! */}
            <div className="tbgm-float-gentle">
              <div
                className="tbgm-hg-auto-flip"
                style={{
                  filter: `hue-rotate(${palette.hueShiftDeg}deg) saturate(1.16) drop-shadow(0 12px 22px ${palette.primaryHex}6e)`,
                }}
              >
                <svg
                  viewBox={`0 0 ${HOURGLASS_CLIP_PATHS.width} ${HOURGLASS_CLIP_PATHS.height}`}
                  className="w-[196px] sm:w-[228px] h-auto select-none block overflow-visible"
                  role="img"
                  aria-label="Đồng hồ cát ngân hà cát chảy bên trong kính đổi màu không giới hạn"
                >
                  <defs>
                    <clipPath id="tbgm-hg-upper-bulb-clip">
                      <path d={HOURGLASS_CLIP_PATHS.upperBulb} />
                    </clipPath>
                    <clipPath id="tbgm-hg-lower-bulb-clip">
                      <path d={HOURGLASS_CLIP_PATHS.lowerBulb} />
                    </clipPath>
                    <linearGradient id="tbgm-hg-silk-stream" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#d8b4fe" stopOpacity="0.82" />
                      <stop offset="55%" stopColor="#818cf8" stopOpacity="0.52" />
                      <stop offset="100%" stopColor="#6366f1" stopOpacity="0" />
                    </linearGradient>
                  </defs>

                  {/* LAYER 0: Translucent Luminous Empty Glass Backing */}
                  <image
                    href={WELCOME_ENTRY_ASSETS.hourglassGlassBack}
                    x="0"
                    y="0"
                    width="334"
                    height="479"
                  />

                  {/* LAYER 1: Real Painted Upper Galaxy Sand Draining Smoothly Downward Inside Upper Bulb */}
                  <g clipPath="url(#tbgm-hg-upper-bulb-clip)">
                    <image
                      href={WELCOME_ENTRY_ASSETS.hourglassUpperSand}
                      x="0"
                      y="0"
                      width="334"
                      height="479"
                      className="tbgm-hg-upper-drain"
                    />
                    {INTERNAL_UPPER_SPARKLES.map((sp) => (
                      <circle
                        key={`hg-up-sp-${sp.id}`}
                        cx={sp.cx}
                        cy={sp.cy}
                        r={sp.r}
                        fill="#f5f3ff"
                        className="tbgm-hg-upper-grain"
                        style={{
                          animationDelay: `${sp.delaySec}s`,
                          animationDuration: `${sp.durationSec}s`,
                        }}
                      />
                    ))}
                  </g>

                  {/* LAYER 2: Real Falling Painted Galaxy Droplet + Delicate Internal Stardust Stream + Rising Lower Galaxy Inside Lower Bulb */}
                  <g clipPath="url(#tbgm-hg-lower-bulb-clip)">
                    {/* Whisper-thin translucent stardust trickle inside the neck */}
                    <rect
                      x="166.1"
                      y="244"
                      width="1.8"
                      height="136"
                      rx="0.9"
                      fill="url(#tbgm-hg-silk-stream)"
                    />

                    {/* Fine sparkling sand-stardust grains trickling down inside glass */}
                    {INTERNAL_NECK_GRAINS.map((g) => (
                      <circle
                        key={`hg-grain-${g.id}`}
                        cx={g.cx}
                        cy={246}
                        r={g.r}
                        fill="#f5f3ff"
                        className="tbgm-hg-micro-grain"
                        style={{
                          animationDelay: `${g.delaySec}s`,
                          animationDuration: `${g.durationSec}s`,
                        }}
                      />
                    ))}

                    {/* Real Original Hand-Painted Galaxy Teardrop Detaching & Dripping Smoothly Inside Glass */}
                    {REAL_PAINTED_DROPS.map((d) => (
                      <image
                        key={`hg-drop-${d.id}`}
                        href={WELCOME_ENTRY_ASSETS.hourglassDrop}
                        x="152"
                        y="246"
                        width="30"
                        height="34"
                        className="tbgm-hg-real-drop"
                        style={{ animationDelay: `${d.delaySec}s` }}
                      />
                    ))}

                    {/* Real Painted Lower Galaxy Rising Smoothly Upward as Upper Bulb Drains */}
                    <image
                      href={WELCOME_ENTRY_ASSETS.hourglassLowerSand}
                      x="0"
                      y="0"
                      width="334"
                      height="479"
                      className="tbgm-hg-lower-fill"
                    />
                  </g>

                  {/* LAYER 3 (TOP): Crisp Glass Shell, Double Wall Outline, White Crescent Moon Reflection, Pillars & Spilling Galaxy Goo */}
                  <image
                    href={WELCOME_ENTRY_ASSETS.hourglassFrame}
                    x="0"
                    y="0"
                    width="334"
                    height="479"
                  />
                </svg>
              </div>
            </div>
          </button>
        </div>

        {/* Clean Whisper Card (no clunky color dots) */}
        <div
          onClick={onEnterShop}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              onEnterShop();
            }
          }}
          className="relative z-20 w-full max-w-[350px] rounded-2xl border px-4 py-2.5 text-center cursor-pointer transition-colors duration-500"
          style={{
            background: 'rgba(255,255,255,0.92)',
            borderColor: `${palette.primaryHex}66`,
            boxShadow: `0 10px 24px ${palette.primaryHex}26`,
          }}
        >
          <div className="flex items-center justify-center mb-1">
            <span
              className="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase tracking-wider text-white"
              style={{
                background: `linear-gradient(135deg, ${palette.primaryHex}, ${palette.secondaryHex})`,
              }}
            >
              ⏳ Đồng Hồ Cát Ngân Hà
            </span>
          </div>
          <p
            style={{ fontFamily: fontCssFamily, color: palette.deepTextHex }}
            className="text-[12.5px] sm:text-[13px] font-semibold leading-snug"
          >
            {hourglassWhisperState.item}
          </p>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-1.5 mt-2 mb-1">
          <button
            type="button"
            onClick={handleFlipHourglass}
            className="min-h-[34px] px-3 rounded-full bg-white/90 hover:bg-white border border-purple-200/90 text-[11px] font-extrabold text-[#3b1d68] inline-flex items-center gap-1.5 shadow-sm cursor-pointer transition-transform active:scale-95"
          >
            <RefreshCw className="w-3.5 h-3.5" style={{ color: palette.sandColors[0] }} />
            <span>Lật đồng hồ · Đổi màu</span>
          </button>
          {onToggleAutoRandomWish && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onToggleAutoRandomWish();
              }}
              className={`min-h-[34px] px-3 rounded-full border text-[11px] font-extrabold inline-flex items-center gap-1 shadow-sm cursor-pointer transition-colors active:scale-95 ${
                autoRandomWish
                  ? 'bg-[#6d28d9] border-purple-500 text-white'
                  : 'bg-white/90 hover:bg-white border-purple-200/90 text-[#3b1d68]'
              }`}
            >
              <Sparkles className="w-3 h-3" />
              <span>Tự đổi: {autoRandomWish ? 'Bật' : 'Tắt'}</span>
            </button>
          )}
        </div>
      </div>
    );
  }

  // ---------------------------------------------------------------------------
  // MODE 4: HỘP NHẠC ĐU QUAY SAO BĂNG — ĐỔI MÀU VÔ HẠN & NỐT NHẠC BAY LUNG LINH
  // ---------------------------------------------------------------------------
  if (mode === 'musicbox') {
    const melody = musicBoxState.item;
    return (
      <div className="relative z-20 flex flex-col items-center w-full max-w-[390px] sm:max-w-[430px] mx-auto px-2 select-none">
        <div className="relative flex items-center justify-center pt-1 pb-1 w-full">
          {/* Lightweight Chromatic Starlight Halo Behind Carousel */}
          <div
            className="pointer-events-none absolute w-72 h-72 sm:w-80 sm:h-80 rounded-full opacity-65 transition-colors duration-700"
            style={{
              background: `radial-gradient(circle, ${palette.primaryHex}6b 0%, ${palette.secondaryHex}30 42%, transparent 70%)`,
            }}
            aria-hidden="true"
          />
          <div
            className="pointer-events-none absolute w-56 h-56 sm:w-64 sm:h-64 rounded-full border-2 border-dashed opacity-45 tbgm-orbit-slow"
            style={{ borderColor: palette.secondaryHex }}
            aria-hidden="true"
          />

          {/* Floating Unlimited-Color Musical Notes & Sparkling Stars */}
          <div
            key={`mb-notes-${musicBoxBurstKey}`}
            className="pointer-events-none absolute inset-0 overflow-visible"
            aria-hidden="true"
          >
            {SWEET_PARTICLES.map((p) => {
              const sym = melody.notes[p.symbolIdx % melody.notes.length];
              const tint = palette.sandColors[p.id % palette.sandColors.length];
              return (
                <span
                  key={`mb-p-${p.id}`}
                  className="absolute tbgm-sweet-drift select-none font-bold"
                  style={{
                    left: `${p.leftPct}%`,
                    top: `${p.topPct}%`,
                    fontSize: `${p.sizePx}px`,
                    color: tint,
                    animationDelay: `${p.delaySec}s`,
                    animationDuration: `${p.durationSec}s`,
                  }}
                >
                  {sym}
                </span>
              );
            })}
          </div>

          <button
            type="button"
            onClick={onEnterShop}
            aria-label="Chạm hộp nhạc đu quay để ghé tiệm mua bánh"
            className={`relative z-10 cursor-pointer focus:outline-none transition-transform duration-500 ${
              musicBoxWinding
                ? 'scale-105 rotate-6'
                : knocking
                  ? 'scale-95'
                  : 'hover:scale-105'
            }`}
          >
            <img
              src={WELCOME_ENTRY_ASSETS.musicbox}
              alt="Hộp nhạc đu quay đổi màu không giới hạn"
              draggable={false}
              decoding="async"
              className="w-[206px] sm:w-[238px] h-auto object-contain select-none tbgm-carousel-waltz"
              style={{
                filter: `hue-rotate(${palette.hueShiftDeg}deg) saturate(1.16) drop-shadow(0 12px 22px ${palette.primaryHex}77)`,
              }}
            />
          </button>
        </div>

        {/* Carousel Melody Whisper Card */}
        <div
          key={`mb-card-${musicBoxBurstKey}`}
          onClick={onEnterShop}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              onEnterShop();
            }
          }}
          className="relative z-20 w-full max-w-[350px] rounded-2xl border px-4 py-2.5 text-center cursor-pointer transition-colors duration-500"
          style={{
            background: `linear-gradient(155deg, rgba(255,255,255,0.95) 0%, ${palette.softBgHex}f0 100%)`,
            borderColor: `${palette.primaryHex}66`,
            boxShadow: `0 10px 24px ${palette.primaryHex}2b`,
          }}
        >
          <div className="flex items-center justify-center gap-1.5 mb-1">
            <span
              className="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase tracking-wider text-white transition-colors duration-700"
              style={{
                background: `linear-gradient(135deg, ${palette.primaryHex}, ${palette.secondaryHex})`,
              }}
            >
              🎠 {melody.title}
            </span>
          </div>
          <p
            style={{ fontFamily: fontCssFamily, color: palette.deepTextHex }}
            className="text-[12.5px] sm:text-[13px] font-semibold leading-snug"
          >
            {melody.whisper}
          </p>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-1.5 mt-2 mb-1">
          <button
            type="button"
            onClick={handleWindMusicBox}
            className="min-h-[34px] px-3 rounded-full bg-white/90 hover:bg-white border border-purple-200/90 text-[11px] font-extrabold text-[#3b1d68] inline-flex items-center gap-1.5 shadow-sm cursor-pointer transition-transform active:scale-95"
          >
            <Music className="w-3.5 h-3.5" style={{ color: palette.primaryHex }} />
            <span>Lên dây cót · Đổi màu</span>
          </button>
          {onToggleAutoRandomWish && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onToggleAutoRandomWish();
              }}
              className={`min-h-[34px] px-3 rounded-full border text-[11px] font-extrabold inline-flex items-center gap-1 shadow-sm cursor-pointer transition-colors active:scale-95 ${
                autoRandomWish
                  ? 'bg-[#6d28d9] border-purple-500 text-white'
                  : 'bg-white/90 hover:bg-white border-purple-200/90 text-[#3b1d68]'
              }`}
            >
              <Sparkles className="w-3 h-3" />
              <span>Tự đổi: {autoRandomWish ? 'Bật' : 'Tắt'}</span>
            </button>
          )}
          <button
            type="button"
            onClick={handleRollColor}
            className="min-h-[34px] px-3 rounded-full bg-white/90 hover:bg-white border border-purple-200/90 text-[11px] font-extrabold text-[#3b1d68] inline-flex items-center gap-1.5 shadow-sm cursor-pointer transition-transform active:scale-95"
          >
            <Dices className="w-3.5 h-3.5" style={{ color: palette.secondaryHex }} />
            <span>Đổi màu</span>
          </button>
        </div>
      </div>
    );
  }

  // ---------------------------------------------------------------------------
  // MODE 5: CHUÔNG GIÓ ĐỔI MÀU KHÔNG GIỚI HẠN + HIỆU ỨNG NGỌT NGÀO RANDOM
  // ---------------------------------------------------------------------------
  const chimeEffect = chimeEffectState.item;
  return (
    <div className="relative z-20 flex flex-col items-center w-full max-w-[390px] sm:max-w-[430px] mx-auto px-2 select-none">
      <div className="relative flex items-center justify-center pt-1 pb-1 w-full">
        {/* Lightweight Shifting Chromatic Halo Behind Wind Chime */}
        <div
          className="pointer-events-none absolute w-72 h-72 sm:w-80 sm:h-80 rounded-full opacity-65 transition-colors duration-700"
          style={{
            background: `radial-gradient(circle, ${palette.primaryHex}6b 0%, ${palette.secondaryHex}2c 42%, transparent 70%)`,
          }}
          aria-hidden="true"
        />

        {/* Random Sweet Particle Effects Swirling Around the Wind Chime */}
        <div
          key={`chime-particles-${chimeBurstKey}`}
          className="pointer-events-none absolute inset-0 overflow-visible"
          aria-hidden="true"
        >
          {SWEET_PARTICLES.map((p) => {
            const sym = chimeEffect.symbols[p.symbolIdx % chimeEffect.symbols.length];
            const tint = palette.sandColors[p.id % palette.sandColors.length];
            return (
              <span
                key={p.id}
                className="absolute tbgm-sweet-drift select-none"
                style={{
                  left: `${p.leftPct}%`,
                  top: `${p.topPct}%`,
                  fontSize: `${p.sizePx}px`,
                  color: tint,
                  animationDelay: `${p.delaySec}s`,
                  animationDuration: `${p.durationSec}s`,
                }}
              >
                {sym}
              </span>
            );
          })}
        </div>

        {/* Swaying Transparent Wind Chime */}
        <button
          type="button"
          onClick={onEnterShop}
          aria-label="Chạm chuông gió đổi màu để ghé tiệm mua bánh"
          className={`relative z-10 cursor-pointer focus:outline-none transition-transform duration-500 ${
            knocking ? 'scale-95' : 'hover:scale-105'
          }`}
        >
          <img
            src={WELCOME_ENTRY_ASSETS.windchime}
            alt="Chuông gió đổi màu không giới hạn"
            draggable={false}
            decoding="async"
            className="w-[192px] sm:w-[224px] h-auto object-contain select-none tbgm-windchime-sway"
            style={{
              filter: `hue-rotate(${palette.hueShiftDeg}deg) saturate(1.18) drop-shadow(0 12px 22px ${palette.primaryHex}66)`,
            }}
          />
        </button>
      </div>

      {/* Active Random Sweet Effect Badge + Whisper */}
      <div
        key={`chime-card-${chimeBurstKey}`}
        onClick={onEnterShop}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            onEnterShop();
          }
        }}
        className="relative z-20 w-full max-w-[350px] rounded-2xl border px-4 py-2.5 text-center cursor-pointer transition-colors duration-500"
        style={{
          background: `linear-gradient(155deg, rgba(255,255,255,0.95) 0%, ${palette.softBgHex}ee 100%)`,
          borderColor: `${palette.primaryHex}66`,
          boxShadow: `0 10px 24px ${palette.primaryHex}2b`,
        }}
      >
        <div className="flex items-center justify-center gap-1.5 mb-1">
          <span
            className="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase tracking-wider text-white transition-colors duration-700"
            style={{
              background: `linear-gradient(135deg, ${palette.primaryHex}, ${palette.secondaryHex})`,
            }}
          >
            {chimeEffect.symbols[0]} {chimeEffect.name}
          </span>
        </div>
        <p
          style={{ fontFamily: fontCssFamily, color: palette.deepTextHex }}
          className="text-[12.5px] sm:text-[13px] font-semibold leading-snug"
        >
          {chimeEffect.whisper}
        </p>
      </div>

      <div className="flex flex-wrap items-center justify-center gap-1.5 mt-2 mb-1">
        <button
          type="button"
          onClick={handleRingWindChime}
          className="min-h-[34px] px-3 rounded-full bg-white/90 hover:bg-white border border-purple-200/90 text-[11px] font-extrabold text-[#3b1d68] inline-flex items-center gap-1.5 shadow-sm cursor-pointer transition-transform active:scale-95"
        >
          <Wind className="w-3.5 h-3.5" style={{ color: palette.primaryHex }} />
          <span>Thổi gió · Hiệu ứng mới</span>
        </button>
        {onToggleAutoRandomWish && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onToggleAutoRandomWish();
            }}
            className={`min-h-[34px] px-3 rounded-full border text-[11px] font-extrabold inline-flex items-center gap-1 shadow-sm cursor-pointer transition-colors active:scale-95 ${
              autoRandomWish
                ? 'bg-[#6d28d9] border-purple-500 text-white'
                : 'bg-white/90 hover:bg-white border-purple-200/90 text-[#3b1d68]'
            }`}
          >
            <Sparkles className="w-3 h-3" />
            <span>Tự đổi: {autoRandomWish ? 'Bật' : 'Tắt'}</span>
          </button>
        )}
        <button
          type="button"
          onClick={handleRollColor}
          className="min-h-[34px] px-3 rounded-full bg-white/90 hover:bg-white border border-purple-200/90 text-[11px] font-extrabold text-[#3b1d68] inline-flex items-center gap-1.5 shadow-sm cursor-pointer transition-transform active:scale-95"
        >
          <Dices className="w-3.5 h-3.5" style={{ color: palette.secondaryHex }} />
          <span>Đổi màu</span>
        </button>
      </div>
    </div>
  );
};
