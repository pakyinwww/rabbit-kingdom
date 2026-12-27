import busEngineUrl from '../assets/audio/sfx/bus-engine.mp3?url';
import busHornUrl from '../assets/audio/sfx/bus-horn.mp3?url';
import carEngineUrl from '../assets/audio/sfx/car-engine.wav?url';
import carHornUrl from '../assets/audio/sfx/car-horn.mp3?url';
import bikeFreewheelUrl from '../assets/audio/sfx/bike-freewheel.mp3?url';
import bikeBellUrl from '../assets/audio/sfx/bike-bell.wav?url';

const SFX_ENABLED_STORAGE_KEY = 'rabbit-kingdom:sfx-enabled';
const SFX_VOLUME_STORAGE_KEY = 'rabbit-kingdom:sfx-volume';

const PROXIMITY_FULL_DIST = 7.0;
const PROXIMITY_MAX_DIST = 32.0;
const NPC_LOOP_VOLUME_SCALE = 0.52;
const NPC_HORN_VOLUME_SCALE = 0.7;

export interface VehicleAudioSample {
  x: number;
  z: number;
  speed: number;
  active: boolean;
  isPlayer: boolean;
}

export interface VehicleAudioFrameState {
  isIndoors: boolean;
  listenerX: number;
  listenerZ: number;
  car: VehicleAudioSample;
  bus: VehicleAudioSample;
  bike: VehicleAudioSample;
}

interface LoopChannel {
  audio: HTMLAudioElement;
  volume: number;
  isAttemptingPlay: boolean;
}

interface PitchableAudio extends HTMLAudioElement {
  mozPreservesPitch?: boolean;
  webkitPreservesPitch?: boolean;
}

function loadInitialSfxEnabled(): boolean {
  try {
    const saved = window.localStorage.getItem(SFX_ENABLED_STORAGE_KEY);
    if (saved === '0' || saved === 'false') return false;
  } catch {
    // ignore storage errors
  }
  return true;
}

