import * as THREE from 'three';
import { pickLine } from '../utils/random';
import { t } from '../i18n/translations';
import { getTerrainHeight } from '../world/terrain';
import {
  RED_CARPET_RUNWAY,
  resolveCircleCollisions,
  type CircleCollider,
} from '../world/CottageVillage';
import { getActivityApproachSpeed } from '../systems/ActivityLeaseSystem';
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

export type CatwalkModelId = 'chloe' | 'velvet' | 'poppy' | 'plum' | 'maple';

const CATWALK_MODEL_IDS: CatwalkModelId[] = ['chloe', 'velvet', 'poppy', 'plum', 'maple'];
const CHAPEL_FRONT_X = 19.3;
const CHAPEL_FRONT_Z = -0.55;
const WEDDING_ARCH_CENTER_X = 19.3;
const WEDDING_ARCH_CENTER_Z = 0.0;
const WEDDING_ARCH_RADIUS = 2.8;
const BRIDE_PRESENT_RADIUS = 11.5;
const MAX_SHOW_DURATION = 55.0;
/** Probability that 大B 2 號 (peachy) comes over with a camera to photograph a catwalk show. */
const PHOTOGRAPHER_JOIN_CHANCE = 0.65;
/** Probability that 大B 2 號 (peachy) comes over to photograph 結B & 婚B when both are at the floral arch. */
const WEDDING_PHOTO_JOIN_CHANCE = 0.6;
/** Sideline & runway-end vantage points around the red carpet for 大B 2 號. */
const PHOTOGRAPHER_SPOTS: Array<[number, number]> = [
  [5.35, 0.0],
  [6.2, 2.25],
  [6.2, -2.25],
  [11.4, 2.35],
  [11.4, -2.35],
];
/** Portrait spots in front of the Wedding Chapel floral arch facing 結B & 婚B. */
const WEDDING_PHOTO_SPOTS: Array<[number, number]> = [
  [15.85, 0.0],
  [16.1, 1.05],
  [16.1, -1.05],
];

type ModelPhase =
  | 'approach'
  | 'waitTurn'
  | 'strutOut'
  | 'poseEnd'
  | 'strutBack'
  | 'poseReturn'
  | 'done';

interface ModelState {
  id: CatwalkModelId;
  actor: RabbitActor;
  order: number;
  phase: ModelPhase;
  timer: number;
  baseYaw: number;
  spokeRunwayLine: boolean;
  waitPos: THREE.Vector3;
  laneZ: number;
}

interface PhotographerState {
  actor: RabbitActor;
  mode: 'catwalk' | 'wedding';
  phase: 'approach' | 'shooting';
  spotIndex: number;
  targetPos: THREE.Vector3;
  snapCooldown: number;
  burstRemaining: number;
  repositionTimer: number;
  lineCooldown: number;
  coupleReplyCooldown: number;
  shootDuration: number;
  shotsTaken: number;
}

/**
 * Periodically stages a glamorous fashion catwalk on the lengthened red carpet
 * in front of 結B & 婚B featuring:
 * - Say my name (chloe)
 * - 黑裙兔 (velvet)
 * - 手袋兔 (poppy)
 * - 白雪雪兔 (plum)
 * - 花裙兔 (maple)
 *
 * Whenever 婚B (bride) is present at the Wedding Chapel during the catwalk,
 * she gets annoyed and scolds them for stealing her wedding spotlight!
 */
export class RedCarpetCatwalkEvent {
  private readonly colliders: CircleCollider[];
  private readonly models: Record<CatwalkModelId, RabbitActor | null>;
  private readonly bride: RabbitActor | null;
  private readonly groom: RabbitActor | null;
  private readonly photographer: RabbitActor | null;
  private readonly activeModels: ModelState[] = [];
  private activePhotographer: PhotographerState | null = null;

  private active = false;
  private cooldownTimer = 14 + Math.random() * 8;
  private weddingPhotoCooldown = 10 + Math.random() * 8;
  private showTimer = 0;
  private brideScoldTimer = 0;
  private pendingReplyTimer = -1;
  private pendingReplyActor: RabbitActor | null = null;
  private lastActiveActor: RabbitActor | null = null;
  private showRotationIndex = Math.floor(Math.random() * CATWALK_MODEL_IDS.length);
  /** When true, show starts are driven by EventCoordinator's Director dice roll. */
  public externalScheduling = false;
  public onCameraFlash: ((x: number, z: number) => void) | null = null;

  constructor(rabbits: RabbitActor[], colliders: CircleCollider[]) {
    this.colliders = colliders;
    const byId = (id: string) => rabbits.find((r) => r.doll.config.id === id) ?? null;
    this.models = {
      chloe: byId('chloe'),
      velvet: byId('velvet'),
      poppy: byId('poppy'),
      plum: byId('plum'),
      maple: byId('maple'),
    };
    this.bride = byId('bride');
    this.groom = byId('groom');
    this.photographer = byId('peachy');
  }

  public isActive(): boolean {
    return this.active;
  }

