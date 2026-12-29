import * as THREE from 'three';
import type { RoadVehicle } from './RideableVehicle';
import { createFabricMaterial } from '../config/performance';
import { getTerrainHeight } from '../world/terrain';
import { resolveCircleCollisions, type CircleCollider } from '../world/CottageVillage';

const MAX_BIKE_SPEED = 11.0;
const MAX_SPRINT_SPEED = 15.5;
const MAX_REVERSE_SPEED = 3.5;
const ACCEL = 18.0;
const BRAKE_DECEL = 22.0;
const COAST_FRICTION = 5.5;
const TURN_RATE = 2.8;
const GRAVITY = 24.0;

/**
 * Cute vintage pastel bicycle with a woven front basket and pedaling seat for Rabbit Kingdom.
 */
export class CozyBike implements RoadVehicle {
  public readonly root: THREE.Group;
  public readonly frameTilt: THREE.Group;
  public readonly riderSeat: THREE.Group;

  private readonly frontForkPivot: THREE.Group;
  private readonly frontWheel: THREE.Group;
  private readonly rearWheel: THREE.Group;
  private readonly pedalCrank: THREE.Group;

  public speed = 0;
  public steerAngle = 0;
  public verticalVelocity = 0;
  public isGrounded = true;
  public readonly knockVelocity = new THREE.Vector3();
  private launchCooldown = 0;

  private readonly keys = new Set<string>();
  private hopQueued = false;
  private wheelSpin = 0;

  constructor(startX: number, startZ: number, startYaw = 0.75) {
    this.root = new THREE.Group();
    const startY = getTerrainHeight(startX, startZ);
    this.root.position.set(startX, startY, startZ);
    this.root.rotation.y = startYaw;

    this.frameTilt = new THREE.Group();
    this.root.add(this.frameTilt);

    // --- Materials (Vintage strawberry-pink + cream tires + woven basket) ---
    const frameMat = createFabricMaterial({
      color: '#f09ca8',
      roughness: 0.35,
      metalness: 0.14,
      clearcoat: 0.6,
    });
    const chromeMat = new THREE.MeshStandardMaterial({
      color: '#e8ecef',
      metalness: 0.8,
      roughness: 0.22,
    });
    const tireMat = new THREE.MeshStandardMaterial({
      color: '#f2e8d5',
      roughness: 0.85,
    });
    const saddleMat = new THREE.MeshStandardMaterial({
      color: '#8f5d3c',
      roughness: 0.78,
    });
    const basketMat = new THREE.MeshStandardMaterial({
      color: '#d4a66a',
      roughness: 0.92,
    });

    const createWheel = (): THREE.Group => {
      const w = new THREE.Group();
      const tire = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.058, 12, 24), tireMat);
      tire.rotation.y = Math.PI / 2;
      tire.castShadow = true;
      w.add(tire);

      const rim = new THREE.Mesh(new THREE.TorusGeometry(0.36, 0.022, 8, 24), chromeMat);
      rim.rotation.y = Math.PI / 2;
      w.add(rim);

