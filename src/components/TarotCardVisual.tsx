import React, { useId } from 'react';
import { Lock } from 'lucide-react';
import type { TarotCardDef } from '../data/entertainmentData';

interface TarotCardVisualProps {
  card: TarotCardDef;
  locked?: boolean;
  size?: 'xs' | 'sm' | 'md' | 'lg';
  className?: string;
}

const SIZE_CLASSES: Record<NonNullable<TarotCardVisualProps['size']>, string> = {
  xs: 'w-14 rounded-lg',
  sm: 'w-20 rounded-xl',
  md: 'w-full max-w-[165px] rounded-xl',
  lg: 'w-52 sm:w-56 rounded-2xl',
};

function getRomanFontSize(text: string, base = 11.5): number {
  if (text.length <= 4) return base;
  if (text.length <= 6) return Math.max(8.5, base - 2);
  if (text.length <= 9) return Math.max(7.2, base - 3.6);
  return 6.6;
}

function getBannerFontSize(text: string, base = 9.5): number {
  if (text.length <= 14) return base;
  if (text.length <= 18) return Math.max(7.6, base - 1.3);
  if (text.length <= 22) return Math.max(6.8, base - 2.1);
  return 6.2;
}

function getDeckArtSrc(card: TarotCardDef): string {
  const num = Math.max(1, card.cardNumber || 1);
  if (card.deckId === 'deck-gem') {
    const idx = ((num - 1) % 9) + 1;
    return `/assets/tarot/gem-${idx}.jpg`;
  }
  if (card.deckId === 'deck-floral') {
    const idx = ((num - 1) % 12) + 1;
    return `/assets/tarot/floral-${idx}.jpg`;
  }
  const idx = ((num - 1) % 5) + 1;
  return `/assets/tarot/candy-${idx}.jpg`;
}