  public getFocusPoint(): { x: number; z: number } {
    return { x: RED_CARPET_RUNWAY.runwayStartX, z: RED_CARPET_RUNWAY.z };
  }

  /** Attempts to start a runway show when triggered by the EventCoordinator Director. */
  public tryStartFromDirector(
    activeActor: RabbitActor,
    cancelLampRepair: (actor: RabbitActor) => void
  ): boolean {
    if (this.active) return false;
    this.tryStartShow(activeActor, cancelLampRepair);
    return this.active;
  }

  public isActiveFor(actor: RabbitActor): boolean {
    if (this.activePhotographer?.actor === actor) return true;
    if (!this.active) return false;
    return this.activeModels.some((m) => m.actor === actor);
  }

  /** Cleanly releases one rabbit (e.g. player switches to them, talks, or photo mode starts). */
  public releaseActor(actor: RabbitActor): void {
    if (this.activePhotographer?.actor === actor) {
      this.cleanupPhotographer(false);
      return;
    }
    const idx = this.activeModels.findIndex((m) => m.actor === actor);
    if (idx < 0) return;
    this.cleanupModel(this.activeModels[idx]);
    this.activeModels.splice(idx, 1);
    if (this.pendingReplyActor === actor) {
      this.pendingReplyActor = null;
      this.pendingReplyTimer = -1;
    }
    if (this.activeModels.length === 0) {
      this.finishShow();
    }
  }

  /** Cancels the whole catwalk show (e.g. when Wedding Group Photo Mode starts). */
  public cancelAll(): void {
    for (const m of this.activeModels) {
      this.cleanupModel(m);
    }
    this.activeModels.length = 0;
    this.cleanupPhotographer(false);
    this.active = false;
    this.showTimer = 0;
    this.pendingReplyActor = null;
    this.pendingReplyTimer = -1;
    this.cooldownTimer = 18 + Math.random() * 14;
  }

  /** Advances scheduling, release checks, and 婚B's angry scolding reaction. */
  public update(
    dt: number,
    activeActor: RabbitActor,
    isWeddingPhotoActive: boolean,
    cancelLampRepair: (actor: RabbitActor) => void
  ): void {
    this.lastActiveActor = activeActor;
    if (isWeddingPhotoActive) {
      if (this.active || this.activePhotographer) this.cancelAll();
      return;
    }

    // Release photographer if they became player-controlled or interrupted
    if (this.activePhotographer) {
      const p = this.activePhotographer.actor;
      if (
        p === activeActor ||
        p.knockedDownTimer > 0 ||
        p.talkingToPlayer ||
        p.giftingWithPlayer ||
        p.giftReactionTimer > 0 ||
        p.photoPoseActive ||
        p.inRingMatch ||
        p.isNpcDriving ||
        p.isNpcBiking ||
        p.isOnBus ||
        p.isOnOutdoorRide ||
        p.indoorRoom !== null ||
        p.vehicleTransition !== null ||
        p.isInStallEvent ||
        p.isInFounderPatrolEvent
      ) {
        this.cleanupPhotographer(false);
      } else if (this.activePhotographer.mode === 'wedding') {
        if (!this.areWeddingCoupleAtArch(activeActor)) {
          this.cleanupPhotographer(false);
          this.weddingPhotoCooldown = 16 + Math.random() * 12;
        } else if (this.activePhotographer.phase === 'shooting') {
          this.activePhotographer.shootDuration -= dt;
          if (this.activePhotographer.shootDuration <= 0) {
            this.cleanupPhotographer(true);
            this.weddingPhotoCooldown = 24 + Math.random() * 16;
          }
        }
      }
    }

    if (!this.active) {
      if (!this.activePhotographer) {
        this.weddingPhotoCooldown -= dt;
        if (this.weddingPhotoCooldown <= 0) {
          this.tryStartWeddingPhoto(activeActor, cancelLampRepair);
        }
      }
      if (!this.externalScheduling) {
        this.cooldownTimer -= dt;
        if (this.cooldownTimer <= 0) {
          this.tryStartShow(activeActor, cancelLampRepair);
        }
      }
      return;
    }

    this.showTimer += dt;
    if (this.showTimer > MAX_SHOW_DURATION) {
      this.cancelAll();
      return;
    }

    // Release anyone who became player-controlled, interrupted, or finished
    for (let i = this.activeModels.length - 1; i >= 0; i--) {
      const m = this.activeModels[i];
      const a = m.actor;
      if (
        m.phase === 'done' ||
        a === activeActor ||
        a.knockedDownTimer > 0 ||
        a.talkingToPlayer ||
        a.giftingWithPlayer ||
        a.giftReactionTimer > 0 ||
        a.photoPoseActive ||
        a.inRingMatch ||
        a.isNpcDriving ||
        a.isNpcBiking ||
        a.isOnBus ||
        a.isOnOutdoorRide ||
        a.indoorRoom !== null ||
        a.vehicleTransition !== null ||
        a.isInStallEvent ||
        a.isInFounderPatrolEvent
      ) {
        this.cleanupModel(m);
        this.activeModels.splice(i, 1);
      }
    }

    if (this.activeModels.length === 0) {
      this.finishShow();
      return;
    }

    // Check if any model is actively strutting/posing on the red carpet
    const onRunwayModels = this.activeModels.filter(
      (m) =>
        m.phase === 'strutOut' ||
        m.phase === 'poseEnd' ||
        m.phase === 'strutBack' ||
        m.phase === 'poseReturn'
    );

    if (onRunwayModels.length > 0) {
      this.updateBrideScolding(dt, activeActor, onRunwayModels);
    }

    // Deliver cheeky reply from the catwalker after 婚B scolds them
    if (this.pendingReplyTimer >= 0) {
      this.pendingReplyTimer -= dt;
      if (this.pendingReplyTimer <= 0) {
        this.pendingReplyTimer = -1;
        const target = this.pendingReplyActor;
        this.pendingReplyActor = null;
        if (target && this.isActiveFor(target)) {
          target.dialogueCloud.showTemporaryLine(
            pickLine(t().redCarpetCatwalk.modelReplyToBrideLines),
            3.6
          );
        }
      }
    }
  }

