import * as THREE from 'three';
import { pickLine } from '../utils/random';
import { t } from '../i18n/translations';
import {
  resolveCircleCollisions,
  type CircleCollider,
  type CottageDoorSpot,
} from '../world/CottageVillage';
import { getTerrainHeight } from '../world/terrain';
import { getActivityApproachSpeed } from '../systems/ActivityLeaseSystem';
import {
  cancelNpcBbq,
  cancelNpcClothingStall,
  cancelNpcMulledWine,
  cancelNpcPark,
  cancelNpcPlazaBench,
  cancelNpcPond,
  clearInteraction,
  stepRabbitTowardTarget,
  type RabbitActor,
} from './rabbitFamily';

export type ChiefLecturePhase =
  | 'idle'
  | 'chasing'
  | 'lecturingOutdoors'
  | 'escorting'
  | 'lecturingInside';

interface SavedActorState {
  pos: THREE.Vector3;
  rot: THREE.Euler;
  visible: boolean;
}

const PLAZA_CENTER_X = 0;
const PLAZA_CENTER_Z = 0;
/** 訓覺兔 can trigger an outdoor chase anywhere across the village & ring road (or near the player). */
const PLAZA_TRIGGER_RADIUS = 48;
/** Keep the outdoor chase looping neatly around its anchor instead of fleeing to the map edge. */
const PLAZA_CHASE_RADIUS = 11.5;
/** Number of public scolding exchanges outdoors before escorting 訓覺兔 into the Chief's Office. */
const OUTDOOR_LECTURE_EXCHANGES = 3;

/**
 * Coordinates the comedic event where Village Chief 吊頸兔 (`bean`) catches naughty
 * 訓覺兔 (`bluebell`) outdoors, escorts him to the Chief's Office, and lectures him
 * sternly behind the executive desk while 訓覺兔 sweats, bows, and tries not to doze off!
 */
export class ChiefLectureEvent {
  public readonly chief: RabbitActor | null;
  public readonly sleepy: RabbitActor | null;
  private readonly officeDoor: CottageDoorSpot | null;
  private readonly colliders: CircleCollider[];

  private phase: ChiefLecturePhase = 'idle';
  private lectureReason: 'default' | 'stallTheft' = 'default';
  private timer = 0;
  /** When true, autonomous outdoor catches are driven by EventCoordinator's Director dice roll. */
  public externalScheduling = false;
  private phaseElapsed = 0;
  private lineTimer = 0;

  // Indoor & outdoor lecture animation state
  private playerInOffice = false;
  private sleepySavedForOffice: SavedActorState | null = null;
  private exchangeIndex = 0;
  private exchangeStep: 'chief' | 'sleepy' | 'pause' = 'chief';
  private exchangeTimer = 1.6;
  private outdoorExchangesDone = 0;
  private chiefScoldPulse = 0;
  private chiefHopOffset = 0;
  private chiefHopVel = 0;
  private sleepyDozeMode = false;
  private sleepyHopOffset = 0;
  private sleepyHopVel = 0;
  private chaseAnchorX = PLAZA_CENTER_X;
  private chaseAnchorZ = PLAZA_CENTER_Z;

  constructor(
    rabbits: RabbitActor[],
    doors: CottageDoorSpot[],
    colliders: CircleCollider[],
    _initialActiveIndex = 0
  ) {
    this.chief = rabbits.find((r) => r.doll.config.id === 'bean') ?? null;
    this.sleepy = rabbits.find((r) => r.doll.config.id === 'bluebell') ?? null;
    this.officeDoor = doors.find((d) => d.kind === 'office') ?? null;
    this.colliders = colliders;

    // Always start idle outdoors so players actually get to witness the chase, catching & lecturing!
    this.phase = 'idle';
    this.timer = 18 + Math.random() * 14;
  }

  public getPhase(): ChiefLecturePhase {
    return this.phase;
  }

  public getFocusPoint(): { x: number; z: number } {
    if (this.sleepy && this.sleepy.indoorRoom === null && this.sleepy.doll.root.visible) {
      return {
        x: this.sleepy.doll.root.position.x,
        z: this.sleepy.doll.root.position.z,
      };
    }
    return { x: PLAZA_CENTER_X, z: PLAZA_CENTER_Z };
  }

  /** Attempts to start an autonomous outdoor catch when triggered by the EventCoordinator Director. */
  public tryStartFromDirector(opts: {
    activeActor: RabbitActor;
    playerPos?: THREE.Vector3;
    canStartForActor: (actor: RabbitActor) => boolean;
    prepareActorForChase: (actor: RabbitActor) => void;
  }): boolean {
    if (this.phase !== 'idle' || !this.chief || !this.sleepy || !this.officeDoor) {
      return false;
    }
    const canSleepy =
      opts.activeActor !== this.sleepy && opts.canStartForActor(this.sleepy);
    const canChief =
      opts.activeActor !== this.chief &&
      (this.chief.indoorRoom === 'office' || opts.canStartForActor(this.chief));
    if (!canSleepy || !canChief) {
      return false;
    }

    const sPos = this.sleepy.doll.root.position;
    const sleepyDistFromPlaza = Math.hypot(
      sPos.x - PLAZA_CENTER_X,
      sPos.z - PLAZA_CENTER_Z
    );
    const sleepyDistFromPlayer = opts.playerPos
      ? Math.hypot(sPos.x - opts.playerPos.x, sPos.z - opts.playerPos.z)
      : Infinity;
    if (sleepyDistFromPlaza > PLAZA_TRIGGER_RADIUS && sleepyDistFromPlayer > 34) {
      // Gently guide 訓覺兔 toward the central plaza so the next roll can start the chase near town center
      const angle = Math.random() * Math.PI * 2;
      const r = 2.5 + Math.random() * 5.0;
      const tx = PLAZA_CENTER_X + Math.cos(angle) * r;
      const tz = PLAZA_CENTER_Z + Math.sin(angle) * r;
      this.sleepy.wanderTarget.set(tx, getTerrainHeight(tx, tz), tz);
      this.sleepy.pauseTimer = 0;
      return false;
    }

    opts.prepareActorForChase(this.chief);
    opts.prepareActorForChase(this.sleepy);
    this.startOutdoorCatch(false);
    return true;
  }

