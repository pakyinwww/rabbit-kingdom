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

  // Procedural Web Audio propane burner fire loop for Hot Air Balloons
  private burnerCtx: AudioContext | null = null;
  private burnerMasterGain: GainNode | null = null;
  private burnerRoarFilter: BiquadFilterNode | null = null;
  private burnerHissFilter: BiquadFilterNode | null = null;
  private burnerRoarGain: GainNode | null = null;
  private burnerHissGain: GainNode | null = null;
  private burnerLevel = 0;

  // Procedural Web Audio outboard motor + rushing water spray loop for boosted LakeBoats
  private boatMotorCtx: AudioContext | null = null;
  private boatMotorMasterGain: GainNode | null = null;
  private boatMotorOscA: OscillatorNode | null = null;
  private boatMotorOscB: OscillatorNode | null = null;
  private boatMotorLfo: OscillatorNode | null = null;
  private boatMotorFilter: BiquadFilterNode | null = null;
  private boatSprayFilter: BiquadFilterNode | null = null;
  private boatSprayGain: GainNode | null = null;
  private boatMotorLevel = 0;

  // Shared procedural Web Audio context + white-noise buffer for firework SFX
  private fireworkCtx: AudioContext | null = null;
  private fireworkNoiseBuf: AudioBuffer | null = null;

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
        this.muteBalloonBurner();
        this.muteBoatMotor();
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

  private initBalloonBurnerAudio(): boolean {
    if (this.burnerCtx) return true;
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return false;
    try {
      const ctx = new AudioCtx();
      // 2-second seamless brown/pink-weighted noise buffer for organic roaring propane flame
      const sampleRate = ctx.sampleRate;
      const length = sampleRate * 2;
      const buffer = ctx.createBuffer(1, length, sampleRate);
      const data = buffer.getChannelData(0);
      let b0 = 0;
      let b1 = 0;
      let b2 = 0;
      for (let i = 0; i < length; i++) {
        const white = Math.random() * 2 - 1;
        b0 = 0.997 * b0 + white * 0.029;
        b1 = 0.985 * b1 + white * 0.032;
        b2 = 0.95 * b2 + white * 0.048;
        data[i] = Math.max(-1, Math.min(1, (b0 + b1 + b2 + white * 0.14) * 1.45));
      }
      // Crossfade last 64ms into start for click-free loop
      const fadeSamples = Math.min(2048, Math.floor(length * 0.05));
      for (let i = 0; i < fadeSamples; i++) {
        const t = i / fadeSamples;
        data[length - fadeSamples + i] =
          data[length - fadeSamples + i] * (1 - t) + data[i] * t;
      }

      const source = ctx.createBufferSource();
      source.buffer = buffer;
      source.loop = true;

      // Low roaring propane flame body ("FWWOOOOSH")
      const roarFilter = ctx.createBiquadFilter();
      roarFilter.type = 'lowpass';
      roarFilter.frequency.value = 260;
      roarFilter.Q.value = 1.4;

      const roarGain = ctx.createGain();
      roarGain.gain.value = 0.85;

      // High pressurized gas jet hiss ("SHHHH")
      const hissFilter = ctx.createBiquadFilter();
      hissFilter.type = 'bandpass';
      hissFilter.frequency.value = 1750;
      hissFilter.Q.value = 0.85;

      const hissGain = ctx.createGain();
      hissGain.gain.value = 0.24;

      // Subtle live flame-flutter LFO (~16 Hz)
      const flutterLfo = ctx.createOscillator();
      flutterLfo.type = 'sine';
      flutterLfo.frequency.value = 16.5;
      const flutterDepth = ctx.createGain();
      flutterDepth.gain.value = 0.14;
      flutterLfo.connect(flutterDepth);
      flutterDepth.connect(roarGain.gain);

      const masterGain = ctx.createGain();
      masterGain.gain.value = 0;

      source.connect(roarFilter);
      roarFilter.connect(roarGain);
      roarGain.connect(masterGain);

      source.connect(hissFilter);
      hissFilter.connect(hissGain);
      hissGain.connect(masterGain);

      masterGain.connect(ctx.destination);
      source.start();
      flutterLfo.start();

      this.burnerCtx = ctx;
      this.burnerMasterGain = masterGain;
      this.burnerRoarFilter = roarFilter;
      this.burnerHissFilter = hissFilter;
      this.burnerRoarGain = roarGain;
      this.burnerHissGain = hissGain;
      return true;
    } catch {
      return false;
    }
  }

  private muteBalloonBurner(): void {
    this.burnerLevel = 0;
    if (this.burnerMasterGain && this.burnerCtx) {
      this.burnerMasterGain.gain.setTargetAtTime(0, this.burnerCtx.currentTime, 0.03);
    }
    if (this.burnerCtx && this.burnerCtx.state === 'running') {
      this.burnerCtx.suspend().catch(() => {});
    }
  }

  /**
   * Smoothly drives the procedural hot air balloon propane burner fire roar.
   * @param intensity 0..1 combined flame strength * spatial proximity
   */
  public updateBalloonBurnerLoop(dt: number, intensity: number): void {
    const enabled = this.isEnabledFn() && this.unlocked && !document.hidden;
    const clamped = enabled ? Math.max(0, Math.min(1, intensity)) : 0;
    const smooth = Math.min(1, dt * 7.0);
    this.burnerLevel += (clamped - this.burnerLevel) * smooth;

    if (this.burnerLevel < 0.01 && clamped < 0.01) {
      if (this.burnerCtx) {
        this.muteBalloonBurner();
      }
      return;
    }

    if (!this.initBalloonBurnerAudio() || !this.burnerCtx || !this.burnerMasterGain) {
      return;
    }
    if (this.burnerCtx.state === 'suspended') {
      this.burnerCtx.resume().catch(() => {});
    }

    const now = this.burnerCtx.currentTime;
    const lvl = this.burnerLevel;
    const targetGain = Math.pow(lvl, 1.15) * 0.42 * this.getVolumeFn();
    this.burnerMasterGain.gain.setTargetAtTime(targetGain, now, 0.045);

    if (this.burnerRoarFilter) {
      this.burnerRoarFilter.frequency.setTargetAtTime(175 + lvl * 390, now, 0.06);
    }
    if (this.burnerHissFilter) {
      this.burnerHissFilter.frequency.setTargetAtTime(1250 + lvl * 1350, now, 0.06);
    }
    if (this.burnerRoarGain) {
      this.burnerRoarGain.gain.setTargetAtTime(0.65 + lvl * 0.45, now, 0.06);
    }
    if (this.burnerHissGain) {
      this.burnerHissGain.gain.setTargetAtTime(0.14 + lvl * 0.28, now, 0.06);
    }
  }

  private initBoatMotorAudio(): boolean {
    if (this.boatMotorCtx) return true;
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return false;
    try {
      const ctx = new AudioCtx();

      // 1. Rapid rhythmic turbo-paddling water-churn pulse ("摩打手" splash-splash-splash!)
      const oscA = ctx.createOscillator();
      oscA.type = 'triangle';
      oscA.frequency.value = 88;

      const oscB = ctx.createOscillator();
      oscB.type = 'sine';
      oscB.frequency.value = 176;

      const motorFilter = ctx.createBiquadFilter();
      motorFilter.type = 'lowpass';
      motorFilter.frequency.value = 260;
      motorFilter.Q.value = 1.2;

      const motorGain = ctx.createGain();
      motorGain.gain.value = 0.22;

      const lfo = ctx.createOscillator();
      lfo.type = 'sine';
      lfo.frequency.value = 12;
      const lfoDepth = ctx.createGain();
      lfoDepth.gain.value = 0.16;
      lfo.connect(lfoDepth);
      lfoDepth.connect(motorGain.gain);

      oscA.connect(motorFilter);
      oscB.connect(motorFilter);
      motorFilter.connect(motorGain);

      // 2. Crisp rushing bilateral water spray + oar-churn noise channel
      const noiseLen = Math.floor(ctx.sampleRate * 2.0);
      const noiseBuf = ctx.createBuffer(1, noiseLen, ctx.sampleRate);
      const data = noiseBuf.getChannelData(0);
      for (let i = 0; i < noiseLen; i++) {
        data[i] = Math.random() * 2 - 1;
      }
      const noiseSrc = ctx.createBufferSource();
      noiseSrc.buffer = noiseBuf;
      noiseSrc.loop = true;

      const sprayFilter = ctx.createBiquadFilter();
      sprayFilter.type = 'bandpass';
      sprayFilter.frequency.value = 1550;
      sprayFilter.Q.value = 0.72;

      const sprayGain = ctx.createGain();
      sprayGain.gain.value = 0.52;
      lfoDepth.connect(sprayGain.gain);

      noiseSrc.connect(sprayFilter);
      sprayFilter.connect(sprayGain);

      const masterGain = ctx.createGain();
      masterGain.gain.value = 0;

      motorGain.connect(masterGain);
      sprayGain.connect(masterGain);
      masterGain.connect(ctx.destination);

      oscA.start();
      oscB.start();
      lfo.start();
      noiseSrc.start();

      this.boatMotorCtx = ctx;
      this.boatMotorMasterGain = masterGain;
      this.boatMotorOscA = oscA;
      this.boatMotorOscB = oscB;
      this.boatMotorLfo = lfo;
      this.boatMotorFilter = motorFilter;
      this.boatSprayFilter = sprayFilter;
      this.boatSprayGain = sprayGain;
      return true;
    } catch {
      return false;
    }
  }

  private muteBoatMotor(): void {
    this.boatMotorLevel = 0;
    if (this.boatMotorMasterGain && this.boatMotorCtx) {
      this.boatMotorMasterGain.gain.setTargetAtTime(0, this.boatMotorCtx.currentTime, 0.03);
    }
    if (this.boatMotorCtx && this.boatMotorCtx.state === 'running') {
      this.boatMotorCtx.suspend().catch(() => {});
    }
  }

  /**
   * Smoothly drives the procedural outboard motor purr + rushing water spray when boosting a boat.
   * @param intensity 0..1 motor boost level
   * @param speedNorm 0..1 normalized boat speed
   */
  public updateBoatMotorLoop(dt: number, intensity: number, speedNorm: number): void {
    const enabled = this.isEnabledFn() && this.unlocked && !document.hidden;
    const clamped = enabled ? Math.max(0, Math.min(1, intensity)) : 0;
    const smooth = Math.min(1, dt * 8.0);
    this.boatMotorLevel += (clamped - this.boatMotorLevel) * smooth;

    if (this.boatMotorLevel < 0.01 && clamped < 0.01) {
      if (this.boatMotorCtx) {
        this.muteBoatMotor();
      }
      return;
    }

    if (!this.initBoatMotorAudio() || !this.boatMotorCtx || !this.boatMotorMasterGain) {
      return;
    }
    if (this.boatMotorCtx.state === 'suspended') {
      this.boatMotorCtx.resume().catch(() => {});
    }

    const now = this.boatMotorCtx.currentTime;
    const lvl = this.boatMotorLevel;
    const spd = Math.max(0, Math.min(1, speedNorm));
    const rev = Math.min(1, lvl * 0.55 + spd * 0.55);

    const targetGain = Math.pow(lvl, 1.05) * 0.28 * this.getVolumeFn();
    this.boatMotorMasterGain.gain.setTargetAtTime(targetGain, now, 0.04);

    if (this.boatMotorOscA) {
      this.boatMotorOscA.frequency.setTargetAtTime(76 + rev * 62, now, 0.05);
    }
    if (this.boatMotorOscB) {
      this.boatMotorOscB.frequency.setTargetAtTime(152 + rev * 124, now, 0.05);
    }
    if (this.boatMotorLfo) {
      this.boatMotorLfo.frequency.setTargetAtTime(9 + rev * 11, now, 0.05);
    }
    if (this.boatMotorFilter) {
      this.boatMotorFilter.frequency.setTargetAtTime(220 + rev * 380, now, 0.05);
    }
    if (this.boatSprayFilter) {
      this.boatSprayFilter.frequency.setTargetAtTime(1050 + rev * 1700, now, 0.06);
    }
    if (this.boatSprayGain) {
      this.boatSprayGain.gain.setTargetAtTime(0.32 + rev * 0.56, now, 0.05);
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

  private ensureFireworkCtx(): { ctx: AudioContext; noiseBuf: AudioBuffer } | null {
    if (this.fireworkCtx && this.fireworkNoiseBuf) {
      if (this.fireworkCtx.state === 'suspended') {
        this.fireworkCtx.resume().catch(() => {});
      }
      return { ctx: this.fireworkCtx, noiseBuf: this.fireworkNoiseBuf };
    }
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return null;
    try {
      const ctx = new AudioCtx();
      const length = Math.floor(ctx.sampleRate * 1.2);
      const buf = ctx.createBuffer(1, length, ctx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < length; i++) {
        data[i] = Math.random() * 2 - 1;
      }
      this.fireworkCtx = ctx;
      this.fireworkNoiseBuf = buf;
      return { ctx, noiseBuf: buf };
    } catch {
      return null;
    }
  }

  /** Procedural rising firework rocket whistle + whoosh ("fweeew~"). */
  public playFireworkLaunch(volumeScale = 1.0): void {
    if (!this.isEnabledFn() || !this.unlocked || document.hidden) return;
    const vol = Math.max(0, Math.min(1, 0.22 * volumeScale * this.getVolumeFn()));
    if (vol < 0.015) return;
    const fw = this.ensureFireworkCtx();
    if (!fw) return;

    const { ctx, noiseBuf } = fw;
    const now = ctx.currentTime;

    try {
      // Soft rising whistle tone
      const osc = ctx.createOscillator();
      osc.type = 'sine';
      const startFreq = 620 + Math.random() * 180;
      const endFreq = 1650 + Math.random() * 420;
      osc.frequency.setValueAtTime(startFreq, now);
      osc.frequency.exponentialRampToValueAtTime(endFreq, now + 0.42);

      const oscGain = ctx.createGain();
      oscGain.gain.setValueAtTime(0.001, now);
      oscGain.gain.linearRampToValueAtTime(vol * 0.42, now + 0.06);
      oscGain.gain.exponentialRampToValueAtTime(0.001, now + 0.46);

      osc.connect(oscGain);
      oscGain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.48);

      // Fizzy propellant tail whoosh
      const noise = ctx.createBufferSource();
      noise.buffer = noiseBuf;
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(1400, now);
      bp.frequency.exponentialRampToValueAtTime(3200, now + 0.42);
      bp.Q.value = 1.8;

      const nGain = ctx.createGain();
      nGain.gain.setValueAtTime(0.001, now);
      nGain.gain.linearRampToValueAtTime(vol * 0.55, now + 0.04);
      nGain.gain.exponentialRampToValueAtTime(0.001, now + 0.44);

      noise.connect(bp);
      bp.connect(nGain);
      nGain.connect(ctx.destination);
      noise.start(now);
      noise.stop(now + 0.46);
    } catch {
      // ignore audio node errors
    }
  }

  /** Procedural aerial firework burst boom + sparkling crackle. */
  public playFireworkBurst(volumeScale = 1.0): void {
    if (!this.isEnabledFn() || !this.unlocked || document.hidden) return;
    const vol = Math.max(0, Math.min(1, 0.44 * volumeScale * this.getVolumeFn()));
    if (vol < 0.015) return;
    const fw = this.ensureFireworkCtx();
    if (!fw) return;

    const { ctx, noiseBuf } = fw;
    const now = ctx.currentTime;

    try {
      // 1. Warm aerial shell thump ("BOOM")
      const thump = ctx.createOscillator();
      thump.type = 'triangle';
      thump.frequency.setValueAtTime(125 + Math.random() * 35, now);
      thump.frequency.exponentialRampToValueAtTime(34, now + 0.28);

      const thumpGain = ctx.createGain();
      thumpGain.gain.setValueAtTime(vol * 0.85, now);
      thumpGain.gain.exponentialRampToValueAtTime(0.001, now + 0.32);

      thump.connect(thumpGain);
      thumpGain.connect(ctx.destination);
      thump.start(now);
      thump.stop(now + 0.34);

      // 2. Crisp burst crackle + shimmer tail
      const crackle = ctx.createBufferSource();
      crackle.buffer = noiseBuf;
      const hp = ctx.createBiquadFilter();
      hp.type = 'bandpass';
      hp.frequency.setValueAtTime(2200 + Math.random() * 900, now);
      hp.Q.value = 0.7;

      const cGain = ctx.createGain();
      cGain.gain.setValueAtTime(vol * 0.72, now);
      cGain.gain.exponentialRampToValueAtTime(vol * 0.18, now + 0.18);
      cGain.gain.exponentialRampToValueAtTime(0.001, now + 0.78);

      crackle.connect(hp);
      hp.connect(cGain);
      cGain.connect(ctx.destination);
      crackle.start(now);
      crackle.stop(now + 0.8);
    } catch {
      // ignore audio node errors
    }
  }

  /** Procedural champagne cork pop ("THWOP-POP!") followed by an effervescent fizzy spray. */
  public playChampagnePop(volumeScale = 1.0): void {
    if (!this.isEnabledFn() || !this.unlocked || document.hidden) return;
    const vol = Math.max(0, Math.min(1, 0.52 * volumeScale * this.getVolumeFn()));
    if (vol < 0.015) return;
    const fw = this.ensureFireworkCtx();
    if (!fw) return;

    const { ctx, noiseBuf } = fw;
    const now = ctx.currentTime;

    try {
      // 1. Hollow cork "THWOP!" resonant pitch-up pop
      const corkOsc = ctx.createOscillator();
      corkOsc.type = 'sine';
      corkOsc.frequency.setValueAtTime(165, now);
      corkOsc.frequency.exponentialRampToValueAtTime(540, now + 0.048);
      corkOsc.frequency.exponentialRampToValueAtTime(240, now + 0.095);

      const corkGain = ctx.createGain();
      corkGain.gain.setValueAtTime(0.001, now);
      corkGain.gain.linearRampToValueAtTime(vol * 1.15, now + 0.008);
      corkGain.gain.exponentialRampToValueAtTime(0.001, now + 0.11);

      corkOsc.connect(corkGain);
      corkGain.connect(ctx.destination);
      corkOsc.start(now);
      corkOsc.stop(now + 0.12);

      // 2. Crisp air-pressure snap transient
      const snap = ctx.createBufferSource();
      snap.buffer = noiseBuf;
      const snapBp = ctx.createBiquadFilter();
      snapBp.type = 'bandpass';
      snapBp.frequency.setValueAtTime(1400, now);
      snapBp.Q.value = 1.2;

      const snapGain = ctx.createGain();
      snapGain.gain.setValueAtTime(vol * 0.9, now);
      snapGain.gain.exponentialRampToValueAtTime(0.001, now + 0.055);

      snap.connect(snapBp);
      snapBp.connect(snapGain);
      snapGain.connect(ctx.destination);
      snap.start(now);
      snap.stop(now + 0.065);

      // 3. Effervescent champagne foam spray hiss
      const fizz = ctx.createBufferSource();
      fizz.buffer = noiseBuf;
      const fizzHp = ctx.createBiquadFilter();
      fizzHp.type = 'bandpass';
      fizzHp.frequency.setValueAtTime(4200, now + 0.04);
      fizzHp.frequency.exponentialRampToValueAtTime(2800, now + 0.85);
      fizzHp.Q.value = 0.85;

      const fizzGain = ctx.createGain();
      fizzGain.gain.setValueAtTime(0.001, now + 0.03);
      fizzGain.gain.linearRampToValueAtTime(vol * 0.42, now + 0.08);
      fizzGain.gain.exponentialRampToValueAtTime(0.001, now + 0.88);

      fizz.connect(fizzHp);
      fizzHp.connect(fizzGain);
      fizzGain.connect(ctx.destination);
      fizz.start(now + 0.03);
      fizz.stop(now + 0.92);
    } catch {
      // ignore audio node errors
    }
  }

  /** Procedural sparkling champagne pouring into a crystal flute (rising pitch + fizz). */
  public playChampagnePour(volumeScale = 1.0): void {
    if (!this.isEnabledFn() || !this.unlocked || document.hidden) return;
    const vol = Math.max(0, Math.min(1, 0.34 * volumeScale * this.getVolumeFn()));
    if (vol < 0.015) return;
    const fw = this.ensureFireworkCtx();
    if (!fw) return;

    const { ctx, noiseBuf } = fw;
    const now = ctx.currentTime;
    const dur = 1.25;

    try {
      // Smooth liquid stream whose resonance rises as the flute fills up!
      const stream = ctx.createBufferSource();
      stream.buffer = noiseBuf;
      stream.loop = true;

      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(950, now);
      bp.frequency.exponentialRampToValueAtTime(2450, now + dur);
      bp.Q.value = 2.6;

      const sGain = ctx.createGain();
      sGain.gain.setValueAtTime(0.001, now);
      sGain.gain.linearRampToValueAtTime(vol * 0.65, now + 0.14);
      sGain.gain.setValueAtTime(vol * 0.62, now + dur - 0.25);
      sGain.gain.exponentialRampToValueAtTime(0.001, now + dur);

      stream.connect(bp);
      bp.connect(sGain);
      sGain.connect(ctx.destination);
      stream.start(now);
      stream.stop(now + dur + 0.05);

      // Gentle sparkling high-frequency fizz layer
      const fizz = ctx.createBufferSource();
      fizz.buffer = noiseBuf;
      fizz.loop = true;

      const hp = ctx.createBiquadFilter();
      hp.type = 'highpass';
      hp.frequency.setValueAtTime(4800, now);

      const fGain = ctx.createGain();
      fGain.gain.setValueAtTime(0.001, now);
      fGain.gain.linearRampToValueAtTime(vol * 0.22, now + 0.18);
      fGain.gain.exponentialRampToValueAtTime(0.001, now + dur + 0.18);

      fizz.connect(hp);
      hp.connect(fGain);
      fGain.connect(ctx.destination);
      fizz.start(now);
      fizz.stop(now + dur + 0.22);
    } catch {
      // ignore audio node errors
    }
  }

  /** Procedural crystal champagne glass clink ("TING~!") for toasting! */
  public playGlassClink(volumeScale = 1.0): void {
    if (!this.isEnabledFn() || !this.unlocked || document.hidden) return;
    const vol = Math.max(0, Math.min(1, 0.36 * volumeScale * this.getVolumeFn()));
    if (vol < 0.015) return;
    const fw = this.ensureFireworkCtx();
    if (!fw) return;

    const { ctx } = fw;
    const now = ctx.currentTime;

    try {
      // Three crystalline harmonic partials with gentle shimmer decay
      const partials: Array<[number, number, number]> = [
        [2240, 0.65, 0.72],
        [2985, 0.42, 0.56],
        [4480, 0.22, 0.36],
      ];
      for (const [freq, amp, decay] of partials) {
        const osc = ctx.createOscillator();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq + (Math.random() - 0.5) * 18, now);

        const g = ctx.createGain();
        g.gain.setValueAtTime(0.001, now);
        g.gain.linearRampToValueAtTime(vol * amp, now + 0.004);
        g.gain.exponentialRampToValueAtTime(0.001, now + decay);

        osc.connect(g);
        g.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + decay + 0.04);
      }
    } catch {
      // ignore audio node errors
    }
  }
}
