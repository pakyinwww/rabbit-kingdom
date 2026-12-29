import * as THREE from 'three';
import { lerpYaw } from '../utils/angles';
import { AURORA_IGLOO_SPOTS, LAKE_DOCK, getTerrainHeight } from '../world/terrain';
import {
  getBalloonFieldFloorHeight,
  resolveBalloonPadExclusion,
  steerAroundBalloonPads,
} from '../world/HotAirBalloonField';
import type { CircleCollider } from '../world/CottageVillage';
import type { CozyLamborghini } from './CozyLamborghini';
import { stepAgentTowardTarget, type AgentNavState } from './rabbitFamily';

export type FounderId = 'wang' | 'leung';

/**
 * Single source of truth for where a founder physically is and what vehicle/furniture
 * they are currently attached to. Never guess mount state from scattered booleans!
 */
export type FounderMountState =
  | { kind: 'ground' }
  | { kind: 'lambo'; seat: 'driver' | 'passenger' }
  | { kind: 'boat'; seat: 'rower' | 'passenger' }
  | { kind: 'balloon'; balloonIndex: number; seatIndex: number }
  | { kind: 'iglooBed'; bedIndex: number };

export type FounderOwner = 'director' | 'patrol' | 'snowPiano' | 'none';

export function sampleFounderGroundY(x: number, z: number): number {
  const terrainY = getTerrainHeight(x, z);
  const apronY = getBalloonFieldFloorHeight(x, z);
  return Number.isFinite(apronY) ? Math.max(terrainY, apronY) : terrainY;
}

export const lerpFounderYaw = lerpYaw;

/**
 * Encapsulates one founder's physical state (mount, ownership, obstacle-avoiding navigation)
 * so 王柏然 and 梁敏嬋 can operate independently in Solo mode or together in Couple mode
 * without ever accidentally teleporting or clobbering each other's state.
 */
export class FounderAgent {
  public readonly id: FounderId;
  public readonly root: THREE.Group;
  public mount: FounderMountState = { kind: 'ground' };
  public owner: FounderOwner = 'director';
  public readonly nav: AgentNavState = { avoidSide: 0, avoidTimer: 0, navStuckTimer: 0 };
  public moveSpeed = 0;

  constructor(id: FounderId, root: THREE.Group) {
    this.id = id;
    this.root = root;
  }

  public resetNav(): void {
    this.nav.avoidSide = 0;
    this.nav.avoidTimer = 0;
    this.nav.navStuckTimer = 0;
  }

  public isOnGround(): boolean {
    return this.mount.kind === 'ground';
  }

  public isInLambo(): boolean {
    return this.mount.kind === 'lambo';
  }

  public isInBoat(): boolean {
    return this.mount.kind === 'boat';
  }

  public isInBalloon(): boolean {
    return this.mount.kind === 'balloon';
  }

  public isInIgloo(): boolean {
    return this.mount.kind === 'iglooBed';
  }

  /**
   * True when this agent can safely hand off to an external event (e.g. Patrol)
   * without teleporting out of mid-air or mid-lake.
   */
  public canInterruptForExternalEvent(): boolean {
    return this.mount.kind === 'ground' || this.mount.kind === 'lambo';
  }

  public setMount(mount: FounderMountState): void {
    this.mount = mount;
  }

