import React, { useEffect, useState } from 'react';
import confetti from 'canvas-confetti';
import QRCode from 'qrcode';
import {
  ArrowRight,
  Copy,
  Download,
  Heart,
  Link2,
  QrCode,
  RotateCw,
  Sparkles,
  Star,
  X,
} from 'lucide-react';
import type { Character } from '../types';
import {
  buildCharacterInviteCopyText,
  buildCharacterWebShareUrl,
  detectCharacterMood,
} from '../utils/characterShareUtils';
import { bakeryAudio } from '../utils/helpers';

interface CharacterCreationRevealModalProps {
  isOpen: boolean;
  character: Character | null;
  isNewCharacter?: boolean;
  onClose: () => void;
  onOpenDetail: (id: string) => void;
  onPushToast: (
    msg: string,
    type?: 'success' | 'error' | 'info' | 'sparkle' | 'fresh-baked'
  ) => void;
}

export const CharacterCreationRevealModal: React.FC<CharacterCreationRevealModalProps> = ({
  isOpen,
  character,
  isNewCharacter = true,
  onClose,
  onOpenDetail,
  onPushToast,
}) => {
  const [flipped, setFlipped] = useState(false);
  const [qrDataUrl, setQrDataUrl] = useState<string>('');

  useEffect(() => {
    if (!isOpen || !character) return;
    setFlipped(false);

    try {
      void confetti({
        particleCount: 80,
        spread: 85,
        origin: { y: 0.58 },
        colors: ['#fb7185', '#f472b6', '#fbbf24', '#c084fc', '#fda4af'],
      });
    } catch {
      // ignore canvas errors
    }
    bakeryAudio.playChime(1174.66);

    const shareUrl = buildCharacterWebShareUrl(character.id);
    QRCode.toDataURL(shareUrl, {
      width: 240,
      margin: 2,
      color: { dark: '#4a1d32', light: '#fff9fb' },
    })
      .then((url) => setQrDataUrl(url))
      .catch(() => setQrDataUrl(''));
  }, [isOpen, character]);

  if (!isOpen || !character) return null;

  const mood = detectCharacterMood(character);
  const shareUrl = buildCharacterWebShareUrl(character.id);

  const stageThemeClass =
    mood === 'midnight'
      ? 'from-[#28123b] via-[#3a1639] to-[#170e26] text-rose-50 border-purple-400/50'
      : mood === 'royal'
        ? 'from-amber-50 via-rose-50 to-pink-100 dark:from-[#322114] dark:via-[#361b2a] dark:to-[#241634] border-amber-300/80 dark:border-amber-600/60'
        : mood === 'playful'
          ? 'from-pink-50 via-sky-50 to-amber-50 dark:from-[#36162b] dark:via-[#1b293f] dark:to-[#332612] border-pink-300/80'
          : 'from-rose-50 via-pink-50 to-amber-50 dark:from-[#381426] dark:via-[#2c152d] dark:to-[#2a191b] border-rose-300/85';

  const handleCopyShareUrl = () => {
    void navigator.clipboard.writeText(shareUrl);
    onPushToast(`Đã sao chép Link Web của "${character.name}"! 🔗`, 'sparkle');
  };

  const handleCopyInvite = () => {
    void navigator.clipboard.writeText(buildCharacterInviteCopyText(character));
    onPushToast(`Đã sao chép Thiệp Mời kèm Link của "${character.name}"! 💌`, 'sparkle');
  };

  const handleDownloadQr = () => {
    if (!qrDataUrl) return;
    const a = document.createElement('a');
    a.href = qrDataUrl;
    a.download = `${(character.name || 'character').replace(/\s+/g, '-').toLowerCase()}-qr.png`;
    a.click();
    onPushToast('Đã tải ảnh Mã QR thẻ nhân vật! 📱', 'sparkle');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm overflow-y-auto">
      <div
        className={`relative w-full max-w-2xl rounded-3xl border-2 bg-gradient-to-br ${stageThemeClass} p-5 sm:p-7 shadow-2xl space-y-5 animate-in fade-in zoom-in-95 duration-300 my-auto`}
      >
        {/* Top bar */}
        <div className="flex items-start justify-between gap-3">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/80 dark:bg-black/45 border border-rose-300/60 text-xs font-extrabold text-[var(--tbgm-primary)]">
              <Sparkles className="w-3.5 h-3.5" />
              <span>
                {isNewCharacter ? 'CHIẾC BÁNH MỚI VỪA RA LÒ 3D!' : 'XEM THỬ HIỆU ỨNG THẺ RA LÒ 3D'}
              </span>
            </div>
            <h2 className="font-display font-bold text-xl sm:text-2xl">
              {character.emoji || '🧁'} {character.name}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="w-9 h-9 rounded-full bg-white/80 dark:bg-black/40 border border-[var(--tbgm-border)] inline-flex items-center justify-center hover:scale-105 transition-transform cursor-pointer text-[var(--tbgm-text)]"
            aria-label="Đóng cửa sổ ra lò"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* 3D Interactive Card Showcase */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-center">
          <div className="md:col-span-6 [perspective:1100px]">
            <div
              onClick={() => {
                setFlipped((f) => !f);
                bakeryAudio.playChime(1046.5);
              }}
              className="relative w-full aspect-[4/5] max-w-[270px] mx-auto transition-transform duration-700 [transform-style:preserve-3d] cursor-pointer"
              style={{
                transform: flipped ? 'rotateY(180deg)' : 'rotateY(0deg)',
              }}
            >
              {/* Card Front */}
              <div className="absolute inset-0 rounded-3xl overflow-hidden border-4 border-white/90 dark:border-rose-400/50 shadow-2xl bg-white dark:bg-[#1f1324] [backface-visibility:hidden] flex flex-col">
                <div className="relative flex-1 overflow-hidden">
                  {character.avatar ? (
                    <img
                      src={character.avatar}
                      alt={character.name}
                      referrerPolicy="no-referrer"
                      style={{
                        objectPosition:
                          !character.avatarPosition || character.avatarPosition.trim().toLowerCase() === 'center'
                            ? 'center top'
                            : character.avatarPosition,
                      }}
                      className={`w-full h-full ${character.avatarFit === 'contain' ? 'object-contain' : 'object-cover'}`}
                    />
                  ) : (
                    <div className="w-full h-full bg-gradient-to-br from-rose-200 via-pink-100 to-amber-100 flex items-center justify-center text-6xl">
                      {character.emoji || '🧁'}
                    </div>
                  )}
                  <div className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-black/80 via-black/35 to-transparent" />

                  {/* Genre / Status Badge */}
                  <div className="absolute top-3 right-3 px-2.5 py-1 rounded-xl bg-rose-600/95 text-white text-[10px] font-extrabold shadow-lg inline-flex items-center gap-1 border border-white/50">
                    <Sparkles className="w-3 h-3" />
                    <span>{character.genre || character.status || 'Mới ra lò'}</span>
                  </div>

                  <div className="absolute bottom-3 left-3 right-3 text-white">
                    <div className="font-display font-bold text-lg leading-tight truncate">
                      {character.name}
                    </div>
                    {character.slogan && (
                      <div className="text-[11px] opacity-90 line-clamp-1 mt-0.5">
                        {character.slogan}
                      </div>
                    )}
                  </div>
                </div>

                <div className="p-3 bg-white/95 dark:bg-black/70 text-[var(--tbgm-text)] flex items-center justify-between gap-2">
                  <div className="inline-flex items-center gap-0.5">
                    {Array.from({ length: Math.max(1, character.sweetness || 5) }).map((_, idx) => (
                      <Star key={idx} className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                    ))}
                  </div>
                  <span className="text-[10px] font-extrabold text-[var(--tbgm-primary)] inline-flex items-center gap-1">
                    <RotateCw className="w-3 h-3" />
                    <span>Chạm xem mặt sau &amp; QR</span>
                  </span>
                </div>
              </div>

              {/* Card Back (Greeting + QR Code) */}
              <div
                className="absolute inset-0 rounded-3xl overflow-hidden border-4 border-rose-300/80 shadow-2xl bg-gradient-to-br from-rose-50 via-white to-amber-50 dark:from-[#26132b] dark:via-[#1e1022] dark:to-[#2e1625] p-4 [backface-visibility:hidden] flex flex-col items-center justify-between text-center text-[var(--tbgm-text)]"
                style={{ transform: 'rotateY(180deg)' }}
              >
                <div className="space-y-1">
                  <div className="text-[10px] font-extrabold uppercase tracking-wider text-[var(--tbgm-primary)]">
                    Thiệp Mời Nhân Vật Web
                  </div>
                  <div className="font-display font-bold text-base truncate max-w-[210px]">
                    {character.name}
                  </div>
                </div>

                {qrDataUrl && (
                  <div className="p-2 rounded-2xl bg-white shadow-md border border-rose-200">
                    <img src={qrDataUrl} alt="QR Code" className="w-32 h-32 rounded-xl" />
                  </div>
                )}

                <div className="p-2.5 rounded-2xl bg-rose-50/90 dark:bg-black/40 border border-rose-200/70 text-[11px] italic leading-snug line-clamp-3">
                  {character.slogan || character.description || character.genre || 'Chào mừng đến với Tiệm Bánh Giấc Mơ ♡'}
                </div>

                <div className="text-[10px] font-bold text-[var(--tbgm-muted)] inline-flex items-center gap-1">
                  <RotateCw className="w-3 h-3" />
                  <span>Chạm để lật lại mặt trước</span>
                </div>
              </div>
            </div>
          </div>

          {/* Right Panel: Link Share + Lock Status + Quick Actions */}
          <div className="md:col-span-6 space-y-3.5">
            <div className="p-4 rounded-2xl bg-white/85 dark:bg-black/40 border border-[var(--tbgm-border)] space-y-2.5 text-[var(--tbgm-text)]">
              <div className="text-xs font-extrabold text-[var(--tbgm-primary)] flex items-center gap-1.5">
                <Link2 className="w-4 h-4" />
                <span>Link Web Riêng Của Nhân Vật</span>
              </div>
              <div className="p-2.5 rounded-xl bg-rose-50/80 dark:bg-black/45 border border-[var(--tbgm-border)] text-[11px] font-mono break-all select-all">
                {shareUrl}
              </div>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={handleCopyShareUrl}
                  className="h-9 px-3 rounded-xl bakery-btn-primary text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Copy className="w-3.5 h-3.5" />
                  <span>Copy Link Web</span>
                </button>
                <button
                  type="button"
                  onClick={handleCopyInvite}
                  className="h-9 px-3 rounded-xl border border-[var(--tbgm-border)] bg-white dark:bg-black/35 text-xs font-bold inline-flex items-center justify-center gap-1.5 hover:border-[var(--tbgm-primary)] cursor-pointer"
                >
                  <Heart className="w-3.5 h-3.5 text-rose-500" />
                  <span>Copy Thiệp Mời</span>
                </button>
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-white/85 dark:bg-black/40 border border-[var(--tbgm-border)] space-y-2 text-[var(--tbgm-text)]">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-extrabold inline-flex items-center gap-1.5">
                  <QrCode className="w-4 h-4 text-[var(--tbgm-primary)]" />
                  <span>Mã QR &amp; Lật Thẻ 3D</span>
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setFlipped((f) => !f);
                    bakeryAudio.playChime(1046.5);
                  }}
                  className="text-xs font-bold text-[var(--tbgm-primary)] hover:underline inline-flex items-center gap-1 cursor-pointer"
                >
                  <RotateCw className="w-3.5 h-3.5" />
                  <span>{flipped ? 'Xem mặt trước' : 'Xem mã QR mặt sau'}</span>
                </button>
              </div>
              <p className="text-[11px] text-[var(--tbgm-muted)] leading-relaxed">
                Khách chỉ cần quét QR hoặc bấm Link Web là mở thẳng hồ sơ <strong>{character.name}</strong> để xem chi tiết &amp; vào Chat Role GGAI ngay!
              </p>
              {qrDataUrl && (
                <button
                  type="button"
                  onClick={handleDownloadQr}
                  className="w-full h-9 px-3 rounded-xl border border-[var(--tbgm-border)] bg-white dark:bg-black/35 text-xs font-bold inline-flex items-center justify-center gap-1.5 hover:border-[var(--tbgm-primary)] cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Tải Ảnh Mã QR (.PNG)</span>
                </button>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2 pt-1">
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenDetail(character.id);
                }}
                className="flex-1 h-11 px-5 rounded-full bakery-btn-primary text-sm font-extrabold inline-flex items-center justify-center gap-2 cursor-pointer shadow-md"
              >
                <span>Mở Hồ Sơ Nhân Vật Ngay</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
