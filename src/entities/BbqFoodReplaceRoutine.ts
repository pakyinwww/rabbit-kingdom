import * as THREE from 'three';
import { t } from '../i18n/translations';
import { getTerrainHeight } from '../world/terrain';
import { type VillageWorld } from '../world/CottageVillage';
import {
  cancelNpcBbq,
  cancelNpcPark,
  cancelNpcPond,
  stepRabbitTowardTarget,
  type RabbitActor,
} from './rabbitFamily';

export type BbqReplacePhase = 'idle' | 'walking' | 'replacing' | 'celebrating';

const REACT_DELAY = 1.6;
const BUSY_RETRY_INTERVAL = 2.5;
const REPLACE_DURATION = 3.4;
const CELEBRATE_DURATION = 1.2;
const MAX_WALK_DURATION = 36.0;
const BBQ_STAND_DIST = 1.48;

function pickLine(lines: string[]): string {
  return lines[Math.floor(Math.random() * lines.length)];
}

/**
 * Autonomous BBQ grill care routine for 木咀兔 (clover).
 * Whenever the BBQ fire flares up and chars the food on top of the grill,
 * 木咀兔 notices, carries a fresh wooden tray of corn, sausages, and carrot over
 * to the firepit, clears away the burnt food, and sets down fresh ingredients.
 */
export class BbqFoodReplaceRoutine {
  private readonly actor: RabbitActor | null;
  private readonly village: VillageWorld;
  private phase: BbqReplacePhase = 'idle';
  private checkTimer = REACT_DELAY;
  private phaseTimer = 0;
  private walkTimer = 0;
  private readonly standTarget = new THREE.Vector3();

  constructor(actor: RabbitActor | null, village: VillageWorld) {
    this.actor = actor;
    this.village = village;
  }

  public isActive(): boolean {
    return this.phase !== 'idle';
  }

  public isActiveFor(actor: RabbitActor): boolean {
    return this.actor === actor && this.phase !== 'idle';
  }

  /** Cleanly aborts an in-progress BBQ food replacement. */
  public cancel(actor?: RabbitActor): void {
    if (!this.actor || this.phase === 'idle') return;
    if (actor && actor !== this.actor) return;

    if (this.phase === 'replacing') {
      this.village.bbqGrill.cancelReplace();
    }
    this.actor.isReplacingBbqFood = false;
    this.actor.doll.setBbqTrayVisible(false);
    this.phase = 'idle';
    this.phaseTimer = 0;
    this.walkTimer = 0;
    this.checkTimer = BUSY_RETRY_INTERVAL;
  }

  /** Checks whether the BBQ grill food is burnt and dispatches 木咀兔 when free. */
  public updateSchedule(dt: number, canStart: (actor: RabbitActor) => boolean): void {
    if (!this.actor || this.phase !== 'idle') return;

    if (this.village.bbqGrill.state !== 'burnt') {
      this.checkTimer = REACT_DELAY;
      return;
    }

    this.checkTimer -= dt;
    if (this.checkTimer > 0) return;

    if (!canStart(this.actor)) {
      this.checkTimer = BUSY_RETRY_INTERVAL;
      return;
    }

    this.dispatch();
  }

