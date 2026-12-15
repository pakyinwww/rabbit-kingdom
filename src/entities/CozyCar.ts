import * as THREE from 'three';
import { getTerrainHeight } from '../world/terrain';
import { resolveCircleCollisions, type CircleCollider } from '../world/CottageVillage';

const MAX_FORWARD_SPEED = 13.5;
const MAX_BOOST_SPEED = 19.5;
const MAX_REVERSE_SPEED = 6.0;
const ACCEL = 22.0;
const BRAKE_DECEL = 26.0;
const COAST_FRICTION = 7.5;
const TURN_RATE = 2.45;
const GRAVITY = 24.0;

/**
 * Cute drivable pastel retro convertible mini-car for Rabbit Kingdom.
 */
export class CozyCar {
  public readonly root: THREE.Group;
  public readonly bodyTilt: THREE.Group;
  public readonly driverSeat: THREE.Group;

  private readonly frontLeftWheelPivot: THREE.Group;
  private readonly frontRightWheelPivot: THREE.Group;
  private readonly wheelMeshes: THREE.Object3D[] = [];
  private readonly steeringWheel: THREE.Group;

  public speed = 0;
  public steerAngle = 0;
  public verticalVelocity = 0;
  public isGrounded = true;
  public readonly knockVelocity = new THREE.Vector3();
  private launchCooldown = 0;

  private readonly keys = new Set<string>();
  private hopQueued = false;
  private wheelSpin = 0;

