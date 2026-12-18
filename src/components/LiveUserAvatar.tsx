import React, { useMemo } from 'react';
import { useBakery } from '../context/BakeryContext';
import { resolveLiveUserAvatarUrl } from '../services/christmasEventStore';
import { EquippedAvatarWithFrame } from './EquippedAvatarWithFrame';

interface LiveUserAvatarProps {
  sizeClass?: string;
  alt?: string;
}

export const LiveUserAvatar: React.FC<LiveUserAvatarProps> = React.memo(
  ({ sizeClass = 'w-20 h-20', alt = 'Ảnh đại diện người dùng' }) => {
    const { isAdmin, entertainment, settings, activeUserAccount } = useBakery();

    const avatarSrc = useMemo(
      () => resolveLiveUserAvatarUrl({ isAdmin, settings, activeUserAccount }),
      [isAdmin, settings, activeUserAccount]
    );

    const frameId = useMemo(
      () => entertainment.equippedAvatarFrameId || activeUserAccount?.frameId || undefined,
      [entertainment.equippedAvatarFrameId, activeUserAccount?.frameId]
    );

    return (
      <EquippedAvatarWithFrame
        frameId={frameId}
        avatarSrc={avatarSrc}
        sizeClass={sizeClass}
        alt={alt}
      />
    );
  }
);
