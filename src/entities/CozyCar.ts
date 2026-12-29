import * as THREE from 'three';
import type { LaunchableRoadVehicle } from './RideableVehicle';
import { createFabricMaterial } from '../config/performance';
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
 * Cute drivable 2013 bright blue Toyota Aygo (Mk1 facelift) hatchback for Rabbit Kingdom,
 * featuring an open canvas sunroof so bunny drivers' ears peek out cleanly!
 */
function createLicensePlateTexture(text: string, bgColor: string): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 64;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = bgColor;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Subtle dark border
    ctx.strokeStyle = '#1f242b';
    ctx.lineWidth = 4;
    ctx.strokeRect(2, 2, canvas.width - 4, canvas.height - 4);

    // Blue EU/UK-style left strip
    ctx.fillStyle = '#0d47a1';
    ctx.fillRect(4, 4, 26, canvas.height - 8);
    ctx.fillStyle = '#ffd54f';
    ctx.beginPath();
    ctx.arc(17, 22, 6, 0, Math.PI * 2);
    ctx.stroke();

    // Plate characters
    ctx.fillStyle = '#15181d';
    ctx.font = 'bold 34px "Segoe UI", Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, 142, 34);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createToyotaEmblem(material: THREE.Material, scale = 1): THREE.Group {
  const g = new THREE.Group();
  const outer = new THREE.Mesh(new THREE.TorusGeometry(0.065, 0.011, 8, 20), material);
  outer.scale.set(1.32, 0.88, 0.6);
  const innerH = new THREE.Mesh(new THREE.TorusGeometry(0.044, 0.0085, 8, 16), material);
  innerH.scale.set(1.15, 0.42, 0.6);
  innerH.position.y = 0.014;
  const innerV = new THREE.Mesh(new THREE.TorusGeometry(0.048, 0.0085, 8, 16), material);
  innerV.scale.set(0.38, 1.0, 0.6);
  g.add(outer, innerH, innerV);
  g.scale.setScalar(scale);
  return g;
}

export class CozyCar implements LaunchableRoadVehicle {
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

    // --- Materials (2013 Bright Blue Toyota Aygo / Blue Lagoon Metallic) ---
    const paintMat = createFabricMaterial({
      color: '#1296f0',
      roughness: 0.24,
      metalness: 0.14,
      clearcoat: 0.85,
      clearcoatRoughness: 0.12,
    });
    const blackTrimMat = new THREE.MeshStandardMaterial({
      color: '#23262b',
      roughness: 0.56,
      metalness: 0.08,
    });
    const darkInteriorMat = new THREE.MeshStandardMaterial({
      color: '#2d3138',
      roughness: 0.82,
    });
    const seatMat = createFabricMaterial({
      color: '#343a44',
      roughness: 0.88,
      sheen: 0.35,
      sheenColor: new THREE.Color('#6ca8e8'),
    });
    const seatBlueAccentMat = new THREE.MeshStandardMaterial({
      color: '#188ae2',
      roughness: 0.72,
    });
    const chromeMat = new THREE.MeshStandardMaterial({
      color: '#eef3f8',
      metalness: 0.88,
      roughness: 0.15,
    });
    const alloyMat = new THREE.MeshStandardMaterial({
      color: '#d8e0e8',
      metalness: 0.78,
      roughness: 0.22,
    });
    const tireMat = new THREE.MeshStandardMaterial({
      color: '#2b2d30',
      roughness: 0.88,
    });
    const brakeRotorMat = new THREE.MeshStandardMaterial({
      color: '#4e545c',
      metalness: 0.6,
      roughness: 0.45,
    });
    const headlightMat = new THREE.MeshStandardMaterial({
      color: '#fffef2',
      emissive: '#fff2bd',
      emissiveIntensity: 0.95,
      roughness: 0.14,
    });
    const amberMat = new THREE.MeshStandardMaterial({
      color: '#ff9f1c',
      emissive: '#ff8800',
      emissiveIntensity: 0.42,
      roughness: 0.25,
    });
    const drlMat = new THREE.MeshStandardMaterial({
      color: '#f2fbff',
      emissive: '#c8eeff',
      emissiveIntensity: 1.4,
      roughness: 0.12,
    });
    const taillightMat = new THREE.MeshStandardMaterial({
      color: '#e62e3d',
      emissive: '#cc1f2d',
      emissiveIntensity: 0.75,
      roughness: 0.24,
    });
    const reverseLightMat = new THREE.MeshStandardMaterial({
      color: '#eef6ff',
      emissive: '#d8ecff',
      emissiveIntensity: 0.25,
      roughness: 0.18,
    });
    const glassMat = createFabricMaterial({
      color: '#cbe8ff',
      transparent: true,
      opacity: 0.38,
      roughness: 0.08,
      metalness: 0.08,
    });
    const rearGlassHatchMat = createFabricMaterial({
      color: '#171b22',
      roughness: 0.08,
      metalness: 0.18,
      clearcoat: 0.9,
      clearcoatRoughness: 0.08,
    });
    const canvasTopMat = new THREE.MeshStandardMaterial({
      color: '#1f2329',
      roughness: 0.9,
    });

