import * as THREE from 'three';
import { t } from '../i18n/translations';
import {
  LAKE_DOCK,
  RIVER_SAMPLES,
  getBigLakeSignedDistance,
  getPondSignedDistance,
  getTerrainHeight,
} from '../world/terrain';
import type { VillageWorld } from '../world/CottageVillage';
import { LakeBoats, seatActorInBoat, type BoatUnit } from './LakeBoats';
import {
  cancelNpcBbq,
  cancelNpcPark,
  cancelNpcPond,
  stepRabbitTowardTarget,
  type RabbitActor,
} from './rabbitFamily';

export type BoatReturnPhase = 'idle' | 'walking' | 'rowing' | 'celebrating';

interface BoatReturnWorker {
  actor: RabbitActor;
  phase: BoatReturnPhase;
  checkTimer: number;
  targetBoat: BoatUnit | null;
  waypoints: Array<{ x: number; z: number }>;
  waypointIdx: number;
  phaseTimer: number;
  walkTimer: number;
  rowTimer: number;
}

const INITIAL_CHECK_DELAY = 12.0;
const WORKER_STAGGER_DELAY = 3.0;
const PATROL_CHECK_INTERVAL = 14.0;
const BUSY_RETRY_INTERVAL = 3.0;
const CELEBRATE_DURATION = 0.85;
const MAX_WALK_DURATION = 46.0;
const MAX_ROW_DURATION = 75.0;
const ROW_SPEED = 4.6;

function pickLine(lines: string[]): string {
  return lines[Math.floor(Math.random() * lines.length)];
}

function getBoatReturnLines(actor: RabbitActor) {
  const boatReturn = t().boatReturn;
  return boatReturn.byRabbit?.[actor.doll.config.id] ?? boatReturn;
}

function nearestRiverSampleIndex(x: number, z: number): number {
  let bestIdx = 0;
  let bestDistSq = Infinity;
  for (let i = 0; i < RIVER_SAMPLES.length; i++) {
    const s = RIVER_SAMPLES[i];
    const dx = x - s.x;
    const dz = z - s.z;
    const dSq = dx * dx + dz * dz;
    if (dSq < bestDistSq) {
      bestDistSq = dSq;
      bestIdx = i;
    }
  }
  return bestIdx;
}

function buildWaterReturnPath(
  startPos: THREE.Vector3,
  boat: BoatUnit
): Array<{ x: number; z: number }> {
  const home = boat.homePos;
  const startInPond = getPondSignedDistance(startPos.x, startPos.z) < 0.8;
  const homeInPond = getPondSignedDistance(home.x, home.z) < 0.8;
  const startInLake = getBigLakeSignedDistance(startPos.x, startPos.z) < 0.8;
  const homeInLake = getBigLakeSignedDistance(home.x, home.z) < 0.8;

  const pts: Array<{ x: number; z: number }> = [];

  if (startInPond && homeInPond) {
    pts.push({ x: home.x, z: home.z });
    return pts;
  }

  if (startInLake && homeInLake) {
    // Avoid clipping the South Lake Dock when crossing from west to east or vice versa
    if (boat.id === 'lake-visitor' && startPos.x < LAKE_DOCK.x + 1.2) {
      pts.push({ x: LAKE_DOCK.x, z: LAKE_DOCK.tipZ - 3.2 });
      pts.push({ x: LAKE_DOCK.x + 2.4, z: LAKE_DOCK.tipZ - 2.4 });
    } else if (boat.id === 'lake-main' && startPos.z > LAKE_DOCK.tipZ - 0.5) {
      pts.push({ x: startPos.x, z: LAKE_DOCK.tipZ - 3.0 });
    }
    pts.push({ x: home.x, z: home.z });
    return pts;
  }

  const startIdx = startInPond
    ? 0
    : startInLake
      ? RIVER_SAMPLES.length - 1
      : nearestRiverSampleIndex(startPos.x, startPos.z);
  const endIdx = homeInPond
    ? 0
    : homeInLake
      ? RIVER_SAMPLES.length - 1
      : nearestRiverSampleIndex(home.x, home.z);

  const step = startIdx <= endIdx ? 2 : -2;
  for (let i = startIdx; step > 0 ? i < endIdx : i > endIdx; i += step) {
    const s = RIVER_SAMPLES[i];
    pts.push({ x: s.x, z: s.z });
  }
  const endSample = RIVER_SAMPLES[endIdx];
  pts.push({ x: endSample.x, z: endSample.z });

  if (boat.id === 'lake-visitor') {
    pts.push({ x: LAKE_DOCK.x + 2.4, z: LAKE_DOCK.tipZ - 2.4 });
  }
  pts.push({ x: home.x, z: home.z });
  return pts;
}

