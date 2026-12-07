import React, { useState, useEffect } from 'react';
import { Sparkles, X, ChevronRight } from 'lucide-react';
import { useBakery } from '../context/BakeryContext';
import { getLevelFromExp } from '../utils/levelSystem';

export const AnimeWalkingCatLuna: React.FC = () => {
  const { entertainment } = useBakery();
  const currentLevel = Math.max(430, getLevelFromExp(entertainment.exp));
  const [modalOpen, setModalOpen] = useState(false);
  const [dialogueOpen, setDialogueOpen] = useState(true);
  const [quoteIndex, setQuoteIndex] = useState(0);

  // Walking and roaming state across screen width
  const [positionX, setPositionX] = useState(100);
  const [isWalking, setIsWalking] = useState(true);
  const [facingRight, setFacingRight] = useState(true);

  const LUNA_ANIMEE_QUOTES = [
    'Meow~ Luna vừa đi dạo một vòng quanh tiệm bánh vừa ngửi thấy mùi bánh quy bơ thơm phức! 🌙',
    'Chủ Tiệm ơi, chạm vào Luna để xem cẩm nang quản lý tiệm bánh & hơn 700 minigame ngọt ngào sắc màu nha! ✨',
    `Đang cày Level ${currentLevel} siêu mượt, săn bách khoa Pokémon và cờ tỷ phú cùng bạn bè! 🎲`,
    'Trong anime, mèo đen trăng khuyết biết đi đứng và nói chuyện là chuyện nhỏ meow! 🐾',
  ];

  // Roaming / walking loop across screen bottom
  useEffect(() => {
    const walkInterval = setInterval(() => {
      setPositionX((prev) => {
        const nextX = prev + (facingRight ? 3 : -3);
        const maxLimit = window.innerWidth - 140;
        if (nextX > maxLimit) {
          setFacingRight(false);
          return maxLimit;
        }
        if (nextX < 40) {
          setFacingRight(true);
          return 40;
        }
        return nextX;
      });
    }, 50);

    return () => clearInterval(walkInterval);
  }, [facingRight]);

  // Periodic speech quote rotation
  useEffect(() => {
    const quoteTimer = setInterval(() => {
      setQuoteIndex((prev) => (prev + 1) % LUNA_ANIMEE_QUOTES.length);
      setDialogueOpen(true);
    }, 8000);
    return () => clearInterval(quoteTimer);
  }, []);

  const FEATURE_GUIDES = [
    {
      title: '🍰 Tiệm Bánh & Đơn Hàng Giấc Mơ',
      desc: 'Quản lý lò nướng ma thuật, làm bánh kem, bánh quy, phục vụ khách hàng ghé tiệm và nhận xu tích lũy mỗi ngày.',
      emoji: '🍰',
      color: 'from-rose-500 to-pink-500',
    },
    {
      title: '🎲 Tiệm Cafe Vũ Trụ Board Game & Bài Uno',
      desc: 'Hội tụ 12 bàn chơi board game trực tuyến (Cờ Caro, Cờ Lật, Cờ Tỷ Phú, Connect 4, Mèo Nổ, Ma Sói...) và bài Uno 108 lá.',
      emoji: '🎲',
      color: 'from-indigo-600 to-purple-600',
    },
    {
      title: '⚡ Bách Khoa 1.025 Pokémon & Kho 37 Pokéball',
      desc: 'Săn bắt Pokémon tại 18 vùng hoang dã, quản lý kho 37 loại Pokéball trong suốt chuẩn ảnh mẫu.',
      emoji: '⚡',
      color: 'from-amber-500 to-orange-500',
    },
    {
      title: '🌸 Xứ Sở Kẹo Que & Vườn Ngọt Ngào (25+ Minigame)',
      desc: 'Trải nghiệm 25+ minigame thư giãn: bẻ bánh quy may mắn, gấp sao giấy, gắp thú bông và trồng hoa.',
      emoji: '🌸',
      color: 'from-pink-500 to-rose-400',
    },
  ];

  return (
    <>
      {/* WALKING ANIME CAT LUNA AT THE BOTTOM OF HOMEPAGE */}
      <div
        style={{
          transform: `translateX(${positionX}px)`,
        }}
        className="fixed bottom-6 z-[9985] flex items-end gap-3 select-none pointer-events-none transition-transform duration-75 ease-linear"
      >
        {/* Speech Bubble */}
        {dialogueOpen && (
          <div className="pointer-events-auto bakery-card max-w-[220px] sm:max-w-xs rounded-2xl p-3 border-2 border-indigo-400 dark:border-indigo-600 bg-white/95 dark:bg-slate-900/95 shadow-xl backdrop-blur-md relative animate-tbgm-cat-bubble">
            <button
              type="button"
              onClick={() => setDialogueOpen(false)}
              className="absolute -top-2 -right-2 w-5 h-5 rounded-full bg-indigo-500 text-white text-[10px] font-bold flex items-center justify-center cursor-pointer shadow-xs hover:bg-indigo-600"
            >
              ×
            </button>
            <div className="flex items-center gap-2">
              <span className="text-xl animate-bounce">🌙</span>
              <div className="min-w-0">
                <h5 className="font-display font-bold text-xs text-[var(--tbgm-text)] flex items-center gap-1">
                  <span>Luna Biết Đi (Lv.{currentLevel})</span>
                  <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                </h5>
                <p className="text-[11px] text-[var(--tbgm-muted)] leading-snug pt-0.5 animate-fadeIn">
                  {LUNA_ANIMEE_QUOTES[quoteIndex]}
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Walking Anime Cat Sprite (Transparent Background, Walking Animation, Flips direction) */}
        <button
          type="button"
          onClick={() => {
            setModalOpen(true);
            setDialogueOpen(false);
          }}
          className={`pointer-events-auto w-24 h-24 sm:w-28 sm:h-28 cursor-pointer relative flex items-center justify-center group bg-transparent border-0 p-0 filter drop-shadow-[0_12px_24px_rgba(99,102,241,0.5)] hover:scale-110 active:scale-95 transition-transform duration-300 ${
            facingRight ? 'scale-x-100' : 'scale-x-[-1]'
          }`}
          title="Bé Mèo Luna Biết Đi — Nhấn để mở cẩm nang"
        >
          <div className="w-full h-full relative flex items-center justify-center animate-bounce">
            <img
              src="/assets/aistudio/9faeb992979b8f74a308394747984770_072395b8.jpg"
              alt="Anime Walking Luna"
              className="w-full h-full object-contain filter contrast-125 brightness-110 mix-blend-screen"
              style={{ mixBlendMode: 'screen' }}
            />
          </div>

          {/* Talking Indicator */}
          <div className="absolute -top-1 right-1 w-6 h-6 rounded-full bg-indigo-600 text-white text-xs font-bold flex items-center justify-center shadow-md animate-ping border-2 border-amber-300">
            💬
          </div>

          {/* Sparkle badge */}
          <span className="absolute bottom-1 left-1 w-5 h-5 rounded-full bg-amber-400 text-slate-950 text-[10px] font-extrabold flex items-center justify-center shadow-xs animate-pulse">
            ✨
          </span>
        </button>
      </div>

      {/* GUIDE MODAL */}
      {modalOpen && (
        <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fadeIn">
          <div className="bakery-card max-w-2xl w-full max-h-[85vh] rounded-3xl p-6 sm:p-8 flex flex-col gap-5 border-2 border-indigo-400 dark:border-indigo-600 bg-white dark:bg-slate-900 shadow-2xl relative overflow-hidden">
            {/* Soft decorative background glow (zero-blur GPU gradient) */}
            <div
              className="absolute -top-20 -right-20 w-52 h-52 rounded-full pointer-events-none"
              style={{ background: 'radial-gradient(circle, rgba(99,102,241,0.22) 0%, transparent 70%)' }}
            />
            <div
              className="absolute -bottom-20 -left-20 w-52 h-52 rounded-full pointer-events-none"
              style={{ background: 'radial-gradient(circle, rgba(168,85,247,0.22) 0%, transparent 70%)' }}
            />

            <div className="flex items-start justify-between gap-4 relative z-10 border-b border-[var(--tbgm-border)] pb-4">
              <div className="flex items-center gap-3.5">
                <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-indigo-600 via-purple-600 to-pink-600 text-white flex items-center justify-center overflow-hidden shadow-md relative border border-amber-300">
                  <img
                    src="/assets/aistudio/9faeb992979b8f74a308394747984770_072395b8.jpg"
                    alt="Luna"
                    className="w-full h-full object-cover mix-blend-screen"
                    style={{ mixBlendMode: 'screen' }}
                  />
                </div>
                <div>
                  <h3 className="font-display font-bold text-xl sm:text-2xl flex items-center gap-2">
                    <span>Cẩm Nang Bé Mèo Luna Biết Đi 🌙</span>
                    <Sparkles className="w-5 h-5 text-indigo-500 animate-spin" />
                  </h3>
                  <p className="text-xs sm:text-sm text-[var(--tbgm-muted)]">
                    Luna đang tuần tra và hướng dẫn toàn bộ tính năng tại giao diện tiệm bánh (Level {currentLevel})!
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="w-9 h-9 rounded-full bg-indigo-100 dark:bg-indigo-950 text-indigo-800 dark:text-indigo-200 font-bold flex items-center justify-center cursor-pointer hover:bg-indigo-200"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto pr-2 space-y-3.5 relative z-10">
              {FEATURE_GUIDES.map((guide) => (
                <div
                  key={guide.title}
                  className="bakery-card p-4 rounded-2xl border border-[var(--tbgm-border)] flex items-center gap-4 bg-white/80 dark:bg-black/25"
                >
                  <div className={`w-12 h-12 rounded-2xl bg-gradient-to-br ${guide.color} text-white flex items-center justify-center text-2xl shrink-0 shadow-sm`}>
                    {guide.emoji}
                  </div>
                  <div className="min-w-0 space-y-1">
                    <h4 className="font-display font-bold text-sm sm:text-base text-[var(--tbgm-text)]">
                      {guide.title}
                    </h4>
                    <p className="text-xs text-[var(--tbgm-muted)] leading-relaxed">
                      {guide.desc}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            <div className="pt-3 border-t border-[var(--tbgm-border)] flex items-center justify-between text-xs font-bold text-[var(--tbgm-muted)] relative z-10">
              <span>🌙 Mèo anime biết đi đứng và nói chuyện thật sự tại màn hình tiệm bánh!</span>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="h-9 px-6 rounded-full bg-gradient-to-r from-indigo-600 to-purple-600 text-white text-xs font-bold shadow-md cursor-pointer hover:opacity-90"
              >
                Đã hiểu meow~ ✨
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