  /** Drives 木咀兔 while walking to the BBQ grill, swapping burnt food, and celebrating. */
  public updateActor(actor: RabbitActor, dt: number, elapsed: number): void {
    if (actor !== this.actor || this.phase === 'idle') return;

    if (
      actor.knockedDownTimer > 0 ||
      actor.talkingToPlayer ||
      actor.giftingWithPlayer ||
      actor.giftReactionTimer > 0 ||
      actor.photoPoseActive ||
      actor.isNpcDriving ||
      actor.isNpcBiking ||
      actor.isOnBus ||
      actor.isOnFerrisWheel ||
      actor.vehicleTransition !== null
    ) {
      this.cancel(actor);
      return;
    }

    const pos = actor.doll.root.position;
    const bbqSpot = this.village.bbqSpot;

    if (this.phase === 'walking') {
      if (this.village.bbqGrill.state !== 'burnt') {
        this.finish();
        return;
      }

      this.walkTimer -= dt;
      if (this.walkTimer <= 0) {
        this.cancel(actor);
        return;
      }

      const dx = this.standTarget.x - pos.x;
      const dz = this.standTarget.z - pos.z;
      const dist = Math.hypot(dx, dz);
      const distToBbq = Math.hypot(bbqSpot.x - pos.x, bbqSpot.z - pos.z);

      if (dist <= 0.38 || distToBbq <= 1.75) {
        actor.velocity.set(0, 0, 0);
        if (!this.village.bbqGrill.startReplace()) {
          this.finish();
          return;
        }
        this.phase = 'replacing';
        this.phaseTimer = 0;
        actor.dialogueCloud.showTemporaryLine(pickLine(t().bbqReplace.replacingLines), 3.2);
        return;
      }

      const moveSpeed = dist > 16 ? 5.8 : 4.6;
      const actualSpeed = stepRabbitTowardTarget(
        actor,
        this.standTarget.x,
        this.standTarget.z,
        moveSpeed,
        dt,
        10,
        this.village.colliders,
        0.38
      );

      const justLanded = this.stepGrounding(actor, dt);
      actor.doll.updateAnimation({
        dt,
        elapsed,
        speed: actualSpeed,
        maxSpeed: 4.5,
        verticalVelocity: actor.verticalVelocity,
        isGrounded: actor.isGrounded,
        justLanded,
      });
    } else if (this.phase === 'replacing') {
      if (this.village.bbqGrill.state !== 'replacing') {
        this.finish();
        return;
      }

      const dx = bbqSpot.x - pos.x;
      const dz = bbqSpot.z - pos.z;
      if (Math.hypot(dx, dz) > 0.05) {
        const faceYaw = Math.atan2(dx, dz);
        const yawDiff = Math.atan2(
          Math.sin(faceYaw - actor.doll.root.rotation.y),
          Math.cos(faceYaw - actor.doll.root.rotation.y)
        );
        actor.doll.root.rotation.y += yawDiff * (1 - Math.exp(-12 * dt));
      }

      this.phaseTimer += dt;
      const progress = THREE.MathUtils.clamp(this.phaseTimer / REPLACE_DURATION, 0, 1);
      this.village.bbqGrill.setReplaceProgress(progress);

      // Once fresh ingredients are placed onto the grill grate, hide the carried tray
      if (progress >= 0.56) {
        actor.doll.setBbqTrayVisible(false);
      }

      const justLanded = this.stepGrounding(actor, dt);
      actor.doll.updateAnimation({
        dt,
        elapsed,
        speed: 0,
        maxSpeed: 4.5,
        verticalVelocity: actor.verticalVelocity,
        isGrounded: actor.isGrounded,
        justLanded,
        repairing: true,
        expression: 'happy',
      });

      if (progress >= 1) {
        this.village.bbqGrill.completeReplace();
        this.phase = 'celebrating';
        this.phaseTimer = CELEBRATE_DURATION;
        actor.dialogueCloud.showTemporaryLine(pickLine(t().bbqReplace.doneLines), 3.6);
      }
    } else if (this.phase === 'celebrating') {
      this.phaseTimer -= dt;
      const justLanded = this.stepGrounding(actor, dt);
      actor.doll.updateAnimation({
        dt,
        elapsed,
        speed: 0,
        maxSpeed: 4.5,
        verticalVelocity: actor.verticalVelocity,
        isGrounded: actor.isGrounded,
        justLanded,
        expression: 'happy',
      });

      if (this.phaseTimer <= 0) {
        this.finish();
      }
    }
  }

  private dispatch(): void {
    const actor = this.actor;
    if (!actor) return;

    cancelNpcBbq(actor);
    cancelNpcPark(actor);
    cancelNpcPond(actor);
    actor.doll.setRoastingFood(null);
    actor.doll.setWrenchVisible(false);
    actor.doll.setBbqTrayVisible(true);
    actor.isReplacingBbqFood = true;
    actor.velocity.set(0, 0, 0);

    const pos = actor.doll.root.position;
    const bbqSpot = this.village.bbqSpot;
    const ax = pos.x - bbqSpot.x;
    const az = pos.z - bbqSpot.z;
    const aLen = Math.hypot(ax, az);
    const nx = aLen > 1e-3 ? ax / aLen : 0;
    const nz = aLen > 1e-3 ? az / aLen : 1;
    const sx = bbqSpot.x + nx * BBQ_STAND_DIST;
    const sz = bbqSpot.z + nz * BBQ_STAND_DIST;
    this.standTarget.set(sx, getTerrainHeight(sx, sz), sz);

    this.phase = 'walking';
    this.walkTimer = MAX_WALK_DURATION;
    this.phaseTimer = 0;

    actor.dialogueCloud.showTemporaryLine(pickLine(t().bbqReplace.dispatchLines), 3.8);
  }

  private finish(): void {
    if (this.actor) {
      this.actor.isReplacingBbqFood = false;
      this.actor.doll.setBbqTrayVisible(false);
    }
    this.phase = 'idle';
    this.phaseTimer = 0;
    this.walkTimer = 0;
    this.checkTimer = REACT_DELAY;
  }

  private stepGrounding(actor: RabbitActor, dt: number): boolean {
    const pos = actor.doll.root.position;
    const groundY = getTerrainHeight(pos.x, pos.z);
    let justLanded = false;
    if (!actor.isGrounded || actor.verticalVelocity > 0 || pos.y > groundY + 0.005) {
      actor.verticalVelocity -= 22 * dt;
      pos.y += actor.verticalVelocity * dt;
      if (pos.y <= groundY) {
        pos.y = groundY;
        actor.verticalVelocity = 0;
        actor.isGrounded = true;
        justLanded = true;
      }
    } else {
      pos.y = groundY;
    }
    return justLanded;
  }
}