  public isLecturingInside(): boolean {
    return this.phase === 'lecturingInside';
  }

  public isActiveOutdoors(): boolean {
    return (
      this.phase === 'chasing' ||
      this.phase === 'lecturingOutdoors' ||
      this.phase === 'escorting'
    );
  }

  public isActiveFor(actor: RabbitActor): boolean {
    if (this.phase === 'idle') return false;
    return actor === this.chief || actor === this.sleepy;
  }

  /**
   * Immediately chains from ChristmasStallEvent when 訓覺兔 is caught red-handed stealing gifts:
   * 吊頸兔 rushes out to chase 訓覺兔 and escort him to the Chief's Office for a stern lecture!
   * Returns true if the handover succeeded.
   */
  public triggerFromStallTheft(opts: {
    isPlayerIndoors: boolean;
    activeActor: RabbitActor;
    isBusyGlobal: boolean;
    canStartChief: (actor: RabbitActor) => boolean;
    prepareActor: (actor: RabbitActor) => void;
  }): boolean {
    if (!this.chief || !this.sleepy || !this.officeDoor) return false;
    if (this.phase !== 'idle') return false;
    if (opts.isPlayerIndoors || opts.isBusyGlobal) return false;
    if (opts.activeActor === this.chief || opts.activeActor === this.sleepy) return false;

    const canChief =
      this.chief.indoorRoom === 'office' || opts.canStartChief(this.chief);
    if (!canChief) return false;

    opts.prepareActor(this.chief);
    opts.prepareActor(this.sleepy);
    this.lectureReason = 'stallTheft';
    this.startOutdoorCatch(false, 'stallTheft');
    return true;
  }

  /** Dev helper to jump directly into `'inside'` or `'outdoor'` lecture mode for QA. */
  public triggerForDev(
    mode: 'inside' | 'outdoor',
    isPlayerIndoors: boolean,
    prepareActor?: (actor: RabbitActor) => void
  ): void {
    if (!this.chief || !this.sleepy || !this.officeDoor) return;
    this.cancel(isPlayerIndoors);
    prepareActor?.(this.chief);
    prepareActor?.(this.sleepy);
    if (mode === 'inside') {
      this.enterLecturingInside(isPlayerIndoors);
      this.timer = 180;
    } else {
      // Stage both rabbits around the central plaza so dev QA sees the chase in town center immediately
      this.placeNearPlaza(this.sleepy, -3.5, 1.5, isPlayerIndoors);
      this.placeNearPlaza(this.chief, 5.5, -3.2, isPlayerIndoors);
      this.startOutdoorCatch(isPlayerIndoors);
    }
  }

  /** Safely aborts the event (e.g. if player switches to 吊頸兔 or 訓覺兔, or a major gathering starts). */
  public cancel(isPlayerIndoors: boolean): void {
    if (this.phase === 'idle') return;
    if (this.playerInOffice) {
      this.onExitOffice();
    }
    if (this.chief) {
      this.chief.doll.setSweating(false);
      if (this.phase === 'lecturingInside' && this.officeDoor) {
        this.placeOutsideOfficeDoor(this.chief, -0.55, isPlayerIndoors);
      } else if (this.chiefHopOffset > 0) {
        this.chief.doll.root.position.y = getTerrainHeight(
          this.chief.doll.root.position.x,
          this.chief.doll.root.position.z
        );
      }
      if (this.chief.indoorRoom === 'office' && this.phase === 'lecturingInside') {
        this.chief.indoorRoom = null;
      }
    }
    if (this.sleepy) {
      this.sleepy.doll.setSweating(false);
      if (this.phase === 'lecturingInside' && this.officeDoor) {
        this.placeOutsideOfficeDoor(this.sleepy, 0.55, isPlayerIndoors);
      } else if (this.sleepyHopOffset > 0) {
        this.sleepy.doll.root.position.y = getTerrainHeight(
          this.sleepy.doll.root.position.x,
          this.sleepy.doll.root.position.z
        );
      }
      if (this.sleepy.indoorRoom === 'office') {
        this.sleepy.indoorRoom = null;
      }
    }
    this.phase = 'idle';
    this.lectureReason = 'default';
    this.timer = 45 + Math.random() * 25;
    this.phaseElapsed = 0;
    this.chiefHopOffset = 0;
    this.chiefHopVel = 0;
    this.sleepyHopOffset = 0;
    this.sleepyHopVel = 0;
    this.chiefScoldPulse = 0;
    this.sleepyDozeMode = false;
  }