/**
 * Periodic boat-tidying routine for the village crew:
 * 大B (heartie), 大B 2 號 (peachy), and 木咀兔 (clover).
 * Whenever a boat has been left away from its home berth (either the Big Lake dock
 * or the Village Pond), a free crew member trots over, hops in, rows it cleanly back
 * along the waterway to its home spot, and hops out.
 */
export class BoatReturnRoutine {
  private readonly workers: BoatReturnWorker[];
  private readonly workerByActor = new Map<RabbitActor, BoatReturnWorker>();
  private readonly boats: LakeBoats;
  private readonly village: VillageWorld;

  constructor(actors: RabbitActor[], boats: LakeBoats, village: VillageWorld) {
    this.boats = boats;
    this.village = village;
    this.workers = actors.map((actor, idx) => {
      const worker: BoatReturnWorker = {
        actor,
        phase: 'idle',
        checkTimer: INITIAL_CHECK_DELAY + idx * WORKER_STAGGER_DELAY,
        targetBoat: null,
        waypoints: [],
        waypointIdx: 0,
        phaseTimer: 0,
        walkTimer: 0,
        rowTimer: 0,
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

  private cancelWorker(worker: BoatReturnWorker): void {
    if (worker.phase === 'idle') return;
    if (worker.targetBoat) {
      this.boats.releaseReturn(worker.targetBoat, worker.actor, false, this.village.colliders);
      worker.targetBoat = null;
    }
    worker.actor.isOnBoatTrip = false;
    worker.phase = 'idle';
    worker.waypoints = [];
    worker.waypointIdx = 0;
    worker.phaseTimer = 0;
    worker.walkTimer = 0;
    worker.rowTimer = 0;
    worker.checkTimer = Math.max(worker.checkTimer, 6.0);
  }

  public updateSchedule(dt: number, canStart: (actor: RabbitActor) => boolean): void {
    for (const worker of this.workers) {
      if (worker.phase !== 'idle') continue;
      worker.checkTimer -= dt;
      if (worker.checkTimer > 0) continue;

      if (!canStart(worker.actor)) {
        worker.checkTimer = BUSY_RETRY_INTERVAL;
        continue;
      }

      const nextBoat = this.findNearestMisplacedBoat(worker);
      if (!nextBoat) {
        worker.checkTimer = PATROL_CHECK_INTERVAL;
        continue;
      }

      this.dispatchToBoat(worker, nextBoat, true);
    }
  }

  public updateActor(actor: RabbitActor, dt: number, elapsed: number): void {
    const worker = this.workerByActor.get(actor);
    if (!worker || worker.phase === 'idle') return;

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
      actor.isOnHotAirBalloon ||
      actor.isInDojoRaidEvent ||
      actor.indoorRoom !== null ||
      actor.vehicleTransition !== null
    ) {
      this.cancelWorker(worker);
      return;
    }

    const pos = actor.doll.root.position;

    if (worker.phase === 'walking') {
      const boat = worker.targetBoat;
      if (!boat || !this.boats.isBoatStillMisplacedForReturner(boat, actor)) {
        if (boat) {
          this.boats.releaseReturn(boat, actor, false, this.village.colliders);
          worker.targetBoat = null;
        }
        const another = this.findNearestMisplacedBoat(worker);
        if (another) this.dispatchToBoat(worker, another, false);
        else this.finishRound(worker);
        return;
      }

      worker.walkTimer -= dt;
      if (worker.walkTimer <= 0) {
        this.cancelWorker(worker);
        return;
      }

      const bx = boat.root.position.x;
      const bz = boat.root.position.z;
      const dist = Math.hypot(bx - pos.x, bz - pos.z);

      if (dist <= 2.75) {
        actor.velocity.set(0, 0, 0);
        this.boats.setReturnerRowing(boat, actor, true);
        worker.waypoints = buildWaterReturnPath(boat.root.position, boat);
        worker.waypointIdx = 0;
        worker.phase = 'rowing';
        worker.rowTimer = MAX_ROW_DURATION;
        actor.dialogueCloud.showTemporaryLine(pickLine(getBoatReturnLines(actor).rowingLines), 3.4);
        return;
      }

      const moveSpeed = dist > 18 ? 6.0 : 4.8;
      const actualSpeed = stepRabbitTowardTarget(
        actor,
        bx,
        bz,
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
    } else if (worker.phase === 'rowing') {
      const boat = worker.targetBoat;
      if (!boat || boat.returner !== actor || this.boats.activeBoat === boat) {
        this.cancelWorker(worker);
        return;
      }

      worker.rowTimer -= dt;
      if (worker.rowTimer <= 0) {
        // Safety fallback: dock cleanly if somehow timed out
        this.boats.releaseReturn(boat, actor, true, this.village.colliders);
        worker.targetBoat = null;
        this.finishRound(worker);
        return;
      }

      const wp = worker.waypoints[worker.waypointIdx] ?? { x: boat.homePos.x, z: boat.homePos.z };
      const bPos = boat.root.position;
      const dx = wp.x - bPos.x;
      const dz = wp.z - bPos.z;
      const dist = Math.hypot(dx, dz);
      const isFinal = worker.waypointIdx >= worker.waypoints.length - 1;
      const arriveRadius = isFinal ? 0.45 : 0.75;

      if (dist <= arriveRadius) {
        if (!isFinal) {
          worker.waypointIdx++;
        } else {
          this.boats.releaseReturn(boat, actor, true, this.village.colliders);
          worker.targetBoat = null;
          worker.phase = 'celebrating';
          worker.phaseTimer = CELEBRATE_DURATION;
          actor.dialogueCloud.showTemporaryLine(pickLine(getBoatReturnLines(actor).doneLines), 3.4);
          return;
        }
      } else {
        const desiredYaw = Math.atan2(dx, dz);
        const yawDiff = Math.atan2(
          Math.sin(desiredYaw - boat.root.rotation.y),
          Math.cos(desiredYaw - boat.root.rotation.y)
        );
        boat.root.rotation.y += yawDiff * (1 - Math.exp(-6.5 * dt));

        const step = Math.min(dist, ROW_SPEED * dt);
        bPos.x += (dx / dist) * step;
        bPos.z += (dz / dist) * step;
      }

      const pull = boat.stroke(dt, elapsed, 0.85);
      seatActorInBoat(actor, boat.root, pull, dt, elapsed);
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
        const another = this.findNearestMisplacedBoat(worker);
        if (another) {
          this.dispatchToBoat(worker, another, false);
        } else {
          this.finishRound(worker);
        }
      }
    }
  }

  private findNearestMisplacedBoat(worker: BoatReturnWorker): BoatUnit | null {
    const pos = worker.actor.doll.root.position;
    let best: BoatUnit | null = null;
    let bestDistSq = Infinity;
    for (const boat of this.boats.getMisplacedBoats()) {
      const dx = boat.root.position.x - pos.x;
      const dz = boat.root.position.z - pos.z;
      const dSq = dx * dx + dz * dz;
      if (dSq < bestDistSq) {
        bestDistSq = dSq;
        best = boat;
      }
    }
    return best;
  }

  private dispatchToBoat(
    worker: BoatReturnWorker,
    boat: BoatUnit,
    showDispatchLine: boolean
  ): void {
    const actor = worker.actor;
    if (!this.boats.claimForReturn(boat, actor)) return;

    cancelNpcBbq(actor);
    cancelNpcPark(actor);
    cancelNpcPond(actor);
    actor.doll.setRoastingFood(null);
    actor.isOnBoatTrip = true;
    actor.velocity.set(0, 0, 0);

    worker.targetBoat = boat;
    worker.phase = 'walking';
    worker.walkTimer = MAX_WALK_DURATION;
    worker.waypoints = [];
    worker.waypointIdx = 0;

    if (showDispatchLine) {
      actor.dialogueCloud.showTemporaryLine(pickLine(getBoatReturnLines(actor).dispatchLines), 3.6);
    }
  }

  private finishRound(worker: BoatReturnWorker): void {
    worker.actor.isOnBoatTrip = false;
    worker.phase = 'idle';
    worker.targetBoat = null;
    worker.waypoints = [];
    worker.waypointIdx = 0;
    worker.phaseTimer = 0;
    worker.walkTimer = 0;
    worker.rowTimer = 0;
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
