import * as THREE from 'three';
import type { CircleCollider } from '../world/CottageVillage';
import { CLOTHING_STALL } from '../world/CottageVillage';
import { LAKE_DOCK } from '../world/terrain';
import type { CozyLamborghini } from './CozyLamborghini';
import type { FounderWangPose } from './FounderWangDoll';
import { FounderAgent, lerpFounderYaw } from './FounderAgent';

/**
 * Top-level coordination mode for 王柏然 & 梁敏嬋:
 * - 'couple': both agents participate in one shared couple activity (Lambo, Boating, Shopping, Balloon Date, Igloo).
 * - 'solo': each agent runs their own independent solo routine without ever interfering with the other's position or mount.
 * - 'externalPatrol': both agents are cleanly handed off to FounderPatrolEvent.
 */
export type FounderMode = 'couple' | 'solo' | 'externalPatrol';

export type SoloWangRoutine = 'driveLambo' | 'stroll';

const WANG_STROLL_SPOTS: ReadonlyArray<readonly [number, number]> = [
  [0.5, 4.5], // Village plaza
  [-9.5, 10.5], // Park lawn side
  [LAKE_DOCK.x + 2.8, LAKE_DOCK.bankZ + 2.5], // Lakeside promenade
  [CLOTHING_STALL.x - 5.5, CLOTHING_STALL.z - 5.8], // Near boutique path
  [9.5, 8.0], // East meadow path
];

/**
 * Coordinates Couple vs. Solo ("no couple") modes for 王柏然 & 梁敏嬋 on top of
 * per-agent `FounderAgent` state (`mount`, `owner`, `nav`).
 */
export class FounderDirector {
  public readonly wang: FounderAgent;
  public readonly leung: FounderAgent;

  private mode: FounderMode = 'couple';
  private soloWangRoutine: SoloWangRoutine = 'driveLambo';
  private soloWangTimer = 26 + Math.random() * 14;
  private soloStrollTarget = new THREE.Vector2(0.5, 4.5);
  private soloStrollPause = 0;

  constructor(wang: FounderAgent, leung: FounderAgent) {
    this.wang = wang;
    this.leung = leung;
    this.pickNextWangStrollSpot();
  }

  public getMode(): FounderMode {
    return this.mode;
  }

  public isCoupleMode(): boolean {
    return this.mode === 'couple';
  }

  public isSoloMode(): boolean {
    return this.mode === 'solo';
  }

  public setMode(mode: FounderMode): void {
    if (this.mode === mode) return;
    this.mode = mode;
    if (mode === 'solo') {
      // Preserve Wang's current mount smoothly: if already in Lambo, keep driving; otherwise pick naturally
      if (this.wang.isInLambo()) {
        this.soloWangRoutine = 'driveLambo';
      } else {
        this.soloWangRoutine = Math.random() < 0.65 ? 'driveLambo' : 'stroll';
        if (this.soloWangRoutine === 'stroll') {
          this.pickNextWangStrollSpot();
        }
      }
      this.soloWangTimer = 24 + Math.random() * 14;
      this.soloStrollPause = 0;
    }
  }

  public isWangOwnedByDirector(): boolean {
    return this.wang.owner === 'director';
  }

  public isLeungOwnedByDirector(): boolean {
    return this.leung.owner === 'director';
  }

  public setWangDirectorOwned(owned: boolean): void {
    if (owned) {
      this.wang.owner = 'director';
      this.wang.root.visible = true;
    } else if (this.wang.owner === 'director') {
      this.wang.owner = 'none';
      this.wang.root.visible = false;
    }
  }

  public setLeungDirectorOwned(owned: boolean): void {
    if (owned) {
      this.leung.owner = 'director';
      this.leung.root.visible = true;
    } else if (this.leung.owner === 'director') {
      this.leung.owner = 'none';
      this.leung.root.visible = false;
    }
  }

  /**
   * True when both agents are in physical states that can safely hand off to FounderPatrolEvent
   * without teleporting out of mid-air (balloon), mid-lake (boat), or inside a glass igloo.
   */
  public canYieldToExternalPatrol(): boolean {
    return (
      this.wang.canInterruptForExternalEvent() && this.leung.canInterruptForExternalEvent()
    );
  }

  /**
   * Cleanly dismounts EACH agent independently (based on their own `mount` state!)
   * and transfers ownership to FounderPatrolEvent. Never teleports a ground agent to a vehicle!
   */
  public yieldToExternalPatrol(lambo: CozyLamborghini): void {
    const wangWasInLambo = this.wang.isInLambo();
    const leungWasInLambo = this.leung.isInLambo();
    this.wang.dismountToGround(lambo);
    this.leung.dismountToGround(lambo);
    if (wangWasInLambo || leungWasInLambo) {
      lambo.speed = 0;
    }
    this.wang.owner = 'patrol';
    this.leung.owner = 'patrol';
    this.mode = 'externalPatrol';
  }