  /** Called right when the player enters the Chief's Office! */
  public onEnterOffice(
    activeActor: RabbitActor,
    placeChiefInChair: (actor: RabbitActor) => void
  ): boolean {
    this.playerInOffice = false;
    this.sleepySavedForOffice = null;
    if (
      this.phase !== 'lecturingInside' ||
      !this.chief ||
      !this.sleepy ||
      activeActor === this.chief ||
      activeActor === this.sleepy
    ) {
      return false;
    }

    this.playerInOffice = true;

    // Position 吊頸兔 behind the executive desk
    this.chief.doll.root.visible = true;
    this.chief.doll.setSelected(false);
    placeChiefInChair(this.chief);

    // Position 訓覺兔 standing sheepishly right in front of the desk (slightly left so player can approach desk too!)
    this.sleepySavedForOffice = {
      pos: this.sleepy.doll.root.position.clone(),
      rot: this.sleepy.doll.root.rotation.clone(),
      visible: this.sleepy.doll.root.visible,
    };
    this.sleepy.doll.root.visible = true;
    this.sleepy.doll.setSelected(false);
    this.sleepy.doll.setSweating(true);
    this.sleepy.doll.root.position.set(-0.52, 0, -0.45);
    this.sleepy.doll.root.rotation.set(0, Math.PI, 0);

    const exchanges = t().chiefLecture.officeExchanges;
    // If hauled in directly from stealing Christmas gifts, open with exchange #0 (gift-stealing scolding)!
    this.exchangeIndex =
      this.lectureReason === 'stallTheft'
        ? 0
        : Math.floor(Math.random() * Math.max(1, exchanges.length));
    this.exchangeStep = 'chief';
    this.exchangeTimer = 0.35;
    this.chiefScoldPulse = 0;
    this.sleepyDozeMode = false;
    this.sleepyHopOffset = 0;
    this.sleepyHopVel = 0;
    return true;
  }

  /** Called when the player exits the Chief's Office. */
  public onExitOffice(): void {
    if (!this.playerInOffice) return;
    this.playerInOffice = false;
    if (this.sleepy) {
      this.sleepy.doll.setSweating(false);
      if (this.sleepySavedForOffice) {
        this.sleepy.doll.root.position.copy(this.sleepySavedForOffice.pos);
        this.sleepy.doll.root.rotation.copy(this.sleepySavedForOffice.rot);
        this.sleepy.doll.root.visible = this.sleepySavedForOffice.visible;
      } else {
        this.sleepy.doll.root.visible = false;
      }
      this.sleepy.dialogueCloud.hideImmediately(0.3);
    }
    this.sleepySavedForOffice = null;
    this.sleepyHopOffset = 0;
    this.sleepyHopVel = 0;
    this.sleepyDozeMode = false;
    // Keep them inside for a short grace period so they don't instantly pop outside right behind the player
    if (this.phase === 'lecturingInside') {
      this.timer = Math.max(this.timer, 24 + Math.random() * 14);
    }
  }

  public isPlayerInOfficeWithLecture(): boolean {
    return this.playerInOffice && this.phase === 'lecturingInside';
  }

  /** Per-frame update while the player is inside the Chief's Office watching the lecture! */
  public updateOffice(
    dt: number,
    elapsed: number,
    isTalkingToPlayer: boolean,
    isNight: boolean,
    placeChiefInChair: (actor: RabbitActor) => void
  ): void {
    if (!this.playerInOffice || this.phase !== 'lecturingInside' || !this.chief || !this.sleepy) {
      return;
    }

    placeChiefInChair(this.chief);

    if (this.sleepyHopOffset > 0 || this.sleepyHopVel > 0) {
      this.sleepyHopVel -= 22 * dt;
      this.sleepyHopOffset += this.sleepyHopVel * dt;
      if (this.sleepyHopOffset <= 0) {
        this.sleepyHopOffset = 0;
        this.sleepyHopVel = 0;
      }
    }

    if (this.chiefScoldPulse > 0) {
      this.chiefScoldPulse = Math.max(0, this.chiefScoldPulse - dt);
    }

    // Gentle nervous fidgeting in front of the Chief's desk!
    const fidgetX = this.sleepyDozeMode ? 0 : Math.sin(elapsed * 2.4) * 0.05;
    this.sleepy.doll.root.position.set(-0.52 + fidgetX, this.sleepyHopOffset, -0.45);
    this.sleepy.doll.root.rotation.set(0, Math.PI + Math.sin(elapsed * 1.8) * 0.08, 0);

    if (!isTalkingToPlayer) {
      this.exchangeTimer -= dt;
      if (this.exchangeTimer <= 0) {
        const exchanges = t().chiefLecture.officeExchanges;
        const ex = exchanges[this.exchangeIndex % exchanges.length];
        if (ex) {
          if (this.exchangeStep === 'chief') {
            this.chief.dialogueCloud.showTemporaryLine(ex.chiefLine, 4.1);
            this.chiefScoldPulse = 1.4;
            this.sleepyDozeMode = Boolean(ex.sleepyDozes);
            if (ex.startlesSleepy) {
              this.sleepyHopVel = 3.2;
            }
            this.exchangeStep = 'sleepy';
            this.exchangeTimer = 3.2;
          } else if (this.exchangeStep === 'sleepy') {
            this.sleepy.dialogueCloud.showTemporaryLine(ex.sleepyReply, 4.0);
            if (ex.sleepyDozes) {
              this.sleepyDozeMode = true;
            } else {
              this.sleepyDozeMode = false;
              this.sleepyHopVel = 2.0;
            }
            this.exchangeStep = 'pause';
            this.exchangeTimer = 3.8;
          } else {
            this.exchangeIndex = (this.exchangeIndex + 1) % exchanges.length;
            this.exchangeStep = 'chief';
            this.exchangeTimer = 1.6 + Math.random() * 1.2;
            this.sleepyDozeMode = false;
          }
        }
      }
    }

    // Keep both speakers strictly on the lecture script (never blurt unrelated solo/photo lines!)
    this.chief.dialogueCloud.deferRandomLine(2.5, true);
    this.sleepy.dialogueCloud.deferRandomLine(2.5, true);

    this.chief.doll.updateAnimation({
      dt,
      elapsed,
      speed: 0,
      maxSpeed: 4.5,
      verticalVelocity: 0,
      isGrounded: true,
      justLanded: false,
      sitting: true,
      pushing: !isTalkingToPlayer && this.chiefScoldPulse > 0,
      expression: isTalkingToPlayer ? 'happy' : 'angry',
    });
    this.chief.dialogueCloud.update(dt, elapsed, isTalkingToPlayer, 0, false, isNight);

    this.sleepy.doll.updateAnimation({
      dt,
      elapsed,
      speed: 0,
      maxSpeed: 4.0,
      verticalVelocity: this.sleepyHopVel,
      isGrounded: this.sleepyHopOffset <= 0.01,
      justLanded: false,
      expression: this.sleepyHopOffset > 0.04 ? 'surprised' : this.sleepyDozeMode ? 'sleepy' : 'blush',
    });
    this.sleepy.dialogueCloud.update(dt, elapsed, false, 0, false, isNight);
  }

