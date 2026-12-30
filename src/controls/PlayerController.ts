import * as THREE from 'three';
import type { KungFuPose } from '../entities/RabbitDoll';
import {
  cancelRabbitSnackEat,
  cancelRabbitWalkTreat,
  type RabbitActor,
} from '../entities/rabbitFamily';
import { getLocale } from '../i18n/translations';
import { getTerrainHeight } from '../world/terrain';
import { getLondonEyeFloorHeight } from '../world/LondonEyeWheel';
import { getBalloonFieldFloorHeight } from '../world/HotAirBalloonField';
import { resolveCircleCollisions, type CircleCollider } from '../world/CottageVillage';

const WALK_SPEED = 4.6;
const SPRINT_SPEED = 22.8;
const INDOOR_SPRINT_SPEED = 7.6;
const BACK_LOCK_TURN_RATE = 2.6;
const HOP_VELOCITY = 17.5;
const DOUBLE_HOP_VELOCITY = 15.0;
const GRAVITY = 20.0;

/**
 * Third-person keyboard controller for the currently selected rabbit doll.
 * WASD / Arrows to move relative to camera, Shift to sprint, Space to super-hop (and double-hop!).
 */
export class PlayerController {
  private readonly keys = new Set<string>();
  private hopQueued = false;
  private airHopsRemaining = 1;
  private heliToggle = false;
  private helicopterActive = false;
  private helicopterRising = false;
  private spaceHoldTime = 0;
  private kungfuPose: KungFuPose = 'none';
  private kungfuTimer = 0;

  public onHop: (() => void) | null = null;
  public onFootstep: ((indoor: boolean, sprinting: boolean) => void) | null = null;
  public onKungFuKick: (() => void) | null = null;
  private readonly moveDir = new THREE.Vector3();
  private inputGate: () => boolean = () => true;
  private lockBackMode = false;

  public setLockBackMode(enabled: boolean): void {
    this.lockBackMode = enabled;
  }

  public isLockBackMode(): boolean {
    return this.lockBackMode;
  }

  // Touch / virtual joystick inputs (combined with keyboard)
  private touchMoveX = 0;
  private touchMoveY = 0;
  private touchSprint = false;
  private touchHoldJump = false;

  public setInputGate(gate: () => boolean): void {
    this.inputGate = gate;
  }

  public clearQueuedActions(): void {
    this.hopQueued = false;
    this.spaceHoldTime = 0;
    this.helicopterActive = false;
    this.helicopterRising = false;
  }

  public setTouchInput(moveX: number, moveY: number, sprint: boolean, holdJump: boolean): void {
    this.touchMoveX = moveX;
    this.touchMoveY = moveY;
    this.touchSprint = sprint;
    this.touchHoldJump = holdJump;
  }

  public queueHop(): void {
    this.hopQueued = true;
  }

  public toggleHelicopter(): boolean {
    this.heliToggle = !this.heliToggle;
    return this.heliToggle;
  }

  public isHelicopterToggled(): boolean {
    return this.heliToggle;
  }

  public isHelicopterActive(): boolean {
    return this.helicopterActive;
  }

  public isHelicopterRising(): boolean {
    return this.helicopterRising;
  }

  public rowingInput() {
    const pressed = (key: string, arrow: string) =>
      Number(this.keys.has(key) || (this.lockBackMode && this.keys.has(arrow)));
    return {
      thrust: THREE.MathUtils.clamp(pressed('KeyW', 'ArrowUp') - pressed('KeyS', 'ArrowDown') + this.touchMoveY, -1, 1),
      turn: THREE.MathUtils.clamp(pressed('KeyD', 'ArrowRight') - pressed('KeyA', 'ArrowLeft') + this.touchMoveX, -1, 1),
      boost: this.touchSprint || this.keys.has('ShiftLeft') || this.keys.has('ShiftRight'),
    };
  }

