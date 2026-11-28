import React from 'react';
import {
  DECORATOR_FROSTINGS,
  DECORATOR_SPONGES,
  MOOD_FLAVORS,
  RIBBON_COLORS,
  type MoodJarEntry,
  type WishRibbonItem,
} from '../services/sweetGardenStore';

export const CakeDecoratorSvg: React.FC<{
  spongeId: string;
  frostingId: string;
  toppingIds: string[];
  candleNumber: string;
  ribbonId: string;
  dedication?: string;
  size?: number;
}> = ({
  spongeId,
  frostingId,
  toppingIds,
  candleNumber,
  ribbonId,
  dedication,
  size = 240,
}) => {
  const sponge = DECORATOR_SPONGES.find((s) => s.id === spongeId) || DECORATOR_SPONGES[0];
  const frosting =
    DECORATOR_FROSTINGS.find((f) => f.id === frostingId) || DECORATOR_FROSTINGS[0];
  const ribbon = RIBBON_COLORS.find((r) => r.id === ribbonId) || RIBBON_COLORS[0];
  const topSet = new Set(toppingIds);

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 240 240"
      className="mx-auto select-none drop-shadow-sm"
      role="img"
      aria-label="Bánh sinh nhật tự thiết kế"
    >
      {/* Plate shadow & porcelain stand */}
      <ellipse cx="120" cy="212" rx="88" ry="15" fill="#F1D5DF" opacity="0.55" />
      <ellipse cx="120" cy="204" rx="84" ry="14" fill="#FFFFFF" stroke="#F4C7D7" strokeWidth="2.5" />
      <ellipse cx="120" cy="201" rx="68" ry="9" fill="#FFF7FA" />

      {/* Bottom Cake Tier */}
      <rect
        x="48"
        y="134"
        width="144"
        height="64"
        rx="18"
        fill={sponge.fill}
        stroke={sponge.shade}
        strokeWidth="2.5"
      />
      {/* Cream filling stripe */}
      <path
        d="M50 166 Q72 172 95 166 T145 166 T190 166"
        fill="none"
        stroke={frosting.color}
        strokeWidth="6"
        strokeLinecap="round"
        opacity="0.85"
      />

      {/* Bottom Tier Frosting Drip */}
      <path
        d="M48 148 C48 134 62 130 120 130 C178 130 192 134 192 148 L192 154 C184 162 176 150 168 156 C160 164 150 148 140 158 C130 166 122 148 112 156 C102 165 92 148 82 156 C72 164 62 149 48 154 Z"
        fill={frosting.color}
        stroke={frosting.highlight}
        strokeWidth="1.5"
      />

      {/* Top Cake Tier */}
      <rect
        x="72"
        y="84"
        width="96"
        height="52"
        rx="16"
        fill={sponge.fill}
        stroke={sponge.shade}
        strokeWidth="2.5"
      />
      {/* Top Tier Frosting Drip */}
      <path
        d="M72 96 C72 84 84 80 120 80 C156 80 168 84 168 96 L168 103 C160 112 152 100 144 108 C136 115 128 100 120 109 C112 116 104 100 96 108 C88 115 80 100 72 103 Z"
        fill={frosting.color}
        stroke={frosting.highlight}
        strokeWidth="1.5"
      />

      {/* Sugar Pearls */}
      {topSet.has('sugar-pearls') && (
        <g>
          {[62, 82, 102, 120, 138, 158, 178].map((x) => (
            <circle key={x} cx={x} cy="192" r="4" fill="#FFFFFF" stroke="#F9A8D4" strokeWidth="1.2" />
          ))}
          {[84, 102, 120, 138, 156].map((x) => (
            <circle key={x} cx={x} cy="132" r="3.5" fill="#FFFFFF" stroke="#F9A8D4" strokeWidth="1.2" />
          ))}
        </g>
      )}

      {/* Strawberries */}
      {topSet.has('strawberries') && (
        <g>
          {[88, 120, 152].map((cx) => (
            <g key={cx} transform={`translate(${cx}, 76)`}>
              <path
                d="M0 -9 C7 -9 10 -2 0 9 C-10 -2 -7 -9 0 -9 Z"
                fill="#F43F5E"
                stroke="#BE123C"
                strokeWidth="1.2"
              />
              <path d="M-5 -8 L0 -12 L5 -8 L2 -6 L0 -9 L-2 -6 Z" fill="#22C55E" />
              <circle cx="-2" cy="-2" r="0.9" fill="#FFE4E6" />
              <circle cx="2" cy="0" r="0.9" fill="#FFE4E6" />
              <circle cx="0" cy="4" r="0.9" fill="#FFE4E6" />
            </g>
          ))}
        </g>
      )}

      {/* Ribbon Bow */}
      {topSet.has('ribbon-bow') && (
        <g transform="translate(120, 134)">
          <path d="M0 0 C-18 -14 -26 6 -6 8 Z" fill={ribbon.hex} stroke="#FFFFFF" strokeWidth="1.2" />
          <path d="M0 0 C18 -14 26 6 6 8 Z" fill={ribbon.hex} stroke="#FFFFFF" strokeWidth="1.2" />
          <path d="M-3 4 L-12 22 L-4 18 Z" fill={ribbon.hex} />
          <path d="M3 4 L12 22 L4 18 Z" fill={ribbon.hex} />
          <circle cx="0" cy="3" r="5" fill={ribbon.hex} stroke="#FFFFFF" strokeWidth="1.5" />
        </g>
      )}

      {/* Candy Hearts */}
      {topSet.has('candy-hearts') && (
        <g>
          {[
            { x: 64, y: 176, c: '#FB7185' },
            { x: 176, y: 176, c: '#F472B6' },
            { x: 96, y: 118, c: '#FB7185' },
            { x: 144, y: 118, c: '#38BDF8' },
          ].map((h, i) => (
            <path
              key={i}
              d={`M ${h.x} ${h.y + 5} C ${h.x - 8} ${h.y - 2} ${h.x - 6} ${h.y - 9} ${h.x} ${h.y - 4} C ${h.x + 6} ${h.y - 9} ${h.x + 8} ${h.y - 2} ${h.x} ${h.y + 5} Z`}
              fill={h.c}
              stroke="#FFFFFF"
              strokeWidth="1"
            />
          ))}
        </g>
      )}

      {/* Sakura Petals */}
      {topSet.has('sakura-petals') && (
        <g>
          {[
            { x: 62, y: 148 },
            { x: 178, y: 148 },
            { x: 102, y: 84 },
            { x: 138, y: 84 },
          ].map((p, idx) => (
            <g key={idx} transform={`translate(${p.x}, ${p.y})`}>
              {[0, 72, 144, 216, 288].map((deg) => (
                <ellipse
                  key={deg}
                  cx="0"
                  cy="-5"
                  rx="3"
                  ry="5"
                  fill="#FBCFE8"
                  stroke="#F472B6"
                  strokeWidth="0.8"
                  transform={`rotate(${deg})`}
                />
              ))}
              <circle cx="0" cy="0" r="2.2" fill="#FDE047" />
            </g>
          ))}
        </g>
      )}

      {/* Gold Stars */}
      {topSet.has('gold-stars') && (
        <g>
          {[
            { x: 54, y: 104 },
            { x: 186, y: 104 },
            { x: 78, y: 60 },
            { x: 162, y: 60 },
          ].map((s, idx) => (
            <polygon
              key={idx}
              points="0,-8 2.4,-2.5 8,-2.5 3.4,1 5,6.8 0,3.5 -5,6.8 -3.4,1 -8,-2.5 -2.4,-2.5"
              transform={`translate(${s.x}, ${s.y})`}
              fill="#FACC15"
              stroke="#CA8A04"
              strokeWidth="1"
            />
          ))}
        </g>
      )}

      {/* Candle */}
      <g transform="translate(120, 44)">
        <rect
          x="-8"
          y="6"
          width="16"
          height="32"
          rx="5"
          fill="#FFFFFF"
          stroke={ribbon.hex}
          strokeWidth="2"
        />
        <line x1="-8" y1="14" x2="8" y2="20" stroke={ribbon.hex} strokeWidth="2.5" opacity="0.6" />
        <line x1="-8" y1="24" x2="8" y2="30" stroke={ribbon.hex} strokeWidth="2.5" opacity="0.6" />
        {/* Flame */}
        <path
          d="M0 -14 C6 -5 6 2 0 5 C-6 2 -6 -5 0 -14 Z"
          fill="#FBBF24"
        />
        <path
          d="M0 -8 C3 -3 3 1 0 3 C-3 1 -3 -3 0 -8 Z"
          fill="#FEF08A"
        />
        {candleNumber && (
          <text
            x="0"
            y="26"
            textAnchor="middle"
            fontSize="11"
            fontWeight="800"
            fill={ribbon.text}
          >
            {candleNumber.slice(0, 3)}
          </text>
        )}
      </g>

      {/* Dedication Chocolate Plaque */}
      {dedication && dedication.trim() && (
        <g transform="translate(120, 180)">
          <rect
            x="-48"
            y="-12"
            width="96"
            height="22"
            rx="8"
            fill="#FFFBEB"
            stroke={ribbon.hex}
            strokeWidth="1.5"
          />
          <text
            x="0"
            y="3"
            textAnchor="middle"
            fontSize="9.5"
            fontWeight="700"
            fill="#7C2D12"
          >
            {dedication.trim().slice(0, 16)}
          </text>
        </g>
      )}
    </svg>
  );
};

