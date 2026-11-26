import React, { useEffect, useRef, useState } from 'react';
import {
  BookHeart,
  Calendar,
  CloudSun,
  Gift,
  Heart,
  Music,
  Pause,
  Play,
  Plus,
  Shuffle,
  Sparkles,
  Trash2,
  Volume2,
  Wand2,
  X,
} from 'lucide-react';
import {
  GARDEN_FANTASY_WEATHERS,
  GARDEN_MUSIC_ORDER,
  GARDEN_MUSIC_TRACKS,
  GARDEN_SEASON_ORDER,
  GARDEN_SEASONS,
  GARDEN_WEATHER_ORDER,
  getAutoMusicTrackForGarden,
  getAutoWeatherForSeason,
  getMonthLabelVi,
  getSeasonForMonth,
  type GardenFantasyWeatherTheme,
  type GardenMusicMode,
  type GardenMusicTrackId,
  type GardenParticleMotion,
  type GardenParticleSpec,
  type GardenSeasonId,
  type GardenSeasonMode,
  type GardenWeatherId,
  type GardenWeatherMode,
} from '../data/gardenSeasons';

export interface GardenJournalEntry {
  id: string;
  title: string;
  content: string;
  seasonId: GardenSeasonId;
  weatherId: GardenWeatherId;
  eventTag: string;
  createdAt: string;
  pinned?: boolean;
}

const GARDEN_JOURNAL_STORAGE_KEY = 'tbgm_garden_weather_journal_v1';

const GARDEN_EVENT_TAGS: string[] = [
  '🌈 Khoảnh khắc cầu vồng',
  '🌠 Điều ước dưới sao băng',
  '🍬 Đón mưa kẹo ngọt',
  '🌱 Thu hoạch mùa vàng',
  '🦋 Linh thú dạo chơi',
  '🌙 Đêm trăng tĩnh lặng',
];

const WEATHER_MOMENT_SUGGESTIONS: Record<
  GardenWeatherId,
  { title: string; content: string; eventTag: string }
> = {
  'clear-bliss': {
    title: 'Nắng sớm kẹo bông trên luống hoa',
    content:
      'Ánh nắng mật ong dịu ngọt chiếu qua từng chiếc lá non, các bé linh thú chạy nhảy vui vẻ quanh hàng rào gỗ.',
    eventTag: '🌱 Thu hoạch mùa vàng',
  },
  'konpeito-rain': {
    title: 'Cơn mưa kẹo sao Konpeito lấp lánh',
    content:
      'Những viên kẹo sao đủ sắc màu rơi tí tách xuống khu vườn, vừa thu hoạch vừa nhặt được bao nhiêu là kẹo ngọt.',
    eventTag: '🍬 Đón mưa kẹo ngọt',
  },
  'sakura-milk-drizzle': {
    title: 'Mưa phùn đào sữa thơm dịu',
    content:
      'Màn sương hồng phấn phảng phất hương dâu sữa ôm lấy những cánh hoa anh đào đang nở rộ trong vườn.',
    eventTag: '🦋 Linh thú dạo chơi',
  },
  'double-rainbow-mist': {
    title: 'Cầu vồng đôi rực rỡ sau cơn mưa',
    content:
      'Hai dải cầu vồng pastel bắc ngang bầu trời khu vườn, ánh sương lấp lánh như bụi phép thuật cổ tích.',
    eventTag: '🌈 Khoảnh khắc cầu vồng',
  },
  'starlight-meteor': {
    title: 'Đêm mưa sao băng và đom đóm',
    content:
      'Bầu trời đêm tím thẫm bừng sáng bởi từng vệt sao băng bạc, đàn đom đóm bay lên từ luống hoa oải hương.',
    eventTag: '🌠 Điều ước dưới sao băng',
  },
  'cotton-candy-snow': {
    title: 'Tuyết kẹo bông gòn đầu mùa',
    content:
      'Từng bông tuyết mềm xốp như kẹo bông gòn phủ nhẹ lên mái nhà gỗ và những chậu cây nhỏ.',
    eventTag: '🌙 Đêm trăng tĩnh lặng',
  },
  'honey-aurora': {
    title: 'Dải cực quang mật ong kỳ ảo',
    content:
      'Ánh cực quang vàng hồng uốn lượn trên bầu trời khu vườn, mang lại vụ mùa bội thu ngập tràn Dream.',
    eventTag: '🌱 Thu hoạch mùa vàng',
  },
};

const DEFAULT_GARDEN_JOURNAL_ENTRIES: GardenJournalEntry[] = [
  {
    id: 'gj-seed-1',
    title: 'Đêm mưa sao băng rực rỡ tại Vườn Đêm',
    content:
      'Lần đầu tiên ngắm những vệt sao băng bạc rơi qua bầu trời Vườn Đêm Ánh Sao, các bé linh thú vừa đi dạo vừa phát sáng lung linh.',
    seasonId: 'night',
    weatherId: 'starlight-meteor',
    eventTag: '🌠 Điều ước dưới sao băng',
    createdAt: '2026-11-25 21:30',
    pinned: true,
  },
  {
    id: 'gj-seed-2',
    title: 'Cầu vồng đôi xuất hiện trên luống dâu tây',
    content:
      'Sau cơn mưa phùn đào sữa, cả khu vườn bừng sáng dưới dải Sương Cầu Vồng Đôi bảy sắc ngọt ngào.',
    seasonId: 'rainbow',
    weatherId: 'double-rainbow-mist',
    eventTag: '🌈 Khoảnh khắc cầu vồng',
    createdAt: '2026-11-26 08:15',
    pinned: true,
  },
  {
    id: 'gj-seed-3',
    title: 'Mùa Xuân Anh Đào & cơn mưa kẹo sao Konpeito',
    content:
      'Hoa anh đào bay khẽ hòa cùng những viên kẹo sao rơi tí tách, thu hoạch được thật nhiều Dream và Candy.',
    seasonId: 'spring',
    weatherId: 'konpeito-rain',
    eventTag: '🍬 Đón mưa kẹo ngọt',
    createdAt: '2026-11-26 10:00',
    pinned: false,
  },
];

const MOTION_CLASS_MAP: Record<GardenParticleMotion, string> = {
  'petal-fall': 'animate-tbgm-season-petal-fall',
  'firefly-rise': 'animate-tbgm-season-firefly-rise',
  'leaf-drift': 'animate-tbgm-season-leaf-drift',
  'snow-fall': 'animate-tbgm-season-snow-fall',
};

interface ParticlesLayerProps {
  idPrefix: string;
  particleMotion: GardenParticleMotion;
  particleColorClass: string;
  glowOrbStyle: string;
  particles: GardenParticleSpec[];
  active: boolean;
  density?: 'banner' | 'stage';
}

