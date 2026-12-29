import * as THREE from 'three';
import { pickRandom } from '../utils/random';
import { t } from '../i18n/translations';
import { BIG_LAKE_CENTER, POND_CENTER, getTerrainHeight } from '../world/terrain';
import { resolveBalloonPadExclusion } from '../world/HotAirBalloonField';
import {
  CLOTHING_STALL,
  resolveCircleCollisions,
  type CircleCollider,
} from '../world/CottageVillage';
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
import type { BalloonCoupleManager } from './BalloonCoupleManager';

type KickEventPhase = 'idle' | 'approaching' | 'critiquing' | 'kicking' | 'flying' | 'landed';

export interface LeungShopKickCallbacks {
  onKickImpact: (pos: THREE.Vector3) => void;
  onLandImpact: (pos: THREE.Vector3) => void;
}

/**
 * Occasional comedic skit while 梁敏嬋 is shopping for clothes at the village boutique:
 * Sometimes 訓覺兔 (bluebell) strolls up and sleepily says her outfit doesn't look good,
 * prompting 梁敏嬋 to furiously scold him and kick him with one leg far up into the high sky,
 * after which he tumbles in a huge arc and plummets back down to the ground!
 */
export class LeungShopKickEvent {
  private phase: KickEventPhase = 'idle';
  private phaseTimer = 0;
  private actor: RabbitActor | null = null;

  private wasShopping = false;
  private sessionWillTrigger = false;
  private sessionTriggered = false;
  private triggerDelay = 0;

  private scoldTriggered = false;
  private leungKickFollowThrough = 0;
  private readonly kickSwingDuration = 0.72;
  private readonly kickImpactTime = 0.25;

  private readonly standSpot = new THREE.Vector3();
  private readonly flightStart = new THREE.Vector3();
  private readonly flightEnd = new THREE.Vector3();
  private flightDuration = 3.35;
  private flightArcHeight = 21.5;

  public isActive(): boolean {
    return this.phase !== 'idle';
  }

  public isActiveFor(actor: RabbitActor): boolean {
    return this.phase !== 'idle' && this.actor === actor;
  }

  public cancel(balloonCouple: BalloonCoupleManager): void {
    if (this.actor) {
      const pos = this.actor.doll.root.position;
      this.actor.doll.root.rotation.x = 0;
      this.actor.doll.root.rotation.z = 0;
      const groundY = getTerrainHeight(pos.x, pos.z);
      if (pos.y > groundY + 0.15) {
        pos.y = groundY;
      }
      this.actor.verticalVelocity = 0;
      this.actor.isGrounded = true;
      this.actor.isInLeungKickEvent = false;
      this.actor = null;
    }
    this.phase = 'idle';
    this.phaseTimer = 0;
    this.scoldTriggered = false;
    this.leungKickFollowThrough = 0;
    balloonCouple.endShopKick();
  }