  /** Updates movement and catwalk strut/pose animations for a participating NPC rabbit. */
  public updateActor(actor: RabbitActor, dt: number, elapsed: number): void {
    if (this.activePhotographer?.actor === actor) {
      this.updatePhotographer(this.activePhotographer, dt, elapsed);
      return;
    }
    const m = this.activeModels.find((entry) => entry.actor === actor);
    if (!m) return;

    const pos = actor.doll.root.position;
    let horizontalSpeed = 0;
    let catwalkAnim: 'none' | 'strut' | 'pose' = 'none';

    if (m.phase === 'approach') {
      const dx = m.waitPos.x - pos.x;
      const dz = m.waitPos.z - pos.z;
      const dist = Math.hypot(dx, dz);
      if (dist < 0.45) {
        m.phase = 'waitTurn';
        m.timer = 0.25;
      } else {
        const approachSpeed = getActivityApproachSpeed('catwalk', 3.3, actor.doll.config.id);
        horizontalSpeed = stepRabbitTowardTarget(
          actor,
          m.waitPos.x,
          m.waitPos.z,
          approachSpeed,
          dt,
          7,
          this.colliders
        );
      }
    } else if (m.phase === 'waitTurn') {
      // Smoothly settle into waiting position and face west down the red carpet
      pos.x = THREE.MathUtils.lerp(pos.x, m.waitPos.x, 1 - Math.exp(-7 * dt));
      pos.z = THREE.MathUtils.lerp(pos.z, m.waitPos.z, 1 - Math.exp(-7 * dt));
      this.lerpYaw(actor, -Math.PI / 2, 8, dt);

      m.timer -= dt;
      if (m.timer <= 0 && this.canEnterRunway(m)) {
        m.phase = 'strutOut';
        m.spokeRunwayLine = false;
      }
    } else if (m.phase === 'strutOut') {
      catwalkAnim = 'strut';
      const targetX = RED_CARPET_RUNWAY.runwayEndX;
      const targetZ = RED_CARPET_RUNWAY.z + m.laneZ;
      const dx = targetX - pos.x;
      const dz = targetZ - pos.z;
      const dist = Math.hypot(dx, dz);

      if (!m.spokeRunwayLine && pos.x < RED_CARPET_RUNWAY.runwayStartX - 2.2) {
        m.spokeRunwayLine = true;
        actor.dialogueCloud.showTemporaryLine(
          pickLine(t().redCarpetCatwalk.modelLines[m.id]),
          4.0
        );
      }

      if (dist < 0.35) {
        m.phase = 'poseEnd';
        m.timer = 2.4;
        m.baseYaw = -Math.PI / 2;
      } else {
        const strutSpeed = 2.15;
        const step = Math.min(dist, strutSpeed * dt);
        pos.x += (dx / dist) * step;
        pos.z += (dz / dist) * step;
        horizontalSpeed = strutSpeed;
        const moveYaw = Math.atan2(dx, dz);
        this.lerpYaw(actor, moveYaw, 10, dt);
      }
    } else if (m.phase === 'poseEnd') {
      catwalkAnim = 'pose';
      m.timer -= dt;
      const total = 2.4;
      const progress = THREE.MathUtils.clamp(1 - m.timer / total, 0, 1);

      // Hold a dramatic pose, then do a chic 360° fashion twirl in the middle!
      if (progress > 0.28 && progress < 0.78) {
        const spinT = (progress - 0.28) / 0.5;
        const smoothSpin = spinT * spinT * (3 - 2 * spinT);
        actor.doll.root.rotation.y = m.baseYaw + smoothSpin * Math.PI * 2;
      } else {
        this.lerpYaw(actor, m.baseYaw, 10, dt);
      }

      if (m.timer <= 0) {
        m.phase = 'strutBack';
      }
    } else if (m.phase === 'strutBack') {
      catwalkAnim = 'strut';
      const targetX = RED_CARPET_RUNWAY.runwayStartX - 0.2;
      const targetZ = RED_CARPET_RUNWAY.z - m.laneZ;
      const dx = targetX - pos.x;
      const dz = targetZ - pos.z;
      const dist = Math.hypot(dx, dz);

      if (dist < 0.35) {
        m.phase = 'poseReturn';
        m.timer = 1.15;
      } else {
        const strutSpeed = 2.25;
        const step = Math.min(dist, strutSpeed * dt);
        pos.x += (dx / dist) * step;
        pos.z += (dz / dist) * step;
        horizontalSpeed = strutSpeed;
        const moveYaw = Math.atan2(dx, dz);
        this.lerpYaw(actor, moveYaw, 10, dt);
      }
    } else if (m.phase === 'poseReturn') {
      catwalkAnim = 'pose';
      this.lerpYaw(actor, -Math.PI / 2, 10, dt);
      m.timer -= dt;
      if (m.timer <= 0) {
        m.phase = 'done';
      }
    }

    // Keep outside buildings/obstacles and grounded on the carpet
    resolveCircleCollisions(pos, 0.45, this.colliders);
    const groundY = getTerrainHeight(pos.x, pos.z);
    if (!actor.isGrounded || actor.verticalVelocity > 0) {
      actor.verticalVelocity -= 24 * dt;
      pos.y += actor.verticalVelocity * dt;
      if (pos.y <= groundY) {
        pos.y = groundY;
        actor.verticalVelocity = 0;
        actor.isGrounded = true;
      }
    } else {
      pos.y = groundY;
    }

    actor.doll.updateAnimation({
      dt,
      elapsed,
      speed: horizontalSpeed,
      maxSpeed: 3.3,
      verticalVelocity: actor.verticalVelocity,
      isGrounded: actor.isGrounded,
      justLanded: false,
      catwalk: catwalkAnim,
      expression:
        catwalkAnim === 'pose'
          ? 'blush'
          : catwalkAnim === 'strut'
            ? 'happy'
            : undefined,
    });
  }

