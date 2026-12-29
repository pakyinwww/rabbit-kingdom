import * as THREE from 'three';
import { getLocale, t } from '../i18n/translations';
import { FOUNDER_WANG_DIALOGUES } from '../i18n/founderWangDialogues';
import { getTerrainHeight } from '../world/terrain';
import { resolveCircleCollisions, type CircleCollider } from '../world/CottageVillage';
import {
  cancelNpcBbq,
  cancelNpcClothingStall,
  cancelNpcMulledWine,
  cancelNpcPark,
  cancelNpcPond,
  cancelRabbitHomeRoutine,
  clearInteraction,
  stepRabbitTowardTarget,
  type RabbitActor,
} from './rabbitFamily';
import type { KungFuPose, RabbitExpression } from './RabbitDoll';
import { FounderWangDoll, type FounderWangPose } from './FounderWangDoll';

export type FounderPatrolPhase =
  | 'idle'
  | 'enter'
  | 'gather'
  | 'circle'
  | 'kickQueue'
  | 'farewell'
  | 'leave';

type KickerSubPhase = 'lunge' | 'kick' | 'return';

interface PatrolParticipant {
  actor: RabbitActor;
  slotIndex: number;
  baseAngle: number;
  arrived: boolean;
  hopPhase: number;
  lineCooldown: number;
  kicked: boolean;
  celebratingTimer: number;
}

const ENTER_POS = { x: 0.4, z: 33.5 };
const PLAZA_SPOT = { x: 0.25, z: 0.2 };
const EXIT_POS = { x: 0.4, z: 36.0 };

const RECRUIT_TRIGGER_Z = 22.0;
const GATHER_MAX_DURATION = 8.0;
const CIRCLE_DURATION = 6.6;
const CIRCLE_ANGULAR_SPEED = 1.65;
const FAREWELL_DURATION = 2.4;
const LEAVE_MAX_DURATION = 16.0;
const MAX_TOTAL_EVENT_DURATION = 95.0;

function pickLine(lines: string[]): string {
  return lines[Math.floor(Math.random() * lines.length)];
}

function lerpYaw(obj: THREE.Object3D, targetYaw: number, speed: number, dt: number): void {
  let diff = targetYaw - obj.rotation.y;
  while (diff > Math.PI) diff -= Math.PI * 2;
  while (diff < -Math.PI) diff += Math.PI * 2;
  obj.rotation.y += diff * (1 - Math.exp(-speed * dt));
}

/**
 * Periodic village patrol event for 創村夫婦其中一位：王柏然 (Wang Pak-Yin):
 * 1. Every so often, 王柏然 strolls into the village plaza wearing his matte black winter jacket
 *    and yellow flower sunglasses.
 * 2. All available village rabbits rush over and form a ring around him, then circle
 *    around him together for a lively spell!
 * 3. One by one, every rabbit in the ring steps in to kick him once to say hi!
 * 4. After everyone says hi, 王柏然 waves goodbye and strolls back out of the village.
 */
export class FounderPatrolEvent {
  public readonly founder: FounderWangDoll;
  private readonly rabbits: RabbitActor[];
  private readonly colliders: CircleCollider[];

  private phase: FounderPatrolPhase = 'idle';
  private cooldownTimer = 18 + Math.random() * 8;
  private phaseTimer = 0;
  private totalTimer = 0;
  private recruited = false;
  private founderLineTimer = 0;
  private orbitOffset = 0;
  private orbitDir = 1;
  private ringRadius = 3.0;
  private moveSpeed = 0;
  private kickCount = 0;
  private playerKickCooldown = 0;
  private talkingToPlayer = false;
  private chatWaveTimer = 0;
  private passingChatCooldown = 2.5;
  private pendingFounderReplyTimer = -1;
  private pendingFounderReplyText = '';

  private readonly participants: PatrolParticipant[] = [];
  private activeKickerIndex = -1;
  private kickerSubPhase: KickerSubPhase = 'lunge';
  private kickerSubTimer = 0;
  private kickerImpactDone = false;

  constructor(
    parent: THREE.Object3D,
    rabbits: RabbitActor[],
    colliders: CircleCollider[],
    sharedFounder?: FounderWangDoll
  ) {
    this.rabbits = rabbits;
    this.colliders = colliders;

    if (sharedFounder) {
      this.founder = sharedFounder;
    } else {
      this.founder = new FounderWangDoll();
      this.founder.root.visible = false;
      parent.add(this.founder.root);
    }
  }

  public isActive(): boolean {
    return this.phase !== 'idle';
  }

