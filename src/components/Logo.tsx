import React from 'react';

interface LogoProps {
  compact?: boolean;
  onClick?: () => void;
}

export const Logo: React.FC<LogoProps> = ({ compact = false, onClick }) => {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex items-center gap-1.5 sm:gap-2 text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-500 rounded-xl min-w-0 cursor-pointer group"
      aria-label="Tiệm Bánh Giấc Mơ — Trang chủ"
    >
      <div className="relative flex items-center justify-center w-8 h-8 sm:w-9 sm:h-9 rounded-xl overflow-hidden border border-rose-200 dark:border-rose-700/60 shadow-xs transition-transform duration-200 group-hover:scale-105 shrink-0 bg-rose-100">
        <img
          src="/assets/aistudio/b6ebc9a99f867eddd0c15ababb020ca9_548b08c2.jpg"
          alt="Logo"
          className="w-full h-full object-cover"
          referrerPolicy="no-referrer"
        />
      </div>
      {!compact && (
        <div className="leading-tight min-w-0">
          <div className="font-display font-black text-[14px] sm:text-base tracking-tight text-black dark:text-blue-800 truncate">
            Tiệm Bánh Giấc Mơ
          </div>
          <div className="text-[10px] sm:text-[11px] font-black tracking-wide text-black dark:text-blue-700 truncate">
            Dream Bakery · TBGM
          </div>
        </div>
      )}
    </button>
  );
};
