import * as THREE from 'three';
import type { RoadVehicle } from './RideableVehicle';
import { createFabricMaterial } from '../config/performance';
import { getTerrainHeight } from '../world/terrain';
import { resolveCircleCollisions, type CircleCollider } from '../world/CottageVillage';

const MAX_BUS_SPEED = 11.5;
const MAX_BOOST_SPEED = 16.0;
const MAX_REVERSE_SPEED = 4.8;
const ACCEL = 16.5;
const BRAKE_DECEL = 22.0;
const COAST_FRICTION = 6.5;
const TURN_RATE = 1.95;
const GRAVITY = 24.0;

/**
 * Cute open-top pastel retro Bunny Tour Bus that carries 1 driver + up to 4 passenger bunnies!
 */
export class CozyBus implements RoadVehicle {
  public readonly root: THREE.Group;
  public readonly bodyTilt: THREE.Group;
  public readonly driverSeat: THREE.Group;
  public readonly passengerSeats: THREE.Group[] = [];

  private readonly frontLeftWheelPivot: THREE.Group;
  private readonly frontRightWheelPivot: THREE.Group;
  private readonly wheelMeshes: THREE.Object3D[] = [];
  private readonly steeringWheel: THREE.Group;

  public speed = 0;
  public steerAngle = 0;
  public verticalVelocity = 0;
  public isGrounded = true;

  private readonly keys = new Set<string>();
  private hopQueued = false;
  private wheelSpin = 0;

  constructor(startX: number, startZ: number, startYaw = 0.35) {
    this.root = new THREE.Group();
    const startY = getTerrainHeight(startX, startZ);
    this.root.position.set(startX, startY, startZ);
    this.root.rotation.y = startYaw;

    this.bodyTilt = new THREE.Group();
    this.root.add(this.bodyTilt);

    // --- Materials (Butter-yellow & warm cream storybook tour bus) ---
    const yellowMat = createFabricMaterial({
      color: '#f5cf70',
      roughness: 0.34,
      metalness: 0.06,
      clearcoat: 0.6,
    });
    const creamMat = new THREE.MeshStandardMaterial({ color: '#fff8ec', roughness: 0.52 });
    const coralMat = new THREE.MeshStandardMaterial({ color: '#eb8890', roughness: 0.65 });
    const seatMat = createFabricMaterial({
      color: '#8cc2b4',
      roughness: 0.86,
      sheen: 0.4,
      sheenColor: new THREE.Color('#d7f2eb'),
    });
    const chromeMat = new THREE.MeshStandardMaterial({
      color: '#e8ecef',
      metalness: 0.78,
      roughness: 0.22,
    });
    const tireMat = new THREE.MeshStandardMaterial({ color: '#3a3736', roughness: 0.88 });
    const headlightMat = new THREE.MeshStandardMaterial({
      color: '#fff9d6',
      emissive: '#ffe68c',
      emissiveIntensity: 0.9,
      roughness: 0.2,
    });
    const taillightMat = new THREE.MeshStandardMaterial({
      color: '#f05a5a',
      emissive: '#e03b3b',
      emissiveIntensity: 0.65,
      roughness: 0.3,
    });
    const glassMat = createFabricMaterial({
      color: '#dcf2ff',
      transparent: true,
      opacity: 0.46,
      roughness: 0.1,
    });

    // --- Bus Lower Body & Side Walls ---
    const lowerBody = new THREE.Mesh(new THREE.BoxGeometry(2.35, 0.74, 5.2), yellowMat);
    lowerBody.position.y = 0.72;
    lowerBody.castShadow = true;
    lowerBody.receiveShadow = true;
    this.bodyTilt.add(lowerBody);

    // Cute cream upper beltline & coral accent stripe around the bus
    const creamBand = new THREE.Mesh(new THREE.BoxGeometry(2.39, 0.24, 5.22), creamMat);
    creamBand.position.y = 1.15;
    this.bodyTilt.add(creamBand);

    const coralStripe = new THREE.Mesh(new THREE.BoxGeometry(2.41, 0.1, 5.24), coralMat);
    coralStripe.position.y = 0.92;
    this.bodyTilt.add(coralStripe);

    // Open-air side railings along the passenger deck
    for (const side of [-1, 1]) {
      const rail = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.12, 4.7), creamMat);
      rail.position.set(side * 1.12, 1.48, -0.15);
      rail.castShadow = true;
      this.bodyTilt.add(rail);

