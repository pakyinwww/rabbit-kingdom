import uiClickUrl from '../assets/audio/sfx/ui-click.mp3?url';
import uiOpenUrl from '../assets/audio/sfx/ui-open.mp3?url';
import uiChimeUrl from '../assets/audio/sfx/ui-chime.mp3?url';
import doorOpenUrl from '../assets/audio/sfx/door-open.mp3?url';
import doorCloseUrl from '../assets/audio/sfx/door-close.mp3?url';
import footstepGrassUrl from '../assets/audio/sfx/footstep-grass.mp3?url';
import footstepWoodUrl from '../assets/audio/sfx/footstep-wood.mp3?url';
import hopUrl from '../assets/audio/sfx/hop.mp3?url';
import helicopterRotorUrl from '../assets/audio/sfx/helicopter-rotor.mp3?url';
import shoveBoopUrl from '../assets/audio/sfx/shove-boop.mp3?url';
import impactHitUrl from '../assets/audio/sfx/impact-hit.mp3?url';
import cameraShutterUrl from '../assets/audio/sfx/camera-shutter.mp3?url';
import thunderUrl from '../assets/audio/sfx/thunder.mp3?url';
import showerWaterUrl from '../assets/audio/sfx/shower-water.mp3?url';
import toiletFlushUrl from '../assets/audio/sfx/toilet-flush.mp3?url';
import applauseUrl from '../assets/audio/sfx/applause.mp3?url';
import kungfuWhooshUrl from '../assets/audio/sfx/kungfu-whoosh.mp3?url';
import kungfuPunchUrl from '../assets/audio/sfx/kungfu-punch.mp3?url';
import woodSmashUrl from '../assets/audio/sfx/wood-smash.mp3?url';
import kungfuGongUrl from '../assets/audio/sfx/kungfu-gong.mp3?url';
import stinkBlastUrl from '../assets/audio/sfx/stink-blast.mp3?url';

interface PitchableAudio extends HTMLAudioElement {
  mozPreservesPitch?: boolean;
  webkitPreservesPitch?: boolean;
}

function disablePitchPreservation(audio: HTMLAudioElement): void {
  const pitchable = audio as PitchableAudio;
  try {
    pitchable.preservesPitch = false;
    if ('mozPreservesPitch' in pitchable) pitchable.mozPreservesPitch = false;
    if ('webkitPreservesPitch' in pitchable) pitchable.webkitPreservesPitch = false;
  } catch {
    // ignore unsupported browsers
  }
}

interface SfxPool {
  elements: HTMLAudioElement[];
  cursor: number;
  lastPlayTime: number;
}

/**
 * Unified CC0 game sound effects manager (UI, doors, footsteps, hop, shove/impact,
 * camera shutter, Thor thunder, bathroom shower/toilet, and applause).
 */
export class SoundEffectsSystem {
  private readonly isEnabledFn: () => boolean;
  private readonly getVolumeFn: () => number;
  private unlocked = false;
  private readonly pools: Record<string, SfxPool> = {};

  private readonly showerAudio: HTMLAudioElement;
  private showerVolume = 0;
  private showerAttemptingPlay = false;

  private readonly helicopterAudio: HTMLAudioElement;
  private helicopterVolume = 0;
  private helicopterRate = 1.04;
  private helicopterAttemptingPlay = false;

