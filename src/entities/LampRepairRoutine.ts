import * as THREE from 'three';
import { t } from '../i18n/translations';
import { getTerrainHeight } from '../world/terrain';
import { resolveCircleCollisions, type BreakableLampPost, type VillageWorld } from '../world/CottageVillage';
import { cancelNpcBbq, cancelNpcPark, cancelNpcPond, type RabbitActor } from './rabbitFamily';

export type LampRepairPhase = 'idle' | 'walking' | 'repairing' | 'celebrating';

interface LampRepairWorker {
  actor: RabbitActor;
  phase: LampRepairPhase;
  checkTimer: number;
  targetLampId: number;
  phaseTimer: number;
  walkTimer: number;
  stuckTimer: number;
  avoidSide: number;
  standTarget: THREE.Vector3;
}

const INITIAL_CHECK_DELAY = 10.0;
const WORKER_STAGGER_DELAY = 2.5;
const PATROL_CHECK_INTERVAL = 16.0;
const BUSY_RETRY_INTERVAL = 3.0;
const REPAIR_DURATION = 3.2;
const CELEBRATE_DURATION = 0.85;
const MAX_WALK_DURATION = 34.0;

function pickLine(lines: string[]): string {
  return lines[Math.floor(Math.random() * lines.length)];
}

function getRepairLines(actor: RabbitActor) {
  const lampRepair = t().lampRepair;
  return lampRepair.byRabbit?.[actor.doll.config.id] ?? lampRepair;
}

/**
 * Periodic lamppost maintenance routine for the village repair crew
 * (大B / heartie, 木咀兔 / clover, and 大B 2 號 / peachy).
 * Each free crew member checks on a schedule for unclaimed snapped lampposts,
 * trots over with a 3D wrench, tightens/lifts them back upright, and continues
 * until every broken lamp is fixed.
 */
export class LampRepairRoutine {
  private readonly workers: LampRepairWorker[];
  private readonly workerByActor = new Map<RabbitActor, LampRepairWorker>();
  private readonly village: VillageWorld;

  constructor(actors: RabbitActor[], village: VillageWorld) {
    this.village = village;
    this.workers = actors.map((actor, idx) => {
      const worker: LampRepairWorker = {
        actor,
        phase: 'idle',
        checkTimer: INITIAL_CHECK_DELAY + idx * WORKER_STAGGER_DELAY,
        targetLampId: -1,
        phaseTimer: 0,
        walkTimer: 0,
        stuckTimer: 0,
        avoidSide: 1,
        standTarget: new THREE.Vector3(),
      };
      this.workerByActor.set(actor, worker);
      return worker;
    });
  }

  public isActive(): boolean {
    return this.workers.some((w) => w.phase !== 'idle');
  }

  public isActiveFor(actor: RabbitActor): boolean {
    const worker = this.workerByActor.get(actor);
    return Boolean(worker && worker.phase !== 'idle');
  }

  /** Cleanly aborts an in-progress repair for one actor (or all actors if omitted). */
  public cancel(actor?: RabbitActor): void {
    if (actor) {
      const worker = this.workerByActor.get(actor);
      if (worker) this.cancelWorker(worker);
      return;
    }
    for (const worker of this.workers) {
      this.cancelWorker(worker);
    }
  }

  private cancelWorker(worker: LampRepairWorker): void {
    if (worker.phase === 'idle') return;
    if (worker.targetLampId >= 0) {
      this.village.cancelRepairLampPost(worker.targetLampId);
    }
    worker.actor.isRepairingLamp = false;
    worker.actor.doll.setWrenchVisible(false);
    worker.phase = 'idle';
    worker.targetLampId = -1;
    worker.phaseTimer = 0;
    worker.walkTimer = 0;
    worker.stuckTimer = 0;
    worker.checkTimer = Math.max(worker.checkTimer, 6.0);
  }

  /** Advances the periodic patrol timers for each idle crew member. */
  public updateSchedule(dt: number, canStart: (actor: RabbitActor) => boolean): void {
    for (const worker of this.workers) {
      if (worker.phase !== 'idle') continue;
      worker.checkTimer -= dt;
      if (worker.checkTimer > 0) continue;

      if (!canStart(worker.actor)) {
        worker.checkTimer = BUSY_RETRY_INTERVAL;
        continue;
      }

      const nextLamp = this.findNearestBrokenLamp(worker);
      if (!nextLamp) {
        worker.checkTimer = PATROL_CHECK_INTERVAL;
        continue;
      }

      this.dispatchToLamp(worker, nextLamp, true);
    }
  }