  public getPhase(): FounderPatrolPhase {
    return this.phase;
  }

  public isActiveFor(actor: RabbitActor): boolean {
    if (this.phase === 'idle') return false;
    return this.participants.some((p) => p.actor === actor);
  }

  public getFounderPosition(): THREE.Vector3 | null {
    return this.phase === 'idle' ? null : this.founder.root.position;
  }

  public isTalkingToPlayer(): boolean {
    return this.talkingToPlayer && this.phase !== 'idle';
  }

  /** Postpones the next scheduled outdoor patrol (used by dev-mode indoor QA). */
  public delayNextPatrol(minSeconds: number): void {
    if (this.phase === 'idle') {
      this.cooldownTimer = Math.max(this.cooldownTimer, minSeconds);
    }
  }

  /** Pauses or resumes 王柏然's patrol while the player is chatting with him in DialogueBox. */
  public setTalkingToPlayer(talking: boolean): void {
    this.talkingToPlayer = talking;
    if (talking) {
      this.pendingFounderReplyTimer = -1;
      this.pendingFounderReplyText = '';
    }
  }

  /** Triggers a lively 3D reaction from 王柏然 during an interactive DialogueBox chat. */
  public reactToPlayerChat(kicked: boolean): void {
    if (kicked) {
      this.founder.triggerKickReaction();
    } else {
      this.chatWaveTimer = 1.2;
    }
  }

  /** Exposes 王柏然's dialogue cloud so the bottom-left Dialogue Log records his lines live. */
  public getFounderDialogueCloud(): {
    id: string;
    name: string;
    furColor: string;
    shirtColor: string;
    cloud: FounderWangDoll['dialogueCloud'];
    visible: boolean;
  } {
    return {
      id: 'founderWang',
      name: t().founderPatrol.founderName,
      furColor: '#f5c71a',
      shirtColor: '#22262e',
      cloud: this.founder.dialogueCloud,
      visible: this.founder.root.visible,
    };
  }

  /** Gently keeps the player from clipping straight through 王柏然's body. */
  public resolvePlayerCollision(playerPos: THREE.Vector3, playerRadius = 0.45): void {
    if (this.phase === 'idle' || !this.founder.root.visible) return;
    const fp = this.founder.root.position;
    const dx = playerPos.x - fp.x;
    const dz = playerPos.z - fp.z;
    const minDist = playerRadius + 0.48;
    const distSq = dx * dx + dz * dz;
    if (distSq < minDist * minDist && distSq > 1e-6) {
      const dist = Math.sqrt(distSq);
      const push = minDist - dist;
      playerPos.x += (dx / dist) * push;
      playerPos.z += (dz / dist) * push;
    }
  }

  /**
   * Lets the player rabbit join in and kick 王柏然 once to say hi (via Shove or Kung Fu)!
   * Returns true if the player was close enough and greeted him.
   */
  public tryPlayerKickGreeting(player: RabbitActor): boolean {
    if (this.phase === 'idle' || !this.founder.root.visible) return false;
    if (this.playerKickCooldown > 0) return false;

    const pPos = player.doll.root.position;
    const fPos = this.founder.root.position;
    const dist = Math.hypot(pPos.x - fPos.x, pPos.z - fPos.z);
    if (dist > 4.0) return false;

    this.playerKickCooldown = 1.4;
    const faceFounderYaw = Math.atan2(fPos.x - pPos.x, fPos.z - pPos.z);
    player.doll.root.rotation.y = faceFounderYaw;
    const facePlayerYaw = Math.atan2(pPos.x - fPos.x, pPos.z - fPos.z);
    this.founder.root.rotation.y = facePlayerYaw;

    this.founder.triggerKickReaction();
    const tr = t().founderPatrol;
    this.founder.dialogueCloud.showTemporaryLine(pickLine(tr.founderPlayerKickedLines), 3.6);
    player.dialogueCloud.showTemporaryLine(pickLine(tr.rabbitKickHiLines), 3.0);
    return true;
  }

  /** Cleanly releases one rabbit (e.g., player switched to them, talked to them, or photo mode). */
  public releaseActor(actor: RabbitActor): void {
    const idx = this.participants.findIndex((p) => p.actor === actor);
    if (idx < 0) return;
    this.cleanupParticipant(this.participants[idx]);
    this.participants.splice(idx, 1);

    if (this.phase === 'kickQueue') {
      if (idx < this.activeKickerIndex) {
        this.activeKickerIndex -= 1;
      } else if (idx === this.activeKickerIndex) {
        this.startNextKicker();
      }
    }
    this.recomputeRingSlots();
  }