  constructor(isEnabledFn: () => boolean, getVolumeFn: () => number = () => 1) {
    this.isEnabledFn = isEnabledFn;
    this.getVolumeFn = getVolumeFn;

    this.registerPool('uiClick', uiClickUrl, 2);
    this.registerPool('uiOpen', uiOpenUrl, 2);
    this.registerPool('uiChime', uiChimeUrl, 2);
    this.registerPool('doorOpen', doorOpenUrl, 1);
    this.registerPool('doorClose', doorCloseUrl, 1);
    this.registerPool('footstepGrass', footstepGrassUrl, 2);
    this.registerPool('footstepWood', footstepWoodUrl, 2);
    this.registerPool('hop', hopUrl, 2);
    this.registerPool('shove', shoveBoopUrl, 2);
    this.registerPool('impact', impactHitUrl, 2);
    this.registerPool('cameraShutter', cameraShutterUrl, 2);
    this.registerPool('thunder', thunderUrl, 1);
    this.registerPool('toiletFlush', toiletFlushUrl, 1);
    this.registerPool('applause', applauseUrl, 1);
    this.registerPool('kungfuWhoosh', kungfuWhooshUrl, 2);
    this.registerPool('kungfuPunch', kungfuPunchUrl, 3);
    this.registerPool('woodSmash', woodSmashUrl, 1);
    this.registerPool('kungfuGong', kungfuGongUrl, 1);
    this.registerPool('stinkBlast', stinkBlastUrl, 2);

    this.showerAudio = new Audio(showerWaterUrl);
    this.showerAudio.loop = true;
    this.showerAudio.preload = 'none';
    this.showerAudio.volume = 0;

    this.helicopterAudio = new Audio(helicopterRotorUrl);
    this.helicopterAudio.loop = true;
    this.helicopterAudio.preload = 'none';
    this.helicopterAudio.volume = 0;
    disablePitchPreservation(this.helicopterAudio);

    const markUnlocked = (): void => {
      this.unlocked = true;
    };
    window.addEventListener('pointerdown', markUnlocked, { passive: true });
    window.addEventListener('keydown', markUnlocked, { passive: true });
    window.addEventListener('touchstart', markUnlocked, { passive: true });
    window.addEventListener('click', markUnlocked, { passive: true });

    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        this.pauseShower();
        this.pauseHelicopter();
      }
    });
  }

  private registerPool(id: string, url: string, size: number): void {
    const elements: HTMLAudioElement[] = [];
    for (let i = 0; i < size; i++) {
      const audio = new Audio(url);
      audio.preload = 'none';
      disablePitchPreservation(audio);
      elements.push(audio);
    }
    this.pools[id] = { elements, cursor: 0, lastPlayTime: -10 };
  }

  private play(
    id: string,
    volume: number,
    minIntervalSec = 0.05,
    pitchMin = 1.0,
    pitchMax = 1.0
  ): void {
    if (!this.isEnabledFn() || !this.unlocked || document.hidden) return;
    const clampedVol = Math.max(0, Math.min(1, volume * this.getVolumeFn()));
    if (clampedVol < 0.015) return;

    const pool = this.pools[id];
    if (!pool) return;

    const now = performance.now() / 1000;
    if (now - pool.lastPlayTime < minIntervalSec) return;
    pool.lastPlayTime = now;

    const audio = pool.elements[pool.cursor];
    pool.cursor = (pool.cursor + 1) % pool.elements.length;

    try {
      audio.pause();
      audio.currentTime = 0;
      audio.volume = clampedVol;
      const rate =
        pitchMax > pitchMin ? pitchMin + Math.random() * (pitchMax - pitchMin) : pitchMin;
      audio.playbackRate = Math.max(0.5, Math.min(2.0, rate));
      const p = audio.play();
      if (p) {
        p.catch(() => {
          // Ignore autoplay restrictions
        });
      }
    } catch {
      // ignore playback errors
    }
  }

  private pauseShower(): void {
    this.showerVolume = 0;
    this.showerAudio.volume = 0;
    if (!this.showerAudio.paused) {
      this.showerAudio.pause();
    }
  }

  private pauseHelicopter(): void {
    this.helicopterVolume = 0;
    this.helicopterAudio.volume = 0;
    if (!this.helicopterAudio.paused) {
      this.helicopterAudio.pause();
    }
  }

  public updateHelicopterLoop(dt: number, active: boolean, rising = false): void {
    const enabled = this.isEnabledFn() && this.unlocked && !document.hidden;
    const baseVol = rising ? 0.44 : 0.34;
    const targetVol = enabled && active ? baseVol * this.getVolumeFn() : 0;
    const smooth = Math.min(1, dt * 7.5);
    this.helicopterVolume += (targetVol - this.helicopterVolume) * smooth;

    const targetRate = rising ? 1.22 : 1.04;
    this.helicopterRate += (targetRate - this.helicopterRate) * Math.min(1, dt * 6.0);

    if (this.helicopterVolume < 0.003 && targetVol <= 0.001) {
      this.pauseHelicopter();
      return;
    }

    this.helicopterAudio.volume = Math.max(0, Math.min(1, this.helicopterVolume));
    const clampedRate = Math.max(0.5, Math.min(2.0, this.helicopterRate));
    if (Math.abs(this.helicopterAudio.playbackRate - clampedRate) > 0.015) {
      try {
        this.helicopterAudio.playbackRate = clampedRate;
      } catch {
        // ignore unsupported playbackRate values
      }
    }

    if (this.helicopterAudio.paused && !this.helicopterAttemptingPlay) {
      this.helicopterAttemptingPlay = true;
      const p = this.helicopterAudio.play();
      if (p) {
        p.catch(() => {}).finally(() => {
          this.helicopterAttemptingPlay = false;
        });
      } else {
        this.helicopterAttemptingPlay = false;
      }
    }
  }

  public updateShowerLoop(dt: number, active: boolean): void {
    const enabled = this.isEnabledFn() && this.unlocked && !document.hidden;
    const targetVol = enabled && active ? 0.32 * this.getVolumeFn() : 0;
    const smooth = Math.min(1, dt * 5.0);
    this.showerVolume += (targetVol - this.showerVolume) * smooth;

    if (this.showerVolume < 0.003 && targetVol <= 0.001) {
      this.pauseShower();
      return;
    }

    this.showerAudio.volume = Math.max(0, Math.min(1, this.showerVolume));
    if (this.showerAudio.paused && !this.showerAttemptingPlay) {
      this.showerAttemptingPlay = true;
      const p = this.showerAudio.play();
      if (p) {
        p.catch(() => {}).finally(() => {
          this.showerAttemptingPlay = false;
        });
      } else {
        this.showerAttemptingPlay = false;
      }
    }
  }

  public playUiClick(): void {
    this.play('uiClick', 0.34, 0.04, 0.96, 1.05);
  }

  public playUiOpen(): void {
    this.play('uiOpen', 0.36, 0.06, 0.95, 1.06);
  }

  public playUiChime(): void {
    this.play('uiChime', 0.42, 0.12, 0.98, 1.04);
  }

  public playDoorOpen(): void {
    this.play('doorOpen', 0.44, 0.25, 0.96, 1.04);
  }

  public playDoorClose(): void {
    this.play('doorClose', 0.42, 0.25, 0.96, 1.04);
  }

  public playFootstep(indoor: boolean, sprinting: boolean): void {
    const vol = sprinting ? (indoor ? 0.24 : 0.26) : indoor ? 0.16 : 0.18;
    const id = indoor ? 'footstepWood' : 'footstepGrass';
    this.play(id, vol, sprinting ? 0.22 : 0.34, 0.88, 1.14);
  }

  public playHop(): void {
    this.play('hop', 0.34, 0.18, 0.94, 1.12);
  }

  public playShove(): void {
    this.play('shove', 0.48, 0.15, 0.92, 1.1);
  }

  public playImpact(): void {
    this.play('impact', 0.52, 0.12, 0.9, 1.08);
  }

  public playCameraShutter(volumeScale = 1.0): void {
    this.play('cameraShutter', 0.46 * volumeScale, 0.12, 0.97, 1.03);
  }

  public playThunder(): void {
    this.play('thunder', 0.56, 0.8, 0.96, 1.04);
  }

  public playToiletFlush(): void {
    this.play('toiletFlush', 0.45, 0.8, 0.98, 1.02);
  }

  public playApplause(volumeScale = 1.0): void {
    this.play('applause', 0.4 * volumeScale, 1.5, 0.97, 1.03);
  }

  public playKungFuWhoosh(volumeScale = 1.0): void {
    this.play('kungfuWhoosh', 0.5 * volumeScale, 0.08, 0.9, 1.15);
  }

  public playKungFuPunch(volumeScale = 1.0): void {
    this.play('kungfuPunch', 0.58 * volumeScale, 0.08, 0.88, 1.14);
  }

  public playWoodSmash(volumeScale = 1.0): void {
    this.play('woodSmash', 0.62 * volumeScale, 0.2, 0.94, 1.06);
  }

  public playKungFuGong(volumeScale = 1.0): void {
    this.play('kungfuGong', 0.48 * volumeScale, 0.8, 0.97, 1.03);
  }

  public playStinkBlast(volumeScale = 1.0): void {
    this.play('stinkBlast', 0.5 * volumeScale, 0.25, 0.92, 1.08);
  }
}
