import React from 'react';

interface SweetFairyDustProps {
  compact?: boolean;
}

const DUST_MOTES = [
  { left: '10%', bottom: '18%', size: 6, color: '#f9a8d4', delay: '0s', dur: '2.4s', star: true },
  { left: '24%', bottom: '8%', size: 4, color: '#fde68a', delay: '0.45s', dur: '2.1s', star: false },
  { left: '48%', bottom: '14%', size: 7, color: '#fbcfe8', delay: '0.2s', dur: '2.6s', star: true },
  { left: '72%', bottom: '10%', size: 5, color: '#ddd6fe', delay: '0.7s', dur: '2.3s', star: false },
  { left: '88%', bottom: '22%', size: 6, color: '#fef08a', delay: '0.35s', dur: '2.5s', star: true },
  { left: '36%', bottom: '28%', size: 4, color: '#a7f3d0', delay: '0.95s', dur: '2.2s', star: false },
];

const COMPACT_MOTES = DUST_MOTES.slice(0, 4);

/**
 * Lightweight, zero-idle-cost aromatic fairy-dust overlay.
 * Animations remain paused & hidden until the parent `.tbgm-sweet-dust-card` is hovered/focused.
 */
export const SweetFairyDust: React.FC<SweetFairyDustProps> = React.memo(({ compact = false }) => {
  const motes = compact ? COMPACT_MOTES : DUST_MOTES;

  return (
    <span aria-hidden="true" className="tbgm-sweet-dust-layer pointer-events-none">
      {/* Gentle rising warm pastry aroma wisps */}
      <span className="tbgm-aroma-wisp tbgm-aroma-wisp-a" />
      {!compact && <span className="tbgm-aroma-wisp tbgm-aroma-wisp-b" />}

      {/* Sparkling powdered-sugar fairy dust motes */}
      {motes.map((m, idx) => (
        <span
          key={idx}
          className={m.star ? 'tbgm-fairy-mote tbgm-fairy-mote-star' : 'tbgm-fairy-mote'}
          style={
            {
              left: m.left,
              bottom: m.bottom,
              width: `${m.size}px`,
              height: `${m.size}px`,
              backgroundColor: m.star ? undefined : m.color,
              color: m.color,
              animationDelay: m.delay,
              animationDuration: m.dur,
            } as React.CSSProperties
          }
        >
          {m.star ? '✦' : null}
        </span>
      ))}
    </span>
  );
});

SweetFairyDust.displayName = 'SweetFairyDust';