  /**
   * Cleanly dismounts ONLY THIS AGENT onto solid ground based on its own `mount` state.
   * Never touches the other founder!
   */
  public dismountToGround(lambo?: CozyLamborghini): void {
    const prev = this.mount;
    this.mount = { kind: 'ground' };

    if (prev.kind === 'boat') {
      const dockY = sampleFounderGroundY(LAKE_DOCK.x, LAKE_DOCK.bankZ);
      const sideOffset = prev.seat === 'rower' ? -0.55 : 0.55;
      this.root.position.set(LAKE_DOCK.x + sideOffset, dockY, LAKE_DOCK.bankZ);
    } else if (prev.kind === 'lambo' && lambo) {
      const cPos = lambo.root.position;
      const yaw = lambo.root.rotation.y;
      const leftX = Math.cos(yaw);
      const leftZ = -Math.sin(yaw);
      const side = prev.seat === 'driver' ? 1 : -1;
      const x = cPos.x + leftX * side * 1.55;
      const z = cPos.z + leftZ * side * 1.55;
      this.root.position.set(x, sampleFounderGroundY(x, z), z);
    } else if (prev.kind === 'iglooBed') {
      const spot = AURORA_IGLOO_SPOTS[prev.bedIndex] ?? AURORA_IGLOO_SPOTS[0];
      if (spot) {
        const sin = Math.sin(spot.rotY);
        const cos = Math.cos(spot.rotY);
        const side = this.id === 'wang' ? -0.55 : 0.55;
        const x = spot.x + 5.2 * sin + cos * side;
        const z = spot.z + 5.2 * cos - sin * side;
        this.root.position.set(x, sampleFounderGroundY(x, z), z);
        this.root.rotation.y = spot.rotY;
      } else {
        const p = this.root.position;
        p.y = sampleFounderGroundY(p.x, p.z);
      }
    } else {
      const p = this.root.position;
      p.y = sampleFounderGroundY(p.x, p.z);
    }

    this.root.rotation.x = 0;
    this.root.rotation.z = 0;
    this.moveSpeed = 0;
    this.resetNav();
  }

  /** Keeps this agent grounded on terrain/apron with upright pitch & roll. */
  public groundOnTerrain(): void {
    const p = this.root.position;
    p.y = sampleFounderGroundY(p.x, p.z);
    this.root.rotation.x = 0;
    this.root.rotation.z = 0;
  }

  /**
   * Unified ground locomotion: smoothly walks this agent toward (tx, tz),
   * steering around village colliders and balloon launch pads.
   */
  public walkToward(
    tx: number,
    tz: number,
    speed: number,
    stopDist: number,
    dt: number,
    colliders: CircleCollider[],
    turnRate = 8.5,
    excludeBalloonPads = true
  ): { arrived: boolean; actualSpeed: number } {
    const goalDx = tx - this.root.position.x;
    const goalDz = tz - this.root.position.z;
    const goalDist = Math.hypot(goalDx, goalDz);
    if (goalDist <= stopDist) {
      if (excludeBalloonPads) {
        resolveBalloonPadExclusion(this.root.position, 0.45);
      }
      this.root.position.y = sampleFounderGroundY(this.root.position.x, this.root.position.z);
      this.moveSpeed = 0;
      return { arrived: true, actualSpeed: 0 };
    }

    if (colliders.length > 0) {
      const actualSpeed = stepAgentTowardTarget(
        this.root,
        this.nav,
        tx,
        tz,
        speed,
        dt,
        turnRate,
        colliders,
        0.45,
        excludeBalloonPads
      );
      this.root.position.y = sampleFounderGroundY(this.root.position.x, this.root.position.z);
      this.moveSpeed = actualSpeed;
      const remDist = Math.hypot(tx - this.root.position.x, tz - this.root.position.z);
      return { arrived: remDist <= stopDist + 0.08, actualSpeed };
    }

    const steer = excludeBalloonPads
      ? steerAroundBalloonPads(this.root.position.x, this.root.position.z, tx, tz, 0.45)
      : { x: tx, z: tz };
    const dx = steer.x - this.root.position.x;
    const dz = steer.z - this.root.position.z;
    const dist = Math.hypot(dx, dz) || 1;
    const step = Math.min(goalDist - stopDist, speed * dt);
    this.root.position.x += (dx / dist) * step;
    this.root.position.z += (dz / dist) * step;
    if (excludeBalloonPads) {
      resolveBalloonPadExclusion(this.root.position, 0.45);
    }
    this.root.position.y = sampleFounderGroundY(this.root.position.x, this.root.position.z);
    lerpFounderYaw(this.root, Math.atan2(dx, dz), turnRate, dt);
    this.moveSpeed = speed;
    const remDist = Math.hypot(tx - this.root.position.x, tz - this.root.position.z);
    return { arrived: remDist <= stopDist + 0.08, actualSpeed: speed };
  }
}
