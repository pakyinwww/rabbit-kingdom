import type { Locale } from '../i18n/translations';

const MAX_AUDIO_CACHE = 28;

const VOICE_TTS_ENABLED_STORAGE_KEY = 'rabbit-kingdom:voice-tts-enabled';
const VOICE_TTS_VOLUME_STORAGE_KEY = 'rabbit-kingdom:voice-tts-volume';
const VOICE_TTS_VOLUME = 0.92;
const CLOUD_TTS_MAX_VOLUME = 0.88;
const CLOUD_TTS_MIN_VOLUME = 0.32;
const CLOUD_TTS_NEAR_DISTANCE = 8;
const CLOUD_TTS_MAX_DISTANCE = 20;

function loadInitialVoiceTtsEnabled(): boolean {
  try {
    const saved = window.localStorage.getItem(VOICE_TTS_ENABLED_STORAGE_KEY);
    if (saved === '0' || saved === 'false') return false;
  } catch {
    // ignore storage errors
  }
  return true;
}

function loadInitialVoiceTtsVolume(): number {
  try {
    const raw = window.localStorage.getItem(VOICE_TTS_VOLUME_STORAGE_KEY);
    if (raw !== null) {
      const parsed = Number(raw);
      if (Number.isFinite(parsed)) {
        return Math.max(0, Math.min(1, parsed));
      }
    }
  } catch {
    // ignore storage errors
  }
  return 1.0;
}

interface ActiveVoiceChannel {
  audio: HTMLAudioElement;
  baseVolume: number;
  isDialogue: boolean;
}

export class VoiceTtsSystem {
  private enabled: boolean;
  private volume: number;
  private readonly activeChannels = new Map<string, ActiveVoiceChannel>();
  private readonly audioCache = new Map<string, HTMLAudioElement>();
  private manifest: Record<string, string> | null = null;

  constructor() {
    this.enabled = loadInitialVoiceTtsEnabled();
    this.volume = loadInitialVoiceTtsVolume();

    void import('../data/ttsManifest').then((m) => {
      this.manifest = m.TTS_MANIFEST;
    });

    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        this.stop();
      }
    });
  }

  public isEnabled(): boolean {
    return this.enabled;
  }

  public getVolume(): number {
    return this.volume;
  }

  public setVolume(next: number): void {
    const clamped = Math.max(0, Math.min(1, Number.isFinite(next) ? next : 1));
    this.volume = clamped;
    try {
      window.localStorage.setItem(VOICE_TTS_VOLUME_STORAGE_KEY, clamped.toFixed(2));
    } catch {
      // ignore storage errors
    }
    for (const ch of this.activeChannels.values()) {
      ch.audio.volume = Math.max(0, Math.min(1, ch.baseVolume * this.volume));
    }
  }

  public setEnabled(next: boolean): void {
    this.enabled = next;
    try {
      window.localStorage.setItem(VOICE_TTS_ENABLED_STORAGE_KEY, next ? '1' : '0');
    } catch {
      // ignore storage errors
    }
    if (!next) {
      this.stop();
    }
  }

  public toggle(): boolean {
    this.setEnabled(!this.enabled);
    return this.enabled;
  }

  public isPlaying(rabbitId?: string): boolean {
    if (rabbitId !== undefined) {
      const ch = this.activeChannels.get(rabbitId);
      return Boolean(ch && !ch.audio.paused && !ch.audio.ended);
    }
    for (const ch of this.activeChannels.values()) {
      if (!ch.audio.paused && !ch.audio.ended) return true;
    }
    return false;
  }

  public stopSpeaker(rabbitId: string): void {
    const ch = this.activeChannels.get(rabbitId);
    if (!ch) return;
    try {
      ch.audio.pause();
      ch.audio.currentTime = 0;
    } catch {
      // ignore playback reset errors
    }
    this.activeChannels.delete(rabbitId);
  }

  public stop(): void {
    for (const ch of this.activeChannels.values()) {
      try {
        ch.audio.pause();
        ch.audio.currentTime = 0;
      } catch {
        // ignore playback reset errors
      }
    }
    this.activeChannels.clear();
  }

  private playWithVolume(
    rabbitId: string,
    locale: Locale,
    text: string,
    volume: number,
    isDialogue: boolean
  ): boolean {
    if (!this.manifest) return false;
    const key = `${rabbitId}|${locale}|${text}`;
    const relPath = this.manifest[key];
    if (!relPath) return false;

    // Replace only this speaker's own active voice; other speakers keep playing independently.
    this.stopSpeaker(rabbitId);

    const base = import.meta.env.BASE_URL || '/';
    const url = `${base.endsWith('/') ? base : `${base}/`}${relPath}`;

    let audio = this.audioCache.get(url);
    if (!audio) {
      audio = new Audio(url);
      audio.preload = 'auto';
      this.audioCache.set(url, audio);
      // Evict oldest inactive audio element when exceeding LRU cap
      if (this.audioCache.size > MAX_AUDIO_CACHE) {
        for (const [cachedUrl, cachedAudio] of this.audioCache.entries()) {
          if (cachedUrl === url) continue;
          let isActive = false;
          for (const ch of this.activeChannels.values()) {
            if (ch.audio === cachedAudio) {
              isActive = true;
              break;
            }
          }
          if (!isActive) {
            this.audioCache.delete(cachedUrl);
            try {
              cachedAudio.pause();
              cachedAudio.removeAttribute('src');
              cachedAudio.load();
            } catch {
              // ignore cleanup errors
            }
            if (this.audioCache.size <= MAX_AUDIO_CACHE) break;
          }
        }
      }
    } else {
      // Refresh LRU recency
      this.audioCache.delete(url);
      this.audioCache.set(url, audio);
      audio.currentTime = 0;
    }
    const scaledVolume = Math.max(0, Math.min(1, volume * this.volume));
    audio.volume = scaledVolume;

    const channel: ActiveVoiceChannel = {
      audio,
      baseVolume: volume,
      isDialogue,
    };
    this.activeChannels.set(rabbitId, channel);

    audio.onended = () => {
      if (this.activeChannels.get(rabbitId) === channel) {
        this.activeChannels.delete(rabbitId);
      }
    };

    const playPromise = audio.play();
    if (playPromise) {
      playPromise.catch(() => {
        if (this.activeChannels.get(rabbitId) === channel) {
          this.activeChannels.delete(rabbitId);
        }
      });
    }
    return true;
  }

  public playLine(rabbitId: string, locale: Locale, text: string): boolean {
    if (!this.enabled || document.hidden) return false;
    return this.playWithVolume(rabbitId, locale, text, VOICE_TTS_VOLUME, true);
  }

  public playCloudLine(
    rabbitId: string,
    locale: Locale,
    text: string,
    distanceToPlayer: number
  ): boolean {
    if (!this.enabled || document.hidden) return false;
    if (distanceToPlayer > CLOUD_TTS_MAX_DISTANCE) return false;

    const existing = this.activeChannels.get(rabbitId);
    if (existing && existing.isDialogue && !existing.audio.paused && !existing.audio.ended) {
      return false;
    }

    const t = Math.max(
      0,
      Math.min(
        1,
        (distanceToPlayer - CLOUD_TTS_NEAR_DISTANCE) /
          (CLOUD_TTS_MAX_DISTANCE - CLOUD_TTS_NEAR_DISTANCE)
      )
    );
    const volume = CLOUD_TTS_MAX_VOLUME + (CLOUD_TTS_MIN_VOLUME - CLOUD_TTS_MAX_VOLUME) * t;
    return this.playWithVolume(rabbitId, locale, text, volume, false);
  }
}
