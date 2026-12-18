import * as THREE from 'three';
import { createFabricMaterial } from '../config/performance';
import { createClothingTexture } from '../textures/proceduralTextures';
import { getTerrainHeight } from '../world/terrain';
import type { RabbitActor } from './rabbitFamily';

export type ThorScarfPhase = 'idle' | 'flyingOff' | 'chanting' | 'lightning';

const SHAWL_CHANT =
  'Whosoever holds this pajama, if he be worthy, shall possess the power of Shawl.';

/**
 * Hilarious Thor-style lightning event whenever 訓覺兔 (bluebell) gets hit or shoved:
 * 1) Its red gingham scarf flies off and lands somewhere else on the grass.
 * 2) 訓覺兔 chants the sacred Shawl oath as the scarf flies back like Mjölnir.
 * 3) A jagged Thor lightning bolt strikes 訓覺兔 from the sky as it rises heroically!
 */
export class ThorScarfEvent {
  public phase: ThorScarfPhase = 'idle';
  private targetActor: RabbitActor | null = null;
  private timer = 0;

  private readonly droppedScarf: THREE.Group;
  private readonly scarfStart = new THREE.Vector3();
  private readonly scarfLand = new THREE.Vector3();

  private readonly lightningGroup: THREE.Group;
  private readonly mainBolt: THREE.Line;
  private readonly branchBolt: THREE.Line;
  private readonly shockRing: THREE.Mesh;
  private readonly flashLight: THREE.PointLight;