  /** Immediately cancels the patrol and releases all rabbits (e.g., during Dojo Raid or Proposal). */
  public cancelAll(): void {
    if (this.phase === 'idle') return;
    this.releaseAllParticipants(false);
    this.founder.root.visible = false;
    this.founder.dialogueCloud.hideImmediately(2.0);
    this.phase = 'idle';
    this.phaseTimer = 0;
    this.totalTimer = 0;
    this.recruited = false;
    this.talkingToPlayer = false;
    this.chatWaveTimer = 0;
    this.pendingFounderReplyTimer = -1;
    this.pendingFounderReplyText = '';
    this.cooldownTimer = 45 + Math.random() * 25;
  }

  /** Starts a patrol immediately (used by the periodic timer and optional debug/trigger hooks). */
  public startPatrol(): void {
    if (this.phase !== 'idle') return;

    this.phase = 'enter';
    this.phaseTimer = 0;
    this.totalTimer = 0;
    this.recruited = false;
    this.founderLineTimer = 0.6;
    this.orbitOffset = 0;
    this.orbitDir = Math.random() < 0.5 ? 1 : -1;
    this.kickCount = 0;
    this.activeKickerIndex = -1;
    this.talkingToPlayer = false;
    this.chatWaveTimer = 0;
    this.passingChatCooldown = 2.0;
    this.pendingFounderReplyTimer = -1;
    this.pendingFounderReplyText = '';
    this.participants.length = 0;

    const startY = getTerrainHeight(ENTER_POS.x, ENTER_POS.z);
    this.founder.root.position.set(ENTER_POS.x, startY, ENTER_POS.z);
    this.founder.root.rotation.set(
      0,
      Math.atan2(PLAZA_SPOT.x - ENTER_POS.x, PLAZA_SPOT.z - ENTER_POS.z),
      0
    );
    this.founder.root.visible = true;
    this.founder.dialogueCloud.showTemporaryLine(
      pickLine(t().founderPatrol.founderEnterLines),
      4.4
    );
  }

  /** Main per-frame update for scheduling, 王柏然 movement/animations, and phase transitions. */
  public update(
    dt: number,
    elapsed: number,
    activeActor: RabbitActor,
    blockedByMajorEvent: boolean,
    cancelRoutines: (actor: RabbitActor) => void,
    isNight: boolean
  ): void {
    if (this.playerKickCooldown > 0) {
      this.playerKickCooldown = Math.max(0, this.playerKickCooldown - dt);
    }

    if (blockedByMajorEvent) {
      if (this.phase !== 'idle') {
        this.cancelAll();
      }
      return;
    }

    if (this.phase === 'idle') {
      this.cooldownTimer -= dt;
      if (this.cooldownTimer <= 0) {
        this.startPatrol();
      }
      return;
    }

    if (this.chatWaveTimer > 0) {
      this.chatWaveTimer = Math.max(0, this.chatWaveTimer - dt);
    }

    // While the player is chatting with 王柏然 in DialogueBox, pause his patrol movement & timers!
    if (this.talkingToPlayer) {
      const fPos = this.founder.root.position;
      const pPos = activeActor.doll.root.position;
      lerpYaw(this.founder.root, Math.atan2(pPos.x - fPos.x, pPos.z - fPos.z), 9, dt);
      fPos.y = getTerrainHeight(fPos.x, fPos.z);
      this.founder.update({
        dt,
        elapsed,
        pose: this.chatWaveTimer > 0 ? 'wave' : 'idle',
        moveSpeed: 0,
      });
      this.founder.dialogueCloud.update(dt, elapsed, true, 0, false, isNight);
      return;
    }

    this.phaseTimer += dt;
    this.totalTimer += dt;
    if (this.totalTimer > MAX_TOTAL_EVENT_DURATION && this.phase !== 'leave') {
      this.beginFarewell();
    }

    // Deliver delayed banter reply to a passing NPC rabbit
    if (this.pendingFounderReplyTimer >= 0) {
      this.pendingFounderReplyTimer -= dt;
      if (this.pendingFounderReplyTimer <= 0) {
        this.pendingFounderReplyTimer = -1;
        if (this.pendingFounderReplyText) {
          this.founder.dialogueCloud.showTemporaryLine(this.pendingFounderReplyText, 3.6);
          this.pendingFounderReplyText = '';
        }
      }
    }

    // Spontaneous 2-line cloud banter when 王柏然 strolls past an outdoor NPC rabbit
    if (this.phase === 'enter' || this.phase === 'leave') {
      this.passingChatCooldown -= dt;
      if (this.passingChatCooldown <= 0 && this.pendingFounderReplyTimer < 0) {
        this.tryNpcPassingBanter(activeActor);
      }
    }

    // Release any participant that became player-controlled or interrupted
    for (let i = this.participants.length - 1; i >= 0; i--) {
      const a = this.participants[i].actor;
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
        a.isInStallEvent ||
        a.isInDojoRaidEvent
      ) {
        this.releaseActor(a);
      }
    }

