import * as THREE from 'three';
import { t } from '../i18n/translations';
import { getTerrainHeight } from '../world/terrain';
import { resolveCircleCollisions, type BreakableLampPost, type VillageWorld } from '../world/CottageVillage';
import { cancelNpcBbq, cancelNpcPark, cancelNpcPond, type RabbitActor } from './rabbitFamily';

export type LampRepairPhase = 'idle' | 'walking' | 'repairing' | 'celebrating';

const INITIAL_CHECK_DELAY = 10.0;
const PATROL_CHECK_INTERVAL = 16.0;
const BUSY_RETRY_INTERVAL = 3.0;
const REPAIR_DURATION = 3.2;
const CELEBRATE_DURATION = 0.85;
const MAX_WALK_DURATION = 34.0;

function pickLine(lines: string[]): string {
  return lines[Math.floor(Math.random() * lines.length)];
}

/**
 * Periodic lamppost maintenance routine for 大B (heartie).
 * Checks on a schedule for any snapped lampposts, trots over with a 3D wrench,
 * tightens/lifts them back upright, and continues until every broken lamp is fixed.
 */
export class LampRepairRoutine {
  public phase: LampRepairPhase = 'idle';
  private readonly actor: RabbitActor | null;
  private readonly village: VillageWorld;

  private checkTimer = INITIAL_CHECK_DELAY;
  private targetLampId = -1;
  private phaseTimer = 0;
  private walkTimer = 0;
  private stuckTimer = 0;
  private avoidSide = 1;
  private readonly standTarget = new THREE.Vector3();

  constructor(actor: RabbitActor | null, village: VillageWorld) {
    this.actor = actor;
    this.village = village;
  }

  public isActive(): boolean {
    return this.phase !== 'idle';
  }

  public isActiveFor(actor: RabbitActor): boolean {
    return this.phase !== 'idle' && this.actor === actor;
  }

  /** Cleanly aborts an in-progress repair (e.g. player switches to 大B, talks, or takes a photo). */
  public cancel(): void {
    if (this.phase === 'idle') return;
    if (this.targetLampId >= 0) {
      this.village.cancelRepairLampPost(this.targetLampId);
    }
    if (this.actor) {
      this.actor.isRepairingLamp = false;
      this.actor.doll.setWrenchVisible(false);
    }
    this.phase = 'idle';
    this.targetLampId = -1;
    this.phaseTimer = 0;
    this.walkTimer = 0;
    this.stuckTimer = 0;
    this.checkTimer = Math.max(this.checkTimer, 6.0);
  }

  /** Advances the periodic patrol timer when 大B is idle. */
  public updateSchedule(dt: number, canStart: boolean): void {
    if (this.phase !== 'idle' || !this.actor) return;
    this.checkTimer -= dt;
    if (this.checkTimer > 0) return;

    if (!canStart) {
      this.checkTimer = BUSY_RETRY_INTERVAL;
      return;
    }

    const nextLamp = this.findNearestBrokenLamp();
    if (!nextLamp) {
      this.checkTimer = PATROL_CHECK_INTERVAL;
      return;
    }

    this.dispatchToLamp(nextLamp, true);
  }

