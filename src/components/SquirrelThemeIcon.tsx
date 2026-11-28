import React from 'react';
import type { SquirrelThemeDefinition } from '../data/squirrelThemes';

interface SquirrelThemeIconProps {
  theme: SquirrelThemeDefinition;
  className?: string;
}

const SingleSquirrelSvg: React.FC<{
  body: string;
  outline: string;
  belly: string;
  eye: string;
  blush: string;
  accessoryColor: string;
  accessory: SquirrelThemeDefinition['accessory'];
  offsetX?: number;
  scale?: number;
}> = ({
  body,
  outline,
  belly,
  eye,
  blush,
  accessoryColor,
  accessory,
  offsetX = 0,
  scale = 1,
}) => (
  <g transform={`translate(${offsetX}, 0) scale(${scale})`}>
    {/* Big fluffy curled Squirrel Tail sweeping up the right side */}
    <path
      d="M 38 48 C 49 48 56 39 55 27 C 54 18 47 13 42 16 C 39 18 40 23 44 25 C 47 26 47 32 43 35 C 40 37 37 37 36 39 Z"
      fill={body}
      stroke={outline}
      strokeWidth="2.1"
      strokeLinejoin="round"
    />
    {/* Soft inner tail fluff swirl */}
    <path
      d="M 46 21 C 50 23 50 32 44 37"
      fill="none"
      stroke={outline}
      strokeWidth="1.2"
      strokeLinecap="round"
      opacity="0.65"
    />

    {/* Seated plump Squirrel Body */}
    <path
      d="M 21 31 C 17 34 15 41 16 47 C 17 51 22 52 29 52 C 36 52 40 50 40 45 C 40 39 38 34 34 31 Z"
      fill={body}
      stroke={outline}
      strokeWidth="2.1"
      strokeLinejoin="round"
    />

    {/* Soft belly oval */}
    <ellipse cx="27.5" cy="43.5" rx="6.2" ry="6.8" fill={belly} opacity="0.85" />

    {/* Left & Right Perky Squirrel Ears with cute tuft tips */}
    <path
      d="M 19 20 L 16 9 L 25 16 Z"
      fill={body}
      stroke={outline}
      strokeWidth="2"
      strokeLinejoin="round"
    />
    <path
      d="M 35 20 L 38 9 L 29 16 Z"
      fill={body}
      stroke={outline}
      strokeWidth="2"
      strokeLinejoin="round"
    />

    {/* Cute Head with chubby squirrel cheeks */}
    <path
      d="M 16 24 C 16 17 21.5 14 27.5 14 C 33.5 14 39 17 39 24 C 39 29.5 34.5 32.5 27.5 32.5 C 20.5 32.5 16 29.5 16 24 Z"
      fill={body}
      stroke={outline}
      strokeWidth="2.1"
    />

    {/* Tiny blush cheeks */}
    <ellipse cx="20.5" cy="26.5" rx="2.1" ry="1.2" fill={blush} opacity="0.55" />
    <ellipse cx="34.5" cy="26.5" rx="2.1" ry="1.2" fill={blush} opacity="0.55" />

    {/* Expressive Squirrel Eyes */}
    {accessory === 'sunglasses' ? (
      <g>
        <rect x="19" y="21" width="7" height="4.6" rx="1.6" fill="#0f172a" stroke={accessoryColor} strokeWidth="1.2" />
        <rect x="29" y="21" width="7" height="4.6" rx="1.6" fill="#0f172a" stroke={accessoryColor} strokeWidth="1.2" />
        <line x1="26" y1="22.8" x2="29" y2="22.8" stroke={accessoryColor} strokeWidth="1.2" />
      </g>
    ) : accessory === 'ink' ? (
      <g>
        <path d="M 20.5 23.8 Q 22.5 22 24.5 23.8" fill="none" stroke={eye} strokeWidth="1.6" strokeLinecap="round" />
        <path d="M 30.5 23.8 Q 32.5 22 34.5 23.8" fill="none" stroke={eye} strokeWidth="1.6" strokeLinecap="round" />
      </g>
    ) : (
      <g>
        <ellipse cx="22.5" cy="23.2" rx="1.8" ry="2.2" fill={eye} />
        <ellipse cx="32.5" cy="23.2" rx="1.8" ry="2.2" fill={eye} />
        <circle cx="22.1" cy="22.4" r="0.65" fill={body} />
        <circle cx="32.1" cy="22.4" r="0.65" fill={body} />
      </g>
    )}

    {/* Tiny nose + cute ":3" squirrel mouth */}
    <ellipse cx="27.5" cy="25.5" rx="1.35" ry="0.95" fill={outline} />
    <path
      d="M 25.4 27.2 Q 26.5 28.4 27.5 27.1 Q 28.5 28.4 29.6 27.2"
      fill="none"
      stroke={outline}
      strokeWidth="1.15"
      strokeLinecap="round"
    />

    {/* Tiny front paws */}
    <ellipse cx="23.5" cy="40.5" rx="2.4" ry="1.8" fill={body} stroke={outline} strokeWidth="1.4" />
    <ellipse cx="31.5" cy="40.5" rx="2.4" ry="1.8" fill={body} stroke={outline} strokeWidth="1.4" />

    {/* Theme-specific cute Squirrel Accessories */}
    {accessory === 'bell' && (
      <g>
        <path d="M 21 33 Q 27.5 35.5 34 33" fill="none" stroke={accessoryColor} strokeWidth="1.8" strokeLinecap="round" />
        <circle cx="27.5" cy="36.2" r="2.2" fill={accessoryColor} />
      </g>
    )}
    {(accessory === 'bow' || accessory === 'ribbon') && (
      <g transform="translate(27.5, 34)">
        <path d="M 0 0 L -5 -2.5 L -4.5 2.5 Z M 0 0 L 5 -2.5 L 4.5 2.5 Z" fill={accessoryColor} />
        <circle cx="0" cy="0" r="1.4" fill="#fff" opacity="0.85" />
      </g>
    )}
    {accessory === 'headphones' && (
      <g>
        <path d="M 14.5 24 C 14.5 11 40.5 11 40.5 24" fill="none" stroke={accessoryColor} strokeWidth="2" strokeLinecap="round" />
        <rect x="12" y="20" width="4" height="7" rx="2" fill={accessoryColor} />
        <rect x="39" y="20" width="4" height="7" rx="2" fill={accessoryColor} />
      </g>
    )}
    {accessory === 'crown' && (
      <path
        d="M 21 13.5 L 22.5 8 L 25.5 11.2 L 27.5 7 L 29.5 11.2 L 32.5 8 L 34 13.5 Z"
        fill={accessoryColor}
        stroke={outline}
        strokeWidth="1.1"
        strokeLinejoin="round"
      />
    )}
    {accessory === 'beret' && (
      <g>
        <ellipse cx="27.5" cy="13.5" rx="7.5" ry="3.2" fill={accessoryColor} />
        <line x1="27.5" y1="10.5" x2="28.5" y2="8.5" stroke={accessoryColor} strokeWidth="1.4" strokeLinecap="round" />
      </g>
    )}
    {accessory === 'bunny' && (
      <g>
        <ellipse cx="23.5" cy="8.5" rx="2" ry="5" transform="rotate(-12 23.5 8.5)" fill={accessoryColor} />
        <ellipse cx="31.5" cy="8.5" rx="2" ry="5" transform="rotate(12 31.5 8.5)" fill={accessoryColor} />
      </g>
    )}
    {accessory === 'monocle' && (
      <g>
        <circle cx="32.5" cy="23.2" r="3.6" fill="none" stroke={accessoryColor} strokeWidth="1.3" />
        <path d="M 36 24.5 Q 37.5 29 35.5 34" fill="none" stroke={accessoryColor} strokeWidth="1" />
      </g>
    )}
    {accessory === 'lantern' && (
      <g transform="translate(13, 35)">
        <line x1="2" y1="0" x2="2" y2="3" stroke={outline} strokeWidth="1.2" />
        <rect x="0" y="3" width="4" height="5.5" rx="1.5" fill={accessoryColor} />
      </g>
    )}
    {accessory === 'leaf' && (
      <path
        d="M 27.5 14 C 30 9.5 35 10 34 13.5 C 31.5 14.5 29 14.5 27.5 14 Z"
        fill={accessoryColor}
      />
    )}
    {(accessory === 'stars' || accessory === 'galaxy') && (
      <g fill={accessoryColor}>
        <path d="M 13 15 L 14 17.5 L 16.5 18.5 L 14 19.5 L 13 22 L 12 19.5 L 9.5 18.5 L 12 17.5 Z" />
        <circle cx="48" cy="14" r="1.4" />
      </g>
    )}
    {accessory === 'jellyfish' && (
      <g transform="translate(43, 12)">
        <path d="M 0 5 C 0 1 7 1 7 5 Z" fill={accessoryColor} opacity="0.9" />
        <line x1="1.8" y1="5.5" x2="1.5" y2="9" stroke={accessoryColor} strokeWidth="1" strokeLinecap="round" />
        <line x1="3.5" y1="5.5" x2="3.5" y2="9.5" stroke={accessoryColor} strokeWidth="1" strokeLinecap="round" />
        <line x1="5.2" y1="5.5" x2="5.5" y2="9" stroke={accessoryColor} strokeWidth="1" strokeLinecap="round" />
      </g>
    )}
  </g>
);

