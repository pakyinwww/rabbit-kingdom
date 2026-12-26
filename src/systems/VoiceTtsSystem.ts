import type { Locale } from '../i18n/translations';
import { TTS_MANIFEST } from '../data/ttsManifest';

const VOICE_TTS_ENABLED_STORAGE_KEY = 'rabbit-kingdom:voice-tts-enabled';
const VOICE_TTS_VOLUME = 0.92;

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

  public playLine(rabbitId: string, locale: Locale, text: string): boolean {
    this.stop();
    if (!this.enabled || document.hidden) return false;

    const key = `${rabbitId}|${locale}|${text}`;
    const relPath = TTS_MANIFEST[key];
    if (!relPath) return false;

    const base = import.meta.env.BASE_URL || '/';
    const url = `${base.endsWith('/') ? base : `${base}/`}${relPath}`;

    let audio = this.audioCache.get(url);
    if (!audio) {
      audio = new Audio(url);
      audio.preload = 'auto';
      audio.volume = VOICE_TTS_VOLUME;
      this.audioCache.set(url, audio);
    } else {
      audio.currentTime = 0;
      audio.volume = VOICE_TTS_VOLUME;
    }

    this.currentAudio = audio;
    const playPromise = audio.play();
    if (playPromise) {
      playPromise.catch(() => {
        // Ignore autoplay restrictions or interrupted play
      });
    }
    return true;
  }
}
