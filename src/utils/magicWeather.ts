import { useCallback, useEffect, useState } from 'react';

export type MagicWeatherId = 'snow' | 'autumn-leaves' | 'fireflies' | 'midnight-snow';
export type MagicWeatherMode = 'auto' | MagicWeatherId;
export type MagicWeatherIntensity = 'gentle' | 'balanced' | 'lush';

export interface MagicWeatherDefinition {
  id: MagicWeatherId;
  name: string;
  shortName: string;
  emoji: string;
  timeRangeLabel: string;
  startHour: number;
  endHour: number; // exclusive (wraps midnight when startHour > endHour)
  poeticHint: string;
  accentHex: string;
  veilLight: string;
  veilDark: string;
}

export const MAGIC_WEATHER_LIST: MagicWeatherDefinition[] = [
  {
    id: 'snow',
    name: 'Tuyết Rơi Sương Mai',
    shortName: 'Tuyết rơi',
    emoji: '❄️',
    timeRangeLabel: '05:00 – 11:59',
    startHour: 5,
    endHour: 12,
    poeticHint: 'Bông tuyết pha lê rơi nhẹ trong ánh sớm dịu ngọt',
    accentHex: '#60a5fa',
    veilLight:
      'radial-gradient(ellipse 85% 42% at 50% 0%, rgba(191, 219, 254, 0.24) 0%, rgba(224, 242, 254, 0.08) 55%, transparent 100%)',
    veilDark:
      'radial-gradient(ellipse 85% 42% at 50% 0%, rgba(147, 197, 253, 0.16) 0%, rgba(96, 165, 250, 0.05) 55%, transparent 100%)',
  },
  {
    id: 'autumn-leaves',
    name: 'Chiều Thu Lá Vàng',
    shortName: 'Lá vàng',
    emoji: '🍂',
    timeRangeLabel: '12:00 – 17:59',
    startHour: 12,
    endHour: 18,
    poeticHint: 'Lá phong mật ong chao nghiêng trong nắng chiều ấm áp',
    accentHex: '#f59e0b',
    veilLight:
      'radial-gradient(ellipse 80% 45% at 85% 0%, rgba(253, 230, 138, 0.22) 0%, rgba(254, 215, 170, 0.08) 55%, transparent 100%)',
    veilDark:
      'radial-gradient(ellipse 80% 45% at 85% 0%, rgba(245, 158, 11, 0.14) 0%, rgba(217, 119, 6, 0.04) 55%, transparent 100%)',
  },
  {
    id: 'fireflies',
    name: 'Đêm Đom Đóm Lung Linh',
    shortName: 'Đom đóm',
    emoji: '✨',
    timeRangeLabel: '18:00 – 22:59',
    startHour: 18,
    endHour: 23,
    poeticHint: 'Đàn đom đóm ánh vàng bay lượn dịu dàng khắp tiệm bánh',
    accentHex: '#eab308',
    veilLight:
      'radial-gradient(ellipse 90% 48% at 50% 100%, rgba(254, 240, 138, 0.22) 0%, rgba(253, 224, 71, 0.06) 55%, transparent 100%)',
    veilDark:
      'radial-gradient(ellipse 90% 48% at 50% 100%, rgba(234, 179, 8, 0.16) 0%, rgba(168, 85, 247, 0.08) 55%, transparent 100%)',
  },
  {
    id: 'midnight-snow',
    name: 'Tuyết Khuya & Bụi Sao',
    shortName: 'Tuyết khuya',
    emoji: '🌨️',
    timeRangeLabel: '23:00 – 04:59',
    startHour: 23,
    endHour: 5,
    poeticHint: 'Bông tuyết bạc hòa cùng bụi sao tím lấp lánh lúc nửa đêm',
    accentHex: '#a78bfa',
    veilLight:
      'radial-gradient(ellipse 85% 45% at 50% 0%, rgba(221, 214, 254, 0.24) 0%, rgba(243, 232, 255, 0.08) 55%, transparent 100%)',
    veilDark:
      'radial-gradient(ellipse 85% 45% at 50% 0%, rgba(167, 139, 250, 0.18) 0%, rgba(129, 140, 248, 0.06) 55%, transparent 100%)',
  },
];

export const MAGIC_WEATHER_BY_ID: Record<MagicWeatherId, MagicWeatherDefinition> = {
  snow: MAGIC_WEATHER_LIST[0],
  'autumn-leaves': MAGIC_WEATHER_LIST[1],
  fireflies: MAGIC_WEATHER_LIST[2],
  'midnight-snow': MAGIC_WEATHER_LIST[3],
};