  /** Advances background schedule, outdoor chase/escort, and indoor lecture completion. */
  public update(
    dt: number,
    elapsed: number,
    opts: {
      isPlayerIndoors: boolean;
      isPlayerInOffice: boolean;
      activeActor: RabbitActor;
      isBusyGlobal: boolean;
      isNight: boolean;
      canStartForActor: (actor: RabbitActor) => boolean;
      prepareActorForChase: (actor: RabbitActor) => void;
    }
  ): void {
    if (!this.chief || !this.sleepy || !this.officeDoor) return;

    // Abort cleanly if player switched to either rabbit
    if (
      this.phase !== 'idle' &&
      (opts.activeActor === this.chief || opts.activeActor === this.sleepy)
    ) {
      this.cancel(opts.isPlayerIndoors);
      return;
    }

    if (this.phase === 'lecturingInside') {
      if (opts.isPlayerInOffice) {
        // Never release them while the player is inside the Chief's Office watching!
        this.timer = Math.max(this.timer, 24);
        return;
      }
      this.timer -= dt;
      if (this.timer <= 0) {
        this.finishLecturingAndStepOut(opts.isPlayerIndoors);
      }
      return;
    }

    if (opts.isPlayerIndoors) {
      return;
    }

    if (opts.isBusyGlobal) {
      if (this.phase !== 'idle') {
        this.cancel(false);
      }
      return;
    }

    if (this.phase === 'idle') {
      if (!this.externalScheduling) {
        this.timer -= dt;
        if (this.timer <= 0) {
          const canSleepy =
            opts.activeActor !== this.sleepy && opts.canStartForActor(this.sleepy);
          const canChief =
            opts.activeActor !== this.chief &&
            (this.chief.indoorRoom === 'office' || opts.canStartForActor(this.chief));
          if (canSleepy && canChief) {
            const sPos = this.sleepy.doll.root.position;
            const sleepyDistFromPlaza = Math.hypot(
              sPos.x - PLAZA_CENTER_X,
              sPos.z - PLAZA_CENTER_Z
            );
            if (sleepyDistFromPlaza > PLAZA_TRIGGER_RADIUS) {
              // Gently guide 訓覺兔 toward the central plaza so the chase happens around town center
              const angle = Math.random() * Math.PI * 2;
              const r = 2.5 + Math.random() * 5.0;
              const tx = PLAZA_CENTER_X + Math.cos(angle) * r;
              const tz = PLAZA_CENTER_Z + Math.sin(angle) * r;
              this.sleepy.wanderTarget.set(tx, getTerrainHeight(tx, tz), tz);
              this.sleepy.pauseTimer = 0;
              this.timer = 7 + Math.random() * 5;
              return;
            }
            opts.prepareActorForChase(this.chief);
            opts.prepareActorForChase(this.sleepy);
            this.startOutdoorCatch(false);
          } else {
            this.timer = 14 + Math.random() * 10;
          }
        }
      }
      return;
    }

    this.phaseElapsed += dt;
    const phaseTimeout = this.phase === 'lecturingOutdoors' ? 38 : 42;
    if (this.phaseElapsed > phaseTimeout) {
      // Safety timeout so nobody ever gets stuck on an obstacle
      if (this.phase === 'lecturingOutdoors') {
        this.beginEscortToOffice();
      } else {
        this.enterLecturingInside(false);
      }
      return;
    }

    const chief = this.chief;
    const sleepy = this.sleepy;

    // Keep both speakers focused on the chase / lecture script outdoors
    chief.dialogueCloud.deferRandomLine(2.2, true);
    sleepy.dialogueCloud.deferRandomLine(2.2, true);

    if (this.phase === 'chasing') {
      const cPos = chief.doll.root.position;
      const sPos = sleepy.doll.root.position;
      const dx = sPos.x - cPos.x;
      const dz = sPos.z - cPos.z;
      const dist = Math.hypot(dx, dz);

      // Give at least ~3.5s of lively visible chasing before catching 訓覺兔!
      if (dist <= 1.65 && this.phaseElapsed >= 3.5) {
        this.beginOutdoorLecture();
        return;
      }

      // 吊頸兔 sprints quickly to close big gaps, then chases energetically!
      const baseChiefSpeed =
        dist > 11 ? 6.6 : this.phaseElapsed < 3.5 && dist < 3.4 ? 3.55 : 4.45;
      const chiefChaseSpeed = getActivityApproachSpeed(
        'chiefLecture',
        baseChiefSpeed,
        chief.doll.config.id
      );
      const chiefSpeed = stepRabbitTowardTarget(
        chief,
        sPos.x,
        sPos.z,
        chiefChaseSpeed,
        dt,
        9.0,
        this.colliders
      );
      cPos.y = getTerrainHeight(cPos.x, cPos.z);
      chief.doll.updateAnimation({
        dt,
        elapsed,
        speed: chiefSpeed,
        maxSpeed: 3.6,
        verticalVelocity: 0,
        isGrounded: true,
        justLanded: false,
        expression: 'angry',
      });

      // 訓覺兔 dashes around the chase anchor energetically at first, then tires out so Chief catches him!
      const awayX = dist > 0.01 ? dx / dist : 1;
      const awayZ = dist > 0.01 ? dz / dist : 0;
      const px = sPos.x - this.chaseAnchorX;
      const pz = sPos.z - this.chaseAnchorZ;
      const pDist = Math.hypot(px, pz);
      let steerX = awayX;
      let steerZ = awayZ;
      if (pDist > 0.5) {
        const inX = -px / pDist;
        const inZ = -pz / pDist;
        const tan1X = -inZ;
        const tan1Z = inX;
        const tanSign = tan1X * awayX + tan1Z * awayZ >= 0 ? 1 : -1;
        const tanX = tan1X * tanSign;
        const tanZ = tan1Z * tanSign;
        if (pDist > PLAZA_CHASE_RADIUS) {
          steerX = inX * 0.85 + tanX * 0.45;
          steerZ = inZ * 0.85 + tanZ * 0.45;
        } else {
          const edgeT = THREE.MathUtils.clamp(
            (pDist - PLAZA_CHASE_RADIUS * 0.45) / (PLAZA_CHASE_RADIUS * 0.55),
            0,
            1
          );
          steerX = awayX * (1 - edgeT) + (tanX * 0.7 + inX * 0.7) * edgeT;
          steerZ = awayZ * (1 - edgeT) + (tanZ * 0.7 + inZ * 0.7) * edgeT;
        }
        const sLen = Math.hypot(steerX, steerZ) || 1;
        steerX /= sLen;
        steerZ /= sLen;
      }
      // Run briskly for the first ~7s so players have plenty of time to spot the chase, then tire out!
      const sleepyFleeTargetSpeed =
        this.phaseElapsed < 3.5 && dist < 3.8
          ? 3.7
          : this.phaseElapsed < 7.5
            ? 2.95
            : 1.85;
      const fleeSpeed = stepRabbitTowardTarget(
        sleepy,
        sPos.x + steerX * 3.2,
        sPos.z + steerZ * 3.2,
        sleepyFleeTargetSpeed,
        dt,
        7.5,
        this.colliders
      );
      sPos.y = getTerrainHeight(sPos.x, sPos.z);
      sleepy.doll.updateAnimation({
        dt,
        elapsed,
        speed: fleeSpeed,
        maxSpeed: 3.4,
        verticalVelocity: 0,
        isGrounded: true,
        justLanded: false,
        sneaking: true,
        expression: 'surprised',
      });

      this.lineTimer -= dt;
      if (this.lineTimer <= 0) {
        const tr = t().chiefLecture;
        const chiefPool =
          this.lectureReason === 'stallTheft' ? tr.stallTheftChaseChiefLines : tr.chaseChiefLines;
        const sleepyPool =
          this.lectureReason === 'stallTheft' ? tr.stallTheftChaseSleepyLines : tr.chaseSleepyLines;
        chief.dialogueCloud.showTemporaryLine(pickLine(chiefPool), 3.6);
        sleepy.dialogueCloud.showTemporaryLine(pickLine(sleepyPool), 3.6);
        this.lineTimer = 4.2;
      }
      return;
    }

    if (this.phase === 'lecturingOutdoors') {
      const cPos = chief.doll.root.position;
      const sPos = sleepy.doll.root.position;
      const dx = sPos.x - cPos.x;
      const dz = sPos.z - cPos.z;
      const dist = Math.hypot(dx, dz) || 0.001;
      const dirX = dx / dist;
      const dirZ = dz / dist;

      // Gently adjust Chief's stance to a clear ~1.7m face-to-face lecturing distance
      let chiefStepSpeed = 0;
      if (dist > 2.05) {
        chiefStepSpeed = stepRabbitTowardTarget(
          chief,
          sPos.x - dirX * 1.65,
          sPos.z - dirZ * 1.65,
          2.2,
          dt,
          8.0,
          this.colliders
        );
      } else if (dist < 1.3) {
        chiefStepSpeed = stepRabbitTowardTarget(
          chief,
          sPos.x - dirX * 1.65,
          sPos.z - dirZ * 1.65,
          1.8,
          dt,
          8.0,
          this.colliders
        );
      }

      // Face each other sternly
      const chiefYaw = Math.atan2(sPos.x - cPos.x, sPos.z - cPos.z);
      const sleepyYaw = Math.atan2(cPos.x - sPos.x, cPos.z - sPos.z);
      const turnAlpha = 1 - Math.exp(-10 * dt);
      chief.doll.root.rotation.y +=
        Math.atan2(
          Math.sin(chiefYaw - chief.doll.root.rotation.y),
          Math.cos(chiefYaw - chief.doll.root.rotation.y)
        ) * turnAlpha;
      const nervousWobble = this.sleepyDozeMode ? 0 : Math.sin(elapsed * 2.5) * 0.09;
      const targetSleepyYaw = sleepyYaw + nervousWobble;
      sleepy.doll.root.rotation.y +=
        Math.atan2(
          Math.sin(targetSleepyYaw - sleepy.doll.root.rotation.y),
          Math.cos(targetSleepyYaw - sleepy.doll.root.rotation.y)
        ) * turnAlpha;

      // Animated hops when Chief yells & when 訓覺兔 gets startled!
      if (this.chiefHopOffset > 0 || this.chiefHopVel > 0) {
        this.chiefHopVel -= 22 * dt;
        this.chiefHopOffset += this.chiefHopVel * dt;
        if (this.chiefHopOffset <= 0) {
          this.chiefHopOffset = 0;
          this.chiefHopVel = 0;
        }
      }
      if (this.sleepyHopOffset > 0 || this.sleepyHopVel > 0) {
        this.sleepyHopVel -= 22 * dt;
        this.sleepyHopOffset += this.sleepyHopVel * dt;
        if (this.sleepyHopOffset <= 0) {
          this.sleepyHopOffset = 0;
          this.sleepyHopVel = 0;
        }
      }
      if (this.chiefScoldPulse > 0) {
        this.chiefScoldPulse = Math.max(0, this.chiefScoldPulse - dt);
      }

      cPos.y = getTerrainHeight(cPos.x, cPos.z) + this.chiefHopOffset;
      sPos.y = getTerrainHeight(sPos.x, sPos.z) + this.sleepyHopOffset;

      // Run back-and-forth public lecturing exchanges right outdoors!
      this.exchangeTimer -= dt;
      if (this.exchangeTimer <= 0) {
        const exchanges = t().chiefLecture.officeExchanges;
        const ex = exchanges[this.exchangeIndex % exchanges.length];
        if (ex) {
          if (this.exchangeStep === 'chief') {
            chief.dialogueCloud.showTemporaryLine(ex.chiefLine, 4.1);
            this.chiefScoldPulse = 1.65;
            this.chiefHopVel = ex.startlesSleepy ? 3.2 : 2.1;
            this.sleepyDozeMode = Boolean(ex.sleepyDozes);
            if (ex.startlesSleepy) {
              this.sleepyHopVel = 3.4;
            }
            this.exchangeStep = 'sleepy';
            this.exchangeTimer = 3.1;
          } else if (this.exchangeStep === 'sleepy') {
            sleepy.dialogueCloud.showTemporaryLine(ex.sleepyReply, 3.9);
            if (ex.sleepyDozes) {
              this.sleepyDozeMode = true;
            } else {
              this.sleepyDozeMode = false;
              this.sleepyHopVel = 2.0;
            }
            this.exchangeStep = 'pause';
            this.exchangeTimer = 3.2;
          } else {
            this.outdoorExchangesDone++;
            this.exchangeIndex = (this.exchangeIndex + 1) % exchanges.length;
            this.sleepyDozeMode = false;
            if (this.outdoorExchangesDone >= OUTDOOR_LECTURE_EXCHANGES) {
              this.beginEscortToOffice();
              return;
            }
            this.exchangeStep = 'chief';
            this.exchangeTimer = 0.85;
          }
        } else {
          this.beginEscortToOffice();
          return;
        }
      }

      chief.doll.updateAnimation({
        dt,
        elapsed,
        speed: chiefStepSpeed,
        maxSpeed: 3.4,
        verticalVelocity: this.chiefHopVel,
        isGrounded: this.chiefHopOffset <= 0.01,
        justLanded: false,
        pushing: this.chiefScoldPulse > 0,
        expression: 'angry',
      });
      sleepy.doll.updateAnimation({
        dt,
        elapsed,
        speed: 0,
        maxSpeed: 3.4,
        verticalVelocity: this.sleepyHopVel,
        isGrounded: this.sleepyHopOffset <= 0.01,
        justLanded: false,
        expression:
          this.sleepyHopOffset > 0.04
            ? 'surprised'
            : this.sleepyDozeMode
              ? 'sleepy'
              : 'blush',
      });
      return;
    }

    if (this.phase === 'escorting') {
      const doorPos = this.officeDoor.pos;
      const sPos = sleepy.doll.root.position;
      const cPos = chief.doll.root.position;

      const sDist = Math.hypot(doorPos.x - sPos.x, doorPos.z - sPos.z);
      const cDist = Math.hypot(doorPos.x - cPos.x, doorPos.z - cPos.z);

      if (sDist <= 1.6 && cDist <= 2.35) {
        this.enterLecturingInside(false);
        return;
      }

      // 訓覺兔 trudges reluctantly toward the Chief's Office door
      const sSpeed = stepRabbitTowardTarget(
        sleepy,
        doorPos.x,
        doorPos.z,
        2.35,
        dt,
        7.0,
        this.colliders
      );
      sPos.y = getTerrainHeight(sPos.x, sPos.z);
      sleepy.doll.updateAnimation({
        dt,
        elapsed,
        speed: sSpeed,
        maxSpeed: 3.4,
        verticalVelocity: 0,
        isGrounded: true,
        justLanded: false,
        expression: 'blush',
      });

      // 吊頸兔 marches right behind/beside 訓覺兔 making sure he doesn't escape!
      const toDoorX = sDist > 0.01 ? (doorPos.x - sPos.x) / sDist : 0;
      const toDoorZ = sDist > 0.01 ? (doorPos.z - sPos.z) / sDist : 1;
      const escortTargetX = sPos.x - toDoorX * 1.05 - toDoorZ * 0.45;
      const escortTargetZ = sPos.z - toDoorZ * 1.05 + toDoorX * 0.45;
      const cSpeed = stepRabbitTowardTarget(
        chief,
        escortTargetX,
        escortTargetZ,
        2.85,
        dt,
        8.0,
        this.colliders
      );
      cPos.y = getTerrainHeight(cPos.x, cPos.z);
      chief.doll.updateAnimation({
        dt,
        elapsed,
        speed: cSpeed,
        maxSpeed: 3.4,
        verticalVelocity: 0,
        isGrounded: true,
        justLanded: false,
        expression: 'angry',
      });

      this.lineTimer -= dt;
      if (this.lineTimer <= 0) {
        const tr = t().chiefLecture;
        chief.dialogueCloud.showTemporaryLine(pickLine(tr.escortChiefLines), 3.6);
        sleepy.dialogueCloud.showTemporaryLine(pickLine(tr.escortSleepyLines), 3.6);
        this.lineTimer = 4.8;
      }
    }
  }