  /** Moves and animates a crew member while actively walking to or repairing a broken lamppost. */
  public updateActor(actor: RabbitActor, dt: number, elapsed: number): void {
    const worker = this.workerByActor.get(actor);
    if (!worker || worker.phase === 'idle') return;

    if (
      actor.knockedDownTimer > 0 ||
      actor.talkingToPlayer ||
      actor.photoPoseActive ||
      actor.isNpcDriving ||
      actor.isNpcBiking ||
      actor.isOnBus ||
      actor.vehicleTransition !== null
    ) {
      this.cancelWorker(worker);
      return;
    }

    const pos = actor.doll.root.position;

    if (worker.phase === 'walking') {
      const lamp = this.village.lampPosts[worker.targetLampId];
      if (!lamp || lamp.state !== 'broken') {
        const another = this.findNearestBrokenLamp(worker);
        if (another) {
          this.dispatchToLamp(worker, another, false);
        } else {
          this.finishRound(worker);
        }
        return;
      }

      worker.walkTimer -= dt;
      if (worker.walkTimer <= 0) {
        this.cancelWorker(worker);
        return;
      }

      const dx = worker.standTarget.x - pos.x;
      const dz = worker.standTarget.z - pos.z;
      const dist = Math.hypot(dx, dz);
      const distToLamp = Math.hypot(lamp.x - pos.x, lamp.z - pos.z);

      if (dist <= 0.35 || distToLamp <= lamp.radius + 1.05) {
        actor.velocity.set(0, 0, 0);
        if (!this.village.startRepairLampPost(lamp.id)) {
          const another = this.findNearestBrokenLamp(worker);
          if (another) {
            this.dispatchToLamp(worker, another, false);
          } else {
            this.finishRound(worker);
          }
          return;
        }
        worker.phase = 'repairing';
        worker.phaseTimer = 0;
        actor.dialogueCloud.showTemporaryLine(pickLine(getRepairLines(actor).fixingLines), 3.0);
        return;
      }

      const moveSpeed = dist > 18 ? 6.0 : 4.8;
      let dirX = dx / Math.max(dist, 1e-4);
      let dirZ = dz / Math.max(dist, 1e-4);

      // Gentle sidestep around cottages/trees if progress stalls
      if (worker.stuckTimer > 0.45) {
        const perpX = -dirZ * worker.avoidSide;
        const perpZ = dirX * worker.avoidSide;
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
        worker.stuckTimer += dt;
        if (worker.stuckTimer > 2.2) {
          worker.avoidSide *= -1;
          worker.stuckTimer = 0.5;
        }
      } else {
        worker.stuckTimer = Math.max(0, worker.stuckTimer - dt * 1.5);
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
    } else if (worker.phase === 'repairing') {
      const lamp = this.village.lampPosts[worker.targetLampId];
      if (!lamp || lamp.state !== 'repairing') {
        this.finishRound(worker);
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

      worker.phaseTimer += dt;
      const progress = THREE.MathUtils.clamp(worker.phaseTimer / REPAIR_DURATION, 0, 1);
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
        worker.targetLampId = -1;
        worker.phase = 'celebrating';
        worker.phaseTimer = CELEBRATE_DURATION;
        actor.dialogueCloud.showTemporaryLine(pickLine(getRepairLines(actor).doneLines), 3.4);
      }
    } else if (worker.phase === 'celebrating') {
      worker.phaseTimer -= dt;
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

      if (worker.phaseTimer <= 0) {
        const nextLamp = this.findNearestBrokenLamp(worker);
        if (nextLamp) {
          this.dispatchToLamp(worker, nextLamp, false);
        } else {
          this.finishRound(worker);
        }
      }
    }
  }

  private isLampClaimed(lampId: number, excludeWorker: LampRepairWorker): boolean {
    for (const other of this.workers) {
      if (other !== excludeWorker && other.phase !== 'idle' && other.targetLampId === lampId) {
        return true;
      }
    }
    return false;
  }

  private findNearestBrokenLamp(worker: LampRepairWorker): BreakableLampPost | null {
    const pos = worker.actor.doll.root.position;
    let best: BreakableLampPost | null = null;
    let bestDistSq = Infinity;
    for (const lamp of this.village.lampPosts) {
      if (lamp.state !== 'broken') continue;
      if (this.isLampClaimed(lamp.id, worker)) continue;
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

  private dispatchToLamp(
    worker: LampRepairWorker,
    lamp: BreakableLampPost,
    showDispatchLine: boolean
  ): void {
    const actor = worker.actor;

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
    worker.standTarget.set(sx, getTerrainHeight(sx, sz), sz);

    worker.targetLampId = lamp.id;
    worker.phase = 'walking';
    worker.walkTimer = MAX_WALK_DURATION;
    worker.stuckTimer = 0;
    worker.avoidSide = Math.random() < 0.5 ? 1 : -1;

    if (showDispatchLine) {
      actor.dialogueCloud.showTemporaryLine(pickLine(getRepairLines(actor).dispatchLines), 3.6);
    }
  }

  private finishRound(worker: LampRepairWorker): void {
    worker.actor.isRepairingLamp = false;
    worker.actor.doll.setWrenchVisible(false);
    worker.phase = 'idle';
    worker.targetLampId = -1;
    worker.phaseTimer = 0;
    worker.walkTimer = 0;
    worker.stuckTimer = 0;
    worker.checkTimer = PATROL_CHECK_INTERVAL;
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