  public update(
    dt: number,
    elapsed: number,
    rabbits: RabbitActor[],
    activeActor: RabbitActor,
    balloonCouple: BalloonCoupleManager,
    colliders: CircleCollider[],
    listenerPos: THREE.Vector3,
    isNight: boolean,
    isGlobalBusy: boolean,
    callbacks: LeungShopKickCallbacks
  ): void {
    const isShopping = balloonCouple.isLeungShopping();

    // Detect start of a new shopping session and roll whether 訓覺兔 will show up this time ("有時")
    if (isShopping && !this.wasShopping) {
      this.sessionTriggered = false;
      this.sessionWillTrigger = Math.random() < 0.65;
      this.triggerDelay = 4.2 + Math.random() * 4.8;
    } else if (!isShopping && this.wasShopping) {
      this.sessionWillTrigger = false;
    }
    this.wasShopping = isShopping;

    // Finish 梁敏嬋's kick follow-through animation even after 訓覺兔 is already airborne
    if (this.leungKickFollowThrough > 0) {
      this.leungKickFollowThrough = Math.max(0, this.leungKickFollowThrough - dt);
      const progress = 1 - this.leungKickFollowThrough / this.kickSwingDuration;
      balloonCouple.setShopKickProgress(progress);
      if (this.leungKickFollowThrough <= 0) {
        balloonCouple.endShopKick();
      }
    }

    // If player switched perspective to 訓覺兔 mid-skit, cancel cleanly
    if (this.actor && this.actor === activeActor) {
      this.cancel(balloonCouple);
      return;
    }

    if (this.phase === 'idle') {
      if (!isShopping || !this.sessionWillTrigger || this.sessionTriggered || isGlobalBusy) {
        return;
      }
      this.triggerDelay -= dt;
      if (this.triggerDelay > 0) return;

      const bluebell = rabbits.find((r) => r.doll.config.id === 'bluebell');
      if (!bluebell || !this.isBluebellAvailable(bluebell, activeActor)) {
        // Retry shortly if 訓覺兔 is momentarily busy
        this.triggerDelay = 2.0;
        return;
      }

      this.beginApproach(bluebell, balloonCouple, colliders, listenerPos);
      return;
    }

    const actor = this.actor;
    if (!actor) {
      this.phase = 'idle';
      return;
    }

    // If 梁敏嬋 stopped shopping before the kick happened, abort cleanly
    if (!isShopping && (this.phase === 'approaching' || this.phase === 'critiquing')) {
      this.cancel(balloonCouple);
      return;
    }

    this.phaseTimer += dt;
    const pos = actor.doll.root.position;
    const leungPos = balloonCouple.leung.root.position;

    if (this.phase === 'approaching') {
      balloonCouple.padShoppingTimer(8.0);
      const dx = this.standSpot.x - pos.x;
      const dz = this.standSpot.z - pos.z;
      const dist = Math.hypot(dx, dz);

      if (dist < 0.45) {
        this.phase = 'critiquing';
        this.phaseTimer = 0;
        this.scoldTriggered = false;
        const lines = t().founderLeung.shopKickCritiqueLines;
        if (lines.length > 0) {
          actor.dialogueCloud.showTemporaryLine(pickRandom(lines), 2.8);
        }
      } else if (this.phaseTimer > 12.0) {
        this.cancel(balloonCouple);
        return;
      } else {
        const speed = getActivityApproachSpeed('leungKick', 2.75, actor.doll.config.id);
        stepRabbitTowardTarget(actor, this.standSpot.x, this.standSpot.z, speed, dt, 8, colliders);
        pos.y = getTerrainHeight(pos.x, pos.z);
        actor.isGrounded = true;
        actor.verticalVelocity = 0;
        actor.doll.updateAnimation({
          dt,
          elapsed,
          speed,
          maxSpeed: 5.5,
          verticalVelocity: 0,
          isGrounded: true,
          justLanded: false,
          expression: 'sleepy',
        });
      }
      actor.dialogueCloud.update(dt, elapsed, false, pos.distanceTo(listenerPos), false, isNight);
      return;
    }

    if (this.phase === 'critiquing') {
      balloonCouple.padShoppingTimer(7.5);
      // Face 梁敏嬋 while sleepily saying her clothes don't look good
      const faceYaw = Math.atan2(leungPos.x - pos.x, leungPos.z - pos.z);
      this.lerpYaw(actor.doll.root, faceYaw, 9, dt);
      pos.y = getTerrainHeight(pos.x, pos.z);

      if (!this.scoldTriggered && this.phaseTimer >= 0.95) {
        this.scoldTriggered = true;
        balloonCouple.startShopKickScold(pos);
      }

      actor.doll.updateAnimation({
        dt,
        elapsed,
        speed: 0,
        maxSpeed: 5.5,
        verticalVelocity: 0,
        isGrounded: true,
        justLanded: false,
        expression: this.scoldTriggered ? 'surprised' : 'sleepy',
      });
      actor.dialogueCloud.update(dt, elapsed, false, pos.distanceTo(listenerPos), false, isNight);

      if (this.phaseTimer >= 2.2) {
        this.phase = 'kicking';
        this.phaseTimer = 0;
        balloonCouple.startShopKickSwing(pos);
      }
      return;
    }

    if (this.phase === 'kicking') {
      const faceYaw = Math.atan2(leungPos.x - pos.x, leungPos.z - pos.z);
      this.lerpYaw(actor.doll.root, faceYaw, 10, dt);
      pos.y = getTerrainHeight(pos.x, pos.z);
      balloonCouple.setShopKickProgress(this.phaseTimer / this.kickSwingDuration);

      actor.doll.updateAnimation({
        dt,
        elapsed,
        speed: 0,
        maxSpeed: 5.5,
        verticalVelocity: 0,
        isGrounded: true,
        justLanded: false,
        expression: 'surprised',
      });
      actor.dialogueCloud.update(dt, elapsed, false, pos.distanceTo(listenerPos), false, isNight);

      if (this.phaseTimer >= this.kickImpactTime) {
        // Impact frame! Launch 訓覺兔 far up into the high sky!
        this.flightStart.copy(pos);
        this.computeSafeLandingSpot(leungPos, pos, colliders, this.flightEnd);
        this.flightDuration = 3.25 + Math.random() * 0.45;
        this.flightArcHeight = 20.5 + Math.random() * 4.0;
        this.leungKickFollowThrough = Math.max(0.05, this.kickSwingDuration - this.phaseTimer);

        callbacks.onKickImpact(pos);
        const flyLines = t().founderLeung.shopKickFlyLines;
        if (flyLines.length > 0) {
          actor.dialogueCloud.showTemporaryLine(pickRandom(flyLines), this.flightDuration + 0.3);
        }

        this.phase = 'flying';
        this.phaseTimer = 0;
      }
      return;
    }

    if (this.phase === 'flying') {
      const u = THREE.MathUtils.clamp(this.phaseTimer / this.flightDuration, 0, 1);
      const x = THREE.MathUtils.lerp(this.flightStart.x, this.flightEnd.x, u);
      const z = THREE.MathUtils.lerp(this.flightStart.z, this.flightEnd.z, u);
      const baseY = THREE.MathUtils.lerp(this.flightStart.y, this.flightEnd.y, u);
      const y = baseY + 4 * this.flightArcHeight * u * (1 - u);
      const vy =
        (this.flightEnd.y - this.flightStart.y + 4 * this.flightArcHeight * (1 - 2 * u)) /
        this.flightDuration;

      pos.set(x, y, z);
      actor.isGrounded = false;
      actor.verticalVelocity = vy;

      // Wild comedic tumbling high across the sky!
      actor.doll.root.rotation.x += dt * 9.6;
      actor.doll.root.rotation.y += dt * 7.2;
      actor.doll.root.rotation.z += dt * 6.4;

      actor.doll.updateAnimation({
        dt,
        elapsed,
        speed: 8.0,
        maxSpeed: 8.0,
        verticalVelocity: vy,
        isGrounded: false,
        justLanded: false,
        expression: 'surprised',
        dizzy: 1.0,
      });
      actor.dialogueCloud.update(dt, elapsed, false, pos.distanceTo(listenerPos), false, isNight);

      if (u >= 1) {
        pos.copy(this.flightEnd);
        actor.doll.root.rotation.x = 0;
        actor.doll.root.rotation.z = 0;
        actor.verticalVelocity = 0;
        callbacks.onLandImpact(pos);
        const landLines = t().founderLeung.shopKickLandLines;
        if (landLines.length > 0) {
          actor.dialogueCloud.showTemporaryLine(pickRandom(landLines), 4.2);
        }
        this.phase = 'landed';
        this.phaseTimer = 0;
      }
      return;
    }

    if (this.phase === 'landed') {
      const bounceDuration = 0.42;
      const u = THREE.MathUtils.clamp(this.phaseTimer / bounceDuration, 0, 1);
      const bounceY = Math.sin(u * Math.PI) * 0.55;
      pos.set(this.flightEnd.x, this.flightEnd.y + bounceY, this.flightEnd.z);
      actor.isGrounded = u >= 1;
      actor.verticalVelocity = 0;

      actor.doll.updateAnimation({
        dt,
        elapsed,
        speed: 0,
        maxSpeed: 5.5,
        verticalVelocity: 0,
        isGrounded: u >= 1,
        justLanded: u >= 0.95,
        knockedDown: true,
        dizzy: 0.95,
        expression: 'surprised',
      });
      actor.dialogueCloud.update(dt, elapsed, false, pos.distanceTo(listenerPos), false, isNight);

      if (u >= 1) {
        pos.copy(this.flightEnd);
        actor.doll.root.rotation.x = 0;
        actor.doll.root.rotation.z = 0;
        actor.isGrounded = true;
        actor.verticalVelocity = 0;
        actor.knockVelocity.set(0, 0, 0);
        actor.knockedDownTimer = 2.8;
        actor.dizzy = 0.85;
        actor.isInLeungKickEvent = false;
        this.actor = null;
        this.phase = 'idle';
        this.phaseTimer = 0;
      }
    }
  }

