import * as THREE from 'three';
import type { LaunchableRoadVehicle } from './RideableVehicle';
import { createFabricMaterial } from '../config/performance';
import { getTerrainHeight } from '../world/terrain';
import { resolveCircleCollisions, type CircleCollider } from '../world/CottageVillage';

const MAX_FORWARD_SPEED = 16.5;
const MAX_BOOST_SPEED = 24.0;
const MAX_REVERSE_SPEED = 6.8;
const ACCEL = 28.0;
const BRAKE_DECEL = 32.0;
const COAST_FRICTION = 7.2;
const TURN_RATE = 2.6;
const GRAVITY = 24.0;

function createLamboPlateTexture(text: string): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 64;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#14171c';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.strokeStyle = '#f6c400';
    ctx.lineWidth = 4;
    ctx.strokeRect(3, 3, canvas.width - 6, canvas.height - 6);

    ctx.fillStyle = '#f6c400';
    ctx.font = '900 34px "Segoe UI", Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, canvas.width / 2, canvas.height / 2 + 2);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Drivable open-top Giallo Orion (metallic yellow) Lamborghini Roadster supercar (開蓬林寶),
 * featuring a spacious open-air cockpit and an adaptive racing seat + plush booster cushion
 * so every rabbit — from giant 巨B (scale 1.28) down to tiny 吊頸兔 (scale 0.42) — fits cleanly!
 */
export class CozyLamborghini implements LaunchableRoadVehicle {
  public readonly root: THREE.Group;
  public readonly bodyTilt: THREE.Group;
  public readonly driverSeat: THREE.Group;
  public readonly glowMaterials: THREE.MeshStandardMaterial[] = [];

  private readonly frontLeftWheelPivot: THREE.Group;
  private readonly frontRightWheelPivot: THREE.Group;
  private readonly wheelMeshes: THREE.Object3D[] = [];
  private readonly steeringWheel: THREE.Group;
  private readonly boosterCushion: THREE.Group;

  public speed = 0;
  public steerAngle = 0;
  public verticalVelocity = 0;
  public isGrounded = true;
  public readonly knockVelocity = new THREE.Vector3();
  private launchCooldown = 0;

  private readonly keys = new Set<string>();
  private hopQueued = false;
  private wheelSpin = 0;