    const fPos = this.founder.root.position;
    let founderPose: FounderWangPose = 'idle';
    this.moveSpeed = 0;

    if (this.phase === 'enter') {
      founderPose = 'walk';
      const dx = PLAZA_SPOT.x - fPos.x;
      const dz = PLAZA_SPOT.z - fPos.z;
      const dist = Math.hypot(dx, dz);
      const walkSpeed = 3.2;

      if (!this.recruited && fPos.z <= RECRUIT_TRIGGER_Z) {
        this.recruited = true;
        this.recruitVillagers(activeActor, cancelRoutines);
      }

      this.founderLineTimer -= dt;
      if (this.founderLineTimer <= 0 && dist > 4.5) {
        this.founder.dialogueCloud.showTemporaryLine(
          pickLine(t().founderPatrol.founderPatrolLines),
          4.0
        );
        this.founderLineTimer = 5.4;
      }

      if (dist < 0.35) {
        if (!this.recruited) {
          this.recruited = true;
          this.recruitVillagers(activeActor, cancelRoutines);
        }
        this.phase = 'gather';
        this.phaseTimer = 0;
        this.founder.dialogueCloud.showTemporaryLine(
          pickLine(t().founderPatrol.founderPlazaArriveLines),
          4.2
        );
      } else {
        const step = Math.min(dist, walkSpeed * dt);
        fPos.x += (dx / dist) * step;
        fPos.z += (dz / dist) * step;
        this.moveSpeed = walkSpeed;
        lerpYaw(this.founder.root, Math.atan2(dx, dz), 7, dt);
      }
    } else if (this.phase === 'gather') {
      founderPose = 'idle';
      // Gently look toward approaching bunnies / player
      const lookX = activeActor.doll.root.position.x - fPos.x;
      const lookZ = activeActor.doll.root.position.z - fPos.z;
      lerpYaw(this.founder.root, Math.atan2(lookX, lookZ), 2.5, dt);

      if (this.participants.length === 0) {
        // Nobody outside right now — wave briefly and head off
        if (this.phaseTimer > 3.0) {
          this.beginFarewell();
        }
      } else {
        const arrivedCount = this.participants.filter((p) => p.arrived).length;
        const readyRatio = arrivedCount / this.participants.length;
        if (
          (readyRatio >= 0.8 && this.phaseTimer >= 1.5) ||
          arrivedCount === this.participants.length ||
          this.phaseTimer >= GATHER_MAX_DURATION
        ) {
          this.phase = 'circle';
          this.phaseTimer = 0;
          this.founderLineTimer = 3.2;
          this.founder.dialogueCloud.showTemporaryLine(
            pickLine(t().founderPatrol.founderSurroundedLines),
            4.0
          );
        }
      }
    } else if (this.phase === 'circle') {
      founderPose = 'surrounded';
      this.orbitOffset += this.orbitDir * CIRCLE_ANGULAR_SPEED * dt;
      // 王柏然 spins gently trying to follow all the rabbits circling him!
      this.founder.root.rotation.y += this.orbitDir * 1.15 * dt;

      this.founderLineTimer -= dt;
      if (this.founderLineTimer <= 0) {
        this.founder.dialogueCloud.showTemporaryLine(
          pickLine(t().founderPatrol.founderCirclingLines),
          3.8
        );
        this.founderLineTimer = 3.8;
      }

      if (this.phaseTimer >= CIRCLE_DURATION) {
        this.phase = 'kickQueue';
        this.phaseTimer = 0;
        this.activeKickerIndex = -1;
        this.kickCount = 0;
        this.startNextKicker();
      }
    } else if (this.phase === 'kickQueue') {
      founderPose = 'idle';
      this.updateKickQueue(dt);
    } else if (this.phase === 'farewell') {
      founderPose = 'wave';
      const lookX = activeActor.doll.root.position.x - fPos.x;
      const lookZ = activeActor.doll.root.position.z - fPos.z;
      lerpYaw(this.founder.root, Math.atan2(lookX, lookZ), 4.5, dt);

      if (this.phaseTimer >= FAREWELL_DURATION) {
        this.phase = 'leave';
        this.phaseTimer = 0;
      }
    } else if (this.phase === 'leave') {
      founderPose = 'leave';
      const dx = EXIT_POS.x - fPos.x;
      const dz = EXIT_POS.z - fPos.z;
      const dist = Math.hypot(dx, dz);
      const leaveSpeed = 3.5;

      if (dist < 0.6 || this.phaseTimer >= LEAVE_MAX_DURATION) {
        this.finishPatrol();
        return;
      } else {
        const step = Math.min(dist, leaveSpeed * dt);
        fPos.x += (dx / dist) * step;
        fPos.z += (dz / dist) * step;
        this.moveSpeed = leaveSpeed;
        lerpYaw(this.founder.root, Math.atan2(dx, dz), 7, dt);
      }
    }