    // --- Lower Body Shell & Compact Hatchback Silhouette ---
    // Main lower tub (compact Aygo proportions: short overhangs, tall cute stance)
    const lowerChassis = new THREE.Mesh(new THREE.BoxGeometry(1.66, 0.46, 2.94), paintMat);
    lowerChassis.position.set(0, 0.52, 0.0);
    lowerChassis.castShadow = true;
    lowerChassis.receiveShadow = true;
    this.bodyTilt.add(lowerChassis);

    // Subtle black underbody skirt / rocker sill
    const underSill = new THREE.Mesh(new THREE.BoxGeometry(1.62, 0.1, 2.52), blackTrimMat);
    underSill.position.set(0, 0.27, 0.0);
    this.bodyTilt.add(underSill);

    // Short sloping front bonnet (classic stubby Aygo nose)
    const bonnet = new THREE.Mesh(new THREE.BoxGeometry(1.58, 0.22, 0.92), paintMat);
    bonnet.position.set(0, 0.85, 1.02);
    bonnet.rotation.x = 0.22;
    bonnet.castShadow = true;
    this.bodyTilt.add(bonnet);

    // Rounded front bumper fascia
    const frontBumper = new THREE.Mesh(new THREE.BoxGeometry(1.64, 0.4, 0.26), paintMat);
    frontBumper.position.set(0, 0.5, 1.52);
    frontBumper.castShadow = true;
    this.bodyTilt.add(frontBumper);

    const frontNoseCap = new THREE.Mesh(new THREE.BoxGeometry(1.56, 0.16, 0.2), paintMat);
    frontNoseCap.position.set(0, 0.72, 1.48);
    frontNoseCap.rotation.x = 0.24;
    this.bodyTilt.add(frontNoseCap);

    // 2013 Facelift Signature Wide Trapezoidal Black Lower Grille
    const lowerGrille = new THREE.Mesh(new THREE.BoxGeometry(1.08, 0.24, 0.08), blackTrimMat);
    lowerGrille.position.set(0, 0.45, 1.63);
    this.bodyTilt.add(lowerGrille);

