import React from 'react';
import { AVATAR_FRAMES_BY_ID } from '../data/avatarFramesData';

interface EquippedAvatarWithFrameProps {
  frameId?: string | null;
  avatarSrc?: string;
  avatarEmoji?: string;
  sizeClass?: string;
  alt?: string;
}

export const EquippedAvatarWithFrame: React.FC<EquippedAvatarWithFrameProps> = ({
  frameId,
  avatarSrc,
  avatarEmoji = '🧁',
  sizeClass = 'w-20 h-20',
  alt = 'Avatar',
}) => {
  const frame = frameId ? AVATAR_FRAMES_BY_ID.get(frameId) : undefined;

  return (
    <div
      className={`relative ${sizeClass} bg-transparent flex items-center justify-center shrink-0 select-none`}
    >
      {/* Inner Circular Avatar Photo / Emoji */}
      <div
        className={`rounded-full overflow-hidden flex items-center justify-center ${
          avatarSrc
            ? 'bg-transparent'
            : 'bg-rose-50/85 dark:bg-rose-950/60 border border-rose-200/70'
        } ${frame ? 'w-[68%] h-[68%]' : 'w-[88%] h-[88%]'}`}
      >
        {avatarSrc ? (
          <img
            src={avatarSrc}
            alt={alt}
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
          className="absolute inset-0 w-full h-full object-contain pointer-events-none z-10 drop-shadow-xs"
          loading="lazy"
        />
      )}
    </div>
  );
};