  private tryStartShow(
    activeActor: RabbitActor,
    cancelLampRepair: (actor: RabbitActor) => void
  ): void {
    // Rotate starting offset so all 5 models get fair turns over time
    const ordered: CatwalkModelId[] = [];
    for (let i = 0; i < CATWALK_MODEL_IDS.length; i++) {
      ordered.push(CATWALK_MODEL_IDS[(this.showRotationIndex + i) % CATWALK_MODEL_IDS.length]);
    }
    this.showRotationIndex = (this.showRotationIndex + 2) % CATWALK_MODEL_IDS.length;

    // Filter eligible models
    const eligible: Array<{ id: CatwalkModelId; actor: RabbitActor }> = [];
    for (const id of ordered) {
      const actor = this.models[id];
      if (!actor || actor === activeActor) continue;
      if (
        actor.knockedDownTimer > 0 ||
        actor.talkingToPlayer ||
        actor.giftingWithPlayer ||
        actor.giftReactionTimer > 0 ||
        actor.photoPoseActive ||
        actor.inRingMatch ||
        actor.isNpcDriving ||
        actor.isNpcBiking ||
        actor.isOnBus ||
        actor.isOnOutdoorRide ||
        actor.indoorRoom !== null ||
        actor.isWalkingToIndoorDoor ||
        actor.vehicleTransition !== null ||
        actor.isInStallEvent ||
        actor.isInFounderPatrolEvent ||
        actor.clothingStallServingPlayer
      ) {
        continue;
      }
      eligible.push({ id, actor });
    }

    if (eligible.length === 0) {
      this.cooldownTimer = 10 + Math.random() * 8;
      return;
    }

    // Pick 2–3 models (or 1 if only 1 is free) for a lively runway show!
    const desiredCount = Math.min(eligible.length, eligible.length >= 3 ? (Math.random() < 0.6 ? 3 : 2) : eligible.length);
    const chosen = eligible.slice(0, desiredCount);

    this.active = true;
    this.showTimer = 0;
    this.brideScoldTimer = 0.9;
    this.pendingReplyTimer = -1;
    this.pendingReplyActor = null;
    this.activeModels.length = 0;

    chosen.forEach(({ id, actor }, order) => {
      if (actor.isRepairingLamp) {
        cancelLampRepair(actor);
      }
      cancelNpcBbq(actor);
      cancelNpcPark(actor);
      cancelNpcPond(actor);
      cancelNpcMulledWine(actor);
      cancelNpcClothingStall(actor);
      if (actor.interactionMode !== 'none') clearInteraction(actor, false);
      actor.doll.setRoastingFood(null);
      actor.doll.setWrenchVisible(false);
      actor.velocity.set(0, 0, 0);
      actor.isInCatwalkEvent = true;

      // First model starts right at runway entry; subsequent models queue neatly along the side
      const waitZ =
        order === 0
          ? RED_CARPET_RUNWAY.z - 0.25
          : order % 2 === 1
            ? RED_CARPET_RUNWAY.z + 1.25
            : RED_CARPET_RUNWAY.z - 1.25;
      const waitX = RED_CARPET_RUNWAY.runwayStartX + (order > 0 ? 0.35 : 0);
      const waitPos = new THREE.Vector3(waitX, getTerrainHeight(waitX, waitZ), waitZ);

      this.activeModels.push({
        id,
        actor,
        order,
        phase: 'approach',
        timer: 0,
        baseYaw: -Math.PI / 2,
        spokeRunwayLine: false,
        waitPos,
        laneZ: -0.25,
      });
    });

    // 大B 2 號 (peachy) might rush over with a handheld camera to photograph the catwalk!
    // If 大B 2 號 was already taking wedding arch photos, smoothly pivot them to catwalk coverage
    // so they don't stand right in front of the runway entry.
    if (this.activePhotographer && this.activePhotographer.mode === 'wedding') {
      const spotIndex = Math.floor(Math.random() * PHOTOGRAPHER_SPOTS.length);
      const [sx, sz] = PHOTOGRAPHER_SPOTS[spotIndex];
      this.activePhotographer.mode = 'catwalk';
      this.activePhotographer.phase = 'approach';
      this.activePhotographer.spotIndex = spotIndex;
      this.activePhotographer.targetPos.set(sx, getTerrainHeight(sx, sz), sz);
      this.activePhotographer.repositionTimer = 9 + Math.random() * 5;
      this.activePhotographer.actor.dialogueCloud.showTemporaryLine(
        pickLine(t().redCarpetCatwalk.photographerApproachLines),
        3.8
      );
    } else {
      this.tryAssignPhotographer(activeActor, cancelLampRepair);
    }
  }