  private startOutdoorCatch(
    isPlayerIndoors: boolean,
    reason: 'default' | 'stallTheft' = 'default'
  ): void {
    if (!this.chief || !this.sleepy || !this.officeDoor) return;

    for (const actor of [this.chief, this.sleepy]) {
      cancelNpcBbq(actor);
      cancelNpcPark(actor);
      cancelNpcPond(actor);
      cancelNpcMulledWine(actor);
      cancelNpcClothingStall(actor);
      cancelNpcPlazaBench(actor);
      if (actor.interactionMode !== 'none' || actor.inRingMatch) {
        clearInteraction(actor, false);
      }
      actor.indoorRoom = null;
      actor.isWalkingToIndoorDoor = false;
      actor.velocity.set(0, 0, 0);
    }

    if (!this.chief.doll.root.visible) {
      this.placeOutsideOfficeDoor(this.chief, 0, isPlayerIndoors);
    }
    this.chief.doll.root.visible = !isPlayerIndoors;
    this.sleepy.doll.root.visible = !isPlayerIndoors;
    this.sleepy.doll.setSweating(true);

    // Anchor the chase loop near the plaza when close, or near where 訓覺兔 was spotted
    const sPos = this.sleepy.doll.root.position;
    if (Math.hypot(sPos.x - PLAZA_CENTER_X, sPos.z - PLAZA_CENTER_Z) <= 22) {
      this.chaseAnchorX = PLAZA_CENTER_X;
      this.chaseAnchorZ = PLAZA_CENTER_Z;
    } else {
      this.chaseAnchorX = sPos.x;
      this.chaseAnchorZ = sPos.z;
    }

    this.lectureReason = reason;
    this.phase = 'chasing';
    this.phaseElapsed = 0;
    this.lineTimer = 4.0;
    this.chiefHopOffset = 0;
    this.chiefHopVel = 0;
    this.sleepyHopOffset = 0;
    this.sleepyHopVel = 0;
    this.chiefScoldPulse = 0;
    this.sleepyDozeMode = false;

    const tr = t().chiefLecture;
    const chiefPool =
      reason === 'stallTheft' ? tr.stallTheftChaseChiefLines : tr.chaseChiefLines;
    const sleepyPool =
      reason === 'stallTheft' ? tr.stallTheftChaseSleepyLines : tr.chaseSleepyLines;
    this.chief.dialogueCloud.showTemporaryLine(pickLine(chiefPool), 4.0);
    this.sleepy.dialogueCloud.showTemporaryLine(pickLine(sleepyPool), 4.0);
  }

