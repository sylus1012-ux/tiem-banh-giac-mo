import { useEffect, useState } from 'react';

export interface SweetMiniTrack {
  id: string;
  title: string;
  subtitle: string;
  emoji: string;
  tempoMs: number;
  accentColor: string;
  // 4-bar chord progression (each bar has 6 melody notes, so 24 melody notes total)
  chords: number[][];
  melody: number[];
  wave: OscillatorType;
}

export const SWEET_MINI_TRACKS: SweetMiniTrack[] = [
  {
    id: 'strawberry-waltz',
    title: 'Kem Dâu Chiều Hồng',
    subtitle: 'Hộp nhạc ngọt thanh dịu nhẹ',
    emoji: '🍓',
    tempoMs: 430,
    accentColor: '#FB7185',
    wave: 'sine',
    chords: [
      [174.61, 220.0, 261.63], // Fmaj
      [146.83, 220.0, 261.63], // Dm7
      [116.54, 174.61, 220.0], // Bbmaj7
      [130.81, 196.0, 261.63], // Csus
    ],
    melody: [
      523.25, 659.25, 698.46, 880.0, 783.99, 659.25,
      587.33, 698.46, 880.0, 1046.5, 880.0, 698.46,
      466.16, 587.33, 698.46, 880.0, 698.46, 587.33,
      523.25, 659.25, 783.99, 1046.5, 783.99, 659.25,
    ],
  },
  {
    id: 'sakura-celesta',
    title: 'Anh Đào Rơi Khẽ',
    subtitle: 'Chuông celesta êm ái viết truyện',
    emoji: '🌸',
    tempoMs: 460,
    accentColor: '#F472B6',
    wave: 'sine',
    chords: [
      [130.81, 196.0, 246.94], // Cmaj7
      [110.0, 164.81, 220.0],  // Am7
      [174.61, 220.0, 261.63], // Fmaj7
      [196.0, 246.94, 293.66], // G6
    ],
    melody: [
      523.25, 659.25, 783.99, 987.77, 1046.5, 783.99,
      659.25, 783.99, 880.0, 1046.5, 880.0, 659.25,
      523.25, 659.25, 698.46, 880.0, 783.99, 659.25,
      587.33, 659.25, 783.99, 987.77, 783.99, 587.33,
    ],
  },
  {
    id: 'honey-oven',
    title: 'Lò Nướng Mật Ong',
    subtitle: 'Ấm áp mùi bánh bơ vani mới ra lò',
    emoji: '🧁',
    tempoMs: 480,
    accentColor: '#F59E0B',
    wave: 'triangle',
    chords: [
      [196.0, 246.94, 293.66], // G
      [164.81, 196.0, 246.94], // Em7
      [130.81, 196.0, 246.94], // Cmaj7
      [146.83, 220.0, 293.66], // D6
    ],
    melody: [
      587.33, 739.99, 783.99, 987.77, 783.99, 739.99,
      659.25, 783.99, 987.77, 1174.66, 987.77, 783.99,
      523.25, 659.25, 783.99, 987.77, 783.99, 659.25,
      587.33, 739.99, 880.0, 1174.66, 880.0, 739.99,
    ],
  },
  {
    id: 'vanilla-cloud',
    title: 'Mây Vani Ngọt Dịu',
    subtitle: 'Bồng bềnh nhẹ tênh giúp tập trung',
    emoji: '🩵',
    tempoMs: 450,
    accentColor: '#38BDF8',
    wave: 'sine',
    chords: [
      [146.83, 220.0, 277.18], // Dmaj7
      [123.47, 185.0, 220.0],  // Bm7
      [196.0, 246.94, 293.66], // Gmaj7
      [220.0, 277.18, 329.63], // A6
    ],
    melody: [
      587.33, 739.99, 880.0, 1108.73, 1174.66, 880.0,
      493.88, 587.33, 739.99, 987.77, 880.0, 739.99,
      587.33, 659.25, 783.99, 987.77, 783.99, 659.25,
      554.37, 659.25, 880.0, 1108.73, 880.0, 659.25,
    ],
  },
  {
    id: 'peach-tea',
    title: 'Trà Đào Chiều Nắng',
    subtitle: 'Harp mật đào tươi sáng đáng yêu',
    emoji: '🍑',
    tempoMs: 410,
    accentColor: '#FB923C',
    wave: 'triangle',
    chords: [
      [155.56, 196.0, 233.08], // Eb
      [130.81, 196.0, 233.08], // Cm7
      [207.65, 261.63, 311.13], // Abmaj7
      [233.08, 293.66, 349.23], // Bb6
    ],
    melody: [
      622.25, 783.99, 932.33, 1046.5, 932.33, 783.99,
      523.25, 622.25, 783.99, 932.33, 783.99, 622.25,
      523.25, 622.25, 830.61, 1046.5, 830.61, 622.25,
      587.33, 698.46, 932.33, 1174.66, 932.33, 698.46,
    ],
  },
  {
    id: 'starlight-sugar',
    title: 'Hộp Nhạc Đêm Sao',
    subtitle: 'Ru êm dịu dàng lúc trang trí nhân vật',
    emoji: '🌙',
    tempoMs: 510,
    accentColor: '#A78BFA',
    wave: 'sine',
    chords: [
      [220.0, 277.18, 329.63], // Amaj7
      [185.0, 220.0, 277.18],  // F#m7
      [146.83, 220.0, 277.18], // Dmaj7
      [164.81, 246.94, 329.63], // E6
    ],
    melody: [
      554.37, 659.25, 880.0, 1108.73, 987.77, 880.0,
      554.37, 659.25, 739.99, 880.0, 739.99, 659.25,
      587.33, 739.99, 880.0, 1108.73, 880.0, 739.99,
      659.25, 830.61, 987.77, 1318.51, 987.77, 830.61,
    ],
  },
];