function loadInitialSfxVolume(): number {
  try {
    const raw = window.localStorage.getItem(SFX_VOLUME_STORAGE_KEY);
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

function disablePitchPreservation(audio: HTMLAudioElement): void {
  const pitchable = audio as PitchableAudio;
  try {
    if ('preservesPitch' in pitchable) pitchable.preservesPitch = false;
    if ('mozPreservesPitch' in pitchable) pitchable.mozPreservesPitch = false;
    if ('webkitPreservesPitch' in pitchable) pitchable.webkitPreservesPitch = false;
  } catch {
    // ignore unsupported browsers
  }
}

export class VehicleAudioSystem {
  private enabled: boolean;
  private volume: number;
  private unlocked = false;

  private readonly carLoop: LoopChannel;
  private readonly busLoop: LoopChannel;
  private readonly bikeLoop: LoopChannel;

  private readonly carHornAudio: HTMLAudioElement;
  private readonly busHornAudio: HTMLAudioElement;
  private readonly bikeBellAudio: HTMLAudioElement;

  private lastCarHornTime = -10;
  private lastBusHornTime = -10;
  private lastBikeBellTime = -10;

  constructor() {
    this.enabled = loadInitialSfxEnabled();
    this.volume = loadInitialSfxVolume();

    this.carLoop = this.createLoop(carEngineUrl);
    this.busLoop = this.createLoop(busEngineUrl);
    this.bikeLoop = this.createLoop(bikeFreewheelUrl);

    this.carHornAudio = this.createOneShot(carHornUrl);
    this.busHornAudio = this.createOneShot(busHornUrl);
    this.bikeBellAudio = this.createOneShot(bikeBellUrl);

    const markUnlocked = (): void => {
      this.unlocked = true;
    };
    window.addEventListener('pointerdown', markUnlocked, { passive: true });
    window.addEventListener('keydown', markUnlocked, { passive: true });
    window.addEventListener('touchstart', markUnlocked, { passive: true });
    window.addEventListener('click', markUnlocked, { passive: true });

    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        this.pauseAllLoops();
      }
    });
  }

  private createLoop(url: string): LoopChannel {
    const audio = new Audio(url);
    audio.loop = true;
    audio.preload = 'none';
    audio.volume = 0;
    disablePitchPreservation(audio);
    return {
      audio,
      volume: 0,
      isAttemptingPlay: false,
    };
  }

  private createOneShot(url: string): HTMLAudioElement {
    const audio = new Audio(url);
    audio.preload = 'none';
    audio.volume = 0.5;
    return audio;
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
      window.localStorage.setItem(SFX_VOLUME_STORAGE_KEY, clamped.toFixed(2));
    } catch {
      // ignore storage errors
    }
    if (clamped <= 0.001) {
      this.pauseAllLoops();
    }
  }

  public setEnabled(next: boolean): void {
    this.enabled = next;
    try {
      window.localStorage.setItem(SFX_ENABLED_STORAGE_KEY, next ? '1' : '0');
    } catch {
      // ignore storage errors
    }
    if (!next) {
      this.pauseAllLoops();
    }
  }

  public toggle(): boolean {
    this.setEnabled(!this.enabled);
    return this.enabled;
  }

  private pauseAllLoops(): void {
    for (const ch of [this.carLoop, this.busLoop, this.bikeLoop]) {
      ch.volume = 0;
      ch.audio.volume = 0;
      if (!ch.audio.paused) {
        ch.audio.pause();
      }
    }
  }

  public computeProximity(
    listenerX: number,
    listenerZ: number,
    targetX: number,
    targetZ: number,
    isPlayer: boolean
  ): number {
    if (isPlayer) return 1.0;
    const dist = Math.hypot(targetX - listenerX, targetZ - listenerZ);
    if (dist >= PROXIMITY_MAX_DIST) return 0;
    if (dist <= PROXIMITY_FULL_DIST) return 1.0;
    const t = 1 - (dist - PROXIMITY_FULL_DIST) / (PROXIMITY_MAX_DIST - PROXIMITY_FULL_DIST);
    return t * t;
  }

  public update(dt: number, state: VehicleAudioFrameState): void {
    const muted = !this.enabled || this.volume <= 0.001 || !this.unlocked || document.hidden || state.isIndoors;
    const volScale = this.volume;

    // 1. CozyCar (Toyota Aygo) engine loop
    {
      const absSpeed = Math.abs(state.car.speed);
      const prox = muted
        ? 0
        : this.computeProximity(
            state.listenerX,
            state.listenerZ,
            state.car.x,
            state.car.z,
            state.car.isPlayer
          );
      const hasEngineOn = state.car.active || absSpeed > 0.35;
      const speedNorm = Math.min(1, absSpeed / 19.0);
      const baseVol = hasEngineOn ? 0.11 + speedNorm * 0.22 : 0;
      const targetVol = baseVol * prox * (state.car.isPlayer ? 1.0 : NPC_LOOP_VOLUME_SCALE) * volScale;
      const targetRate = 0.86 + speedNorm * 0.84;
      this.stepLoop(this.carLoop, dt, targetVol, targetRate);
    }

    // 2. CozyBus tour bus engine loop
    {
      const absSpeed = Math.abs(state.bus.speed);
      const prox = muted
        ? 0
        : this.computeProximity(
            state.listenerX,
            state.listenerZ,
            state.bus.x,
            state.bus.z,
            state.bus.isPlayer
          );
      const hasEngineOn = state.bus.active || absSpeed > 0.35;
      const speedNorm = Math.min(1, absSpeed / 15.5);
      const baseVol = hasEngineOn ? 0.13 + speedNorm * 0.24 : 0;
      const targetVol = baseVol * prox * (state.bus.isPlayer ? 1.0 : NPC_LOOP_VOLUME_SCALE) * volScale;
      const targetRate = 0.78 + speedNorm * 0.56;
      this.stepLoop(this.busLoop, dt, targetVol, targetRate);
    }

    // 3. CozyBike freewheel / rolling clicking loop (only while moving)
    {
      const absSpeed = Math.abs(state.bike.speed);
      const prox = muted
        ? 0
        : this.computeProximity(
            state.listenerX,
            state.listenerZ,
            state.bike.x,
            state.bike.z,
            state.bike.isPlayer
          );
      const movingNorm = absSpeed > 0.45 ? Math.min(1, (absSpeed - 0.45) / 13.5) : 0;
      const baseVol = movingNorm > 0 ? 0.06 + movingNorm * 0.22 : 0;
      const targetVol = baseVol * prox * (state.bike.isPlayer ? 1.0 : NPC_LOOP_VOLUME_SCALE) * volScale;
      const targetRate = 0.82 + movingNorm * 0.68;
      this.stepLoop(this.bikeLoop, dt, targetVol, targetRate);
    }
  }

  private stepLoop(
    ch: LoopChannel,
    dt: number,
    targetVol: number,
    targetRate: number
  ): void {
    const smooth = Math.min(1, dt * 6.5);
    ch.volume += (targetVol - ch.volume) * smooth;

    if (ch.volume < 0.003 && targetVol <= 0.001) {
      ch.volume = 0;
      ch.audio.volume = 0;
      if (!ch.audio.paused) {
        ch.audio.pause();
      }
      return;
    }

    ch.audio.volume = Math.max(0, Math.min(1, ch.volume));
    const clampedRate = Math.max(0.5, Math.min(2.0, targetRate));
    if (Math.abs(ch.audio.playbackRate - clampedRate) > 0.015) {
      try {
        ch.audio.playbackRate = clampedRate;
      } catch {
        // ignore unsupported playbackRate values
      }
    }

    if (ch.audio.paused && !ch.isAttemptingPlay) {
      ch.isAttemptingPlay = true;
      const promise = ch.audio.play();
      if (promise) {
        promise
          .catch(() => {
            // Autoplay blocked until next user gesture
          })
          .finally(() => {
            ch.isAttemptingPlay = false;
          });
      } else {
        ch.isAttemptingPlay = false;
      }
    }
  }

  private playOneShot(audio: HTMLAudioElement, volume: number): void {
    if (!this.enabled || !this.unlocked || document.hidden) return;
    const clamped = Math.max(0, Math.min(1, volume * this.volume));
    if (clamped < 0.015) return;
    try {
      audio.pause();
      audio.currentTime = 0;
      audio.volume = clamped;
      const p = audio.play();
      if (p) {
        p.catch(() => {
          // Ignore autoplay restrictions or interrupted playback
        });
      }
    } catch {
      // ignore playback errors
    }
  }

  public playCarHorn(proximity = 1.0, isPlayer = true): void {
    const now = performance.now() / 1000;
    if (now - this.lastCarHornTime < 0.35) return;
    this.lastCarHornTime = now;
    const scale = isPlayer ? 1.0 : NPC_HORN_VOLUME_SCALE;
    this.playOneShot(this.carHornAudio, 0.52 * proximity * scale);
  }

  public playBusHorn(proximity = 1.0, isPlayer = true): void {
    const now = performance.now() / 1000;
    if (now - this.lastBusHornTime < 0.45) return;
    this.lastBusHornTime = now;
    const scale = isPlayer ? 1.0 : NPC_HORN_VOLUME_SCALE;
    this.playOneShot(this.busHornAudio, 0.46 * proximity * scale);
  }

  public playBikeBell(proximity = 1.0, isPlayer = true): void {
    const now = performance.now() / 1000;
    if (now - this.lastBikeBellTime < 0.3) return;
    this.lastBikeBellTime = now;
    const scale = isPlayer ? 1.0 : NPC_HORN_VOLUME_SCALE;
    this.playOneShot(this.bikeBellAudio, 0.55 * proximity * scale);
  }
}
