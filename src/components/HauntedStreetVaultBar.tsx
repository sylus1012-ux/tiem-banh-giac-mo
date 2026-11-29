import React, { useEffect, useState } from 'react';
import {
  BookOpen,
  Flame,
  Plus,
  Shuffle,
  Skull,
  Trash2,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { bakeryAudio } from '../utils/helpers';

export interface HauntedEffectPreset {
  id: string;
  index: number;
  name: string;
  emoji: string;
  particles: [string, string, string];
  overlayClass: string;
  lore: string;
  soundStyle:
    | 'circus-waltz'
    | 'gothic-organ'
    | 'porcelain-box'
    | 'manor-piano'
    | 'crypt-violin'
    | 'midnight-clock';
  sfxKind: 'wind' | 'creak' | 'heartbeat';
}

export const HAUNTED_16_EFFECTS: HauntedEffectPreset[] = [
  {
    id: 'ef-blood-moon',
    index: 1,
    name: 'Trăng Đêm Huyết Nguyệt',
    emoji: '🌕',
    particles: ['🌙', '🌑', '🦇'],
    overlayClass: 'from-slate-950/35 via-indigo-950/25 to-zinc-950/35 border-indigo-300/65',
    lore: 'Ánh trăng lạnh lẽo phủ kín mái ngói Khu Phố Ma Ám mỗi khi đồng hồ điểm 00:00.',
    soundStyle: 'gothic-organ',
    sfxKind: 'wind',
  },
  {
    id: 'ef-grave-mist',
    index: 2,
    name: 'Sương Mù Nghĩa Địa Cổ',
    emoji: '🌫️',
    particles: ['👻', '🌫️', '🕯️'],
    overlayClass: 'from-slate-950/35 via-slate-900/25 to-indigo-950/35 border-slate-300/65',
    lore: 'Làn sương trắng đục bò sát mặt đá cuội mang theo tiếng thì thầm từ những ngôi mộ cổ.',
    soundStyle: 'manor-piano',
    sfxKind: 'wind',
  },
  {
    id: 'ef-clock-0333',
    index: 3,
    name: 'Đồng Hồ Dừng Lúc 03:33',
    emoji: '🕰️',
    particles: ['🕰️', '⏳', '👁️'],
    overlayClass: 'from-zinc-950/35 via-slate-900/25 to-amber-950/30 border-amber-300/65',
    lore: 'Kim giây đông cứng ở khung giờ quỷ dữ 03:33, chỉ còn tiếng quả lắc vọng từ tầng hầm.',
    soundStyle: 'midnight-clock',
    sfxKind: 'heartbeat',
  },
  {
    id: 'ef-porcelain-doll',
    index: 4,
    name: 'Ánh Nhìn Búp Bê Sứ',
    emoji: '🪆',
    particles: ['🪆', '🪡', '🤍'],
    overlayClass: 'from-slate-950/35 via-purple-950/25 to-indigo-950/35 border-purple-300/65',
    lore: 'Đôi mắt thủy tinh của con búp bê khâu miệng khẽ liếc nhìn theo từng bước chân bạn.',
    soundStyle: 'porcelain-box',
    sfxKind: 'creak',
  },
  {
    id: 'ef-pumpkin-flame',
    index: 5,
    name: 'Ngọn Lửa Bí Ngô Ma Quái',
    emoji: '🎃',
    particles: ['🎃', '🔥', '🕷️'],
    overlayClass: 'from-slate-950/35 via-zinc-900/25 to-orange-950/30 border-orange-300/70',
    lore: 'Hàng chục chiếc đèn bí ngô tự bùng lửa xanh tím dẫn lối vào ngõ cụt Halloween.',
    soundStyle: 'circus-waltz',
    sfxKind: 'wind',
  },
  {
    id: 'ef-cursed-mirror',
    index: 6,
    name: 'Gương Cổ Nứt Đôi',
    emoji: '🪞',
    particles: ['🪞', '🕸️', '🖤'],
    overlayClass: 'from-purple-950/35 via-slate-950/25 to-zinc-950/35 border-violet-300/65',
    lore: 'Phản chiếu trong gương luôn chậm hơn chuyển động thật của bạn đúng nửa nhịp tim.',
    soundStyle: 'crypt-violin',
    sfxKind: 'creak',
  },
  {
    id: 'ef-evp-666',
    index: 7,
    name: 'Nhiễu Sóng Radio 66.6 MHz',
    emoji: '📻',
    particles: ['📻', '⚡', '📡'],
    overlayClass: 'from-emerald-950/30 via-slate-950/25 to-zinc-950/35 border-emerald-300/65',
    lore: 'Tiếng rè rè đứt quãng phát ra mật mã kêu cứu từ căn phòng số 13 đã bị khóa kín.',
    soundStyle: 'midnight-clock',
    sfxKind: 'heartbeat',
  },
  {
    id: 'ef-haunted-circus',
    index: 8,
    name: 'Lều Xiếc Chú Hề Bóng Đêm',
    emoji: '🎪',
    particles: ['🎪', '🤡', '🎭'],
    overlayClass: 'from-indigo-950/35 via-purple-950/25 to-slate-950/35 border-amber-300/70',
    lore: 'Tiếng kèn gọi khách méo mó vang lên giữa rạp xiếc bỏ hoang suốt nửa thế kỷ.',
    soundStyle: 'circus-waltz',
    sfxKind: 'creak',
  },
  {
    id: 'ef-crimson-candles',
    index: 9,
    name: '5 Ngọn Nến Đen Cầu Hồn',
    emoji: '🕯️',
    particles: ['🕯️', '✨', '💀'],
    overlayClass: 'from-zinc-950/35 via-slate-950/25 to-amber-950/30 border-amber-300/65',
    lore: 'Ngọn lửa nến đứng thẳng tắp dù gió lạnh buốt thổi tung rèm cửa sổ.',
    soundStyle: 'gothic-organ',
    sfxKind: 'wind',
  },
  {
    id: 'ef-vhs-glitch',
    index: 10,
    name: 'Cuộn Băng VHS Tầng Hầm',
    emoji: '📼',
    particles: ['📼', '📺', '👁️'],
    overlayClass: 'from-cyan-950/30 via-slate-950/25 to-indigo-950/35 border-cyan-300/65',
    lore: 'Mỗi lần tua lại khung hình thứ 13, bóng đen cao lêu nghêu lại tiến sát ống kính hơn.',
    soundStyle: 'manor-piano',
    sfxKind: 'heartbeat',
  },
  {
    id: 'ef-spider-web',
    index: 11,
    name: 'Mạng Nhện Phủ Kín Lối Đi',
    emoji: '🕸️',
    particles: ['🕸️', '🕷️', '🗝️'],
    overlayClass: 'from-stone-950/35 via-zinc-900/25 to-slate-950/35 border-zinc-300/65',
    lore: 'Những sợi tơ bạc giăng ngang hành lang rung lên mỗi khi có vật vô hình lướt qua.',
    soundStyle: 'crypt-violin',
    sfxKind: 'creak',
  },
  {
    id: 'ef-blood-rain',
    index: 12,
    name: 'Mưa Tro Tàn Đêm Bão',
    emoji: '🌧️',
    particles: ['🌧️', '🥀', '⛈️'],
    overlayClass: 'from-slate-950/35 via-indigo-950/25 to-zinc-900/35 border-sky-300/65',
    lore: 'Từng giọt mưa lạnh buốt rơi lộp độp trên mái tôn như tiếng gõ cửa đòi chuộc lời hứa cũ.',
    soundStyle: 'gothic-organ',
    sfxKind: 'wind',
  },
  {
    id: 'ef-whisper-shadow',
    index: 13,
    name: 'Cái Bóng Không Chủ Nhân',
    emoji: '👤',
    particles: ['👤', '👣', '🌑'],
    overlayClass: 'from-slate-950/35 via-purple-950/25 to-zinc-950/35 border-indigo-300/65',
    lore: 'Dưới ánh đèn đường vàng vọt, có tới hai cái bóng đang đứng ngay dưới chân bạn.',
    soundStyle: 'manor-piano',
    sfxKind: 'heartbeat',
  },
  {
    id: 'ef-violet-poison',
    index: 14,
    name: 'Lọ Độc Dược Belladonna Tím',
    emoji: '🧪',
    particles: ['🧪', '☠️', '💜'],
    overlayClass: 'from-purple-950/35 via-indigo-950/25 to-slate-950/35 border-fuchsia-300/65',
    lore: 'Hương hoa cà độc dược ngọt ngào đến mê muội bốc lên từ chiếc vạc đồng cổ.',
    soundStyle: 'porcelain-box',
    sfxKind: 'wind',
  },
  {
    id: 'ef-creaking-door',
    index: 15,
    name: 'Cánh Cửa Phòng Số 13 Hé Mở',
    emoji: '🚪',
    particles: ['🚪', '🗝️', '👀'],
    overlayClass: 'from-zinc-950/35 via-slate-950/25 to-indigo-950/35 border-amber-300/65',
    lore: 'Tiếng bản lề rỉ sét kẽo kẹt vang lên dù ổ khóa đồng vẫn còn nguyên vẹn bên ngoài.',
    soundStyle: 'midnight-clock',
    sfxKind: 'creak',
  },
  {
    id: 'ef-bat-swarm',
    index: 16,
    name: 'Bầy Dơi Hầm Rượu Thức Giấc',
    emoji: '🦇',
    particles: ['🦇', '🌙', '🔪'],
    overlayClass: 'from-indigo-950/35 via-slate-950/25 to-zinc-950/35 border-indigo-300/70',
    lore: 'Hàng trăm đôi cánh đen rợp trời bay túa ra từ tháp chuông cổ khi đêm vừa buông.',
    soundStyle: 'crypt-violin',
    sfxKind: 'wind',
  },
];

interface HauntedNoteRecord {
  id: string;
  text: string;
  effectName: string;
  createdAt: string;
}

const NOTEBOOK_STORAGE_KEY = 'tbgm_haunted_street_notebook_v1';

function readNotebookState(): { discoveredIds: string[]; notes: HauntedNoteRecord[] } {
  try {
    const raw = localStorage.getItem(NOTEBOOK_STORAGE_KEY);
    if (!raw) return { discoveredIds: [HAUNTED_16_EFFECTS[0].id], notes: [] };
    const parsed = JSON.parse(raw) as {
      discoveredIds?: string[];
      notes?: HauntedNoteRecord[];
    };
    return {
      discoveredIds: Array.isArray(parsed.discoveredIds)
        ? parsed.discoveredIds
        : [HAUNTED_16_EFFECTS[0].id],
      notes: Array.isArray(parsed.notes) ? parsed.notes.slice(0, 30) : [],
    };
  } catch {
    return { discoveredIds: [HAUNTED_16_EFFECTS[0].id], notes: [] };
  }
}

function saveNotebookState(state: { discoveredIds: string[]; notes: HauntedNoteRecord[] }) {
  try {
    localStorage.setItem(NOTEBOOK_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // ignore quota errors
  }
}

const ACTIVE_EFFECT_STORAGE_KEY = 'tbgm_haunted_active_effect_v1';

function readActiveEffect(): HauntedEffectPreset {
  try {
    const raw = localStorage.getItem(ACTIVE_EFFECT_STORAGE_KEY);
    if (raw) {
      const found = HAUNTED_16_EFFECTS.find((e) => e.id === raw);
      if (found) return found;
    }
  } catch {
    // ignore storage errors
  }
  return HAUNTED_16_EFFECTS[Math.floor(Math.random() * HAUNTED_16_EFFECTS.length)];
}

interface HauntedStreetVaultBarProps {
  activeEffect?: HauntedEffectPreset;
  onSelectEffect?: (effect: HauntedEffectPreset) => void;
}

export const HauntedStreetVaultBar: React.FC<HauntedStreetVaultBarProps> = ({
  activeEffect: controlledEffect,
  onSelectEffect: controlledOnSelect,
}) => {
  const [internalEffect, setInternalEffect] = useState<HauntedEffectPreset>(() =>
    readActiveEffect()
  );
  const activeEffect = controlledEffect ?? internalEffect;
  const selectEffect = (ef: HauntedEffectPreset) => {
    setInternalEffect(ef);
    try {
      localStorage.setItem(ACTIVE_EFFECT_STORAGE_KEY, ef.id);
    } catch {
      // ignore storage errors
    }
    controlledOnSelect?.(ef);
  };
  const [notebookOpen, setNotebookOpen] = useState(false);
  const [soundPlaying, setSoundPlaying] = useState(false);
  const [ambientOn, setAmbientOn] = useState(false);
  const [autoShuffle, setAutoShuffle] = useState(false);
  const [noteInput, setNoteInput] = useState('');
  const [notebook, setNotebook] = useState<{
    discoveredIds: string[];
    notes: HauntedNoteRecord[];
  }>(() => readNotebookState());

  useEffect(() => {
    return () => {
      bakeryAudio.stopHauntedMelody();
      bakeryAudio.stopAmbientHorror();
    };
  }, []);

  const markDiscovered = (id: string) => {
    setNotebook((prev) => {
      if (prev.discoveredIds.includes(id)) return prev;
      const next = { ...prev, discoveredIds: [...prev.discoveredIds, id] };
      saveNotebookState(next);
      return next;
    });
  };

  const triggerRandomEffect = (withSound = true) => {
    const pool = HAUNTED_16_EFFECTS.filter((e) => e.id !== activeEffect.id);
    const picked = pool[Math.floor(Math.random() * pool.length)] || HAUNTED_16_EFFECTS[0];
    selectEffect(picked);
    markDiscovered(picked.id);
    if (withSound) {
      bakeryAudio.playHorrorSampleOnce(picked.sfxKind);
      if (soundPlaying) {
        bakeryAudio.startHauntedMelody(picked.soundStyle);
      }
    }
  };

  useEffect(() => {
    if (!autoShuffle) return;
    const id = window.setInterval(() => {
      const pool = HAUNTED_16_EFFECTS.filter((e) => e.id !== activeEffect.id);
      const picked = pool[Math.floor(Math.random() * pool.length)] || HAUNTED_16_EFFECTS[0];
      selectEffect(picked);
      markDiscovered(picked.id);
      if (soundPlaying) {
        bakeryAudio.playHorrorSampleOnce(picked.sfxKind);
      }
    }, 6500);
    return () => window.clearInterval(id);
  }, [autoShuffle, activeEffect.id, controlledOnSelect, soundPlaying]);

  const toggleHauntedBgm = () => {
    if (soundPlaying) {
      bakeryAudio.stopHauntedMelody();
      setSoundPlaying(false);
    } else {
      bakeryAudio.startHauntedMelody(activeEffect.soundStyle);
      setSoundPlaying(true);
    }
  };

  const toggleAmbient = () => {
    const next = !ambientOn;
    setAmbientOn(next);
    bakeryAudio.setAmbientHorror(next);
  };

  const playRandomSfx = () => {
    const kinds: Array<'wind' | 'creak' | 'heartbeat'> = ['wind', 'creak', 'heartbeat'];
    const kind = kinds[Math.floor(Math.random() * kinds.length)];
    if (Math.random() < 0.28) {
      bakeryAudio.playHauntedCircusFanfare();
    } else {
      bakeryAudio.playHorrorSampleOnce(kind);
    }
  };

  const addHauntedNote = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = noteInput.trim();
    if (!clean) return;
    const entry: HauntedNoteRecord = {
      id: `hn-${Date.now()}`,
      text: clean,
      effectName: `${activeEffect.emoji} ${activeEffect.name}`,
      createdAt: new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' }),
    };
    setNotebook((prev) => {
      const next = { ...prev, notes: [entry, ...prev.notes].slice(0, 30) };
      saveNotebookState(next);
      return next;
    });
    setNoteInput('');
    bakeryAudio.playHorrorSampleOnce('creak');
  };

  const deleteHauntedNote = (id: string) => {
    setNotebook((prev) => {
      const next = { ...prev, notes: prev.notes.filter((n) => n.id !== id) };
      saveNotebookState(next);
      return next;
    });
  };

  return (
    <div className="space-y-3 tbgm-permanent-white text-white">
      {/* Compact Haunted Controls Toolbar inside Khu Phố Ma Ám */}
      <div
        className={`relative overflow-hidden rounded-2xl border bg-gradient-to-br ${activeEffect.overlayClass} backdrop-blur-[2px] p-3.5 space-y-3 shadow-md transition-all duration-500`}
      >
        <span className="pointer-events-none select-none absolute top-2 right-3 text-xl opacity-55 tbgm-cook-float-1">
          {activeEffect.particles[0]}
        </span>
        <span className="pointer-events-none select-none absolute bottom-2 right-10 text-base opacity-45 tbgm-cook-float-2">
          {activeEffect.particles[1]}
        </span>
        <span className="pointer-events-none select-none absolute top-1/2 right-6 text-base opacity-40 tbgm-cook-float-3">
          {activeEffect.particles[2]}
        </span>
        <div className="relative z-10 space-y-2.5 drop-shadow-[0_1px_2px_rgba(0,0,0,0.85)]">
          <div className="min-w-0 pr-8">
            <div className="text-[11px] font-extrabold text-amber-200 flex items-center gap-1.5">
              <span>{activeEffect.emoji}</span>
              <span>Hiệu ứng: {activeEffect.name}</span>
            </div>
            <p className="text-xs text-white/95 font-medium leading-relaxed">
              {activeEffect.lore}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => triggerRandomEffect(true)}
              className="h-9 px-3 rounded-xl bg-indigo-700/55 hover:bg-indigo-600/70 backdrop-blur-xs border border-amber-300/75 text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Shuffle className="w-3.5 h-3.5" />
              <span>Random Hiệu Ứng</span>
            </button>

            <button
              type="button"
              onClick={() => setAutoShuffle((v) => !v)}
              className={`h-9 px-3 rounded-xl border backdrop-blur-xs text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer ${
                autoShuffle
                  ? 'bg-amber-600/65 border-amber-300'
                  : 'bg-slate-950/35 hover:bg-indigo-950/55 border-indigo-300/45'
              }`}
            >
              <Flame className="w-3.5 h-3.5" />
              <span>{autoShuffle ? 'Đang Tự Random' : 'Tự Đổi 6s'}</span>
            </button>

            <button
              type="button"
              onClick={() => setNotebookOpen(true)}
              className="h-9 px-3.5 rounded-xl bg-purple-800/55 hover:bg-purple-700/70 backdrop-blur-xs border border-amber-300/80 text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <BookOpen className="w-3.5 h-3.5" />
              <span>Sổ Tay Ma Ám</span>
            </button>
          </div>
        </div>

        {/* Spooky Audio Synth Strip */}
        <div className="relative z-10 pt-2.5 border-t border-white/20 flex flex-wrap items-center gap-2 drop-shadow-[0_1px_2px_rgba(0,0,0,0.85)]">
          <button
            type="button"
            onClick={toggleHauntedBgm}
            className={`h-9 px-3 rounded-xl border backdrop-blur-xs text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer ${
              soundPlaying
                ? 'bg-emerald-700/65 border-emerald-300'
                : 'bg-slate-950/35 hover:bg-indigo-950/55 border-indigo-300/45'
            }`}
          >
            {soundPlaying ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
            <span>{soundPlaying ? 'Tắt Nhạc Ma Quái' : 'Bật Nhạc Ma Quái'}</span>
          </button>

          <button
            type="button"
            onClick={toggleAmbient}
            className={`h-9 px-3 rounded-xl border backdrop-blur-xs text-xs font-extrabold cursor-pointer ${
              ambientOn
                ? 'bg-purple-700/65 border-purple-300'
                : 'bg-slate-950/35 hover:bg-indigo-950/55 border-indigo-300/45'
            }`}
          >
            {ambientOn ? '🔊 Đang Bật Tiếng Hiện Trường' : '🌫️ Tiếng Gió & Nhịp Tim'}
          </button>

          <button
            type="button"
            onClick={() => bakeryAudio.playHorrorSampleOnce('wind')}
            className="h-9 px-2.5 rounded-xl bg-slate-950/35 hover:bg-indigo-950/55 backdrop-blur-xs border border-indigo-300/40 text-xs font-bold cursor-pointer"
          >
            🌬️ Gió Hú
          </button>
          <button
            type="button"
            onClick={() => bakeryAudio.playHorrorSampleOnce('creak')}
            className="h-9 px-2.5 rounded-xl bg-slate-950/35 hover:bg-indigo-950/55 backdrop-blur-xs border border-indigo-300/40 text-xs font-bold cursor-pointer"
          >
            🚪 Cót Két
          </button>
          <button
            type="button"
            onClick={() => bakeryAudio.playHorrorSampleOnce('heartbeat')}
            className="h-9 px-2.5 rounded-xl bg-slate-950/35 hover:bg-indigo-950/55 backdrop-blur-xs border border-indigo-300/40 text-xs font-bold cursor-pointer"
          >
            🫀 Nhịp Tim 00:00
          </button>
          <button
            type="button"
            onClick={playRandomSfx}
            className="h-9 px-2.5 rounded-xl bg-slate-950/35 hover:bg-indigo-950/55 backdrop-blur-xs border border-indigo-300/40 text-xs font-bold cursor-pointer"
          >
            🎲 Random Tiếng Ma
          </button>
        </div>
      </div>

      {/* SỔ TAY MA ÁM MODAL */}
      {notebookOpen && (
        <div
          className="fixed inset-0 z-[95] flex items-center justify-center p-4 bg-black/55 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-label="Sổ Tay Ma Ám Khu Phố Ma Ám"
        >
          <div className="w-full max-w-3xl max-h-[88vh] overflow-y-auto rounded-3xl border-2 border-indigo-300/65 bg-gradient-to-b from-slate-950/80 via-indigo-950/75 to-zinc-950/80 backdrop-blur-md p-5 sm:p-6 space-y-5 tbgm-permanent-white text-white shadow-2xl">
            <div className="flex items-start justify-between gap-3 pb-3 border-b border-indigo-400/35">
              <div>
                <h3 className="font-display font-bold text-xl flex items-center gap-2">
                  <Skull className="w-5 h-5 text-amber-300" />
                  <span>📖 Sổ Tay Ma Ám — Khu Phố Ma Ám</span>
                </h3>
                <p className="text-xs text-white/85 mt-0.5">
                  Lưu giữ các hiện tượng rùng rợn bí ẩn cùng ghi chép điều tra riêng của Chủ Tiệm.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setNotebookOpen(false)}
                className="w-9 h-9 rounded-full bg-slate-900/80 border border-indigo-400/60 inline-flex items-center justify-center cursor-pointer shrink-0"
                aria-label="Đóng sổ tay"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Write Custom Haunted Note */}
            <form onSubmit={addHauntedNote} className="space-y-2.5">
              <div className="text-xs font-extrabold text-amber-200">
                ✍️ Ghi Chép Trang Mới Vào Sổ Tay Ma Ám ({notebook.notes.length}/30)
              </div>
              <div className="flex flex-col sm:flex-row gap-2">
                <input
                  type="text"
                  value={noteInput}
                  onChange={(e) => setNoteInput(e.target.value)}
                  placeholder="Viết manh mối, giấc mơ lạ lúc 00:00 hoặc hiện tượng vừa gặp..."
                  className="flex-1 h-11 px-3.5 rounded-2xl bg-slate-900/85 border border-indigo-400/50 text-xs font-semibold text-white placeholder:text-white/50"
                />
                <button
                  type="submit"
                  className="h-11 px-4 rounded-2xl bg-indigo-700 hover:bg-indigo-600 border border-amber-300/80 text-xs font-extrabold inline-flex items-center justify-center gap-1.5 cursor-pointer shrink-0"
                >
                  <Plus className="w-4 h-4" />
                  <span>Ghi Vào Sổ</span>
                </button>
              </div>
            </form>

            {notebook.notes.length > 0 && (
              <div className="space-y-2">
                <div className="text-xs font-extrabold text-amber-200">
                  🕯️ Nhật Ký Ghi Chép Riêng Của Anh:
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {notebook.notes.map((n) => (
                    <div
                      key={n.id}
                      className="rounded-2xl bg-slate-900/80 border border-indigo-400/45 p-3 flex items-start justify-between gap-2 text-xs"
                    >
                      <div className="space-y-1 min-w-0">
                        <div className="text-[11px] font-bold text-amber-200">
                          {n.createdAt} · {n.effectName}
                        </div>
                        <p className="text-white/95 font-medium leading-relaxed break-words">
                          {n.text}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => deleteHauntedNote(n.id)}
                        className="w-7 h-7 rounded-lg bg-slate-800/90 border border-indigo-400/45 inline-flex items-center justify-center shrink-0 cursor-pointer"
                        aria-label="Xóa ghi chú"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Spooky Phenomena Encyclopedia */}
            <div className="space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-extrabold text-amber-200">
                  🕯️ Hồ Sơ Hiệu Ứng Rùng Rợn Khu Phố Ma Ám (Chạm để kích hoạt ngay):
                </span>
                <button
                  type="button"
                  onClick={() => triggerRandomEffect(true)}
                  className="h-8 px-3 rounded-xl bg-purple-800 hover:bg-purple-700 border border-amber-300/75 text-xs font-extrabold inline-flex items-center gap-1 cursor-pointer"
                >
                  <Shuffle className="w-3.5 h-3.5" />
                  <span>Bốc 1 Hiệu Ứng Ngẫu Nhiên</span>
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {HAUNTED_16_EFFECTS.map((ef) => {
                  const isActive = ef.id === activeEffect.id;
                  const unlocked = notebook.discoveredIds.includes(ef.id);
                  return (
                    <button
                      key={ef.id}
                      type="button"
                      onClick={() => {
                        selectEffect(ef);
                        markDiscovered(ef.id);
                        bakeryAudio.playHorrorSampleOnce(ef.sfxKind);
                        if (soundPlaying) {
                          bakeryAudio.startHauntedMelody(ef.soundStyle);
                        }
                      }}
                      className={`p-3 rounded-2xl border text-left space-y-1 cursor-pointer transition-all ${
                        isActive
                          ? 'bg-indigo-900/90 border-amber-300 shadow-md'
                          : 'bg-slate-900/75 hover:bg-indigo-950/90 border-indigo-400/40'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2 text-xs font-extrabold">
                        <span>
                          {ef.emoji} {ef.name}
                        </span>
                        <span className="text-[10px] text-amber-200">
                          {isActive ? 'Đang bật' : unlocked ? 'Đã mở' : 'Chạm kích hoạt'}
                        </span>
                      </div>
                      <p className="text-[11px] text-white/85 leading-relaxed">{ef.lore}</p>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
