import * as THREE from 'three';
import { getTerrainHeight } from '../world/terrain';

/**
 * A cute vintage storybook 3D camera on a wooden tripod that pops up
 * in front of 結B & 婚B during Wedding Group Photo Mode, complete with
 * a glowing self-timer LED and a bright camera flash!
 */
export class WeddingCameraProp {
  public readonly root: THREE.Group;
  private readonly tripodGroup: THREE.Group;
  private readonly flashBulbMat: THREE.MeshStandardMaterial;
  private readonly flashLight: THREE.PointLight;
  private readonly timerLedMat: THREE.MeshStandardMaterial;

  private active = false;
  private currentScale = 0.001;
  private flashTimer = 0;

  constructor(scene: THREE.Scene) {
    this.root = new THREE.Group();
    this.root.name = 'wedding_tripod_camera';
    this.root.visible = false;

    this.tripodGroup = new THREE.Group();
    this.root.add(this.tripodGroup);

    const woodMat = new THREE.MeshStandardMaterial({
      color: '#a9744f',
      roughness: 0.78,
      metalness: 0.05,
    });
    const metalMat = new THREE.MeshStandardMaterial({
      color: '#d8dde3',
      roughness: 0.32,
      metalness: 0.72,
    });
    const darkMetalMat = new THREE.MeshStandardMaterial({
      color: '#2d3138',
      roughness: 0.42,
      metalness: 0.55,
    });
    const creamBodyMat = new THREE.MeshStandardMaterial({
      color: '#fff5e9',
      roughness: 0.55,
      metalness: 0.08,
    });
    const leatherWrapMat = new THREE.MeshStandardMaterial({
      color: '#c97b84',
      roughness: 0.82,
      metalness: 0.04,
    });
    const lensGlassMat = new THREE.MeshStandardMaterial({
      color: '#1b2b3d',
      roughness: 0.08,
      metalness: 0.88,
      emissive: '#1d3b5c',
      emissiveIntensity: 0.35,
    });
    const goldAccentMat = new THREE.MeshStandardMaterial({
      color: '#e5be67',
      roughness: 0.3,
      metalness: 0.75,
    });

    // --- 3 Splayed Wooden Tripod Legs ---
    const headHeight = 1.24;
    const legLength = 1.38;
    const legGeo = new THREE.CylinderGeometry(0.032, 0.022, legLength, 10);
    const footGeo = new THREE.SphereGeometry(0.034, 8, 8);
    const ringGeo = new THREE.CylinderGeometry(0.042, 0.042, 0.06, 10);

    for (let i = 0; i < 3; i++) {
      const angle = (i / 3) * Math.PI * 2 + Math.PI / 6;
      const legPivot = new THREE.Group();
      legPivot.position.set(0, headHeight, 0);
      legPivot.rotation.y = angle;

      const leg = new THREE.Mesh(legGeo, woodMat);
      leg.position.set(0, -legLength * 0.5, 0);
      leg.castShadow = true;

      const band = new THREE.Mesh(ringGeo, metalMat);
      band.position.set(0, -legLength * 0.62, 0);

      const foot = new THREE.Mesh(footGeo, darkMetalMat);
      foot.position.set(0, -legLength, 0);

      const tiltHolder = new THREE.Group();
      tiltHolder.rotation.x = 0.38;
      tiltHolder.add(leg, band, foot);
      legPivot.add(tiltHolder);
      this.tripodGroup.add(legPivot);
    }

    // Center hub & column
    const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.12, 0.14, 14), darkMetalMat);
    hub.position.y = headHeight;
    hub.castShadow = true;
    this.tripodGroup.add(hub);

    const column = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.36, 12), metalMat);
    column.position.y = headHeight + 0.14;
    column.castShadow = true;
    this.tripodGroup.add(column);

    const mountPlate = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.06, 0.24), darkMetalMat);
    mountPlate.position.y = headHeight + 0.32;
    this.tripodGroup.add(mountPlate);

    // --- Cute Vintage Camera Body (lens faces +Z in local space) ---
    const camGroup = new THREE.Group();
    camGroup.position.set(0, headHeight + 0.54, 0);
    this.tripodGroup.add(camGroup);

    // Main pastel body
    const body = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.42, 0.32), creamBodyMat);
    body.castShadow = true;
    camGroup.add(body);

    // Rosy leatherette center grip wrap
    const leather = new THREE.Mesh(new THREE.BoxGeometry(0.675, 0.24, 0.33), leatherWrapMat);
    leather.position.y = -0.02;
    camGroup.add(leather);

    // Metallic top plate
    const topPlate = new THREE.Mesh(new THREE.BoxGeometry(0.665, 0.09, 0.325), metalMat);
    topPlate.position.y = 0.175;
    camGroup.add(topPlate);

    // Viewfinder hump
    const viewfinder = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.14, 0.26), metalMat);
    viewfinder.position.set(0, 0.26, -0.01);
    viewfinder.castShadow = true;
    camGroup.add(viewfinder);

    const vfGlass = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.08, 0.04), lensGlassMat);
    vfGlass.position.set(0, 0.265, 0.12);
    camGroup.add(vfGlass);

    // Shutter button & dial on top
    const shutterBtn = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.046, 0.06, 12), goldAccentMat);
    shutterBtn.position.set(-0.22, 0.245, 0.02);
    camGroup.add(shutterBtn);

    const dial = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.045, 14), darkMetalMat);
    dial.position.set(0.21, 0.238, 0.0);
    camGroup.add(dial);

    // Lens barrel facing +Z (toward the posing bunnies!)
    const lensOuter = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.185, 0.2, 20), darkMetalMat);
    lensOuter.rotation.x = Math.PI / 2;
    lensOuter.position.set(0, -0.01, 0.22);
    lensOuter.castShadow = true;
    camGroup.add(lensOuter);

    const lensRing = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.05, 20), goldAccentMat);
    lensRing.rotation.x = Math.PI / 2;
    lensRing.position.set(0, -0.01, 0.3);
    camGroup.add(lensRing);

    const lensGlass = new THREE.Mesh(new THREE.CircleGeometry(0.135, 20), lensGlassMat);
    lensGlass.position.set(0, -0.01, 0.328);
    camGroup.add(lensGlass);

    // Cute heart glint on the lens
    const glint = new THREE.Mesh(
      new THREE.CircleGeometry(0.028, 10),
      new THREE.MeshBasicMaterial({ color: '#ffffff' })
    );
    glint.position.set(0.048, 0.042, 0.331);
    camGroup.add(glint);

    // Self-timer indicator LED on front-left
    this.timerLedMat = new THREE.MeshStandardMaterial({
      color: '#ff4d6d',
      emissive: '#ff4d6d',
      emissiveIntensity: 0.9,
      roughness: 0.2,
    });
    const timerLed = new THREE.Mesh(new THREE.SphereGeometry(0.026, 10, 10), this.timerLedMat);
    timerLed.position.set(-0.23, 0.09, 0.17);
    camGroup.add(timerLed);

    // --- Classic Top Flash Unit ---
    const flashStalk = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.03, 0.14, 10), metalMat);
    flashStalk.position.set(0.23, 0.28, -0.02);
    camGroup.add(flashStalk);

    const flashHousing = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.16, 0.14), darkMetalMat);
    flashHousing.position.set(0.23, 0.39, 0.0);
    flashHousing.castShadow = true;
    camGroup.add(flashHousing);

    this.flashBulbMat = new THREE.MeshStandardMaterial({
      color: '#fff9e6',
      emissive: '#fff4cc',
      emissiveIntensity: 0.35,
      roughness: 0.15,
    });
    const flashFace = new THREE.Mesh(new THREE.PlaneGeometry(0.19, 0.11), this.flashBulbMat);
    flashFace.position.set(0.23, 0.39, 0.072);
    camGroup.add(flashFace);

    // Dynamic 3D PointLight for real flash illumination on the bunnies!
    this.flashLight = new THREE.PointLight('#fff6dd', 0, 18, 1.5);
    this.flashLight.position.set(0.23, 0.42, 0.35);
    camGroup.add(this.flashLight);

    scene.add(this.root);
  }

  /** Places and reveals the tripod camera at world (x, z) facing `yaw`. */
  public showAt(x: number, z: number, yaw: number): void {
    const y = getTerrainHeight(x, z);
    this.root.position.set(x, y, z);
    this.root.rotation.set(0, yaw, 0);
    if (!this.active) {
      this.currentScale = 0.05;
      this.root.scale.setScalar(this.currentScale);
    }
    this.active = true;
    this.root.visible = true;
  }

  public hide(): void {
    this.active = false;
    this.flashTimer = 0;
    this.flashLight.intensity = 0;
  }

  public triggerFlash(): void {
    this.flashTimer = 0.42;
  }

  public update(dt: number, elapsed: number): void {
    if (this.active) {
      this.currentScale = THREE.MathUtils.lerp(this.currentScale, 1.0, 1 - Math.exp(-12 * dt));
      this.root.scale.setScalar(this.currentScale);
      // Gentle blinking red/pink standby light
      const pulse = 0.55 + 0.45 * Math.sin(elapsed * 4.5);
      this.timerLedMat.emissiveIntensity = 0.35 + pulse * 1.1;
    } else if (this.root.visible) {
      this.currentScale = THREE.MathUtils.lerp(this.currentScale, 0.01, 1 - Math.exp(-14 * dt));
      this.root.scale.setScalar(this.currentScale);
      if (this.currentScale < 0.04) {
        this.root.visible = false;
      }
    }

    if (this.flashTimer > 0) {
      this.flashTimer = Math.max(0, this.flashTimer - dt);
      const t = this.flashTimer / 0.42;
      const burst = t * t;
      this.flashLight.intensity = burst * 16.0;
      this.flashBulbMat.emissiveIntensity = 0.35 + burst * 6.5;
    } else {
      this.flashLight.intensity = 0;
      this.flashBulbMat.emissiveIntensity = 0.35;
    }
  }
}