  constructor(startX: number, startZ: number, startYaw = -0.6) {
    this.root = new THREE.Group();
    const startY = getTerrainHeight(startX, startZ);
    this.root.position.set(startX, startY, startZ);
    this.root.rotation.y = startYaw;

    this.bodyTilt = new THREE.Group();
    this.root.add(this.bodyTilt);

    // --- Materials (Storybook mint-teal + warm cream trim) ---
    const paintMat = new THREE.MeshPhysicalMaterial({
      color: '#7ec4b6',
      roughness: 0.34,
      metalness: 0.08,
      clearcoat: 0.65,
      clearcoatRoughness: 0.25,
    });
    const creamMat = new THREE.MeshStandardMaterial({
      color: '#fff7e8',
      roughness: 0.55,
    });
    const seatMat = new THREE.MeshPhysicalMaterial({
      color: '#e89588',
      roughness: 0.85,
      sheen: 0.45,
      sheenColor: new THREE.Color('#ffd6cf'),
    });
    const chromeMat = new THREE.MeshStandardMaterial({
      color: '#e8ecef',
      metalness: 0.78,
      roughness: 0.22,
    });
    const tireMat = new THREE.MeshStandardMaterial({
      color: '#3c3938',
      roughness: 0.88,
    });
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
    const glassMat = new THREE.MeshPhysicalMaterial({
      color: '#dcf2ff',
      transparent: true,
      opacity: 0.48,
      roughness: 0.1,
      metalness: 0.05,
    });

    // --- Lower Chassis & Rounded Fenders ---
    const chassis = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.52, 3.15), paintMat);
    chassis.position.y = 0.56;
    chassis.castShadow = true;
    chassis.receiveShadow = true;
    this.bodyTilt.add(chassis);

    // Rounded front hood & rear trunk domes for cute retro silhouette
    const hood = new THREE.Mesh(new THREE.BoxGeometry(1.62, 0.32, 1.05), paintMat);
    hood.position.set(0, 0.84, 1.02);
    hood.castShadow = true;
    this.bodyTilt.add(hood);

    const trunk = new THREE.Mesh(new THREE.BoxGeometry(1.64, 0.3, 0.78), paintMat);
    trunk.position.set(0, 0.84, -1.16);
    trunk.castShadow = true;
    this.bodyTilt.add(trunk);

    // Cute cream racing stripe down hood & trunk
    const hoodStripe = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.03, 1.06), creamMat);
    hoodStripe.position.set(0, 1.005, 1.02);
    const trunkStripe = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.03, 0.79), creamMat);
    trunkStripe.position.set(0, 0.995, -1.16);
    this.bodyTilt.add(hoodStripe, trunkStripe);

    // Side doors & cabin rim
    for (const side of [-1, 1]) {
      const sidePanel = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.34, 1.38), paintMat);
      sidePanel.position.set(side * 0.82, 0.86, -0.06);
      sidePanel.castShadow = true;
      this.bodyTilt.add(sidePanel);

      const trim = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.07, 2.9), creamMat);
      trim.position.set(side * 0.89, 0.68, 0);
      this.bodyTilt.add(trim);
    }

    // Interior floor & cozy coral-pink plush bench seat
    const cabinFloor = new THREE.Mesh(new THREE.BoxGeometry(1.48, 0.08, 1.35), creamMat);
    cabinFloor.position.set(0, 0.38, -0.06);
    this.bodyTilt.add(cabinFloor);

    const seatBase = new THREE.Mesh(new THREE.BoxGeometry(1.38, 0.24, 0.68), seatMat);
    seatBase.position.set(0, 0.52, -0.34);
    seatBase.castShadow = true;
    const seatBack = new THREE.Mesh(new THREE.BoxGeometry(1.38, 0.62, 0.22), seatMat);
    seatBack.position.set(0, 0.86, -0.66);
    seatBack.rotation.x = -0.16;
    seatBack.castShadow = true;
    this.bodyTilt.add(seatBase, seatBack);

    // Windshield frame + clear glass
    const frameLeft = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.68, 8), creamMat);
    frameLeft.position.set(-0.76, 1.28, 0.42);
    frameLeft.rotation.x = -0.24;
    const frameRight = frameLeft.clone();
    frameRight.position.x = 0.76;
    const frameTop = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 1.56, 8), creamMat);
    frameTop.rotation.z = Math.PI / 2;
    frameTop.position.set(0, 1.59, 0.34);
    const windshield = new THREE.Mesh(new THREE.BoxGeometry(1.48, 0.62, 0.04), glassMat);
    windshield.position.set(0, 1.28, 0.42);
    windshield.rotation.x = -0.24;
    this.bodyTilt.add(frameLeft, frameRight, frameTop, windshield);

    // Dashboard & steering wheel
    const dash = new THREE.Mesh(new THREE.BoxGeometry(1.48, 0.26, 0.28), creamMat);
    dash.position.set(0, 0.92, 0.42);
    this.bodyTilt.add(dash);

    this.steeringWheel = new THREE.Group();
    this.steeringWheel.position.set(0, 1.06, 0.24);
    this.steeringWheel.rotation.x = -0.55;
    const wheelRing = new THREE.Mesh(new THREE.TorusGeometry(0.19, 0.028, 10, 20), chromeMat);
    const wheelHub = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.05, 10), seatMat);
    wheelHub.rotation.x = Math.PI / 2;
    const spoke = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.03, 0.02), chromeMat);
    this.steeringWheel.add(wheelRing, wheelHub, spoke);
    this.bodyTilt.add(this.steeringWheel);

    // Chrome front & rear bumpers
    const frontBumper = new THREE.Mesh(new THREE.CapsuleGeometry(0.075, 1.56, 8, 12), chromeMat);
    frontBumper.rotation.z = Math.PI / 2;
    frontBumper.position.set(0, 0.42, 1.62);
    frontBumper.castShadow = true;
    const rearBumper = frontBumper.clone();
    rearBumper.position.z = -1.62;
    this.bodyTilt.add(frontBumper, rearBumper);

    // Cute round headlights & taillights
    for (const side of [-1, 1]) {
      const bezel = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.17, 0.12, 16), chromeMat);
      bezel.rotation.x = Math.PI / 2;
      bezel.position.set(side * 0.56, 0.78, 1.56);
      const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.135, 12, 12), headlightMat);
      lamp.position.set(side * 0.56, 0.78, 1.6);
      lamp.scale.z = 0.45;
      this.bodyTilt.add(bezel, lamp);

      const tail = new THREE.Mesh(new THREE.SphereGeometry(0.105, 12, 12), taillightMat);
      tail.position.set(side * 0.58, 0.76, -1.58);
      tail.scale.z = 0.5;
      this.bodyTilt.add(tail);
    }

    // --- 4 Chunky Retro Wheels (Front pair steers!) ---
    const createWheel = (): THREE.Group => {
      const w = new THREE.Group();
      const tire = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, 0.24, 20), tireMat);
      tire.rotation.z = Math.PI / 2;
      tire.castShadow = true;
      const whitewall = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.255, 18), creamMat);
      whitewall.rotation.z = Math.PI / 2;
      const hubcap = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.27, 14), chromeMat);
      hubcap.rotation.z = Math.PI / 2;
      w.add(tire, whitewall, hubcap);
      this.wheelMeshes.push(w);
      return w;
    };

    this.frontLeftWheelPivot = new THREE.Group();
    this.frontLeftWheelPivot.position.set(-0.92, 0.36, 0.98);
    this.frontLeftWheelPivot.add(createWheel());

    this.frontRightWheelPivot = new THREE.Group();
    this.frontRightWheelPivot.position.set(0.92, 0.36, 0.98);
    this.frontRightWheelPivot.add(createWheel());

    const rearLeft = createWheel();
    rearLeft.position.set(-0.92, 0.36, -0.98);
    const rearRight = createWheel();
    rearRight.position.set(0.92, 0.36, -0.98);

    this.bodyTilt.add(this.frontLeftWheelPivot, this.frontRightWheelPivot, rearLeft, rearRight);

    // Seat contact surface where the active rabbit doll sits while driving
    this.driverSeat = new THREE.Group();
    this.driverSeat.position.set(0, 0.88, -0.22);
    this.bodyTilt.add(this.driverSeat);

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

  /** Consumes whether the player pressed Space to honk-hop while driving. */
  public consumeHonkHop(): boolean {
    if (this.hopQueued) {
      this.hopQueued = false;
      return true;
    }
    return false;
  }

  /** Launches this car (and its driver!) flying through the air when bumped by a bigger vehicle! */
  public launch(vx: number, vy: number, vz: number): void {
    if (this.launchCooldown > 0) return;
    this.knockVelocity.set(vx, 0, vz);
    this.verticalVelocity = vy;
    this.isGrounded = false;
    this.speed *= 0.25;
    this.launchCooldown = 1.2;
  }

  public update(
    dt: number,
    isDriven: boolean,
    colliders: CircleCollider[],
    onHonk?: () => void,
    touchInput?: { throttle: number; steer: number; boost: boolean; honk: boolean }
  ): void {
    const kbThrottle =
      (this.keys.has('KeyW') || this.keys.has('ArrowUp') ? 1 : 0) -
      (this.keys.has('KeyS') || this.keys.has('ArrowDown') ? 1 : 0);
    const kbSteer =
      (this.keys.has('KeyA') || this.keys.has('ArrowLeft') ? 1 : 0) -
      (this.keys.has('KeyD') || this.keys.has('ArrowRight') ? 1 : 0);
    const throttle = isDriven
      ? THREE.MathUtils.clamp(kbThrottle + (touchInput?.throttle ?? 0), -1, 1)
      : 0;
    const steerInput = isDriven
      ? THREE.MathUtils.clamp(kbSteer + (touchInput?.steer ?? 0), -1, 1)
      : 0;
    const boosting =
      isDriven &&
      (this.keys.has('ShiftLeft') || this.keys.has('ShiftRight') || Boolean(touchInput?.boost));
    const honkNow = isDriven && (this.consumeHonkHop() || Boolean(touchInput?.honk));
    if (!isDriven) this.hopQueued = false;

    this.stepPhysics(dt, throttle, steerInput, boosting, honkNow, colliders, onHonk);
  }

  /** Autonomous cozy cruising controller used when an NPC bunny hops in and drives! */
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
    const steerInput = THREE.MathUtils.clamp(angleDiff * 1.4, -1, 1);
    const throttle = Math.abs(angleDiff) > 1.8 ? 0.35 : 0.62;
    this.hopQueued = false;

    this.stepPhysics(dt, throttle, steerInput, false, shouldHonk, colliders, onHonk, 8.2);
  }

  /** Autonomous reverse-parking controller: smoothly backs the car into a parking bay! */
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

    const alignBlend = dist < 3.2 ? 1 - dist / 3.2 : 0;
    const combinedError = rearError * (1 - alignBlend * 0.65) + alignError * (alignBlend * 0.65);
    const steerInput = this.speed > 0.1 ? 0 : THREE.MathUtils.clamp(-combinedError * 1.65, -1, 1);
    const reverseCap = dist < 2.2 ? 2.1 : 3.4;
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
    const maxFwd = speedCapOverride ?? (boosting ? MAX_BOOST_SPEED : MAX_FORWARD_SPEED);
    const maxRev = reverseCapOverride ?? MAX_REVERSE_SPEED;

    if (throttle > 0) {
      this.speed = Math.min(maxFwd, this.speed + ACCEL * throttle * (boosting ? 1.4 : 1) * dt);
    } else if (throttle < 0) {
      if (this.speed > 0.2) {
        this.speed = Math.max(0, this.speed - BRAKE_DECEL * dt);
      } else {
        this.speed = Math.max(-maxRev, this.speed - ACCEL * 0.75 * dt);
      }
    } else {
      // Smooth coasting stop
      const drag = Math.exp(-COAST_FRICTION * dt);
      this.speed *= drag;
      if (Math.abs(this.speed) < 0.04) this.speed = 0;
    }

    // Smooth steering angle
    const targetSteer = steerInput * 0.45;
    this.steerAngle = THREE.MathUtils.lerp(this.steerAngle, targetSteer, 1 - Math.exp(-12 * dt));
    this.frontLeftWheelPivot.rotation.y = this.steerAngle;
    this.frontRightWheelPivot.rotation.y = this.steerAngle;
    this.steeringWheel.rotation.z = this.steerAngle * 2.2;

    // Apply turning proportional to speed
    if (Math.abs(this.speed) > 0.08) {
      const dirSign = this.speed >= 0 ? 1 : -1;
      const speedTurnFactor = THREE.MathUtils.clamp(Math.abs(this.speed) / 4.5, 0.25, 1.0);
      this.root.rotation.y += steerInput * TURN_RATE * speedTurnFactor * dirSign * dt;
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

    resolveCircleCollisions(this.root.position, 1.35, colliders);

    // Damp speed if bumped into a cottage/tree
    const actualMove = Math.hypot(
      this.root.position.x - prevX,
      this.root.position.z - prevZ
    );
    if (Math.abs(this.speed) > 1.5 && actualMove < Math.abs(this.speed) * dt * 0.45) {
      this.speed *= 0.35;
    }

    // Fun cartoon car honk-hop
    if (honkNow) {
      if (this.isGrounded) {
        this.verticalVelocity = 8.2;
        this.isGrounded = false;
      }
      onHonk?.();
    }

    // Terrain grounding & gentle slope pitch/roll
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

    // Sample terrain ahead/behind and left/right for smooth hill tilting + turn lean
    const hFront = getTerrainHeight(pos.x + forwardX * 1.1, pos.z + forwardZ * 1.1);
    const hBack = getTerrainHeight(pos.x - forwardX * 1.1, pos.z - forwardZ * 1.1);
    const rightX = Math.cos(this.root.rotation.y);
    const rightZ = -Math.sin(this.root.rotation.y);
    const hRight = getTerrainHeight(pos.x + rightX * 0.85, pos.z + rightZ * 0.85);
    const hLeft = getTerrainHeight(pos.x - rightX * 0.85, pos.z - rightZ * 0.85);

    const targetPitch = -Math.atan2(hFront - hBack, 2.2) - (throttle * 0.035);
    const targetRoll = Math.atan2(hRight - hLeft, 1.7) + steerInput * Math.min(Math.abs(this.speed) / 14, 1) * 0.08;
    const tiltLerp = 1 - Math.exp(-10 * dt);
    this.bodyTilt.rotation.x = THREE.MathUtils.lerp(this.bodyTilt.rotation.x, targetPitch, tiltLerp);
    this.bodyTilt.rotation.z = THREE.MathUtils.lerp(this.bodyTilt.rotation.z, targetRoll, tiltLerp);

    // Spin wheels matching travel distance
    this.wheelSpin += (this.speed * dt) / 0.36;
    for (const w of this.wheelMeshes) {
      w.rotation.x = this.wheelSpin;
    }
  }
}
