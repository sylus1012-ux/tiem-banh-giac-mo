import React, { useId } from 'react';
import { Lock } from 'lucide-react';
import type { TarotCardDef } from '../data/entertainmentData';

interface TarotCardVisualProps {
  card: TarotCardDef;
  locked?: boolean;
  size?: 'xs' | 'sm' | 'md' | 'lg';
  className?: string;
}

const SKY_PALETTES: Record<
  TarotCardDef['skyTone'],
  { top: string; mid: string; bottom: string; ink: string; darkSky: boolean }
> = {
  azure: {
    top: '#7fa8ca',
    mid: '#c7dce9',
    bottom: '#f4ecd8',
    ink: '#4d352a',
    darkSky: false,
  },
  twilight: {
    top: '#1b2e4b',
    mid: '#39557a',
    bottom: '#d7c9b8',
    ink: '#3f2c24',
    darkSky: true,
  },
  blush: {
    top: '#dca2b0',
    mid: '#f4d9df',
    bottom: '#fbf1de',
    ink: '#54352d',
    darkSky: false,
  },
  champagne: {
    top: '#dfc185',
    mid: '#f4e4bc',
    bottom: '#fbf6e7',
    ink: '#503828',
    darkSky: false,
  },
  celadon: {
    top: '#8bb8ad',
    mid: '#cbe2d8',
    bottom: '#f5efe0',
    ink: '#40342b',
    darkSky: false,
  },
  royal: {
    top: '#6e6597',
    mid: '#b9b0d8',
    bottom: '#f4ebde',
    ink: '#442f2a',
    darkSky: true,
  },
};

const DECK_ACCENTS: Record<
  TarotCardDef['deckId'],
  { primary: string; secondary: string; highlight: string; frame: string }
> = {
  'deck-candy': {
    primary: '#dc7c98',
    secondary: '#f2b880',
    highlight: '#8cc9c2',
    frame: '#8f5946',
  },
  'deck-gem': {
    primary: '#5b8ec9',
    secondary: '#93bce8',
    highlight: '#e6c873',
    frame: '#4b6f9e',
  },
  'deck-floral': {
    primary: '#ea4b89',
    secondary: '#ffd94a',
    highlight: '#ffd4e6',
    frame: '#9b2452',
  },
};

const SIZE_CLASSES: Record<NonNullable<TarotCardVisualProps['size']>, string> = {
  xs: 'w-14 rounded-lg',
  sm: 'w-20 rounded-xl',
  md: 'w-full max-w-[165px] rounded-xl',
  lg: 'w-52 sm:w-56 rounded-2xl',
};