export const SWEET_MINI_STARTED_EVENT = 'tbgm:sweet-mini-music-started';
const STORAGE_KEY = 'tbgm_sweet_mini_player_v1';

export interface SweetMiniPlayerState {
  isPlaying: boolean;
  trackId: string;
  volume: number;
}

type Listener = () => void;

class SweetMiniPlayerService {
  private ctx: AudioContext | null = null;
  private timer: number | null = null;
  private step = 0;
  private listeners = new Set<Listener>();
  private state: SweetMiniPlayerState = {
    isPlaying: false,
    trackId: SWEET_MINI_TRACKS[0].id,
    volume: 0.55,
  };

  constructor() {
    if (typeof window !== 'undefined') {
      try {
        const raw = window.localStorage.getItem(STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw) as Partial<SweetMiniPlayerState>;
          if (
            typeof parsed.trackId === 'string' &&
            SWEET_MINI_TRACKS.some((t) => t.id === parsed.trackId)
          ) {
            this.state.trackId = parsed.trackId;
          }
          if (typeof parsed.volume === 'number' && Number.isFinite(parsed.volume)) {
            this.state.volume = Math.max(0.05, Math.min(1, parsed.volume));
          }
        }
      } catch {
        // Ignore storage read errors
      }
    }
  }

  private persist() {
    if (typeof window === 'undefined') return;
    try {
      window.localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          trackId: this.state.trackId,
          volume: this.state.volume,
        })
      );
    } catch {
      // Ignore storage write errors
    }
  }

  private emit() {
    this.listeners.forEach((fn) => fn());
  }

  subscribe(listener: Listener): () => void {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }

  getState(): SweetMiniPlayerState {
    return { ...this.state };
  }

  getCurrentTrack(): SweetMiniTrack {
    return (
      SWEET_MINI_TRACKS.find((t) => t.id === this.state.trackId) || SWEET_MINI_TRACKS[0]
    );
  }

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    return this.ctx;
  }

  private playSoftNote(
    ctx: AudioContext,
    freq: number,
    wave: OscillatorType,
    gainPeak: number,
    durationSec: number,
    delaySec = 0
  ) {
    const start = ctx.currentTime + delaySec;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = wave;
    osc.frequency.setValueAtTime(freq, start);
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(Math.max(0.0008, gainPeak), start + 0.025);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + durationSec);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(start);
    osc.stop(start + durationSec + 0.04);
  }

  private playWarmPad(ctx: AudioContext, freqs: number[], durationSec: number) {
    const start = ctx.currentTime;
    const peak = Math.max(0.006, 0.022 * this.state.volume);
    freqs.forEach((f) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f, start);
      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.exponentialRampToValueAtTime(peak, start + 0.35);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + durationSec);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + durationSec + 0.05);
    });
  }

  private tick() {
    if (!this.state.isPlaying) return;
    const ctx = this.ensureContext();
    if (!ctx || ctx.state !== 'running') return;

    const track = this.getCurrentTrack();
    const idx = this.step % track.melody.length;
    const noteHz = track.melody[idx];

    if (idx % 6 === 0) {
      const chordIdx = Math.floor(idx / 6) % track.chords.length;
      const barSec = (track.tempoMs * 6) / 1000;
      this.playWarmPad(ctx, track.chords[chordIdx], barSec * 0.96);
    }

    const vol = this.state.volume;
    // Main celesta/musicbox voice
    this.playSoftNote(ctx, noteHz, track.wave, 0.058 * vol, 0.85, 0);
    // Gentle octave musicbox sparkle
    this.playSoftNote(ctx, noteHz * 2, 'sine', 0.015 * vol, 0.55, 0.014);
    if (idx % 3 === 0) {
      // Subtle dreamy fifth shimmer
      this.playSoftNote(ctx, noteHz * 1.5, 'sine', 0.01 * vol, 0.65, 0.035);
    }

    this.step += 1;
  }

  private clearTimer() {
    if (this.timer !== null) {
      window.clearInterval(this.timer);
      this.timer = null;
    }
  }

  private startLoop() {
    this.clearTimer();
    const track = this.getCurrentTrack();
    const ctx = this.ensureContext();
    if (ctx) {
      if (ctx.state === 'running') {
        this.tick();
      } else {
        void ctx
          .resume()
          .then(() => {
            if (this.state.isPlaying && ctx.state === 'running') {
              this.tick();
            }
          })
          .catch(() => {
            // Browser awaiting gesture
          });
      }
    }
    this.timer = window.setInterval(() => {
      this.tick();
    }, track.tempoMs);
  }

  play(trackId?: string) {
    if (trackId && SWEET_MINI_TRACKS.some((t) => t.id === trackId)) {
      const changed = this.state.trackId !== trackId;
      this.state.trackId = trackId;
      if (changed) this.step = 0;
      this.persist();
    }
    this.state.isPlaying = true;
    this.startLoop();
    this.emit();

    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent(SWEET_MINI_STARTED_EVENT));
    }
  }

  pause() {
    if (!this.state.isPlaying && this.timer === null) return;
    this.state.isPlaying = false;
    this.clearTimer();
    this.emit();
  }

  togglePlay() {
    if (this.state.isPlaying) {
      this.pause();
    } else {
      this.play();
    }
  }

  nextTrack() {
    const idx = SWEET_MINI_TRACKS.findIndex((t) => t.id === this.state.trackId);
    const next = SWEET_MINI_TRACKS[(idx + 1) % SWEET_MINI_TRACKS.length];
    this.step = 0;
    this.state.trackId = next.id;
    this.persist();
    if (this.state.isPlaying) {
      this.startLoop();
    }
    this.emit();
  }

  prevTrack() {
    const idx = SWEET_MINI_TRACKS.findIndex((t) => t.id === this.state.trackId);
    const prev =
      SWEET_MINI_TRACKS[(idx - 1 + SWEET_MINI_TRACKS.length) % SWEET_MINI_TRACKS.length];
    this.step = 0;
    this.state.trackId = prev.id;
    this.persist();
    if (this.state.isPlaying) {
      this.startLoop();
    }
    this.emit();
  }

  setVolume(nextVol: number) {
    this.state.volume = Math.max(0.05, Math.min(1, nextVol));
    this.persist();
    this.emit();
  }
}

export const sweetMiniPlayer = new SweetMiniPlayerService();

export function useSweetMiniPlayer() {
  const [state, setState] = useState<SweetMiniPlayerState>(() => sweetMiniPlayer.getState());

  useEffect(() => {
    setState(sweetMiniPlayer.getState());
    return sweetMiniPlayer.subscribe(() => {
      setState(sweetMiniPlayer.getState());
    });
  }, []);

  const currentTrack =
    SWEET_MINI_TRACKS.find((t) => t.id === state.trackId) || SWEET_MINI_TRACKS[0];

  return {
    ...state,
    currentTrack,
    tracks: SWEET_MINI_TRACKS,
    play: (id?: string) => sweetMiniPlayer.play(id),
    pause: () => sweetMiniPlayer.pause(),
    togglePlay: () => sweetMiniPlayer.togglePlay(),
    nextTrack: () => sweetMiniPlayer.nextTrack(),
    prevTrack: () => sweetMiniPlayer.prevTrack(),
    setVolume: (v: number) => sweetMiniPlayer.setVolume(v),
  };
}