  /** Reclaims both agents smoothly from FounderPatrolEvent at their current ground positions. */
  public resumeFromExternalPatrol(): void {
    this.wang.owner = 'director';
    this.leung.owner = 'director';
    this.wang.root.visible = true;
    this.leung.root.visible = true;
    this.wang.mount = { kind: 'ground' };
    this.leung.mount = { kind: 'ground' };
    this.wang.resetNav();
    this.leung.resetNav();
    this.mode = 'couple';
  }

  /**
   * Independent Solo-mode update for 王柏然 while 梁敏嬋 is doing a solo activity
   * (solo boutique shopping, waiting at the balloon field, or walking solo).
   * Wang either smoothly walks to & drives the parked Lamborghini, or leisurely strolls the village —
   * completely decoupled from 梁敏嬋's position or phase!
   */
  public updateSoloWang(
    dt: number,
    isWangBusyExternally: boolean,
    isPlayerDrivingLambo: boolean,
    lambo: CozyLamborghini,
    colliders: CircleCollider[],
    driveLamboStep: (dt: number) => void
  ): FounderWangPose {
    if (isWangBusyExternally) {
      if (this.wang.isInLambo()) {
        this.wang.dismountToGround(lambo);
        lambo.speed = 0;
      }
      this.setWangDirectorOwned(false);
      return 'idle';
    }

    this.setWangDirectorOwned(true);

    // If the player takes the Lamborghini, Wang cleanly dismounts (if needed) and strolls instead!
    if (isPlayerDrivingLambo) {
      if (this.wang.isInLambo()) {
        this.wang.dismountToGround(lambo);
      }
      this.soloWangRoutine = 'stroll';
    }

    this.soloWangTimer -= dt;
    if (this.soloWangTimer <= 0) {
      this.soloWangTimer = 26 + Math.random() * 16;
      if (this.soloWangRoutine === 'stroll' && !isPlayerDrivingLambo && Math.random() < 0.65) {
        this.soloWangRoutine = 'driveLambo';
      } else if (this.soloWangRoutine === 'driveLambo' && !this.wang.isInLambo()) {
        this.soloWangRoutine = 'stroll';
        this.pickNextWangStrollSpot();
      }
    }

    if (this.soloWangRoutine === 'driveLambo' && !isPlayerDrivingLambo) {
      const cPos = lambo.root.position;
      const wPos = this.wang.root.position;
      const distToLambo = Math.hypot(cPos.x - wPos.x, cPos.z - wPos.z);
      if (this.wang.isInLambo() || distToLambo <= 3.2) {
        this.wang.setMount({ kind: 'lambo', seat: 'driver' });
        driveLamboStep(dt);
        return 'diningEat';
      }
      const yaw = lambo.root.rotation.y;
      const sideX = cPos.x + Math.cos(yaw) * 1.55;
      const sideZ = cPos.z - Math.sin(yaw) * 1.55;
      const res = this.wang.walkToward(sideX, sideZ, 2.7, 0.9, dt, colliders);
      return res.arrived ? 'idle' : 'walk';
    }

    // Leisurely village stroll when not driving the Lamborghini
    if (this.wang.isInLambo()) {
      this.wang.dismountToGround(lambo);
      lambo.speed = 0;
    }

    if (this.soloStrollPause > 0) {
      this.soloStrollPause -= dt;
      this.wang.groundOnTerrain();
      this.wang.moveSpeed = 0;
      if (this.soloStrollPause <= 0) {
        this.pickNextWangStrollSpot();
      }
      return 'idle';
    }

    const res = this.wang.walkToward(
      this.soloStrollTarget.x,
      this.soloStrollTarget.y,
      2.25,
      0.85,
      dt,
      colliders
    );
    if (res.arrived) {
      this.soloStrollPause = 3.5 + Math.random() * 3.5;
      lerpFounderYaw(this.wang.root, this.wang.root.rotation.y + 0.4, 3.0, dt);
      return 'idle';
    }
    return 'walk';
  }

  private pickNextWangStrollSpot(): void {
    const wx = this.wang.root.position.x;
    const wz = this.wang.root.position.z;
    let best = WANG_STROLL_SPOTS[Math.floor(Math.random() * WANG_STROLL_SPOTS.length)];
    for (let i = 0; i < 4; i++) {
      const cand = WANG_STROLL_SPOTS[Math.floor(Math.random() * WANG_STROLL_SPOTS.length)];
      if (Math.hypot(cand[0] - wx, cand[1] - wz) > 6.0) {
        best = cand;
        break;
      }
    }
    this.soloStrollTarget.set(
      best[0] + (Math.random() - 0.5) * 1.8,
      best[1] + (Math.random() - 0.5) * 1.8
    );
  }
}
