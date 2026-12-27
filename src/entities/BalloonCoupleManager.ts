import * as THREE from 'three';
import { t } from '../i18n/translations';
import { getTerrainHeight } from '../world/terrain';
import {
  getBalloonFieldFloorHeight,
  type HotAirBalloonFieldController,
} from '../world/HotAirBalloonField';
import { FounderLeungDoll, type FounderLeungPose } from './FounderLeungDoll';
import { FounderWangDoll, type FounderWangPose } from './FounderWangDoll';
import type { DialogueCloud } from './DialogueCloud';

export type BalloonCouplePhase =
  | 'wanderWait'
  | 'wangArrive'
  | 'groundScold'
  | 'walkToBalloon'
  | 'riding'
  | 'disembark'
  | 'wangLeave';

export interface CoupleDialogueCloudEntry {
  id: string;
  name: string;
  furColor: string;
  shirtColor: string;
  cloud: DialogueCloud;
  visible: boolean;
}

// Local offsets relative to balloonField.center (staying cleanly on walkways/apron, clear of pads)
const FIELD_WANDER_SPOTS: ReadonlyArray<[number, number]> = [
  [0.0, -11.0],
  [-2.1, -10.5],
  [2.1, -10.5],
  [0.0, -5.6],
  [0.0, -0.4],
  [0.0, 5.4],
  [-1.4, -2.4],
  [1.4, 2.4],
  [-9.5, -5.0],
  [9.5, -4.8],
  [-9.3, 5.2],
  [9.3, 5.0],
  [-5.5, 0.2],
  [5.5, 0.2],
];

