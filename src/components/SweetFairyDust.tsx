import React from 'react';

interface SweetFairyDustProps {
  compact?: boolean;
}

const DUST_MOTES = [
  { left: '14%', bottom: '18%', size: 6, color: '#f9a8d4', delay: '0s', dur: '2.4s', star: true },
  { left: '52%', bottom: '14%', size: 6, color: '#fde68a', delay: '0.25s', dur: '2.6s', star: true },
  { left: '84%', bottom: '20%', size: 5, color: '#ddd6fe', delay: '0.5s', dur: '2.3s', star: false },
];

const COMPACT_MOTES = DUST_MOTES.slice(0, 2);

/**
 * Ultra-lightweight fairy-dust overlay (minimal DOM nodes, zero idle GPU layer allocation).
 * Animations stay paused & hidden until the parent `.tbgm-sweet-dust-card` is hovered/focused.
 */
export const SweetFairyDust: React.FC<SweetFairyDustProps> = React.memo(({ compact = false }) => {
  const motes = compact ? COMPACT_MOTES : DUST_MOTES;

  return (
    <span aria-hidden="true" className="tbgm-sweet-dust-layer pointer-events-none">
      <span className="tbgm-aroma-wisp tbgm-aroma-wisp-a" />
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
