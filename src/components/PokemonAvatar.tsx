import React, { useEffect, useState } from 'react';
import { getPokemonArtworkUrl, getPokemonSpriteUrl } from '../data/pokemon1025';

interface PokemonAvatarProps {
  id: number;
  name: string;
  shiny?: boolean;
  fallbackEmoji?: string;
  className?: string;
  imgClassName?: string;
  eager?: boolean;
}

/**
 * Displays the real official Pokémon artwork for any Pokédex ID (#1..#1025),
 * gracefully falling back to the official sprite and finally an emoji if offline.
 */
export const PokemonAvatar: React.FC<PokemonAvatarProps> = ({
  id,
  name,
  shiny = false,
  fallbackEmoji = '⚡',
  className = 'w-20 h-20',
  imgClassName = '',
  eager = false,
}) => {
  const [stage, setStage] = useState<'artwork' | 'sprite' | 'emoji'>('artwork');
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    setStage('artwork');
    setLoaded(false);
  }, [id, shiny]);

  const src =
    stage === 'artwork'
      ? getPokemonArtworkUrl(id, shiny)
      : stage === 'sprite'
        ? getPokemonSpriteUrl(id, shiny)
        : '';

  if (stage === 'emoji') {
    return (
      <div className={`flex items-center justify-center select-none ${className}`}>
        <span className="text-3xl">{fallbackEmoji}</span>
      </div>
    );
  }

  return (
    <div className={`relative flex items-center justify-center ${className}`}>
      {!loaded && (
        <div className="absolute inset-2 rounded-full bg-rose-200/40 dark:bg-rose-900/30 animate-pulse" />
      )}
      <img
        src={src}
        alt={name}
        loading={eager ? 'eager' : 'lazy'}
        decoding="async"
        onLoad={() => setLoaded(true)}
        onError={() => {
          setLoaded(false);
          setStage((prev) => (prev === 'artwork' ? 'sprite' : 'emoji'));
        }}
        className={`w-full h-full object-contain drop-shadow-sm transition-opacity duration-300 ${
          loaded ? 'opacity-100' : 'opacity-0'
        } ${imgClassName}`}
      />
    </div>
  );
};