  private isActorFreeForPhotography(actor: RabbitActor, activeActor: RabbitActor): boolean {
    return (
      actor !== activeActor &&
      actor.knockedDownTimer <= 0 &&
      !actor.talkingToPlayer &&
      !actor.giftingWithPlayer &&
      actor.giftReactionTimer <= 0 &&
      !actor.photoPoseActive &&
      !actor.inRingMatch &&
      !actor.isNpcDriving &&
      !actor.isNpcBiking &&
      !actor.isOnBus &&
      !actor.isOnOutdoorRide &&
      actor.indoorRoom === null &&
      !actor.isWalkingToIndoorDoor &&
      actor.vehicleTransition === null &&
      !actor.isInStallEvent &&
      !actor.isInFounderPatrolEvent
    );
  }

  private areWeddingCoupleAtArch(activeActor: RabbitActor): boolean {
    const bride = this.bride;
    const groom = this.groom;
    if (!bride || !groom) return false;

    for (const member of [bride, groom]) {
      if (
        member.knockedDownTimer > 0 ||
        member.talkingToPlayer ||
        member.giftingWithPlayer ||
        member.giftReactionTimer > 0 ||
        member.photoPoseActive ||
        member.inRingMatch ||
        member.isNpcDriving ||
        member.isNpcBiking ||
        member.isOnBus ||
        member.isOnOutdoorRide ||
        member.indoorRoom !== null ||
        member.vehicleTransition !== null ||
        member.isInStallEvent
      ) {
        return false;
      }
      const pos = member.doll.root.position;
      const dist = Math.hypot(pos.x - WEDDING_ARCH_CENTER_X, pos.z - WEDDING_ARCH_CENTER_Z);
      if (dist > WEDDING_ARCH_RADIUS) return false;
    }

    // Allow wedding arch photography even if player is controlling bride or groom, as long as both are at the arch
    void activeActor;
    return true;
  }

  private preparePhotographerActor(
    p: RabbitActor,
    cancelLampRepair: (actor: RabbitActor) => void
  ): void {
    if (p.isRepairingLamp || p.isReplacingBbqFood) {
      cancelLampRepair(p);
    }
    cancelNpcBbq(p);
    cancelNpcPark(p);
    cancelNpcPond(p);
    cancelNpcMulledWine(p);
    cancelNpcClothingStall(p);
    if (p.interactionMode !== 'none') clearInteraction(p, false);
    p.doll.setRoastingFood(null);
    p.doll.setWrenchVisible(false);
    p.doll.setBbqTrayVisible(false);
    p.velocity.set(0, 0, 0);
    p.isInCatwalkEvent = true;
    p.doll.setCameraVisible(true);
  }

  private tryStartWeddingPhoto(
    activeActor: RabbitActor,
    cancelLampRepair: (actor: RabbitActor) => void
  ): void {
    const p = this.photographer;
    if (
      !p ||
      !this.isActorFreeForPhotography(p, activeActor) ||
      !this.areWeddingCoupleAtArch(activeActor)
    ) {
      this.weddingPhotoCooldown = 10 + Math.random() * 8;
      return;
    }

    if (Math.random() >= WEDDING_PHOTO_JOIN_CHANCE) {
      this.weddingPhotoCooldown = 16 + Math.random() * 12;
      return;
    }

    this.preparePhotographerActor(p, cancelLampRepair);
    const spotIndex = Math.floor(Math.random() * WEDDING_PHOTO_SPOTS.length);
    const [sx, sz] = WEDDING_PHOTO_SPOTS[spotIndex];
    this.activePhotographer = {
      actor: p,
      mode: 'wedding',
      phase: 'approach',
      spotIndex,
      targetPos: new THREE.Vector3(sx, getTerrainHeight(sx, sz), sz),
      snapCooldown: 0.65,
      burstRemaining: 0,
      repositionTimer: 6.0 + Math.random() * 3.5,
      lineCooldown: 1.5,
      coupleReplyCooldown: 2.2,
      shootDuration: 11.0 + Math.random() * 4.5,
      shotsTaken: 0,
    };

    p.dialogueCloud.showTemporaryLine(
      pickLine(t().redCarpetCatwalk.weddingPhotoApproachLines),
      3.8
    );
  }