  private isBluebellAvailable(actor: RabbitActor, activeActor: RabbitActor): boolean {
    if (actor === activeActor) return false;
    return (
      !actor.isNpcDriving &&
      !actor.isNpcBiking &&
      !actor.isOnBus &&
      !actor.isOnOutdoorRide &&
      !actor.talkingToPlayer &&
      !actor.giftingWithPlayer &&
      actor.giftReactionTimer <= 0 &&
      !actor.photoPoseActive &&
      !actor.inRingMatch &&
      !actor.isInDojoRaidEvent &&
      !actor.isInFounderPatrolEvent &&
      !actor.isInStallEvent &&
      !actor.isInCatwalkEvent &&
      !actor.isInLeungKickEvent &&
      !actor.isRepairingLamp &&
      !actor.isLaunchingFireworks &&
      !actor.isReplacingBbqFood &&
      actor.indoorRoom === null &&
      !actor.isWalkingToIndoorDoor &&
      actor.homeRoutine === 'out' &&
      actor.vehicleTransition === null &&
      actor.knockedDownTimer <= 0
    );
  }

  private beginApproach(
    bluebell: RabbitActor,
    balloonCouple: BalloonCoupleManager,
    colliders: CircleCollider[],
    listenerPos: THREE.Vector3
  ): void {
    cancelNpcBbq(bluebell);
    cancelNpcPark(bluebell);
    cancelNpcPond(bluebell);
    cancelNpcMulledWine(bluebell);
    cancelNpcClothingStall(bluebell);
    cancelNpcPlazaBench(bluebell);
    if (bluebell.interactionMode !== 'none') clearInteraction(bluebell, false);

    bluebell.isInLeungKickEvent = true;
    this.actor = bluebell;
    this.sessionTriggered = true;
    this.phase = 'approaching';
    this.phaseTimer = 0;
    this.scoldTriggered = false;

    const leungPos = balloonCouple.leung.root.position;
    // Stand right in front of 梁敏嬋 on the open side away from the boutique and 王柏然
    const sx = leungPos.x + 0.55;
    const sz = leungPos.z - 1.5;
    this.standSpot.set(sx, getTerrainHeight(sx, sz), sz);

    // If 訓覺兔 is far across the map and not right next to the player, bring him to the boutique approach edge
    const distToSpot = Math.hypot(
      bluebell.doll.root.position.x - sx,
      bluebell.doll.root.position.z - sz
    );
    const distToPlayer = bluebell.doll.root.position.distanceTo(listenerPos);
    if (distToSpot > 14.0 && distToPlayer > 9.0) {
      const appPos = new THREE.Vector3(sx + 3.4, 0, sz - 7.8);
      resolveCircleCollisions(appPos, 0.55, colliders);
      appPos.y = getTerrainHeight(appPos.x, appPos.z);
      bluebell.doll.root.position.copy(appPos);
      bluebell.doll.root.rotation.set(0, Math.atan2(sx - appPos.x, sz - appPos.z), 0);
    }

    balloonCouple.padShoppingTimer(12.0);
  }

