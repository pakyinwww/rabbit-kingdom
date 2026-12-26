import dayOutdoorBgmUrl from '../assets/audio/day-outdoor-bgm.mp3?url';
import nightOutdoorBgmUrl from '../assets/audio/night-outdoor-bgm.mp3?url';
import proposalBgmUrl from '../assets/audio/proposal-bgm.mp3?url';

export type BgmTrackId = 'dayOutdoor' | 'nightOutdoor' | 'proposal';

const BGM_ENABLED_STORAGE_KEY = 'rabbit-kingdom:bgm-enabled';
const MAX_BGM_VOLUME = 0.45;
const FADE_IN_DURATION = 1.4;
const FADE_OUT_DURATION = 0.8;

const TRACK_URLS: Record<BgmTrackId, string> = {
  dayOutdoor: dayOutdoorBgmUrl,
  nightOutdoor: nightOutdoorBgmUrl,
  proposal: proposalBgmUrl,
};

interface TrackState {
  audio: HTMLAudioElement;
  volume: number;
  isAttemptingPlay: boolean;
}

function loadInitialBgmEnabled(): boolean {
  try {
    const saved = window.localStorage.getItem(BGM_ENABLED_STORAGE_KEY);
    if (saved === '0' || saved === 'false') return false;
  } catch {
    // ignore storage errors
  }
  return true;
}

export class BackgroundMusicSystem {
  private readonly tracks: Record<BgmTrackId, TrackState>;
  private enabled: boolean;
  private desiredTrack: BgmTrackId | null = null;

  constructor() {
    this.enabled = loadInitialBgmEnabled();
    this.tracks = {
      dayOutdoor: this.createTrack(TRACK_URLS.dayOutdoor),
      nightOutdoor: this.createTrack(TRACK_URLS.nightOutdoor),
      proposal: this.createTrack(TRACK_URLS.proposal),
    };

    const unlockHandler = (): void => {
      if (!this.enabled || !this.desiredTrack || document.hidden) return;
      const track = this.tracks[this.desiredTrack];
      if (track.audio.paused) {
        this.tryPlay(track);
      }
    };
    window.addEventListener('pointerdown', unlockHandler, { passive: true });
    window.addEventListener('keydown', unlockHandler, { passive: true });
    window.addEventListener('touchstart', unlockHandler, { passive: true });
    window.addEventListener('click', unlockHandler, { passive: true });

    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        for (const track of Object.values(this.tracks)) {
          if (!track.audio.paused) {
            track.audio.pause();
          }
        }
      } else if (this.enabled && this.desiredTrack) {
        const track = this.tracks[this.desiredTrack];
        if (track.audio.paused) {
          this.tryPlay(track);
        }
      }
    });
  }

  private createTrack(url: string): TrackState {
    const audio = new Audio(url);
    audio.loop = true;
    audio.preload = 'auto';
    audio.volume = 0;
    return {
      audio,
      volume: 0,
      isAttemptingPlay: false,
    };
  }

  isEnabled(): boolean {
    return this.enabled;
  }

  setEnabled(next: boolean): void {
    this.enabled = next;
    try {
      window.localStorage.setItem(BGM_ENABLED_STORAGE_KEY, next ? '1' : '0');
    } catch {
      // ignore storage errors
    }

    if (!next) {
      for (const track of Object.values(this.tracks)) {
        track.volume = 0;
        track.audio.volume = 0;
        if (!track.audio.paused) {
          track.audio.pause();
        }
      }
    } else if (this.desiredTrack && !document.hidden) {
      const track = this.tracks[this.desiredTrack];
      if (track.audio.paused) {
        this.tryPlay(track);
      }
    }
  }

  toggle(): boolean {
    this.setEnabled(!this.enabled);
    return this.enabled;
  }

  update(dt: number, desiredTrack: BgmTrackId | null): void {
    const prevDesired = this.desiredTrack;
    this.desiredTrack = desiredTrack;

    // Always start the proposal movie soundtrack from the beginning when entering it
    if (desiredTrack === 'proposal' && prevDesired !== 'proposal') {
      const proposalTrack = this.tracks.proposal;
      try {
        proposalTrack.audio.currentTime = 0;
      } catch {
        // ignore if audio metadata is not loaded yet
      }
      proposalTrack.volume = 0;
    }

    const activeId = this.enabled && !document.hidden ? desiredTrack : null;

    for (const id of Object.keys(this.tracks) as BgmTrackId[]) {
      const track = this.tracks[id];
      if (id === activeId) {
        if (track.audio.paused && !track.isAttemptingPlay) {
          this.tryPlay(track);
        }
        if (!track.audio.paused) {
          track.volume = Math.min(
            MAX_BGM_VOLUME,
            track.volume + (MAX_BGM_VOLUME / FADE_IN_DURATION) * dt
          );
          track.audio.volume = Math.max(0, Math.min(1, track.volume));
        }
      } else if (!track.audio.paused) {
        track.volume = Math.max(
          0,
          track.volume - (MAX_BGM_VOLUME / FADE_OUT_DURATION) * dt
        );
        track.audio.volume = Math.max(0, Math.min(1, track.volume));
        if (track.volume <= 0.002) {
          track.volume = 0;
          track.audio.volume = 0;
          track.audio.pause();
        }
      } else {
        track.volume = 0;
      }
    }
  }

  private tryPlay(track: TrackState): void {
    if (track.isAttemptingPlay) return;
    track.isAttemptingPlay = true;
    track.audio.volume = Math.max(0, Math.min(1, track.volume));
    const playPromise = track.audio.play();
    if (playPromise && typeof playPromise.then === 'function') {
      playPromise
        .then(() => {
          track.isAttemptingPlay = false;
        })
        .catch(() => {
          // Autoplay blocked until next user gesture; unlockHandler will retry.
          track.isAttemptingPlay = false;
        });
    } else {
      track.isAttemptingPlay = false;
    }
  }
}