export const MiniFriendshipCakeSvg: React.FC<{
  spongeColor: string;
  frostingColor: string;
  ribbonColor: string;
  size?: number;
}> = ({ spongeColor, frostingColor, ribbonColor, size = 64 }) => (
  <svg width={size} height={size} viewBox="0 0 80 80" className="shrink-0 select-none">
    <ellipse cx="40" cy="68" rx="30" ry="6" fill="#FBCFE8" opacity="0.5" />
    <rect x="16" y="34" width="48" height="30" rx="9" fill={spongeColor} stroke={frostingColor} strokeWidth="2" />
    <path
      d="M16 41 C16 34 24 31 40 31 C56 31 64 34 64 41 L64 44 C58 49 52 42 46 46 C40 50 34 42 28 46 C22 49 19 43 16 44 Z"
      fill={frostingColor}
    />
    {/* Gift ribbon */}
    <rect x="36" y="33" width="8" height="31" fill={ribbonColor} opacity="0.85" />
    <path d="M40 32 C28 20 22 30 35 33 Z" fill={ribbonColor} />
    <path d="M40 32 C52 20 58 30 45 33 Z" fill={ribbonColor} />
    <circle cx="40" cy="32" r="4" fill="#FFFFFF" stroke={ribbonColor} strokeWidth="2" />
    <circle cx="28" cy="24" r="3" fill="#FDE047" />
    <circle cx="53" cy="22" r="2.5" fill="#F472B6" />
  </svg>
);