  private computeSafeLandingSpot(
    leungPos: THREE.Vector3,
    bluebellPos: THREE.Vector3,
    colliders: CircleCollider[],
    out: THREE.Vector3
  ): void {
    // Base kick direction: away from 梁敏嬋 (generally northward into the open village/plaza)
    let dirX = bluebellPos.x - leungPos.x;
    let dirZ = bluebellPos.z - leungPos.z;
    const len = Math.hypot(dirX, dirZ);
    if (len < 0.05) {
      dirX = -0.25;
      dirZ = -0.97;
    } else {
      dirX /= len;
      dirZ /= len;
    }
    // Ensure we never kick backward into the clothing stall behind 梁敏嬋
    if (dirZ > -0.35) {
      dirX = (Math.random() - 0.5) * 0.65;
      dirZ = -0.92;
      const n = Math.hypot(dirX, dirZ);
      dirX /= n;
      dirZ /= n;
    }

    const baseAngle = Math.atan2(dirX, dirZ);
    const angleOffsets = [0, 0.24, -0.24, 0.45, -0.45, 0.68, -0.68];
    const dists = [34, 30, 26, 38];

    for (const d of dists) {
      for (const angOff of angleOffsets) {
        const ang = baseAngle + angOff;
        const cx = bluebellPos.x + Math.sin(ang) * d;
        const cz = bluebellPos.z + Math.cos(ang) * d;
        if (Math.hypot(cx, cz) > 45) continue;
        if (Math.hypot(cx - POND_CENTER.x, cz - POND_CENTER.z) < 9.5) continue;
        if (Math.hypot(cx - BIG_LAKE_CENTER.x, cz - BIG_LAKE_CENTER.z) < 13.5) continue;
        if (Math.hypot(cx - CLOTHING_STALL.x, cz - CLOTHING_STALL.z) < 10.0) continue;

        const candidate = new THREE.Vector3(cx, 0, cz);
        resolveCircleCollisions(candidate, 0.75, colliders);
        resolveBalloonPadExclusion(candidate, 0.8);
        // Make sure collision resolution didn't push us far (i.e. not inside a large building)
        if (Math.hypot(candidate.x - cx, candidate.z - cz) < 2.2) {
          candidate.y = getTerrainHeight(candidate.x, candidate.z);
          out.copy(candidate);
          return;
        }
      }
    }

    // Safe open fallback in the central meadow/plaza
    const fx = 2.0 + (Math.random() - 0.5) * 6.0;
    const fz = -4.0 + (Math.random() - 0.5) * 6.0;
    out.set(fx, getTerrainHeight(fx, fz), fz);
  }

  private lerpYaw(obj: THREE.Object3D, targetYaw: number, speed: number, dt: number): void {
    let diff = targetYaw - obj.rotation.y;
    while (diff > Math.PI) diff -= Math.PI * 2;
    while (diff < -Math.PI) diff += Math.PI * 2;
    obj.rotation.y += diff * (1 - Math.exp(-speed * dt));
  }
}