  public hasMovementInput(): boolean {
    const useArrowsForMove = this.lockBackMode;
    return (
      this.keys.has('KeyW') ||
      this.keys.has('KeyS') ||
      this.keys.has('KeyA') ||
      this.keys.has('KeyD') ||
      (useArrowsForMove &&
        (this.keys.has('ArrowUp') ||
          this.keys.has('ArrowDown') ||
          this.keys.has('ArrowLeft') ||
          this.keys.has('ArrowRight'))) ||
      this.hopQueued ||
      Math.abs(this.touchMoveX) > 0.12 ||
      Math.abs(this.touchMoveY) > 0.12
    );
  }

  public triggerKungFu(): void {
    this.kungfuPose = 'stance';
    this.kungfuTimer = 0.65;
  }

  public cancelKungFu(): void {
    this.kungfuPose = 'none';
    this.kungfuTimer = 0;
  }

  constructor() {
    window.addEventListener('keydown', this.onKeyDown);
    window.addEventListener('keyup', this.onKeyUp);
    window.addEventListener('blur', this.onBlur);
  }

  private readonly onKeyDown = (e: KeyboardEvent): void => {
    const code = e.code;
    this.keys.add(code);
    if (!this.inputGate()) return;
    if (code === 'Space') {
      e.preventDefault();
      if (!e.repeat) {
        this.hopQueued = true;
      }
    } else if (code === 'KeyF' && !e.repeat) {
      this.heliToggle = !this.heliToggle;
    } else if (code === 'KeyK' && !e.repeat) {
      this.kungfuPose = 'stance';
      this.kungfuTimer = 0.65;
    }
  };

  private readonly onKeyUp = (e: KeyboardEvent): void => {
    this.keys.delete(e.code);
    if (e.code === 'Space') {
      this.spaceHoldTime = 0;
    }
  };

  private readonly onBlur = (): void => {
    this.keys.clear();
    this.hopQueued = false;
    this.heliToggle = false;
    this.spaceHoldTime = 0;
    this.touchMoveX = 0;
    this.touchMoveY = 0;
    this.touchSprint = false;
    this.touchHoldJump = false;
  };