  private beginOutdoorLecture(): void {
    if (!this.chief || !this.sleepy) return;
    this.phase = 'lecturingOutdoors';
    this.phaseElapsed = 0;
    this.outdoorExchangesDone = 0;
    const exchanges = t().chiefLecture.officeExchanges;
    this.exchangeIndex =
      this.lectureReason === 'stallTheft'
        ? 0
        : Math.floor(Math.random() * Math.max(1, exchanges.length));
    this.exchangeStep = 'chief';
    this.exchangeTimer = 3.2;
    this.chiefScoldPulse = 1.8;
    this.chiefHopOffset = 0;
    this.chiefHopVel = 2.6;
    this.sleepyHopOffset = 0;
    this.sleepyHopVel = 3.4;
    this.sleepyDozeMode = false;
    this.sleepy.doll.setSweating(true);

    const tr = t().chiefLecture;
    this.chief.dialogueCloud.showTemporaryLine(pickLine(tr.catchLines), 3.6);
    this.sleepy.dialogueCloud.showTemporaryLine(pickLine(tr.caughtLines), 3.6);
  }

  private beginEscortToOffice(): void {
    if (!this.chief || !this.sleepy) return;
    this.phase = 'escorting';
    this.phaseElapsed = 0;
    this.lineTimer = 4.2;
    this.chiefHopOffset = 0;
    this.chiefHopVel = 0;
    this.sleepyHopOffset = 0;
    this.sleepyHopVel = 0;
    this.chiefScoldPulse = 0;
    this.sleepyDozeMode = false;

    const tr = t().chiefLecture;
    this.chief.dialogueCloud.showTemporaryLine(pickLine(tr.escortChiefLines), 3.8);
    this.sleepy.dialogueCloud.showTemporaryLine(pickLine(tr.escortSleepyLines), 3.8);
  }