export interface MagicWeatherPrefs {
  enabled: boolean;
  mode: MagicWeatherMode;
  intensity: MagicWeatherIntensity;
}

const STORAGE_KEY = 'tbgm_magic_weather_v1';
const CHANGE_EVENT = 'tbgm-magic-weather-change';

const DEFAULT_PREFS: MagicWeatherPrefs = {
  enabled: true,
  mode: 'auto',
  intensity: 'gentle',
};

export function getRealTimeWeatherId(date: Date = new Date()): MagicWeatherId {
  const hour = date.getHours();
  if (hour >= 5 && hour < 12) return 'snow';
  if (hour >= 12 && hour < 18) return 'autumn-leaves';
  if (hour >= 18 && hour < 23) return 'fireflies';
  return 'midnight-snow';
}

export function formatTimeHHMM(date: Date): string {
  const hh = String(date.getHours()).padStart(2, '0');
  const mm = String(date.getMinutes()).padStart(2, '0');
  return `${hh}:${mm}`;
}

export function loadMagicWeatherPrefs(): MagicWeatherPrefs {
  if (typeof window === 'undefined') return DEFAULT_PREFS;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_PREFS;
    const parsed = JSON.parse(raw) as Partial<MagicWeatherPrefs>;
    const validModes: MagicWeatherMode[] = [
      'auto',
      'snow',
      'autumn-leaves',
      'fireflies',
      'midnight-snow',
    ];
    const validIntensities: MagicWeatherIntensity[] = ['gentle', 'balanced', 'lush'];
    return {
      enabled: typeof parsed.enabled === 'boolean' ? parsed.enabled : DEFAULT_PREFS.enabled,
      mode: parsed.mode && validModes.includes(parsed.mode) ? parsed.mode : DEFAULT_PREFS.mode,
      intensity:
        parsed.intensity && validIntensities.includes(parsed.intensity)
          ? parsed.intensity
          : DEFAULT_PREFS.intensity,
    };
  } catch {
    return DEFAULT_PREFS;
  }
}

export function saveMagicWeatherPrefs(next: MagicWeatherPrefs): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Ignore storage quota errors
  }
  window.dispatchEvent(new CustomEvent<MagicWeatherPrefs>(CHANGE_EVENT, { detail: next }));
}

export function useMagicWeather() {
  const [prefs, setPrefs] = useState<MagicWeatherPrefs>(() => loadMagicWeatherPrefs());
  const [now, setNow] = useState<Date>(() => new Date());

  useEffect(() => {
    const onSync = (e: Event) => {
      const detail = (e as CustomEvent<MagicWeatherPrefs>).detail;
      if (detail) {
        setPrefs(detail);
      } else {
        setPrefs(loadMagicWeatherPrefs());
      }
    };
    const onStorage = (e: StorageEvent) => {
      if (e.key === STORAGE_KEY) {
        setPrefs(loadMagicWeatherPrefs());
      }
    };
    window.addEventListener(CHANGE_EVENT, onSync);
    window.addEventListener('storage', onStorage);
    return () => {
      window.removeEventListener(CHANGE_EVENT, onSync);
      window.removeEventListener('storage', onStorage);
    };
  }, []);

  // Refresh local clock every 15 seconds to track real-time hour transitions smoothly
  useEffect(() => {
    const id = window.setInterval(() => {
      setNow(new Date());
    }, 15_000);
    return () => window.clearInterval(id);
  }, []);

  const updatePrefs = useCallback((updater: (prev: MagicWeatherPrefs) => MagicWeatherPrefs) => {
    setPrefs((prev) => {
      const next = updater(prev);
      saveMagicWeatherPrefs(next);
      return next;
    });
  }, []);

  const realTimeWeatherId = getRealTimeWeatherId(now);
  const activeWeatherId: MagicWeatherId =
    prefs.mode === 'auto' ? realTimeWeatherId : prefs.mode;
  const activeWeather = MAGIC_WEATHER_BY_ID[activeWeatherId];
  const realTimeWeather = MAGIC_WEATHER_BY_ID[realTimeWeatherId];

  return {
    prefs,
    updatePrefs,
    now,
    clockLabel: formatTimeHHMM(now),
    realTimeWeatherId,
    realTimeWeather,
    activeWeatherId,
    activeWeather,
  };
}