      const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.12, 10), chromeMat);
      hub.rotation.z = Math.PI / 2;
      w.add(hub);

      // Cute spokes
      for (let i = 0; i < 6; i++) {
        const spoke = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.72, 4), chromeMat);
        spoke.rotation.x = (i * Math.PI) / 6;
        w.add(spoke);
      }
      return w;
    };

    // Rear wheel
    this.rearWheel = createWheel();
    this.rearWheel.position.set(0, 0.46, -0.72);
    this.frameTilt.add(this.rearWheel);

    // Main vintage step-through frame tubes
    const seatTube = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.036, 0.88, 10), frameMat);
    seatTube.position.set(0, 0.82, -0.2);
    seatTube.rotation.x = -0.22;
    seatTube.castShadow = true;
    this.frameTilt.add(seatTube);

    const downTube = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.036, 0.98, 10), frameMat);
    downTube.position.set(0, 0.74, 0.22);
    downTube.rotation.x = 1.05;
    downTube.castShadow = true;
    this.frameTilt.add(downTube);

    // Rear stays connecting seat tube & crank to rear hub
    for (const side of [-0.07, 0.07]) {
      const stay = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.76, 8), frameMat);
      stay.position.set(side, 0.65, -0.46);
      stay.rotation.x = 0.82;
      stay.castShadow = true;
      this.frameTilt.add(stay);
    }

    // Cute leather saddle
    const saddle = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.1, 0.42), saddleMat);
    saddle.position.set(0, 1.24, -0.28);
    saddle.castShadow = true;
    this.frameTilt.add(saddle);

    // Rotating pedal crank
    this.pedalCrank = new THREE.Group();
    this.pedalCrank.position.set(0, 0.48, -0.1);
    const crankArm = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.34, 0.04), chromeMat);
    const pedalL = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.035, 0.1), saddleMat);
    pedalL.position.set(-0.14, 0.15, 0);
    const pedalR = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.035, 0.1), saddleMat);
    pedalR.position.set(0.14, -0.15, 0);
    this.pedalCrank.add(crankArm, pedalL, pedalR);
    this.frameTilt.add(this.pedalCrank);

    // Front steering fork + handlebars + woven basket + brass bell
    this.frontForkPivot = new THREE.Group();
    this.frontForkPivot.position.set(0, 0.94, 0.56);
    this.frameTilt.add(this.frontForkPivot);

    const headTube = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.038, 0.72, 10), frameMat);
    headTube.position.set(0, -0.05, 0.06);
    headTube.rotation.x = -0.22;
    headTube.castShadow = true;
    this.frontForkPivot.add(headTube);

    this.frontWheel = createWheel();
    this.frontWheel.position.set(0, -0.48, 0.16);
    this.frontForkPivot.add(this.frontWheel);

    // Curved chrome handlebars + leather grips
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.34, 8), chromeMat);
    stem.position.set(0, 0.38, -0.02);
    const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.026, 0.84, 10), chromeMat);
    bar.rotation.z = Math.PI / 2;
    bar.position.set(0, 0.54, -0.04);
    bar.castShadow = true;
    this.frontForkPivot.add(stem, bar);

    for (const side of [-1, 1]) {
      const grip = new THREE.Mesh(new THREE.CylinderGeometry(0.034, 0.034, 0.18, 10), saddleMat);
      grip.rotation.z = Math.PI / 2;
      grip.position.set(side * 0.38, 0.54, -0.04);
      this.frontForkPivot.add(grip);
    }

    // Tiny golden brass bell on right handlebar
    const bell = new THREE.Mesh(
      new THREE.SphereGeometry(0.055, 10, 8),
      new THREE.MeshStandardMaterial({ color: '#f2c95c', metalness: 0.65, roughness: 0.25 })
    );
    bell.position.set(0.22, 0.59, -0.04);
    this.frontForkPivot.add(bell);

    // Cute woven front basket with tiny wildflowers & carrot!
    const basket = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.32, 0.34), basketMat);
    basket.position.set(0, 0.28, 0.22);
    basket.castShadow = true;
    this.frontForkPivot.add(basket);

    const bloomColors = ['#fff9f0', '#f7a1b8', '#ffe07d'];
    bloomColors.forEach((col, i) => {
      const bloom = new THREE.Mesh(
        new THREE.SphereGeometry(0.075, 8, 8),
        new THREE.MeshStandardMaterial({ color: col, roughness: 0.8 })
      );
      bloom.position.set((i - 1) * 0.12, 0.48, 0.22);
      this.frontForkPivot.add(bloom);
    });

    // Rider seat contact surface right atop the leather saddle (1.24 + 0.05 = 1.29)
    this.riderSeat = new THREE.Group();
    this.riderSeat.position.set(0, 1.29, -0.24);
    this.frameTilt.add(this.riderSeat);

    window.addEventListener('keydown', this.onKeyDown);
    window.addEventListener('keyup', this.onKeyUp);
    window.addEventListener('blur', this.onBlur);
  }

  private readonly onKeyDown = (e: KeyboardEvent): void => {
    this.keys.add(e.code);
    if (e.code === 'Space' && !e.repeat) {
      this.hopQueued = true;
    }
  };

  private readonly onKeyUp = (e: KeyboardEvent): void => {
    this.keys.delete(e.code);
  };

  private readonly onBlur = (): void => {
    this.keys.clear();
    this.hopQueued = false;
  };

  private consumeHop(): boolean {
    if (this.hopQueued) {
      this.hopQueued = false;
      return true;
    }
    return false;
  }

  /** Launches this bicycle (and its rider!) flying through the air when bumped by a bigger vehicle! */
  public launch(vx: number, vy: number, vz: number): void {
    if (this.launchCooldown > 0) return;
    this.knockVelocity.set(vx, 0, vz);
    this.verticalVelocity = vy;
    this.isGrounded = false;
    this.speed *= 0.2;
    this.launchCooldown = 1.2;
  }

  public update(
    dt: number,
    isRidden: boolean,
    colliders: CircleCollider[],
    onBell?: () => void,
    touchInput?: { throttle: number; steer: number; boost: boolean; honk: boolean },
    allowArrowKeys = true
  ): void {
    const kbThrottle =
      (this.keys.has('KeyW') || (allowArrowKeys && this.keys.has('ArrowUp')) ? 1 : 0) -
      (this.keys.has('KeyS') || (allowArrowKeys && this.keys.has('ArrowDown')) ? 1 : 0);
    const kbSteer =
      (this.keys.has('KeyA') || (allowArrowKeys && this.keys.has('ArrowLeft')) ? 1 : 0) -
      (this.keys.has('KeyD') || (allowArrowKeys && this.keys.has('ArrowRight')) ? 1 : 0);
    const throttle = isRidden
      ? THREE.MathUtils.clamp(kbThrottle + (touchInput?.throttle ?? 0), -1, 1)
      : 0;
    const steerInput = isRidden
      ? THREE.MathUtils.clamp(kbSteer + (touchInput?.steer ?? 0), -1, 1)
      : 0;
    const sprinting =
      isRidden &&
      (this.keys.has('ShiftLeft') || this.keys.has('ShiftRight') || Boolean(touchInput?.boost));
    const bellHop = isRidden && (this.consumeHop() || Boolean(touchInput?.honk));
    if (!isRidden) this.hopQueued = false;

    this.stepPhysics(dt, throttle, steerInput, sprinting, bellHop, colliders, onBell);
  }

  public updateAutonomous(
    dt: number,
    waypoint: THREE.Vector3,
    colliders: CircleCollider[],
    ringBell = false,
    onBell?: () => void
  ): void {
    const dx = waypoint.x - this.root.position.x;
    const dz = waypoint.z - this.root.position.z;
    const targetYaw = Math.atan2(dx, dz);
    const angleDiff = Math.atan2(
      Math.sin(targetYaw - this.root.rotation.y),
      Math.cos(targetYaw - this.root.rotation.y)
    );
    const steerInput = THREE.MathUtils.clamp(angleDiff * 1.5, -1, 1);
    const throttle = Math.abs(angleDiff) > 1.8 ? 0.35 : 0.65;
    this.hopQueued = false;

    this.stepPhysics(dt, throttle, steerInput, false, ringBell, colliders, onBell, 7.2);
  }

  /** Autonomous reverse-parking controller: smoothly backs the bike into a parking bay! */
  public updateAutonomousReverse(
    dt: number,
    targetPos: THREE.Vector3,
    targetParkingYaw: number,
    colliders: CircleCollider[]
  ): void {
    const dx = targetPos.x - this.root.position.x;
    const dz = targetPos.z - this.root.position.z;
    const dist = Math.hypot(dx, dz);

    const desiredRearYaw = Math.atan2(dx, dz);
    const currentRearYaw = this.root.rotation.y + Math.PI;
    const rearError = Math.atan2(
      Math.sin(desiredRearYaw - currentRearYaw),
      Math.cos(desiredRearYaw - currentRearYaw)
    );
    const alignError = Math.atan2(
      Math.sin(targetParkingYaw - this.root.rotation.y),
      Math.cos(targetParkingYaw - this.root.rotation.y)
    );

    const alignBlend = dist < 3.0 ? 1 - dist / 3.0 : 0;
    const combinedError = rearError * (1 - alignBlend * 0.65) + alignError * (alignBlend * 0.65);
    const steerInput = this.speed > 0.1 ? 0 : THREE.MathUtils.clamp(-combinedError * 1.65, -1, 1);
    const reverseCap = dist < 2.0 ? 1.9 : 2.9;
    this.hopQueued = false;

    this.stepPhysics(dt, -0.65, steerInput, false, false, colliders, undefined, undefined, reverseCap);
  }

  private stepPhysics(
    dt: number,
    throttle: number,
    steerInput: number,
    sprinting: boolean,
    bellHop: boolean,
    colliders: CircleCollider[],
    onBell?: () => void,
    speedCapOverride?: number,
    reverseCapOverride?: number
  ): void {
    const maxFwd = speedCapOverride ?? (sprinting ? MAX_SPRINT_SPEED : MAX_BIKE_SPEED);
    const maxRev = reverseCapOverride ?? MAX_REVERSE_SPEED;

    if (throttle > 0) {
      this.speed = Math.min(maxFwd, this.speed + ACCEL * throttle * (sprinting ? 1.3 : 1) * dt);
    } else if (throttle < 0) {
      if (this.speed > 0.2) {
        this.speed = Math.max(0, this.speed - BRAKE_DECEL * dt);
      } else {
        this.speed = Math.max(-maxRev, this.speed - ACCEL * 0.6 * dt);
      }
    } else {
      this.speed *= Math.exp(-COAST_FRICTION * dt);
      if (Math.abs(this.speed) < 0.04) this.speed = 0;
    }

    const targetSteer = steerInput * 0.48;
    this.steerAngle = THREE.MathUtils.lerp(this.steerAngle, targetSteer, 1 - Math.exp(-12 * dt));
    this.frontForkPivot.rotation.y = this.steerAngle;

    if (Math.abs(this.speed) > 0.08) {
      const dirSign = this.speed >= 0 ? 1 : -1;
      const turnFactor = THREE.MathUtils.clamp(Math.abs(this.speed) / 3.8, 0.3, 1.0);
      this.root.rotation.y += steerInput * TURN_RATE * turnFactor * dirSign * dt;
    }

    if (this.launchCooldown > 0) {
      this.launchCooldown = Math.max(0, this.launchCooldown - dt);
    }

    const forwardX = Math.sin(this.root.rotation.y);
    const forwardZ = Math.cos(this.root.rotation.y);
    const prevX = this.root.position.x;
    const prevZ = this.root.position.z;

    this.root.position.x += (forwardX * this.speed + this.knockVelocity.x) * dt;
    this.root.position.z += (forwardZ * this.speed + this.knockVelocity.z) * dt;
    this.knockVelocity.multiplyScalar(Math.exp((this.isGrounded ? -4.5 : -1.0) * dt));
    if (this.knockVelocity.lengthSq() < 0.01) this.knockVelocity.set(0, 0, 0);
    resolveCircleCollisions(this.root.position, 0.85, colliders);

    const actualMove = Math.hypot(
      this.root.position.x - prevX,
      this.root.position.z - prevZ
    );
    if (Math.abs(this.speed) > 1.2 && actualMove < Math.abs(this.speed) * dt * 0.45) {
      this.speed *= 0.3;
    }

    if (bellHop) {
      if (this.isGrounded) {
        this.verticalVelocity = 8.8;
        this.isGrounded = false;
      }
      onBell?.();
    }

    const pos = this.root.position;
    const groundY = getTerrainHeight(pos.x, pos.z);
    if (!this.isGrounded || pos.y > groundY + 0.01) {
      this.verticalVelocity -= GRAVITY * dt;
      pos.y += this.verticalVelocity * dt;
      if (pos.y <= groundY) {
        pos.y = groundY;
        this.verticalVelocity = 0;
        this.isGrounded = true;
      }
    } else {
      pos.y = groundY;
    }

    // Hill slope pitch + natural bicycle lean into turns!
    const hFront = getTerrainHeight(pos.x + forwardX * 0.75, pos.z + forwardZ * 0.75);
    const hBack = getTerrainHeight(pos.x - forwardX * 0.75, pos.z - forwardZ * 0.75);
    const targetPitch = -Math.atan2(hFront - hBack, 1.5);
    const leanRoll = -steerInput * Math.min(Math.abs(this.speed) / 9, 1) * 0.22;
    const tiltLerp = 1 - Math.exp(-10 * dt);
    this.frameTilt.rotation.x = THREE.MathUtils.lerp(this.frameTilt.rotation.x, targetPitch, tiltLerp);
    this.frameTilt.rotation.z = THREE.MathUtils.lerp(this.frameTilt.rotation.z, leanRoll, tiltLerp);

    // Spin wheels & pedal crank
    this.wheelSpin += (this.speed * dt) / 0.42;
    this.frontWheel.rotation.x = this.wheelSpin;
    this.rearWheel.rotation.x = this.wheelSpin;
    this.pedalCrank.rotation.x = this.wheelSpin * 1.15;
  }
}