export const TarotCardVisual: React.FC<TarotCardVisualProps> = ({
  card,
  locked = false,
  size = 'md',
  className = '',
}) => {
  const rawUid = useId();
  const uid = rawUid.replace(/[^a-zA-Z0-9_-]/g, '');
  const sky = SKY_PALETTES[card.skyTone] || SKY_PALETTES.azure;
  const accent = DECK_ACCENTS[card.deckId] || DECK_ACCENTS['deck-candy'];
  const isLegendary = card.rarity === 'Huyền Thoại';
  const isEpic = card.rarity === 'Sử Thi';

  // ============================================================================
  // STYLE 2: ĐÁ QUÝ — Celestial Blue Cinnamoroll Tarot
  // ============================================================================
  if (card.deckId === 'deck-gem') {
    if (locked) {
      return (
        <div
          className={`relative aspect-[5/8] select-none overflow-hidden bg-[#edf4fc] border border-[#7ea3ce] shadow-[0_6px_16px_-4px_rgba(45,84,132,0.25)] ${SIZE_CLASSES[size]} ${className}`}
        >
          <svg viewBox="0 0 200 320" className="w-full h-full block" aria-hidden="true">
            <defs>
              <linearGradient id={`gem-back-${uid}`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#9ec2e8" />
                <stop offset="55%" stopColor="#c5def6" />
                <stop offset="100%" stopColor="#89b1df" />
              </linearGradient>
            </defs>
            <rect x="0" y="0" width="200" height="320" rx="10" fill="#faf8f1" />
            <rect x="8" y="8" width="184" height="304" rx="7" fill={`url(#gem-back-${uid})`} stroke="#567db2" strokeWidth="1.4" />
            <rect x="14" y="14" width="172" height="292" rx="5" fill="none" stroke="#f7e3a1" strokeWidth="0.9" strokeDasharray="3 2" />

            {/* Starry Celestial Wreath */}
            <ellipse cx="100" cy="156" rx="64" ry="102" fill="none" stroke="#fff9e2" strokeWidth="1.2" opacity="0.85" />
            <circle cx="100" cy="148" r="38" fill="#fafcff" opacity="0.22" stroke="#fff7dc" strokeWidth="1" />

            {/* Cute Floppy-Eared Celestial Crest */}
            <g transform="translate(100, 144)">
              <ellipse cx="-24" cy="4" rx="14" ry="7" transform="rotate(-18 -24 4)" fill="#ffffff" stroke="#567db2" strokeWidth="1.1" />
              <ellipse cx="24" cy="4" rx="14" ry="7" transform="rotate(18 24 4)" fill="#ffffff" stroke="#567db2" strokeWidth="1.1" />
              <ellipse cx="0" cy="0" rx="18" ry="14" fill="#ffffff" stroke="#567db2" strokeWidth="1.1" />
              <path d="M-8,-12 L-5,-20 L0,-15 L5,-20 L8,-12 Z" fill="#f7d87c" stroke="#567db2" strokeWidth="0.9" />
              <path d="M-6,14 L6,18 M6,14 L-6,18" stroke="#79a9de" strokeWidth="2.4" strokeLinecap="round" />
            </g>

            {/* Sparkles */}
            <g fill="#fff8d6">
              <circle cx="40" cy="46" r="2" />
              <circle cx="160" cy="46" r="2" />
              <circle cx="40" cy="264" r="2" />
              <circle cx="160" cy="264" r="2" />
              <path d="M100,48 L102,54 L108,56 L102,58 L100,64 L98,58 L92,56 L98,54 Z" />
            </g>

            <text
              x="100"
              y="204"
              textAnchor="middle"
              fill="#264572"
              fontFamily="Georgia, 'Times New Roman', serif"
              fontSize="11.5"
              fontWeight="700"
              letterSpacing="1.6"
            >
              CELESTIAL TAROT
            </text>
            <text
              x="100"
              y="224"
              textAnchor="middle"
              fill="#3d6294"
              fontFamily="Georgia, 'Times New Roman', serif"
              fontSize="11"
              fontStyle="italic"
            >
              {card.romanNumeral}
            </text>
          </svg>

          <div className="absolute bottom-2.5 inset-x-0 flex items-center justify-center">
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#eef5fd]/95 border border-[#7fa3cf] text-[9px] font-bold text-[#2b4d7e]">
              <Lock className="w-2.5 h-2.5" />
              <span>#{card.cardNumber}</span>
            </span>
          </div>
        </div>
      );
    }

    const gemShade =
      card.skyTone === 'twilight' || card.skyTone === 'royal'
        ? { top: '#537bb5', mid: '#8cb3e2', bottom: '#d9ecfc' }
        : { top: '#79a7db', mid: '#b7d7f4', bottom: '#e8f4fd' };

    return (
      <div
        className={`relative aspect-[5/8] select-none overflow-hidden bg-[#faf8f1] border ${
          isLegendary
            ? 'border-[#d6ad56] ring-1 ring-[#f2d68a]'
            : isEpic
            ? 'border-[#648ec4]'
            : 'border-[#9fbce0]'
        } shadow-[0_8px_22px_-6px_rgba(40,76,126,0.28)] ${SIZE_CLASSES[size]} ${className}`}
      >
        <svg viewBox="0 0 200 320" className="w-full h-full block" role="img" aria-label={card.name}>
          <defs>
            <linearGradient id={`gem-sky-${uid}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={gemShade.top} />
              <stop offset="56%" stopColor={gemShade.mid} />
              <stop offset="100%" stopColor={gemShade.bottom} />
            </linearGradient>
            <linearGradient id={`gem-gold-${uid}`} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#f5df9c" />
              <stop offset="55%" stopColor="#d9b25e" />
              <stop offset="100%" stopColor="#b0883b" />
            </linearGradient>
            <clipPath id={`gem-clip-${uid}`}>
              <rect x="16" y="28" width="168" height="248" rx="6" />
            </clipPath>
          </defs>

          {/* Cream Outer Margin */}
          <rect x="0" y="0" width="200" height="320" rx="10" fill="#fbf9f2" />
          {/* Double Blue & Gold Filigree Border */}
          <rect x="7" y="7" width="186" height="306" rx="7" fill="none" stroke="#5a82b6" strokeWidth="1.5" />
          <rect x="11" y="11" width="178" height="298" rx="5" fill="none" stroke="#8fb3dd" strokeWidth="0.9" />

          {/* Corner Celestial Stars */}
          {[
            [18, 18],
            [182, 18],
            [18, 302],
            [182, 302],
          ].map(([cx, cy], idx) => (
            <g key={idx} transform={`translate(${cx}, ${cy})`}>
              <circle cx="0" cy="0" r="3.5" fill="#d9e8fa" stroke="#5a82b6" strokeWidth="0.8" />
              <circle cx="0" cy="0" r="1.4" fill="#e8c36b" />
            </g>
          ))}

          {/* Inner Pastel Sky-Blue Illustration Window */}
          <g clipPath={`url(#gem-clip-${uid})`}>
            <rect x="16" y="28" width="168" height="248" fill={`url(#gem-sky-${uid})`} />

            {/* Soft Puffy Clouds */}
            <g opacity="0.82" fill="#f7fbff">
              <ellipse cx="44" cy="96" rx="30" ry="12" />
              <ellipse cx="66" cy="100" rx="22" ry="9" />
              <ellipse cx="158" cy="102" rx="32" ry="13" />
              <ellipse cx="136" cy="108" rx="20" ry="9" />
              <ellipse cx="42" cy="240" rx="34" ry="14" />
              <ellipse cx="158" cy="242" rx="34" ry="14" />
            </g>

            {/* Golden Stars & Sparkles */}
            <g fill="#f9e69b">
              <circle cx="38" cy="54" r="1.6" />
              <circle cx="162" cy="54" r="1.6" />
              <circle cx="52" cy="70" r="1.2" />
              <circle cx="148" cy="72" r="1.2" />
              <path d="M40,126 L41.5,130 L45.5,131.5 L41.5,133 L40,137 L38.5,133 L34.5,131.5 L38.5,130 Z" />
              <path d="M160,124 L161.5,128 L165.5,129.5 L161.5,131 L160,135 L158.5,131 L154.5,129.5 L158.5,128 Z" />
            </g>

            {/* Scene Backdrops matching Cinnamoroll Tarot reference */}
            {(card.sceneType === 'canopy' || card.sceneType === 'arch' || card.sceneType === 'garden') && (
              <g>
                {/* Twin Classical Pillars like High Priestess */}
                <rect x="26" y="54" width="18" height="170" fill="#eef4fc" stroke="#5a82b6" strokeWidth="1" />
                <rect x="156" y="54" width="18" height="170" fill="#eef4fc" stroke="#5a82b6" strokeWidth="1" />
                <path d="M90,52 A14,14 0 1,0 112,72 A11,11 0 1,1 90,52 Z" fill="#fae28c" stroke="#997738" strokeWidth="0.7" />
              </g>
            )}

            {(card.sceneType === 'tower' || card.sceneType === 'chalice') && (
              <g>
                {/* Magician Altar Table with Chalice, Wand & Crystal */}
                <rect x="24" y="198" width="152" height="72" rx="4" fill="#6d99ce" stroke="#476c9c" strokeWidth="1.1" />
                <ellipse cx="48" cy="196" rx="11" ry="4" fill="#e8c873" stroke="#567db2" strokeWidth="0.9" />
                <path d="M41,176 L55,176 L51,192 L45,192 Z" fill={`url(#gem-gold-${uid})`} stroke="#476c9c" strokeWidth="0.9" />
                <circle cx="152" cy="192" r="10" fill={`url(#gem-gold-${uid})`} stroke="#476c9c" strokeWidth="0.9" />
              </g>
            )}

            {(card.sceneType === 'crown' || card.sceneType === 'wheel') && (
              <g>
                {/* Royal Sapphire Throne & Star Arch */}
                <path d="M58,216 L58,128 Q100,104 142,128 L142,216 Z" fill="#5e8cc4" stroke="#3c5e8e" strokeWidth="1.2" />
                <path d="M66,210 L66,136 Q100,116 134,136 L134,210 Z" fill="#89b5e6" stroke="#f2d688" strokeWidth="1" />
                <circle cx="100" cy="70" r="16" fill="none" stroke="#f7e29a" strokeWidth="1.6" strokeDasharray="3 2" />
              </g>
            )}

            {(card.sceneType === 'celestial' || card.sceneType === 'sunmoon' || card.sceneType === 'temperance') && (
              <g>
                {/* Infinity Halo / Sun Rays */}
                <path
                  d="M78,86 C78,76 92,76 100,86 C108,96 122,96 122,86 C122,76 108,76 100,86 C92,96 78,96 78,86 Z"
                  fill="none"
                  stroke="#fff6d1"
                  strokeWidth="2.5"
                />
                <circle cx="100" cy="158" r="56" fill="#ffffff" opacity="0.2" />
              </g>
            )}

            {/* Sparkling Gemstones floating by side */}
            <polygon points="34,212 42,202 50,212 42,224" fill="#9de3f5" stroke="#3f6ea6" strokeWidth="1" />
            <polygon points="150,212 158,202 166,212 158,224" fill="#b4c8ff" stroke="#3f6ea6" strokeWidth="1" />

            {/* CENTRAL FLOPPY-EARED CELESTIAL MASCOT (Cinnamoroll-inspired) */}
            <g transform="translate(100, 152)">
              {/* Soft Angel Wings for celestial / lovers / temperance */}
              {(card.sceneType === 'temperance' || card.sceneType === 'celestial' || card.sceneType === 'mirror') && (
                <g fill="#ffffff" stroke="#668ec2" strokeWidth="1">
                  <path d="M-24,8 Q-54,-6 -48,18 Q-36,24 -20,18 Z" />
                  <path d="M24,8 Q54,-6 48,18 Q36,24 20,18 Z" />
                </g>
              )}

              {/* Plump Sitting Body & Cloak */}
              <ellipse cx="0" cy="30" rx="22" ry="20" fill="#ffffff" stroke="#547cb2" strokeWidth="1.2" />
              <path d="M-20,24 Q0,18 20,24 L25,46 Q0,52 -25,46 Z" fill="#89b5e6" stroke="#476c9c" strokeWidth="1" opacity="0.88" />
              {/* Cute Paws */}
              <ellipse cx="-14" cy="30" rx="6" ry="5" fill="#ffffff" stroke="#547cb2" strokeWidth="1" />
              <ellipse cx="14" cy="30" rx="6" ry="5" fill="#ffffff" stroke="#547cb2" strokeWidth="1" />

              {/* Signature Long Floppy Ears */}
              <path d="M-22,-10 Q-58,-12 -58,8 Q-56,22 -30,12 Q-22,8 -20,2 Z" fill="#ffffff" stroke="#547cb2" strokeWidth="1.2" />
              <path d="M22,-10 Q58,-12 58,8 Q56,22 30,12 Q22,8 20,2 Z" fill="#ffffff" stroke="#547cb2" strokeWidth="1.2" />

              {/* Round Fluffy Head */}
              <ellipse cx="0" cy="-6" rx="26" ry="20" fill="#ffffff" stroke="#547cb2" strokeWidth="1.2" />
              {/* Rosy Cheeks */}
              <ellipse cx="-14" cy="-2" rx="4.5" ry="2.5" fill="#f7b7ca" opacity="0.85" />
              <ellipse cx="14" cy="-2" rx="4.5" ry="2.5" fill="#f7b7ca" opacity="0.85" />
              {/* Expressive Blue Eyes */}
              <ellipse cx="-9" cy="-7" rx="2.4" ry="3" fill="#2d5284" />
              <ellipse cx="9" cy="-7" rx="2.4" ry="3" fill="#2d5284" />
              <circle cx="-9.8" cy="-8.2" r="0.8" fill="#ffffff" />
              <circle cx="8.2" cy="-8.2" r="0.8" fill="#ffffff" />
              {/* Tiny 'w' Smile */}
              <path d="M-4,-2 Q-2,1 0,-1 Q2,1 4,-2" fill="none" stroke="#2d5284" strokeWidth="1.1" strokeLinecap="round" />

              {/* Sky-Blue Bow Tie */}
              <g transform="translate(0, 14)">
                <path d="M-9,-4 L0,0 L-9,4 Z" fill="#7aaae0" stroke="#3c5e8e" strokeWidth="0.9" />
                <path d="M9,-4 L0,0 L9,4 Z" fill="#7aaae0" stroke="#3c5e8e" strokeWidth="0.9" />
                <circle cx="0" cy="0" r="2.8" fill="#a8cef5" stroke="#3c5e8e" strokeWidth="0.9" />
              </g>

              {/* Top Hat / Crown / Flower Halo based on card sceneType */}
              {(card.sceneType === 'tower' || card.sceneType === 'chalice') && (
                <g transform="translate(0, -28)">
                  <ellipse cx="0" cy="6" rx="18" ry="4" fill="#4f7bb5" stroke="#2f4f7d" strokeWidth="1" />
                  <rect x="-11" y="-12" width="22" height="18" rx="3" fill="#5e8cc4" stroke="#2f4f7d" strokeWidth="1" />
                  <rect x="-11" y="0" width="22" height="4" fill="#9bc5f0" />
                  {/* Star Magic Wand */}
                  <line x1="-26" y1="54" x2="-32" y2="10" stroke="#9e763a" strokeWidth="2.2" strokeLinecap="round" />
                  <path d="M-32,0 L-30,7 L-23,9 L-30,11 L-32,18 L-34,11 L-41,9 L-34,7 Z" fill="#fae084" stroke="#8c672c" strokeWidth="0.8" />
                </g>
              )}

              {(card.sceneType === 'crown' || card.sceneType === 'wheel' || card.sceneType === 'arch') && (
                <g transform="translate(0, -28)">
                  <path d="M-13,6 L-10,-8 L-3,-1 L0,-11 L3,-1 L10,-8 L13,6 Z" fill={`url(#gem-gold-${uid})`} stroke="#7a5926" strokeWidth="1" />
                  <circle cx="0" cy="1" r="2.2" fill="#5fb4e5" />
                  {/* Heart Scepter */}
                  <line x1="26" y1="52" x2="30" y2="12" stroke="#567db2" strokeWidth="2.2" strokeLinecap="round" />
                  <circle cx="30" cy="9" r="5" fill="#79b3e8" stroke="#3c5e8e" strokeWidth="0.9" />
                </g>
              )}

              {(card.sceneType === 'canopy' || card.sceneType === 'fountain' || card.sceneType === 'mirror') && (
                <g transform="translate(0, -27)">
                  <path d="M-12,5 L-9,-6 L0,-2 L9,-6 L12,5 Z" fill="#eef6ff" stroke="#567db2" strokeWidth="1" />
                  <path d="M-3,-10 A6,6 0 1,0 5,-2 A5,5 0 1,1 -3,-10 Z" fill="#fae28c" stroke="#8c672c" strokeWidth="0.7" />
                  {/* Starry Spellbook in paw */}
                  <rect x="-26" y="24" width="16" height="20" rx="2" fill="#4f7bb5" stroke="#2c4975" strokeWidth="1" />
                  <circle cx="-18" cy="34" r="3" fill="#fae28c" />
                </g>
              )}

              {(card.sceneType === 'garden' || card.sceneType === 'sunmoon' || card.sceneType === 'temperance' || card.sceneType === 'celestial') && (
                <g transform="translate(0, -23)">
                  <circle cx="-12" cy="1" r="4" fill="#a8cef5" stroke="#547cb2" strokeWidth="0.8" />
                  <circle cx="-4" cy="-2" r="4.2" fill="#fff6d1" stroke="#547cb2" strokeWidth="0.8" />
                  <circle cx="4" cy="-2" r="4.2" fill="#a8cef5" stroke="#547cb2" strokeWidth="0.8" />
                  <circle cx="12" cy="1" r="4" fill="#fff6d1" stroke="#547cb2" strokeWidth="0.8" />
                </g>
              )}
            </g>

            {/* Foreground Gem Medallion */}
            <g transform="translate(100, 240)">
              <circle cx="0" cy="0" r="14" fill="#f7fbff" stroke="#5a82b6" strokeWidth="1.1" opacity="0.92" />
              <text x="0" y="5" textAnchor="middle" fontSize="14">
                {card.emoji}
              </text>
            </g>
          </g>

          {/* Inner Frame Outline */}
          <rect x="16" y="28" width="168" height="248" rx="6" fill="none" stroke="#5a82b6" strokeWidth="1.2" />

          {/* Top Oval Roman Numeral Medallion (matches I..IX in Cinnamoroll image) */}
          <ellipse cx="100" cy="24" rx="22" ry="12.5" fill="#fbf9f2" stroke="#5a82b6" strokeWidth="1.4" />
          <ellipse cx="100" cy="24" rx="18.5" ry="9.5" fill="#eaf3fc" stroke="#cfb06d" strokeWidth="0.8" />
          <text
            x="100"
            y="28"
            textAnchor="middle"
            fill="#23416e"
            fontFamily="Georgia, 'Times New Roman', serif"
            fontSize="11.5"
            fontWeight="700"
            letterSpacing="0.8"
          >
            {card.romanNumeral}
          </text>

          {/* Bottom Cream & Slate-Blue Ribbon Scroll Banner */}
          <path d="M20,278 L34,274 L34,298 L20,294 L24,286 Z" fill="#d9e7f7" stroke="#5a82b6" strokeWidth="1" />
          <path d="M180,278 L166,274 L166,298 L180,294 L176,286 Z" fill="#d9e7f7" stroke="#5a82b6" strokeWidth="1" />
          <rect x="30" y="272" width="140" height="26" rx="4" fill="#fbf9f2" stroke="#5a82b6" strokeWidth="1.2" />
          <rect x="33" y="275" width="134" height="20" rx="2.5" fill="none" stroke="#c8ab6c" strokeWidth="0.7" />
          <text
            x="100"
            y="289"
            textAnchor="middle"
            fill="#23416e"
            fontFamily="Georgia, 'Times New Roman', serif"
            fontSize="9.5"
            fontWeight="700"
            letterSpacing="0.6"
          >
            {card.frenchTitle}
          </text>
        </svg>
      </div>
    );
  }

  // ============================================================================
  // STYLE 3: HOA — Pink Sakura Star-Crest & Sun/Moon Cards (Cardcaptor style)
  // ============================================================================
  if (card.deckId === 'deck-floral') {
    if (locked) {
      return (
        <div
          className={`relative aspect-[5/8] select-none overflow-hidden bg-[#fbe4ee] border border-[#b03063] shadow-[0_6px_16px_-4px_rgba(160,38,88,0.28)] ${SIZE_CLASSES[size]} ${className}`}
        >
          <svg viewBox="0 0 200 320" className="w-full h-full block" aria-hidden="true">
            <defs>
              <linearGradient id={`sak-back-${uid}`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#ef5493" />
                <stop offset="50%" stopColor="#f58ab4" />
                <stop offset="100%" stopColor="#e54082" />
              </linearGradient>
            </defs>
            <rect x="0" y="0" width="200" height="320" rx="10" fill="#fbe4ee" />
            <rect x="6" y="6" width="188" height="308" rx="7" fill="none" stroke="#9e2454" strokeWidth="1.5" />
            <path d="M22,26 L178,26 L178,292 L22,292 Z" fill={`url(#sak-back-${uid})`} stroke="#9e2454" strokeWidth="1.4" />

            {/* Top Golden Star Seal */}
            <polygon
              points="100,8 106,20 120,20 109,28 113,41 100,33 87,41 91,28 80,20 94,20"
              fill="#ffe04d"
              stroke="#8f2049"
              strokeWidth="1.2"
            />
            {/* Side Sun & Crescent Moon */}
            <circle cx="19" cy="160" r="10" fill="#ffe04d" stroke="#8f2049" strokeWidth="1" />
            <path d="M185,150 A11,11 0 1,0 185,170 A8,8 0 1,1 185,150 Z" fill="#ffe04d" stroke="#8f2049" strokeWidth="1" />

            {/* Center Sakura Magic Circle */}
            <circle cx="100" cy="158" r="48" fill="none" stroke="#ffe5f0" strokeWidth="1.5" />
            <circle cx="100" cy="158" r="36" fill="none" stroke="#ffe04d" strokeWidth="1" strokeDasharray="4 3" />
            <polygon points="100,118 110,144 138,144 115,160 124,186 100,170 76,186 85,160 62,144 90,144" fill="#ffd8e8" opacity="0.7" stroke="#9e2454" strokeWidth="1" />

            <text
              x="100"
              y="228"
              textAnchor="middle"
              fill="#fff7fb"
              fontFamily="Georgia, 'Times New Roman', serif"
              fontSize="11.5"
              fontWeight="700"
              letterSpacing="1.6"
            >
              SAKURA CARD
            </text>
            <text
              x="100"
              y="248"
              textAnchor="middle"
              fill="#ffe6f0"
              fontFamily="Georgia, 'Times New Roman', serif"
              fontSize="10.5"
              fontStyle="italic"
            >
              {card.romanNumeral}
            </text>
          </svg>

          <div className="absolute bottom-2.5 inset-x-0 flex items-center justify-center">
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#ffeef5]/95 border border-[#c95384] text-[9px] font-bold text-[#8a1e49]">
              <Lock className="w-2.5 h-2.5" />
              <span>#{card.cardNumber}</span>
            </span>
          </div>
        </div>
      );
    }

    const kanji = card.kanjiCrest || '花';

    return (
      <div
        className={`relative aspect-[5/8] select-none overflow-hidden bg-[#fbe4ee] border ${
          isLegendary
            ? 'border-[#e8b838] ring-1 ring-[#ffe27a]'
            : isEpic
            ? 'border-[#c93d76]'
            : 'border-[#b8376b]'
        } shadow-[0_8px_22px_-6px_rgba(164,34,88,0.3)] ${SIZE_CLASSES[size]} ${className}`}
      >
        <svg viewBox="0 0 200 320" className="w-full h-full block" role="img" aria-label={card.name}>
          <defs>
            <linearGradient id={`sak-win-${uid}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#e43b7f" />
              <stop offset="48%" stopColor="#f47dae" />
              <stop offset="100%" stopColor="#e54486" />
            </linearGradient>
            <linearGradient id={`sak-silk-${uid}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#fff4f9" />
              <stop offset="100%" stopColor="#f9bdd7" />
            </linearGradient>
            <clipPath id={`sak-clip-${uid}`}>
              <path d="M24,26 L176,26 L176,282 L24,282 Z" />
            </clipPath>
          </defs>

          {/* Mottled Pastel Pink Outer Card Frame */}
          <rect x="0" y="0" width="200" height="320" rx="10" fill="#fbe6ef" />
          <rect x="6" y="6" width="188" height="308" rx="7" fill="none" stroke="#9b2452" strokeWidth="1.5" />

          {/* Tall Inner Vibrant Rose-Pink Window with Stepped/Notched Sakura Border */}
          <path
            d="M24,24 L176,24 L176,284 L24,284 Z"
            fill={`url(#sak-win-${uid})`}
            stroke="#9b2452"
            strokeWidth="1.6"
          />
          <path
            d="M29,29 L171,29 L171,279 L29,279 Z"
            fill="none"
            stroke="#ffd8e8"
            strokeWidth="0.9"
            opacity="0.7"
          />

          {/* Card Artwork Inside Pink Window */}
          <g clipPath={`url(#sak-clip-${uid})`}>
            {/* Soft vertical shimmer glow */}
            <ellipse cx="100" cy="150" rx="56" ry="96" fill="#ff9cc4" opacity="0.32" />

            {/* Floating Sakura Petals & Stars */}
            <g fill="#ffe9f3" opacity="0.88">
              <ellipse cx="46" cy="76" rx="4.5" ry="2.5" transform="rotate(-25 46 76)" />
              <ellipse cx="156" cy="88" rx="4.5" ry="2.5" transform="rotate(30 156 88)" />
              <ellipse cx="52" cy="214" rx="4" ry="2.2" transform="rotate(20 52 214)" />
              <ellipse cx="148" cy="222" rx="4" ry="2.2" transform="rotate(-35 148 222)" />
              <circle cx="44" cy="128" r="1.8" />
              <circle cx="158" cy="134" r="1.8" />
              <circle cx="62" cy="56" r="1.5" />
              <circle cx="138" cy="58" r="1.5" />
            </g>

            {/* SCENE-SPECIFIC ANIME PINK LINE-ART MOTIFS (matches THE FLOWER, THE WAVE, THE WINDY, THE SHIELD, etc.) */}
            {(card.sceneType === 'garden' || card.sceneType === 'crown' || card.sceneType === 'canopy') && (
              <g>
                {/* THE FLOWER Spirit — Twin spiral curls & giant blooming peony skirt */}
                <circle cx="78" cy="84" r="12" fill={`url(#sak-silk-${uid})`} stroke="#a52c5f" strokeWidth="1.1" />
                <circle cx="122" cy="84" r="12" fill={`url(#sak-silk-${uid})`} stroke="#a52c5f" strokeWidth="1.1" />
                <circle cx="100" cy="84" r="14" fill="#fff0f6" stroke="#a52c5f" strokeWidth="1.1" />
                <path d="M94,84 Q96,86 98,84 M102,84 Q104,86 106,84" fill="none" stroke="#a52c5f" strokeWidth="1" />
                {/* Slender bodice */}
                <path d="M88,104 L112,104 L106,138 L94,138 Z" fill={`url(#sak-silk-${uid})`} stroke="#a52c5f" strokeWidth="1.1" />
                {/* Giant Peony Blossom Skirt */}
                <g transform="translate(100, 186)">
                  <ellipse cx="-26" cy="-12" rx="22" ry="26" fill="#ffd9e9" stroke="#a52c5f" strokeWidth="1.1" />
                  <ellipse cx="26" cy="-12" rx="22" ry="26" fill="#ffd9e9" stroke="#a52c5f" strokeWidth="1.1" />
                  <ellipse cx="0" cy="-18" rx="26" ry="28" fill="#ffeef6" stroke="#a52c5f" strokeWidth="1.1" />
                  <ellipse cx="-18" cy="14" rx="24" ry="26" fill="#ffc8df" stroke="#a52c5f" strokeWidth="1.1" />
                  <ellipse cx="18" cy="14" rx="24" ry="26" fill="#ffc8df" stroke="#a52c5f" strokeWidth="1.1" />
                  <circle cx="0" cy="10" r="22" fill="#fff3f8" stroke="#a52c5f" strokeWidth="1.1" />
                  <circle cx="0" cy="10" r="9" fill="#ffafd0" stroke="#a52c5f" strokeWidth="0.9" />
                </g>
              </g>
            )}

            {(card.sceneType === 'fountain' || card.sceneType === 'temperance') && (
              <g>
                {/* THE WAVE / THE BUBBLES — Graceful flowing pink ribbon wave + shimmering pearls */}
                <path
                  d="M150,32 Q96,76 116,136 Q136,194 74,264 L38,264 Q94,196 74,136 Q56,78 112,32 Z"
                  fill={`url(#sak-silk-${uid})`}
                  stroke="#9d2759"
                  strokeWidth="1.2"
                />
                <path d="M128,42 Q82,84 96,138 Q112,190 58,256" fill="none" stroke="#c85386" strokeWidth="1" />
                <circle cx="66" cy="96" r="10" fill="#ffeef6" stroke="#9d2759" strokeWidth="1" />
                <circle cx="136" cy="186" r="12" fill="#ffeef6" stroke="#9d2759" strokeWidth="1" />
                <circle cx="148" cy="166" r="6" fill="#fff5f9" stroke="#9d2759" strokeWidth="0.9" />
              </g>
            )}

            {(card.sceneType === 'tower' || card.sceneType === 'arch') && (
              <g>
                {/* THE SHIELD — Angelic Winged Crest & Radiant Gem bound with silver chains */}
                <line x1="36" y1="54" x2="164" y2="230" stroke="#ffeef6" strokeWidth="2.5" strokeDasharray="4 2" />
                <line x1="164" y1="64" x2="36" y2="210" stroke="#ffeef6" strokeWidth="2.5" strokeDasharray="4 2" />
                <path
                  d="M72,118 Q100,90 132,76 Q142,116 124,158 Q116,192 100,236 Q80,192 72,118 Z"
                  fill={`url(#sak-silk-${uid})`}
                  stroke="#9b2452"
                  strokeWidth="1.3"
                />
                <path d="M100,118 Q128,96 154,68 Q152,106 130,136" fill="#ffd9e9" stroke="#9b2452" strokeWidth="1.1" />
                <circle cx="88" cy="144" r="11" fill="#ff8f5e" stroke="#8c2046" strokeWidth="1.1" />
                <circle cx="85" cy="141" r="3.5" fill="#fff2d6" opacity="0.8" />
              </g>
            )}

            {(card.sceneType === 'wheel' || card.sceneType === 'mirror') && (
              <g>
                {/* THE LOOP / THE FLOAT — Eternal Infinity Ribbon & Blossom Balloon */}
                <path
                  d="M100,148 C62,98 64,58 100,58 C136,58 138,98 100,148 C62,198 64,242 100,242 C136,242 138,198 100,148 Z"
                  fill="none"
                  stroke="#ffeef6"
                  strokeWidth="9"
                />
                <path
                  d="M100,148 C62,98 64,58 100,58 C136,58 138,98 100,148 C62,198 64,242 100,242 C136,242 138,198 100,148 Z"
                  fill="none"
                  stroke="#9b2452"
                  strokeWidth="1.4"
                />
                <circle cx="100" cy="148" r="18" fill="#ffd6e8" stroke="#9b2452" strokeWidth="1.2" />
              </g>
            )}

            {(card.sceneType === 'celestial' || card.sceneType === 'sunmoon' || card.sceneType === 'chalice') && (
              <g>
                {/* THE WINDY / THE SLEEP — Winged Fairy Spirit among twinkling stars */}
                <path d="M56,96 Q42,66 64,54 Q84,68 88,98 Z" fill="#ffeef6" stroke="#9b2452" strokeWidth="1.1" />
                <path d="M144,96 Q158,66 136,54 Q116,68 112,98 Z" fill="#ffeef6" stroke="#9b2452" strokeWidth="1.1" />
                <circle cx="100" cy="92" r="15" fill="#fff2f8" stroke="#9b245f" strokeWidth="1.1" />
                <path d="M84,114 Q100,104 116,114 L126,204 Q100,218 74,204 Z" fill={`url(#sak-silk-${uid})`} stroke="#9b2452" strokeWidth="1.2" />
                <path d="M88,128 L112,172 M112,128 L88,172" stroke="#c85386" strokeWidth="1.1" />
                {/* Magic Starbursts */}
                <path d="M56,174 L58,180 L64,182 L58,184 L56,190 L54,184 L48,182 L54,180 Z" fill="#fff2f8" />
                <path d="M144,166 L146,172 L152,174 L146,176 L144,182 L142,176 L136,174 L142,172 Z" fill="#fff2f8" />
              </g>
            )}

            {/* Delicate Card Emblem Pill */}
            <g transform="translate(100, 232)">
              <ellipse cx="0" cy="0" rx="18" ry="12" fill="#fff5fa" stroke="#9b2452" strokeWidth="1" opacity="0.92" />
              <text x="0" y="4.5" textAnchor="middle" fontSize="13">
                {card.emoji}
              </text>
            </g>
          </g>

          {/* Left Margin Midpoint: Half Golden-Yellow Sun with Rays */}
          <g transform="translate(24, 154)">
            <polygon points="-10,-16 0,-11 -7,-4" fill="#ffe04d" stroke="#8f2049" strokeWidth="0.8" />
            <polygon points="-14,0 -2,-5 -2,5" fill="#ffe04d" stroke="#8f2049" strokeWidth="0.8" />
            <polygon points="-10,16 0,11 -7,4" fill="#ffe04d" stroke="#8f2049" strokeWidth="0.8" />
            <path d="M0,-12 A12,12 0 0,1 0,12 Z" fill="#ffe04d" stroke="#8f2049" strokeWidth="1" />
          </g>

          {/* Right Margin Midpoint: Half Golden-Yellow Crescent Moon */}
          <g transform="translate(176, 154)">
            <path d="M4,-12 A12,12 0 1,0 4,12 A9,9 0 1,1 4,-12 Z" fill="#ffe04d" stroke="#8f2049" strokeWidth="1" />
          </g>

          {/* Top Center: Radiant Golden-Yellow 5-Point Star Crest with Kanji Seal */}
          <g transform="translate(100, 24)">
            <polygon
              points="0,-18 7,-7 22,-7 10,2 14,16 0,8 -14,16 -10,2 -22,-7 -7,-7"
              fill="#ffe04d"
              stroke="#8f2049"
              strokeWidth="1.2"
            />
            <text
              x="0"
              y="4"
              textAnchor="middle"
              fill="#5d1130"
              fontFamily="serif"
              fontSize="12"
              fontWeight="700"
            >
              {kanji}
            </text>
          </g>

          {/* Bottom Small Golden Star Emblem */}
          <polygon
            points="100,260 103,267 110,267 104,272 106,279 100,275 94,279 96,272 90,267 97,267"
            fill="#ffe04d"
            stroke="#8f2049"
            strokeWidth="1"
          />

          {/* Bottom Pink Ribbon Scroll Banner (matches THE FLOWER, THE WAVE, THE SHIELD...) */}
          <path d="M18,285 L34,280 L34,302 L18,298 L24,291 Z" fill="#d94881" stroke="#8f2049" strokeWidth="1" />
          <path d="M182,285 L166,280 L166,302 L182,298 L176,291 Z" fill="#d94881" stroke="#8f2049" strokeWidth="1" />
          <path
            d="M28,280 Q100,272 172,280 L170,304 Q100,296 30,304 Z"
            fill="#f27caa"
            stroke="#8f2049"
            strokeWidth="1.2"
          />
          <text
            x="100"
            y="293"
            textAnchor="middle"
            fill="#4d0d27"
            fontFamily="Georgia, 'Times New Roman', serif"
            fontSize="10.5"
            fontWeight="700"
            letterSpacing="0.8"
          >
            {card.frenchTitle}
          </text>
        </svg>
      </div>
    );
  }

  // ============================================================================
  // STYLE 1: KẸO NGỌT — Classic "Le Jardin du Roi Tarot" Rococo Parchment
  // ============================================================================
  if (locked) {
    return (
      <div
        className={`relative aspect-[5/8] select-none overflow-hidden bg-[#f8f2e4] border border-[#d6c5a3] shadow-[0_6px_16px_-4px_rgba(74,52,32,0.22)] ${SIZE_CLASSES[size]} ${className}`}
      >
        <svg viewBox="0 0 200 320" className="w-full h-full block" aria-hidden="true">
          <defs>
            <linearGradient id={`bg-back-${uid}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#fbf7ec" />
              <stop offset="100%" stopColor="#efe4cb" />
            </linearGradient>
          </defs>
          <rect x="0" y="0" width="200" height="320" rx="12" fill={`url(#bg-back-${uid})`} />
          <rect x="10" y="10" width="180" height="300" rx="8" fill="none" stroke="#b6935d" strokeWidth="1.5" />
          <rect x="15" y="15" width="170" height="290" rx="6" fill="none" stroke="#946b4c" strokeWidth="0.9" strokeDasharray="3 2" />

          <ellipse cx="100" cy="156" rx="68" ry="112" fill="#faf5e9" stroke="#b6935d" strokeWidth="1.4" />
          <ellipse cx="100" cy="156" rx="62" ry="105" fill="none" stroke="#8e654b" strokeWidth="0.8" />

          <g transform="translate(100, 46)">
            <path d="M-14,6 L-10,-6 L-3,0 L0,-9 L3,0 L10,-6 L14,6 Z" fill="#d7b26d" stroke="#7e593a" strokeWidth="1" />
            <circle cx="-26" cy="10" r="6" fill="#e598a6" stroke="#8e5858" strokeWidth="0.8" />
            <circle cx="26" cy="10" r="6" fill="#e598a6" stroke="#8e5858" strokeWidth="0.8" />
            <circle cx="-36" cy="18" r="4.5" fill="#eeb6bf" stroke="#8e5858" strokeWidth="0.7" />
            <circle cx="36" cy="18" r="4.5" fill="#eeb6bf" stroke="#8e5858" strokeWidth="0.7" />
            <path d="M-20,12 Q-12,6 -8,14" fill="none" stroke="#6f8f68" strokeWidth="1.2" />
            <path d="M20,12 Q12,6 8,14" fill="none" stroke="#6f8f68" strokeWidth="1.2" />
          </g>

          <g transform="translate(100, 266)">
            <circle cx="0" cy="0" r="6.5" fill="#e598a6" stroke="#8e5858" strokeWidth="0.8" />
            <circle cx="-13" cy="-3" r="5" fill="#f0b6c0" stroke="#8e5858" strokeWidth="0.7" />
            <circle cx="13" cy="-3" r="5" fill="#f0b6c0" stroke="#8e5858" strokeWidth="0.7" />
            <path d="M-24,-6 Q-10,5 0,2 Q10,5 24,-6" fill="none" stroke="#6f8f68" strokeWidth="1.2" />
          </g>

          <text x="100" y="134" textAnchor="middle" fill="#563c2d" fontFamily="Georgia, 'Times New Roman', serif" fontSize="14" fontWeight="700" letterSpacing="1.6">
            LE JARDIN
          </text>
          <text x="100" y="153" textAnchor="middle" fill="#563c2d" fontFamily="Georgia, 'Times New Roman', serif" fontSize="14" fontWeight="700" letterSpacing="1.6">
            DU ROI
          </text>
          <text x="100" y="172" textAnchor="middle" fill="#7a5741" fontFamily="Georgia, 'Times New Roman', serif" fontSize="12" fontWeight="600" letterSpacing="2.2">
            TAROT
          </text>

          <line x1="68" y1="184" x2="132" y2="184" stroke="#b6935d" strokeWidth="0.9" />
          <text x="100" y="206" textAnchor="middle" fill="#85634d" fontFamily="Georgia, 'Times New Roman', serif" fontSize="11" fontStyle="italic">
            {card.romanNumeral}
          </text>
        </svg>

        <div className="absolute bottom-2.5 inset-x-0 flex items-center justify-center">
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#f3e7ce]/90 border border-[#cbb387] text-[9px] font-bold text-[#6e4f3a]">
            <Lock className="w-2.5 h-2.5" />
            <span>#{card.cardNumber}</span>
          </span>
        </div>
      </div>
    );
  }

  return (
    <div
      className={`relative aspect-[5/8] select-none overflow-hidden bg-[#faf5e7] border ${
        isLegendary
          ? 'border-[#cfa452] ring-1 ring-[#e8c97e]/70'
          : isEpic
          ? 'border-[#b9859e]'
          : 'border-[#dcd0b6]'
      } shadow-[0_8px_22px_-6px_rgba(68,46,28,0.28)] ${SIZE_CLASSES[size]} ${className}`}
    >
      <svg viewBox="0 0 200 320" className="w-full h-full block" role="img" aria-label={card.name}>
        <defs>
          <linearGradient id={`paper-${uid}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#fcf8ee" />
            <stop offset="100%" stopColor="#f2e8d2" />
          </linearGradient>
          <linearGradient id={`sky-${uid}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={sky.top} />
            <stop offset="58%" stopColor={sky.mid} />
            <stop offset="100%" stopColor={sky.bottom} />
          </linearGradient>
          <linearGradient id={`gold-${uid}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#edd189" />
            <stop offset="50%" stopColor="#cca052" />
            <stop offset="100%" stopColor="#9d7332" />
          </linearGradient>
          <clipPath id={`art-clip-${uid}`}>
            <path d="M22,42 Q100,26 178,42 L178,274 Q100,284 22,274 Z" />
          </clipPath>
        </defs>

        <rect x="0" y="0" width="200" height="320" rx="10" fill={`url(#paper-${uid})`} />

        <rect
          x="10"
          y="10"
          width="180"
          height="300"
          rx="7"
          fill="none"
          stroke={isLegendary ? '#c39747' : accent.frame}
          strokeWidth="1.2"
          opacity="0.85"
        />
        <rect x="14" y="14" width="172" height="292" rx="5" fill="none" stroke="#b9966b" strokeWidth="0.65" />

        {[
          'translate(15,15)',
          'translate(185,15) scale(-1,1)',
          'translate(15,305) scale(1,-1)',
          'translate(185,305) scale(-1,-1)',
        ].map((tf, i) => (
          <g key={i} transform={tf} fill="none" stroke={accent.frame} strokeWidth="1.1">
            <path d="M2,16 Q2,2 16,2" />
            <path d="M4,10 Q9,4 14,9" />
            <circle cx="5" cy="5" r="1.6" fill={accent.primary} stroke="none" />
          </g>
        ))}

        <path d="M60,18 Q100,12 140,18 L134,36 Q100,30 66,36 Z" fill="#fbf5e4" stroke={accent.frame} strokeWidth="1.1" />
        <text
          x="100"
          y="30"
          textAnchor="middle"
          fill="#4a3125"
          fontFamily="Georgia, 'Times New Roman', serif"
          fontSize="12.5"
          fontWeight="700"
          letterSpacing="1.5"
        >
          {card.romanNumeral}
        </text>

        <g clipPath={`url(#art-clip-${uid})`}>
          <rect x="20" y="28" width="160" height="258" fill={`url(#sky-${uid})`} />

          <g opacity={sky.darkSky ? 0.35 : 0.72}>
            <ellipse cx="52" cy="74" rx="34" ry="13" fill="#fffdf8" />
            <ellipse cx="75" cy="79" rx="26" ry="11" fill="#fffaf0" />
            <ellipse cx="148" cy="84" rx="36" ry="12" fill="#fffdf8" />
            <ellipse cx="126" cy="90" rx="22" ry="9" fill="#fffaf0" />
          </g>

          {(sky.darkSky || card.sceneType === 'celestial' || card.sceneType === 'canopy' || isLegendary) && (
            <g fill="#f7e3a1" opacity="0.9">
              <circle cx="44" cy="54" r="1.4" />
              <circle cx="155" cy="58" r="1.6" />
              <circle cx="132" cy="48" r="1.1" />
              <circle cx="68" cy="50" r="1.1" />
              <path d="M100,52 L101.8,56 L106,57.5 L101.8,59 L100,63 L98.2,59 L94,57.5 L98.2,56 Z" />
            </g>
          )}

          <path d="M18,224 Q65,204 108,220 Q148,232 184,212 L184,284 L18,284 Z" fill="#cbd8c0" opacity="0.72" />
          <path d="M18,238 Q80,224 135,240 Q162,248 184,235 L184,284 L18,284 Z" fill="#d9cbb1" opacity="0.88" />

          {card.sceneType === 'tower' && (
            <g>
              <rect x="82" y="106" width="36" height="140" fill="#eee5d2" stroke="#6f5343" strokeWidth="1.2" />
              <line x1="90" y1="112" x2="90" y2="240" stroke="#bba890" strokeWidth="1" />
              <line x1="100" y1="112" x2="100" y2="240" stroke="#bba890" strokeWidth="1" />
              <line x1="110" y1="112" x2="110" y2="240" stroke="#bba890" strokeWidth="1" />
              <rect x="70" y="226" width="60" height="22" fill="#e2d5bd" stroke="#6f5343" strokeWidth="1.2" />
              <path d="M78,104 L85,84 L100,92 L115,84 L122,104 Z" fill={`url(#gold-${uid})`} stroke="#6f5343" strokeWidth="1.1" />
              <path d="M138,44 L106,84 L120,86 L92,126" fill="none" stroke="#f6d878" strokeWidth="3" strokeLinecap="round" />
              <path d="M138,44 L106,84 L120,86 L92,126" fill="none" stroke="#9e6d2c" strokeWidth="0.9" strokeLinecap="round" />
              <circle cx="58" cy="142" r="8" fill={accent.primary} stroke="#6f5343" strokeWidth="0.9" />
              <circle cx="144" cy="152" r="7" fill={accent.secondary} stroke="#6f5343" strokeWidth="0.9" />
            </g>
          )}

          {card.sceneType === 'wheel' && (
            <g>
              <circle cx="100" cy="164" r="46" fill="none" stroke={`url(#gold-${uid})`} strokeWidth="6" />
              <circle cx="100" cy="164" r="46" fill="none" stroke="#6f5343" strokeWidth="1" />
              <circle cx="100" cy="164" r="32" fill="none" stroke="#8a6845" strokeWidth="1" />
              {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
                <line
                  key={deg}
                  x1="100"
                  y1="164"
                  x2={100 + Math.cos((deg * Math.PI) / 180) * 44}
                  y2={164 + Math.sin((deg * Math.PI) / 180) * 44}
                  stroke="#9c7338"
                  strokeWidth="2"
                />
              ))}
              <circle cx="100" cy="164" r="11" fill={accent.primary} stroke="#6f5343" strokeWidth="1.2" />
              <path d="M86,114 L92,98 L100,106 L108,98 L114,114 Z" fill={`url(#gold-${uid})`} stroke="#6f5343" strokeWidth="1" />
              <path d="M46,164 Q36,144 50,132" fill="none" stroke={accent.secondary} strokeWidth="2.5" />
              <path d="M154,164 Q164,144 150,132" fill="none" stroke={accent.secondary} strokeWidth="2.5" />
            </g>
          )}

          {card.sceneType === 'temperance' && (
            <g>
              <circle cx="100" cy="196" r="24" fill="#f9e29c" opacity="0.85" />
              <path d="M62,138 Q42,110 56,92 Q74,104 82,130 Z" fill="#f7f1e3" stroke="#7d5c49" strokeWidth="1" />
              <path d="M138,138 Q158,110 144,92 Q126,104 118,130 Z" fill="#f7f1e3" stroke="#7d5c49" strokeWidth="1" />
              <path d="M84,132 Q100,122 116,132 L124,228 L76,228 Z" fill={accent.primary} opacity="0.85" stroke="#6f5343" strokeWidth="1.1" />
              <circle cx="100" cy="112" r="11" fill="#fbe7d8" stroke="#6f5343" strokeWidth="1" />
              <path d="M66,154 L78,154 L74,168 L70,168 Z" fill={`url(#gold-${uid})`} stroke="#6f5343" strokeWidth="0.9" />
              <path d="M122,182 L134,182 L130,196 L126,196 Z" fill={`url(#gold-${uid})`} stroke="#6f5343" strokeWidth="0.9" />
              <path d="M74,160 Q100,170 126,184" fill="none" stroke="#9be0e8" strokeWidth="3" strokeLinecap="round" />
            </g>
          )}

          {card.sceneType === 'canopy' && (
            <g>
              <path d="M36,64 Q100,48 164,64 L152,118 Q100,104 48,118 Z" fill="#213863" stroke="#c8a258" strokeWidth="1.4" />
              <path d="M48,118 Q74,108 100,118 Q126,108 152,118" fill="none" stroke="#e4c273" strokeWidth="2" />
              <circle cx="74" cy="84" r="2" fill="#f8e39b" />
              <circle cx="100" cy="76" r="2.5" fill="#f8e39b" />
              <circle cx="126" cy="86" r="2" fill="#f8e39b" />
              <rect x="52" y="198" width="96" height="36" rx="4" fill="#ece2cc" stroke="#6f5343" strokeWidth="1.2" />
              <circle cx="100" cy="168" r="20" fill={accent.primary} stroke="#6f5343" strokeWidth="1.1" />
              <circle cx="100" cy="168" r="12" fill="#fbf5e4" stroke="#c39747" strokeWidth="1" />
            </g>
          )}

          {card.sceneType === 'crown' && (
            <g>
              <ellipse cx="100" cy="212" rx="52" ry="18" fill={accent.primary} stroke="#6f5343" strokeWidth="1.2" />
              <path d="M62,174 L70,132 L88,154 L100,120 L112,154 L130,132 L138,174 Z" fill={`url(#gold-${uid})`} stroke="#6f5343" strokeWidth="1.2" />
              <rect x="60" y="174" width="80" height="14" rx="4" fill="#d9b25f" stroke="#6f5343" strokeWidth="1.1" />
              <circle cx="100" cy="181" r="4" fill={accent.secondary} />
              <circle cx="78" cy="181" r="3" fill={accent.highlight} />
              <circle cx="122" cy="181" r="3" fill={accent.highlight} />
              <path d="M52,116 Q100,90 148,116" fill="none" stroke={accent.highlight} strokeWidth="2" strokeDasharray="3 3" />
            </g>
          )}

          {card.sceneType === 'garden' && (
            <g>
              <path d="M50,236 L50,126 A50,50 0 0,1 150,126 L150,236" fill="none" stroke="#efe6d3" strokeWidth="12" />
              <path d="M50,236 L50,126 A50,50 0 0,1 150,126 L150,236" fill="none" stroke="#7c5e4c" strokeWidth="1.2" />
              <path d="M84,194 L116,194 L108,224 L92,224 Z" fill="#e8dcc4" stroke="#6f5343" strokeWidth="1.1" />
              <circle cx="100" cy="180" r="14" fill={accent.primary} stroke="#6f5343" strokeWidth="1" />
              <circle cx="88" cy="172" r="9" fill={accent.secondary} stroke="#6f5343" strokeWidth="0.9" />
              <circle cx="112" cy="172" r="9" fill={accent.highlight} stroke="#6f5343" strokeWidth="0.9" />
            </g>
          )}

          {card.sceneType === 'chalice' && (
            <g>
              {[0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330].map((a) => (
                <line
                  key={a}
                  x1="100"
                  y1="142"
                  x2={100 + Math.cos((a * Math.PI) / 180) * 58}
                  y2={142 + Math.sin((a * Math.PI) / 180) * 58}
                  stroke="#f4d887"
                  strokeWidth="1.8"
                  opacity="0.7"
                />
              ))}
              <path d="M72,126 L128,126 Q126,174 100,178 Q74,174 72,126 Z" fill={`url(#gold-${uid})`} stroke="#6f5343" strokeWidth="1.2" />
              <rect x="95" y="178" width="10" height="34" fill="#cfa452" stroke="#6f5343" strokeWidth="1" />
              <ellipse cx="100" cy="216" rx="26" ry="7" fill={`url(#gold-${uid})`} stroke="#6f5343" strokeWidth="1.1" />
              <circle cx="100" cy="144" r="11" fill={accent.primary} stroke="#6f5343" strokeWidth="1" />
            </g>
          )}

          {card.sceneType === 'celestial' && (
            <g>
              <circle cx="100" cy="154" r="48" fill="none" stroke={`url(#gold-${uid})`} strokeWidth="3" />
              <circle cx="100" cy="154" r="36" fill="none" stroke="#8b6b4a" strokeWidth="1.2" strokeDasharray="4 3" />
              <ellipse cx="100" cy="154" rx="48" ry="18" fill="none" stroke="#c8a156" strokeWidth="1.4" transform="rotate(-24 100 154)" />
              <ellipse cx="100" cy="154" rx="48" ry="18" fill="none" stroke="#c8a156" strokeWidth="1.4" transform="rotate(24 100 154)" />
              <circle cx="100" cy="154" r="16" fill={accent.primary} stroke="#6f5343" strokeWidth="1.1" />
            </g>
          )}

          {card.sceneType === 'mirror' && (
            <g>
              <ellipse cx="100" cy="158" rx="44" ry="62" fill={`url(#gold-${uid})`} stroke="#6f5343" strokeWidth="1.3" />
              <ellipse cx="100" cy="158" rx="35" ry="52" fill="#e5f1f6" stroke="#856548" strokeWidth="1" />
              <path d="M78,128 L122,172 M84,118 L126,160" stroke="#ffffff" strokeWidth="2.5" opacity="0.65" />
              <path d="M84,92 Q100,82 116,92 Q100,104 84,92 Z" fill={accent.primary} stroke="#6f5343" strokeWidth="0.9" />
            </g>
          )}

          {card.sceneType === 'fountain' && (
            <g>
              <ellipse cx="100" cy="224" rx="56" ry="14" fill="#ece2cc" stroke="#6f5343" strokeWidth="1.2" />
              <ellipse cx="100" cy="222" rx="46" ry="9" fill="#9fd3e3" />
              <rect x="92" y="154" width="16" height="68" fill="#e5d9c0" stroke="#6f5343" strokeWidth="1" />
              <ellipse cx="100" cy="162" rx="32" ry="9" fill="#ece2cc" stroke="#6f5343" strokeWidth="1.1" />
              <path d="M100,122 Q74,142 74,162 M100,122 Q126,142 126,162" fill="none" stroke="#9fd3e3" strokeWidth="3" />
              <path d="M72,166 Q60,192 64,220 M128,166 Q140,192 136,220" fill="none" stroke="#9fd3e3" strokeWidth="2.4" />
            </g>
          )}

          {card.sceneType === 'arch' && (
            <g>
              <path d="M40,236 L40,134 A60,60 0 0,1 160,134 L160,236 L138,236 L138,136 A38,38 0 0,0 62,136 L62,236 Z" fill="#efe6d3" stroke="#6f5343" strokeWidth="1.2" />
              <path d="M86,236 Q96,196 100,174 Q104,196 114,236 Z" fill="#f5deb0" stroke="#997950" strokeWidth="0.8" />
              <circle cx="100" cy="134" r="14" fill="#fae299" opacity="0.9" />
            </g>
          )}

          {card.sceneType === 'sunmoon' && (
            <g>
              <circle cx="100" cy="144" r="32" fill="#f7da82" stroke="#8f6736" strokeWidth="1.2" />
              {[0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330].map((a) => (
                <path
                  key={a}
                  d={`M ${100 + Math.cos((a * Math.PI) / 180) * 34} ${144 + Math.sin((a * Math.PI) / 180) * 34} L ${100 + Math.cos((a * Math.PI) / 180) * 52} ${144 + Math.sin((a * Math.PI) / 180) * 52}`}
                  stroke="#cf9e48"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                />
              ))}
              <path d="M92,126 A18,18 0 1,0 118,158 A14,14 0 1,1 92,126 Z" fill="#fbf6e7" stroke="#7c5b3e" strokeWidth="0.9" />
            </g>
          )}

          <g>
            <circle cx="42" cy="242" r="8" fill="#f49fb5" stroke="#6f5343" strokeWidth="0.8" />
            <circle cx="158" cy="242" r="8" fill="#9fd9d0" stroke="#6f5343" strokeWidth="0.8" />
            <path d="M36,242 L48,242" stroke="#fff" strokeWidth="1.5" />
            <path d="M152,242 L164,242" stroke="#fff" strokeWidth="1.5" />
          </g>

          <g transform="translate(100, 246)">
            <ellipse cx="0" cy="0" rx="22" ry="14" fill="#fbf6ea" stroke={accent.frame} strokeWidth="1" opacity="0.94" />
            <text x="0" y="5" textAnchor="middle" fontSize="15">
              {card.emoji}
            </text>
          </g>
        </g>

        <path d="M22,42 Q100,26 178,42 L178,274 Q100,284 22,274 Z" fill="none" stroke={accent.frame} strokeWidth="1.4" />

        <path d="M32,280 Q100,288 168,280 L164,302 Q100,308 36,302 Z" fill="#fbf5e4" stroke={accent.frame} strokeWidth="1.1" />
        <text
          x="100"
          y="296"
          textAnchor="middle"
          fill="#432c21"
          fontFamily="Georgia, 'Times New Roman', serif"
          fontSize="10.5"
          fontStyle="italic"
          fontWeight="600"
          letterSpacing="0.3"
        >
          {card.frenchTitle}
        </text>

        {(isLegendary || isEpic) && (
          <g fill={isLegendary ? '#d1a03b' : '#b27598'}>
            <circle cx="28" cy="26" r="2.2" />
            <circle cx="172" cy="26" r="2.2" />
          </g>
        )}
      </svg>
    </div>
  );
};
