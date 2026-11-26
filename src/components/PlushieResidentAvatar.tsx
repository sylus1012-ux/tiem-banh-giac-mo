import React, { useState } from 'react';
import type { PlushieResident } from '../types';

interface PlushieResidentAvatarProps {
  resident: PlushieResident;
  className?: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
}

export const PlushieResidentAvatar: React.FC<PlushieResidentAvatarProps> = React.memo(
  ({ resident, className = '', size = 'md' }) => {
    const [imgFailed, setImgFailed] = useState(false);

    if (resident.imageUrl && !imgFailed) {
      return (
        <div
          className={`relative overflow-hidden bg-white select-none flex items-center justify-center ${className}`}
        >
          <img
            src={resident.imageUrl}
            alt={resident.name}
            loading="lazy"
            decoding="async"
            onError={() => setImgFailed(true)}
            className="w-full h-full object-contain p-1"
          />
        </div>
      );
    }

    const {
      hoodColor,
      hoodStroke,
      hoodAccent,
      faceColor,
      blushColor,
      collarColor,
      topperType,
      eyeStyle,
      propEmoji,
      companionEmoji,
    } = resident.hoodTheme;

    const uid = `plush-${resident.id}-${size}`;

    return (
      <div
        className={`relative overflow-hidden bg-white select-none flex items-center justify-center ${className}`}
      >
        <svg
          viewBox="0 0 220 220"
          className="w-full h-full"
          role="img"
          aria-label={resident.name}
        >
          <defs>
            <radialGradient id={`${uid}-cheek`} cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor={blushColor} stopOpacity="0.65" />
              <stop offset="100%" stopColor={blushColor} stopOpacity="0" />
            </radialGradient>
            <linearGradient id={`${uid}-face`} x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor={faceColor} />
              <stop offset="58%" stopColor={faceColor} />
              <stop offset="100%" stopColor="#ffffff" />
            </linearGradient>
          </defs>

          {/* Soft floating kawaii background sparkles (+ and stars like the reference art) */}
          <g stroke={hoodAccent} strokeWidth="3.5" strokeLinecap="round" opacity="0.85">
            <line x1="24" y1="88" x2="36" y2="88" />
            <line x1="30" y1="82" x2="30" y2="94" />
          </g>
          <g stroke={hoodStroke} strokeWidth="3" strokeLinecap="round" opacity="0.65">
            <line x1="184" y1="78" x2="194" y2="78" />
            <line x1="189" y1="73" x2="189" y2="83" />
          </g>
          <g stroke="#60a5fa" strokeWidth="3" strokeLinecap="round" opacity="0.7">
            <line x1="22" y1="154" x2="32" y2="154" />
            <line x1="27" y1="149" x2="27" y2="159" />
          </g>
          <polygon
            points="192,132 195,139 203,140 197,145 198,153 192,149 186,153 187,145 181,140 189,139"
            fill="none"
            stroke={hoodAccent}
            strokeWidth="2.5"
            strokeLinejoin="round"
            opacity="0.85"
          />

          {/* Topper elements behind/above the hood */}
          {(topperType === 'bee-ears' || topperType === 'bear-ears') && (
            <g>
              <circle
                cx="56"
                cy="56"
                r="24"
                fill={hoodColor}
                stroke={hoodStroke}
                strokeWidth="4"
              />
              <circle cx="56" cy="56" r="11" fill="#ffffff" stroke={hoodStroke} strokeWidth="2.5" />
              <circle
                cx="164"
                cy="56"
                r="24"
                fill={hoodColor}
                stroke={hoodStroke}
                strokeWidth="4"
              />
              <circle cx="164" cy="56" r="11" fill="#ffffff" stroke={hoodStroke} strokeWidth="2.5" />
              {topperType === 'bee-ears' && (
                <g>
                  <line
                    x1="92"
                    y1="42"
                    x2="82"
                    y2="22"
                    stroke="#f59e0b"
                    strokeWidth="5"
                    strokeLinecap="round"
                  />
                  <circle
                    cx="80"
                    cy="19"
                    r="8"
                    fill="#fde047"
                    stroke="#d97706"
                    strokeWidth="2.5"
                  />
                  <line
                    x1="128"
                    y1="42"
                    x2="138"
                    y2="22"
                    stroke="#f59e0b"
                    strokeWidth="5"
                    strokeLinecap="round"
                  />
                  <circle
                    cx="140"
                    cy="19"
                    r="8"
                    fill="#fde047"
                    stroke="#d97706"
                    strokeWidth="2.5"
                  />
                </g>
              )}
            </g>
          )}

          {topperType === 'panda-ears' && (
            <g>
              <circle cx="56" cy="56" r="23" fill="#334155" stroke="#1e293b" strokeWidth="4" />
              <circle cx="164" cy="56" r="23" fill="#334155" stroke="#1e293b" strokeWidth="4" />
            </g>
          )}

          {topperType === 'piggy-ears' && (
            <g>
              <ellipse
                cx="54"
                cy="58"
                rx="22"
                ry="18"
                transform="rotate(-22 54 58)"
                fill={hoodColor}
                stroke={hoodStroke}
                strokeWidth="4"
              />
              <ellipse
                cx="166"
                cy="58"
                rx="22"
                ry="18"
                transform="rotate(22 166 58)"
                fill={hoodColor}
                stroke={hoodStroke}
                strokeWidth="4"
              />
            </g>
          )}

          {topperType === 'bunny-ears' && (
            <g>
              <ellipse
                cx="42"
                cy="95"
                rx="16"
                ry="38"
                transform="rotate(18 42 95)"
                fill={hoodColor}
                stroke={hoodStroke}
                strokeWidth="4"
              />
              <ellipse
                cx="42"
                cy="96"
                rx="8"
                ry="24"
                transform="rotate(18 42 96)"
                fill="#fff1f2"
              />
              <ellipse
                cx="178"
                cy="95"
                rx="16"
                ry="38"
                transform="rotate(-18 178 95)"
                fill={hoodColor}
                stroke={hoodStroke}
                strokeWidth="4"
              />
              <ellipse
                cx="178"
                cy="96"
                rx="8"
                ry="24"
                transform="rotate(-18 178 96)"
                fill="#fff1f2"
              />
            </g>
          )}

          {topperType === 'cat-ears' && (
            <g>
              <polygon
                points="46,82 54,32 92,54"
                fill={hoodColor}
                stroke={hoodStroke}
                strokeWidth="4"
                strokeLinejoin="round"
              />
              <polygon points="55,72 60,44 82,57" fill="#fda4af" />
              <polygon
                points="174,82 166,32 128,54"
                fill={hoodColor}
                stroke={hoodStroke}
                strokeWidth="4"
                strokeLinejoin="round"
              />
              <polygon points="165,72 160,44 138,57" fill="#fda4af" />
            </g>
          )}

          {topperType === 'frog-eyes' && (
            <g>
              <circle
                cx="74"
                cy="42"
                r="20"
                fill={hoodColor}
                stroke={hoodStroke}
                strokeWidth="4"
              />
              <circle cx="74" cy="40" r="11" fill="#ffffff" />
              <circle cx="74" cy="40" r="5.5" fill="#1e293b" />
              <circle cx="72" cy="38" r="2" fill="#ffffff" />
              <circle
                cx="146"
                cy="42"
                r="20"
                fill={hoodColor}
                stroke={hoodStroke}
                strokeWidth="4"
              />
              <circle cx="146" cy="40" r="11" fill="#ffffff" />
              <circle cx="146" cy="40" r="5.5" fill="#1e293b" />
              <circle cx="144" cy="38" r="2" fill="#ffffff" />
            </g>
          )}

          {topperType === 'dino-spikes' && (
            <g>
              <polygon
                points="82,42 96,18 106,38"
                fill={hoodAccent}
                stroke={hoodStroke}
                strokeWidth="3.5"
                strokeLinejoin="round"
              />
              <polygon
                points="106,38 118,16 128,38"
                fill="#fde047"
                stroke={hoodStroke}
                strokeWidth="3.5"
                strokeLinejoin="round"
              />
              <polygon
                points="128,40 142,22 148,46"
                fill={hoodAccent}
                stroke={hoodStroke}
                strokeWidth="3.5"
                strokeLinejoin="round"
              />
            </g>
          )}

          {/* Chubby Plushie Body / Outfit base */}
          <path
            d="M 56 144 C 48 168, 52 198, 76 202 L 144 202 C 168 198, 172 168, 164 144 Z"
            fill={hoodColor}
            stroke={hoodStroke}
            strokeWidth="4"
            strokeLinejoin="round"
          />

          {/* Soft tummy patch */}
          <ellipse
            cx="110"
            cy="176"
            rx="34"
            ry="22"
            fill="#ffffff"
            opacity="0.88"
          />

          {/* Oversized Chubby Kawaii Hood wrapping the head */}
          <path
            d="M 40 104 C 38 54, 70 36, 110 36 C 150 36, 182 54, 180 104 C 179 138, 152 156, 110 156 C 68 156, 41 138, 40 104 Z"
            fill={hoodColor}
            stroke={hoodStroke}
            strokeWidth="4.2"
            strokeLinejoin="round"
          />

          {/* Watermelon stripes if watermelon-stripe */}
          {topperType === 'watermelon-stripe' && (
            <g>
              <path
                d="M 74 43 C 66 64, 68 82, 64 102"
                fill="none"
                stroke="#15803d"
                strokeWidth="7"
                strokeLinecap="round"
              />
              <path
                d="M 110 37 C 108 58, 112 76, 110 96"
                fill="none"
                stroke="#15803d"
                strokeWidth="8"
                strokeLinecap="round"
              />
              <path
                d="M 146 43 C 154 64, 152 82, 156 102"
                fill="none"
                stroke="#15803d"
                strokeWidth="7"
                strokeLinecap="round"
              />
              {/* Little curly green melon vine stem on top */}
              <path
                d="M 80 38 C 72 22, 92 18, 86 29"
                fill="none"
                stroke="#16a34a"
                strokeWidth="4.5"
                strokeLinecap="round"
              />
            </g>
          )}

          {/* Strawberry seeds & leafy cap if strawberry-cap */}
          {topperType === 'strawberry-cap' && (
            <g>
              <path
                d="M 80 38 Q 95 54 110 34 Q 125 54 140 38 Q 125 26 110 24 Q 95 26 80 38 Z"
                fill="#4ade80"
                stroke="#15803d"
                strokeWidth="3.5"
                strokeLinejoin="round"
              />
              <circle cx="66" cy="68" r="2.6" fill="#fff1f2" />
              <circle cx="154" cy="68" r="2.6" fill="#fff1f2" />
              <circle cx="54" cy="92" r="2.6" fill="#fff1f2" />
              <circle cx="166" cy="92" r="2.6" fill="#fff1f2" />
            </g>
          )}

          {/* Grape / Peach leaf topper on top of hood */}
          {(topperType === 'grape-leaf' || topperType === 'peach-leaf') && (
            <g>
              <path
                d="M 74 44 C 66 24, 96 18, 108 34 C 122 18, 148 26, 138 46 C 122 54, 90 54, 74 44 Z"
                fill="#a3e635"
                stroke="#4d7c0f"
                strokeWidth="3.8"
                strokeLinejoin="round"
              />
              <path
                d="M 90 38 Q 108 36 124 39"
                fill="none"
                stroke="#4d7c0f"
                strokeWidth="2.5"
                strokeLinecap="round"
              />
            </g>
          )}

          {/* Pudding caramel glaze & cherry on top of hood */}
          {topperType === 'pudding-caramel' && (
            <g>
              <path
                d="M 62 56 C 72 36, 148 36, 158 56 C 148 66, 136 54, 126 64 C 114 72, 104 56, 92 64 C 80 70, 70 58, 62 56 Z"
                fill="#92400e"
                stroke="#78350f"
                strokeWidth="3.5"
              />
              <circle cx="110" cy="30" r="10" fill="#ef4444" stroke="#991b1b" strokeWidth="3" />
              <path d="M 112 22 Q 124 10 132 16" fill="none" stroke="#991b1b" strokeWidth="2.8" />
            </g>
          )}

          {/* Sailor beret hat on top-left of hood (like reference image #4) */}
          {topperType === 'sailor-beret' && (
            <g transform="rotate(-18 78 46)">
              <ellipse
                cx="78"
                cy="44"
                rx="34"
                ry="16"
                fill="#93c5fd"
                stroke="#2563eb"
                strokeWidth="3.5"
              />
              <path
                d="M 48 48 Q 78 58 108 48"
                fill="none"
                stroke="#1d4ed8"
                strokeWidth="4"
              />
              <circle cx="94" cy="44" r="6" fill="#ffffff" />
              <ellipse cx="94" cy="45" rx="3" ry="1.8" fill="#f97316" />
            </g>
          )}

          {/* Fluffy lamb wool or crown topper */}
          {topperType === 'lamb-wool' && (
            <g fill="#fffbeb" stroke={hoodStroke} strokeWidth="3.2">
              <circle cx="86" cy="38" r="13" />
              <circle cx="110" cy="34" r="15" />
              <circle cx="134" cy="38" r="13" />
            </g>
          )}

          {topperType === 'crown' && (
            <polygon
              points="86,40 94,18 110,30 126,18 134,40"
              fill="#fde047"
              stroke="#ca8a04"
              strokeWidth="3.5"
              strokeLinejoin="round"
            />
          )}

          {/* Cute little mini face on the hood forehead (signature detail in the 5 reference images!) */}
          <g>
            <circle cx="96" cy="63" r="3.2" fill={hoodStroke} />
            <circle cx="124" cy="63" r="3.2" fill={hoodStroke} />
            <ellipse cx="86" cy="66" rx="5" ry="2.8" fill="#fb7185" opacity="0.65" />
            <ellipse cx="134" cy="66" rx="5" ry="2.8" fill="#fb7185" opacity="0.65" />
            {topperType === 'piggy-ears' ? (
              <g>
                <ellipse
                  cx="110"
                  cy="63"
                  rx="8.5"
                  ry="6"
                  fill="#f472b6"
                  stroke={hoodStroke}
                  strokeWidth="2.2"
                />
                <circle cx="107" cy="63" r="1.6" fill={hoodStroke} />
                <circle cx="113" cy="63" r="1.6" fill={hoodStroke} />
              </g>
            ) : topperType === 'sailor-beret' ? (
              <ellipse
                cx="110"
                cy="64"
                rx="10"
                ry="5.5"
                fill="#fbbf24"
                stroke="#d97706"
                strokeWidth="2"
              />
            ) : (
              <path
                d="M 106 65 Q 110 61 114 65"
                fill="none"
                stroke={hoodStroke}
                strokeWidth="2.8"
                strokeLinecap="round"
              />
            )}
          </g>

          {/* Chubby Inner Plushie Face Window */}
          <path
            d="M 62 112 C 62 84, 82 74, 110 74 C 138 74, 158 84, 158 112 C 158 136, 138 147, 110 147 C 82 147, 62 136, 62 112 Z"
            fill={`url(#${uid}-face)`}
            stroke={hoodStroke}
            strokeWidth="3.8"
          />

          {/* Rosy Chubby Cheeks */}
          <circle cx="78" cy="119" r="13" fill={`url(#${uid}-cheek)`} />
          <circle cx="142" cy="119" r="13" fill={`url(#${uid}-cheek)`} />

          {/* Expressive Kawaii Eyes & Mouth */}
          {eyeStyle === 'wink' ? (
            <g>
              <circle cx="91" cy="109" r="5" fill="#451a03" />
              <circle cx="89.5" cy="107.5" r="1.6" fill="#ffffff" />
              <path
                d="M 123 109 Q 129 103 135 109"
                fill="none"
                stroke="#451a03"
                strokeWidth="3.8"
                strokeLinecap="round"
              />
            </g>
          ) : eyeStyle === 'sparkle' ? (
            <g>
              <circle cx="91" cy="109" r="5.5" fill="#451a03" />
              <circle cx="89.5" cy="107" r="2" fill="#ffffff" />
              <circle cx="93" cy="111" r="1" fill="#ffffff" />
              <circle cx="129" cy="109" r="5.5" fill="#451a03" />
              <circle cx="127.5" cy="107" r="2" fill="#ffffff" />
              <circle cx="131" cy="111" r="1" fill="#ffffff" />
            </g>
          ) : (
            <g>
              <circle cx="91" cy="109" r="5" fill="#451a03" />
              <circle cx="89.5" cy="107.5" r="1.5" fill="#ffffff" />
              <circle cx="129" cy="109" r="5" fill="#451a03" />
              <circle cx="127.5" cy="107.5" r="1.5" fill="#ffffff" />
            </g>
          )}

          {/* Tiny button nose & adorable mouth */}
          <ellipse cx="110" cy="114" rx="3.5" ry="2.4" fill="#451a03" />
          {eyeStyle === 'surprised' ? (
            <ellipse
              cx="110"
              cy="124"
              rx="4.8"
              ry="5.8"
              fill="#fb7185"
              stroke="#451a03"
              strokeWidth="2.5"
            />
          ) : eyeStyle === 'munch' ? (
            <path
              d="M 104 122 Q 110 128 116 122"
              fill="#fb7185"
              stroke="#451a03"
              strokeWidth="2.5"
              strokeLinecap="round"
            />
          ) : (
            <path
              d="M 105 121 Q 107.5 124 110 121 Q 112.5 124 115 121"
              fill="none"
              stroke="#451a03"
              strokeWidth="2.6"
              strokeLinecap="round"
            />
          )}

          {/* Cute Bib / Sailor Collar under chin */}
          <path
            d="M 74 145 Q 110 166 146 145 L 138 164 Q 110 176 82 164 Z"
            fill={collarColor}
            stroke={hoodStroke}
            strokeWidth="3"
            strokeLinejoin="round"
          />

          {/* Two Chubby Round Paws */}
          <circle
            cx="72"
            cy="158"
            r="16"
            fill="#ffffff"
            stroke={hoodStroke}
            strokeWidth="3.5"
          />
          <circle
            cx="148"
            cy="158"
            r="16"
            fill="#ffffff"
            stroke={hoodStroke}
            strokeWidth="3.5"
          />

          {/* Little stubby feet */}
          <ellipse
            cx="82"
            cy="200"
            rx="14"
            ry="8"
            fill={topperType === 'sailor-beret' ? '#fb923c' : hoodColor}
            stroke={hoodStroke}
            strokeWidth="3.2"
          />
          <ellipse
            cx="138"
            cy="200"
            rx="14"
            ry="8"
            fill={topperType === 'sailor-beret' ? '#fb923c' : hoodColor}
            stroke={hoodStroke}
            strokeWidth="3.2"
          />

          {/* Signature Prop held near left paw & Mini Companion near right paw */}
          <text
            x="44"
            y="186"
            fontSize="30"
            textAnchor="middle"
             dominantBaseline="central"
          >
            {propEmoji}
          </text>
          <text
            x="178"
            y="182"
            fontSize="26"
            textAnchor="middle"
            dominantBaseline="central"
          >
            {companionEmoji}
          </text>
        </svg>
      </div>
    );
  }
);
