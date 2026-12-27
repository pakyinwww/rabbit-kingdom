import type { Locale } from '../i18n/translations';
import { TTS_MANIFEST } from '../data/ttsManifest';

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

export class VoiceTtsSystem {
  private enabled: boolean;
  private volume: number;
  private currentAudio: HTMLAudioElement | null = null;
  private currentBaseVolume = VOICE_TTS_VOLUME;
  private currentSpeakerId: string | null = null;
  private currentIsDialogue = false;
  private readonly audioCache = new Map<string, HTMLAudioElement>();

  constructor() {
    this.enabled = loadInitialVoiceTtsEnabled();
    this.volume = loadInitialVoiceTtsVolume();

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
    if (this.currentAudio) {
      this.currentAudio.volume = Math.max(0, Math.min(1, this.currentBaseVolume * this.volume));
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
    this.currentSpeakerId = null;
    this.currentIsDialogue = false;
  }

  private playWithVolume(
    rabbitId: string,
    locale: Locale,
    text: string,
    volume: number,
    isDialogue: boolean
  ): boolean {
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
    const scaledVolume = Math.max(0, Math.min(1, volume * this.volume));
    audio.volume = scaledVolume;

    this.currentAudio = audio;
    this.currentBaseVolume = volume;
    this.currentSpeakerId = rabbitId;
    this.currentIsDialogue = isDialogue;

    audio.onended = () => {
      if (this.currentAudio === audio) {
        this.currentAudio = null;
        this.currentSpeakerId = null;
        this.currentIsDialogue = false;
      }
    };

    const playPromise = audio.play();
    if (playPromise) {
      playPromise.catch(() => {
        if (this.currentAudio === audio) {
          this.currentAudio = null;
          this.currentSpeakerId = null;
          this.currentIsDialogue = false;
        }
      });
    }
    return true;
  }

  public playLine(rabbitId: string, locale: Locale, text: string): boolean {
    this.stop();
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

    // Never interrupt an active DialogueBox voice or another rabbit's cloud,
    // but allow the same rabbit's newer cloud to replace its own previous cloud cleanly.
    if (this.isPlaying()) {
      if (this.currentIsDialogue || this.currentSpeakerId !== rabbitId) {
        return false;
      }
      this.stop();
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