const TREE_RIBBON_ANCHORS = [
  { x: 86, y: 120 },
  { x: 132, y: 98 },
  { x: 184, y: 92 },
  { x: 242, y: 96 },
  { x: 294, y: 112 },
  { x: 332, y: 142 },
  { x: 112, y: 158 },
  { x: 162, y: 142 },
  { x: 218, y: 136 },
  { x: 272, y: 148 },
  { x: 146, y: 182 },
  { x: 288, y: 182 },
];

export const WishingTreeSvg: React.FC<{
  wishes: WishRibbonItem[];
  selectedWishId: string | null;
  onSelectWish: (wish: WishRibbonItem) => void;
}> = ({ wishes, selectedWishId, onSelectWish }) => {
  const visibleWishes = wishes.slice(0, 12);

  return (
    <svg
      viewBox="0 0 420 290"
      className="w-full max-w-[540px] mx-auto select-none"
      role="img"
      aria-label="Cây Ước Nguyện treo dải lụa anh đào"
    >
      <defs>
        <linearGradient id="skyGradTree" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#FFF1F5" />
          <stop offset="100%" stopColor="#FCE7F3" />
        </linearGradient>
        <linearGradient id="trunkGrad" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#8B5E3C" />
          <stop offset="55%" stopColor="#A47148" />
          <stop offset="100%" stopColor="#7C4D2B" />
        </linearGradient>
      </defs>

      {/* Soft Pastel Sky Backdrop */}
      <rect x="0" y="0" width="420" height="290" rx="24" fill="url(#skyGradTree)" />
      {/* Hill */}
      <ellipse cx="210" cy="278" rx="220" ry="38" fill="#DCFCE7" />
      <ellipse cx="210" cy="282" rx="180" ry="26" fill="#BBF7D0" opacity="0.65" />

      {/* Trunk & Branches */}
      <path
        d="M194 268 C198 220 198 186 184 156 C168 136 132 126 98 124 M226 268 C222 220 222 186 238 156 C258 134 294 126 326 128 M210 268 L210 144 C210 120 196 102 178 88 M210 148 C218 122 238 104 262 94"
        fill="none"
        stroke="url(#trunkGrad)"
        strokeWidth="16"
        strokeLinecap="round"
      />
      <path
        d="M192 268 C200 228 202 186 210 156 C218 186 220 228 228 268 Z"
        fill="url(#trunkGrad)"
      />

      {/* Cherry Blossom Canopy Clouds */}
      <g opacity="0.96">
        <circle cx="104" cy="128" r="46" fill="#FBCFE8" />
        <circle cx="152" cy="96" r="54" fill="#F9A8D4" />
        <circle cx="214" cy="82" r="62" fill="#FBCFE8" />
        <circle cx="276" cy="98" r="54" fill="#F9A8D4" />
        <circle cx="322" cy="134" r="44" fill="#FBCFE8" />
        <circle cx="146" cy="140" r="38" fill="#FCE7F3" />
        <circle cx="268" cy="142" r="40" fill="#FCE7F3" />
        <circle cx="210" cy="118" r="46" fill="#FDF2F8" opacity="0.7" />
      </g>

      {/* Floating Petals */}
      {[
        { x: 52, y: 74 },
        { x: 368, y: 84 },
        { x: 74, y: 204 },
        { x: 356, y: 214 },
        { x: 162, y: 224 },
      ].map((pt, i) => (
        <ellipse
          key={i}
          cx={pt.x}
          cy={pt.y}
          rx="5"
          ry="3"
          fill="#F472B6"
          opacity="0.45"
          transform={`rotate(${i * 35} ${pt.x} ${pt.y})`}
        />
      ))}

      {/* Hanging Clickable Silk Ribbons */}
      {visibleWishes.map((wish, idx) => {
        const anchor = TREE_RIBBON_ANCHORS[(wish.slotIndex ?? idx) % TREE_RIBBON_ANCHORS.length];
        const colorMeta =
          RIBBON_COLORS.find((c) => c.id === wish.ribbonColor) || RIBBON_COLORS[0];
        const isSelected = wish.id === selectedWishId;
        const tilt = idx % 2 === 0 ? -5 : 5;

        return (
          <g
            key={wish.id}
            transform={`translate(${anchor.x}, ${anchor.y}) rotate(${isSelected ? 0 : tilt})`}
            onClick={() => onSelectWish(wish)}
            className="cursor-pointer transition-transform duration-200 hover:scale-110"
            role="button"
            tabIndex={0}
            aria-label={`Đọc điều ước của ${wish.author}`}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                onSelectWish(wish);
              }
            }}
          >
            {/* Tie string */}
            <line x1="0" y1="-8" x2="0" y2="4" stroke="#9D174D" strokeWidth="1.5" />
            <circle cx="0" cy="-6" r="3" fill={colorMeta.hex} />
            {/* Ribbon strip */}
            <path
              d="M-9 4 L9 4 L11 46 L0 39 L-11 46 Z"
              fill={colorMeta.bg}
              stroke={isSelected ? '#E11D48' : colorMeta.border}
              strokeWidth={isSelected ? 2.6 : 1.8}
            />
            <text x="0" y="23" textAnchor="middle" fontSize="12">
              {wish.charm || '🌸'}
            </text>
            <circle cx="0" cy="32" r="2.2" fill={colorMeta.hex} opacity="0.7" />
          </g>
        );
      })}
    </svg>
  );
};