const ParticlesLayer: React.FC<ParticlesLayerProps> = React.memo(
  ({
    idPrefix,
    particleMotion,
    particleColorClass,
    glowOrbStyle,
    particles,
    active,
    density = 'stage',
  }) => {
    if (!active) return null;

    const motionClass = MOTION_CLASS_MAP[particleMotion];
    const items = density === 'banner' ? particles.slice(0, 4) : particles.slice(0, 6);

    return (
      <div
        aria-hidden="true"
        className="absolute inset-0 pointer-events-none overflow-hidden select-none"
      >
        {items.map((p, idx) => {
          const isRising = particleMotion === 'firefly-rise';
          const computedTopPercent =
            density === 'banner'
              ? p.startYPercent
              : isRising
                ? 28 + ((idx * 17) % 68)
                : ((idx * 17) % 72) - 4;
          const travelY = density === 'banner' ? '220px' : '560px';

          const style = {
            left: `${p.leftPercent}%`,
            top: `${computedTopPercent}%`,
            animationDuration: `${p.durationSec}s`,
            animationDelay: `${p.delaySec}s`,
            ['--season-drift-x' as string]: `${p.driftX}px`,
            ['--season-travel-y' as string]: travelY,
            ['--season-rot' as string]: `${p.rotateDeg}deg`,
            ['--season-peak-opacity' as string]: String(p.opacity),
          } as React.CSSProperties;

          if (p.isGlowOrb) {
            return (
              <span
                key={`${idPrefix}-${density}-${p.id}`}
                className={`absolute rounded-full ${motionClass} ${
                  p.desktopOnly ? 'hidden md:block' : 'block'
                }`}
                style={{
                  ...style,
                  width: `${p.sizePx}px`,
                  height: `${p.sizePx}px`,
                  background: glowOrbStyle,
                }}
              />
            );
          }

          return (
            <span
              key={`${idPrefix}-${density}-${p.id}`}
              className={`absolute leading-none ${particleColorClass} ${motionClass} ${
                p.desktopOnly ? 'hidden md:inline-block' : 'inline-block'
              }`}
              style={{
                ...style,
                fontSize: `${p.sizePx}px`,
              }}
            >
              {p.symbol}
            </span>
          );
        })}
      </div>
    );
  }
);

interface GardenSeasonalStageProps {
  currentMonth: number;
  seasonMode: GardenSeasonMode;
  onSelectSeasonMode: (mode: GardenSeasonMode) => void;
  weatherMode: GardenWeatherMode;
  onSelectWeatherMode: (mode: GardenWeatherMode) => void;
  onRandomizeWeather?: () => void;
  claimedWeatherIds?: GardenWeatherId[];
  onClaimWeatherReward?: (weatherId: GardenWeatherId) => void;
  particlesEnabled: boolean;
  onToggleParticles: () => void;
  animationsAllowed: boolean;
  children: React.ReactNode;
}