  private tryAssignPhotographer(
    activeActor: RabbitActor,
    cancelLampRepair: (actor: RabbitActor) => void
  ): void {
    const p = this.photographer;
    if (!p || !this.isActorFreeForPhotography(p, activeActor)) return;
    if (Math.random() >= PHOTOGRAPHER_JOIN_CHANCE) return;

    this.preparePhotographerActor(p, cancelLampRepair);

    const spotIndex = Math.floor(Math.random() * PHOTOGRAPHER_SPOTS.length);
    const [sx, sz] = PHOTOGRAPHER_SPOTS[spotIndex];
    this.activePhotographer = {
      actor: p,
      mode: 'catwalk',
      phase: 'approach',
      spotIndex,
      targetPos: new THREE.Vector3(sx, getTerrainHeight(sx, sz), sz),
      snapCooldown: 0.6,
      burstRemaining: 0,
      repositionTimer: 9 + Math.random() * 5,
      lineCooldown: 2.0,
      coupleReplyCooldown: 0,
      shootDuration: 0,
      shotsTaken: 0,
    };

    p.dialogueCloud.showTemporaryLine(
      pickLine(t().redCarpetCatwalk.photographerApproachLines),
      3.8
    );
  }

  private updatePhotographer(state: PhotographerState, dt: number, elapsed: number): void {
    const actor = state.actor;
    const pos = actor.doll.root.position;
    let horizontalSpeed = 0;
    let takingPhoto = false;
    const spots = state.mode === 'wedding' ? WEDDING_PHOTO_SPOTS : PHOTOGRAPHER_SPOTS;

    if (state.phase === 'approach') {
      const dx = state.targetPos.x - pos.x;
      const dz = state.targetPos.z - pos.z;
      const dist = Math.hypot(dx, dz);
      if (dist < 0.45) {
        state.phase = 'shooting';
        state.snapCooldown = 0.45;
        state.repositionTimer =
          state.mode === 'wedding' ? 5.5 + Math.random() * 3.0 : 8.5 + Math.random() * 5.0;
      } else {
        const approachSpeed = getActivityApproachSpeed(
          state.mode === 'wedding' ? 'weddingPhoto' : 'catwalk',
          3.6,
          actor.doll.config.id
        );
        horizontalSpeed = stepRabbitTowardTarget(
          actor,
          state.targetPos.x,
          state.targetPos.z,
          approachSpeed,
          dt,
          8,
          this.colliders
        );
      }
    } else if (state.mode === 'wedding') {
      takingPhoto = true;
      pos.x = THREE.MathUtils.lerp(pos.x, state.targetPos.x, 1 - Math.exp(-7 * dt));
      pos.z = THREE.MathUtils.lerp(pos.z, state.targetPos.z, 1 - Math.exp(-7 * dt));

      const bride = this.bride;
      const groom = this.groom;
      const targetX =
        bride && groom
          ? (bride.doll.root.position.x + groom.doll.root.position.x) * 0.5
          : WEDDING_ARCH_CENTER_X;
      const targetZ =
        bride && groom
          ? (bride.doll.root.position.z + groom.doll.root.position.z) * 0.5
          : WEDDING_ARCH_CENTER_Z;
      const lookYaw = Math.atan2(targetX - pos.x, targetZ - pos.z);
      this.lerpYaw(actor, lookYaw, 9, dt);

      // Keep 結B & 婚B posing happily toward 大B 2 號 while their wedding portraits are being taken
      for (const member of [bride, groom]) {
        if (!member) continue;
        if (member.chapelDutyActive && member.chapelDutyTimer < 3.5) {
          member.chapelDutyTimer = 3.8;
        }
        if (member.chapelPhotoCallTimer < 2.5) {
          member.chapelPhotoCallTimer = 3.2;
        }
        if (member !== this.lastActiveActor) {
          const mPos = member.doll.root.position;
          const faceCamYaw = Math.atan2(pos.x - mPos.x, pos.z - mPos.z);
          this.lerpYaw(member, faceCamYaw, 6, dt);
        }
      }

      state.snapCooldown -= dt;
      state.lineCooldown -= dt;
      state.coupleReplyCooldown -= dt;
      state.repositionTimer -= dt;

      if (state.snapCooldown <= 0) {
        actor.doll.triggerCameraFlash();
        this.onCameraFlash?.(actor.doll.root.position.x, actor.doll.root.position.z);
        state.shotsTaken += 1;
        bride?.doll.snapExpression('blush', 1.8);
        groom?.doll.snapExpression('happy', 1.8);

        if (state.lineCooldown <= 0) {
          actor.dialogueCloud.showTemporaryLine(
            pickLine(t().redCarpetCatwalk.weddingPhotoSnapLines),
            3.6
          );
          state.lineCooldown = 4.4 + Math.random() * 2.4;
        } else if (state.coupleReplyCooldown <= 0 && bride && groom) {
          const speaker = Math.random() < 0.5 ? bride : groom;
          speaker.dialogueCloud.showTemporaryLine(
            pickLine(t().redCarpetCatwalk.weddingCouplePoseLines),
            3.6
          );
          state.coupleReplyCooldown = 5.5 + Math.random() * 3.0;
        }

        if (state.burstRemaining > 0) {
          state.burstRemaining -= 1;
          state.snapCooldown = 0.52;
        } else if (Math.random() < 0.4) {
          state.burstRemaining = 1;
          state.snapCooldown = 0.52;
        } else {
          state.snapCooldown = 1.9 + Math.random() * 1.2;
        }
      }

      if (state.repositionTimer <= 0 && spots.length > 1) {
        const nextIndex =
          (state.spotIndex + 1 + Math.floor(Math.random() * (spots.length - 1))) % spots.length;
        const [nx, nz] = spots[nextIndex];
        state.spotIndex = nextIndex;
        state.targetPos.set(nx, getTerrainHeight(nx, nz), nz);
        state.phase = 'approach';
      }
    } else {
      takingPhoto = true;
      pos.x = THREE.MathUtils.lerp(pos.x, state.targetPos.x, 1 - Math.exp(-7 * dt));
      pos.z = THREE.MathUtils.lerp(pos.z, state.targetPos.z, 1 - Math.exp(-7 * dt));

      const subject = this.pickPhotoSubject();
      const targetX = subject ? subject.actor.doll.root.position.x : (RED_CARPET_RUNWAY.runwayStartX + RED_CARPET_RUNWAY.runwayEndX) * 0.5;
      const targetZ = subject ? subject.actor.doll.root.position.z : RED_CARPET_RUNWAY.z;
      const lookYaw = Math.atan2(targetX - pos.x, targetZ - pos.z);
      this.lerpYaw(actor, lookYaw, 9, dt);

      state.snapCooldown -= dt;
      state.lineCooldown -= dt;
      state.repositionTimer -= dt;

      if (subject && state.snapCooldown <= 0) {
        actor.doll.triggerCameraFlash();
        this.onCameraFlash?.(actor.doll.root.position.x, actor.doll.root.position.z);
        state.shotsTaken += 1;

        if (state.lineCooldown <= 0) {
          actor.dialogueCloud.showTemporaryLine(
            pickLine(t().redCarpetCatwalk.photographerSnapLines),
            3.6
          );
          state.lineCooldown = 4.6 + Math.random() * 2.8;
        }

        if (subject.phase === 'poseEnd' && actor.isGrounded && Math.random() < 0.45) {
          actor.verticalVelocity = 3.2;
          actor.isGrounded = false;
        }

        if (state.burstRemaining > 0) {
          state.burstRemaining -= 1;
          state.snapCooldown = 0.45;
        } else if (subject.phase === 'poseEnd') {
          state.burstRemaining = 1;
          state.snapCooldown = 0.45;
        } else {
          state.snapCooldown = 1.65 + Math.random() * 1.35;
        }
      }

      // Periodically jog to a new sideline angle for dynamic runway coverage
      if (state.repositionTimer <= 0 && spots.length > 1) {
        const nextIndex =
          (state.spotIndex + 1 + Math.floor(Math.random() * (spots.length - 1))) %
          spots.length;
        const [nx, nz] = spots[nextIndex];
        state.spotIndex = nextIndex;
        state.targetPos.set(nx, getTerrainHeight(nx, nz), nz);
        state.phase = 'approach';
      }
    }

    resolveCircleCollisions(pos, 0.45, this.colliders);
    const groundY = getTerrainHeight(pos.x, pos.z);
    if (!actor.isGrounded || actor.verticalVelocity > 0) {
      actor.verticalVelocity -= 24 * dt;
      pos.y += actor.verticalVelocity * dt;
      if (pos.y <= groundY) {
        pos.y = groundY;
        actor.verticalVelocity = 0;
        actor.isGrounded = true;
      }
    } else {
      pos.y = groundY;
    }

    actor.doll.updateAnimation({
      dt,
      elapsed,
      speed: horizontalSpeed,
      maxSpeed: 3.6,
      verticalVelocity: actor.verticalVelocity,
      isGrounded: actor.isGrounded,
      justLanded: false,
      takingPhoto,
      expression: takingPhoto ? 'happy' : undefined,
    });
  }