export const SquirrelThemeIcon: React.FC<SquirrelThemeIconProps> = ({ theme, className = 'w-12 h-12' }) => {
  const { squirrelPalette, accessory } = theme;
  const isDuo = accessory === 'duo' || accessory === 'pixel';

  return (
    <svg
      viewBox="0 0 64 64"
      className={className}
      fill="none"
      aria-hidden="true"
    >
      {/* Bubble Halo Ring for Bong Bóng */}
      {accessory === 'bubble' && (
        <g>
          <circle
            cx="32"
            cy="33"
            r="24"
            stroke={squirrelPalette.accessory}
            strokeWidth="1.2"
            opacity="0.72"
            fill={`${squirrelPalette.accessory}18`}
          />
          <circle cx="15" cy="17" r="2.2" fill={squirrelPalette.accessory} opacity="0.65" />
          <circle cx="49" cy="15" r="1.5" fill="#fff" opacity="0.65" />
        </g>
      )}

      {isDuo ? (
        <>
          {/* Left Cream/White Squirrel */}
          <SingleSquirrelSvg
            body={squirrelPalette.body}
            outline={squirrelPalette.outline}
            belly={squirrelPalette.belly}
            eye={squirrelPalette.eye}
            blush={squirrelPalette.blush}
            accessoryColor={squirrelPalette.blush}
            accessory="bow"
            offsetX={-4}
            scale={0.78}
          />
          {/* Right Contrast Dark Squirrel */}
          <SingleSquirrelSvg
            body={squirrelPalette.accessory}
            outline={squirrelPalette.outline}
            belly="#332c3b"
            eye="#ffffff"
            blush={squirrelPalette.blush}
            accessoryColor={squirrelPalette.outline}
            accessory="bell"
            offsetX={18}
            scale={0.78}
          />
          {/* Tiny floating heart between the two squirrels */}
          <path
            d="M 32 18 C 30.8 16 28 16.5 28 18.8 C 28 21 32 23.2 32 23.2 C 32 23.2 36 21 36 18.8 C 36 16.5 33.2 16 32 18 Z"
            fill={squirrelPalette.blush}
            opacity="0.9"
          />
        </>
      ) : (
        <SingleSquirrelSvg
          body={squirrelPalette.body}
          outline={squirrelPalette.outline}
          belly={squirrelPalette.belly}
          eye={squirrelPalette.eye}
          blush={squirrelPalette.blush}
          accessoryColor={squirrelPalette.accessory}
          accessory={accessory}
        />
      )}
    </svg>
  );
};