export const GardenSeasonalStage: React.FC<GardenSeasonalStageProps> = ({
  currentMonth,
  seasonMode,
  onSelectSeasonMode,
  weatherMode,
  onSelectWeatherMode,
  onRandomizeWeather,
  claimedWeatherIds = [],
  onClaimWeatherReward,
  particlesEnabled,
  onToggleParticles,
  animationsAllowed,
  children,
}) => {
  const [failedImages, setFailedImages] = useState<Partial<Record<GardenSeasonId, boolean>>>({});

  // Garden background music state
  const [musicPlaying, setMusicPlaying] = useState<boolean>(false);
  const [musicMode, setMusicMode] = useState<GardenMusicMode>(() => {
    try {
      const saved = window.localStorage.getItem('tbgm-garden-music-mode');
      if (
        saved === 'auto' ||
        (saved && Object.prototype.hasOwnProperty.call(GARDEN_MUSIC_TRACKS, saved))
      ) {
        return saved as GardenMusicMode;
      }
    } catch {
      // ignore
    }
    return 'auto';
  });
  const [musicVolume, setMusicVolume] = useState<number>(() => {
    try {
      const saved = Number(window.localStorage.getItem('tbgm-garden-music-vol'));
      if (!Number.isNaN(saved) && saved >= 0.05 && saved <= 1) return saved;
    } catch {
      // ignore
    }
    return 0.45;
  });

  const audioCtxRef = useRef<AudioContext | null>(null);
  const noteStepRef = useRef<number>(0);

  const autoSeasonId = getSeasonForMonth(currentMonth);
  const activeSeasonId: GardenSeasonId =
    seasonMode === 'auto' ? autoSeasonId : seasonMode;
  const activeTheme = GARDEN_SEASONS[activeSeasonId] || GARDEN_SEASONS.spring;
  const autoTheme = GARDEN_SEASONS[autoSeasonId];

  const autoWeatherId: GardenWeatherId = getAutoWeatherForSeason(activeSeasonId);
  const activeWeatherId: GardenWeatherId =
    weatherMode === 'auto' ? autoWeatherId : weatherMode;
  const activeWeather: GardenFantasyWeatherTheme =
    GARDEN_FANTASY_WEATHERS[activeWeatherId] || GARDEN_FANTASY_WEATHERS['clear-bliss'];
  const autoWeather = GARDEN_FANTASY_WEATHERS[autoWeatherId];

  // Smooth fade/dissolve transition state when switching between garden modes (e.g. Vườn Cầu Vồng <-> Vườn Đêm / 4 Mùa)
  const prevSeasonIdRef = useRef<GardenSeasonId>(activeSeasonId);
  const [dissolvingSeasonId, setDissolvingSeasonId] = useState<GardenSeasonId | null>(null);
  const [seasonTransitionKey, setSeasonTransitionKey] = useState<number>(0);

  useEffect(() => {
    if (prevSeasonIdRef.current !== activeSeasonId) {
      const outgoing = prevSeasonIdRef.current;
      prevSeasonIdRef.current = activeSeasonId;
      setDissolvingSeasonId(outgoing);
      setSeasonTransitionKey((k) => k + 1);
      const timer = window.setTimeout(() => {
        setDissolvingSeasonId(null);
      }, 700);
      return () => window.clearTimeout(timer);
    }
  }, [activeSeasonId]);

  // Smooth fade/dissolve transition state when changing fantasy weather modes
  const prevWeatherIdRef = useRef<GardenWeatherId>(activeWeatherId);
  const [dissolvingWeatherId, setDissolvingWeatherId] = useState<GardenWeatherId | null>(null);
  const [weatherTransitionKey, setWeatherTransitionKey] = useState<number>(0);

  useEffect(() => {
    if (prevWeatherIdRef.current !== activeWeatherId) {
      const outgoing = prevWeatherIdRef.current;
      prevWeatherIdRef.current = activeWeatherId;
      setDissolvingWeatherId(outgoing);
      setWeatherTransitionKey((k) => k + 1);
      const timer = window.setTimeout(() => {
        setDissolvingWeatherId(null);
      }, 700);
      return () => window.clearTimeout(timer);
    }
  }, [activeWeatherId]);

  const dissolvingTheme = dissolvingSeasonId ? GARDEN_SEASONS[dissolvingSeasonId] : null;
  const dissolvingWeather = dissolvingWeatherId
    ? GARDEN_FANTASY_WEATHERS[dissolvingWeatherId]
    : null;

  const autoMusicTrackId: GardenMusicTrackId = getAutoMusicTrackForGarden(
    activeSeasonId,
    activeWeatherId
  );
  const activeMusicTrackId: GardenMusicTrackId =
    musicMode === 'auto' ? autoMusicTrackId : musicMode;
  const activeMusicTrack =
    GARDEN_MUSIC_TRACKS[activeMusicTrackId] || GARDEN_MUSIC_TRACKS['pastel-music-box'];
  const autoMusicTrack = GARDEN_MUSIC_TRACKS[autoMusicTrackId];

  const isCurrentWeatherClaimed = claimedWeatherIds.includes(activeWeatherId);
  const unclaimedWeatherId = GARDEN_WEATHER_ORDER.find(
    (id) => !claimedWeatherIds.includes(id)
  );

  // Web Audio API Music Box & Weather Chime synthesizer loop
  useEffect(() => {
    if (!musicPlaying) return;

    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;

    if (!audioCtxRef.current) {
      audioCtxRef.current = new AudioCtx();
    }
    const ctx = audioCtxRef.current;
    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }

    const stepMs = Math.max(280, Math.round((60 / activeMusicTrack.tempoBpm) * 1000));

    const playMusicBoxNote = () => {
      if (!audioCtxRef.current || audioCtxRef.current.state !== 'running') return;
      const now = audioCtxRef.current.currentTime;
      const notes = activeMusicTrack.notesHz;
      const idx = noteStepRef.current % notes.length;
      noteStepRef.current += 1;
      const freq = notes[idx];

      // Main music box / harp pluck
      const osc = audioCtxRef.current.createOscillator();
      const gain = audioCtxRef.current.createGain();
      osc.type = activeMusicTrack.waveType;
      osc.frequency.setValueAtTime(freq, now);

      const peakGain = Math.max(0.01, musicVolume * 0.14);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(peakGain, now + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 1.15);

      osc.connect(gain);
      gain.connect(audioCtxRef.current.destination);
      osc.start(now);
      osc.stop(now + 1.2);

      // Gentle upper harmonic chime shimmer every 3rd note
      if (activeMusicTrack.chimeShimmer && idx % 3 === 0) {
        const chimeOsc = audioCtxRef.current.createOscillator();
        const chimeGain = audioCtxRef.current.createGain();
        chimeOsc.type = 'sine';
        chimeOsc.frequency.setValueAtTime(freq * 1.5, now + 0.08);

        const shimmerPeak = Math.max(0.005, musicVolume * 0.055);
        chimeGain.gain.setValueAtTime(0.0001, now + 0.08);
        chimeGain.gain.exponentialRampToValueAtTime(shimmerPeak, now + 0.12);
        chimeGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.95);

        chimeOsc.connect(chimeGain);
        chimeGain.connect(audioCtxRef.current.destination);
        chimeOsc.start(now + 0.08);
        chimeOsc.stop(now + 1.0);
      }
    };

    playMusicBoxNote();
    const timer = window.setInterval(playMusicBoxNote, stepMs);
    return () => {
      window.clearInterval(timer);
    };
  }, [musicPlaying, activeMusicTrack, musicVolume]);

  useEffect(() => {
    return () => {
      if (audioCtxRef.current) {
        audioCtxRef.current.close().catch(() => {});
        audioCtxRef.current = null;
      }
    };
  }, []);

  const handleSelectMusicMode = (mode: GardenMusicMode) => {
    setMusicMode(mode);
    try {
      window.localStorage.setItem('tbgm-garden-music-mode', mode);
    } catch {
      // ignore
    }
    if (!musicPlaying) {
      setMusicPlaying(true);
    }
  };

  const handleVolumeChange = (nextVol: number) => {
    setMusicVolume(nextVol);
    try {
      window.localStorage.setItem('tbgm-garden-music-vol', String(nextVol));
    } catch {
      // ignore
    }
  };

  // Garden Journal ('Ghi chép vườn') state & persistence
  const [journalOpen, setJournalOpen] = useState<boolean>(false);
  const [journalEntries, setJournalEntries] = useState<GardenJournalEntry[]>(() => {
    try {
      const saved = window.localStorage.getItem(GARDEN_JOURNAL_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed;
        }
      }
    } catch {
      // ignore
    }
    return DEFAULT_GARDEN_JOURNAL_ENTRIES;
  });

  const [draftTitle, setDraftTitle] = useState<string>('');
  const [draftContent, setDraftContent] = useState<string>('');
  const [draftSeasonId, setDraftSeasonId] = useState<GardenSeasonId>(activeSeasonId);
  const [draftWeatherId, setDraftWeatherId] = useState<GardenWeatherId>(activeWeatherId);
  const [draftEventTag, setDraftEventTag] = useState<string>(GARDEN_EVENT_TAGS[0]);
  const [draftPinned, setDraftPinned] = useState<boolean>(true);
  const [journalWeatherFilter, setJournalWeatherFilter] = useState<'all' | 'pinned' | GardenWeatherId>('all');

  useEffect(() => {
    setDraftSeasonId(activeSeasonId);
  }, [activeSeasonId]);

  useEffect(() => {
    setDraftWeatherId(activeWeatherId);
  }, [activeWeatherId]);

  const persistJournalEntries = (next: GardenJournalEntry[]) => {
    setJournalEntries(next);
    try {
      window.localStorage.setItem(GARDEN_JOURNAL_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // ignore
    }
  };

  const handleSuggestMoment = () => {
    const suggestion =
      WEATHER_MOMENT_SUGGESTIONS[draftWeatherId] ||
      WEATHER_MOMENT_SUGGESTIONS['clear-bliss'];
    const seasonObj = GARDEN_SEASONS[draftSeasonId] || activeTheme;
    setDraftTitle(`${suggestion.title} (${seasonObj.shortName})`);
    setDraftContent(suggestion.content);
    setDraftEventTag(suggestion.eventTag);
  };

  const handleSaveJournalEntry = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanTitle =
      draftTitle.trim() ||
      `Khoảnh khắc ${GARDEN_FANTASY_WEATHERS[draftWeatherId].shortName} tại ${GARDEN_SEASONS[draftSeasonId].name}`;
    const cleanContent =
      draftContent.trim() ||
      WEATHER_MOMENT_SUGGESTIONS[draftWeatherId]?.content ||
      'Một khoảnh khắc đáng yêu dưới bầu trời phép thuật của khu vườn.';
    const now = new Date();
    const pad = (n: number) => String(n).padStart(2, '0');
    const formattedDate = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(
      now.getDate()
    )} ${pad(now.getHours())}:${pad(now.getMinutes())}`;

    const newEntry: GardenJournalEntry = {
      id: `gj-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      title: cleanTitle,
      content: cleanContent,
      seasonId: draftSeasonId,
      weatherId: draftWeatherId,
      eventTag: draftEventTag,
      createdAt: formattedDate,
      pinned: draftPinned,
    };

    persistJournalEntries([newEntry, ...journalEntries]);
    setDraftTitle('');
    setDraftContent('');
  };

  const handleTogglePinEntry = (id: string) => {
    persistJournalEntries(
      journalEntries.map((item) =>
        item.id === id ? { ...item, pinned: !item.pinned } : item
      )
    );
  };

  const handleDeleteJournalEntry = (id: string) => {
    persistJournalEntries(journalEntries.filter((item) => item.id !== id));
  };

  const filteredJournalEntries = journalEntries.filter((entry) => {
    if (journalWeatherFilter === 'all') return true;
    if (journalWeatherFilter === 'pinned') return Boolean(entry.pinned);
    return entry.weatherId === journalWeatherFilter;
  });

  const monthLabel = getMonthLabelVi(currentMonth);
  const showParticles = particlesEnabled && animationsAllowed;
  const imageBroken = Boolean(failedImages[activeSeasonId]);
  const isSpecialGardenMode =
    activeSeasonId === 'night' ||
    activeSeasonId === 'rainbow' ||
    activeSeasonId === 'weather';

  const handleImageError = (id: GardenSeasonId) => {
    setFailedImages((prev) => (prev[id] ? prev : { ...prev, [id]: true }));
  };

  return (
    <div
      className={`relative rounded-3xl overflow-hidden border-2 transition-colors duration-700 ease-in-out p-3.5 sm:p-5 ${activeTheme.stageBorderClass}`}
    >
      {/* Translucent stage veil with smooth fade/dissolve when changing garden or weather modes (keeps app wallpaper visible underneath like original) */}
      <div
        aria-hidden="true"
        className="absolute inset-0 pointer-events-none select-none overflow-hidden"
      >
        {/* Base light/dark translucent tint matching original screenshot */}
        <div
          className="absolute inset-0 transition-colors duration-700 ease-in-out dark:hidden"
          style={{ backgroundColor: activeTheme.stageTintLight }}
        />
        <div
          className="absolute inset-0 transition-colors duration-700 ease-in-out hidden dark:block"
          style={{ backgroundColor: activeTheme.stageTintDark }}
        />

        {/* Outgoing weather atmosphere veil (dissolving out) */}
        {dissolvingWeather && (
          <div
            key={`stage-weather-out-${dissolvingWeather.id}-${weatherTransitionKey}`}
            className="absolute inset-0 opacity-45 animate-tbgm-garden-dissolve-out"
            style={{ background: dissolvingWeather.skyOverlayGradient }}
          />
        )}

        {/* Active weather / special mode atmosphere veil (dissolving in smoothly) */}
        {(isSpecialGardenMode || weatherMode !== 'auto' || dissolvingWeather) && (
          <div
            key={`stage-weather-in-${activeWeather.id}-${weatherTransitionKey}`}
            className={`absolute inset-0 opacity-45 transition-opacity duration-700 ease-in-out ${
              weatherTransitionKey > 0 ? 'animate-tbgm-garden-dissolve-in' : ''
            }`}
            style={{ background: activeWeather.skyOverlayGradient }}
          />
        )}
      </div>

      {/* Outgoing seasonal particles dissolving out during mode switch */}
      {dissolvingTheme && showParticles && (
        <div
          key={`season-particles-out-${dissolvingTheme.id}-${seasonTransitionKey}`}
          className="absolute inset-0 pointer-events-none animate-tbgm-garden-dissolve-out"
        >
          <ParticlesLayer
            idPrefix={`season-out-${dissolvingTheme.id}`}
            particleMotion={dissolvingTheme.particleMotion}
            particleColorClass={dissolvingTheme.particleColorClass}
            glowOrbStyle={dissolvingTheme.glowOrbStyle}
            particles={dissolvingTheme.particles}
            active={showParticles}
            density="stage"
          />
        </div>
      )}

      {/* Gentle seasonal particles floating across the garden background */}
      <div
        key={`season-particles-in-${activeTheme.id}`}
        className={`absolute inset-0 pointer-events-none ${
          seasonTransitionKey > 0 ? 'animate-tbgm-garden-dissolve-in' : ''
        }`}
      >
        <ParticlesLayer
          idPrefix={`season-${activeTheme.id}`}
          particleMotion={activeTheme.particleMotion}
          particleColorClass={activeTheme.particleColorClass}
          glowOrbStyle={activeTheme.glowOrbStyle}
          particles={activeTheme.particles}
          active={showParticles}
          density="stage"
        />
      </div>

      {/* Outgoing fantasy weather particles dissolving out during weather switch */}
      {dissolvingWeather && showParticles && (
        <div
          key={`weather-particles-out-${dissolvingWeather.id}-${weatherTransitionKey}`}
          className="absolute inset-0 pointer-events-none animate-tbgm-garden-dissolve-out"
        >
          <ParticlesLayer
            idPrefix={`weather-out-${dissolvingWeather.id}`}
            particleMotion={dissolvingWeather.particleMotion}
            particleColorClass={dissolvingWeather.particleColorClass}
            glowOrbStyle={dissolvingWeather.glowOrbStyle}
            particles={dissolvingWeather.particles}
            active={showParticles}
            density="stage"
          />
        </div>
      )}

      {/* Fantasy weather particles layered harmoniously across the garden */}
      <div
        key={`weather-particles-in-${activeWeather.id}`}
        className={`absolute inset-0 pointer-events-none ${
          weatherTransitionKey > 0 ? 'animate-tbgm-garden-dissolve-in' : ''
        }`}
      >
        <ParticlesLayer
          idPrefix={`weather-${activeWeather.id}`}
          particleMotion={activeWeather.particleMotion}
          particleColorClass={activeWeather.particleColorClass}
          glowOrbStyle={activeWeather.glowOrbStyle}
          particles={activeWeather.particles}
          active={showParticles}
          density="stage"
        />
      </div>

      {/* Foreground garden content */}
      <div className="relative z-10 space-y-3.5">
        {/* Original 4-Season (Xuân Hạ Thu Đông) & Night/Rainbow/Weather Scenic Panorama Banner matching user screenshot */}
        <section
          aria-label="Chủ đề khu vườn theo mùa"
          className="relative rounded-2xl overflow-hidden border border-white/40 dark:border-white/20 shadow-sm"
          style={{ background: activeTheme.fallbackGradient }}
        >
          {/* Outgoing backdrop image dissolving out smoothly when switching modes (e.g. Vườn Cầu Vồng <-> Vườn Đêm / 4 Mùa) */}
          {dissolvingTheme && !failedImages[dissolvingTheme.id] && (
            <img
              key={`banner-bg-out-${dissolvingTheme.id}-${seasonTransitionKey}`}
              src={dissolvingTheme.bgImage}
              alt=""
              decoding="async"
              referrerPolicy="no-referrer"
              className="absolute inset-0 w-full h-full object-cover object-center animate-tbgm-garden-dissolve-out"
            />
          )}

          {/* Active seasonal / Night / Rainbow / Weather landscape artwork dissolving in smoothly */}
          {!imageBroken && (
            <img
              key={`banner-bg-in-${activeTheme.id}`}
              src={activeTheme.bgImage}
              alt={`Khung cảnh khu vườn ${activeTheme.name}`}
              decoding="async"
              referrerPolicy="no-referrer"
              onError={() => handleImageError(activeSeasonId)}
              className={`absolute inset-0 w-full h-full object-cover object-center ${
                seasonTransitionKey > 0 ? 'animate-tbgm-garden-dissolve-in' : ''
              }`}
            />
          )}

          {/* Outgoing weather tint inside banner dissolving out */}
          {dissolvingWeather && isSpecialGardenMode && (
            <div
              key={`banner-weather-out-${dissolvingWeather.id}-${weatherTransitionKey}`}
              aria-hidden="true"
              className="absolute inset-0 animate-tbgm-garden-dissolve-out"
              style={{ background: dissolvingWeather.skyOverlayGradient }}
            />
          )}

          {/* Subtle weather tint inside banner ONLY for special modes so 4-season (Xuân Hạ Thu Đông) artwork keeps 100% original colors */}
          {isSpecialGardenMode && (
            <div
              key={`banner-weather-in-${activeWeather.id}`}
              aria-hidden="true"
              className={`absolute inset-0 ${
                weatherTransitionKey > 0 ? 'animate-tbgm-garden-dissolve-in' : ''
              }`}
              style={{ background: activeWeather.skyOverlayGradient }}
            />
          )}

          {/* Original soft dark contrast scrim so seasonal illustration glows with crisp white text in both light & dark mode */}
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-r from-black/52 via-black/32 to-black/14"
          />

          {/* Seasonal sky particles inside panorama banner (e.g. cherry blossoms in Spring) */}
          <ParticlesLayer
            idPrefix={`banner-season-${activeTheme.id}`}
            particleMotion={activeTheme.particleMotion}
            particleColorClass={activeTheme.particleColorClass}
            glowOrbStyle={activeTheme.glowOrbStyle}
            particles={activeTheme.particles}
            active={showParticles}
            density="banner"
          />

          <div className="relative z-10 p-4 sm:p-5 text-white tbgm-text-color-exempt">
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
              <div className="space-y-1.5 max-w-xl">
                <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-medium text-white/90">
                  <span className="inline-flex items-center gap-1 whitespace-nowrap">
                    <Calendar className="w-3.5 h-3.5 shrink-0" />
                    <span>{monthLabel}</span>
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>
                    {seasonMode === 'auto'
                      ? `Mùa tự động (${autoTheme.monthsLabel})`
                      : `Đang xem thử (${activeTheme.monthsLabel})`}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>
                    {particlesEnabled ? 'Hiệu ứng hạt đang bật' : 'Hiệu ứng hạt đang tắt'}
                  </span>
                </div>

                <h2 className="font-display font-bold text-lg sm:text-xl tracking-tight text-white">
                  {activeTheme.emoji} {activeTheme.name}
                </h2>

                <p className="text-xs sm:text-sm text-white/90 leading-relaxed">
                  {activeTheme.atmosphereNote}
                </p>
              </div>

              {/* Interactive 4-Season + Vườn Đêm + Vườn Cầu Vồng + Vườn Thời Tiết Switcher matching screenshot */}
              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <div
                  role="group"
                  aria-label="Chọn chế độ mùa khu vườn"
                  className="inline-flex items-center gap-1 p-1 rounded-xl bg-black/45 border border-white/20 overflow-x-auto max-w-full"
                >
                  <button
                    type="button"
                    onClick={() => onSelectSeasonMode('auto')}
                    className={`px-2.5 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                      seasonMode === 'auto'
                        ? 'bg-white text-zinc-900 shadow-xs'
                        : 'text-white/85 hover:text-white hover:bg-white/10'
                    }`}
                  >
                    Tự động ({autoTheme.shortName})
                  </button>
                  {GARDEN_SEASON_ORDER.map((id) => {
                    const t = GARDEN_SEASONS[id];
                    const active = seasonMode === id;
                    return (
                      <button
                        key={id}
                        type="button"
                        onClick={() => onSelectSeasonMode(id)}
                        className={`px-2.5 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap shrink-0 cursor-pointer transition-all duration-300 ${
                          active
                            ? t.activeTabClass
                            : 'text-white/85 hover:text-white hover:bg-white/10'
                        }`}
                      >
                        {t.emoji} {t.shortName}
                      </button>
                    );
                  })}
                </div>

                <button
                  type="button"
                  onClick={onToggleParticles}
                  aria-pressed={particlesEnabled}
                  title={
                    particlesEnabled
                      ? 'Tắt hiệu ứng hạt theo mùa'
                      : 'Bật hiệu ứng hạt theo mùa'
                  }
                  className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold whitespace-nowrap shrink-0 border cursor-pointer transition-colors ${
                    particlesEnabled
                      ? 'bg-white/20 text-white border-white/35 hover:bg-white/30'
                      : 'bg-black/35 text-white/75 border-white/15 hover:text-white'
                  }`}
                >
                  <Sparkles className="w-3.5 h-3.5 shrink-0" />
                  <span>{particlesEnabled ? 'Hiệu ứng: Bật' : 'Hiệu ứng: Tắt'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => setJournalOpen((v) => !v)}
                  aria-expanded={journalOpen}
                  title="Mở sổ tay Ghi chép vườn để lưu lại những khoảnh khắc đẹp và sự kiện thời tiết"
                  className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold whitespace-nowrap shrink-0 border cursor-pointer transition-all ${
                    journalOpen
                      ? 'bg-pink-600 text-white border-pink-300 shadow-xs'
                      : 'bg-white/20 text-white border-white/35 hover:bg-white/30'
                  }`}
                >
                  <BookHeart className="w-3.5 h-3.5 shrink-0" />
                  <span>Ghi chép vườn ({journalEntries.length})</span>
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* Companion Card below the 4-season banner: Vườn Thời Tiết Kỳ Ảo, Phần Thưởng Thời Tiết & Nhạc Nền Khu Vườn */}
        <div className="rounded-2xl p-3 sm:p-3.5 bg-black/50 dark:bg-white/90 border border-white/25 dark:border-blue-200/85 space-y-2.5 text-white dark:text-blue-950 transition-all duration-500">
          {/* Weather Header & Randomize + Ghi chép vườn button */}
          <div
            key={`weather-info-${activeWeather.id}`}
            className={`space-y-2 ${
              weatherTransitionKey > 0 ? 'animate-tbgm-garden-dissolve-in' : ''
            }`}
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2 min-w-0">
                <span className="inline-flex items-center gap-1.5 text-xs font-black text-white dark:text-blue-950">
                  <CloudSun className="w-4 h-4 text-amber-300 dark:text-amber-500 shrink-0" />
                  <span>🌦️ Vườn Thời Tiết Kỳ Ảo:</span>
                </span>
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-black bg-white/20 dark:bg-pink-500/15 text-white dark:text-pink-700 border border-white/30 dark:border-pink-300/70">
                  <span>{activeWeather.emoji}</span>
                  <span>{activeWeather.name}</span>
                </span>
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-400/25 dark:bg-emerald-500/15 text-emerald-100 dark:text-emerald-700 border border-emerald-300/40 dark:border-emerald-400/50">
                  🌱 Khi thu hoạch: {activeWeather.blessingLabel}
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={() => setJournalOpen((v) => !v)}
                  className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-black bg-gradient-to-r from-rose-500 to-pink-500 text-white shadow-xs hover:opacity-95 cursor-pointer"
                  title="Lưu lại những khoảnh khắc đẹp hoặc sự kiện đặc biệt dưới các điều kiện thời tiết"
                >
                  <BookHeart className="w-3 h-3" />
                  <span>Ghi chép vườn ({journalEntries.length})</span>
                </button>
                {onRandomizeWeather && (
                  <button
                    type="button"
                    onClick={onRandomizeWeather}
                    className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-black bg-gradient-to-r from-pink-500 to-violet-500 text-white shadow-xs hover:opacity-95 cursor-pointer"
                    title="Gọi một hiện tượng thời tiết phép thuật ngẫu nhiên cho khu vườn"
                  >
                    <Shuffle className="w-3 h-3" />
                    <span>Đổi Thời Tiết Ngẫu Nhiên</span>
                  </button>
                )}
              </div>
            </div>

            <p className="text-xs text-white/90 dark:text-blue-900/90 leading-relaxed">
              {activeWeather.tagline}
            </p>
          </div>

          {/* Weather mode pills */}
          <div
            role="group"
            aria-label="Chọn thời tiết kỳ ảo cho khu vườn"
            className="flex items-center gap-1.5 overflow-x-auto pb-0.5"
          >
            <button
              type="button"
              onClick={() => onSelectWeatherMode('auto')}
              className={`px-2.5 py-1 rounded-xl text-[11px] font-bold whitespace-nowrap shrink-0 cursor-pointer transition-all duration-300 border ${
                weatherMode === 'auto'
                  ? 'bg-white text-zinc-900 dark:bg-blue-700 dark:text-white border-transparent shadow-2xs'
                  : 'bg-white/10 dark:bg-blue-50/90 text-white/90 dark:text-blue-800 border-white/20 dark:border-blue-200 hover:bg-white/20'
              }`}
            >
              🔮 Tự động ({autoWeather.shortName})
            </button>
            {GARDEN_WEATHER_ORDER.map((wId) => {
              const w = GARDEN_FANTASY_WEATHERS[wId];
              const isSelected = weatherMode === wId;
              const isClaimed = claimedWeatherIds.includes(wId);
              return (
                <button
                  key={wId}
                  type="button"
                  onClick={() => onSelectWeatherMode(wId)}
                  className={`px-2.5 py-1 rounded-xl text-[11px] font-bold whitespace-nowrap shrink-0 cursor-pointer transition-all duration-300 border inline-flex items-center gap-1 ${
                    isSelected
                      ? `${w.activePillClass} border-transparent`
                      : 'bg-white/10 dark:bg-blue-50/90 text-white/90 dark:text-blue-800 border-white/20 dark:border-blue-200 hover:bg-white/20'
                  }`}
                >
                  <span>{w.emoji}</span>
                  <span>{w.shortName}</span>
                  {!isClaimed && (
                    <span
                      className="w-1.5 h-1.5 rounded-full bg-amber-300"
                      title="Có phần thưởng thời tiết chưa nhận!"
                    />
                  )}
                </button>
              );
            })}
          </div>

          {/* Hộp Quà Phần Thưởng Thời Tiết Kỳ Ảo */}
          {onClaimWeatherReward && (
            <div className="pt-2 border-t border-white/15 dark:border-blue-200/70 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
              <div className="space-y-0.5 min-w-0">
                <div className="flex flex-wrap items-center gap-1.5 text-xs font-black text-amber-200 dark:text-amber-700">
                  <Gift className="w-3.5 h-3.5 shrink-0" />
                  <span>
                    🎁 Phần Thưởng Thời Tiết ({activeWeather.emoji} {activeWeather.shortName}):
                  </span>
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-black bg-white/15 dark:bg-amber-500/15 text-white dark:text-amber-800">
                    Đã nhận {claimedWeatherIds.length}/{GARDEN_WEATHER_ORDER.length} mùa thời tiết hôm nay
                  </span>
                </div>
                <div className="text-[11px] text-white/90 dark:text-blue-900 font-semibold flex flex-wrap items-center gap-x-2 gap-y-0.5">
                  <span>+{activeWeather.claimDream} Dream ✨</span>
                  <span>· +{activeWeather.claimCandy} Candy 🍬</span>
                  <span>· +{activeWeather.claimStar} Star ⭐</span>
                  <span>· +{activeWeather.claimExp} EXP</span>
                  <span>
                    · Kỷ vật: <strong>{activeWeather.rewardItem.emoji} {activeWeather.rewardItem.name}</strong> ({activeWeather.rewardItem.rarity})
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                {!isCurrentWeatherClaimed ? (
                  <button
                    type="button"
                    onClick={() => onClaimWeatherReward(activeWeatherId)}
                    className="px-3.5 py-1.5 rounded-xl text-xs font-black bg-gradient-to-r from-amber-400 via-pink-500 to-rose-500 text-white shadow-sm hover:opacity-95 cursor-pointer inline-flex items-center gap-1.5"
                  >
                    <Gift className="w-3.5 h-3.5" />
                    <span>Nhận Thưởng Thời Tiết Ngay!</span>
                  </button>
                ) : unclaimedWeatherId ? (
                  <button
                    type="button"
                    onClick={() => onSelectWeatherMode(unclaimedWeatherId)}
                    className="px-3 py-1.5 rounded-xl text-[11px] font-bold bg-white/20 dark:bg-blue-600 text-white border border-white/30 hover:bg-white/30 cursor-pointer inline-flex items-center gap-1.5"
                  >
                    <span>✅ Đã nhận · Chuyển sang {GARDEN_FANTASY_WEATHERS[unclaimedWeatherId].emoji} {GARDEN_FANTASY_WEATHERS[unclaimedWeatherId].shortName} để nhận tiếp</span>
                  </button>
                ) : (
                  <span className="px-3 py-1.5 rounded-xl text-[11px] font-bold bg-emerald-500/30 dark:bg-emerald-500/15 text-emerald-100 dark:text-emerald-700 border border-emerald-300/40">
                    🎉 Đã nhận trọn bộ 7/7 Phần Thưởng Thời Tiết hôm nay!
                  </span>
                )}
              </div>
            </div>
          )}

          {/* Hệ Thống Nhạc Nền Khu Vườn & Chuông Gió Thời Tiết */}
          <div className="pt-2 border-t border-white/15 dark:border-blue-200/70 flex flex-col lg:flex-row lg:items-center justify-between gap-2.5">
            <div className="flex flex-wrap items-center gap-2 min-w-0">
              <button
                type="button"
                onClick={() => setMusicPlaying((v) => !v)}
                className={`px-3 py-1.5 rounded-xl text-xs font-black inline-flex items-center gap-1.5 cursor-pointer transition-all shadow-2xs ${
                  musicPlaying
                    ? 'bg-gradient-to-r from-pink-500 to-amber-500 text-white'
                    : 'bg-white/20 dark:bg-blue-600 text-white hover:bg-white/30'
                }`}
              >
                {musicPlaying ? (
                  <>
                    <Pause className="w-3.5 h-3.5" />
                    <span>Đang Phát Nhạc Nền ♪</span>
                  </>
                ) : (
                  <>
                    <Play className="w-3.5 h-3.5" />
                    <span>Phát Nhạc Nền Khu Vườn</span>
                  </>
                )}
              </button>

              <div className="flex items-center gap-1.5 text-xs font-bold text-white dark:text-blue-950">
                <Music className="w-3.5 h-3.5 text-pink-300 dark:text-pink-600 shrink-0" />
                <span>
                  {activeMusicTrack.emoji} {activeMusicTrack.name}
                </span>
              </div>

              {/* Volume control */}
              <label className="inline-flex items-center gap-1.5 text-[11px] font-bold text-white/85 dark:text-blue-800 ml-1">
                <Volume2 className="w-3.5 h-3.5 shrink-0" />
                <input
                  type="range"
                  min={0.05}
                  max={0.95}
                  step={0.05}
                  value={musicVolume}
                  onChange={(e) => handleVolumeChange(Number(e.target.value))}
                  aria-label="Âm lượng nhạc nền khu vườn"
                  className="w-20 accent-pink-500 cursor-pointer"
                />
              </label>
            </div>

            {/* Track selector pills */}
            <div
              role="group"
              aria-label="Chọn giai điệu nhạc nền khu vườn"
              className="flex items-center gap-1.5 overflow-x-auto pb-0.5"
            >
              <button
                type="button"
                onClick={() => handleSelectMusicMode('auto')}
                className={`px-2.5 py-1 rounded-xl text-[11px] font-bold whitespace-nowrap shrink-0 cursor-pointer transition-all border ${
                  musicMode === 'auto'
                    ? 'bg-white text-zinc-900 dark:bg-blue-700 dark:text-white border-transparent shadow-2xs'
                    : 'bg-white/10 dark:bg-blue-50/90 text-white/90 dark:text-blue-800 border-white/20 dark:border-blue-200 hover:bg-white/20'
                }`}
              >
                🎵 Tự động ({autoMusicTrack.shortName})
              </button>
              {GARDEN_MUSIC_ORDER.map((trackId) => {
                const tr = GARDEN_MUSIC_TRACKS[trackId];
                const active = musicMode === trackId;
                return (
                  <button
                    key={trackId}
                    type="button"
                    onClick={() => handleSelectMusicMode(trackId)}
                    className={`px-2.5 py-1 rounded-xl text-[11px] font-bold whitespace-nowrap shrink-0 cursor-pointer transition-all border ${
                      active
                        ? 'bg-pink-600 text-white border-transparent shadow-2xs'
                        : 'bg-white/10 dark:bg-blue-50/90 text-white/90 dark:text-blue-800 border-white/20 dark:border-blue-200 hover:bg-white/20'
                    }`}
                  >
                    {tr.emoji} {tr.shortName}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Sổ Tay Ghi Chép Vườn — Lưu Khoảnh Khắc & Sự Kiện Thời Tiết */}
        {journalOpen && (
          <section
            aria-label="Sổ tay Ghi chép vườn"
            className="rounded-2xl p-4 sm:p-5 bg-white/95 dark:bg-blue-50/95 border-2 border-pink-300 dark:border-blue-300 shadow-md space-y-4 text-zinc-800 dark:text-blue-950 animate-tbgm-garden-dissolve-in"
          >
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-pink-200/80 dark:border-blue-200 pb-3">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-pink-500 to-rose-500 text-white flex items-center justify-center shadow-xs shrink-0">
                  <BookHeart className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-display font-bold text-base sm:text-lg text-pink-700 dark:text-blue-950 flex items-center gap-1.5">
                    <span>📖 Ghi Chép Vườn — Nhật Ký Khoảnh Khắc Thời Tiết</span>
                  </h3>
                  <p className="text-xs text-zinc-600 dark:text-blue-800">
                    Lưu lại những khoảnh khắc đẹp, vụ mùa bội thu hoặc sự kiện đặc biệt dưới các điều kiện thời tiết kỳ ảo.
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setJournalOpen(false)}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-bold bg-pink-100 dark:bg-blue-100 text-pink-700 dark:text-blue-900 hover:bg-pink-200 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
                <span>Đóng sổ</span>
              </button>
            </div>

            {/* Form thêm ghi chép mới */}
            <form
              onSubmit={handleSaveJournalEntry}
              className="rounded-xl p-3.5 bg-pink-50/80 dark:bg-white/90 border border-pink-200/90 dark:border-blue-200 space-y-3"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-black text-pink-700 dark:text-blue-950 inline-flex items-center gap-1.5">
                  <Plus className="w-3.5 h-3.5" />
                  <span>Ghi lại khoảnh khắc mới trong vườn</span>
                </span>

                <button
                  type="button"
                  onClick={handleSuggestMoment}
                  className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-black bg-gradient-to-r from-violet-500 to-pink-500 text-white shadow-2xs hover:opacity-95 cursor-pointer"
                >
                  <Wand2 className="w-3 h-3" />
                  <span>Gợi ý theo thời tiết đang chọn ({GARDEN_FANTASY_WEATHERS[draftWeatherId].emoji} {GARDEN_FANTASY_WEWEATHERS_SHORT(draftWeatherId)})</span>
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                <div>
                  <label className="block text-[11px] font-bold text-zinc-700 dark:text-blue-900 mb-1">
                    Chế độ khu vườn
                  </label>
                  <select
                    value={draftSeasonId}
                    onChange={(e) => setDraftSeasonId(e.target.value as GardenSeasonId)}
                    className="w-full rounded-xl px-2.5 py-1.5 text-xs font-bold bg-white dark:bg-blue-50 border border-pink-200 dark:border-blue-300 text-zinc-800 dark:text-blue-950"
                  >
                    {GARDEN_SEASON_ORDER.map((sId) => (
                      <option key={sId} value={sId}>
                        {GARDEN_SEASONS[sId].emoji} {GARDEN_SEASONS[sId].name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-zinc-700 dark:text-blue-900 mb-1">
                    Điều kiện thời tiết
                  </label>
                  <select
                    value={draftWeatherId}
                    onChange={(e) => setDraftWeatherId(e.target.value as GardenWeatherId)}
                    className="w-full rounded-xl px-2.5 py-1.5 text-xs font-bold bg-white dark:bg-blue-50 border border-pink-200 dark:border-blue-300 text-zinc-800 dark:text-blue-950"
                  >
                    {GARDEN_WEATHER_ORDER.map((wId) => (
                      <option key={wId} value={wId}>
                        {GARDEN_FANTASY_WEATHERS[wId].emoji} {GARDEN_FANTASY_WEATHERS[wId].name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-zinc-700 dark:text-blue-900 mb-1">
                    Sự kiện / Khoảnh khắc
                  </label>
                  <select
                    value={draftEventTag}
                    onChange={(e) => setDraftEventTag(e.target.value)}
                    className="w-full rounded-xl px-2.5 py-1.5 text-xs font-bold bg-white dark:bg-blue-50 border border-pink-200 dark:border-blue-300 text-zinc-800 dark:text-blue-950"
                  >
                    {GARDEN_EVENT_TAGS.map((tag) => (
                      <option key={tag} value={tag}>
                        {tag}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="space-y-2">
                <input
                  type="text"
                  value={draftTitle}
                  onChange={(e) => setDraftTitle(e.target.value)}
                  placeholder="Tiêu đề khoảnh khắc (VD: Ngắm cầu vồng đôi trên vườn dâu tây...)"
                  className="w-full rounded-xl px-3 py-2 text-xs font-bold bg-white dark:bg-blue-50 border border-pink-200 dark:border-blue-300 text-zinc-800 dark:text-blue-950"
                />
                <textarea
                  rows={2}
                  value={draftContent}
                  onChange={(e) => setDraftContent(e.target.value)}
                  placeholder="Ghi lại cảm xúc, sự kiện đặc biệt hoặc kỷ niệm đáng yêu xảy ra dưới thời tiết này..."
                  className="w-full rounded-xl px-3 py-2 text-xs bg-white dark:bg-blue-50 border border-pink-200 dark:border-blue-300 text-zinc-800 dark:text-blue-950 resize-none"
                />
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2">
                <label className="inline-flex items-center gap-1.5 text-xs font-bold text-pink-700 dark:text-blue-900 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={draftPinned}
                    onChange={(e) => setDraftPinned(e.target.checked)}
                    className="accent-pink-600 rounded"
                  />
                  <span>💖 Đánh dấu là khoảnh khắc yêu thích</span>
                </label>

                <button
                  type="submit"
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-black bg-gradient-to-r from-pink-500 to-rose-500 text-white shadow-sm hover:opacity-95 cursor-pointer"
                >
                  <BookHeart className="w-3.5 h-3.5" />
                  <span>Lưu Ghi Chép Vườn</span>
                </button>
              </div>
            </form>

            {/* Bộ lọc theo điều kiện thời tiết */}
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
              <button
                type="button"
                onClick={() => setJournalWeatherFilter('all')}
                className={`px-2.5 py-1 rounded-xl text-[11px] font-bold whitespace-nowrap shrink-0 cursor-pointer border ${
                  journalWeatherFilter === 'all'
                    ? 'bg-pink-600 text-white border-transparent'
                    : 'bg-pink-50 dark:bg-white text-pink-700 dark:text-blue-900 border-pink-200 dark:border-blue-200'
                }`}
              >
                📖 Tất cả ({journalEntries.length})
              </button>
              <button
                type="button"
                onClick={() => setJournalWeatherFilter('pinned')}
                className={`px-2.5 py-1 rounded-xl text-[11px] font-bold whitespace-nowrap shrink-0 cursor-pointer border ${
                  journalWeatherFilter === 'pinned'
                    ? 'bg-rose-600 text-white border-transparent'
                    : 'bg-pink-50 dark:bg-white text-pink-700 dark:text-blue-900 border-pink-200 dark:border-blue-200'
                }`}
              >
                💖 Yêu thích ({journalEntries.filter((x) => x.pinned).length})
              </button>
              {GARDEN_WEATHER_ORDER.map((wId) => {
                const w = GARDEN_FANTASY_WEATHERS[wId];
                const count = journalEntries.filter((x) => x.weatherId === wId).length;
                return (
                  <button
                    key={wId}
                    type="button"
                    onClick={() => setJournalWeatherFilter(wId)}
                    className={`px-2.5 py-1 rounded-xl text-[11px] font-bold whitespace-nowrap shrink-0 cursor-pointer border ${
                      journalWeatherFilter === wId
                        ? 'bg-violet-600 text-white border-transparent'
                        : 'bg-pink-50 dark:bg-white text-zinc-700 dark:text-blue-900 border-pink-200 dark:border-blue-200'
                    }`}
                  >
                    {w.emoji} {w.shortName} ({count})
                  </button>
                );
              })}
            </div>

            {/* Danh sách các khoảnh khắc đã lưu */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 max-h-80 overflow-y-auto pr-1">
              {filteredJournalEntries.length === 0 ? (
                <div className="col-span-full text-center py-6 text-xs text-zinc-500 dark:text-blue-800">
                  Chưa có ghi chép nào dưới điều kiện thời tiết này. Anh hãy lưu lại khoảnh khắc đầu tiên nhé! ✨
                </div>
              ) : (
                filteredJournalEntries.map((entry) => {
                  const sTheme = GARDEN_SEASONS[entry.seasonId] || GARDEN_SEASONS.spring;
                  const wTheme =
                    GARDEN_FANTASY_WEATHERS[entry.weatherId] ||
                    GARDEN_FANTASY_WEATHERS['clear-bliss'];
                  return (
                    <article
                      key={entry.id}
                      className="rounded-xl p-3 bg-white dark:bg-white border border-pink-200/90 dark:border-blue-200 shadow-2xs flex flex-col justify-between gap-2"
                    >
                      <div className="space-y-1.5">
                        <div className="flex flex-wrap items-center justify-between gap-1.5">
                          <div className="flex flex-wrap items-center gap-1">
                            <span className="px-2 py-0.5 rounded-full text-[10px] font-black bg-pink-100 text-pink-700">
                              {sTheme.emoji} {sTheme.shortName}
                            </span>
                            <span className="px-2 py-0.5 rounded-full text-[10px] font-black bg-violet-100 text-violet-700">
                              {wTheme.emoji} {wTheme.shortName}
                            </span>
                            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-800">
                              {entry.eventTag}
                            </span>
                          </div>

                          <div className="flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => handleTogglePinEntry(entry.id)}
                              title="Đánh dấu yêu thích"
                              className={`p-1 rounded-lg cursor-pointer ${
                                entry.pinned
                                  ? 'text-rose-500 bg-rose-50'
                                  : 'text-zinc-400 hover:text-rose-500'
                              }`}
                            >
                              <Heart
                                className="w-3.5 h-3.5"
                                fill={entry.pinned ? 'currentColor' : 'none'}
                              />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeleteJournalEntry(entry.id)}
                              title="Xoá ghi chép này"
                              className="p-1 rounded-lg text-zinc-400 hover:text-red-500 cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>

                        <h4 className="font-display font-bold text-xs sm:text-sm text-zinc-900 dark:text-blue-950">
                          {entry.title}
                        </h4>
                        <p className="text-xs text-zinc-600 dark:text-blue-900/90 leading-relaxed">
                          {entry.content}
                        </p>
                      </div>

                      <div className="pt-2 border-t border-pink-100 dark:border-blue-100 flex items-center justify-between gap-2 text-[10px] text-zinc-500 dark:text-blue-700">
                        <span>🕒 {entry.createdAt}</span>
                        <button
                          type="button"
                          onClick={() => {
                            onSelectSeasonMode(entry.seasonId);
                            onSelectWeatherMode(entry.weatherId);
                          }}
                          className="font-black text-pink-600 dark:text-blue-700 hover:underline cursor-pointer"
                        >
                          🌦️ Tái hiện thời tiết này
                        </button>
                      </div>
                    </article>
                  );
                })
              )}
            </div>
          </section>
        )}

        {children}
      </div>
    </div>
  );
};

function GARDEN_FANTASY_WEWEATHERS_SHORT(wId: GardenWeatherId): string {
  return GARDEN_FANTASY_WEATHERS[wId]?.shortName || 'Thời tiết';
}