export const MoodJarSvg: React.FC<{
  entries: MoodJarEntry[];
  selectedDateKey: string | null;
  onSelectEntry: (entry: MoodJarEntry) => void;
}> = ({ entries, selectedDateKey, onSelectEntry }) => {
  const sorted = [...entries].sort((a, b) => a.dateKey.localeCompare(b.dateKey)).slice(0, 31);

  return (
    <svg
      viewBox="0 0 240 280"
      className="w-full max-w-[240px] mx-auto select-none"
      role="img"
      aria-label="Hũ thủy tinh đựng kẹo tâm trạng"
    >
      <defs>
        <linearGradient id="jarGlass" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.88" />
          <stop offset="50%" stopColor="#FFF5F8" stopOpacity="0.62" />
          <stop offset="100%" stopColor="#FCE7F3" stopOpacity="0.82" />
        </linearGradient>
      </defs>

      {/* Cork Lid & Pastel Ribbon */}
      <rect x="76" y="18" width="88" height="22" rx="8" fill="#E6B98A" stroke="#B6804D" strokeWidth="2" />
      <rect x="66" y="38" width="108" height="14" rx="7" fill="#FFFFFF" stroke="#F4A5C0" strokeWidth="2" />
      <rect x="68" y="50" width="104" height="8" rx="4" fill="#FB7185" />
      <path d="M120 54 C106 44 100 58 114 59 Z" fill="#F43F5E" />
      <path d="M120 54 C134 44 140 58 126 59 Z" fill="#F43F5E" />
      <circle cx="120" cy="54" r="4" fill="#FFF1F2" stroke="#F43F5E" strokeWidth="1.5" />

      {/* Glass Jar Body */}
      <path
        d="M66 58 C46 68 38 92 38 122 L38 228 C38 250 56 264 80 264 L160 264 C184 264 202 250 202 228 L202 122 C202 92 194 68 174 58 Z"
        fill="url(#jarGlass)"
        stroke="#F4A5C0"
        strokeWidth="3"
      />

      {/* Stacked Candy/Ice-Cream Spheres inside jar */}
      {sorted.map((entry, idx) => {
        const flavor = MOOD_FLAVORS.find((f) => f.id === entry.moodId) || MOOD_FLAVORS[0];
        const cols = 5;
        const row = Math.floor(idx / cols);
        const col = idx % cols;
        const rowOffset = row % 2 === 1 ? 10 : 0;
        const cx = 64 + col * 28 + rowOffset - (row % 2 === 1 && col === 4 ? 12 : 0);
        const cy = 242 - row * 26;
        if (cy < 78) return null;
        const isSel = selectedDateKey === entry.dateKey;

        return (
          <g
            key={entry.dateKey}
            onClick={() => onSelectEntry(entry)}
            className="cursor-pointer transition-transform duration-150 hover:scale-110"
            role="button"
            tabIndex={0}
            aria-label={`Tâm trạng ngày ${entry.dateKey}: ${flavor.label}`}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                onSelectEntry(entry);
              }
            }}
          >
            <circle
              cx={cx}
              cy={cy}
              r={isSel ? 15 : 13.5}
              fill={flavor.color}
              stroke={isSel ? '#111827' : '#FFFFFF'}
              strokeWidth={isSel ? 2.4 : 1.8}
            />
            <circle cx={cx - 4} cy={cy - 4} r="3.5" fill={flavor.highlight} opacity="0.85" />
            <text x={cx} y={cy + 4} textAnchor="middle" fontSize="11">
              {flavor.emoji}
            </text>
          </g>
        );
      })}

      {/* Glass Shine Highlights */}
      <path
        d="M52 106 L52 222"
        stroke="#FFFFFF"
        strokeWidth="5"
        strokeLinecap="round"
        opacity="0.55"
      />
      <path
        d="M188 118 L188 190"
        stroke="#FFFFFF"
        strokeWidth="3"
        strokeLinecap="round"
        opacity="0.4"
      />

      {sorted.length === 0 && (
        <text
          x="120"
          y="168"
          textAnchor="middle"
          fontSize="12"
          fontWeight="600"
          fill="#9D174D"
          opacity="0.65"
        >
          Thả viên kem đầu tiên ♡
        </text>
      )}
    </svg>
  );
};