  public update(
    actor: RabbitActor,
    cameraYaw: number,
    dt: number,
    elapsed: number,
    colliders: CircleCollider[],
    roasting = false,
    indoorBounds?: { halfW: number; halfD: number },
    pushing = false,
    feedingDuck = false,
    drinkingMulledWine = false
  ): void {
    const useArrowsForMove = this.lockBackMode;
    const kbForward =
      (this.keys.has('KeyW') || (useArrowsForMove && this.keys.has('ArrowUp')) ? 1 : 0) -
      (this.keys.has('KeyS') || (useArrowsForMove && this.keys.has('ArrowDown')) ? 1 : 0);
    const kbRight =
      (this.keys.has('KeyD') || (useArrowsForMove && this.keys.has('ArrowRight')) ? 1 : 0) -
      (this.keys.has('KeyA') || (useArrowsForMove && this.keys.has('ArrowLeft')) ? 1 : 0);
    const sprinting =
      this.keys.has('ShiftLeft') || this.keys.has('ShiftRight') || this.touchSprint;
    const forwardInput = THREE.MathUtils.clamp(kbForward + this.touchMoveY, -1, 1);
    const wasAirborne = !actor.isGrounded || this.helicopterActive;
    const isSupermanFly =
      !indoorBounds && wasAirborne && sprinting && forwardInput > 0.25;
    const sprintTopSpeed = indoorBounds
      ? INDOOR_SPRINT_SPEED
      : isSupermanFly
        ? 16.5
        : SPRINT_SPEED;

    if (this.lockBackMode) {
      // Locked-back mode (desktop & mobile): left/right rotates facing direction, up/down moves forward/backward
      const turnRight = THREE.MathUtils.clamp(kbRight + this.touchMoveX, -1, 1);
      if (Math.abs(turnRight) > 0.04) {
        actor.doll.root.rotation.y -= turnRight * BACK_LOCK_TURN_RATE * dt;
      }
      const fwd = THREE.MathUtils.clamp(kbForward + this.touchMoveY, -1, 1);
      if (Math.abs(fwd) > 0.04) {
        const facingYaw = actor.doll.root.rotation.y;
        const baseSpeed = sprinting ? sprintTopSpeed : WALK_SPEED;
        const speed = fwd < 0 ? baseSpeed * 0.78 : baseSpeed;
        const targetVx = Math.sin(facingYaw) * fwd * speed;
        const targetVz = Math.cos(facingYaw) * fwd * speed;
        const accel = 1 - Math.exp(-12 * dt);
        actor.velocity.x = THREE.MathUtils.lerp(actor.velocity.x, targetVx, accel);
        actor.velocity.z = THREE.MathUtils.lerp(actor.velocity.z, targetVz, accel);
      } else {
        const friction = 1 - Math.exp(-11 * dt);
        actor.velocity.x = THREE.MathUtils.lerp(actor.velocity.x, 0, friction);
        actor.velocity.z = THREE.MathUtils.lerp(actor.velocity.z, 0, friction);
      }
    } else {
      const forward = THREE.MathUtils.clamp(kbForward + this.touchMoveY, -1, 1);
      const right = THREE.MathUtils.clamp(kbRight + this.touchMoveX, -1, 1);

      // Compute camera-relative ground movement vector
      const sinY = Math.sin(cameraYaw);
      const cosY = Math.cos(cameraYaw);
      this.moveDir.set(
        -sinY * forward + cosY * right,
        0,
        -cosY * forward - sinY * right
      );

      const inputMag = Math.min(1, this.moveDir.length());
      const hasInput = inputMag > 0.04;
      const maxSpeed = (sprinting ? sprintTopSpeed : WALK_SPEED) * inputMag;

      if (hasInput) {
        this.moveDir.normalize();
        const targetVx = this.moveDir.x * maxSpeed;
        const targetVz = this.moveDir.z * maxSpeed;
        const accel = 1 - Math.exp(-12 * dt);
        actor.velocity.x = THREE.MathUtils.lerp(actor.velocity.x, targetVx, accel);
        actor.velocity.z = THREE.MathUtils.lerp(actor.velocity.z, targetVz, accel);

        // Smooth shortest-arc facing rotation
        const targetYaw = Math.atan2(this.moveDir.x, this.moveDir.z);
        const diff = Math.atan2(
          Math.sin(targetYaw - actor.doll.root.rotation.y),
          Math.cos(targetYaw - actor.doll.root.rotation.y)
        );
        actor.doll.root.rotation.y += diff * (1 - Math.exp(-13 * dt));
      } else {
        const friction = 1 - Math.exp(-11 * dt);
        actor.velocity.x = THREE.MathUtils.lerp(actor.velocity.x, 0, friction);
        actor.velocity.z = THREE.MathUtils.lerp(actor.velocity.z, 0, friction);
      }
    }

    const pos = actor.doll.root.position;
    pos.x += (actor.velocity.x + actor.knockVelocity.x) * dt;
    pos.z += (actor.velocity.z + actor.knockVelocity.z) * dt;
    const knockDrag = actor.isGrounded ? 7.0 : 1.0;
    actor.knockVelocity.multiplyScalar(Math.exp(-knockDrag * dt));
    if (actor.knockVelocity.lengthSq() < 0.01) {
      actor.knockVelocity.set(0, 0, 0);
    }

    if (indoorBounds) {
      pos.x = THREE.MathUtils.clamp(pos.x, -indoorBounds.halfW, indoorBounds.halfW);
      pos.z = THREE.MathUtils.clamp(pos.z, -indoorBounds.halfD, indoorBounds.halfD);
    } else {
      resolveCircleCollisions(pos, 0.45, colliders);
    }

    // Super-hop & mid-air double-hop
    if (this.hopQueued) {
      if (actor.isGrounded) {
        actor.verticalVelocity = indoorBounds ? 9.5 : HOP_VELOCITY;
        actor.isGrounded = false;
        this.airHopsRemaining = indoorBounds ? 0 : 1;
        this.onHop?.();
      } else if (this.airHopsRemaining > 0) {
        actor.verticalVelocity = DOUBLE_HOP_VELOCITY;
        this.airHopsRemaining -= 1;
        this.onHop?.();
      }
      this.hopQueued = false;
    }

    if (actor.isGrounded) {
      const horizSpeed = Math.hypot(actor.velocity.x, actor.velocity.z);
      if (horizSpeed > 0.9) {
        this.onFootstep?.(Boolean(indoorBounds), sprinting);
      }
    }

    const groundY = indoorBounds
      ? 0
      : Math.max(
          getTerrainHeight(pos.x, pos.z),
          getLondonEyeFloorHeight(pos.x, pos.z),
          getBalloonFieldFloorHeight(pos.x, pos.z)
        );
    let justLanded = false;

    // Helicopter ears flight: press F to toggle, or hold Space/Hop in mid-air!
    const holdingSpace = this.keys.has('Space') || this.touchHoldJump;
    if (holdingSpace) {
      this.spaceHoldTime += dt;
    } else {
      this.spaceHoldTime = 0;
    }
    const isHelicopter =
      !indoorBounds &&
      (this.heliToggle || (!actor.isGrounded && holdingSpace && this.spaceHoldTime > 0.24));
    const supermanActive =
      !indoorBounds && (!actor.isGrounded || isHelicopter) && sprinting && forwardInput > 0.25;
    this.helicopterActive = isHelicopter && !supermanActive;
    this.helicopterRising = isHelicopter && !supermanActive && holdingSpace;

    if (supermanActive) {
      actor.isGrounded = false;
      const targetRise = holdingSpace ? 7.2 : 0.0;
      actor.verticalVelocity = THREE.MathUtils.lerp(
        actor.verticalVelocity,
        targetRise,
        1 - Math.exp(-8 * dt)
      );
      pos.y = Math.min(30, pos.y + actor.verticalVelocity * dt);
      if (pos.y <= groundY + 0.15 && !holdingSpace) {
        pos.y = groundY + 0.15;
      }
    } else if (isHelicopter) {
      actor.isGrounded = false;
      const targetRise = holdingSpace ? 8.5 : this.heliToggle ? 0.6 : -2.2;
      actor.verticalVelocity = THREE.MathUtils.lerp(
        actor.verticalVelocity,
        targetRise,
        1 - Math.exp(-7 * dt)
      );
      pos.y = Math.min(28, pos.y + actor.verticalVelocity * dt);
      if (pos.y <= groundY) {
        pos.y = groundY;
        actor.verticalVelocity = 0;
        actor.isGrounded = true;
        this.airHopsRemaining = 1;
        this.heliToggle = false;
        justLanded = true;
      }
    } else if (!actor.isGrounded || pos.y > groundY + 0.005) {
      actor.verticalVelocity -= GRAVITY * dt;
      pos.y += actor.verticalVelocity * dt;
      if (pos.y <= groundY) {
        pos.y = groundY;
        actor.verticalVelocity = 0;
        actor.isGrounded = true;
        this.airHopsRemaining = 1;
        justLanded = true;
      }
    } else {
      pos.y = groundY;
      this.airHopsRemaining = 1;
    }

    // Update home anchor gently so if the user switches away, this rabbit hangs out nearby
    if (!actor.staysAtHome) actor.homePos.copy(pos);

    // Player Kung Fu combo (K key): Wong Fei-hung stance -> Shadowless Flying Kick!
    if (this.kungfuPose !== 'none') {
      this.kungfuTimer -= dt;
      if (this.kungfuPose === 'stance' && this.kungfuTimer <= 0) {
        this.kungfuPose = 'flyingKick';
        this.kungfuTimer = 0.95;
        actor.verticalVelocity = 11.5;
        actor.isGrounded = false;
        this.onKungFuKick?.();
      } else if (this.kungfuPose === 'flyingKick') {
        const dash = 7.2;
        pos.x += Math.sin(actor.doll.root.rotation.y) * dash * dt;
        pos.z += Math.cos(actor.doll.root.rotation.y) * dash * dt;
        if (this.kungfuTimer <= 0) {
          this.kungfuPose = 'none';
        }
      }
    }

    if (actor.birdPeckedTimer > 0) {
      actor.birdPeckedTimer = Math.max(0, actor.birdPeckedTimer - dt);
    }

    if (actor.snackEatTimer > 0) {
      if (isHelicopter || this.kungfuPose !== 'none' || pushing || feedingDuck || roasting) {
        cancelRabbitSnackEat(actor);
      } else {
        actor.snackEatTimer = Math.max(0, actor.snackEatTimer - dt);
        if (actor.snackEatTimer === 0) {
          cancelRabbitSnackEat(actor);
          if (actor.isGrounded) {
            actor.verticalVelocity = 3.0;
            actor.isGrounded = false;
          }
        }
      }
    }

    if (actor.walkTreatTimer > 0 && actor.walkTreatKind !== null) {
      if (
        isHelicopter ||
        supermanActive ||
        this.kungfuPose !== 'none' ||
        pushing ||
        feedingDuck ||
        roasting ||
        drinkingMulledWine
      ) {
        cancelRabbitWalkTreat(actor);
      } else {
        actor.walkTreatTimer = Math.max(0, actor.walkTreatTimer - dt);
        if (actor.walkTreatTimer === 0) {
          const finishedKind = actor.walkTreatKind;
          cancelRabbitWalkTreat(actor);
          if (actor.isGrounded) {
            actor.verticalVelocity = 3.0;
            actor.isGrounded = false;
          }
          const isZh = getLocale() === 'zh-TW';
          actor.dialogueCloud.showTemporaryLine(
            finishedKind === 'boba'
              ? isZh
                ? '飲晒啦～黑糖珍珠超煙韌好幸福！🧋✨'
                : 'Finished my boba—chewy brown-sugar bliss! 🧋✨'
              : isZh
                ? '食晒成杯軟雪糕，冰涼又香滑好滿足！🍦✨'
                : 'Finished the whole soft-serve cone—so creamy and sweet! 🍦✨',
            3.4
          );
        }
      }
    }

    if (actor.iceCreamFaceTimer > 0) {
      actor.iceCreamFaceTimer = Math.max(0, actor.iceCreamFaceTimer - dt);
      if (actor.iceCreamFaceTimer <= 0) {
        actor.doll.setIceCreamFaceSplat(null);
      } else if (actor.iceCreamFaceTimer < 1.5) {
        actor.doll.setIceCreamFaceSplat(
          actor.iceCreamFaceFlavorIdx,
          actor.iceCreamFaceTimer / 1.5
        );
      }
    }

    const isSnackEating = actor.snackEatTimer > 0 && !actor.snackEatIsDrink;
    const isSnackDrinking = actor.snackEatTimer > 0 && actor.snackEatIsDrink;
    const snackEatProgress =
      isSnackEating && actor.snackEatDuration > 0
        ? 1 - actor.snackEatTimer / actor.snackEatDuration
        : 0;
    const walkTreatProgress =
      actor.walkTreatKind !== null && actor.walkTreatDuration > 0
        ? 1 - actor.walkTreatTimer / actor.walkTreatDuration
        : 0;

    const horizontalSpeed = Math.hypot(actor.velocity.x, actor.velocity.z);
    actor.doll.updateAnimation({
      dt,
      elapsed,
      speed: horizontalSpeed,
      maxSpeed: WALK_SPEED,
      verticalVelocity: actor.verticalVelocity,
      isGrounded: actor.isGrounded,
      justLanded,
      roasting,
      eating: isSnackEating,
      eatProgress: snackEatProgress,
      helicopter: isHelicopter && !supermanActive,
      supermanFly: supermanActive,
      kungfu: this.kungfuPose,
      pushing,
      feedingDuck,
      birdPecked: actor.birdPeckedTimer > 0,
      drinkingMulledWine: drinkingMulledWine || isSnackDrinking,
      walkTreat: actor.walkTreatKind,
      walkTreatProgress,
      iceCreamSplatted: actor.iceCreamFaceTimer > 0,
      expression:
        actor.iceCreamFaceTimer > 7.4
          ? 'surprised'
          : actor.iceCreamFaceTimer > 0
            ? 'angry'
            : undefined,
      dizzy: actor.dizzy,
    });
  }
}