function pickRandom<T>(arr: readonly T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

function lerpYaw(obj: THREE.Object3D, targetYaw: number, speed: number, dt: number): void {
  let diff = targetYaw - obj.rotation.y;
  while (diff > Math.PI) diff -= Math.PI * 2;
  while (diff < -Math.PI) diff += Math.PI * 2;
  obj.rotation.y += diff * (1 - Math.exp(-speed * dt));
}

function sampleFieldGroundY(x: number, z: number): number {
  const terrainY = getTerrainHeight(x, z);
  const apronY = getBalloonFieldFloorHeight(x, z);
  return Number.isFinite(apronY) ? Math.max(terrainY, apronY) : terrainY;
}

/**
 * Manages 梁敏嬋 (Leung Man Sim) and her lively hot air balloon routines with 王柏然:
 * 1. Most of the time, 梁敏嬋 wanders around near the Hot Air Balloon Field looking up at the sky
 *    waiting for a balloon (and grumbling about 王柏然!).
 * 2. Periodically (whenever 王柏然 isn't busy patrolling the plaza), 王柏然 walks over to the
 *    balloon field, gets scolded by 梁敏嬋, and they board a hot air balloon together!
 * 3. While soaring over Rabbit Kingdom in the basket, 梁敏嬋 alternates between enjoying the view
 *    and scolding 王柏然 mid-air, before they land and part ways until the next flight.
 */
export class BalloonCoupleManager {
  public readonly leung: FounderLeungDoll;
  public readonly wang: FounderWangDoll;

  private readonly balloonField: HotAirBalloonFieldController;
  private readonly isSeatTakenByRabbits: (balloonIndex: number, seatIndex: number) => boolean;
  private readonly onOccupancyChanged: () => void;

  private phase: BalloonCouplePhase = 'wanderWait';
  private phaseTimer = 0;
  private dateCooldown = 18 + Math.random() * 10;

  // 梁敏嬋 ground wandering state
  private wanderTarget = new THREE.Vector3();
  private wanderPauseTimer = 2.4;
  private wanderLineTimer = 4.5 + Math.random() * 3.5;
  private leungMoveSpeed = 0;
  private wangMoveSpeed = 0;

  // Scolding / banter choreography timers
  private pendingWangReplyTimer = -1;
  private pendingWangReplyText = '';
  private scoldAnimTimer = 0;
  private wangArriveSpoke = false;
  private disembarkFarewellSpoke = false;

  // Balloon riding state
  private targetBalloonIndex = -1;
  private ridingBalloonIndex = -1;
  private leungSeatIndex = -1;
  private wangSeatIndex = -1;
  private rideTimer = 0;
  private rideChatterTimer = 0;
  private rideAscendDelay = 0;
  private leungBoarded = false;
  private wangBoarded = false;

  private readonly tmpSeatPos = new THREE.Vector3();
  private readonly tmpSeatQuat = new THREE.Quaternion();
  private readonly tmpSeatEuler = new THREE.Euler(0, 0, 0, 'YXZ');

  constructor(
    parent: THREE.Object3D,
    balloonField: HotAirBalloonFieldController,
    isSeatTakenByRabbits: (balloonIndex: number, seatIndex: number) => boolean,
    onOccupancyChanged: () => void
  ) {
    this.balloonField = balloonField;
    this.isSeatTakenByRabbits = isSeatTakenByRabbits;
    this.onOccupancyChanged = onOccupancyChanged;

    this.leung = new FounderLeungDoll();
    const startX = balloonField.center.x - 1.6;
    const startZ = balloonField.center.z - 10.4;
    this.leung.root.position.set(startX, sampleFieldGroundY(startX, startZ), startZ);
    this.leung.root.rotation.y = 0.25;
    parent.add(this.leung.root);

    this.wang = new FounderWangDoll();
    this.wang.root.visible = false;
    parent.add(this.wang.root);

    this.pickNextWanderTarget();
  }

  /** True whenever 王柏然 is active at the balloon field or riding a balloon with 梁敏嬋. */
  public isWangActive(): boolean {
    return this.phase !== 'wanderWait' && this.wang.root.visible;
  }

  public getPhase(): BalloonCouplePhase {
    return this.phase;
  }

  /** True if 梁敏嬋 or 王柏然 currently occupies the given balloon seat. */
  public isSeatReserved(balloonIndex: number, seatIndex: number): boolean {
    if (this.ridingBalloonIndex !== balloonIndex) return false;
    return seatIndex === this.leungSeatIndex || seatIndex === this.wangSeatIndex;
  }

  /** Number of couple riders (0 or 2) currently aboard the given balloon. */
  public getRiderCountOnBalloon(balloonIndex: number): number {
    return this.ridingBalloonIndex === balloonIndex ? 2 : 0;
  }

  /** Exposes 梁敏嬋 & 王柏然's dialogue clouds so the bottom-left Dialogue Log records them live. */
  public getDialogueClouds(): CoupleDialogueCloudEntry[] {
    const tr = t();
    return [
      {
        id: 'founderLeung',
        name: tr.founderLeung.name,
        furColor: '#f5f1ec',
        shirtColor: '#c8a97e',
        cloud: this.leung.dialogueCloud,
        visible: this.leung.root.visible,
      },
      {
        id: 'founderWang',
        name: tr.founderPatrol.founderName,
        furColor: '#f5c71a',
        shirtColor: '#22262e',
        cloud: this.wang.dialogueCloud,
        visible: this.wang.root.visible,
      },
    ];
  }

  /** Gently keeps the player rabbit from clipping through 梁敏嬋 or 王柏然 on the ground. */
  public resolvePlayerCollision(playerPos: THREE.Vector3, playerRadius = 0.45): void {
    if (this.phase === 'riding') return;

    const pushOut = (npcPos: THREE.Vector3, npcRadius: number) => {
      const dx = playerPos.x - npcPos.x;
      const dz = playerPos.z - npcPos.z;
      const minDist = playerRadius + npcRadius;
      const distSq = dx * dx + dz * dz;
      if (distSq < minDist * minDist && distSq > 1e-6) {
        const dist = Math.sqrt(distSq);
        const push = minDist - dist;
        playerPos.x += (dx / dist) * push;
        playerPos.z += (dz / dist) * push;
      }
    };

    if (this.leung.root.visible) {
      pushOut(this.leung.root.position, 0.44);
    }
    if (this.wang.root.visible) {
      pushOut(this.wang.root.position, 0.48);
    }
  }

  private pickNextWanderTarget(): void {
    const cx = this.balloonField.center.x;
    const cz = this.balloonField.center.z;
    let bestX = cx;
    let bestZ = cz - 10.5;
    for (let attempt = 0; attempt < 8; attempt++) {
      const [lx, lz] = pickRandom(FIELD_WANDER_SPOTS);
      const wx = cx + lx + (Math.random() - 0.5) * 1.1;
      const wz = cz + lz + (Math.random() - 0.5) * 1.1;
      if (
        Math.hypot(wx - this.leung.root.position.x, wz - this.leung.root.position.z) > 2.6 ||
        attempt === 7
      ) {
        bestX = wx;
        bestZ = wz;
        break;
      }
    }
    this.wanderTarget.set(bestX, sampleFieldGroundY(bestX, bestZ), bestZ);
  }

  /** Finds two free seats on a given balloon (preferring adjacent corners so they stand side-by-side). */
  private findTwoFreeSeats(balloonIndex: number): [number, number] | null {
    const b = this.balloonField.balloons[balloonIndex];
    if (!b) return null;
    const free: number[] = [];
    for (let s = 0; s < b.seats.length; s++) {
      if (!this.isSeatTakenByRabbits(balloonIndex, s)) {
        free.push(s);
      }
    }
    if (free.length < 2) return null;
    return [free[0], free[1]];
  }

  /** Steps a character smoothly toward (tx, tz), returning true once within stopDist. */
  private moveToward(
    root: THREE.Group,
    tx: number,
    tz: number,
    speed: number,
    stopDist: number,
    dt: number
  ): { arrived: boolean; actualSpeed: number } {
    const dx = tx - root.position.x;
    const dz = tz - root.position.z;
    const dist = Math.hypot(dx, dz);
    if (dist <= stopDist) {
      root.position.y = sampleFieldGroundY(root.position.x, root.position.z);
      return { arrived: true, actualSpeed: 0 };
    }
    const step = Math.min(dist - stopDist, speed * dt);
    root.position.x += (dx / dist) * step;
    root.position.z += (dz / dist) * step;
    root.position.y = sampleFieldGroundY(root.position.x, root.position.z);
    const targetYaw = Math.atan2(dx, dz);
    lerpYaw(root, targetYaw, 8.5, dt);
    return { arrived: dist - step <= stopDist + 0.05, actualSpeed: speed };
  }

  private clearPendingReply(): void {
    this.pendingWangReplyTimer = -1;
    this.pendingWangReplyText = '';
  }

  public update(
    dt: number,
    elapsed: number,
    listenerPos: THREE.Vector3,
    isWangBusyExternally: boolean,
    isGlobalCinematic: boolean,
    isNight: boolean
  ): void {
    this.phaseTimer += dt;
    this.leungMoveSpeed = 0;
    this.wangMoveSpeed = 0;

    if (this.scoldAnimTimer > 0) {
      this.scoldAnimTimer = Math.max(0, this.scoldAnimTimer - dt);
    }

    // Handle delayed sheepish reply from 王柏然 after 梁敏嬋 scolds him
    if (this.pendingWangReplyTimer > 0) {
      this.pendingWangReplyTimer -= dt;
      if (this.pendingWangReplyTimer <= 0 && this.pendingWangReplyText) {
        if (this.wang.root.visible) {
          this.wang.dialogueCloud.showTemporaryLine(this.pendingWangReplyText, 3.8);
          this.wang.triggerKickReaction();
        }
        this.clearPendingReply();
      }
    }

    const tr = t().founderLeung;
    let leungPose: FounderLeungPose = 'idle';
    let wangPose: FounderWangPose = 'idle';

    if (this.phase === 'wanderWait') {
      // 梁敏嬋 wanders around the hot air balloon field waiting for balloons!
      if (this.wanderPauseTimer > 0) {
        this.wanderPauseTimer -= dt;
        leungPose = 'waitLookUp';
        // Gently turn toward the balloon field center / sky while waiting
        const lookX = this.balloonField.center.x - this.leung.root.position.x;
        const lookZ = this.balloonField.center.z - this.leung.root.position.z;
        if (Math.hypot(lookX, lookZ) > 0.6) {
          lerpYaw(this.leung.root, Math.atan2(lookX, lookZ), 3.0, dt);
        }
        if (this.wanderPauseTimer <= 0) {
          this.pickNextWanderTarget();
        }
      } else {
        const res = this.moveToward(
          this.leung.root,
          this.wanderTarget.x,
          this.wanderTarget.z,
          1.85,
          0.35,
          dt
        );
        this.leungMoveSpeed = res.actualSpeed;
        leungPose = res.arrived ? 'waitLookUp' : 'walk';
        if (res.arrived) {
          this.wanderPauseTimer = 3.6 + Math.random() * 3.4;
        }
      }

      // Periodic waiting-for-balloon / grumbling-about-王柏然 dialogue clouds
      this.wanderLineTimer -= dt;
      if (this.wanderLineTimer <= 0) {
        this.wanderLineTimer = 8.5 + Math.random() * 5.5;
        const pool =
          isWangBusyExternally && Math.random() < 0.55
            ? tr.waitWangPatrolLines
            : tr.waitBalloonLines;
        this.leung.dialogueCloud.showTemporaryLine(pickRandom(pool), 4.0);
      }

      // Periodically trigger 王柏然 arriving to ride a hot air balloon together!
      if (!isWangBusyExternally && !isGlobalCinematic) {
        this.dateCooldown -= dt;
        if (this.dateCooldown <= 0) {
          this.phase = 'wangArrive';
          this.phaseTimer = 0;
          this.wangArriveSpoke = false;
          this.clearPendingReply();
          const spawnX = this.balloonField.center.x + 0.6;
          const spawnZ = this.balloonField.center.z - 18.8;
          this.wang.root.position.set(spawnX, sampleFieldGroundY(spawnX, spawnZ), spawnZ);
          this.wang.root.rotation.y = 0;
          this.wang.root.visible = true;
          this.wang.dialogueCloud.showTemporaryLine(pickRandom(tr.wangArriveLines), 3.8);
          this.wangArriveSpoke = true;
        }
      }
    } else if (this.phase === 'wangArrive') {
      // 王柏然 walks into the balloon field to meet 梁敏嬋
      const res = this.moveToward(
        this.wang.root,
        this.leung.root.position.x,
        this.leung.root.position.z,
        2.7,
        1.7,
        dt
      );
      this.wangMoveSpeed = res.actualSpeed;
      wangPose = res.arrived ? 'idle' : 'walk';

      // 梁敏嬋 turns to face him impatiently!
      const faceWangYaw = Math.atan2(
        this.wang.root.position.x - this.leung.root.position.x,
        this.wang.root.position.z - this.leung.root.position.z
      );
      lerpYaw(this.leung.root, faceWangYaw, 6.5, dt);
      leungPose = 'waitLookUp';

      if (!this.wangArriveSpoke) {
        this.wang.dialogueCloud.showTemporaryLine(pickRandom(tr.wangArriveLines), 3.6);
        this.wangArriveSpoke = true;
      }

      if (res.arrived || this.phaseTimer > 12.0) {
        this.phase = 'groundScold';
        this.phaseTimer = 0;
        this.scoldAnimTimer = 3.8;
        const pair = pickRandom(tr.groundScoldPairs);
        this.leung.dialogueCloud.showTemporaryLine(pair.leung, 4.0);
        this.leung.triggerScoldBurst();
        this.pendingWangReplyTimer = 2.3;
        this.pendingWangReplyText = pair.wang;
      }
    } else if (this.phase === 'groundScold') {
      // 梁敏嬋 scolds 王柏然 right at the balloon field before boarding!
      const faceWangYaw = Math.atan2(
        this.wang.root.position.x - this.leung.root.position.x,
        this.wang.root.position.z - this.leung.root.position.z
      );
      lerpYaw(this.leung.root, faceWangYaw, 8.0, dt);
      lerpYaw(this.wang.root, faceWangYaw + Math.PI, 8.0, dt);

      leungPose = this.scoldAnimTimer > 0 ? 'scold' : 'idle';
      wangPose = this.phaseTimer > 2.2 ? 'surrounded' : 'idle';

      if (this.phaseTimer >= 5.6) {
        // Choose a boardable balloon with 2 free seats, or call down the nearest balloon!
        const boardableIdx = this.balloonField.findNearestBoardableBalloon(
          this.leung.root.position,
          (idx) => this.findTwoFreeSeats(idx) !== null
        );
        if (boardableIdx >= 0) {
          this.targetBalloonIndex = boardableIdx;
        } else {
          const nearestIdx = this.balloonField.findNearestBalloon(this.leung.root.position);
          this.targetBalloonIndex = nearestIdx;
          this.balloonField.balloons[nearestIdx]?.requestDescend();
        }
        this.leungBoarded = false;
        this.wangBoarded = false;
        this.phase = 'walkToBalloon';
        this.phaseTimer = 0;
      }
    } else if (this.phase === 'walkToBalloon') {
      const b = this.balloonField.balloons[this.targetBalloonIndex];
      if (!b || this.phaseTimer > 28.0) {
        // Fallback if balloon couldn't be boarded in time
        this.phase = 'wangLeave';
        this.phaseTimer = 0;
      } else {
        // Ensure target balloon is descending if still airborne
        if (!b.isBoardable() && (b.getPhase() === 'cruising' || b.getPhase() === 'ascending')) {
          b.requestDescend();
        }

        const spotL = b.boardingSpot;
        const resL = this.moveToward(this.leung.root, spotL.x, spotL.z, 2.35, 0.55, dt);
        this.leungMoveSpeed = resL.actualSpeed;
        leungPose = resL.arrived ? 'waitLookUp' : 'walk';

        const resW = this.moveToward(
          this.wang.root,
          spotL.x + 0.85,
          spotL.z - 0.55,
          2.45,
          0.6,
          dt
        );
        this.wangMoveSpeed = resW.actualSpeed;
        wangPose = resW.arrived ? 'idle' : 'walk';

        if (resL.arrived) this.leungBoarded = true;
        if (resW.arrived) this.wangBoarded = true;

        if (this.leungBoarded && this.wangBoarded && b.isBoardable()) {
          const seats = this.findTwoFreeSeats(this.targetBalloonIndex);
          if (seats) {
            this.ridingBalloonIndex = this.targetBalloonIndex;
            this.leungSeatIndex = seats[0];
            this.wangSeatIndex = seats[1];
            this.phase = 'riding';
            this.phaseTimer = 0;
            this.rideTimer = 34 + Math.random() * 10;
            this.rideChatterTimer = 6.5;
            this.rideAscendDelay = 2.6;
            this.onOccupancyChanged();

            this.leung.dialogueCloud.showTemporaryLine(pickRandom(tr.boardBalloonLines), 3.5);
            this.pendingWangReplyTimer = 1.6;
            this.pendingWangReplyText = pickRandom(tr.wangBoardLines);
          } else {
            // Try another boardable balloon with 2 free seats
            const altIdx = this.balloonField.findNearestBoardableBalloon(
              this.leung.root.position,
              (idx) => this.findTwoFreeSeats(idx) !== null
            );
            if (altIdx >= 0) {
              this.targetBalloonIndex = altIdx;
              this.leungBoarded = false;
              this.wangBoarded = false;
            }
          }
        }
      }
    } else if (this.phase === 'riding') {
      const b = this.balloonField.balloons[this.ridingBalloonIndex];
      if (!b) {
        this.ridingBalloonIndex = -1;
        this.leungSeatIndex = -1;
        this.wangSeatIndex = -1;
        this.onOccupancyChanged();
        this.phase = 'wanderWait';
        this.phaseTimer = 0;
      } else {
        // Trigger takeoff shortly after boarding if still docked
        if (this.rideAscendDelay > 0) {
          this.rideAscendDelay -= dt;
          if (this.rideAscendDelay <= 0 && b.getPhase() === 'docked') {
            b.requestAscend();
          }
        }

        // Mid-air banter: 梁敏嬋 enjoys the view AND scolds 王柏然 up in the sky!
        if (b.getAltitude() > 5.0) {
          this.rideChatterTimer -= dt;
          if (this.rideChatterTimer <= 0) {
            this.rideChatterTimer = 8.5 + Math.random() * 3.5;
            if (Math.random() < 0.68) {
              const pair = pickRandom(tr.rideScoldPairs);
              this.leung.dialogueCloud.showTemporaryLine(pair.leung, 4.0);
              this.leung.triggerScoldBurst();
              this.scoldAnimTimer = 3.8;
              this.pendingWangReplyTimer = 2.3;
              this.pendingWangReplyText = pair.wang;
            } else {
              this.leung.dialogueCloud.showTemporaryLine(pickRandom(tr.rideHappyLines), 3.8);
            }
          }
        }

        leungPose = this.scoldAnimTimer > 0 ? 'rideScold' : 'rideHappy';
        wangPose = this.scoldAnimTimer > 0 ? 'surrounded' : 'idle';

        // Countdown flight duration, then request descent & disembark when docked
        this.rideTimer -= dt;
        if (this.rideTimer <= 0 && b.getPhase() === 'cruising') {
          b.requestDescend();
        }
        if (this.rideTimer <= 0 && b.isBoardable() && b.getPhase() === 'docked') {
          const ex = b.exitSpot.x;
          const ez = b.exitSpot.z;
          this.leung.root.position.set(ex - 0.55, sampleFieldGroundY(ex - 0.55, ez), ez);
          this.wang.root.position.set(ex + 0.75, sampleFieldGroundY(ex + 0.75, ez), ez - 0.2);

          this.ridingBalloonIndex = -1;
          this.leungSeatIndex = -1;
          this.wangSeatIndex = -1;
          this.onOccupancyChanged();

          this.phase = 'disembark';
          this.phaseTimer = 0;
          this.scoldAnimTimer = 3.2;
          this.disembarkFarewellSpoke = false;
          this.clearPendingReply();
          this.leung.dialogueCloud.showTemporaryLine(pickRandom(tr.disembarkScoldLines), 3.8);
          this.leung.triggerScoldBurst();
        }
      }
    } else if (this.phase === 'disembark') {
      // One last cheeky scold on the ground, then 王柏然 waves goodbye!
      const faceWangYaw = Math.atan2(
        this.wang.root.position.x - this.leung.root.position.x,
        this.wang.root.position.z - this.leung.root.position.z
      );
      lerpYaw(this.leung.root, faceWangYaw, 8.0, dt);
      lerpYaw(this.wang.root, faceWangYaw + Math.PI, 8.0, dt);

      leungPose = this.scoldAnimTimer > 0 ? 'scold' : 'idle';
      wangPose = this.phaseTimer > 2.0 ? 'wave' : 'idle';

      if (this.phaseTimer > 2.0 && !this.disembarkFarewellSpoke) {
        this.disembarkFarewellSpoke = true;
        this.wang.dialogueCloud.showTemporaryLine(pickRandom(tr.wangFarewellLines), 3.8);
      }

      if (this.phaseTimer >= 4.6) {
        this.phase = 'wangLeave';
        this.phaseTimer = 0;
      }
    } else if (this.phase === 'wangLeave') {
      // 王柏然 strolls back out of the balloon field waving goodbye; 梁敏嬋 resumes waiting!
      const exitX = this.balloonField.center.x + 0.8;
      const exitZ = this.balloonField.center.z - 20.5;
      const resW = this.moveToward(this.wang.root, exitX, exitZ, 2.55, 0.7, dt);
      this.wangMoveSpeed = resW.actualSpeed;
      wangPose = 'leave';
      leungPose = 'idle';

      if (resW.arrived || this.phaseTimer > 12.0) {
        this.wang.root.visible = false;
        this.wang.dialogueCloud.hideImmediately(1.5);
        this.phase = 'wanderWait';
        this.phaseTimer = 0;
        this.dateCooldown = 30 + Math.random() * 18;
        this.wanderPauseTimer = 2.0;
        this.pickNextWanderTarget();
      }
    }

    // Update 3D doll animations & floating dialogue clouds
    this.leung.update({
      dt,
      elapsed,
      pose: leungPose,
      moveSpeed: this.leungMoveSpeed,
    });
    const leungDist =
      this.phase === 'riding'
        ? Math.hypot(
            this.leung.root.position.x - listenerPos.x,
            this.leung.root.position.z - listenerPos.z
          )
        : this.leung.root.position.distanceTo(listenerPos);
    this.leung.dialogueCloud.update(dt, elapsed, false, leungDist, false, isNight);

    if (this.wang.root.visible) {
      this.wang.update({
        dt,
        elapsed,
        pose: wangPose,
        moveSpeed: this.wangMoveSpeed,
      });
      const wangDist =
        this.phase === 'riding'
          ? Math.hypot(
              this.wang.root.position.x - listenerPos.x,
              this.wang.root.position.z - listenerPos.z
            )
          : this.wang.root.position.distanceTo(listenerPos);
      this.wang.dialogueCloud.update(dt, elapsed, false, wangDist, false, isNight);
    }
  }

  /**
   * Snaps 梁敏嬋 & 王柏然 cleanly to their basket seats right after `balloonField.updateMatrixWorld()`
   * so they move and sway in lockstep with the hot air balloon with zero 1-frame lag!
   */
  public syncToBalloonBasket(): void {
    if (this.phase !== 'riding' || this.ridingBalloonIndex < 0) return;
    const b = this.balloonField.balloons[this.ridingBalloonIndex];
    if (!b) return;

    const placeOnSeat = (root: THREE.Group, seatIdx: number) => {
      const seat = b.seats[seatIdx];
      if (!seat) return;
      seat.getWorldPosition(this.tmpSeatPos);
      seat.getWorldQuaternion(this.tmpSeatQuat);
      this.tmpSeatEuler.setFromQuaternion(this.tmpSeatQuat, 'YXZ');
      root.position.copy(this.tmpSeatPos);
      root.rotation.set(0, this.tmpSeatEuler.y, 0);
    };

    placeOnSeat(this.leung.root, this.leungSeatIndex);
    placeOnSeat(this.wang.root, this.wangSeatIndex);

    // When scolding mid-air, turn 梁敏嬋 & 王柏然 to face each other inside the basket!
    if (this.scoldAnimTimer > 0) {
      const dx = this.wang.root.position.x - this.leung.root.position.x;
      const dz = this.wang.root.position.z - this.leung.root.position.z;
      if (Math.hypot(dx, dz) > 0.05) {
        const yaw = Math.atan2(dx, dz);
        this.leung.root.rotation.y = yaw;
        this.wang.root.rotation.y = yaw + Math.PI;
      }
    }
  }
}