  private pickPhotoSubject(): ModelState | null {
    const priority: ModelPhase[] = ['poseEnd', 'strutOut', 'strutBack', 'poseReturn', 'waitTurn', 'approach'];
    for (const phase of priority) {
      const found = this.activeModels.find((m) => m.phase === phase);
      if (found) return found;
    }
    return this.activeModels[0] ?? null;
  }

  private canEnterRunway(m: ModelState): boolean {
    // Allow entry if no other model is currently near the start of the runway
    for (const other of this.activeModels) {
      if (other === m) continue;
      if (
        other.phase === 'strutOut' &&
        other.actor.doll.root.position.x > RED_CARPET_RUNWAY.runwayStartX - 4.2
      ) {
        return false;
      }
      // Wait for an earlier-ordered model that is also queued and ready
      if (other.order < m.order && other.phase === 'waitTurn') {
        return false;
      }
    }
    return true;
  }

  private updateBrideScolding(
    dt: number,
    activeActor: RabbitActor,
    onRunwayModels: ModelState[]
  ): void {
    const bride = this.bride;
    if (!bride) return;

    // Check if 婚B is present at/near the Wedding Chapel & not busy/incapacitated
    if (
      bride.knockedDownTimer > 0 ||
      bride.talkingToPlayer ||
      bride.giftingWithPlayer ||
      bride.giftReactionTimer > 0 ||
      bride.photoPoseActive ||
      bride.inRingMatch ||
      bride.isNpcDriving ||
      bride.isNpcBiking ||
      bride.isOnBus ||
      bride.isOnOutdoorRide ||
      bride.vehicleTransition !== null ||
      bride.isInStallEvent
    ) {
      return;
    }

    const bPos = bride.doll.root.position;
    const distToChapel = Math.hypot(bPos.x - CHAPEL_FRONT_X, bPos.z - CHAPEL_FRONT_Z);
    if (distToChapel > BRIDE_PRESENT_RADIUS) return;

    // Prevent normal photo-call or 人情 lines from interrupting 婚B's scolding
    if (bride.chapelPhotoCallTimer < 3.0) {
      bride.chapelPhotoCallTimer = 3.5;
    }
    if (bride.laiseeTimer > 0) {
      bride.laiseeTimer = 0;
      bride.laiseeTargetPos = null;
    }
    if (bride.laiseeCooldown < 3.0) {
      bride.laiseeCooldown = 3.5;
    }

    // Find the nearest catwalker on the runway to glare at
    let nearest = onRunwayModels[0];
    let bestDist = bPos.distanceTo(nearest.actor.doll.root.position);
    for (let i = 1; i < onRunwayModels.length; i++) {
      const d = bPos.distanceTo(onRunwayModels[i].actor.doll.root.position);
      if (d < bestDist) {
        bestDist = d;
        nearest = onRunwayModels[i];
      }
    }

    // If 婚B is NPC-controlled, turn her toward the catwalker with an angry expression!
    if (bride !== activeActor) {
      const mPos = nearest.actor.doll.root.position;
      const lookYaw = Math.atan2(mPos.x - bPos.x, mPos.z - bPos.z);
      this.lerpYaw(bride, lookYaw, 7, dt);
      bride.doll.snapExpression('angry', 2.2);
    }

    this.brideScoldTimer -= dt;
    if (this.brideScoldTimer <= 0) {
      this.brideScoldTimer = 4.6 + Math.random() * 2.2;
      bride.dialogueCloud.showTemporaryLine(
        pickLine(t().redCarpetCatwalk.brideScoldLines),
        4.2
      );
      if (bride !== activeActor && bride.isGrounded) {
        bride.verticalVelocity = 4.4;
        bride.isGrounded = false;
      }
      // Schedule a cheeky reply from the catwalker
      this.pendingReplyActor = nearest.actor;
      this.pendingReplyTimer = 1.5;
    }
  }