    // Trapezoidal angled side cheeks on the grille
    for (const side of [-1, 1]) {
      const grilleWing = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.22, 0.075), blackTrimMat);
      grilleWing.position.set(side * 0.56, 0.44, 1.625);
      grilleWing.rotation.z = side * 0.28;
      this.bodyTilt.add(grilleWing);

      // 2013 Facelift Signature Vertical LED Daytime Running Light (DRL) strips!
      const drlHousing = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.19, 0.045), blackTrimMat);
      drlHousing.position.set(side * 0.68, 0.47, 1.62);
      drlHousing.rotation.z = side * 0.24;
      this.bodyTilt.add(drlHousing);

      for (let d = 0; d < 4; d++) {
        const ledDot = new THREE.Mesh(new THREE.BoxGeometry(0.042, 0.026, 0.02), drlMat);
        ledDot.position.set(side * (0.665 + d * 0.008), 0.53 - d * 0.04, 1.645);
        ledDot.rotation.z = side * 0.24;
        this.bodyTilt.add(ledDot);
      }
    }

    // Horizontal grille slats + slim upper intake slit
    for (const gy of [0.39, 0.45, 0.51]) {
      const slat = new THREE.Mesh(new THREE.BoxGeometry(1.06, 0.018, 0.025), darkInteriorMat);
      slat.position.set(0, gy, 1.67);
      this.bodyTilt.add(slat);
    }
    const upperGrilleSlit = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.055, 0.04), blackTrimMat);
    upperGrilleSlit.position.set(0, 0.67, 1.615);
    this.bodyTilt.add(upperGrilleSlit);

    // Front Chrome Toyota Emblem centered on the nose
    const frontEmblem = createToyotaEmblem(chromeMat, 1.05);
    frontEmblem.position.set(0, 0.72, 1.615);
    this.bodyTilt.add(frontEmblem);

    // Front License Plate ("AYGO 13" white plate)
    const frontPlateMat = new THREE.MeshStandardMaterial({
      map: createLicensePlateTexture('AYGO 13', '#f5f7fa'),
      roughness: 0.45,
    });
    const frontPlate = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.11, 0.02), frontPlateMat);
    frontPlate.position.set(0, 0.47, 1.68);
    this.bodyTilt.add(frontPlate);

    // Swept-back Teardrop/Almond 2013 Aygo Headlights
    for (const side of [-1, 1]) {
      const headCluster = new THREE.Group();
      headCluster.position.set(side * 0.59, 0.75, 1.48);
      headCluster.rotation.y = side * 0.34;
      headCluster.rotation.x = 0.18;

      const lens = new THREE.Mesh(new THREE.SphereGeometry(0.145, 14, 12), headlightMat);
      lens.scale.set(1.22, 0.72, 0.55);
      const amberCorner = new THREE.Mesh(new THREE.SphereGeometry(0.075, 10, 10), amberMat);
      amberCorner.position.set(side * 0.11, 0.02, -0.02);
      amberCorner.scale.set(0.95, 0.65, 0.55);
      const bezel = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.16, 0.06), blackTrimMat);
      bezel.position.z = -0.04;

      headCluster.add(bezel, lens, amberCorner);
      this.bodyTilt.add(headCluster);
    }

    // --- Side Doors, Flared Wheel Arches, Mirrors & Handles ---
    for (const side of [-1, 1]) {
      // Upper door shoulder panel (beltline up to y=0.98)
      const doorUpper = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.28, 1.72), paintMat);
      doorUpper.position.set(side * 0.78, 0.84, -0.18);
      doorUpper.castShadow = true;
      this.bodyTilt.add(doorUpper);

      // Subtle sculpted lower side crease
      const sideCrease = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.045, 1.56), paintMat);
      sideCrease.position.set(side * 0.85, 0.56, -0.06);
      this.bodyTilt.add(sideCrease);

      // Black door handles (front & rear doors)
      const frontHandle = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.042, 0.15), blackTrimMat);
      frontHandle.position.set(side * 0.855, 0.86, -0.12);
      const rearHandle = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.042, 0.13), blackTrimMat);
      rearHandle.position.set(side * 0.855, 0.87, -0.82);
      this.bodyTilt.add(frontHandle, rearHandle);

      // Flared wheel arch eyebrows (front & rear)
      for (const wz of [1.04, -1.04]) {
        const arch = new THREE.Mesh(
          new THREE.TorusGeometry(0.39, 0.055, 8, 16, Math.PI),
          paintMat
        );
        arch.rotation.y = Math.PI / 2;
        arch.position.set(side * 0.82, 0.35, wz);
        this.bodyTilt.add(arch);
      }

      // Body-colored side mirrors at A-pillar base
      const mirrorStem = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.055, 0.07), blackTrimMat);
      mirrorStem.position.set(side * 0.86, 0.99, 0.44);
      const mirrorCap = new THREE.Mesh(new THREE.SphereGeometry(0.085, 10, 10), paintMat);
      mirrorCap.scale.set(1.25, 0.82, 0.85);
      mirrorCap.position.set(side * 0.95, 1.01, 0.42);
      mirrorCap.castShadow = true;
      this.bodyTilt.add(mirrorStem, mirrorCap);
    }

    // --- Hatchback Greenhouse / Cabin (with Open Sunroof for Bunny Ears!) ---
    // Sloped A-pillars + front windshield
    for (const side of [-1, 1]) {
      const aPillar = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.78, 0.09), paintMat);
      aPillar.position.set(side * 0.72, 1.31, 0.42);
      aPillar.rotation.x = -0.52;
      aPillar.rotation.z = side * 0.12;
      aPillar.castShadow = true;
      this.bodyTilt.add(aPillar);

      // Black B-pillar (classic Aygo blacked-out center pillar)
      const bPillar = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.68, 0.11), blackTrimMat);
      bPillar.position.set(side * 0.72, 1.32, -0.34);
      bPillar.rotation.z = side * 0.11;
      this.bodyTilt.add(bPillar);

      // Thick rounded C-pillar (body-colored, framing the rear glass hatch)
      const cPillar = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.68, 0.32), paintMat);
      cPillar.position.set(side * 0.72, 1.31, -1.16);
      cPillar.rotation.x = 0.22;
      cPillar.rotation.z = side * 0.11;
      cPillar.castShadow = true;
      this.bodyTilt.add(cPillar);

      // Roof side rails (leaving a wide open sunroof in the center for the bunny!)
      const roofRail = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.08, 1.46), paintMat);
      roofRail.position.set(side * 0.61, 1.64, -0.44);
      roofRail.castShadow = true;
      this.bodyTilt.add(roofRail);

      // Tinted rear quarter side glass (front side windows rolled down so bunny is visible!)
      const rearSideGlass = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.56, 0.64), glassMat);
      rearSideGlass.position.set(side * 0.73, 1.31, -0.74);
      rearSideGlass.rotation.z = side * 0.11;
      this.bodyTilt.add(rearSideGlass);
    }

    // Front Windshield + Front Roof Header
    const windshield = new THREE.Mesh(new THREE.BoxGeometry(1.36, 0.74, 0.04), glassMat);
    windshield.position.set(0, 1.31, 0.42);
    windshield.rotation.x = -0.52;
    this.bodyTilt.add(windshield);

    const roofHeaderFront = new THREE.Mesh(new THREE.BoxGeometry(1.34, 0.08, 0.26), paintMat);
    roofHeaderFront.position.set(0, 1.64, 0.16);
    roofHeaderFront.castShadow = true;
    this.bodyTilt.add(roofHeaderFront);

    // Rear Roof Section + Cute Hatchback Roof Spoiler
    const roofRear = new THREE.Mesh(new THREE.BoxGeometry(1.34, 0.08, 0.42), paintMat);
    roofRear.position.set(0, 1.64, -1.04);
    roofRear.castShadow = true;
    this.bodyTilt.add(roofRear);

    const roofSpoiler = new THREE.Mesh(new THREE.BoxGeometry(1.28, 0.075, 0.18), paintMat);
    roofSpoiler.position.set(0, 1.65, -1.28);
    roofSpoiler.rotation.x = 0.15;
    roofSpoiler.castShadow = true;
    this.bodyTilt.add(roofSpoiler);

    // Rolled-back black fabric sunroof pack (just behind the open sunroof!)
    const rolledSunroof = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.065, 1.06, 12), canvasTopMat);
    rolledSunroof.rotation.z = Math.PI / 2;
    rolledSunroof.position.set(0, 1.68, -0.82);
    this.bodyTilt.add(rolledSunroof);

    // Signature 2013 Aygo front-mounted angled bee-sting roof antenna!
    const antennaBase = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.035, 0.04, 8), blackTrimMat);
    antennaBase.position.set(0, 1.69, 0.2);
    const antennaRod = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.012, 0.46, 6), blackTrimMat);
    antennaRod.position.set(0, 1.88, 0.06);
    antennaRod.rotation.x = -0.58;
    this.bodyTilt.add(antennaBase, antennaRod);

    // --- Iconic 2013 Toyota Aygo Rear End (All-Black Glass Tailgate + High Vertical Taillights!) ---
    // All-black frameless glass rear hatch
    const rearGlassHatch = new THREE.Mesh(new THREE.BoxGeometry(1.24, 0.78, 0.06), rearGlassHatchMat);
    rearGlassHatch.position.set(0, 1.21, -1.39);
    rearGlassHatch.rotation.x = 0.24;
    rearGlassHatch.castShadow = true;
    this.bodyTilt.add(rearGlassHatch);

    // High-mounted red third brake light at top of hatch
    const thirdBrake = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.045, 0.03), taillightMat);
    thirdBrake.position.set(0, 1.56, -1.34);
    this.bodyTilt.add(thirdBrake);

    // Tiny rear wiper blade on the black glass hatch
    const wiperPivot = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.03, 8), blackTrimMat);
    wiperPivot.rotation.x = Math.PI / 2;
    wiperPivot.position.set(0, 0.96, -1.48);
    const wiperBlade = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.024, 0.02), blackTrimMat);
    wiperBlade.position.set(0.14, 0.98, -1.49);
    wiperBlade.rotation.z = 0.12;
    this.bodyTilt.add(wiperPivot, wiperBlade);

    // Rear Chrome Toyota Emblem on the black glass hatch
    const rearEmblem = createToyotaEmblem(chromeMat, 0.95);
    rearEmblem.position.set(0, 1.18, -1.44);
    rearEmblem.rotation.y = Math.PI;
    this.bodyTilt.add(rearEmblem);

    // Rounded bright-blue rear bumper + black lower diffuser
    const rearBumper = new THREE.Mesh(new THREE.BoxGeometry(1.64, 0.5, 0.26), paintMat);
    rearBumper.position.set(0, 0.58, -1.44);
    rearBumper.castShadow = true;
    this.bodyTilt.add(rearBumper);

    const rearDiffuser = new THREE.Mesh(new THREE.BoxGeometry(1.28, 0.14, 0.08), blackTrimMat);
    rearDiffuser.position.set(0, 0.36, -1.55);
    this.bodyTilt.add(rearDiffuser);

    // Rear License Plate ("AYGO 13" yellow UK/HK-style rear plate)
    const rearPlateMat = new THREE.MeshStandardMaterial({
      map: createLicensePlateTexture('AYGO 13', '#ffd54f'),
      roughness: 0.45,
    });
    const rearPlate = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.11, 0.02), rearPlateMat);
    rearPlate.position.set(0, 0.56, -1.58);
    rearPlate.rotation.y = Math.PI;
    this.bodyTilt.add(rearPlate);

    // Iconic Aygo Tall Vertical Curved Taillight Clusters flanking the black glass hatch
    for (const side of [-1, 1]) {
      const tailHousing = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.54, 0.1), blackTrimMat);
      tailHousing.position.set(side * 0.69, 1.18, -1.39);
      tailHousing.rotation.x = 0.24;
      tailHousing.rotation.y = -side * 0.18;
      this.bodyTilt.add(tailHousing);

      // Top red brake pod
      const topPod = new THREE.Mesh(new THREE.SphereGeometry(0.068, 10, 10), taillightMat);
      topPod.scale.set(0.95, 1.25, 0.55);
      topPod.position.set(side * 0.7, 1.35, -1.39);
      // Middle clear/amber indicator pod
      const midPod = new THREE.Mesh(new THREE.SphereGeometry(0.062, 10, 10), reverseLightMat);
      midPod.scale.set(0.95, 1.05, 0.55);
      midPod.position.set(side * 0.7, 1.18, -1.43);
      // Bottom red tail pod
      const botPod = new THREE.Mesh(new THREE.SphereGeometry(0.068, 10, 10), taillightMat);
      botPod.scale.set(0.95, 1.25, 0.55);
      botPod.position.set(side * 0.7, 1.01, -1.47);

      // Lower bumper reflector strip
      const reflector = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.04, 0.02), taillightMat);
      reflector.position.set(side * 0.58, 0.46, -1.575);

      this.bodyTilt.add(topPod, midPod, botPod, reflector);
    }

    // --- Modern Aygo Interior (Dark Charcoal + Bright Blue Accent Rings!) ---
    const cabinFloor = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.08, 1.48), darkInteriorMat);
    cabinFloor.position.set(0, 0.36, -0.14);
    this.bodyTilt.add(cabinFloor);

    // Sporty bucket-style driver seat with bright blue side bolster accents
    const seatBase = new THREE.Mesh(new THREE.BoxGeometry(1.24, 0.22, 0.66), seatMat);
    seatBase.position.set(0, 0.5, -0.32);
    seatBase.castShadow = true;
    const seatBack = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.64, 0.2), seatMat);
    seatBack.position.set(0, 0.85, -0.62);
    seatBack.rotation.x = -0.16;
    seatBack.castShadow = true;
    this.bodyTilt.add(seatBase, seatBack);

    for (const side of [-1, 1]) {
      const bolster = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.56, 0.22), seatBlueAccentMat);
      bolster.position.set(side * 0.56, 0.83, -0.6);
      bolster.rotation.x = -0.16;
      this.bodyTilt.add(bolster);
    }

    // Dashboard with iconic Aygo round speedo pod + blue vent trim rings
    const dash = new THREE.Mesh(new THREE.BoxGeometry(1.44, 0.26, 0.34), darkInteriorMat);
    dash.position.set(0, 0.92, 0.46);
    this.bodyTilt.add(dash);

    // Iconic round speedometer dome + floating mini rev-counter pod
    const speedoPod = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.13, 0.14, 14), darkInteriorMat);
    speedoPod.rotation.x = Math.PI / 2;
    speedoPod.position.set(0, 1.07, 0.38);
    const speedoRing = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.014, 8, 18), paintMat);
    speedoRing.position.set(0, 1.07, 0.31);
    const revPod = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.1, 12), darkInteriorMat);
    revPod.rotation.x = Math.PI / 2;
    revPod.position.set(-0.15, 1.13, 0.38);
    this.bodyTilt.add(speedoPod, speedoRing, revPod);

    // Bright-blue air vent rings on left & right of dash
    for (const side of [-1, 1]) {
      const ventRing = new THREE.Mesh(new THREE.TorusGeometry(0.065, 0.012, 8, 16), paintMat);
      ventRing.position.set(side * 0.54, 0.96, 0.29);
      this.bodyTilt.add(ventRing);
    }

    // Modern 3-spoke dark charcoal steering wheel with silver center cap
    this.steeringWheel = new THREE.Group();
    this.steeringWheel.position.set(0, 1.04, 0.22);
    this.steeringWheel.rotation.x = -0.52;
    const wheelRing = new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.026, 10, 20), blackTrimMat);
    const wheelHub = new THREE.Mesh(new THREE.CylinderGeometry(0.058, 0.058, 0.045, 12), darkInteriorMat);
    wheelHub.rotation.x = Math.PI / 2;
    const wheelBadge = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.026, 0.052, 12), chromeMat);
    wheelBadge.rotation.x = Math.PI / 2;
    const spokeH = new THREE.Mesh(new THREE.BoxGeometry(0.33, 0.032, 0.022), alloyMat);
    const spokeV = new THREE.Mesh(new THREE.BoxGeometry(0.036, 0.16, 0.022), alloyMat);
    spokeV.position.y = -0.08;
    this.steeringWheel.add(wheelRing, wheelHub, wheelBadge, spokeH, spokeV);
    this.bodyTilt.add(this.steeringWheel);

    // --- 4 Modern 5-Spoke Alloy Wheels (Pushed to the corners like a real Aygo!) ---
    const createWheel = (): THREE.Group => {
      const w = new THREE.Group();
      const tire = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.23, 22), tireMat);
      tire.rotation.z = Math.PI / 2;
      tire.castShadow = true;

      // Dark inner brake rotor
      const rotor = new THREE.Mesh(new THREE.CylinderGeometry(0.21, 0.21, 0.238, 16), brakeRotorMat);
      rotor.rotation.z = Math.PI / 2;

      // Silver alloy rim lip
      const rim = new THREE.Mesh(new THREE.TorusGeometry(0.215, 0.024, 8, 20), alloyMat);
      rim.rotation.y = Math.PI / 2;
      const rimOuterLeft = rim.clone();
      rimOuterLeft.position.x = 0.115;
      const rimOuterRight = rim.clone();
      rimOuterRight.position.x = -0.115;

      // 5 alloy spokes on both faces
      const spokeGroup = new THREE.Group();
      for (let i = 0; i < 5; i++) {
        const angle = (i * Math.PI * 2) / 5;
        const spoke = new THREE.Mesh(new THREE.BoxGeometry(0.248, 0.038, 0.21), alloyMat);
        spoke.rotation.x = angle;
        spoke.position.set(0, -Math.sin(angle) * 0.095, Math.cos(angle) * 0.095);
        spokeGroup.add(spoke);
      }

      // Silver center hub cap
      const hubcap = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.068, 0.258, 14), chromeMat);
      hubcap.rotation.z = Math.PI / 2;

      w.add(tire, rotor, rimOuterLeft, rimOuterRight, spokeGroup, hubcap);
      this.wheelMeshes.push(w);
      return w;
    };

    this.frontLeftWheelPivot = new THREE.Group();
    this.frontLeftWheelPivot.position.set(-0.88, 0.34, 1.04);
    this.frontLeftWheelPivot.add(createWheel());

    this.frontRightWheelPivot = new THREE.Group();
    this.frontRightWheelPivot.position.set(0.88, 0.34, 1.04);
    this.frontRightWheelPivot.add(createWheel());

    const rearLeft = createWheel();
    rearLeft.position.set(-0.88, 0.34, -1.04);
    const rearRight = createWheel();
    rearRight.position.set(0.88, 0.34, -1.04);

    this.bodyTilt.add(this.frontLeftWheelPivot, this.frontRightWheelPivot, rearLeft, rearRight);

    // Seat contact surface atop seatBase (0.50 + 0.11 = 0.61) where the active rabbit doll sits while driving
    this.driverSeat = new THREE.Group();
    this.driverSeat.position.set(0, 0.61, -0.24);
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
    this.wheelSpin += (this.speed * dt) / 0.34;
    for (const w of this.wheelMeshes) {
      w.rotation.x = this.wheelSpin;
    }
  }
}