    // Ground 王柏然 smoothly on terrain
    resolveCircleCollisions(fPos, 0.45, this.colliders);
    fPos.y = getTerrainHeight(fPos.x, fPos.z);

    this.founder.update({
      dt,
      elapsed,
      pose: founderPose,
      moveSpeed: this.moveSpeed,
    });

    const distToPlayer = fPos.distanceTo(activeActor.doll.root.position);
    this.founder.dialogueCloud.update(dt, elapsed, false, distToPlayer, distToPlayer < 28, isNight);
  }

  /** Drives movement, circling dance, and turn-by-turn kick-to-say-hi animation for each rabbit. */
  public updateActor(actor: RabbitActor, dt: number, elapsed: number): void {
    const idx = this.participants.findIndex((p) => p.actor === actor);
    if (idx < 0) return;
    const p = this.participants[idx];

    const pos = actor.doll.root.position;
    const fPos = this.founder.root.position;
    let horizontalSpeed = 0;
    let kungfu: KungFuPose = 'none';
    let expression: RabbitExpression | undefined = 'happy';

    const ringAngle = p.baseAngle + this.orbitOffset;
    const slotX = fPos.x + Math.cos(ringAngle) * this.ringRadius;
    const slotZ = fPos.z + Math.sin(ringAngle) * this.ringRadius;

    if (this.talkingToPlayer) {
      // Patiently watch and face 王柏然 while the player rabbit is chatting with him!
      lerpYaw(actor.doll.root, Math.atan2(fPos.x - pos.x, fPos.z - pos.z), 7, dt);
      resolveCircleCollisions(pos, 0.42, this.colliders);
      const groundY = getTerrainHeight(pos.x, pos.z);
      pos.y = groundY;
      actor.verticalVelocity = 0;
      actor.isGrounded = true;
      actor.doll.updateAnimation({
        dt,
        elapsed,
        speed: 0,
        maxSpeed: 4.8,
        verticalVelocity: 0,
        isGrounded: true,
        justLanded: false,
        expression: 'happy',
      });
      return;
    }

    if (this.phase === 'enter' || this.phase === 'gather') {
      const dx = slotX - pos.x;
      const dz = slotZ - pos.z;
      const dist = Math.hypot(dx, dz);
      if (dist < 0.48) {
        p.arrived = true;
        pos.x = THREE.MathUtils.lerp(pos.x, slotX, 1 - Math.exp(-8 * dt));
        pos.z = THREE.MathUtils.lerp(pos.z, slotZ, 1 - Math.exp(-8 * dt));
        lerpYaw(actor.doll.root, Math.atan2(fPos.x - pos.x, fPos.z - pos.z), 9, dt);
      } else {
        horizontalSpeed = stepRabbitTowardTarget(actor, slotX, slotZ, 4.4, dt, 9, this.colliders);
      }

      p.lineCooldown -= dt;
      if (p.lineCooldown <= 0) {
        p.lineCooldown = 7.5 + Math.random() * 6.0;
        if (Math.random() < 0.35) {
          actor.dialogueCloud.showTemporaryLine(
            pickLine(t().founderPatrol.rabbitSpotLines),
            3.4
          );
        }
      }
    } else if (this.phase === 'circle') {
      const dx = slotX - pos.x;
      const dz = slotZ - pos.z;
      const dist = Math.hypot(dx, dz);

      if (!p.arrived && dist > 1.2) {
        // Straggler catches up briskly to join the moving circle
        horizontalSpeed = stepRabbitTowardTarget(actor, slotX, slotZ, 4.8, dt, 10, this.colliders);
      } else {
        p.arrived = true;
        // Glide right along the rotating ring around 王柏然!
        const followRate = 1 - Math.exp(-10 * dt);
        pos.x = THREE.MathUtils.lerp(pos.x, slotX, followRate);
        pos.z = THREE.MathUtils.lerp(pos.z, slotZ, followRate);
        horizontalSpeed = this.ringRadius * CIRCLE_ANGULAR_SPEED;

        // Face tangent to the circle direction of travel!
        const tangentX = -Math.sin(ringAngle) * this.orbitDir;
        const tangentZ = Math.cos(ringAngle) * this.orbitDir;
        lerpYaw(actor.doll.root, Math.atan2(tangentX, tangentZ), 11, dt);

        // Joyful rhythmic mini-hops while circling!
        if (actor.isGrounded && Math.sin(elapsed * 5.2 + p.hopPhase) > 0.92) {
          actor.verticalVelocity = 3.1;
          actor.isGrounded = false;
        }
      }

      p.lineCooldown -= dt;
      if (p.lineCooldown <= 0) {
        p.lineCooldown = 5.5 + Math.random() * 5.5;
        if (Math.random() < 0.28) {
          actor.dialogueCloud.showTemporaryLine(
            pickLine(t().founderPatrol.rabbitCircleLines),
            3.2
          );
        }
      }
    } else if (this.phase === 'kickQueue') {
      const isCurrentKicker = idx === this.activeKickerIndex;

      if (isCurrentKicker) {
        const radialX = Math.cos(ringAngle);
        const radialZ = Math.sin(ringAngle);
        const kickStandX = fPos.x + radialX * 1.12;
        const kickStandZ = fPos.z + radialZ * 1.12;

        if (this.kickerSubPhase === 'lunge') {
          const dx = kickStandX - pos.x;
          const dz = kickStandZ - pos.z;
          const dist = Math.hypot(dx, dz);
          if (dist < 0.28) {
            pos.x = kickStandX;
            pos.z = kickStandZ;
          } else {
            horizontalSpeed = stepRabbitTowardTarget(
              actor,
              kickStandX,
              kickStandZ,
              5.6,
              dt,
              14,
              this.colliders
            );
          }
          lerpYaw(actor.doll.root, Math.atan2(fPos.x - pos.x, fPos.z - pos.z), 14, dt);
        } else if (this.kickerSubPhase === 'kick') {
          pos.x = THREE.MathUtils.lerp(pos.x, kickStandX, 1 - Math.exp(-12 * dt));
          pos.z = THREE.MathUtils.lerp(pos.z, kickStandZ, 1 - Math.exp(-12 * dt));
          lerpYaw(actor.doll.root, Math.atan2(fPos.x - pos.x, fPos.z - pos.z), 16, dt);
          kungfu = 'kick';
          expression = 'happy';
        } else {
          // Hop cheerfully back to the ring after kicking to say hi!
          const dx = slotX - pos.x;
          const dz = slotZ - pos.z;
          const dist = Math.hypot(dx, dz);
          if (dist > 0.22) {
            horizontalSpeed = stepRabbitTowardTarget(actor, slotX, slotZ, 4.6, dt, 10, this.colliders);
          } else {
            lerpYaw(actor.doll.root, Math.atan2(fPos.x - pos.x, fPos.z - pos.z), 10, dt);
          }
          expression = 'blush';
        }
      } else {
        // Waiting / watching eagerly on the ring facing 王柏然
        const dx = slotX - pos.x;
        const dz = slotZ - pos.z;
        const dist = Math.hypot(dx, dz);
        if (dist > 0.4) {
          horizontalSpeed = stepRabbitTowardTarget(actor, slotX, slotZ, 3.6, dt, 9, this.colliders);
        } else {
          pos.x = THREE.MathUtils.lerp(pos.x, slotX, 1 - Math.exp(-7 * dt));
          pos.z = THREE.MathUtils.lerp(pos.z, slotZ, 1 - Math.exp(-7 * dt));
          lerpYaw(actor.doll.root, Math.atan2(fPos.x - pos.x, fPos.z - pos.z), 9, dt);
        }
        if (p.kicked) {
          expression = 'blush';
        }
      }
    }

    // Keep outside obstacles & grounded smoothly on meadow terrain
    resolveCircleCollisions(pos, 0.42, this.colliders);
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
      maxSpeed: 4.8,
      verticalVelocity: actor.verticalVelocity,
      isGrounded: actor.isGrounded,
      justLanded: false,
      kungfu,
      expression,
    });
  }

  private updateKickQueue(dt: number): void {
    if (this.activeKickerIndex < 0 || this.activeKickerIndex >= this.participants.length) {
      this.beginFarewell();
      return;
    }

    const kicker = this.participants[this.activeKickerIndex];
    const kPos = kicker.actor.doll.root.position;
    const fPos = this.founder.root.position;

    // 王柏然 turns to face whoever is currently stepping up to kick him!
    lerpYaw(this.founder.root, Math.atan2(kPos.x - fPos.x, kPos.z - fPos.z), 10, dt);
    this.kickerSubTimer += dt;

    if (this.kickerSubPhase === 'lunge') {
      const dist = Math.hypot(kPos.x - fPos.x, kPos.z - fPos.z);
      if (dist <= 1.38 || this.kickerSubTimer >= 1.35) {
        if (dist > 3.5) {
          // Far straggler still stuck across the village — skip cleanly so parade never stalls
          kicker.kicked = true;
          this.startNextKicker();
          return;
        }
        this.kickerSubPhase = 'kick';
        this.kickerSubTimer = 0;
        this.kickerImpactDone = false;
        kicker.actor.dialogueCloud.showTemporaryLine(
          pickLine(t().founderPatrol.rabbitKickHiLines),
          2.6
        );
      }
    } else if (this.kickerSubPhase === 'kick') {
      if (!this.kickerImpactDone && this.kickerSubTimer >= 0.1) {
        this.kickerImpactDone = true;
        this.kickCount += 1;
        this.founder.triggerKickReaction();
        if (
          this.kickCount === 1 ||
          this.kickCount % 3 === 0 ||
          this.activeKickerIndex === this.participants.length - 1
        ) {
          this.founder.dialogueCloud.showTemporaryLine(
            pickLine(t().founderPatrol.founderKickedLines),
            3.2
          );
        }
      }
      if (this.kickerSubTimer >= 0.42) {
        kicker.kicked = true;
        if (kicker.actor.isGrounded) {
          kicker.actor.verticalVelocity = 3.2;
          kicker.actor.isGrounded = false;
        }
        this.kickerSubPhase = 'return';
        this.kickerSubTimer = 0;
      }
    } else if (this.kickerSubPhase === 'return') {
      if (this.kickerSubTimer >= 0.3) {
        this.startNextKicker();
      }
    }
  }

  private startNextKicker(): void {
    const nextIdx = this.participants.findIndex((p) => !p.kicked);
    if (nextIdx < 0) {
      this.beginFarewell();
      return;
    }
    this.activeKickerIndex = nextIdx;
    this.kickerSubPhase = 'lunge';
    this.kickerSubTimer = 0;
    this.kickerImpactDone = false;
  }

  private beginFarewell(): void {
    this.phase = 'farewell';
    this.phaseTimer = 0;
    this.activeKickerIndex = -1;
    this.founder.dialogueCloud.showTemporaryLine(
      pickLine(t().founderPatrol.founderFarewellLines),
      4.4
    );
    this.releaseAllParticipants(true);
  }

  private tryNpcPassingBanter(activeActor: RabbitActor): void {
    const fPos = this.founder.root.position;
    let closest: RabbitActor | null = null;
    let bestDist = 5.2;
    for (const r of this.rabbits) {
      if (r === activeActor) continue;
      if (
        r.indoorRoom !== null ||
        !r.doll.root.visible ||
        r.talkingToPlayer ||
        r.giftingWithPlayer ||
        r.giftReactionTimer > 0 ||
        r.isNpcDriving ||
        r.isNpcBiking ||
        r.isOnBus ||
        r.isOnOutdoorRide ||
        r.isInDojoRaidEvent ||
        r.knockedDownTimer > 0
      ) {
        continue;
      }
      const d = Math.hypot(r.doll.root.position.x - fPos.x, r.doll.root.position.z - fPos.z);
      if (d < bestDist) {
        bestDist = d;
        closest = r;
      }
    }
    if (!closest) return;

    const chats = FOUNDER_WANG_DIALOGUES[getLocale()].npcPassingChats;
    if (chats.length === 0) return;
    const chat = chats[Math.floor(Math.random() * chats.length)];

    closest.dialogueCloud.showTemporaryLine(chat.rabbitLine, 3.6);
    if (closest.isGrounded && !closest.isInFounderPatrolEvent) {
      closest.verticalVelocity = 2.8;
      closest.isGrounded = false;
    }
    this.pendingFounderReplyText = chat.founderLine;
    this.pendingFounderReplyTimer = 1.15;
    this.passingChatCooldown = 7.5;
  }

  private finishPatrol(): void {
    this.releaseAllParticipants(false);
    this.founder.root.visible = false;
    this.founder.dialogueCloud.hideImmediately(2.0);
    this.phase = 'idle';
    this.phaseTimer = 0;
    this.totalTimer = 0;
    this.recruited = false;
    this.talkingToPlayer = false;
    this.chatWaveTimer = 0;
    this.pendingFounderReplyTimer = -1;
    this.pendingFounderReplyText = '';
    this.cooldownTimer = 75 + Math.random() * 45;
  }

  private recruitVillagers(
    activeActor: RabbitActor,
    cancelRoutines: (actor: RabbitActor) => void
  ): void {
    const candidates: RabbitActor[] = [];
    for (const r of this.rabbits) {
      if (r === activeActor) continue;
      if (
        r.staysAtHome ||
        r.indoorRoom !== null ||
        !r.doll.root.visible ||
        r.knockedDownTimer > 0 ||
        r.talkingToPlayer ||
        r.giftingWithPlayer ||
        r.giftReactionTimer > 0 ||
        r.photoPoseActive ||
        r.inRingMatch ||
        r.isNpcDriving ||
        r.isNpcBiking ||
        r.isOnBus ||
        r.isOnOutdoorRide ||
        r.vehicleTransition !== null ||
        r.isInStallEvent ||
        r.isInCatwalkEvent ||
        r.isInDojoRaidEvent ||
        r.clothingStallServingPlayer
      ) {
        continue;
      }
      candidates.push(r);
    }

    // Sort around the plaza by angle so each rabbit walks to the closest slot without criss-crossing!
    candidates.sort((a, b) => {
      const angA = Math.atan2(
        a.doll.root.position.z - PLAZA_SPOT.z,
        a.doll.root.position.x - PLAZA_SPOT.x
      );
      const angB = Math.atan2(
        b.doll.root.position.z - PLAZA_SPOT.z,
        b.doll.root.position.x - PLAZA_SPOT.x
      );
      return angA - angB;
    });

    this.participants.length = 0;
    const count = candidates.length;
    this.ringRadius = THREE.MathUtils.clamp(2.55 + count * 0.075, 2.75, 3.65);

    candidates.forEach((actor, i) => {
      cancelRoutines(actor);
      cancelRabbitHomeRoutine(actor, false);
      cancelNpcBbq(actor);
      cancelNpcPark(actor);
      cancelNpcPond(actor);
      cancelNpcMulledWine(actor);
      cancelNpcClothingStall(actor);
      if (actor.interactionMode !== 'none') clearInteraction(actor, false);
      actor.isWalkingToIndoorDoor = false;
      actor.doll.setRoastingFood(null);
      actor.doll.setWrenchVisible(false);
      actor.doll.setBbqTrayVisible(false);
      actor.velocity.set(0, 0, 0);
      actor.isInFounderPatrolEvent = true;

      this.participants.push({
        actor,
        slotIndex: i,
        baseAngle: (i / Math.max(1, count)) * Math.PI * 2,
        arrived: false,
        hopPhase: i * 0.65,
        lineCooldown: 0.8 + (i % 5) * 1.15,
        kicked: false,
        celebratingTimer: 0,
      });
    });

    // Pop up 2-3 immediate excited shoutouts from closest rabbits!
    const spotLines = t().founderPatrol.rabbitSpotLines;
    const shoutCount = Math.min(3, this.participants.length);
    for (let i = 0; i < shoutCount; i++) {
      const pick = this.participants[Math.floor((i * this.participants.length) / shoutCount)];
      if (pick) {
        pick.actor.dialogueCloud.showTemporaryLine(
          spotLines[i % spotLines.length],
          3.6
        );
      }
    }
  }

  private recomputeRingSlots(): void {
    const count = this.participants.length;
    if (count === 0) return;
    this.ringRadius = THREE.MathUtils.clamp(2.55 + count * 0.075, 2.75, 3.65);
    this.participants.forEach((p, i) => {
      p.slotIndex = i;
      p.baseAngle = (i / count) * Math.PI * 2;
    });
  }

  private releaseAllParticipants(showByeLines: boolean): void {
    const byeLines = t().founderPatrol.rabbitByeLines;
    this.participants.forEach((p, i) => {
      if (showByeLines) {
        if (p.actor.isGrounded) {
          p.actor.verticalVelocity = 3.2;
          p.actor.isGrounded = false;
        }
        if (i % 3 === 0) {
          p.actor.dialogueCloud.showTemporaryLine(byeLines[i % byeLines.length], 3.4);
        }
      }
      this.cleanupParticipant(p);
    });
    this.participants.length = 0;
  }

  private cleanupParticipant(p: PatrolParticipant): void {
    const a = p.actor;
    a.isInFounderPatrolEvent = false;
    a.pauseTimer = 0.8 + Math.random() * 1.4;
    a.velocity.set(0, 0, 0);
  }
}