  private enterLecturingInside(_isPlayerIndoors: boolean): void {
    if (!this.chief || !this.sleepy || !this.officeDoor) return;
    this.phase = 'lecturingInside';
    this.phaseElapsed = 0;
    this.timer = 42 + Math.random() * 20;

    for (const actor of [this.chief, this.sleepy]) {
      cancelNpcBbq(actor);
      cancelNpcPark(actor);
      cancelNpcPond(actor);
      cancelNpcMulledWine(actor);
      cancelNpcClothingStall(actor);
      cancelNpcPlazaBench(actor);
      if (actor.interactionMode !== 'none' || actor.inRingMatch) {
        clearInteraction(actor, false);
      }
      actor.indoorRoom = 'office';
      actor.isWalkingToIndoorDoor = false;
      actor.velocity.set(0, 0, 0);
      actor.doll.root.position.copy(this.officeDoor.pos);
      actor.doll.root.visible = false;
      actor.doll.setSweating(false);
      actor.dialogueCloud.hideImmediately(0.2);
    }
  }

  private finishLecturingAndStepOut(isPlayerIndoors: boolean): void {
    if (!this.chief || !this.sleepy || !this.officeDoor) return;
    this.phase = 'idle';
    this.lectureReason = 'default';
    this.phaseElapsed = 0;
    this.timer = 65 + Math.random() * 40;

    this.chief.indoorRoom = null;
    this.sleepy.indoorRoom = null;
    this.chief.doll.setSweating(false);
    this.sleepy.doll.setSweating(false);

    this.placeOutsideOfficeDoor(this.chief, -0.65, isPlayerIndoors);
    this.placeOutsideOfficeDoor(this.sleepy, 0.65, isPlayerIndoors);

    if (!isPlayerIndoors) {
      const tr = t().chiefLecture;
      this.chief.dialogueCloud.showTemporaryLine(pickLine(tr.afterChiefLines), 4.2);
      this.sleepy.dialogueCloud.showTemporaryLine(pickLine(tr.afterSleepyLines), 4.2);
    }
  }

