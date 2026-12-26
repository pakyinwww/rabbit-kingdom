import type { Locale } from '../i18n/translations';
import { TTS_MANIFEST } from '../data/ttsManifest';

const VOICE_TTS_ENABLED_STORAGE_KEY = 'rabbit-kingdom:voice-tts-enabled';
const VOICE_TTS_VOLUME = 0.92;
const CLOUD_TTS_MAX_VOLUME = 0.78;
const CLOUD_TTS_MIN_VOLUME = 0.26;
const CLOUD_TTS_NEAR_DISTANCE = 5;
const CLOUD_TTS_MAX_DISTANCE = 14;

function loadInitialVoiceTtsEnabled(): boolean {
  try {
    const saved = window.localStorage.getItem(VOICE_TTS_ENABLED_STORAGE_KEY);
    if (saved === '0' || saved === 'false') return false;
  } catch {
    // ignore storage errors
  }
  return true;
}

export class VoiceTtsSystem {
  private enabled: boolean;
  private currentAudio: HTMLAudioElement | null = null;
  private readonly audioCache = new Map<string, HTMLAudioElement>();

  constructor() {
    this.enabled = loadInitialVoiceTtsEnabled();

    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        this.stop();
      }
    });
  }

  public isEnabled(): boolean {
    return this.enabled;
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

  public isPlaying(): boolean {
    return Boolean(this.currentAudio && !this.currentAudio.paused && !this.currentAudio.ended);
  }

  public stop(): void {
    if (!this.currentAudio) return;
    try {
      this.currentAudio.pause();
      this.currentAudio.currentTime = 0;
    } catch {
      // ignore playback reset errors
    }
    this.currentAudio = null;
  }

  private playWithVolume(rabbitId: string, locale: Locale, text: string, volume: number): boolean {
    const key = `${rabbitId}|${locale}|${text}`;
    const relPath = TTS_MANIFEST[key];
    if (!relPath) return false;

    const base = import.meta.env.BASE_URL || '/';
    const url = `${base.endsWith('/') ? base : `${base}/`}${relPath}`;

    let audio = this.audioCache.get(url);
    if (!audio) {
      audio = new Audio(url);
      audio.preload = 'auto';
      this.audioCache.set(url, audio);
    } else {
      audio.currentTime = 0;
    }
    audio.volume = Math.max(0, Math.min(1, volume));

    this.currentAudio = audio;
    const playPromise = audio.play();
    if (playPromise) {
      playPromise.catch(() => {
        // Ignore autoplay restrictions or interrupted play
      });
    }
    return true;
  }

  public playLine(rabbitId: string, locale: Locale, text: string): boolean {
    this.stop();
    if (!this.enabled || document.hidden) return false;
    return this.playWithVolume(rabbitId, locale, text, VOICE_TTS_VOLUME);
  }

  public playCloudLine(
    rabbitId: string,
    locale: Locale,
    text: string,
    distanceToPlayer: number
  ): boolean {
    if (!this.enabled || document.hidden || this.isPlaying()) return false;
    if (distanceToPlayer > CLOUD_TTS_MAX_DISTANCE) return false;

    const t = Math.max(
      0,
      Math.min(
        1,
        (distanceToPlayer - CLOUD_TTS_NEAR_DISTANCE) /
          (CLOUD_TTS_MAX_DISTANCE - CLOUD_TTS_NEAR_DISTANCE)
      )
    );
    const volume = CLOUD_TTS_MAX_VOLUME + (CLOUD_TTS_MIN_VOLUME - CLOUD_TTS_MAX_VOLUME) * t;
    return this.playWithVolume(rabbitId, locale, text, volume);
  }
}