  constructor(startX: number, startZ: number, startYaw = 0) {
    this.root = new THREE.Group();
    const startY = getTerrainHeight(startX, startZ);
    this.root.position.set(startX, startY, startZ);
    this.root.rotation.y = startYaw;

    this.bodyTilt = new THREE.Group();
    this.root.add(this.bodyTilt);

    // --- Materials ---
    const paintMat = createFabricMaterial({
      color: '#f6c400',
      roughness: 0.18,
      metalness: 0.28,
      clearcoat: 0.96,
      clearcoatRoughness: 0.08,
    });
    const carbonMat = new THREE.MeshStandardMaterial({
      color: '#181b20',
      roughness: 0.42,
      metalness: 0.25,
    });
    const matteBlackMat = new THREE.MeshStandardMaterial({
      color: '#131519',
      roughness: 0.78,
      metalness: 0.08,
    });
    const interiorMat = new THREE.MeshStandardMaterial({
      color: '#20232a',
      roughness: 0.86,
      metalness: 0.05,
    });
    const seatLeatherMat = createFabricMaterial({
      color: '#252932',
      roughness: 0.78,
      sheen: 0.35,
      sheenColor: new THREE.Color('#f6c400'),
    });
    const yellowTrimMat = new THREE.MeshStandardMaterial({
      color: '#f6c400',
      roughness: 0.55,
      metalness: 0.12,
    });
    const windshieldMat = createFabricMaterial({
      color: '#b8dcff',
      transparent: true,
      opacity: 0.34,
      roughness: 0.06,
      metalness: 0.15,
      clearcoat: 0.95,
      clearcoatRoughness: 0.05,
    });
    const rimMat = new THREE.MeshStandardMaterial({
      color: '#252930',
      metalness: 0.85,
      roughness: 0.2,
    });
    const rotorMat = new THREE.MeshStandardMaterial({
      color: '#9aa4b0',
      metalness: 0.72,
      roughness: 0.32,
    });
    const caliperMat = new THREE.MeshStandardMaterial({
      color: '#e62229',
      roughness: 0.35,
      metalness: 0.15,
    });
    const chromeMat = new THREE.MeshStandardMaterial({
      color: '#dce4ec',
      metalness: 0.92,
      roughness: 0.14,
    });
    const goldMat = new THREE.MeshStandardMaterial({
      color: '#f7d259',
      metalness: 0.78,
      roughness: 0.22,
    });
    const headlightMat = new THREE.MeshStandardMaterial({
      color: '#f4fbff',
      emissive: '#dff4ff',
      emissiveIntensity: 1.25,
      roughness: 0.12,
    });
    const taillightMat = new THREE.MeshStandardMaterial({
      color: '#ff2836',
      emissive: '#ff1826',
      emissiveIntensity: 1.15,
      roughness: 0.18,
    });
    const engineGlowMat = new THREE.MeshStandardMaterial({
      color: '#b8251e',
      emissive: '#78140e',
      emissiveIntensity: 0.45,
      roughness: 0.35,
      metalness: 0.4,
    });
    const dashGlowMat = new THREE.MeshStandardMaterial({
      color: '#f6c400',
      emissive: '#ffbe00',
      emissiveIntensity: 0.9,
      roughness: 0.25,
    });

    this.glowMaterials.push(headlightMat, taillightMat);

    // --- 1. Sculpted Open-Top Wedge Body (Front Nose + Rear Engine Deck + Low Side Sills) ---
    // Front wedge hood section (z: +0.62 to +2.08)
    const frontShape = new THREE.Shape();
    frontShape.moveTo(2.08, 0.24); // Sharp front nose tip
    frontShape.lineTo(1.88, 0.44); // Front bumper upper crease
    frontShape.lineTo(0.86, 0.72); // Sloping hood up to windshield cowl
    frontShape.lineTo(0.62, 0.72); // Dashboard cowl lip
    frontShape.lineTo(0.62, 0.18);
    frontShape.lineTo(1.94, 0.18);
    frontShape.closePath();

    const frontGeo = new THREE.ExtrudeGeometry(frontShape, {
      depth: 1.78,
      bevelEnabled: true,
      bevelThickness: 0.08,
      bevelSize: 0.05,
      bevelSegments: 2,
    });
    frontGeo.translate(0, 0, -0.89);
    frontGeo.rotateY(-Math.PI / 2);
    const frontBody = new THREE.Mesh(frontGeo, paintMat);
    frontBody.castShadow = true;
    frontBody.receiveShadow = true;
    this.bodyTilt.add(frontBody);

    // Rear engine deck & haunch section (z: -2.05 to -0.58)
    const rearShape = new THREE.Shape();
    rearShape.moveTo(-0.56, 0.80); // Rear cockpit bulkhead crest
    rearShape.lineTo(-1.86, 0.86); // Aggressive rising rear haunch
    rearShape.lineTo(-2.05, 0.76); // Rear deck lip
    rearShape.lineTo(-2.00, 0.26); // Rear diffuser undercut
    rearShape.lineTo(-0.56, 0.18);
    rearShape.closePath();

    const rearGeo = new THREE.ExtrudeGeometry(rearShape, {
      depth: 1.78,
      bevelEnabled: true,
      bevelThickness: 0.08,
      bevelSize: 0.05,
      bevelSegments: 2,
    });
    rearGeo.translate(0, 0, -0.89);
    rearGeo.rotateY(-Math.PI / 2);
    const rearBody = new THREE.Mesh(rearGeo, paintMat);
    rearBody.castShadow = true;
    rearBody.receiveShadow = true;
    this.bodyTilt.add(rearBody);

    // Flat underbody floor pan connecting front & rear under the open cockpit
    const underFloor = new THREE.Mesh(new THREE.BoxGeometry(1.86, 0.12, 1.56), carbonMat);
    underFloor.position.set(0, 0.22, 0.04);
    underFloor.receiveShadow = true;
    this.bodyTilt.add(underFloor);

    // Sculpted left & right scissor-door body walls framing the wide open-air cockpit (x ∈ [-0.72, +0.72])
    for (const side of [-1, 1]) {
      const doorWall = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.48, 1.38), paintMat);
      doorWall.position.set(side * 0.82, 0.50, 0.04);
      doorWall.castShadow = true;
      doorWall.receiveShadow = true;
      this.bodyTilt.add(doorWall);