      for (const pz of [-2.2, -0.8, 0.6, 1.9]) {
        const post = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.36, 8), chromeMat);
        post.position.set(side * 1.12, 1.32, pz);
        this.bodyTilt.add(post);
      }
    }

    // Rear wall
    const rearWall = new THREE.Mesh(new THREE.BoxGeometry(2.32, 0.45, 0.16), creamMat);
    rearWall.position.set(0, 1.32, -2.54);
    this.bodyTilt.add(rearWall);

    // Front cab face + wide windshield + cute bunny-ear ornament on top!
    const frontFace = new THREE.Mesh(new THREE.BoxGeometry(2.32, 0.42, 0.24), creamMat);
    frontFace.position.set(0, 1.28, 2.48);
    this.bodyTilt.add(frontFace);

    const windshield = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.72, 0.05), glassMat);
    windshield.position.set(0, 1.72, 2.45);
    windshield.rotation.x = -0.16;
    this.bodyTilt.add(windshield);

    const topBar = new THREE.Mesh(new THREE.BoxGeometry(2.26, 0.14, 0.18), creamMat);
    topBar.position.set(0, 2.1, 2.38);
    topBar.castShadow = true;
    this.bodyTilt.add(topBar);

    for (const side of [-1, 1]) {
      const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.76, 8), creamMat);
      pillar.position.set(side * 1.08, 1.72, 2.44);
      pillar.rotation.x = -0.16;
      this.bodyTilt.add(pillar);

      // Cute pastel bunny-ear bus ornament on top of the windshield!
      const ear = new THREE.Mesh(new THREE.CapsuleGeometry(0.09, 0.32, 8, 12), coralMat);
      ear.position.set(side * 0.24, 2.38, 2.38);
      ear.rotation.z = -side * 0.16;
      ear.scale.z = 0.55;
      ear.castShadow = true;
      this.bodyTilt.add(ear);
    }

    // Steering wheel at front driver position
    this.steeringWheel = new THREE.Group();
    this.steeringWheel.position.set(-0.45, 1.35, 2.02);
    this.steeringWheel.rotation.x = -0.55;
    const wRing = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.03, 10, 20), chromeMat);
    const wSpoke = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.03, 0.02), chromeMat);
    this.steeringWheel.add(wRing, wSpoke);
    this.bodyTilt.add(this.steeringWheel);

    // Chrome bumpers & cute round headlights/taillights
    const fBumper = new THREE.Mesh(new THREE.CapsuleGeometry(0.09, 2.18, 8, 12), chromeMat);
    fBumper.rotation.z = Math.PI / 2;
    fBumper.position.set(0, 0.44, 2.66);
    const rBumper = fBumper.clone();
    rBumper.position.z = -2.66;
    this.bodyTilt.add(fBumper, rBumper);

    for (const side of [-1, 1]) {
      const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.16, 12, 12), headlightMat);
      lamp.position.set(side * 0.74, 0.84, 2.62);
      lamp.scale.z = 0.45;
      const tail = new THREE.Mesh(new THREE.SphereGeometry(0.12, 12, 12), taillightMat);
      tail.position.set(side * 0.78, 0.84, -2.62);
      tail.scale.z = 0.45;
      this.bodyTilt.add(lamp, tail);
    }

    // --- 3 Rows of Cozy Plush Bench Seats (1 Driver + 4 Passengers!) ---
    for (const rz of [1.45, 0.05, -1.35]) {
      const bench = new THREE.Mesh(new THREE.BoxGeometry(1.96, 0.24, 0.66), seatMat);
      bench.position.set(0, 0.72, rz);
      const back = new THREE.Mesh(new THREE.BoxGeometry(1.96, 0.56, 0.18), seatMat);
      back.position.set(0, 1.04, rz - 0.3);
      back.rotation.x = -0.12;
      this.bodyTilt.add(bench, back);
    }

    // Driver seat contact surface atop the visible bus deck (creamBand top = 1.15 + 0.12 = 1.27)
    this.driverSeat = new THREE.Group();
    this.driverSeat.position.set(-0.45, 1.27, 1.5);
    this.bodyTilt.add(this.driverSeat);

    // 4 Passenger seats (front-right + 2 middle + 1 back — let's use 4 roomy spots!)
    const passengerCoords: Array<[number, number, number]> = [
      [0.48, 1.27, 1.5],    // Front co-pilot!
      [-0.5, 1.27, 0.1],    // Middle left
      [0.5, 1.27, 0.1],     // Middle right
      [0.0, 1.27, -1.3],    // Back VIP throne!
    ];
    for (const [px, py, pz] of passengerCoords) {
      const seat = new THREE.Group();
      seat.position.set(px, py, pz);
      this.bodyTilt.add(seat);
      this.passengerSeats.push(seat);
    }

    // --- 4 Big Chunky Retro Bus Wheels ---
    const createWheel = (): THREE.Group => {
      const w = new THREE.Group();
      const tire = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.28, 20), tireMat);
      tire.rotation.z = Math.PI / 2;
      tire.castShadow = true;
      const whitewall = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.295, 18), creamMat);
      whitewall.rotation.z = Math.PI / 2;
      const hubcap = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 0.31, 14), chromeMat);
      hubcap.rotation.z = Math.PI / 2;
      w.add(tire, whitewall, hubcap);
      this.wheelMeshes.push(w);
      return w;
    };

    this.frontLeftWheelPivot = new THREE.Group();
    this.frontLeftWheelPivot.position.set(-1.22, 0.42, 1.65);
    this.frontLeftWheelPivot.add(createWheel());

    this.frontRightWheelPivot = new THREE.Group();
    this.frontRightWheelPivot.position.set(1.22, 0.42, 1.65);
    this.frontRightWheelPivot.add(createWheel());

    const rearLeft = createWheel();
    rearLeft.position.set(-1.22, 0.42, -1.65);
    const rearRight = createWheel();
    rearRight.position.set(1.22, 0.42, -1.65);

    this.bodyTilt.add(this.frontLeftWheelPivot, this.frontRightWheelPivot, rearLeft, rearRight);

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

  public update(
    dt: number,
    isDriven: boolean,
    colliders: CircleCollider[],
    onHonk?: () => void,
    touchInput?: { throttle: number; steer: number; boost: boolean; honk: boolean },
    allowArrowKeys = true
  ): void {
    const kbThrottle =
      (this.keys.has('KeyW') || (allowArrowKeys && this.keys.has('ArrowUp')) ? 1 : 0) -
      (this.keys.has('KeyS') || (allowArrowKeys && this.keys.has('ArrowDown')) ? 1 : 0);
    const kbSteer =
      (this.keys.has('KeyA') || (allowArrowKeys && this.keys.has('ArrowLeft')) ? 1 : 0) -
      (this.keys.has('KeyD') || (allowArrowKeys && this.keys.has('ArrowRight')) ? 1 : 0);
    const throttle = isDriven
      ? THREE.MathUtils.clamp(kbThrottle + (touchInput?.throttle ?? 0), -1, 1)
      : 0;
    const steerInput = isDriven
      ? THREE.MathUtils.clamp(kbSteer + (touchInput?.steer ?? 0), -1, 1)
      : 0;
    const boosting =
      isDriven &&
      (this.keys.has('ShiftLeft') || this.keys.has('ShiftRight') || Boolean(touchInput?.boost));
    const honkNow = isDriven && (this.consumeHop() || Boolean(touchInput?.honk));
    if (!isDriven) this.hopQueued = false;

    this.stepPhysics(dt, throttle, steerInput, boosting, honkNow, colliders, onHonk);
  }

  public updateAutonomous(
    dt: number,
    waypoint: THREE.Vector3,
    colliders: CircleCollider[],
    shouldHonk = false,
    onHonk?: () => void
  ): void {
    const dx = waypoint.x - this.root.position.x;
    const dz = waypoint.z - this.root.position.z;
    const targetYaw = Math.atan2(dx, dz);
    const angleDiff = Math.atan2(
      Math.sin(targetYaw - this.root.rotation.y),
      Math.cos(targetYaw - this.root.rotation.y)
    );
    const steerInput = THREE.MathUtils.clamp(angleDiff * 1.25, -1, 1);
    const throttle = Math.abs(angleDiff) > 1.8 ? 0.32 : 0.6;
    this.hopQueued = false;

    this.stepPhysics(dt, throttle, steerInput, false, shouldHonk, colliders, onHonk, 7.2);
  }

  /** Autonomous reverse-parking controller: smoothly backs the tour bus into its parking bay! */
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

    const alignBlend = dist < 3.6 ? 1 - dist / 3.6 : 0;
    const combinedError = rearError * (1 - alignBlend * 0.65) + alignError * (alignBlend * 0.65);
    const steerInput = this.speed > 0.1 ? 0 : THREE.MathUtils.clamp(-combinedError * 1.55, -1, 1);
    const reverseCap = dist < 2.5 ? 1.9 : 3.0;
    this.hopQueued = false;

    this.stepPhysics(dt, -0.65, steerInput, false, false, colliders, undefined, undefined, reverseCap);
  }

  private stepPhysics(
    dt: number,
    throttle: number,
    steerInput: number,
    boosting: boolean,
    honkNow: boolean,
    colliders: CircleCollider[],
    onHonk?: () => void,
    speedCapOverride?: number,
    reverseCapOverride?: number
  ): void {
    const maxFwd = speedCapOverride ?? (boosting ? MAX_BOOST_SPEED : MAX_BUS_SPEED);
    const maxRev = reverseCapOverride ?? MAX_REVERSE_SPEED;

    if (throttle > 0) {
      this.speed = Math.min(maxFwd, this.speed + ACCEL * throttle * (boosting ? 1.35 : 1) * dt);
    } else if (throttle < 0) {
      if (this.speed > 0.2) {
        this.speed = Math.max(0, this.speed - BRAKE_DECEL * dt);
      } else {
        this.speed = Math.max(-maxRev, this.speed - ACCEL * 0.7 * dt);
      }
    } else {
      this.speed *= Math.exp(-COAST_FRICTION * dt);
      if (Math.abs(this.speed) < 0.04) this.speed = 0;
    }

    const targetSteer = steerInput * 0.42;
    this.steerAngle = THREE.MathUtils.lerp(this.steerAngle, targetSteer, 1 - Math.exp(-10 * dt));
    this.frontLeftWheelPivot.rotation.y = this.steerAngle;
    this.frontRightWheelPivot.rotation.y = this.steerAngle;
    this.steeringWheel.rotation.z = this.steerAngle * 2.2;

    if (Math.abs(this.speed) > 0.08) {
      const dirSign = this.speed >= 0 ? 1 : -1;
      const turnFactor = THREE.MathUtils.clamp(Math.abs(this.speed) / 4.5, 0.25, 1.0);
      this.root.rotation.y += steerInput * TURN_RATE * turnFactor * dirSign * dt;
    }

    const forwardX = Math.sin(this.root.rotation.y);
    const forwardZ = Math.cos(this.root.rotation.y);
    const prevX = this.root.position.x;
    const prevZ = this.root.position.z;

    this.root.position.x += forwardX * this.speed * dt;
    this.root.position.z += forwardZ * this.speed * dt;
    resolveCircleCollisions(this.root.position, 1.75, colliders);

    const actualMove = Math.hypot(
      this.root.position.x - prevX,
      this.root.position.z - prevZ
    );
    if (Math.abs(this.speed) > 1.4 && actualMove < Math.abs(this.speed) * dt * 0.45) {
      this.speed *= 0.35;
    }

    if (honkNow) {
      if (this.isGrounded) {
        this.verticalVelocity = 7.4;
        this.isGrounded = false;
      }
      onHonk?.();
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

    const hFront = getTerrainHeight(pos.x + forwardX * 1.8, pos.z + forwardZ * 1.8);
    const hBack = getTerrainHeight(pos.x - forwardX * 1.8, pos.z - forwardZ * 1.8);
    const rightX = Math.cos(this.root.rotation.y);
    const rightZ = -Math.sin(this.root.rotation.y);
    const hRight = getTerrainHeight(pos.x + rightX * 1.1, pos.z + rightZ * 1.1);
    const hLeft = getTerrainHeight(pos.x - rightX * 1.1, pos.z - rightZ * 1.1);

    const targetPitch = -Math.atan2(hFront - hBack, 3.6) - throttle * 0.03;
    const targetRoll =
      Math.atan2(hRight - hLeft, 2.2) + steerInput * Math.min(Math.abs(this.speed) / 14, 1) * 0.07;
    const tiltLerp = 1 - Math.exp(-9 * dt);
    this.bodyTilt.rotation.x = THREE.MathUtils.lerp(this.bodyTilt.rotation.x, targetPitch, tiltLerp);
    this.bodyTilt.rotation.z = THREE.MathUtils.lerp(this.bodyTilt.rotation.z, targetRoll, tiltLerp);

    this.wheelSpin += (this.speed * dt) / 0.42;
    for (const w of this.wheelMeshes) {
      w.rotation.x = this.wheelSpin;
    }
  }
}