  /** Moves and animates 大B while actively walking to or repairing a broken lamppost. */
  public updateActor(dt: number, elapsed: number): void {
    const actor = this.actor;
    if (!actor || this.phase === 'idle') return;

    if (
      actor.knockedDownTimer > 0 ||
      actor.talkingToPlayer ||
      actor.photoPoseActive ||
      actor.isNpcDriving ||
      actor.isNpcBiking ||
      actor.isOnBus ||
      actor.vehicleTransition !== null
    ) {
      this.cancel();
      return;
    }

    const pos = actor.doll.root.position;

    if (this.phase === 'walking') {
      const lamp = this.village.lampPosts[this.targetLampId];
      if (!lamp || lamp.state !== 'broken') {
        const another = this.findNearestBrokenLamp();
        if (another) {
          this.dispatchToLamp(another, false);
        } else {
          this.finishRound();
        }
        return;
      }

      this.walkTimer -= dt;
      if (this.walkTimer <= 0) {
        this.cancel();
        return;
      }

      const dx = this.standTarget.x - pos.x;
      const dz = this.standTarget.z - pos.z;
      const dist = Math.hypot(dx, dz);
      const distToLamp = Math.hypot(lamp.x - pos.x, lamp.z - pos.z);

      if (dist <= 0.35 || distToLamp <= lamp.radius + 1.05) {
        actor.velocity.set(0, 0, 0);
        if (!this.village.startRepairLampPost(lamp.id)) {
          this.finishRound();
          return;
        }
        this.phase = 'repairing';
        this.phaseTimer = 0;
        actor.dialogueCloud.showTemporaryLine(pickLine(t().lampRepair.fixingLines), 3.0);
        return;
      }

      const moveSpeed = dist > 18 ? 6.0 : 4.8;
      let dirX = dx / Math.max(dist, 1e-4);
      let dirZ = dz / Math.max(dist, 1e-4);

      // Gentle sidestep around cottages/trees if progress stalls
      if (this.stuckTimer > 0.45) {
        const perpX = -dirZ * this.avoidSide;
        const perpZ = dirX * this.avoidSide;
        const blend = 0.65;
        const bx = dirX * (1 - blend) + perpX * blend;
        const bz = dirZ * (1 - blend) + perpZ * blend;
        const bLen = Math.hypot(bx, bz);
        if (bLen > 1e-4) {
          dirX = bx / bLen;
          dirZ = bz / bLen;
        }
      }

      const prevX = pos.x;
      const prevZ = pos.z;
      const step = Math.min(dist, moveSpeed * dt);
      pos.x += dirX * step;
      pos.z += dirZ * step;
      resolveCircleCollisions(pos, 0.38, this.village.colliders);

      const moved = Math.hypot(pos.x - prevX, pos.z - prevZ);
      if (moved < step * 0.25) {
        this.stuckTimer += dt;
        if (this.stuckTimer > 2.2) {
          this.avoidSide *= -1;
          this.stuckTimer = 0.5;
        }
      } else {
        this.stuckTimer = Math.max(0, this.stuckTimer - dt * 1.5);
      }

      const moveYaw = Math.atan2(dirX, dirZ);
      const yawDiff = Math.atan2(
        Math.sin(moveYaw - actor.doll.root.rotation.y),
        Math.cos(moveYaw - actor.doll.root.rotation.y)
      );
      actor.doll.root.rotation.y += yawDiff * (1 - Math.exp(-10 * dt));

      const justLanded = this.stepGrounding(actor, dt);
      actor.doll.updateAnimation({
        dt,
        elapsed,
        speed: moved / Math.max(dt, 1e-4),
        maxSpeed: 4.5,
        verticalVelocity: actor.verticalVelocity,
        isGrounded: actor.isGrounded,
        justLanded,
      });
    } else if (this.phase === 'repairing') {
      const lamp = this.village.lampPosts[this.targetLampId];
      if (!lamp || lamp.state !== 'repairing') {
        this.finishRound();
        return;
      }

      const dx = lamp.x - pos.x;
      const dz = lamp.z - pos.z;
      if (Math.hypot(dx, dz) > 0.05) {
        const faceYaw = Math.atan2(dx, dz);
        const yawDiff = Math.atan2(
          Math.sin(faceYaw - actor.doll.root.rotation.y),
          Math.cos(faceYaw - actor.doll.root.rotation.y)
        );
        actor.doll.root.rotation.y += yawDiff * (1 - Math.exp(-12 * dt));
      }

      this.phaseTimer += dt;
      const progress = THREE.MathUtils.clamp(this.phaseTimer / REPAIR_DURATION, 0, 1);
      this.village.setLampRepairProgress(lamp.id, progress);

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
        this.village.completeRepairLampPost(lamp.id);
        this.targetLampId = -1;
        this.phase = 'celebrating';
        this.phaseTimer = CELEBRATE_DURATION;
        actor.dialogueCloud.showTemporaryLine(pickLine(t().lampRepair.doneLines), 3.4);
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
        const nextLamp = this.findNearestBrokenLamp();
        if (nextLamp) {
          this.dispatchToLamp(nextLamp, false);
        } else {
          this.finishRound();
        }
      }
    }
  }

  private findNearestBrokenLamp(): BreakableLampPost | null {
    if (!this.actor) return null;
    const pos = this.actor.doll.root.position;
    let best: BreakableLampPost | null = null;
    let bestDistSq = Infinity;
    for (const lamp of this.village.lampPosts) {
      if (lamp.state !== 'broken') continue;
      const dx = lamp.x - pos.x;
      const dz = lamp.z - pos.z;
      const dSq = dx * dx + dz * dz;
      if (dSq < bestDistSq) {
        bestDistSq = dSq;
        best = lamp;
      }
    }
    return best;
  }

  private dispatchToLamp(lamp: BreakableLampPost, showDispatchLine: boolean): void {
    const actor = this.actor;
    if (!actor) return;

    cancelNpcBbq(actor);
    cancelNpcPark(actor);
    cancelNpcPond(actor);
    actor.doll.setRoastingFood(null);
    actor.isRepairingLamp = true;
    actor.doll.setWrenchVisible(true);
    actor.velocity.set(0, 0, 0);

    const pos = actor.doll.root.position;
    const ax = pos.x - lamp.x;
    const az = pos.z - lamp.z;
    const aLen = Math.hypot(ax, az);
    const nx = aLen > 1e-3 ? ax / aLen : 0;
    const nz = aLen > 1e-3 ? az / aLen : 1;
    const standDist = lamp.radius + 0.72;
    const sx = lamp.x + nx * standDist;
    const sz = lamp.z + nz * standDist;
    this.standTarget.set(sx, getTerrainHeight(sx, sz), sz);

    this.targetLampId = lamp.id;
    this.phase = 'walking';
    this.walkTimer = MAX_WALK_DURATION;
    this.stuckTimer = 0;
    this.avoidSide = Math.random() < 0.5 ? 1 : -1;

    if (showDispatchLine) {
      actor.dialogueCloud.showTemporaryLine(pickLine(t().lampRepair.dispatchLines), 3.6);
    }
  }

  private finishRound(): void {
    if (this.actor) {
      this.actor.isRepairingLamp = false;
      this.actor.doll.setWrenchVisible(false);
    }
    this.phase = 'idle';
    this.targetLampId = -1;
    this.phaseTimer = 0;
    this.walkTimer = 0;
    this.stuckTimer = 0;
    this.checkTimer = PATROL_CHECK_INTERVAL;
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
