import React, { useId } from 'react';
import { POKEBALLS_BY_ID, type PokeballDef } from '../data/pokemonWildData';

interface PokeballSvgProps {
  ballId: string;
  size?: number;
  className?: string;
}

export const PokeballSvg: React.FC<PokeballSvgProps> = React.memo(({
  ballId,
  size = 44,
  className = '',
}) => {
  const rawUid = useId();
  const ball: PokeballDef =
    POKEBALLS_BY_ID[ballId] || POKEBALLS_BY_ID['poke-ball'];
  const clipId = `pb-clip-${ball.id}-${rawUid.replace(/[^a-zA-Z0-9_-]/g, '')}`;

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-label={ball.name}
    >
      <defs>
        <clipPath id={clipId}>
          <circle cx="32" cy="32" r="28" />
        </clipPath>
      </defs>

      <g clipPath={`url(#${clipId})`}>
        {/* Bottom dome (true circle base, impossible square overflow) */}
        <circle cx="32" cy="32" r="28" fill={ball.bottomColor} />
        {/* Top dome (exact semicircle of radius 28) */}
        <path d="M 4 32 A 28 28 0 0 1 60 32 Z" fill={ball.topColor} />

        {/* Pattern overlays on top dome */}
        {ball.pattern === 'great' && (
          <>
            <path d="M8 14 L22 25 L16 29 L4 20 Z" fill={ball.accentColor} />
            <path d="M56 14 L42 25 L48 29 L60 20 Z" fill={ball.accentColor} />
          </>
        )}
        {ball.pattern === 'ultra' && (
          <>
            <path d="M16 4 H24 V24 H40 V4 H48 V29 H16 Z" fill={ball.accentColor} />
          </>
        )}
        {ball.pattern === 'master' && (
          <>
            <ellipse cx="14" cy="18" rx="6" ry="5" fill={ball.accentColor} />
            <ellipse cx="50" cy="18" rx="6" ry="5" fill={ball.accentColor} />
            <path
              d="M24 22 L24 12 L32 19 L40 12 L40 22"
              stroke="#ffffff"
              strokeWidth="3.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </>
        )}
        {ball.pattern === 'love' && (
          <path
            d="M32 23 C28 19 22 17 22 12.5 C22 10 24 8 26.8 8 C29 8 30.8 9.2 32 11 C33.2 9.2 35 8 37.2 8 C40 8 42 10 42 12.5 C42 17 36 19 32 23 Z"
            fill={ball.accentColor}
          />
        )}
        {ball.pattern === 'moon' && (
          <path
            d="M36 9 A10 10 0 1 0 36 25 A7.5 7.5 0 1 1 36 9 Z"
            fill={ball.accentColor}
          />
        )}
        {ball.pattern === 'dream' && (
          <>
            <circle cx="20" cy="14" r="7" fill={ball.accentColor} opacity="0.65" />
            <circle cx="44" cy="14" r="7" fill={ball.accentColor} opacity="0.65" />
            <circle cx="32" cy="13" r="6" fill="#fbcfe8" opacity="0.8" />
          </>
        )}
        {ball.pattern === 'quick' && (
          <>
            <path d="M12 10 H24 L32 24 L40 10 H52 L36 28 H28 Z" fill={ball.accentColor} />
          </>
        )}
        {ball.pattern === 'fast' && (
          <path d="M36 7 L25 18 H33 L28 27 L41 15 H33 Z" fill={ball.accentColor} />
        )}
        {ball.pattern === 'luxury' && (
          <>
            <rect x="4" y="25" width="56" height="3" fill={ball.bandColor} />
            <rect x="4" y="36" width="56" height="3" fill={ball.bandColor} />
            <circle cx="32" cy="14" r="5" stroke={ball.bandColor} strokeWidth="2.5" />
          </>
        )}
        {ball.pattern === 'timer' && (
          <>
            <path d="M26 8 H38 L32 17 L26 8 Z" fill={ball.accentColor} />
            <path d="M26 26 H38 L32 17 L26 26 Z" fill={ball.accentColor} />
          </>
        )}
        {ball.pattern === 'repeat' && (
          <>
            <circle cx="20" cy="16" r="5" stroke={ball.accentColor} strokeWidth="2.5" />
            <circle cx="44" cy="16" r="5" stroke={ball.accentColor} strokeWidth="2.5" />
          </>
        )}
        {ball.pattern === 'heavy' && (
          <>
            <rect x="14" y="10" width="8" height="10" rx="2" fill={ball.accentColor} />
            <rect x="42" y="10" width="8" height="10" rx="2" fill={ball.accentColor} />
          </>
        )}
        {ball.pattern === 'level' && (
          <path d="M21 10 L32 23 L43 10" stroke={ball.accentColor} strokeWidth="4" strokeLinecap="round" />
        )}
        {ball.pattern === 'net' && (
          <path
            d="M12 12 L52 24 M12 24 L52 12 M24 6 V28 M40 6 V28"
            stroke={ball.accentColor}
            strokeWidth="2.2"
            opacity="0.7"
          />
        )}
        {ball.pattern === 'lure' && (
          <>
            <path d="M12 16 Q22 10 32 16 Q42 22 52 16" stroke={ball.accentColor} strokeWidth="3.5" fill="none" />
          </>
        )}
        {ball.pattern === 'dive' && (
          <path d="M8 20 Q20 12 32 20 Q44 28 56 20 L56 32 H8 Z" fill={ball.accentColor} opacity="0.7" />
        )}
        {ball.pattern === 'nest' && (
          <>
            <path d="M10 18 Q21 10 32 18 Q43 26 54 18" stroke={ball.accentColor} strokeWidth="3.5" fill="none" />
          </>
        )}
        {ball.pattern === 'safari' && (
          <>
            <circle cx="18" cy="14" r="5" fill={ball.accentColor} opacity="0.7" />
            <circle cx="43" cy="12" r="6" fill="#3f6212" opacity="0.7" />
            <circle cx="31" cy="21" r="4" fill={ball.accentColor} opacity="0.6" />
          </>
        )}
        {ball.pattern === 'friend' && (
          <>
            <circle cx="20" cy="15" r="4" fill={ball.accentColor} />
            <circle cx="44" cy="15" r="4" fill={ball.accentColor} />
            <circle cx="32" cy="11" r="4" fill="#ef4444" />
          </>
        )}
        {ball.pattern === 'heal' && (
          <>
            <rect x="29" y="9" width="6" height="14" rx="2" fill={ball.accentColor} />
            <rect x="25" y="13" width="14" height="6" rx="2" fill={ball.accentColor} />
          </>
        )}
        {ball.pattern === 'dusk' && (
          <>
            <circle cx="21" cy="15" r="6" fill={ball.accentColor} opacity="0.85" />
            <circle cx="43" cy="15" r="6" fill={ball.accentColor} opacity="0.85" />
          </>
        )}
        {ball.pattern === 'cherish' && (
          <path d="M10 16 H54" stroke={ball.accentColor} strokeWidth="2.5" opacity="0.7" />
        )}
        {ball.pattern === 'beast' && (
          <>
            <path d="M12 8 L28 24 M52 8 L36 24" stroke={ball.accentColor} strokeWidth="4.2" strokeLinecap="round" />
            <circle cx="32" cy="14" r="5" fill="#60a5fa" />
          </>
        )}
        {ball.pattern === 'gs' && (
          <>
            <text
              x="32"
              y="22"
              textAnchor="middle"
              fontSize="11"
              fontWeight="800"
              fill={ball.bandColor}
            >
              GS
            </text>
          </>
        )}
        {ball.pattern === 'origin' && (
          <path d="M16 14 L32 8 L48 14" stroke={ball.accentColor} strokeWidth="3.5" strokeLinecap="round" />
        )}
        {ball.pattern === 'strange' && (
          <ellipse cx="32" cy="16" rx="11" ry="5" stroke={ball.accentColor} strokeWidth="2.5" />
        )}

        {/* Center band */}
        <rect x="4" y="29" width="56" height="6" fill={ball.bandColor} />

        {/* Gloss highlight */}
        <ellipse
          cx="22"
          cy="14"
          rx="8"
          ry="4"
          transform="rotate(-24 22 14)"
          fill="#ffffff"
          opacity="0.32"
        />
      </g>

      {/* Outer ring */}
      <circle cx="32" cy="32" r="28" stroke="#1e293b" strokeWidth="3" />

      {/* Center button */}
      <circle cx="32" cy="32" r="9" fill={ball.bandColor} />
      <circle cx="32" cy="32" r="6" fill="#ffffff" stroke="#cbd5e1" strokeWidth="1.2" />
      <circle cx="32" cy="32" r="2.6" fill={ball.pattern === 'cherish' ? '#ef4444' : '#f8fafc'} />
    </svg>
  );
});

PokeballSvg.displayName = 'PokeballSvg';