  private placeNearPlaza(
    actor: RabbitActor,
    x: number,
    z: number,
    isPlayerIndoors: boolean
  ): void {
    actor.doll.root.position.set(x, getTerrainHeight(x, z), z);
    resolveCircleCollisions(actor.doll.root.position, 0.45, this.colliders);
    actor.doll.root.position.y = getTerrainHeight(
      actor.doll.root.position.x,
      actor.doll.root.position.z
    );
    actor.velocity.set(0, 0, 0);
    actor.verticalVelocity = 0;
    actor.isGrounded = true;
    actor.pauseTimer = 0;
    actor.doll.root.visible = !isPlayerIndoors;
  }

  private placeOutsideOfficeDoor(
    actor: RabbitActor,
    lateralOffset: number,
    isPlayerIndoors: boolean
  ): void {
    if (!this.officeDoor) return;
    const door = this.officeDoor;
    const fwdX = Math.sin(door.rotY);
    const fwdZ = Math.cos(door.rotY);
    const rightX = Math.cos(door.rotY);
    const rightZ = -Math.sin(door.rotY);

    const sx = door.pos.x + fwdX * 0.75 + rightX * lateralOffset;
    const sz = door.pos.z + fwdZ * 0.75 + rightZ * lateralOffset;
    actor.doll.root.position.set(sx, getTerrainHeight(sx, sz), sz);
    resolveCircleCollisions(actor.doll.root.position, 0.45, this.colliders);
    actor.doll.root.position.y = getTerrainHeight(
      actor.doll.root.position.x,
      actor.doll.root.position.z
    );
    actor.doll.root.rotation.set(0, door.rotY, 0);
    actor.velocity.set(0, 0, 0);
    actor.verticalVelocity = 0;
    actor.isGrounded = true;
    actor.pauseTimer = 0.4;
    actor.wanderTarget.set(
      sx + fwdX * (3.2 + Math.random() * 2.0),
      getTerrainHeight(sx + fwdX * 3.5, sz + fwdZ * 3.5),
      sz + fwdZ * (3.2 + Math.random() * 2.0)
    );
    actor.doll.root.visible = !isPlayerIndoors;
  }
}