      // Dark carbon inner door trim cap
      const doorCap = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.05, 1.26), carbonMat);
      doorCap.position.set(side * 0.77, 0.74, 0.04);
      this.bodyTilt.add(doorCap);
    }

    // --- 2. Sleek Open-Top Roadster Windshield (NO ROOF!) & Rear Speedster Roll-Hoop Buttresses ---
    const windshieldGroup = new THREE.Group();
    windshieldGroup.position.set(0, 0.87, 0.64);
    windshieldGroup.rotation.x = -0.96; // Steep supercar rake

    const glassPane = new THREE.Mesh(new THREE.BoxGeometry(1.36, 0.56, 0.035), windshieldMat);
    windshieldGroup.add(glassPane);

    // Slim carbon A-pillars & top header bar (completely open sky behind!)
    for (const side of [-1, 1]) {
      const aPillar = new THREE.Mesh(new THREE.BoxGeometry(0.065, 0.60, 0.055), carbonMat);
      aPillar.position.set(side * 0.68, 0, 0);
      aPillar.castShadow = true;
      windshieldGroup.add(aPillar);
    }
    const headerBar = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.055, 0.06), carbonMat);
    headerBar.position.set(0, 0.28, 0);
    windshieldGroup.add(headerBar);

    this.bodyTilt.add(windshieldGroup);

    // Sculpted Roadster rear flying buttresses & twin speedster roll-hoop humps
    for (const side of [-1, 1]) {
      const buttress = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.16, 1.06), paintMat);
      buttress.position.set(side * 0.60, 0.90, -1.14);
      buttress.rotation.x = -0.18;
      buttress.rotation.z = side * 0.14;
      buttress.castShadow = true;
      this.bodyTilt.add(buttress);

      // Sleek speedster roll-hoop fairing right behind the cockpit
      const rollHoop = new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.03, 8, 16, Math.PI), carbonMat);
      rollHoop.position.set(side * 0.42, 0.82, -0.66);
      this.bodyTilt.add(rollHoop);
    }

    // --- 3. Open-Air Supercar Cockpit Interior (Spacious for 巨B, Adaptive Booster for 吊頸兔!) ---
    const cabinFloor = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.06, 1.32), interiorMat);
    cabinFloor.position.set(0, 0.29, 0.04);
    this.bodyTilt.add(cabinFloor);

    // Rear leather firewall trim
    const firewall = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.48, 0.08), interiorMat);
    firewall.position.set(0, 0.56, -0.56);
    this.bodyTilt.add(firewall);

    // Wide sculpted racing bucket seat (accommodates Giant B's full plush width!)
    const seatBase = new THREE.Mesh(new THREE.BoxGeometry(1.16, 0.16, 0.64), seatLeatherMat);
    seatBase.position.set(0, 0.36, -0.18);
    const seatBack = new THREE.Mesh(new THREE.BoxGeometry(1.12, 0.54, 0.14), seatLeatherMat);
    seatBack.position.set(0, 0.64, -0.48);
    seatBack.rotation.x = -0.18;
    this.bodyTilt.add(seatBase, seatBack);

    // Giallo Orion yellow racing bolsters flanking the seat
    for (const side of [-1, 1]) {
      const bolster = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.46, 0.16), yellowTrimMat);
      bolster.position.set(side * 0.56, 0.62, -0.46);
      bolster.rotation.x = -0.18;
      this.bodyTilt.add(bolster);
    }

    // Adaptive quilted yellow-piped booster cushion (auto-shown for tiny bunnies like 吊頸兔!)
    this.boosterCushion = new THREE.Group();
    const cushionPad = new THREE.Mesh(new THREE.BoxGeometry(0.68, 1.0, 0.50), seatLeatherMat);
    cushionPad.position.y = 0.5;
    const cushionTrim = new THREE.Mesh(new THREE.BoxGeometry(0.71, 0.14, 0.53), yellowTrimMat);
    cushionTrim.position.y = 0.93;
    this.boosterCushion.add(cushionPad, cushionTrim);
    this.boosterCushion.visible = false;
    this.bodyTilt.add(this.boosterCushion);

    // Supercar Alcantara Dashboard + glowing digital instrument binnacle
    const dash = new THREE.Mesh(new THREE.BoxGeometry(1.44, 0.22, 0.34), interiorMat);
    dash.position.set(0, 0.68, 0.56);
    this.bodyTilt.add(dash);

    const dashClusterHood = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.10, 0.20), carbonMat);
    dashClusterHood.position.set(0, 0.80, 0.54);
    const revDisplay = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.055, 0.02), dashGlowMat);
    revDisplay.position.set(0, 0.79, 0.44);
    this.bodyTilt.add(dashClusterHood, revDisplay);

    // Flat-bottom carbon & yellow supercar steering wheel
    this.steeringWheel = new THREE.Group();
    this.steeringWheel.position.set(0, 0.86, 0.35);
    this.steeringWheel.rotation.x = -0.44;
    const wheelRing = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.022, 10, 20), carbonMat);
    const topMarker = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.048, 0.048), yellowTrimMat);
    topMarker.position.y = 0.16;
    const wheelHub = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.052, 0.04, 12), interiorMat);
    wheelHub.rotation.x = Math.PI / 2;
    const wheelCrest = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.016, 0.046, 5), goldMat);
    wheelCrest.rotation.x = Math.PI / 2;
    const spokeH = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.028, 0.02), chromeMat);
    const spokeV = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.14, 0.02), chromeMat);
    spokeV.position.y = -0.07;
    this.steeringWheel.add(wheelRing, topMarker, wheelHub, wheelCrest, spokeH, spokeV);
    this.bodyTilt.add(this.steeringWheel);

    // --- 4. Sculpted Wide Wheel-Arch Haunches, Side Intakes & Wing Mirrors ---
    for (const side of [-1, 1]) {
      const frontFender = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.34, 1.12), paintMat);
      frontFender.position.set(side * 0.90, 0.48, 1.24);
      frontFender.rotation.x = 0.12;
      frontFender.castShadow = true;
      this.bodyTilt.add(frontFender);

      const rearFender = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.44, 1.32), paintMat);
      rearFender.position.set(side * 0.91, 0.56, -1.18);
      rearFender.rotation.x = -0.04;
      rearFender.castShadow = true;
      this.bodyTilt.add(rearFender);

      const sideSkirt = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.11, 2.24), carbonMat);
      sideSkirt.position.set(side * 0.93, 0.21, 0.02);
      this.bodyTilt.add(sideSkirt);

      const sideIntake = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.34, 0.58), matteBlackMat);
      sideIntake.position.set(side * 0.91, 0.50, -0.44);
      sideIntake.rotation.y = side * 0.12;
      this.bodyTilt.add(sideIntake);

      const upperVent = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.12, 0.38), carbonMat);
      upperVent.position.set(side * 0.84, 0.78, -0.68);
      this.bodyTilt.add(upperVent);

      const mirrorStalk = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.04, 0.06), carbonMat);
      mirrorStalk.position.set(side * 0.88, 0.77, 0.44);
      const mirrorCap = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.085, 0.13), paintMat);
      mirrorCap.position.set(side * 0.98, 0.80, 0.42);
      mirrorCap.rotation.y = -side * 0.22;
      this.bodyTilt.add(mirrorStalk, mirrorCap);
    }

    // --- 5. Aggressive Front Splitter, Hex Intakes & Y-Shaped LED Headlights ---
    const frontSplitter = new THREE.Mesh(new THREE.BoxGeometry(1.94, 0.06, 0.46), carbonMat);
    frontSplitter.position.set(0, 0.17, 1.98);
    this.bodyTilt.add(frontSplitter);

    const frontGrille = new THREE.Mesh(new THREE.BoxGeometry(1.56, 0.20, 0.10), matteBlackMat);
    frontGrille.position.set(0, 0.29, 2.09);
    this.bodyTilt.add(frontGrille);

    for (const side of [-1, 1]) {
      const fang = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.20, 0.14), paintMat);
      fang.position.set(side * 0.38, 0.29, 2.10);
      fang.rotation.z = side * 0.28;
      this.bodyTilt.add(fang);
    }

    for (const side of [-1, 1]) {
      const hlGroup = new THREE.Group();
      hlGroup.position.set(side * 0.68, 0.49, 1.88);
      hlGroup.rotation.y = side * 0.26;
      hlGroup.rotation.x = 0.26;

      const housing = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.11, 0.22), matteBlackMat);
      hlGroup.add(housing);

      const mainBar = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.026, 0.03), headlightMat);
      mainBar.position.set(-side * 0.04, 0.005, 0.105);
      hlGroup.add(mainBar);

      const upperFork = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.024, 0.03), headlightMat);
      upperFork.position.set(side * 0.12, 0.028, 0.105);
      upperFork.rotation.z = side * 0.38;
      const lowerFork = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.024, 0.03), headlightMat);
      lowerFork.position.set(side * 0.12, -0.022, 0.105);
      lowerFork.rotation.z = -side * 0.38;
      hlGroup.add(upperFork, lowerFork);

      this.bodyTilt.add(hlGroup);
    }

    // Iconic Golden Bull Shield Crest on the nose
    const crestShield = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.04, 0.02, 5), matteBlackMat);
    crestShield.position.set(0, 0.49, 1.97);
    crestShield.rotation.x = 0.32;
    const crestBull = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.028, 0.024, 5), goldMat);
    crestBull.position.set(0, 0.495, 1.972);
    crestBull.rotation.x = 0.32;
    this.bodyTilt.add(crestShield, crestBull);

    // --- 6. Slatted Mid-Engine Louvered Rear Deck & Engine Peek ---
    const engineBlock = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.10, 0.92), engineGlowMat);
    engineBlock.position.set(0, 0.78, -1.18);
    engineBlock.rotation.x = -0.14;
    this.bodyTilt.add(engineBlock);

    for (let i = 0; i < 4; i++) {
      const louver = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.032, 0.16), carbonMat);
      louver.position.set(0, 0.93 - i * 0.035, -0.82 - i * 0.26);
      louver.rotation.x = -0.26;
      this.bodyTilt.add(louver);
    }

    // --- 7. Carbon-Black GT Rear Aero Wing ---
    const wingBlade = new THREE.Mesh(new THREE.BoxGeometry(1.86, 0.055, 0.28), carbonMat);
    wingBlade.position.set(0, 1.12, -1.94);
    wingBlade.rotation.x = 0.12;
    wingBlade.castShadow = true;
    this.bodyTilt.add(wingBlade);

    for (const side of [-1, 1]) {
      const endplate = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.19, 0.34), paintMat);
      endplate.position.set(side * 0.94, 1.11, -1.94);
      this.bodyTilt.add(endplate);

      const strut = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.28, 0.14), carbonMat);
      strut.position.set(side * 0.46, 0.96, -1.86);
      strut.rotation.x = -0.18;
      this.bodyTilt.add(strut);
    }

    // --- 8. Signature Red Y-Shaped LED Taillights, Rear Diffuser & Quad Exhaust ---
    const rearFascia = new THREE.Mesh(new THREE.BoxGeometry(1.78, 0.34, 0.08), matteBlackMat);
    rearFascia.position.set(0, 0.60, -2.07);
    this.bodyTilt.add(rearFascia);

    for (const side of [-1, 1]) {
      const tlBar = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.04, 0.035), taillightMat);
      tlBar.position.set(side * 0.62, 0.68, -2.11);
      this.bodyTilt.add(tlBar);

      const tlUpper = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.035, 0.035), taillightMat);
      tlUpper.position.set(side * 0.42, 0.71, -2.11);
      tlUpper.rotation.z = -side * 0.42;
      const tlLower = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.035, 0.035), taillightMat);
      tlLower.position.set(side * 0.42, 0.65, -2.11);
      tlLower.rotation.z = side * 0.42;
      this.bodyTilt.add(tlUpper, tlLower);
    }

    const diffuserBase = new THREE.Mesh(new THREE.BoxGeometry(1.80, 0.22, 0.22), carbonMat);
    diffuserBase.position.set(0, 0.28, -2.04);
    this.bodyTilt.add(diffuserBase);

    for (const fx of [-0.68, -0.34, 0, 0.34, 0.68]) {
      const fin = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.22, 0.26), carbonMat);
      fin.position.set(fx, 0.26, -2.08);
      this.bodyTilt.add(fin);
    }

    for (const ex of [-0.22, -0.08, 0.08, 0.22]) {
      const pipe = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.052, 0.14, 12), chromeMat);
      pipe.rotation.x = Math.PI / 2;
      pipe.position.set(ex, 0.36, -2.13);
      this.bodyTilt.add(pipe);
    }

    // Custom rear license plate ("GIANT B")
    const plateTex = createLamboPlateTexture('GIANT B');
    const plateMesh = new THREE.Mesh(
      new THREE.BoxGeometry(0.46, 0.12, 0.02),
      new THREE.MeshStandardMaterial({ map: plateTex, roughness: 0.4 })
    );
    plateMesh.position.set(0, 0.56, -2.12);
    this.bodyTilt.add(plateMesh);

    // --- 9. Steerable & Spinning Low-Profile Supercar Wheels with Red Brake Calipers ---
    const wheelGeo = new THREE.CylinderGeometry(0.35, 0.35, 0.28, 22);
    wheelGeo.rotateZ(Math.PI / 2);
    const rimOuterGeo = new THREE.CylinderGeometry(0.25, 0.25, 0.29, 18);
    rimOuterGeo.rotateZ(Math.PI / 2);
    const rotorGeo = new THREE.CylinderGeometry(0.19, 0.19, 0.06, 16);
    rotorGeo.rotateZ(Math.PI / 2);
    const spokeGeo = new THREE.BoxGeometry(0.03, 0.44, 0.045);

    const createWheelAssembly = (side: -1 | 1, isRear: boolean): THREE.Group => {
      const assembly = new THREE.Group();
      const spinGroup = new THREE.Group();

      const tire = new THREE.Mesh(wheelGeo, matteBlackMat);
      tire.castShadow = true;
      const rim = new THREE.Mesh(rimOuterGeo, rimMat);
      const rotor = new THREE.Mesh(rotorGeo, rotorMat);
      rotor.position.x = side * 0.06;
      spinGroup.add(tire, rim, rotor);

      for (let s = 0; s < 5; s++) {
        const spoke = new THREE.Mesh(spokeGeo, rimMat);
        spoke.position.x = side * 0.145;
        spoke.rotation.x = (s / 5) * Math.PI;
        spinGroup.add(spoke);
      }

      const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.04, 10), goldMat);
      hub.rotation.z = Math.PI / 2;
      hub.position.x = side * 0.15;
      spinGroup.add(hub);

      // Brake caliper stays upright inside the wheel hub
      const caliper = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.16, 0.10), caliperMat);
      caliper.position.set(side * 0.08, 0.04, isRear ? 0.14 : -0.14);

      assembly.add(spinGroup, caliper);
      if (isRear) {
        assembly.scale.set(1.12, 1.05, 1.05);
      }
      this.wheelMeshes.push(spinGroup);
      return assembly;
    };

    this.frontLeftWheelPivot = new THREE.Group();
    this.frontLeftWheelPivot.position.set(-0.90, 0.35, 1.26);
    this.frontLeftWheelPivot.add(createWheelAssembly(-1, false));

    this.frontRightWheelPivot = new THREE.Group();
    this.frontRightWheelPivot.position.set(0.90, 0.35, 1.26);
    this.frontRightWheelPivot.add(createWheelAssembly(1, false));

    const rearLeft = createWheelAssembly(-1, true);
    rearLeft.position.set(-0.92, 0.37, -1.24);
    const rearRight = createWheelAssembly(1, true);
    rearRight.position.set(0.92, 0.37, -1.24);

    this.bodyTilt.add(this.frontLeftWheelPivot, this.frontRightWheelPivot, rearLeft, rearRight);

    // --- 10. Adaptive Driver Seat Anchor ---
    this.driverSeat = new THREE.Group();
    this.driverSeat.position.set(0, 0.50, -0.16);
    this.bodyTilt.add(this.driverSeat);

    window.addEventListener('keydown', this.onKeyDown);
    window.addEventListener('keyup', this.onKeyUp);
    window.addEventListener('blur', this.onBlur);

    this.root.traverse((obj) => {
      if ((obj as THREE.Mesh).isMesh && (obj as THREE.Mesh).castShadow) {
        this.shadowCasters.push(obj as THREE.Mesh);
      }
    });
  }

  private readonly shadowCasters: THREE.Mesh[] = [];
  private shadowsEnabled = true;

  public setShadowsEnabled(enabled: boolean): void {
    if (this.shadowsEnabled === enabled) return;
    this.shadowsEnabled = enabled;
    for (let i = 0; i < this.shadowCasters.length; i++) {
      this.shadowCasters[i].castShadow = enabled;
    }
  }

  /**
   * Ergonomically adapts seat height, fore/aft slide, steering reach, and racing booster cushion
   * so every rabbit — from giant 巨B (1.28) to tiny 吊頸兔 (0.42) — sits & steers comfortably!
   */
  public fitDriverSeat(actorScale: number): void {
    const t = THREE.MathUtils.clamp((actorScale - 0.42) / (1.28 - 0.42), 0, 1);
    const cushionBaseY = 0.44;
    const seatY = THREE.MathUtils.lerp(0.70, cushionBaseY, t);
    const seatZ = THREE.MathUtils.lerp(0.06, -0.25, t);
    this.driverSeat.position.set(0, seatY, seatZ);

    // Telescoping steering column subtly adapts to driver reach
    this.steeringWheel.position.set(0, THREE.MathUtils.lerp(0.84, 0.88, t), THREE.MathUtils.lerp(0.32, 0.38, t));

    // Show luxury quilted racing booster cushion whenever seatY sits above seatBase top (0.44)
    const boosterHeight = seatY - cushionBaseY;
    if (boosterHeight > 0.01) {
      this.boosterCushion.visible = true;
      this.boosterCushion.position.set(0, cushionBaseY, seatZ - 0.04);
      this.boosterCushion.scale.set(1, boosterHeight, 1);
    } else {
      this.boosterCushion.visible = false;
    }
  }

  /** Resets the cockpit seat & hides the booster cushion when no one is driving. */
  public resetDriverSeat(): void {
    this.driverSeat.position.set(0, 0.44, -0.16);
    this.steeringWheel.position.set(0, 0.86, 0.35);
    this.boosterCushion.visible = false;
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

  public consumeHonkHop(): boolean {
    if (this.hopQueued) {
      this.hopQueued = false;
      return true;
    }
    return false;
  }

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
    const honkNow = isDriven && (this.consumeHonkHop() || Boolean(touchInput?.honk));
    if (!isDriven) this.hopQueued = false;

    this.stepPhysics(dt, throttle, steerInput, boosting, honkNow, colliders, onHonk);
  }

  private stepPhysics(
    dt: number,
    throttle: number,
    steerInput: number,
    boosting: boolean,
    honkNow: boolean,
    colliders: CircleCollider[],
    onHonk?: () => void
  ): void {
    const maxFwd = boosting ? MAX_BOOST_SPEED : MAX_FORWARD_SPEED;
    const maxRev = MAX_REVERSE_SPEED;

    if (throttle > 0) {
      this.speed = Math.min(maxFwd, this.speed + ACCEL * throttle * (boosting ? 1.45 : 1) * dt);
    } else if (throttle < 0) {
      if (this.speed > 0.2) {
        this.speed = Math.max(0, this.speed - BRAKE_DECEL * dt);
      } else {
        this.speed = Math.max(-maxRev, this.speed - ACCEL * 0.72 * dt);
      }
    } else {
      const drag = Math.exp(-COAST_FRICTION * dt);
      this.speed *= drag;
      if (Math.abs(this.speed) < 0.04) this.speed = 0;
    }

    const targetSteer = steerInput * 0.44;
    this.steerAngle = THREE.MathUtils.lerp(this.steerAngle, targetSteer, 1 - Math.exp(-13 * dt));
    this.frontLeftWheelPivot.rotation.y = this.steerAngle;
    this.frontRightWheelPivot.rotation.y = this.steerAngle;
    this.steeringWheel.rotation.z = this.steerAngle * 2.2;

    if (Math.abs(this.speed) > 0.08) {
      const dirSign = this.speed >= 0 ? 1 : -1;
      const speedTurnFactor = THREE.MathUtils.clamp(Math.abs(this.speed) / 4.5, 0.26, 1.0);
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

    resolveCircleCollisions(this.root.position, 1.45, colliders);

    const actualMove = Math.hypot(
      this.root.position.x - prevX,
      this.root.position.z - prevZ
    );
    if (Math.abs(this.speed) > 1.5 && actualMove < Math.abs(this.speed) * dt * 0.45) {
      this.speed *= 0.35;
    }

    if (honkNow) {
      if (this.isGrounded) {
        this.verticalVelocity = 8.4;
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

    const hFront = getTerrainHeight(pos.x + forwardX * 1.25, pos.z + forwardZ * 1.25);
    const hBack = getTerrainHeight(pos.x - forwardX * 1.25, pos.z - forwardZ * 1.25);
    const rightX = Math.cos(this.root.rotation.y);
    const rightZ = -Math.sin(this.root.rotation.y);
    const hRight = getTerrainHeight(pos.x + rightX * 0.9, pos.z + rightZ * 0.9);
    const hLeft = getTerrainHeight(pos.x - rightX * 0.9, pos.z - rightZ * 0.9);

    const targetPitch = -Math.atan2(hFront - hBack, 2.5) - throttle * 0.03;
    const targetRoll =
      Math.atan2(hRight - hLeft, 1.8) + steerInput * Math.min(Math.abs(this.speed) / 16, 1) * 0.065;
    const tiltLerp = 1 - Math.exp(-11 * dt);
    this.bodyTilt.rotation.x = THREE.MathUtils.lerp(this.bodyTilt.rotation.x, targetPitch, tiltLerp);
    this.bodyTilt.rotation.z = THREE.MathUtils.lerp(this.bodyTilt.rotation.z, targetRoll, tiltLerp);

    this.wheelSpin += (this.speed * dt) / 0.35;
    for (const w of this.wheelMeshes) {
      w.rotation.x = this.wheelSpin;
    }
  }

  /**
   * Smoothly positions the Lamborghini along a scripted cruise path (used by the Founding Couple),
   * matching terrain elevation/slope and spinning all four wheels.
   */
  public setCruisePose(
    x: number,
    z: number,
    yaw: number,
    cruiseSpeed: number,
    dt: number
  ): void {
    const pos = this.root.position;
    pos.set(x, getTerrainHeight(x, z), z);
    this.root.rotation.set(0, yaw, 0);
    this.speed = cruiseSpeed;
    this.isGrounded = true;
    this.verticalVelocity = 0;

    const forwardX = Math.sin(yaw);
    const forwardZ = Math.cos(yaw);
    const rightX = Math.cos(yaw);
    const rightZ = -Math.sin(yaw);

    const hFront = getTerrainHeight(x + forwardX * 1.25, z + forwardZ * 1.25);
    const hBack = getTerrainHeight(x - forwardX * 1.25, z - forwardZ * 1.25);
    const hRight = getTerrainHeight(x + rightX * 0.9, z + rightZ * 0.9);
    const hLeft = getTerrainHeight(x - rightX * 0.9, z - rightZ * 0.9);

    const targetPitch = -Math.atan2(hFront - hBack, 2.5);
    const targetRoll = Math.atan2(hRight - hLeft, 1.8);
    const tiltLerp = dt > 0 ? 1 - Math.exp(-10 * dt) : 1;
    this.bodyTilt.rotation.x = THREE.MathUtils.lerp(this.bodyTilt.rotation.x, targetPitch, tiltLerp);
    this.bodyTilt.rotation.z = THREE.MathUtils.lerp(this.bodyTilt.rotation.z, targetRoll, tiltLerp);

    this.wheelSpin += (cruiseSpeed * dt) / 0.35;
    for (const w of this.wheelMeshes) {
      w.rotation.x = this.wheelSpin;
    }
  }
}
