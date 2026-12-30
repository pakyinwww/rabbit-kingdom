import * as THREE from 'three';
import { pickLine } from '../utils/random';
import { t } from '../i18n/translations';
import { getTerrainHeight, POND_CENTER, POND_RADIUS } from '../world/terrain';
import {
  resolveCircleCollisions,
  type ChristmasStallController,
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
import type { RabbitExpression } from './RabbitDoll';

type StallRole = 'noel' | 'willow' | 'bluebell' | 'heartie' | 'barnaby' | 'velvet' | 'clover' | 'maple';
const ALL_ROLES: StallRole[] = ['noel', 'heartie', 'barnaby', 'willow', 'bluebell', 'velvet', 'clover', 'maple'];

const MAX_EVENT_DURATION = 120.0;
const RECRUIT_CHECK_INTERVAL = 1.0;

interface RoleState {
  role: StallRole;
  actor: RabbitActor;
  sub: string;
  timer: number;
  lineTimer: number;
  targetPieceId: number;
  carriedPieceId: number;
  targetPos: THREE.Vector3;
  stuckTimer: number;
  avoidSide: number;
  counter: number; // blunders for willow, steals for bluebell
  tripDist: number;
  spokeArrive: boolean;
  angryTimer: number;
  done: boolean;
}

/**
 * Coordinates the chaotic 5-rabbit reaction whenever 聖誕兔's stall gets smashed by a vehicle:
 * - 聖誕兔 (noel): sweats profusely and frantically cleans up.
 * - 大B (heartie): reliably helps rebuild heavy structure & pick up parcels.
 * - 巨B (barnaby): also pitches in to haul heavy structure & scattered pieces.
 * - 蠢蠢 (willow): eagerly tries to help, but trips and drops/knocks things over.
 * - 訓覺兔 (bluebell): sneaks over in a bandit bandana and steals gift parcels.
 * - 木咀兔 (clover): chases down and catches 訓覺兔 red-handed, making her drop the gift & flee!
 * - 花裙兔 (maple): rushes over alongside 木咀兔 to furiously scold 訓覺兔 for stealing.
 * - 黑裙兔 (velvet): stands on the sidelines smoking a cigarette and watching.
 */
export class ChristmasStallEvent {
  private readonly stall: ChristmasStallController;
  private readonly colliders: CircleCollider[];
  private readonly cast: Record<StallRole, RabbitActor | null>;
  private readonly states = new Map<StallRole, RoleState>();

  private active = false;
  private eventTimer = 0;
  private recruitTimer = 0;
  private bluebellFinished = false;
  private readonly tmpVec = new THREE.Vector3();

  /** Optional hook to check if a rabbit is currently locked in another event (e.g. ChiefLectureEvent). */
  public isActorBlocked: ((actor: RabbitActor) => boolean) | null = null;
  /**
   * Optional handover hook called when 訓覺兔 is caught red-handed stealing Christmas gifts.
   * Returning true cuts off 訓覺兔's stealing loop and hands him straight to ChiefLectureEvent!
   */
  public onBluebellCaughtStealing: (() => boolean) | null = null;

  constructor(
    rabbits: RabbitActor[],
    stall: ChristmasStallController,
    colliders: CircleCollider[]
  ) {
    this.stall = stall;
    this.colliders = colliders;
    const byId = (id: StallRole) => rabbits.find((r) => r.doll.config.id === id) ?? null;
    this.cast = {
      noel: byId('noel'),
      willow: byId('willow'),
      bluebell: byId('bluebell'),
      heartie: byId('heartie'),
      barnaby: byId('barnaby'),
      velvet: byId('velvet'),
      clover: byId('clover'),
      maple: byId('maple'),
    };
  }

  public isActive(): boolean {
    return this.active;
  }

  public isActiveFor(actor: RabbitActor): boolean {
    if (!this.active) return false;
    for (const st of this.states.values()) {
      if (st.actor === actor) return true;
    }
    return false;
  }

  /** Triggered right when a car or bus smashes 聖誕兔's stall. */
  public trigger(activeActor: RabbitActor, cancelLampRepair: (actor: RabbitActor) => void): void {
    this.active = true;
    this.eventTimer = 0;
    this.recruitTimer = 0;
    this.bluebellFinished = false;
    this.states.clear();

    // Startle 聖誕兔 slightly right near the stall
    const noel = this.cast.noel;
    if (noel && noel !== activeActor) {
      noel.verticalVelocity = 4.6;
      noel.isGrounded = false;
    }

    this.recruitAvailable(activeActor, cancelLampRepair);
  }

  /** Cleanly releases one rabbit (e.g. player switches to them, talks, or takes a photo). */
  public releaseActor(actor: RabbitActor): void {
    for (const [role, st] of this.states.entries()) {
      if (st.actor !== actor) continue;
      this.cleanupRole(st);
      this.states.delete(role);
      return;
    }
  }

  /** Releases all participants (leaving stall in whatever state it's currently in). */
  public cancelAll(): void {
    for (const st of this.states.values()) {
      this.cleanupRole(st);
    }
    this.states.clear();
    this.active = false;
  }

  /** Advances global event lifecycle, recruitment, and safety timeout. */
  public update(dt: number, activeActor: RabbitActor, cancelLampRepair: (actor: RabbitActor) => void): void {
    if (!this.active) return;

    this.eventTimer += dt;
    if (this.eventTimer > MAX_EVENT_DURATION && this.stall.isBroken()) {
      this.stall.restoreAllImmediately();
    }

    if (!this.stall.isBroken()) {
      this.finishEvent();
      return;
    }

    this.recruitTimer -= dt;
    if (this.recruitTimer <= 0) {
      this.recruitTimer = RECRUIT_CHECK_INTERVAL;
      this.recruitAvailable(activeActor, cancelLampRepair);
    }

    // Release anyone who became player-controlled or interrupted
    for (const [role, st] of Array.from(this.states.entries())) {
      const a = st.actor;
      if (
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
        st.done
      ) {
        this.cleanupRole(st);
        this.states.delete(role);
      }
    }
  }

  /** Updates movement, animations, and props for a participating NPC rabbit. */
  public updateActor(actor: RabbitActor, dt: number, elapsed: number): void {
    let st: RoleState | undefined;
    for (const candidate of this.states.values()) {
      if (candidate.actor === actor) {
        st = candidate;
        break;
      }
    }
    if (!st) return;

    if (st.angryTimer > 0) st.angryTimer = Math.max(0, st.angryTimer - dt);
    if (st.lineTimer > 0) st.lineTimer -= dt;

    switch (st.role) {
      case 'noel':
        this.updateNoel(st, dt, elapsed);
        break;
      case 'heartie':
        this.updateHelper(st, dt, elapsed, true);
        break;
      case 'barnaby':
        this.updateHelper(st, dt, elapsed, false);
        break;
      case 'willow':
        this.updateWillow(st, dt, elapsed);
        break;
      case 'bluebell':
        this.updateBluebell(st, dt, elapsed);
        break;
      case 'velvet':
        this.updateVelvet(st, dt, elapsed);
        break;
      case 'clover':
        this.updateClover(st, dt, elapsed);
        break;
      case 'maple':
        this.updateMaple(st, dt, elapsed);
        break;
    }
  }

  private recruitAvailable(activeActor: RabbitActor, cancelLampRepair: (actor: RabbitActor) => void): void {
    for (const role of ALL_ROLES) {
      if (this.states.has(role)) continue;
      // Don't re-recruit 訓覺兔, 木咀兔, or 花裙兔 once the stealing spree is over or late in the event
      if (
        (role === 'bluebell' || role === 'clover' || role === 'maple') &&
        (this.bluebellFinished || this.eventTimer > 30)
      ) {
        continue;
      }
      if ((role === 'clover' || role === 'maple') && !this.states.has('bluebell')) {
        continue;
      }
      const actor = this.cast[role];
      if (!actor || actor === activeActor) continue;
      if (
        this.isActorBlocked?.(actor) ||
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
        actor.vehicleTransition !== null
      ) {
        continue;
      }

      if (actor.isRepairingLamp || actor.isReplacingBbqFood) {
        cancelLampRepair(actor);
      }
      cancelNpcBbq(actor);
      cancelNpcPark(actor);
      cancelNpcPond(actor);
      cancelNpcMulledWine(actor);
      cancelNpcClothingStall(actor);
      actor.noelPourTimer = 0;
      actor.noelPourTargetPos = null;
      actor.doll.setMulledWinePitcherVisible(false);
      if (actor.interactionMode !== 'none') clearInteraction(actor, false);
      actor.doll.setRoastingFood(null);
      actor.doll.setWrenchVisible(false);
      actor.doll.setBbqTrayVisible(false);
      actor.velocity.set(0, 0, 0);
      actor.isInStallEvent = true;

      const st: RoleState = {
        role,
        actor,
        sub: 'seek',
        timer: 0,
        lineTimer: 3.5 + Math.random() * 3.0,
        targetPieceId: -1,
        carriedPieceId: -1,
        targetPos: new THREE.Vector3(this.stall.x, this.stall.y, this.stall.z),
        stuckTimer: 0,
        avoidSide: Math.random() < 0.5 ? 1 : -1,
        counter: 0,
        tripDist: 3.0,
        spokeArrive: false,
        angryTimer: 0,
        done: false,
      };

      const lines = t().christmasStall;
      if (role === 'noel') {
        st.sub = 'shock';
        st.timer = 0.85;
        actor.doll.setSweating(true);
        actor.dialogueCloud.showTemporaryLine(pickLine(lines.noelShockLines), 4.0);
        st.lineTimer = 5.5 + Math.random() * 2.5;
      } else if (role === 'heartie') {
        st.sub = 'seek';
        actor.dialogueCloud.showTemporaryLine(pickLine(lines.heartieArriveLines), 3.8);
        st.lineTimer = 6.5 + Math.random() * 3.0;
      } else if (role === 'barnaby') {
        st.sub = 'seek';
        actor.dialogueCloud.showTemporaryLine(pickLine(lines.barnabyArriveLines), 3.8);
        st.lineTimer = 7.0 + Math.random() * 3.0;
      } else if (role === 'willow') {
        st.sub = 'arrive';
        st.targetPos.set(this.stall.x - 2.2, this.stall.y, this.stall.z - 2.8);
        actor.dialogueCloud.showTemporaryLine(pickLine(lines.willowArriveLines), 3.8);
      } else if (role === 'bluebell') {
        st.sub = 'seek';
        actor.doll.setBandanaForced(true);
      } else if (role === 'velvet') {
        st.sub = 'walkToSpot';
        st.targetPos.set(this.stall.x + 5.6, this.stall.y, this.stall.z - 2.6);
        resolveCircleCollisions(st.targetPos, 0.45, this.colliders);
        st.targetPos.y = getTerrainHeight(st.targetPos.x, st.targetPos.z);
        st.lineTimer = 4.5 + Math.random() * 3.0;
      } else if (role === 'clover') {
        st.sub = 'watch';
        st.targetPos.set(this.stall.x - 5.8, this.stall.y, this.stall.z - 3.2);
        resolveCircleCollisions(st.targetPos, 0.45, this.colliders);
        st.targetPos.y = getTerrainHeight(st.targetPos.x, st.targetPos.z);
      } else if (role === 'maple') {
        st.sub = 'watch';
        st.targetPos.set(this.stall.x - 4.4, this.stall.y, this.stall.z - 4.6);
        resolveCircleCollisions(st.targetPos, 0.45, this.colliders);
        st.targetPos.y = getTerrainHeight(st.targetPos.x, st.targetPos.z);
      }

      this.states.set(role, st);
    }
  }

  private cleanupRole(st: RoleState): void {
    if (st.carriedPieceId >= 0) {
      this.stall.releasePieceToScattered(st.carriedPieceId);
      st.carriedPieceId = -1;
    }
    const a = st.actor;
    a.isInStallEvent = false;
    a.doll.setSweating(false);
    a.doll.setSmoking(false);
    a.doll.setWrenchVisible(false);
    a.doll.setBandanaForced(false);
  }

  private finishEvent(): void {
    const lines = t().christmasStall;
    const noelSt = this.states.get('noel');
    if (noelSt) {
      noelSt.actor.dialogueCloud.showTemporaryLine(pickLine(lines.noelDoneLines), 4.2);
      if (noelSt.actor.isGrounded) {
        noelSt.actor.verticalVelocity = 3.8;
        noelSt.actor.isGrounded = false;
      }
    }
    const heartieSt = this.states.get('heartie');
    if (heartieSt) {
      heartieSt.actor.dialogueCloud.showTemporaryLine(pickLine(lines.heartieDoneLines), 4.0);
    }
    const barnabySt = this.states.get('barnaby');
    if (barnabySt) {
      barnabySt.actor.dialogueCloud.showTemporaryLine(pickLine(lines.barnabyDoneLines), 4.0);
    }
    const velvetSt = this.states.get('velvet');
    if (velvetSt && velvetSt.sub === 'watching') {
      velvetSt.actor.dialogueCloud.showTemporaryLine(pickLine(lines.velvetDoneLines), 3.6);
    }

    for (const st of this.states.values()) {
      this.cleanupRole(st);
    }
    this.states.clear();
    this.active = false;
  }

  private countUnrestored(): number {
    let n = 0;
    for (const p of this.stall.pieces) {
      if (p.state !== 'intact') n++;
    }
    return n;
  }

  private findNearestScattered(
    fromPos: THREE.Vector3,
    filter?: (heavy: boolean, kind: 'structure' | 'parcel') => boolean
  ): number {
    let bestId = -1;
    let bestDistSq = Infinity;
    for (const p of this.stall.pieces) {
      if (p.state !== 'scattered') continue;
      if (filter && !filter(p.heavy, p.kind)) continue;
      this.stall.getPieceWorldPosition(p.id, this.tmpVec);
      const dx = this.tmpVec.x - fromPos.x;
      const dz = this.tmpVec.z - fromPos.z;
      const dSq = dx * dx + dz * dz;
      if (dSq < bestDistSq) {
        bestDistSq = dSq;
        bestId = p.id;
      }
    }
    return bestId;
  }

  private findDropoffSpot(actorPos: THREE.Vector3, out: THREE.Vector3): void {
    const dx = actorPos.x - this.stall.x;
    const dz = actorPos.z - this.stall.z;
    const len = Math.hypot(dx, dz);
    const nx = len > 0.1 ? dx / len : 0;
    const nz = len > 0.1 ? dz / len : -1;
    out.set(this.stall.x + nx * 1.55, this.stall.y, this.stall.z + nz * 1.55);
  }

  private triggerNoelScold(kind: 'willow' | 'bluebell'): void {
    const noelSt = this.states.get('noel');
    if (!noelSt) return;
    noelSt.angryTimer = 2.4;
    const lines = t().christmasStall;
    const pool = kind === 'willow' ? lines.noelScoldWillowLines : lines.noelScoldBluebellLines;
    noelSt.actor.dialogueCloud.showTemporaryLine(pickLine(pool), 3.4);
  }

  // --- 聖誕兔 (noel): Sweating & frantically tidying up ---
  private updateNoel(st: RoleState, dt: number, elapsed: number): void {
    const actor = st.actor;
    const pos = actor.doll.root.position;
    let speed = 0;
    let tidying = false;
    let carrying = false;
    const expr: RabbitExpression = st.angryTimer > 0 ? 'angry' : 'surprised';

    if (st.sub === 'shock') {
      st.timer -= dt;
      this.facePoint(actor, this.stall.x, this.stall.z, dt);
      if (st.timer <= 0) st.sub = 'seek';
    } else if (st.sub === 'seek') {
      let id = this.findNearestScattered(pos, (_h, k) => k === 'parcel');
      if (id < 0) id = this.findNearestScattered(pos, (h) => !h);
      if (id < 0) id = this.findNearestScattered(pos);
      if (id >= 0) {
        st.targetPieceId = id;
        st.sub = 'walkToPiece';
      } else {
        this.facePoint(actor, this.stall.x, this.stall.z, dt);
      }
    } else if (st.sub === 'walkToPiece') {
      const piece = this.stall.pieces[st.targetPieceId];
      if (!piece || piece.state !== 'scattered') {
        st.targetPieceId = -1;
        st.sub = 'seek';
      } else {
        this.stall.getPieceWorldPosition(piece.id, this.tmpVec);
        const dist = Math.hypot(this.tmpVec.x - pos.x, this.tmpVec.z - pos.z);
        if (dist <= 0.95) {
          if (this.stall.claimPiece(piece.id, 'noel')) {
            st.carriedPieceId = piece.id;
            st.sub = 'pickup';
            st.timer = piece.heavy ? 1.55 : 0.95;
          } else {
            st.sub = 'seek';
          }
        } else {
          const runSpd = getActivityApproachSpeed('christmasStall', 2.6, actor.doll.config.id);
          speed = this.stepToward(st, actor, this.tmpVec.x, this.tmpVec.z, runSpd, dt);
        }
      }
    } else if (st.sub === 'pickup') {
      tidying = true;
      st.timer -= dt;
      this.updateCarriedPiece(st, actor);
      if (st.timer <= 0) {
        this.findDropoffSpot(pos, st.targetPos);
        st.sub = 'carryBack';
      }
    } else if (st.sub === 'carryBack') {
      carrying = true;
      const carried = this.stall.pieces[st.carriedPieceId];
      const carrySpd = carried?.heavy ? 1.15 : 2.1;
      const dist = Math.hypot(st.targetPos.x - pos.x, st.targetPos.z - pos.z);
      if (dist <= 1.2) {
        st.sub = 'place';
        st.timer = carried?.heavy ? 1.3 : 0.7;
      } else {
        speed = this.stepToward(st, actor, st.targetPos.x, st.targetPos.z, carrySpd, dt);
      }
      this.updateCarriedPiece(st, actor);
    } else if (st.sub === 'place') {
      tidying = true;
      this.facePoint(actor, this.stall.x, this.stall.z, dt);
      st.timer -= dt;
      if (st.timer <= 0) {
        if (st.carriedPieceId >= 0) {
          this.stall.restorePiece(st.carriedPieceId, true);
          st.carriedPieceId = -1;
        }
        st.targetPieceId = -1;
        st.sub = 'seek';
      }
    }

    if (st.lineTimer <= 0 && st.angryTimer <= 0 && st.sub !== 'shock') {
      st.lineTimer = 6.0 + Math.random() * 3.0;
      actor.dialogueCloud.showTemporaryLine(pickLine(t().christmasStall.noelTidyLines), 3.4);
    }

    const justLanded = this.stepGrounding(actor, dt);
    actor.doll.updateAnimation({
      dt,
      elapsed,
      speed,
      maxSpeed: 4.5,
      verticalVelocity: actor.verticalVelocity,
      isGrounded: actor.isGrounded,
      justLanded,
      tidying,
      carrying,
      expression: expr,
    });
  }

  // --- 大B (heartie) & 巨B (barnaby): Reliably rebuild structure & parcels (slow when hauling heavy items!) ---
  private updateHelper(st: RoleState, dt: number, elapsed: number, useWrench: boolean): void {
    const actor = st.actor;
    const pos = actor.doll.root.position;
    let speed = 0;
    let tidying = false;
    let carrying = false;
    let repairing = false;
    const isGiant = st.role === 'barnaby';

    if (st.sub === 'seek') {
      if (useWrench) actor.doll.setWrenchVisible(false);
      // Prioritize heavy structure pieces first so the stall visibly gets rebuilt!
      let id = this.findNearestScattered(pos, (h) => h);
      if (id < 0) id = this.findNearestScattered(pos);
      if (id >= 0) {
        st.targetPieceId = id;
        st.sub = 'walkToPiece';
      } else {
        this.facePoint(actor, this.stall.x, this.stall.z, dt);
      }
    } else if (st.sub === 'walkToPiece') {
      const piece = this.stall.pieces[st.targetPieceId];
      if (!piece || piece.state !== 'scattered') {
        st.targetPieceId = -1;
        st.sub = 'seek';
      } else {
        this.stall.getPieceWorldPosition(piece.id, this.tmpVec);
        const dist = Math.hypot(this.tmpVec.x - pos.x, this.tmpVec.z - pos.z);
        if (dist <= 1.1) {
          if (this.stall.claimPiece(piece.id, st.role)) {
            st.carriedPieceId = piece.id;
            st.sub = 'pickup';
            st.timer = piece.heavy ? (isGiant ? 1.05 : 1.15) : 0.65;
          } else {
            st.sub = 'seek';
          }
        } else {
          const baseSpd = dist > 16 ? (isGiant ? 4.6 : 4.8) : (isGiant ? 3.0 : 3.2);
          const moveSpd = getActivityApproachSpeed('christmasStall', baseSpd, actor.doll.config.id);
          speed = this.stepToward(st, actor, this.tmpVec.x, this.tmpVec.z, moveSpd, dt);
        }
      }
    } else if (st.sub === 'pickup') {
      tidying = true;
      st.timer -= dt;
      this.updateCarriedPiece(st, actor);
      if (st.timer <= 0) {
        this.findDropoffSpot(pos, st.targetPos);
        st.sub = 'carryBack';
      }
    } else if (st.sub === 'carryBack') {
      carrying = true;
      const piece = this.stall.pieces[st.carriedPieceId];
      const carrySpd = piece?.heavy
        ? (isGiant ? 1.55 : 1.45)
        : (isGiant ? 2.5 : 2.6);
      const dist = Math.hypot(st.targetPos.x - pos.x, st.targetPos.z - pos.z);
      if (dist <= 1.35) {
        st.sub = 'place';
        st.timer = piece?.heavy ? (isGiant ? 1.25 : 1.45) : 0.6;
        if (useWrench && piece?.heavy) actor.doll.setWrenchVisible(true);
      } else {
        speed = this.stepToward(st, actor, st.targetPos.x, st.targetPos.z, carrySpd, dt);
      }
      this.updateCarriedPiece(st, actor);
    } else if (st.sub === 'place') {
      const piece = this.stall.pieces[st.carriedPieceId];
      repairing = useWrench && Boolean(piece?.heavy);
      tidying = !repairing;
      this.facePoint(actor, this.stall.x, this.stall.z, dt);
      st.timer -= dt;
      if (st.timer <= 0) {
        if (st.carriedPieceId >= 0) {
          this.stall.restorePiece(st.carriedPieceId, true);
          st.carriedPieceId = -1;
        }
        if (useWrench) actor.doll.setWrenchVisible(false);
        st.targetPieceId = -1;
        st.sub = 'seek';
      }
    }

    if (st.lineTimer <= 0 && (st.sub === 'carryBack' || st.sub === 'place')) {
      st.lineTimer = 7.5 + Math.random() * 3.5;
      const pool = isGiant ? t().christmasStall.barnabyHelpLines : t().christmasStall.heartieHelpLines;
      actor.dialogueCloud.showTemporaryLine(pickLine(pool), 3.6);
    }

    const justLanded = this.stepGrounding(actor, dt);
    actor.doll.updateAnimation({
      dt,
      elapsed,
      speed,
      maxSpeed: 4.0,
      verticalVelocity: actor.verticalVelocity,
      isGrounded: actor.isGrounded,
      justLanded,
      tidying,
      carrying,
      repairing,
      expression: 'happy',
    });
  }

  // --- 蠢蠢 (willow): Tries to help, but makes a bigger mess! ---
  private updateWillow(st: RoleState, dt: number, elapsed: number): void {
    const actor = st.actor;
    const pos = actor.doll.root.position;
    let speed = 0;
    let tidying = false;
    let carrying = false;
    let tripping = false;
    let expr: RabbitExpression = 'happy';

    const shouldStopSabotage = st.counter >= 3 || this.countUnrestored() <= 2 || this.eventTimer > 65;

    if (st.sub === 'arrive') {
      const dist = Math.hypot(st.targetPos.x - pos.x, st.targetPos.z - pos.z);
      if (dist <= 3.5) {
        st.sub = shouldStopSabotage ? 'cheer' : 'seek';
      } else {
        speed = this.stepToward(st, actor, st.targetPos.x, st.targetPos.z, dist > 16 ? 6.2 : 4.8, dt);
      }
    } else if (st.sub === 'seek') {
      if (shouldStopSabotage) {
        st.sub = 'cheer';
        actor.dialogueCloud.showTemporaryLine(pickLine(t().christmasStall.willowGiveUpLines), 3.8);
      } else {
        let id = this.findNearestScattered(pos, (h) => !h);
        if (id < 0) id = this.findNearestScattered(pos);
        if (id >= 0) {
          st.targetPieceId = id;
          st.sub = 'walkToPiece';
        } else {
          this.facePoint(actor, this.stall.x, this.stall.z, dt);
        }
      }
    } else if (st.sub === 'walkToPiece') {
      const piece = this.stall.pieces[st.targetPieceId];
      if (!piece || piece.state !== 'scattered' || shouldStopSabotage) {
        st.targetPieceId = -1;
        st.sub = shouldStopSabotage ? 'cheer' : 'seek';
      } else {
        this.stall.getPieceWorldPosition(piece.id, this.tmpVec);
        const dist = Math.hypot(this.tmpVec.x - pos.x, this.tmpVec.z - pos.z);
        if (dist <= 1.0) {
          if (this.stall.claimPiece(piece.id, 'willow')) {
            st.carriedPieceId = piece.id;
            st.sub = 'pickup';
            st.timer = 0.4;
            st.tripDist = Math.random() < 0.45 ? 1.55 : 2.8 + Math.random() * 1.4;
          } else {
            st.sub = 'seek';
          }
        } else {
          speed = this.stepToward(st, actor, this.tmpVec.x, this.tmpVec.z, 4.6, dt);
        }
      }
    } else if (st.sub === 'pickup') {
      tidying = true;
      st.timer -= dt;
      this.updateCarriedPiece(st, actor);
      if (st.timer <= 0) {
        this.findDropoffSpot(pos, st.targetPos);
        st.sub = 'carryBack';
      }
    } else if (st.sub === 'carryBack') {
      carrying = true;
      const dist = Math.hypot(st.targetPos.x - pos.x, st.targetPos.z - pos.z);
      if (dist <= st.tripDist) {
        // Whoops! Trip and fling the piece flying!
        st.sub = 'tripping';
        st.timer = 0.85;
        st.counter++;
        if (st.carriedPieceId >= 0) {
          const ang = Math.random() * Math.PI * 2;
          const fling = 4.2 + Math.random() * 2.4;
          this.stall.scatterPiece(
            st.carriedPieceId,
            Math.cos(ang) * fling,
            5.2 + Math.random() * 2.0,
            Math.sin(ang) * fling
          );
          st.carriedPieceId = -1;
        }
        // If tripping right next to the stall, also knock 1 already-restored light piece off!
        if (st.tripDist <= 1.8 && this.countUnrestored() < this.stall.pieces.length - 1) {
          const intactLight = this.stall.pieces.find((p) => p.state === 'intact' && !p.heavy);
          if (intactLight) {
            const ang2 = Math.random() * Math.PI * 2;
            this.stall.scatterPiece(
              intactLight.id,
              Math.cos(ang2) * 3.8,
              4.6,
              Math.sin(ang2) * 3.8
            );
          }
        }
        actor.dialogueCloud.showTemporaryLine(pickLine(t().christmasStall.willowDropLines), 3.6);
        if (Math.random() < 0.65) {
          this.triggerNoelScold('willow');
        }
      } else {
        speed = this.stepToward(st, actor, st.targetPos.x, st.targetPos.z, 4.4, dt);
        this.updateCarriedPiece(st, actor);
      }
    } else if (st.sub === 'tripping') {
      tripping = true;
      expr = 'surprised';
      st.timer -= dt;
      if (st.timer <= 0) {
        st.sub = 'pause';
        st.timer = 2.6;
      }
    } else if (st.sub === 'pause') {
      expr = 'blush';
      this.facePoint(actor, this.stall.x, this.stall.z, dt);
      st.timer -= dt;
      if (st.timer <= 0) {
        st.sub = shouldStopSabotage ? 'cheer' : 'seek';
        if (st.sub === 'cheer') {
          actor.dialogueCloud.showTemporaryLine(pickLine(t().christmasStall.willowGiveUpLines), 3.8);
        }
      }
    } else if (st.sub === 'cheer') {
      expr = 'blush';
      const distToStall = Math.hypot(pos.x - this.stall.x, pos.z - this.stall.z);
      if (distToStall < 3.4) {
        const dx = pos.x - this.stall.x;
        const dz = pos.z - this.stall.z;
        const len = Math.max(0.1, Math.hypot(dx, dz));
        speed = this.stepToward(
          st,
          actor,
          this.stall.x + (dx / len) * 3.8,
          this.stall.z + (dz / len) * 3.8,
          3.2,
          dt
        );
      } else {
        this.facePoint(actor, this.stall.x, this.stall.z, dt);
      }
    }

    const justLanded = this.stepGrounding(actor, dt);
    actor.doll.updateAnimation({
      dt,
      elapsed,
      speed,
      maxSpeed: 4.5,
      verticalVelocity: actor.verticalVelocity,
      isGrounded: actor.isGrounded,
      justLanded,
      tidying,
      carrying,
      tripping,
      expression: expr,
    });
  }

  // --- 訓覺兔 (bluebell): Sneaks over and steals gift parcels ---
  private updateBluebell(st: RoleState, dt: number, elapsed: number): void {
    const actor = st.actor;
    const pos = actor.doll.root.position;
    let speed = 0;
    let sneaking = false;
    let carrying = false;
    let expr: RabbitExpression = 'sleepy';

    if (st.sub === 'seek') {
      // Cap 訓覺兔's stealing spree so he frees up quickly for other activities instead of looping all event
      if (st.counter >= 2 || this.eventTimer > 36 || this.eventTimer > MAX_EVENT_DURATION - 12) {
        this.bluebellFinished = true;
        st.done = true;
        return;
      }
      sneaking = true;
      let id = this.findNearestScattered(pos, (_h, k) => k === 'parcel');
      // If all parcels were put back already, swipe one off the counter!
      if (id < 0 && st.counter < 1 && this.eventTimer < 26 && this.countUnrestored() >= 2) {
        const intactParcel = this.stall.pieces.find((p) => p.state === 'intact' && p.kind === 'parcel');
        if (intactParcel) id = intactParcel.id;
      }
      if (id >= 0) {
        st.targetPieceId = id;
        st.sub = 'walkToPiece';
      } else {
        const dist = Math.hypot(this.stall.x - pos.x, this.stall.z - pos.z);
        if (dist > 4.2) {
          const runSpd = getActivityApproachSpeed(
            'christmasStall',
            dist > 16 ? 5.8 : 4.2,
            actor.doll.config.id
          );
          speed = this.stepToward(st, actor, this.stall.x, this.stall.z, runSpd, dt);
        } else {
          this.bluebellFinished = true;
          st.done = true;
        }
      }
    } else if (st.sub === 'walkToPiece') {
      sneaking = true;
      const piece = this.stall.pieces[st.targetPieceId];
      if (!piece || (piece.state !== 'scattered' && piece.state !== 'intact')) {
        st.targetPieceId = -1;
        st.sub = 'seek';
      } else {
        this.stall.getPieceWorldPosition(piece.id, this.tmpVec);
        const dist = Math.hypot(this.tmpVec.x - pos.x, this.tmpVec.z - pos.z);
        if (!st.spokeArrive && dist < 8.5) {
          st.spokeArrive = true;
          actor.dialogueCloud.showTemporaryLine(pickLine(t().christmasStall.bluebellSneakLines), 3.4);
        }
        if (dist <= 1.05) {
          if (piece.state === 'intact') {
            this.stall.scatterPiece(piece.id, 0, 0.2, 0);
          }
          if (this.stall.claimPiece(piece.id, 'bluebell')) {
            st.carriedPieceId = piece.id;
            st.sub = 'stealRun';
            this.pickStashSpot(st.targetPos);
            actor.dialogueCloud.showTemporaryLine(pickLine(t().christmasStall.bluebellStealLines), 3.6);
            if (Math.random() < 0.7) {
              this.triggerNoelScold('bluebell');
            }
          } else {
            st.sub = 'seek';
          }
        } else {
          const runSpd = getActivityApproachSpeed(
            'christmasStall',
            dist > 16 ? 5.8 : 4.2,
            actor.doll.config.id
          );
          speed = this.stepToward(st, actor, this.tmpVec.x, this.tmpVec.z, runSpd, dt);
        }
      }
    } else if (st.sub === 'stealRun') {
      carrying = true;
      expr = 'happy';
      const dist = Math.hypot(st.targetPos.x - pos.x, st.targetPos.z - pos.z);
      if (dist <= 1.1) {
        st.sub = 'stashPause';
        st.timer = 3.5;
        actor.dialogueCloud.showTemporaryLine(pickLine(t().christmasStall.bluebellStashLines), 3.2);
      } else {
        speed = this.stepToward(st, actor, st.targetPos.x, st.targetPos.z, 4.2, dt);
      }
      this.updateCarriedPiece(st, actor);
    } else if (st.sub === 'stashPause') {
      carrying = true;
      expr = 'happy';
      this.facePoint(actor, this.stall.x, this.stall.z, dt);
      this.updateCarriedPiece(st, actor);
      st.timer -= dt;
      if (st.timer <= 0) {
        if (st.carriedPieceId >= 0) {
          const ang = Math.random() * Math.PI * 2;
          this.stall.scatterPiece(
            st.carriedPieceId,
            Math.cos(ang) * 1.1,
            2.2,
            Math.sin(ang) * 1.1
          );
          st.carriedPieceId = -1;
        }
        st.counter++;
        st.sub = 'cooldown';
        st.timer = 5.0 + Math.random() * 5.0;
      }
    } else if (st.sub === 'cooldown') {
      this.facePoint(actor, this.stall.x, this.stall.z, dt);
      st.timer -= dt;
      if (st.timer <= 0) {
        st.spokeArrive = false;
        actor.dialogueCloud.showTemporaryLine(pickLine(t().christmasStall.bluebellRetryLines), 3.4);
        st.sub = 'seek';
      }
    } else if (st.sub === 'fleeing') {
      expr = 'surprised';
      st.timer -= dt;
      speed = this.stepToward(st, actor, st.targetPos.x, st.targetPos.z, 7.6, dt);
      if (st.timer <= 0) {
        if (st.counter < 1 && this.eventTimer < 28) {
          // Lay low briefly before sneaking back once more
          st.sub = 'cooldown';
          st.timer = 5.0 + Math.random() * 4.0;
        } else {
          this.bluebellFinished = true;
          st.done = true;
        }
      }
    } else if (st.sub === 'doneWait') {
      this.bluebellFinished = true;
      st.done = true;
    }

    const justLanded = this.stepGrounding(actor, dt);
    actor.doll.updateAnimation({
      dt,
      elapsed,
      speed,
      maxSpeed: 4.5,
      verticalVelocity: actor.verticalVelocity,
      isGrounded: actor.isGrounded,
      justLanded,
      sneaking,
      carrying,
      expression: expr,
    });
  }

  private pickStashSpot(out: THREE.Vector3): void {
    for (let attempt = 0; attempt < 10; attempt++) {
      // Bias slightly south-west / west / north-west away from the stall so it stays inside the village
      const ang = Math.PI * 0.55 + (Math.random() - 0.5) * Math.PI * 1.4;
      const dist = 8.0 + Math.random() * 3.0;
      const sx = this.stall.x + Math.cos(ang) * dist;
      const sz = this.stall.z + Math.sin(ang) * dist;
      if (Math.hypot(sx - POND_CENTER.x, sz - POND_CENTER.z) < POND_RADIUS + 2.5) continue;
      if (sz > 38) continue;
      out.set(sx, getTerrainHeight(sx, sz), sz);
      resolveCircleCollisions(out, 0.5, this.colliders);
      return;
    }
    out.set(this.stall.x - 8.5, getTerrainHeight(this.stall.x - 8.5, this.stall.z - 2.0), this.stall.z - 2.0);
  }

  /**
   * Attempts to cut off 訓覺兔's stealing spree and hand him directly to ChiefLectureEvent.
   * Returns true if 吊頸兔 took over the chase.
   */
  private handoverBluebellToChief(bluebellSt: RoleState): boolean {
    if (!this.onBluebellCaughtStealing) return false;
    bluebellSt.actor.isInStallEvent = false;
    if (!this.onBluebellCaughtStealing()) {
      bluebellSt.actor.isInStallEvent = true;
      return false;
    }
    bluebellSt.carriedPieceId = -1;
    bluebellSt.targetPieceId = -1;
    bluebellSt.actor.doll.setBandanaForced(false);
    bluebellSt.actor.doll.setWrenchVisible(false);
    bluebellSt.actor.doll.setSmoking(false);
    this.states.delete('bluebell');
    this.bluebellFinished = true;
    return true;
  }

  // --- 木咀兔 (clover): Catches 訓覺兔 stealing so she drops the gift & flees! ---
  private updateClover(st: RoleState, dt: number, elapsed: number): void {
    const actor = st.actor;
    const pos = actor.doll.root.position;
    let speed = 0;
    let pushing = false;
    let expr: RabbitExpression = 'angry';

    const bluebellSt = this.states.get('bluebell');
    const bluebellHolding =
      bluebellSt !== undefined &&
      bluebellSt.carriedPieceId >= 0 &&
      (bluebellSt.sub === 'stealRun' || bluebellSt.sub === 'stashPause');

    if (st.sub === 'scolding') {
      st.timer -= dt;
      pushing = st.timer > 1.4;
      expr = st.timer > 0.7 ? 'angry' : 'happy';
      if (bluebellSt) {
        const bp = bluebellSt.actor.doll.root.position;
        this.facePoint(actor, bp.x, bp.z, dt);
      } else {
        this.facePoint(actor, this.stall.x, this.stall.z, dt);
      }
      if (st.timer <= 0) {
        actor.dialogueCloud.showTemporaryLine(pickLine(t().christmasStall.cloverDoneLines), 3.4);
        st.sub = 'watch';
        st.spokeArrive = false;
      }
    } else if (!bluebellSt || this.bluebellFinished) {
      st.done = true;
    } else if (bluebellHolding) {
      if (!st.spokeArrive) {
        st.spokeArrive = true;
        actor.dialogueCloud.showTemporaryLine(pickLine(t().christmasStall.cloverChaseLines), 3.6);
      }
      const bp = bluebellSt.actor.doll.root.position;
      const dist = Math.hypot(bp.x - pos.x, bp.z - pos.z);
      if (dist <= 1.35) {
        // Caught 訓覺兔 red-handed!
        this.facePoint(actor, bp.x, bp.z, dt);
        if (actor.isGrounded) {
          actor.verticalVelocity = 3.8;
          actor.isGrounded = false;
        }
        st.sub = 'scolding';
        st.timer = 2.0;

        // 訓覺兔 drops the stolen parcel immediately!
        const ang = Math.random() * Math.PI * 2;
        this.stall.scatterPiece(
          bluebellSt.carriedPieceId,
          Math.cos(ang) * 1.4,
          2.8,
          Math.sin(ang) * 1.4
        );
        bluebellSt.carriedPieceId = -1;
        bluebellSt.targetPieceId = -1;

        // Try cutting off the stealing spree and handing 訓覺兔 straight to Village Chief 吊頸兔!
        const handedToChief = this.handoverBluebellToChief(bluebellSt);
        if (handedToChief) {
          actor.dialogueCloud.showTemporaryLine(
            pickLine(t().christmasStall.cloverCallChiefLines),
            4.0
          );
          const mapleSt = this.states.get('maple');
          if (mapleSt && mapleSt.sub !== 'scolding') {
            mapleSt.sub = 'scolding';
            mapleSt.timer = 2.2;
            mapleSt.spokeArrive = true;
            mapleSt.actor.dialogueCloud.showTemporaryLine(
              pickLine(t().christmasStall.mapleCallChiefLines),
              4.0
            );
          }
        } else {
          actor.dialogueCloud.showTemporaryLine(pickLine(t().christmasStall.cloverCatchLines), 3.8);
          bluebellSt.sub = 'fleeing';
          bluebellSt.timer = 2.6;

          const awayX = bp.x - pos.x;
          const awayZ = bp.z - pos.z;
          const awayLen = Math.max(0.1, Math.hypot(awayX, awayZ));
          const fx = bp.x + (awayX / awayLen) * 18.0;
          const fz = bp.z + (awayZ / awayLen) * 18.0;
          bluebellSt.targetPos.set(fx, getTerrainHeight(fx, fz), fz);
          if (bluebellSt.actor.isGrounded) {
            bluebellSt.actor.verticalVelocity = 4.4;
            bluebellSt.actor.isGrounded = false;
          }
          bluebellSt.actor.dialogueCloud.showTemporaryLine(
            pickLine(t().christmasStall.bluebellCaughtLines),
            3.6
          );
        }
      } else {
        const chaseSpd = dist > 18 ? 9.8 : 7.4;
        speed = this.stepToward(st, actor, bp.x, bp.z, chaseSpd, dt);
      }
    } else {
      // Wait nearby keeping a suspicious eye on 訓覺兔 / the stall
      expr = 'neutral';
      const dist = Math.hypot(st.targetPos.x - pos.x, st.targetPos.z - pos.z);
      if (dist > 0.6) {
        const spd = dist > 18 ? 9.2 : 5.6;
        speed = this.stepToward(st, actor, st.targetPos.x, st.targetPos.z, spd, dt);
      } else {
        const bp = bluebellSt.actor.doll.root.position;
        this.facePoint(actor, bp.x, bp.z, dt);
      }
    }

    const justLanded = this.stepGrounding(actor, dt);
    actor.doll.updateAnimation({
      dt,
      elapsed,
      speed,
      maxSpeed: 5.5,
      verticalVelocity: actor.verticalVelocity,
      isGrounded: actor.isGrounded,
      justLanded,
      pushing,
      expression: expr,
    });
  }

  // --- 花裙兔 (maple): Rushes over to furiously scold 訓覺兔 for stealing ---
  private updateMaple(st: RoleState, dt: number, elapsed: number): void {
    const actor = st.actor;
    const pos = actor.doll.root.position;
    let speed = 0;
    let pushing = false;
    let expr: RabbitExpression = 'angry';

    const bluebellSt = this.states.get('bluebell');
    const bluebellStealing =
      bluebellSt !== undefined &&
      bluebellSt.carriedPieceId >= 0 &&
      (bluebellSt.sub === 'stealRun' || bluebellSt.sub === 'stashPause');

    if (st.sub === 'scolding') {
      st.timer -= dt;
      pushing = st.timer > 1.2;
      if (bluebellSt) {
        const bp = bluebellSt.actor.doll.root.position;
        this.facePoint(actor, bp.x, bp.z, dt);
      } else {
        this.facePoint(actor, this.stall.x, this.stall.z, dt);
      }
      if (st.timer <= 0) {
        actor.dialogueCloud.showTemporaryLine(pickLine(t().christmasStall.mapleDoneLines), 3.6);
        st.sub = 'watch';
        st.spokeArrive = false;
      }
    } else if (!bluebellSt || this.bluebellFinished) {
      st.done = true;
    } else if (bluebellSt.sub === 'fleeing') {
      const bp = bluebellSt.actor.doll.root.position;
      this.facePoint(actor, bp.x, bp.z, dt);
      if (!st.spokeArrive) {
        st.spokeArrive = true;
        actor.dialogueCloud.showTemporaryLine(pickLine(t().christmasStall.mapleScoldLines), 3.8);
        if (actor.isGrounded) {
          actor.verticalVelocity = 3.4;
          actor.isGrounded = false;
        }
      }
      st.sub = 'scolding';
      st.timer = 2.4;
    } else if (bluebellStealing) {
      const bp = bluebellSt.actor.doll.root.position;
      const dist = Math.hypot(bp.x - pos.x, bp.z - pos.z);
      if (dist <= 2.3) {
        this.facePoint(actor, bp.x, bp.z, dt);
        pushing = true;
        if (!st.spokeArrive || st.lineTimer <= 0) {
          st.spokeArrive = true;
          st.lineTimer = 4.2;
          actor.dialogueCloud.showTemporaryLine(pickLine(t().christmasStall.mapleScoldLines), 3.8);
          if (actor.isGrounded) {
            actor.verticalVelocity = 3.6;
            actor.isGrounded = false;
          }
        }
        // If 木咀兔 isn't available (e.g. player-controlled), 花裙兔's scolding also scares 訓覺兔 into dropping it!
        if (!this.states.has('clover') && dist <= 1.65) {
          const ang = Math.random() * Math.PI * 2;
          this.stall.scatterPiece(
            bluebellSt.carriedPieceId,
            Math.cos(ang) * 1.4,
            2.6,
            Math.sin(ang) * 1.4
          );
          bluebellSt.carriedPieceId = -1;
          bluebellSt.targetPieceId = -1;

          const handedToChief = this.handoverBluebellToChief(bluebellSt);
          if (handedToChief) {
            actor.dialogueCloud.showTemporaryLine(
              pickLine(t().christmasStall.mapleCallChiefLines),
              4.0
            );
          } else {
            bluebellSt.sub = 'fleeing';
            bluebellSt.timer = 2.6;
            const awayX = bp.x - pos.x;
            const awayZ = bp.z - pos.z;
            const awayLen = Math.max(0.1, Math.hypot(awayX, awayZ));
            const fx = bp.x + (awayX / awayLen) * 18.0;
            const fz = bp.z + (awayZ / awayLen) * 18.0;
            bluebellSt.targetPos.set(fx, getTerrainHeight(fx, fz), fz);
            bluebellSt.actor.dialogueCloud.showTemporaryLine(
              pickLine(t().christmasStall.bluebellCaughtLines),
              3.6
            );
          }
          st.sub = 'scolding';
          st.timer = 2.2;
        }
      } else {
        const chaseSpd = dist > 18 ? 8.8 : 6.4;
        speed = this.stepToward(st, actor, bp.x, bp.z, chaseSpd, dt);
      }
    } else {
      expr = 'neutral';
      const dist = Math.hypot(st.targetPos.x - pos.x, st.targetPos.z - pos.z);
      if (dist > 0.6) {
        const spd = dist > 18 ? 8.4 : 5.2;
        speed = this.stepToward(st, actor, st.targetPos.x, st.targetPos.z, spd, dt);
      } else {
        const bp = bluebellSt.actor.doll.root.position;
        this.facePoint(actor, bp.x, bp.z, dt);
      }
    }

    const justLanded = this.stepGrounding(actor, dt);
    actor.doll.updateAnimation({
      dt,
      elapsed,
      speed,
      maxSpeed: 5.2,
      verticalVelocity: actor.verticalVelocity,
      isGrounded: actor.isGrounded,
      justLanded,
      pushing,
      expression: expr,
    });
  }

  // --- 黑裙兔 (velvet): Stands on the sidelines smoking & watching ---
  private updateVelvet(st: RoleState, dt: number, elapsed: number): void {
    const actor = st.actor;
    const pos = actor.doll.root.position;
    let speed = 0;
    let smoking = false;
    let expr: RabbitExpression = 'neutral';

    if (st.sub === 'walkToSpot') {
      const dist = Math.hypot(st.targetPos.x - pos.x, st.targetPos.z - pos.z);
      if (dist <= 0.45) {
        st.sub = 'watching';
        actor.doll.setSmoking(true);
        actor.dialogueCloud.showTemporaryLine(pickLine(t().christmasStall.velvetWatchLines), 4.0);
        st.lineTimer = 6.5 + Math.random() * 3.5;
      } else {
        const spd = dist > 16 ? 5.2 : 3.4;
        speed = this.stepToward(st, actor, st.targetPos.x, st.targetPos.z, spd, dt);
      }
    } else if (st.sub === 'watching') {
      smoking = true;
      this.facePoint(actor, this.stall.x, this.stall.z, dt);
      const cycle = (elapsed * 0.28) % 1;
      expr = cycle > 0.62 && cycle < 0.88 ? 'sleepy' : 'neutral';
      if (st.lineTimer <= 0) {
        st.lineTimer = 6.5 + Math.random() * 3.5;
        actor.dialogueCloud.showTemporaryLine(pickLine(t().christmasStall.velvetWatchLines), 4.0);
      }
    }

    const justLanded = this.stepGrounding(actor, dt);
    actor.doll.updateAnimation({
      dt,
      elapsed,
      speed,
      maxSpeed: 4.0,
      verticalVelocity: actor.verticalVelocity,
      isGrounded: actor.isGrounded,
      justLanded,
      smoking,
      expression: expr,
    });
  }

  private updateCarriedPiece(st: RoleState, actor: RabbitActor): void {
    if (st.carriedPieceId < 0) return;
    const pos = actor.doll.root.position;
    const yaw = actor.doll.root.rotation.y;
    const scale = actor.doll.config.scale ?? 1;
    this.tmpVec.set(
      pos.x + Math.sin(yaw) * 0.58 * scale,
      pos.y + 0.82 * scale,
      pos.z + Math.cos(yaw) * 0.58 * scale
    );
    this.stall.carryPieceToWorld(st.carriedPieceId, this.tmpVec, yaw);
  }

  private stepToward(
    _st: RoleState,
    actor: RabbitActor,
    tx: number,
    tz: number,
    moveSpeed: number,
    dt: number
  ): number {
    return stepRabbitTowardTarget(actor, tx, tz, moveSpeed, dt, 10, this.colliders, 0.38);
  }

  private facePoint(actor: RabbitActor, tx: number, tz: number, dt: number): void {
    const pos = actor.doll.root.position;
    const dx = tx - pos.x;
    const dz = tz - pos.z;
    if (Math.hypot(dx, dz) < 0.05) return;
    const faceYaw = Math.atan2(dx, dz);
    const diff = Math.atan2(
      Math.sin(faceYaw - actor.doll.root.rotation.y),
      Math.cos(faceYaw - actor.doll.root.rotation.y)
    );
    actor.doll.root.rotation.y += diff * (1 - Math.exp(-12 * dt));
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