  constructor(scene: THREE.Scene) {
    // --- Dropped 3D Red-White Gingham Scarf ---
    this.droppedScarf = new THREE.Group();
    const scarfTex = createClothingTexture('gingham', '#c94343', '#ffffff');
    const scarfMat = createFabricMaterial({
      map: scarfTex,
      roughness: 0.85,
      emissive: '#6ad5ff',
      emissiveIntensity: 0.15,
    });
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.055, 12, 22), scarfMat);
    ring.rotation.x = Math.PI / 2;
    ring.castShadow = true;
    const tail = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.03, 0.28), scarfMat);
    tail.position.set(0.16, 0, 0.16);
    tail.rotation.y = 0.45;
    this.droppedScarf.add(ring, tail);
    this.droppedScarf.visible = false;
    scene.add(this.droppedScarf);

    // --- 3D Thor Lightning Bolt + Ground Shockwave + Cyan Flash Light ---
    this.lightningGroup = new THREE.Group();
    const boltMat = new THREE.LineBasicMaterial({ color: '#b5f3ff' });
    const branchMat = new THREE.LineBasicMaterial({ color: '#5cd2ff' });

    const boltGeo = new THREE.BufferGeometry().setFromPoints(this.generateBoltPoints(16));
    this.mainBolt = new THREE.Line(boltGeo, boltMat);

    const branchGeo = new THREE.BufferGeometry().setFromPoints(this.generateBoltPoints(8));
    this.branchBolt = new THREE.Line(branchGeo, branchMat);

    // Thick glowing core cylinder for punchy visible lightning beam
    const coreBeam = new THREE.Mesh(
      new THREE.CylinderGeometry(0.09, 0.22, 24, 8),
      new THREE.MeshBasicMaterial({
        color: '#8ceaff',
        transparent: true,
        opacity: 0.78,
      })
    );
    coreBeam.position.y = 12;

    const innerBeam = new THREE.Mesh(
      new THREE.CylinderGeometry(0.04, 0.09, 24, 8),
      new THREE.MeshBasicMaterial({ color: '#ffffff' })
    );
    innerBeam.position.y = 12;

    this.shockRing = new THREE.Mesh(
      new THREE.RingGeometry(0.35, 0.65, 32),
      new THREE.MeshBasicMaterial({
        color: '#7ce8ff',
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.9,
      })
    );
    this.shockRing.rotation.x = -Math.PI / 2;
    this.shockRing.position.y = 0.08;

    this.flashLight = new THREE.PointLight('#6ce2ff', 0, 22, 1.3);
    this.flashLight.position.set(0, 2.2, 0);

    this.lightningGroup.add(
      this.mainBolt,
      this.branchBolt,
      coreBeam,
      innerBeam,
      this.shockRing,
      this.flashLight
    );
    this.lightningGroup.visible = false;
    scene.add(this.lightningGroup);
  }

  private generateBoltPoints(segments: number): THREE.Vector3[] {
    const pts: THREE.Vector3[] = [];
    for (let i = 0; i <= segments; i++) {
      const t = i / segments;
      const y = (1 - t) * 24;
      const jitter = i === 0 || i === segments ? 0 : (1 - t * 0.5) * 0.85;
      pts.push(
        new THREE.Vector3(
          (Math.random() - 0.5) * jitter * 2,
          y,
          (Math.random() - 0.5) * jitter * 2
        )
      );
    }
    return pts;
  }

  public isActiveFor(actor: RabbitActor): boolean {
    return this.phase !== 'idle' && this.targetActor === actor;
  }

  public isLightningFor(actor: RabbitActor): boolean {
    return this.phase === 'lightning' && this.targetActor === actor;
  }

  /** Starts the dramatic scarf-drop + Shawl oath + Thor lightning sequence on 訓覺兔! */
  public trigger(actor: RabbitActor): void {
    if (this.phase !== 'idle') return;
    this.targetActor = actor;
    this.phase = 'flyingOff';
    this.timer = 1.15;

    actor.doll.setScarfVisible(false);

    const pos = actor.doll.root.position;
    this.scarfStart.set(pos.x, pos.y + 1.0, pos.z);

    // Toss the scarf to a nearby spot 4.0–6.0 units away on the meadow
    const angle = Math.random() * Math.PI * 2;
    const dist = 4.0 + Math.random() * 2.0;
    const lx = pos.x + Math.cos(angle) * dist;
    const lz = pos.z + Math.sin(angle) * dist;
    this.scarfLand.set(lx, getTerrainHeight(lx, lz) + 0.08, lz);

    this.droppedScarf.position.copy(this.scarfStart);
    this.droppedScarf.visible = true;
    this.lightningGroup.visible = false;
  }

  public update(dt: number, elapsed: number): void {
    if (this.phase === 'idle' || !this.targetActor) return;

    const actor = this.targetActor;
    const actorPos = actor.doll.root.position;

    if (this.phase === 'flyingOff') {
      this.timer -= dt;
      const p = THREE.MathUtils.clamp(1 - this.timer / 1.15, 0, 1);
      // Parabolic arc toss of the scarf
      this.droppedScarf.position.lerpVectors(this.scarfStart, this.scarfLand, p);
      this.droppedScarf.position.y += Math.sin(p * Math.PI) * 2.4;
      this.droppedScarf.rotation.x += dt * 7;
      this.droppedScarf.rotation.z += dt * 5;

      if (this.timer <= 0) {
        this.droppedScarf.position.copy(this.scarfLand);
        this.droppedScarf.rotation.set(0, elapsed, 0);
        this.phase = 'chanting';
        this.timer = 2.6;
        // 訓覺兔 chants the sacred Shawl oath!
        actor.dialogueCloud.showTemporaryLine(SHAWL_CHANT, 4.2);
      }
    } else if (this.phase === 'chanting') {
      this.timer -= dt;

      // First tremble on the grass, then rocket straight UP into the sky!
      if (this.timer < 1.25) {
        const ascentP = THREE.MathUtils.clamp(1 - this.timer / 1.25, 0, 1);
        const easedUp = ascentP * ascentP;
        this.droppedScarf.position.set(
          this.scarfLand.x,
          THREE.MathUtils.lerp(this.scarfLand.y, 24, easedUp),
          this.scarfLand.z
        );
        this.droppedScarf.rotation.y += dt * 18;
        this.droppedScarf.rotation.x += dt * 10;
      } else {
        // Trembling on the grass before shooting up into the sky
        this.droppedScarf.position.set(
          this.scarfLand.x + Math.sin(elapsed * 42) * 0.06,
          this.scarfLand.y + 0.08 + Math.sin(elapsed * 14) * 0.05,
          this.scarfLand.z + Math.cos(elapsed * 39) * 0.06
        );
      }

      if (this.timer <= 0) {
        // Begin Thor lightning strike from the sky — scarf will plunge right down with the bolt!
        actor.knockedDownTimer = 0; // Stand heroically back up!
        actor.verticalVelocity = 0;

        this.phase = 'lightning';
        this.timer = 1.6;
        this.lightningGroup.visible = true;
        this.droppedScarf.visible = true;
        this.droppedScarf.position.set(actorPos.x, 24, actorPos.z);
      }
    } else if (this.phase === 'lightning') {
      this.timer -= dt;
      this.lightningGroup.position.set(actorPos.x, actorPos.y, actorPos.z);

      // Re-jitter lightning bolt geometry every frame for crackling Thor electricity!
      this.mainBolt.geometry.setFromPoints(this.generateBoltPoints(16));
      this.branchBolt.geometry.setFromPoints(this.generateBoltPoints(8));

      const p = THREE.MathUtils.clamp(1 - this.timer / 1.6, 0, 1);

      // First 40% of the strike: scarf plunges down from the sky along the lightning bolt onto the neck!
      const dropP = THREE.MathUtils.clamp(p / 0.42, 0, 1);
      if (dropP < 1) {
        this.droppedScarf.visible = true;
        this.droppedScarf.position.set(
          actorPos.x,
          THREE.MathUtils.lerp(24, actorPos.y + 1.05, dropP * dropP),
          actorPos.z
        );
        this.droppedScarf.rotation.y += dt * 22;
        this.droppedScarf.rotation.x = 0;
      } else if (this.droppedScarf.visible) {
        // Snapped onto 訓覺兔's neck!
        this.droppedScarf.visible = false;
        actor.doll.setScarfVisible(true);
      }

      const ringScale = 0.6 + p * 5.2;
      this.shockRing.scale.setScalar(ringScale);
      (this.shockRing.material as THREE.MeshBasicMaterial).opacity = (1 - p) * 0.92;

      // Flickering bright electric-blue Thor light
      this.flashLight.intensity = (1 - p * 0.65) * (9 + Math.sin(elapsed * 65) * 4.5);

      if (this.timer <= 0) {
        this.droppedScarf.visible = false;
        actor.doll.setScarfVisible(true);
        this.lightningGroup.visible = false;
        this.flashLight.intensity = 0;
        this.phase = 'idle';
        this.targetActor = null;
      }
    }
  }
}