  private lerpYaw(actor: RabbitActor, targetYaw: number, speed: number, dt: number): void {
    const diff = Math.atan2(
      Math.sin(targetYaw - actor.doll.root.rotation.y),
      Math.cos(targetYaw - actor.doll.root.rotation.y)
    );
    actor.doll.root.rotation.y += diff * (1 - Math.exp(-speed * dt));
  }

  private cleanupModel(m: ModelState): void {
    m.actor.isInCatwalkEvent = false;
  }

  private cleanupPhotographer(showWrapUpLine: boolean): void {
    if (!this.activePhotographer) return;
    const { actor, mode, shotsTaken } = this.activePhotographer;
    actor.isInCatwalkEvent = false;
    actor.doll.setCameraVisible(false);
    if (showWrapUpLine && shotsTaken > 0) {
      const lines =
        mode === 'wedding'
          ? t().redCarpetCatwalk.weddingPhotoDoneLines
          : t().redCarpetCatwalk.photographerDoneLines;
      actor.dialogueCloud.showTemporaryLine(pickLine(lines), 3.6);
    }
    this.activePhotographer = null;
  }

  private finishShow(): void {
    this.cleanupPhotographer(true);
    this.active = false;
    this.showTimer = 0;
    this.pendingReplyActor = null;
    this.pendingReplyTimer = -1;
    this.cooldownTimer = 26 + Math.random() * 18;
  }
}