export const TarotCardVisual: React.FC<TarotCardVisualProps> = ({
  card,
  locked = false,
  size = 'md',
  className = '',
}) => {
  const rawUid = useId();
  const uid = rawUid.replace(/[^a-zA-Z0-9_-]/g, '');
  const isLegendary = card.rarity === 'Huyền Thoại';
  const isEpic = card.rarity === 'Sử Thi';
  const artSrc = getDeckArtSrc(card);

  // ============================================================================
  // STYLE 2: ĐÁ QUÝ — Celestial Blue Cinnamoroll Tarot (Authentic Sample Art)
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
            <ellipse cx="100" cy="156" rx="64" ry="102" fill="none" stroke="#fff9e2" strokeWidth="1.2" opacity="0.85" />
            <circle cx="100" cy="148" r="38" fill="#fafcff" opacity="0.22" stroke="#fff7dc" strokeWidth="1" />
            <g transform="translate(100, 144)">
              <ellipse cx="-24" cy="4" rx="14" ry="7" transform="rotate(-18 -24 4)" fill="#ffffff" stroke="#567db2" strokeWidth="1.1" />
              <ellipse cx="24" cy="4" rx="14" ry="7" transform="rotate(18 24 4)" fill="#ffffff" stroke="#567db2" strokeWidth="1.1" />
              <ellipse cx="0" cy="0" rx="18" ry="14" fill="#ffffff" stroke="#567db2" strokeWidth="1.1" />
              <path d="M-8,-12 L-5,-20 L0,-15 L5,-20 L8,-12 Z" fill="#f7d87c" stroke="#567db2" strokeWidth="0.9" />
              <path d="M-6,14 L6,18 M6,14 L-6,18" stroke="#79a9de" strokeWidth="2.4" strokeLinecap="round" />
            </g>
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
              fontSize={getRomanFontSize(card.romanNumeral, 11)}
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
        {/* Real Cinnamoroll Celestial Illustration Layer */}
        <div className="absolute left-[8%] right-[8%] top-[8.75%] bottom-[13.75%] overflow-hidden rounded-[4px] bg-[#9fc3ea]">
          <img
            src={artSrc}
            alt={card.name}
            loading="lazy"
            decoding="async"
            className="w-full h-full object-cover object-center"
          />
        </div>

        {/* Crisp Vector Outer Border, Top Numeral Oval & Bottom Banner */}
        <svg
          viewBox="0 0 200 320"
          className="relative z-10 w-full h-full block pointer-events-none"
          role="img"
          aria-label={card.name}
        >
          {/* Cream Outer Margin Frame */}
          <path
            fillRule="evenodd"
            d="M0,0 H200 V320 H0 Z M16,28 V276 H184 V28 Z"
            fill="#fbf9f2"
          />
          {/* Double Blue & Gold Filigree Border */}
          <rect x="7" y="7" width="186" height="306" rx="7" fill="none" stroke="#5a82b6" strokeWidth="1.5" />
          <rect x="11" y="11" width="178" height="298" rx="5" fill="none" stroke="#8fb3dd" strokeWidth="0.9" />
          <rect x="16" y="28" width="168" height="248" rx="4" fill="none" stroke="#5a82b6" strokeWidth="1.2" />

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

          {/* Top Oval Roman Numeral Medallion (seamlessly covers source oval) */}
          <ellipse cx="100" cy="30" rx="26" ry="15.5" fill="#fbf9f2" stroke="#5a82b6" strokeWidth="1.4" />
          <ellipse cx="100" cy="30" rx="22" ry="12" fill="#eaf3fc" stroke="#cfb06d" strokeWidth="0.8" />
          <text
            x="100"
            y="34"
            textAnchor="middle"
            fill="#23416e"
            fontFamily="Georgia, 'Times New Roman', serif"
            fontSize={getRomanFontSize(card.romanNumeral, 11.5)}
            fontWeight="700"
            letterSpacing="0.5"
          >
            {card.romanNumeral}
          </text>

          {/* Bottom Cream & Slate-Blue Ribbon Scroll Banner */}
          <path d="M18,278 L34,274 L34,298 L18,294 L24,286 Z" fill="#d9e7f7" stroke="#5a82b6" strokeWidth="1" />
          <path d="M182,278 L166,274 L166,298 L182,294 L176,286 Z" fill="#d9e7f7" stroke="#5a82b6" strokeWidth="1" />
          <rect x="28" y="272" width="144" height="26" rx="4" fill="#fbf9f2" stroke="#5a82b6" strokeWidth="1.2" />
          <rect x="31" y="275" width="138" height="20" rx="2.5" fill="none" stroke="#c8ab6c" strokeWidth="0.7" />
          <text
            x="100"
            y="288.5"
            textAnchor="middle"
            fill="#23416e"
            fontFamily="Georgia, 'Times New Roman', serif"
            fontSize={getBannerFontSize(card.frenchTitle, 9.2)}
            fontWeight="700"
            letterSpacing="0.4"
          >
            {card.frenchTitle}
          </text>
        </svg>
      </div>
    );
  }

  // ============================================================================
  // STYLE 3: HOA — Pink Sakura Star-Crest & Sun/Moon Cards (Authentic Sample Art)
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
            <polygon
              points="100,8 106,20 120,20 109,28 113,41 100,33 87,41 91,28 80,20 94,20"
              fill="#ffe04d"
              stroke="#8f2049"
              strokeWidth="1.2"
            />
            <circle cx="19" cy="160" r="10" fill="#ffe04d" stroke="#8f2049" strokeWidth="1" />
            <path d="M185,150 A11,11 0 1,0 185,170 A8,8 0 1,1 185,150 Z" fill="#ffe04d" stroke="#8f2049" strokeWidth="1" />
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
              fontSize={getRomanFontSize(card.romanNumeral, 10.5)}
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
        {/* Real Sakura Card Pink Illustration Layer */}
        <div className="absolute left-[11.5%] right-[11.5%] top-[8%] bottom-[11.5%] overflow-hidden bg-[#f26ba2]">
          <img
            src={artSrc}
            alt={card.name}
            loading="lazy"
            decoding="async"
            className="w-full h-full object-cover object-center"
          />
        </div>

        <svg
          viewBox="0 0 200 320"
          className="relative z-10 w-full h-full block pointer-events-none"
          role="img"
          aria-label={card.name}
        >
          {/* Mottled Pastel Pink Outer Card Frame Mask */}
          <path
            fillRule="evenodd"
            d="M0,0 H200 V320 H0 Z M24,26 V282 H176 V26 Z"
            fill="#fbe6ef"
          />
          <rect x="6" y="6" width="188" height="308" rx="7" fill="none" stroke="#9b2452" strokeWidth="1.5" />
          <path d="M24,26 L176,26 L176,282 L24,282 Z" fill="none" stroke="#9b2452" strokeWidth="1.5" />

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
          <g transform="translate(100, 26) scale(1.12)">
            <polygon
              points="0,-19 7,-7 23,-7 10,3 14,18 0,9 -14,18 -10,3 -23,-7 -7,-7"
              fill="#ffe04d"
              stroke="#8f2049"
              strokeWidth="1.15"
            />
            <text
              x="0"
              y="4.5"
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
            points="100,258 103.5,266 111.5,266 105,271.5 107.5,279.5 100,274.5 92.5,279.5 95,271.5 88.5,266 96.5,266"
            fill="#ffe04d"
            stroke="#8f2049"
            strokeWidth="1"
          />

          {/* Bottom Pink Ribbon Scroll Banner */}
          <path d="M16,285 L34,280 L34,302 L16,298 L22,291 Z" fill="#d94881" stroke="#8f2049" strokeWidth="1" />
          <path d="M184,285 L166,280 L166,302 L184,298 L178,291 Z" fill="#d94881" stroke="#8f2049" strokeWidth="1" />
          <path
            d="M26,280 Q100,272 174,280 L172,304 Q100,296 28,304 Z"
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
            fontSize={getBannerFontSize(card.frenchTitle, 9.6)}
            fontWeight="700"
            letterSpacing="0.5"
          >
            {card.frenchTitle}
          </text>
        </svg>
      </div>
    );
  }

  // ============================================================================
  // STYLE 1: KẸO NGỌT — "Le Jardin du Roi Tarot" (Authentic Baroque Sample Art)
  // ============================================================================
  if (locked) {
    return (
      <div
        className={`relative aspect-[5/8] select-none overflow-hidden bg-[#f8f2e4] border border-[#d6c5a3] shadow-[0_6px_16px_-4px_rgba(74,52,32,0.22)] ${SIZE_CLASSES[size]} ${className}`}
      >
        {/* Real Le Jardin du Roi Cherub & Pink Roses Cover */}
        <div className="absolute left-[7%] right-[7%] top-[5%] bottom-[5%] overflow-hidden rounded-[6px] bg-[#f4ead2]">
          <img
            src="/assets/tarot/candy-box.jpg"
            alt="Le Jardin du Roi Tarot"
            loading="lazy"
            decoding="async"
            className="w-full h-full object-cover object-center opacity-95"
          />
        </div>

        <svg viewBox="0 0 200 320" className="relative z-10 w-full h-full block pointer-events-none" aria-hidden="true">
          <path
            fillRule="evenodd"
            d="M0,0 H200 V320 H0 Z M14,16 V304 H186 V16 Z"
            fill="#f6efe0"
          />
          <rect x="9" y="9" width="182" height="302" rx="7" fill="none" stroke="#b6935d" strokeWidth="1.4" />
          <rect x="14" y="14" width="172" height="292" rx="5" fill="none" stroke="#8f6344" strokeWidth="0.9" />
          <rect x="52" y="218" width="96" height="24" rx="12" fill="#fbf6ea" fillOpacity="0.92" stroke="#b6935d" strokeWidth="1" />
          <text
            x="100"
            y="234"
            textAnchor="middle"
            fill="#6e4f3a"
            fontFamily="Georgia, 'Times New Roman', serif"
            fontSize={getRomanFontSize(card.romanNumeral, 11)}
            fontStyle="italic"
            fontWeight="700"
          >
            {card.romanNumeral}
          </text>
        </svg>

        <div className="absolute bottom-2.5 inset-x-0 z-20 flex items-center justify-center">
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#f3e7ce]/95 border border-[#cbb387] text-[9px] font-bold text-[#6e4f3a]">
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
      {/* Real Le Jardin du Roi Baroque Watercolor Illustration Layer */}
      <div className="absolute left-[11%] right-[11%] top-[10.5%] bottom-[13.5%] overflow-hidden rounded-[4px] bg-[#dfd3bc]">
        <img
          src={artSrc}
          alt={card.name}
          loading="lazy"
          decoding="async"
          className="w-full h-full object-cover object-center"
        />
      </div>

      {/* Rococo Parchment Frame, Roman Numeral Arch & Scroll Title Banner */}
      <svg
        viewBox="0 0 200 320"
        className="relative z-10 w-full h-full block pointer-events-none"
        role="img"
        aria-label={card.name}
      >
        <defs>
          <linearGradient id={`paper-${uid}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#fcf8ee" />
            <stop offset="100%" stopColor="#f2e8d2" />
          </linearGradient>
        </defs>

        {/* Cream Parchment Outer Frame Mask */}
        <path
          fillRule="evenodd"
          d="M0,0 H200 V320 H0 Z M22,42 Q100,26 178,42 L178,274 Q100,284 22,274 Z"
          fill={`url(#paper-${uid})`}
        />

        {/* Double Filigree Border */}
        <rect
          x="10"
          y="10"
          width="180"
          height="300"
          rx="7"
          fill="none"
          stroke={isLegendary ? '#c39747' : '#8f5946'}
          strokeWidth="1.2"
          opacity="0.85"
        />
        <rect x="14" y="14" width="172" height="292" rx="5" fill="none" stroke="#b9966b" strokeWidth="0.65" />

        {/* Corner Rococo Flourishes */}
        {[
          'translate(15,15)',
          'translate(185,15) scale(-1,1)',
          'translate(15,305) scale(1,-1)',
          'translate(185,305) scale(-1,-1)',
        ].map((tf, i) => (
          <g key={i} transform={tf} fill="none" stroke="#8f5946" strokeWidth="1.1">
            <path d="M2,16 Q2,2 16,2" />
            <path d="M4,10 Q9,4 14,9" />
            <circle cx="5" cy="5" r="1.6" fill="#dc7c98" stroke="none" />
          </g>
        ))}

        {/* Inner Arch Frame Outline */}
        <path d="M22,42 Q100,26 178,42 L178,274 Q100,284 22,274 Z" fill="none" stroke="#8f5946" strokeWidth="1.4" />

        {/* Top Roman Numeral Medallion */}
        <path d="M56,18 Q100,11 144,18 L138,37 Q100,31 62,37 Z" fill="#fbf5e4" stroke="#8f5946" strokeWidth="1.1" />
        <text
          x="100"
          y="30"
          textAnchor="middle"
          fill="#4a3125"
          fontFamily="Georgia, 'Times New Roman', serif"
          fontSize={getRomanFontSize(card.romanNumeral, 12)}
          fontWeight="700"
          letterSpacing="1"
        >
          {card.romanNumeral}
        </text>

        {/* Bottom Italic Parchment Scroll Title Banner */}
        <path d="M28,280 Q100,288 172,280 L168,302 Q100,308 32,302 Z" fill="#fbf5e4" stroke="#8f5946" strokeWidth="1.1" />
        <text
          x="100"
          y="296"
          textAnchor="middle"
          fill="#432c21"
          fontFamily="Georgia, 'Times New Roman', serif"
          fontSize={getBannerFontSize(card.frenchTitle, 9.8)}
          fontStyle="italic"
          fontWeight="600"
          letterSpacing="0.25"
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
