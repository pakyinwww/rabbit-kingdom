import * as THREE from 'three';
import { lerpAngle, yawToward } from '../utils/angles';
import { pickLine } from '../utils/random';
import { t } from '../i18n/translations';
import { getTerrainHeight } from '../world/terrain';
import { resolveCircleCollisions, type CircleCollider } from '../world/CottageVillage';
import {
  cancelNpcBbq,
  cancelNpcClothingStall,
  cancelNpcMulledWine,
  cancelNpcPark,
  cancelNpcPond,
  clearInteraction,
  stepRabbitTowardTarget,
  type RabbitActor,
} from './rabbitFamily';

type BandShowPhase = 'idle' | 'approach' | 'climb' | 'performing' | 'finale' | 'descend';

interface FanSlot {
  actor: RabbitActor;
  targetPos: THREE.Vector3;
  hopPhase: number;
  cheerCooldown: number;
  arrived: boolean;
}

interface FloatingNote {
  mesh: THREE.Mesh;
  mat: THREE.MeshBasicMaterial;
  velY: number;
  driftX: number;
  driftZ: number;
  spin: number;
  life: number;
  maxLife: number;
}

const BPM = 128;
const BEAT_SEC = 60 / BPM;
const EIGHTH_SEC = BEAT_SEC * 0.5;
const PERFORM_DURATION = 36.0;
const FINALE_DURATION = 3.8;

// Upbeat sunny J-Pop / Idol Rock progression in G major: G - D - Em - C (4 bars = 32 eighth-notes)
const BASS_FREQ_SEQ: number[] = [
  // Bar 1: G2 (98.0 Hz)
  98.0, 98.0, 98.0, 110.0, 123.47, 123.47, 110.0, 98.0,
  // Bar 2: D2/D3 (146.83 Hz)
  146.83, 146.83, 146.83, 130.81, 146.83, 146.83, 164.81, 146.83,
  // Bar 3: E2 (82.41 Hz -> 164.81 Hz)
  164.81, 164.81, 164.81, 146.83, 123.47, 123.47, 146.83, 164.81,
  // Bar 4: C3 (130.81 Hz) -> D3 turn
  130.81, 130.81, 130.81, 130.81, 146.83, 146.83, 164.81, 146.83,
];

// Bright catchy idol-rock lead guitar/synth melody (0 = rest)
const LEAD_FREQ_SEQ: number[] = [
  // Bar 1 (G)
  783.99, 0, 659.25, 783.99, 880.0, 0, 783.99, 659.25,
  // Bar 2 (D)
  739.99, 0, 587.33, 739.99, 880.0, 783.99, 739.99, 587.33,
  // Bar 3 (Em)
  659.25, 0, 493.88, 659.25, 783.99, 0, 659.25, 587.33,
  // Bar 4 (C -> D)
  523.25, 587.33, 659.25, 783.99, 880.0, 0, 987.77, 880.0,
];

// Power-chord roots per bar (every 8 eighth-notes)
const CHORD_ROOTS: number[] = [196.0, 146.83, 164.81, 130.81];

/**
 * Live 128 BPM J-Pop / Idol Rock Web Audio band synthesizer for 相葉雅兔's Band Show!
 */
class BandShowAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private noiseBuf: AudioBuffer | null = null;
  private running = false;
  private stepIdx = 0;
  private stepTimer = 0;

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      try {
        this.ctx = new AudioCtx();
        this.masterGain = this.ctx.createGain();
        this.masterGain.gain.value = 0;
        this.masterGain.connect(this.ctx.destination);

        // Reusable short white-noise buffer for snare & hi-hat
        const len = Math.floor(this.ctx.sampleRate * 0.35);
        this.noiseBuf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
        const data = this.noiseBuf.getChannelData(0);
        for (let i = 0; i < len; i++) {
          data[i] = Math.random() * 2 - 1;
        }
      } catch {
        this.ctx = null;
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  public start(): void {
    this.ensureContext();
    this.running = true;
    this.stepIdx = 0;
    this.stepTimer = 0;
  }

  public stop(): void {
    this.running = false;
    if (this.ctx && this.masterGain) {
      const now = this.ctx.currentTime;
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.setTargetAtTime(0, now, 0.08);
    }
  }

  public update(dt: number, enabled: boolean, volume: number): void {
    if (!this.running) return;
    const ctx = this.ctx;
    const master = this.masterGain;
    if (!ctx || !master) return;

    const targetVol = enabled && !document.hidden ? Math.max(0, Math.min(1, volume)) * 0.32 : 0;
    const now = ctx.currentTime;
    master.gain.setTargetAtTime(targetVol, now, 0.06);

    if (targetVol <= 0.001 || ctx.state !== 'running') return;

    this.stepTimer -= dt;
    while (this.stepTimer <= 0) {
      this.triggerStep(ctx, master, this.stepIdx);
      this.stepIdx = (this.stepIdx + 1) % 32;
      this.stepTimer += EIGHTH_SEC;
    }
  }

  private triggerStep(ctx: AudioContext, master: GainNode, step: number): void {
    const now = ctx.currentTime + 0.01;
    const barStep = step % 8;

    // 1. Kick drum (beats 1, 3, and syncopated '&' of 3)
    if (barStep === 0 || barStep === 4 || barStep === 5) {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(145, now);
      osc.frequency.exponentialRampToValueAtTime(44, now + 0.11);
      gain.gain.setValueAtTime(0.68, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
      osc.connect(gain);
      gain.connect(master);
      osc.start(now);
      osc.stop(now + 0.17);
    }

    // 2. Snare drum (beats 2 & 4)
    if (barStep === 2 || barStep === 6) {
      if (this.noiseBuf) {
        const src = ctx.createBufferSource();
        src.buffer = this.noiseBuf;
        const hp = ctx.createBiquadFilter();
        hp.type = 'highpass';
        hp.frequency.value = 1100;
        const gain = ctx.createGain();
        gain.gain.setValueAtTime(0.42, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.13);
        src.connect(hp);
        hp.connect(gain);
        gain.connect(master);
        src.start(now);
        src.stop(now + 0.14);
      }
      const bodyOsc = ctx.createOscillator();
      const bodyGain = ctx.createGain();
      bodyOsc.type = 'triangle';
      bodyOsc.frequency.setValueAtTime(210, now);
      bodyOsc.frequency.exponentialRampToValueAtTime(120, now + 0.07);
      bodyGain.gain.setValueAtTime(0.32, now);
      bodyGain.gain.exponentialRampToValueAtTime(0.001, now + 0.09);
      bodyOsc.connect(bodyGain);
      bodyGain.connect(master);
      bodyOsc.start(now);
      bodyOsc.stop(now + 0.1);
    }

    // 3. Eighth-note hi-hat
    if (this.noiseBuf) {
      const hat = ctx.createBufferSource();
      hat.buffer = this.noiseBuf;
      const bp = ctx.createBiquadFilter();
      bp.type = 'highpass';
      bp.frequency.value = 6800;
      const gain = ctx.createGain();
      const accent = barStep % 2 === 0 ? 0.13 : 0.07;
      gain.gain.setValueAtTime(accent, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.045);
      hat.connect(bp);
      bp.connect(gain);
      gain.connect(master);
      hat.start(now);
      hat.stop(now + 0.05);
    }

    // 4. Driving electric bassline
    const bassFreq = BASS_FREQ_SEQ[step];
    if (bassFreq > 0) {
      const osc = ctx.createOscillator();
      const lp = ctx.createBiquadFilter();
      const gain = ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(bassFreq, now);
      lp.type = 'lowpass';
      lp.frequency.setValueAtTime(520, now);
      gain.gain.setValueAtTime(0.28, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + EIGHTH_SEC * 0.92);
      osc.connect(lp);
      lp.connect(gain);
      gain.connect(master);
      osc.start(now);
      osc.stop(now + EIGHTH_SEC * 0.96);
    }

    // 5. Crunchy power-chord rhythm guitar (beats 1, 2&, 3, 4)
    if (barStep === 0 || barStep === 3 || barStep === 4 || barStep === 6) {
      const root = CHORD_ROOTS[Math.floor(step / 8)];
      for (const mult of [1, 1.498, 2.0]) {
        const osc = ctx.createOscillator();
        const lp = ctx.createBiquadFilter();
        const gain = ctx.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(root * mult, now);
        lp.type = 'lowpass';
        lp.frequency.setValueAtTime(1750, now);
        gain.gain.setValueAtTime(0.085, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + EIGHTH_SEC * 1.45);
        osc.connect(lp);
        lp.connect(gain);
        gain.connect(master);
        osc.start(now);
        osc.stop(now + EIGHTH_SEC * 1.5);
      }
    }

    // 6. Bright catchy idol-rock lead guitar / synth melody
    const leadFreq = LEAD_FREQ_SEQ[step];
    if (leadFreq > 0) {
      const osc = ctx.createOscillator();
      const lp = ctx.createBiquadFilter();
      const gain = ctx.createGain();
      osc.type = 'square';
      osc.frequency.setValueAtTime(leadFreq, now);
      lp.type = 'lowpass';
      lp.frequency.setValueAtTime(2900, now);
      gain.gain.setValueAtTime(0.11, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + EIGHTH_SEC * 1.35);
      osc.connect(lp);
      lp.connect(gain);
      gain.connect(master);
      osc.start(now);
      osc.stop(now + EIGHTH_SEC * 1.4);
    }
  }
}

/**
 * Interactive Band Show on the Boxing Ring's Side Stage (擂台側邊的台) starring 相葉雅兔 (aiba)!
 *
 * Pressing the emerald-green stage button raises a live concert rig (drum kit, dual amps,
 * chrome microphone stand, stage monitors, sweeping spotlights & floating musical notes),
 * summons 相葉雅兔 up onto the terrace with an electric guitar, gathers nearby rabbit fans
 * waving glowing Arashi-green glowsticks, and plays a 128 BPM live idol-rock band groove!
 */
export class AibaBandShowEvent {
  private readonly scene: THREE.Scene;
  private readonly stageTopCenter: THREE.Vector3;
  private readonly rabbits: RabbitActor[];
  private readonly colliders: CircleCollider[];
  private readonly isAudioEnabled: () => boolean;
  private readonly getAudioVolume: () => number;

  private readonly aiba: RabbitActor | null;
  private readonly audio = new BandShowAudioEngine();

  private phase: BandShowPhase = 'idle';
  private phaseTimer = 0;
  private showElapsed = 0;
  private rigScale = 0;
  private lyricTimer = 0;
  private lyricIndex = 0;
  private noteSpawnTimer = 0;

  private readonly fans: FanSlot[] = [];
  private readonly notes: FloatingNote[] = [];

  // 3D Stage Concert Rig
  private readonly rigGroup: THREE.Group;
  private readonly drumKitGroup: THREE.Group;
  private readonly spotlightCones: Array<{
    pivot: THREE.Group;
    mat: THREE.MeshBasicMaterial;
    baseRotZ: number;
    phase: number;
  }> = [];
  private readonly ampLedMats: THREE.MeshStandardMaterial[] = [];

  // Climbing / descending waypoints for the West stone stairs
  private readonly stairsFootPos: THREE.Vector3;
  private readonly stagePerformPos: THREE.Vector3;
  private readonly climbStartPos = new THREE.Vector3();

  public onApplause: (() => void) | null = null;
  public onShowStateChange: ((active: boolean) => void) | null = null;

  constructor(
    scene: THREE.Scene,
    stageTopCenter: THREE.Vector3,
    rabbits: RabbitActor[],
    colliders: CircleCollider[],
    isAudioEnabled: () => boolean,
    getAudioVolume: () => number
  ) {
    this.scene = scene;
    this.stageTopCenter = stageTopCenter.clone();
    this.rabbits = rabbits;
    this.colliders = colliders;
    this.isAudioEnabled = isAudioEnabled;
    this.getAudioVolume = getAudioVolume;

    this.aiba = rabbits.find((r) => r.doll.config.id === 'aiba') ?? null;

    // West stone staircase bottom (terrace width is 4.4, stair run is 1.25 -> ~3.8m West of stage center)
    const footX = this.stageTopCenter.x - 4.05;
    const footZ = this.stageTopCenter.z;
    this.stairsFootPos = new THREE.Vector3(footX, getTerrainHeight(footX, footZ), footZ);
    this.stagePerformPos = new THREE.Vector3(
      this.stageTopCenter.x + 0.35,
      this.stageTopCenter.y + 0.03,
      this.stageTopCenter.z
    );

    const { rigGroup, drumKitGroup } = this.buildStageRig();
    this.rigGroup = rigGroup;
    this.drumKitGroup = drumKitGroup;
    this.rigGroup.position.copy(this.stageTopCenter);
    this.rigGroup.visible = false;
    this.scene.add(this.rigGroup);
  }

  public isActive(): boolean {
    return this.phase !== 'idle';
  }

  public isPlayingMusic(): boolean {
    return this.phase === 'performing';
  }

  public isActiveFor(actor: RabbitActor): boolean {
    if (this.phase === 'idle') return false;
    if (this.aiba && actor === this.aiba) return true;
    return this.fans.some((f) => f.actor === actor);
  }

  /** Starts the Band Show (or stops it if already running). */
  public toggle(
    activePlayerActor: RabbitActor,
    prepareActor?: (actor: RabbitActor) => void
  ): boolean {
    if (this.isActive()) {
      this.stop();
      return false;
    }
    return this.start(activePlayerActor, prepareActor);
  }

  public start(
    activePlayerActor: RabbitActor,
    prepareActor?: (actor: RabbitActor) => void
  ): boolean {
    if (this.isActive() || !this.aiba) return false;
    // If the player is currently controlling 相葉雅兔 directly, don't hijack the player!
    if (this.aiba === activePlayerActor) {
      this.aiba.dialogueCloud.showTemporaryLine(t().bandShow.aibaIsPlayerHint, 3.6);
      return false;
    }

    prepareActor?.(this.aiba);
    this.releaseBusyStates(this.aiba);
    this.aiba.isInBandShowEvent = true;
    this.aiba.doll.root.visible = true;

    // If 相葉雅兔 is very far away (> 16m), bring him near the West staircase so the show starts snappily!
    const distToFoot = Math.hypot(
      this.aiba.doll.root.position.x - this.stairsFootPos.x,
      this.aiba.doll.root.position.z - this.stairsFootPos.z
    );
    if (distToFoot > 16.0) {
      const spawnX = this.stairsFootPos.x - 1.6;
      const spawnZ = this.stairsFootPos.z + (Math.random() - 0.5) * 1.4;
      this.aiba.doll.root.position.set(spawnX, getTerrainHeight(spawnX, spawnZ), spawnZ);
      resolveCircleCollisions(this.aiba.doll.root.position, 0.55, this.colliders);
      this.aiba.doll.root.position.y = getTerrainHeight(
        this.aiba.doll.root.position.x,
        this.aiba.doll.root.position.z
      );
    }

    this.aiba.dialogueCloud.showTemporaryLine(pickLine(t().bandShow.entranceLines), 3.4);

    // Gather up to 4 nearby idle rabbits as cheering glowstick fans facing the side stage!
    this.fans.length = 0;
    const fanSpots: Array<[number, number]> = [
      [this.stageTopCenter.x + 3.45, this.stageTopCenter.z - 2.35],
      [this.stageTopCenter.x + 3.65, this.stageTopCenter.z - 0.85],
      [this.stageTopCenter.x + 3.65, this.stageTopCenter.z + 0.85],
      [this.stageTopCenter.x + 3.45, this.stageTopCenter.z + 2.35],
    ];
    const candidates = this.rabbits
      .filter(
        (r) =>
          r !== this.aiba &&
          r !== activePlayerActor &&
          r.doll.root.visible &&
          r.indoorRoom === null &&
          !r.isWalkingToIndoorDoor &&
          !r.isInDojoRaidEvent &&
          !r.isInCatwalkEvent &&
          !r.isInStallEvent &&
          !r.isInFounderPatrolEvent &&
          !r.isInLeungKickEvent &&
          !r.isNpcDriving &&
          !r.isNpcBiking &&
          !r.isOnBus &&
          !r.isOnOutdoorRide &&
          !r.talkingToPlayer &&
          !r.inRingMatch &&
          !r.photoPoseActive &&
          r.knockedDownTimer <= 0 &&
          Math.hypot(
            r.doll.root.position.x - this.stageTopCenter.x,
            r.doll.root.position.z - this.stageTopCenter.z
          ) < 26.0
      )
      .sort(
        (a, b) =>
          Math.hypot(
            a.doll.root.position.x - this.stageTopCenter.x,
            a.doll.root.position.z - this.stageTopCenter.z
          ) -
          Math.hypot(
            b.doll.root.position.x - this.stageTopCenter.x,
            b.doll.root.position.z - this.stageTopCenter.z
          )
      );

    for (let i = 0; i < Math.min(candidates.length, fanSpots.length); i++) {
      const fan = candidates[i];
      this.releaseBusyStates(fan);
      fan.isInBandShowEvent = true;
      const [fx, fz] = fanSpots[i];
      this.fans.push({
        actor: fan,
        targetPos: new THREE.Vector3(fx, getTerrainHeight(fx, fz), fz),
        hopPhase: Math.random() * Math.PI * 2,
        cheerCooldown: 2.0 + Math.random() * 4.5,
        arrived: false,
      });
    }

    this.phase = 'approach';
    this.phaseTimer = 0;
    this.showElapsed = 0;
    this.rigScale = 0.01;
    this.lyricTimer = 0.8;
    this.lyricIndex = 0;
    this.noteSpawnTimer = 0;
    this.rigGroup.visible = true;
    this.rigGroup.scale.set(0.01, 0.01, 0.01);
    this.onShowStateChange?.(true);
    return true;
  }

  public stop(): void {
    if (this.phase === 'idle') return;
    this.audio.stop();

    if (this.aiba) {
      this.aiba.isInBandShowEvent = false;
      this.aiba.doll.setElectricGuitarVisible(false);
      // If Aiba was elevated on the stage, place him safely back at the stairs foot
      if (this.aiba.doll.root.position.y > getTerrainHeight(this.aiba.doll.root.position.x, this.aiba.doll.root.position.z) + 0.5) {
        this.aiba.doll.root.position.copy(this.stairsFootPos);
      }
      this.aiba.pauseTimer = 1.5;
    }

    for (const fan of this.fans) {
      fan.actor.isInBandShowEvent = false;
      fan.actor.doll.setGlowstickVisible(false);
      fan.actor.pauseTimer = 1.0 + Math.random() * 1.5;
    }
    this.fans.length = 0;

    for (const n of this.notes) {
      this.scene.remove(n.mesh);
      n.mesh.geometry.dispose();
      n.mat.dispose();
    }
    this.notes.length = 0;

    this.phase = 'idle';
    this.rigScale = 0;
    this.rigGroup.visible = false;
    this.onShowStateChange?.(false);
  }

  public update(dt: number, elapsed: number): void {
    if (this.phase === 'idle') return;

    this.phaseTimer += dt;
    this.showElapsed += dt;

    // Smoothly pop the stage concert rig in (or shrink out on descend)
    const targetRigScale = this.phase === 'descend' ? 0.01 : 1.0;
    this.rigScale = THREE.MathUtils.lerp(this.rigScale, targetRigScale, 1 - Math.exp(-7.5 * dt));
    this.rigGroup.scale.set(this.rigScale, this.rigScale, this.rigScale);

    // Beat pulse (128 BPM)
    const beatPhase = (this.showElapsed / BEAT_SEC) * Math.PI * 2;
    const beatKick = Math.pow(Math.max(0, Math.cos(beatPhase)), 4);

    // Update live band audio during performing phase
    if (this.phase === 'performing') {
      this.audio.update(dt, this.isAudioEnabled(), this.getAudioVolume());
    }

    // Animate drum kit & amp LEDs on the beat
    if (this.phase === 'performing') {
      const drumBump = 1 + beatKick * 0.09;
      this.drumKitGroup.scale.set(drumBump, 1 + beatKick * 0.06, drumBump);
      for (let i = 0; i < this.ampLedMats.length; i++) {
        this.ampLedMats[i].emissiveIntensity = 0.8 + beatKick * 1.2;
      }
    } else {
      this.drumKitGroup.scale.set(1, 1, 1);
    }

    // Sweep concert spotlight cones dramatically
    const lightsActive = this.phase === 'performing' || this.phase === 'finale';
    for (const spot of this.spotlightCones) {
      spot.pivot.visible = lightsActive;
      if (lightsActive) {
        spot.pivot.rotation.z =
          spot.baseRotZ + Math.sin(elapsed * 2.1 + spot.phase) * 0.34;
        spot.pivot.rotation.x = Math.cos(elapsed * 1.65 + spot.phase) * 0.28;
        spot.mat.opacity = 0.14 + beatKick * 0.11;
      }
    }

    // Spawn & update floating 3D musical notes / star sparkles while performing
    if (this.phase === 'performing') {
      this.noteSpawnTimer -= dt;
      if (this.noteSpawnTimer <= 0 && this.notes.length < 18) {
        this.spawnFloatingNote();
        this.noteSpawnTimer = 0.32 + Math.random() * 0.25;
      }
    }
    for (let i = this.notes.length - 1; i >= 0; i--) {
      const n = this.notes[i];
      n.life += dt;
      if (n.life >= n.maxLife) {
        this.scene.remove(n.mesh);
        n.mesh.geometry.dispose();
        n.mat.dispose();
        this.notes.splice(i, 1);
        continue;
      }
      n.mesh.position.y += n.velY * dt;
      n.mesh.position.x += n.driftX * dt;
      n.mesh.position.z += n.driftZ * dt;
      n.mesh.rotation.y += n.spin * dt;
      const tNorm = n.life / n.maxLife;
      n.mat.opacity = tNorm < 0.2 ? tNorm / 0.2 : Math.max(0, 1 - (tNorm - 0.2) / 0.8);
      const s = 0.75 + Math.sin(tNorm * Math.PI) * 0.45;
      n.mesh.scale.setScalar(s);
    }

    // Phase transitions
    if (this.phase === 'performing') {
      this.lyricTimer -= dt;
      if (this.lyricTimer <= 0 && this.aiba) {
        const lines = t().bandShow.stageLyrics;
        const line = lines[this.lyricIndex % lines.length];
        this.lyricIndex += 1;
        this.aiba.dialogueCloud.showTemporaryLine(line, 4.2);
        this.lyricTimer = 5.4;
      }
      if (this.phaseTimer >= PERFORM_DURATION) {
        this.phase = 'finale';
        this.phaseTimer = 0;
        this.audio.stop();
        this.onApplause?.();
        if (this.aiba) {
          this.aiba.dialogueCloud.showTemporaryLine(pickLine(t().bandShow.finaleLines), 3.6);
        }
      }
    } else if (this.phase === 'finale') {
      if (this.phaseTimer >= FINALE_DURATION) {
        this.phase = 'descend';
        this.phaseTimer = 0;
        if (this.aiba) {
          this.aiba.doll.setElectricGuitarVisible(false);
          this.climbStartPos.copy(this.aiba.doll.root.position);
        }
      }
    }
  }

  public updateActor(actor: RabbitActor, dt: number, elapsed: number): void {
    if (this.phase === 'idle') return;

    if (this.aiba && actor === this.aiba) {
      this.updateAibaActor(actor, dt, elapsed);
      return;
    }

    const fan = this.fans.find((f) => f.actor === actor);
    if (fan) {
      this.updateFanActor(fan, dt, elapsed);
    }
  }

  private updateAibaActor(actor: RabbitActor, dt: number, elapsed: number): void {
    const pos = actor.doll.root.position;
    const faceEastYaw = Math.PI * 0.5;

    if (this.phase === 'approach') {
      const distToFoot = Math.hypot(
        this.stairsFootPos.x - pos.x,
        this.stairsFootPos.z - pos.z
      );
      const arrived = distToFoot < 0.55;
      const movedSpeed = arrived
        ? 0
        : stepRabbitTowardTarget(
            actor,
            this.stairsFootPos.x,
            this.stairsFootPos.z,
            4.4,
            dt,
            10,
            this.colliders
          );
      actor.doll.updateAnimation({
        dt,
        elapsed,
        speed: movedSpeed,
        maxSpeed: 4.4,
        verticalVelocity: 0,
        isGrounded: true,
        justLanded: false,
      });
      if (arrived || this.phaseTimer > 5.0) {
        this.climbStartPos.copy(pos);
        this.phase = 'climb';
        this.phaseTimer = 0;
      }
      return;
    }

    if (this.phase === 'climb') {
      const dur = 1.15;
      const u = Math.min(1, this.phaseTimer / dur);
      const smooth = u * u * (3 - 2 * u);
      pos.x = THREE.MathUtils.lerp(this.climbStartPos.x, this.stagePerformPos.x, smooth);
      pos.z = THREE.MathUtils.lerp(this.climbStartPos.z, this.stagePerformPos.z, smooth);
      pos.y =
        THREE.MathUtils.lerp(this.climbStartPos.y, this.stagePerformPos.y, smooth) +
        Math.sin(u * Math.PI) * 0.45;
      actor.doll.root.rotation.y = lerpAngle(
        actor.doll.root.rotation.y,
        faceEastYaw,
        1 - Math.exp(-8 * dt)
      );
      actor.doll.updateAnimation({
        dt,
        elapsed,
        speed: 3.4,
        maxSpeed: 4.0,
        verticalVelocity: Math.cos(u * Math.PI) * 2.0,
        isGrounded: u >= 0.95,
        justLanded: u >= 0.98,
      });
      if (u >= 1) {
        pos.copy(this.stagePerformPos);
        actor.doll.setElectricGuitarVisible(true);
        this.phase = 'performing';
        this.phaseTimer = 0;
        this.audio.start();
      }
      return;
    }

    if (this.phase === 'performing') {
      // Energetic beat-synced rockstar stage hops & slight side-to-side groove!
      const beatCycle = (this.showElapsed / BEAT_SEC) % 4;
      const hopWindow = beatCycle > 3.55 ? (beatCycle - 3.55) / 0.45 : 0;
      const hopY = hopWindow > 0 ? Math.sin(hopWindow * Math.PI) * 0.32 : 0;
      const swayZ = Math.sin(this.showElapsed * 1.6) * 0.45;

      pos.set(
        this.stagePerformPos.x,
        this.stagePerformPos.y + hopY,
        this.stagePerformPos.z + swayZ
      );
      const lookSweep = faceEastYaw + Math.sin(this.showElapsed * 1.1) * 0.24;
      actor.doll.root.rotation.y = lerpAngle(
        actor.doll.root.rotation.y,
        lookSweep,
        1 - Math.exp(-8 * dt)
      );

      actor.doll.updateAnimation({
        dt,
        elapsed,
        speed: 0.4,
        maxSpeed: 3.0,
        verticalVelocity: hopWindow > 0 ? Math.cos(hopWindow * Math.PI) * 2.2 : 0,
        isGrounded: hopY < 0.02,
        justLanded: false,
        rockGuitar: true,
      });
      return;
    }

    if (this.phase === 'finale') {
      pos.copy(this.stagePerformPos);
      actor.doll.root.rotation.y = lerpAngle(
        actor.doll.root.rotation.y,
        faceEastYaw,
        1 - Math.exp(-8 * dt)
      );
      actor.doll.updateAnimation({
        dt,
        elapsed,
        speed: 0,
        maxSpeed: 3.0,
        verticalVelocity: 0,
        isGrounded: true,
        justLanded: false,
        waving: true,
      });
      return;
    }

    if (this.phase === 'descend') {
      const dur = 1.05;
      const u = Math.min(1, this.phaseTimer / dur);
      const smooth = u * u * (3 - 2 * u);
      pos.x = THREE.MathUtils.lerp(this.climbStartPos.x, this.stairsFootPos.x, smooth);
      pos.z = THREE.MathUtils.lerp(this.climbStartPos.z, this.stairsFootPos.z, smooth);
      pos.y =
        THREE.MathUtils.lerp(this.climbStartPos.y, this.stairsFootPos.y, smooth) +
        Math.sin(u * Math.PI) * 0.4;
      const westYaw = yawToward(pos, this.stairsFootPos.x, this.stairsFootPos.z);
      actor.doll.root.rotation.y = lerpAngle(
        actor.doll.root.rotation.y,
        westYaw,
        1 - Math.exp(-8 * dt)
      );
      actor.doll.updateAnimation({
        dt,
        elapsed,
        speed: 2.8,
        maxSpeed: 4.0,
        verticalVelocity: 0,
        isGrounded: u >= 0.95,
        justLanded: u >= 0.98,
      });
      if (u >= 1) {
        this.stop();
      }
    }
  }

  private updateFanActor(fan: FanSlot, dt: number, elapsed: number): void {
    const actor = fan.actor;
    const pos = actor.doll.root.position;

    if (!fan.arrived) {
      const distToSpot = Math.hypot(fan.targetPos.x - pos.x, fan.targetPos.z - pos.z);
      const arrived = distToSpot < 0.5;
      const movedSpeed = arrived
        ? 0
        : stepRabbitTowardTarget(
            actor,
            fan.targetPos.x,
            fan.targetPos.z,
            3.4,
            dt,
            10,
            this.colliders
          );
      actor.doll.updateAnimation({
        dt,
        elapsed,
        speed: movedSpeed,
        maxSpeed: 3.4,
        verticalVelocity: 0,
        isGrounded: true,
        justLanded: false,
      });
      if (arrived) {
        fan.arrived = true;
        actor.doll.setGlowstickVisible(true);
      }
      return;
    }

    // Face West toward the side stage and wave Arashi-green glowstick on the beat!
    const targetYaw = yawToward(pos, this.stageTopCenter.x, this.stageTopCenter.z);
    actor.doll.root.rotation.y = lerpAngle(
      actor.doll.root.rotation.y,
      targetYaw,
      1 - Math.exp(-8 * dt)
    );

    const isCheering = this.phase === 'performing' || this.phase === 'finale';
    const groundY = getTerrainHeight(pos.x, pos.z);
    const hop = isCheering
      ? Math.max(0, Math.sin(elapsed * ((BPM / 60) * Math.PI) + fan.hopPhase)) * 0.16
      : 0;
    pos.y = groundY + hop;

    actor.doll.updateAnimation({
      dt,
      elapsed,
      speed: 0,
      maxSpeed: 3.0,
      verticalVelocity: 0,
      isGrounded: hop < 0.02,
      justLanded: false,
      waving: isCheering,
    });

    if (isCheering) {
      fan.cheerCooldown -= dt;
      if (fan.cheerCooldown <= 0) {
        actor.dialogueCloud.showTemporaryLine(pickLine(t().bandShow.audienceCheers), 3.0);
        fan.cheerCooldown = 5.5 + Math.random() * 5.0;
      }
    }
  }

  private releaseBusyStates(actor: RabbitActor): void {
    clearInteraction(actor);
    cancelNpcBbq(actor);
    cancelNpcPond(actor);
    cancelNpcPark(actor);
    cancelNpcMulledWine(actor);
    cancelNpcClothingStall(actor);
    actor.pauseTimer = 0;
  }

  private spawnFloatingNote(): void {
    const colors = [0x4dff9a, 0xffe066, 0xff7eb9, 0x6ce5ff];
    const color = colors[Math.floor(Math.random() * colors.length)];
    const isStar = Math.random() < 0.45;
    const geom = isStar
      ? new THREE.OctahedronGeometry(0.12, 0)
      : new THREE.TorusGeometry(0.09, 0.032, 6, 12);
    const mat = new THREE.MeshBasicMaterial({
      color,
      transparent: true,
      opacity: 0.9,
    });
    const mesh = new THREE.Mesh(geom, mat);
    mesh.position.set(
      this.stageTopCenter.x + (Math.random() - 0.5) * 2.8,
      this.stageTopCenter.y + 0.9 + Math.random() * 0.6,
      this.stageTopCenter.z + (Math.random() - 0.5) * 4.2
    );
    this.scene.add(mesh);
    this.notes.push({
      mesh,
      mat,
      velY: 0.95 + Math.random() * 0.65,
      driftX: 0.25 + Math.random() * 0.45,
      driftZ: (Math.random() - 0.5) * 0.5,
      spin: (Math.random() - 0.5) * 4.5,
      life: 0,
      maxLife: 2.0 + Math.random() * 0.9,
    });
  }

  private buildStageRig(): { rigGroup: THREE.Group; drumKitGroup: THREE.Group } {
    const rigGroup = new THREE.Group();

    const ampBodyMat = new THREE.MeshStandardMaterial({ color: '#1b1d24', roughness: 0.78 });
    const ampGrillMat = new THREE.MeshStandardMaterial({ color: '#2b2f3a', roughness: 0.92 });
    const goldMat = new THREE.MeshStandardMaterial({
      color: '#e8c15a',
      roughness: 0.3,
      metalness: 0.68,
    });
    const chromeMat = new THREE.MeshStandardMaterial({
      color: '#dce3ec',
      roughness: 0.2,
      metalness: 0.85,
    });
    const drumGreenMat = new THREE.MeshStandardMaterial({
      color: '#22b568',
      roughness: 0.32,
      metalness: 0.28,
    });
    const drumHeadMat = new THREE.MeshStandardMaterial({ color: '#faf6ec', roughness: 0.65 });
    const cymbalMat = new THREE.MeshStandardMaterial({
      color: '#f2cb57',
      roughness: 0.26,
      metalness: 0.78,
    });

    // 1. Dual Marshall-style Guitar Amp Stacks (North & South back corners of the terrace)
    for (const sideZ of [-2.15, 2.15]) {
      const amp = new THREE.Group();
      amp.position.set(-0.95, 0, sideZ);
      amp.rotation.y = sideZ < 0 ? 0.22 : -0.22;

      const cab = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.95, 1.02), ampBodyMat);
      cab.position.y = 0.48;
      cab.castShadow = true;
      const grill = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.8, 0.88), ampGrillMat);
      grill.position.set(0.34, 0.48, 0);

      const head = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.34, 0.96), ampBodyMat);
      head.position.y = 1.12;
      head.castShadow = true;
      const goldPanel = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.14, 0.86), goldMat);
      goldPanel.position.set(0.29, 1.1, 0);

      const ledMat = new THREE.MeshStandardMaterial({
        color: '#4dff9a',
        emissive: '#22e574',
        emissiveIntensity: 1.1,
      });
      this.ampLedMats.push(ledMat);
      const led = new THREE.Mesh(new THREE.SphereGeometry(0.032, 8, 8), ledMat);
      led.position.set(0.32, 1.12, 0.34);

      amp.add(cab, grill, head, goldPanel, led);
      rigGroup.add(amp);
    }

    // 2. Mini Rock Drum Kit (center-back of the terrace behind 相葉雅兔)
    const drumKitGroup = new THREE.Group();
    drumKitGroup.position.set(-0.95, 0, 0);

    // Bass drum
    const bassDrum = new THREE.Mesh(
      new THREE.CylinderGeometry(0.46, 0.46, 0.48, 20),
      drumGreenMat
    );
    bassDrum.rotation.z = Math.PI / 2;
    bassDrum.position.set(0, 0.48, 0);
    bassDrum.castShadow = true;

    const bassHead = new THREE.Mesh(
      new THREE.CylinderGeometry(0.43, 0.43, 0.5, 20),
      drumHeadMat
    );
    bassHead.rotation.z = Math.PI / 2;
    bassHead.position.set(0, 0.48, 0);

    // Arashi-green star emblem on front bass drum head
    const starBadge = new THREE.Mesh(new THREE.OctahedronGeometry(0.14, 0), drumGreenMat);
    starBadge.scale.set(0.25, 1.0, 1.0);
    starBadge.position.set(0.26, 0.48, 0);

    // Twin rack toms
    for (const tz of [-0.24, 0.24]) {
      const tom = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.17, 0.22, 14), drumGreenMat);
      tom.position.set(0.02, 1.02, tz);
      tom.rotation.z = -0.35;
      tom.castShadow = true;
      drumKitGroup.add(tom);
    }

    // Snare + floor tom
    const snare = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.14, 14), chromeMat);
    snare.position.set(-0.18, 0.72, 0.56);
    const snareStand = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.03, 0.7, 8), chromeMat);
    snareStand.position.set(-0.18, 0.35, 0.56);

    const floorTom = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.42, 14), drumGreenMat);
    floorTom.position.set(-0.14, 0.46, -0.62);

    // Crash & Ride cymbals on chrome stands
    for (const [cz, ch, cr] of [
      [-0.78, 1.42, 0.28],
      [0.78, 1.36, 0.26],
    ] as const) {
      const stand = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.025, ch, 8), chromeMat);
      stand.position.set(0.06, ch * 0.5, cz);
      const cymbal = new THREE.Mesh(new THREE.CylinderGeometry(cr, cr * 1.04, 0.02, 16), cymbalMat);
      cymbal.position.set(0.06, ch, cz);
      cymbal.rotation.z = -0.18;
      drumKitGroup.add(stand, cymbal);
    }

    drumKitGroup.add(bassDrum, bassHead, starBadge, snare, snareStand, floorTom);
    rigGroup.add(drumKitGroup);

    // 3. Standing Vintage Chrome Microphone in front of 相葉雅兔
    const micGroup = new THREE.Group();
    micGroup.position.set(1.12, 0, 0);
    const micBase = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.22, 0.05, 14), ampBodyMat);
    micBase.position.y = 0.025;
    const micPole = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.024, 1.05, 8), chromeMat);
    micPole.position.y = 0.55;
    const micHead = new THREE.Mesh(new THREE.SphereGeometry(0.075, 12, 10), chromeMat);
    micHead.scale.set(1.15, 0.9, 0.9);
    micHead.position.set(-0.04, 1.1, 0);
    micGroup.add(micBase, micPole, micHead);
    rigGroup.add(micGroup);

    // 4. Two Stage Monitor Wedges at the front-East edge
    for (const mz of [-1.25, 1.25]) {
      const monitor = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.24, 0.62), ampBodyMat);
      monitor.position.set(1.68, 0.14, mz);
      monitor.rotation.z = 0.38;
      monitor.castShadow = true;
      rigGroup.add(monitor);
    }

    // 5. Overhead Concert Spotlights mounted along the terrace's West header arch
    const spotColors = [0x38ff8c, 0xffe054, 0xff5ec4];
    const spotZs = [-1.95, 0, 1.95];
    for (let i = 0; i < 3; i++) {
      const pivot = new THREE.Group();
      pivot.position.set(-1.7, 2.75, spotZs[i]);

      const lampHousing = new THREE.Mesh(
        new THREE.CylinderGeometry(0.11, 0.15, 0.26, 10),
        ampBodyMat
      );
      lampHousing.rotation.z = Math.PI * 0.28;
      pivot.add(lampHousing);

      const coneMat = new THREE.MeshBasicMaterial({
        color: spotColors[i],
        transparent: true,
        opacity: 0.18,
        side: THREE.DoubleSide,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      });
      const cone = new THREE.Mesh(new THREE.ConeGeometry(1.45, 5.4, 18, 1, true), coneMat);
      cone.position.set(1.5, -2.25, 0);
      cone.rotation.z = 0.56;
      pivot.add(cone);

      pivot.visible = false;
      rigGroup.add(pivot);
      this.spotlightCones.push({
        pivot,
        mat: coneMat,
        baseRotZ: 0,
        phase: i * 2.1,
      });
    }

    return { rigGroup, drumKitGroup };
  }
}
