import React from 'react';
import { AVATAR_FRAMES_BY_ID } from '../data/avatarFramesData';

const CON_DAU_RING_STYLES: Record<string, string> = {
  'heart-aoi-mystic': 'linear-gradient(135deg, #60a5fa, #818cf8, #c084fc)',
  'heart-sapphire-star': 'linear-gradient(135deg, #38bdf8, #2563eb, #818cf8)',
  'heart-violet-dream': 'linear-gradient(135deg, #c084fc, #8b5cf6, #f472b6)',
  'heart-prism-crystal': 'linear-gradient(135deg, #67e8f9, #a78bfa, #f472b6)',
};

interface EquippedAvatarWithFrameProps {
  frameId?: string | null;
  avatarSrc?: string;
  avatarEmoji?: string;
  sizeClass?: string;
  alt?: string;
}

export const EquippedAvatarWithFrame: React.FC<EquippedAvatarWithFrameProps> = React.memo(
  ({
    frameId,
    avatarSrc,
    avatarEmoji = '🧁',
    sizeClass = 'w-20 h-20',
    alt = 'Avatar',
  }) => {
    const frame = frameId ? AVATAR_FRAMES_BY_ID.get(frameId) : undefined;
    const conDauRing = !frame && frameId ? CON_DAU_RING_STYLES[frameId] : undefined;

    return (
      <div
        className={`relative ${sizeClass} bg-transparent flex items-center justify-center shrink-0 select-none overflow-visible`}
      >
        {/* Decorative Con Dấu Halo Ring when wearing a Con Dấu preset frame */}
        {conDauRing && (
          <div
            className="absolute inset-0 rounded-full p-[3px] shadow-xs"
            style={{ background: conDauRing }}
            aria-hidden="true"
          >
            <div className="w-full h-full rounded-full bg-white/95" />
          </div>
        )}

        {/* Inner Circular Avatar Photo / Emoji */}
        <div
          className={`relative z-[1] rounded-full overflow-hidden flex items-center justify-center ${
            avatarSrc
              ? 'bg-transparent'
              : 'bg-rose-50/85 dark:bg-rose-950/60 border border-rose-200/70'
          } ${frame ? 'w-[68%] h-[68%]' : conDauRing ? 'w-[84%] h-[84%]' : 'w-[88%] h-[88%]'}`}
        >
          {avatarSrc ? (
            <img
              src={avatarSrc}
              alt={alt}
              draggable={false}
              decoding="async"
              className="w-full h-full object-cover"
              loading="lazy"
              referrerPolicy="no-referrer"
            />
          ) : (
            <span className="text-2xl sm:text-3xl leading-none">{avatarEmoji}</span>
          )}
        </div>

        {/* Transparent Character-Free Decorative Frame Overlay */}
        {frame && (
          <img
            src={frame.image}
            alt={frame.name}
            draggable={false}
            decoding="async"
            className="absolute inset-0 w-full h-full object-contain pointer-events-none z-10 select-none"
            loading="lazy"
          />
        )}
      </div>
    );
  }
);
