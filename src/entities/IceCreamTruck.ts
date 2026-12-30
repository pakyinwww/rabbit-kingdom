import * as THREE from 'three';
import { getLocale } from '../i18n/translations';
import { getTerrainHeight } from '../world/terrain';
import { cancelNpcTreatShop, cancelRabbitWalkTreat, type RabbitActor } from './rabbitFamily';

export type IceCreamTruckState =
  | 'parked'
  | 'walkingToTruck'
  | 'drivingToStall'
  | 'selling'
  | 'drivingBack';

function createIceCreamSignTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#fff9f2';
    ctx.fillRect(0, 0, 512, 128);
    ctx.fillStyle = '#e03a4b';
    ctx.fillRect(0, 0, 512, 18);
    ctx.fillRect(0, 110, 512, 18);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#1b5fa8';
    ctx.font = 'bold 42px "Microsoft JhengHei", "PingFang TC", sans-serif';
    ctx.fillText('🍦 兔兔富豪雪糕車', 256, 52);
    ctx.fillStyle = '#d93848';
    ctx.font = 'bold 20px "Segoe UI", system-ui, sans-serif';
    ctx.fillText('RABBIT SOFT-SERVE ICE CREAM TRUCK', 256, 92);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Cozy Hong Kong / Mister Softee-inspired Ice Cream Truck (雪糕車):
 * - Parks beside the Lamborghini in Bay 2 of Giant B's roadside parking lot.
 * - Periodically, 巨B (barnaby) or ROSE (shaggy) walks to the truck, sits in the front driver's cab,
 *   drives it over to the meadow between the Blue-Roof House (-21, 19.5) and Orange-Roof House (-30.5, -1.2),
 *   and opens the side serving window!
 * - While selling (擺檔時), the rabbit moves OUT of the driver's seat and stands at the side serving window
 *   (賣雪糕位) serving soft-serve ice cream cones to passing rabbits and the player!
 */
export class IceCreamTruck {
  public readonly root = new THREE.Group();
  public readonly driverSeat = new THREE.Group();
  public readonly sellerStand = new THREE.Group();

  private readonly wheels: THREE.Object3D[] = [];
  private readonly roofConeGroup = new THREE.Group();
  private readonly awningGroup = new THREE.Group();

  private readonly parkPos: THREE.Vector3;
  private readonly parkYaw: number;
  // Spot cleanly between the Orange-Roof House (-30.5, -1.2) and Blue-Roof House (-21.0, 19.5)
  private readonly stallPos = new THREE.Vector3(-25.4, 0, 9.2);
  // Facing NNE so the right (+X) serving window faces straight into the sunny village plaza!
  private readonly stallYaw = Math.PI * 0.1;

  private readonly routeToStall: THREE.CatmullRomCurve3;
  private readonly routeToPark: THREE.CatmullRomCurve3;

  private state: IceCreamTruckState = 'parked';
  private operator: RabbitActor | null = null;
  private stateTimer = 9.0; // First ice cream shift starts soon after entering the village!
  private driveProgress = 0;
  private lineTimer = 2.0;
  private lineIndex = 0;
  private awningOpenBlend = 0;
  private nextOperatorId: 'barnaby' | 'shaggy' = 'barnaby';

  constructor(parkX: number, parkZ: number, parkYaw: number) {
    this.parkPos = new THREE.Vector3(parkX, getTerrainHeight(parkX, parkZ), parkZ);
    this.parkYaw = parkYaw;
    this.stallPos.y = getTerrainHeight(this.stallPos.x, this.stallPos.z);

    this.buildTruckMesh();
    this.root.position.copy(this.parkPos);
    this.root.rotation.y = this.parkYaw;

    // Smooth curved route from Giant B's side parking lot along the south Ring Road to the stall spot
    const exitX = parkX + Math.sin(parkYaw) * 5.2;
    const exitZ = parkZ + Math.cos(parkYaw) * 5.2;
    const stallApproachX = this.stallPos.x - Math.sin(this.stallYaw) * 4.5;
    const stallApproachZ = this.stallPos.z - Math.cos(this.stallYaw) * 4.5;

    const toStallPts = [
      new THREE.Vector3(parkX, 0, parkZ),
      new THREE.Vector3(exitX, 0, exitZ),
      new THREE.Vector3(14, 0, 41),
      new THREE.Vector3(-12, 0, 40),
      new THREE.Vector3(-32, 0, 28),
      new THREE.Vector3(stallApproachX, 0, stallApproachZ),
      new THREE.Vector3(this.stallPos.x, 0, this.stallPos.z),
    ];
    this.routeToStall = new THREE.CatmullRomCurve3(toStallPts, false, 'centripetal', 0.5);
    this.routeToPark = new THREE.CatmullRomCurve3(
      [...toStallPts].reverse(),
      false,
      'centripetal',
      0.5
    );
  }

  private buildTruckMesh(): void {
    const whiteMat = new THREE.MeshStandardMaterial({ color: '#fcfaf5', roughness: 0.34, metalness: 0.08 });
    const blueMat = new THREE.MeshStandardMaterial({ color: '#2b73c2', roughness: 0.38, metalness: 0.1 });
    const redMat = new THREE.MeshStandardMaterial({ color: '#de3b49', roughness: 0.42 });
    const chromeMat = new THREE.MeshStandardMaterial({ color: '#dde3eb', metalness: 0.82, roughness: 0.2 });
    const darkMat = new THREE.MeshStandardMaterial({ color: '#22262e', roughness: 0.72 });
    const glassMat = new THREE.MeshStandardMaterial({
      color: '#bfe4ff',
      transparent: true,
      opacity: 0.46,
      roughness: 0.12,
    });
    const counterWoodMat = new THREE.MeshStandardMaterial({ color: '#f3dec0', roughness: 0.65 });

    // Chassis base
    const chassis = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.36, 4.35), blueMat);
    chassis.position.set(0, 0.54, 0);
    chassis.castShadow = true;
    chassis.receiveShadow = true;
    this.root.add(chassis);

    // Lower body skirt (white with red racing accent stripe)
    const lowerBody = new THREE.Mesh(new THREE.BoxGeometry(2.12, 0.78, 4.25), whiteMat);
    lowerBody.position.set(0, 1.05, 0);
    lowerBody.castShadow = true;
    lowerBody.receiveShadow = true;
    this.root.add(lowerBody);

    const redStripe = new THREE.Mesh(new THREE.BoxGeometry(2.16, 0.14, 4.28), redMat);
    redStripe.position.set(0, 0.96, 0);
    this.root.add(redStripe);

    // Left wall (solid) & back wall & tall serving cabin so Giant B (scale 1.28) & ROSE never clip the roof!
    const leftUpperWall = new THREE.Mesh(new THREE.BoxGeometry(0.14, 2.16, 3.0), whiteMat);
    leftUpperWall.position.set(-0.98, 2.52, -0.58);
    leftUpperWall.castShadow = true;
    this.root.add(leftUpperWall);

    const backUpperWall = new THREE.Mesh(new THREE.BoxGeometry(2.1, 2.16, 0.14), whiteMat);
    backUpperWall.position.set(0, 2.52, -2.02);
    backUpperWall.castShadow = true;
    this.root.add(backUpperWall);

    // Right wall pillars flanking the WIDE tall open side serving window!
    const frontPillar = new THREE.Mesh(new THREE.BoxGeometry(0.14, 2.16, 0.34), whiteMat);
    frontPillar.position.set(0.98, 2.52, 0.75);
    const backPillar = new THREE.Mesh(new THREE.BoxGeometry(0.14, 2.16, 0.36), whiteMat);
    backPillar.position.set(0.98, 2.52, -1.9);
    this.root.add(frontPillar, backPillar);

    // Front cab pillars + tall open-feel windshield so driver is clearly visible with generous headroom!
    for (const sx of [-0.96, 0.96]) {
      const aPillar = new THREE.Mesh(new THREE.BoxGeometry(0.12, 2.14, 0.12), whiteMat);
      aPillar.position.set(sx, 2.48, 1.92);
      aPillar.rotation.x = -0.1;
      this.root.add(aPillar);
    }
    const windshield = new THREE.Mesh(new THREE.BoxGeometry(1.86, 1.92, 0.05), glassMat);
    windshield.position.set(0, 2.46, 1.94);
    windshield.rotation.x = -0.1;
    this.root.add(windshield);

    // Tall roof cap (sky blue trim) clearing Giant B & ROSE's tall bunny ears completely
    const roof = new THREE.Mesh(new THREE.BoxGeometry(2.18, 0.18, 4.18), blueMat);
    roof.position.set(0, 3.64, -0.04);
    roof.castShadow = true;
    this.root.add(roof);

    // Bilingual side signboard along the roof eaves (both left & right!)
    const signTex = createIceCreamSignTexture();
    const signMat = new THREE.MeshStandardMaterial({ map: signTex, roughness: 0.4 });
    const rightSign = new THREE.Mesh(new THREE.PlaneGeometry(2.9, 0.56), signMat);
    rightSign.position.set(1.11, 3.84, -0.35);
    rightSign.rotation.y = Math.PI / 2;
    const leftSign = new THREE.Mesh(new THREE.PlaneGeometry(2.9, 0.56), signMat);
    leftSign.position.set(-1.11, 3.84, -0.35);
    leftSign.rotation.y = -Math.PI / 2;
    this.root.add(rightSign, leftSign);

    // Side serving window counter shelf (+X side) + colorful display soft-serve cones
    const serveCounter = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.08, 2.3), counterWoodMat);
    serveCounter.position.set(1.06, 1.44, -0.58);
    serveCounter.castShadow = true;
    this.root.add(serveCounter);

    const coneWaffleMat = new THREE.MeshStandardMaterial({ color: '#d89b52', roughness: 0.72 });
    const scoopColors = ['#fff6e8', '#ff9eb5', '#9be6c6'];
    for (let i = 0; i < 3; i++) {
      const cz = -1.15 + i * 0.55;
      const cone = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.18, 10), coneWaffleMat);
      cone.rotation.x = Math.PI;
      cone.position.set(1.12, 1.56, cz);
      const swirl = new THREE.Mesh(
        new THREE.SphereGeometry(0.075, 10, 8),
        new THREE.MeshStandardMaterial({ color: scoopColors[i], roughness: 0.35 })
      );
      swirl.position.set(1.12, 1.68, cz);
      this.root.add(cone, swirl);
    }

    // Flip-out red-and-white striped serving window awning (+X side)
    this.awningGroup.position.set(1.06, 3.52, -0.58);
    for (let i = 0; i < 6; i++) {
      const stripe = new THREE.Mesh(
        new THREE.BoxGeometry(0.95, 0.06, 0.38),
        i % 2 === 0 ? redMat : whiteMat
      );
      stripe.position.set(0.45, 0, -0.95 + i * 0.38);
      stripe.castShadow = true;
      this.awningGroup.add(stripe);
    }
    this.awningGroup.rotation.z = -1.35; // Closed flat against side when parked/driving
    this.root.add(this.awningGroup);

    // Giant rotating soft-serve ice cream cone mascot on the roof!
    this.roofConeGroup.position.set(0, 3.76, -0.35);
    const bigCone = new THREE.Mesh(new THREE.ConeGeometry(0.32, 0.78, 14), coneWaffleMat);
    bigCone.rotation.x = Math.PI;
    bigCone.position.y = 0.4;
    bigCone.castShadow = true;
    const swirl1 = new THREE.Mesh(
      new THREE.SphereGeometry(0.34, 14, 12),
      new THREE.MeshStandardMaterial({ color: '#fff8ec', roughness: 0.32 })
    );
    swirl1.position.y = 0.92;
    const swirl2 = new THREE.Mesh(
      new THREE.SphereGeometry(0.24, 14, 12),
      new THREE.MeshStandardMaterial({ color: '#ff9eb5', roughness: 0.32 })
    );
    swirl2.position.y = 1.24;
    const swirlTip = new THREE.Mesh(
      new THREE.ConeGeometry(0.14, 0.24, 12),
      new THREE.MeshStandardMaterial({ color: '#fff8ec', roughness: 0.32 })
    );
    swirlTip.position.y = 1.48;
    this.roofConeGroup.add(bigCone, swirl1, swirl2, swirlTip);
    this.root.add(this.roofConeGroup);

    // Steering wheel & dashboard in front cab
    const dash = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.32, 0.42), darkMat);
    dash.position.set(0, 1.32, 1.65);
    const steering = new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.03, 8, 16), darkMat);
    steering.position.set(-0.34, 1.5, 1.44);
    steering.rotation.x = 0.45;
    this.root.add(dash, steering);

    // Bumpers & glowing headlights
    const frontBumper = new THREE.Mesh(new THREE.BoxGeometry(2.16, 0.18, 0.18), chromeMat);
    frontBumper.position.set(0, 0.52, 2.22);
    const rearBumper = new THREE.Mesh(new THREE.BoxGeometry(2.16, 0.18, 0.18), chromeMat);
    rearBumper.position.set(0, 0.52, -2.22);
    this.root.add(frontBumper, rearBumper);

    const headlightMat = new THREE.MeshStandardMaterial({
      color: '#fff6d0',
      emissive: '#ffe082',
      emissiveIntensity: 0.8,
    });
    for (const hx of [-0.72, 0.72]) {
      const hl = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.08, 12), headlightMat);
      hl.rotation.x = Math.PI / 2;
      hl.position.set(hx, 0.96, 2.15);
      this.root.add(hl);
    }

    // 4 Wheels
    const tireGeo = new THREE.CylinderGeometry(0.36, 0.36, 0.26, 16);
    const hubGeo = new THREE.CylinderGeometry(0.2, 0.2, 0.28, 12);
    for (const [wx, wz] of [
      [-1.06, 1.32],
      [1.06, 1.32],
      [-1.06, -1.28],
      [1.06, -1.28],
    ]) {
      const wGroup = new THREE.Group();
      wGroup.position.set(wx, 0.36, wz);
      const tire = new THREE.Mesh(tireGeo, darkMat);
      tire.rotation.z = Math.PI / 2;
      tire.castShadow = true;
      const hub = new THREE.Mesh(hubGeo, chromeMat);
      hub.rotation.z = Math.PI / 2;
      wGroup.add(tire, hub);
      this.root.add(wGroup);
      this.wheels.push(wGroup);
    }

    // 1) Front Driver's Seat (used ONLY while driving — cleanly behind steering wheel & below tall roof!)
    this.driverSeat.position.set(-0.22, 1.02, 0.88);
    this.driverSeat.rotation.set(0, 0, 0);
    this.root.add(this.driverSeat);

    // 2) Side Serving Window Seller Position (賣雪糕位 — centered in cabin behind counter, zero clipping!)
    this.sellerStand.position.set(0.05, 0.96, -0.58);
    this.sellerStand.rotation.set(0, Math.PI / 2, 0);
    this.root.add(this.sellerStand);
  }

  public isSelling(): boolean {
    return this.state === 'selling';
  }

  public getOperator(): RabbitActor | null {
    return this.operator;
  }

  public getServingSpotWorld(out = new THREE.Vector3()): THREE.Vector3 {
    out.set(2.35, 0, -0.58).applyQuaternion(this.root.quaternion).add(this.root.position);
    out.y = getTerrainHeight(out.x, out.z);
    return out;
  }

  public getFaceWindowYaw(): number {
    // Player stands at local +X (2.35) looking back toward the serving window (-X)
    return this.root.rotation.y - Math.PI / 2;
  }

  public getCollider(): { x: number; z: number; radius: number } {
    return { x: this.root.position.x, z: this.root.position.z, radius: 2.1 };
  }

  public isActiveFor(actor: RabbitActor): boolean {
    return this.operator === actor;
  }

  /** Safely detaches operator if the player switches to controlling them. */
  public cancelForActor(actor: RabbitActor, scene: THREE.Scene): void {
    if (this.operator !== actor) return;
    if (actor.doll.root.parent !== scene) {
      const worldPos = new THREE.Vector3();
      actor.doll.root.getWorldPosition(worldPos);
      scene.add(actor.doll.root);
      const sideX = this.root.position.x + Math.cos(this.root.rotation.y) * 2.5;
      const sideZ = this.root.position.z - Math.sin(this.root.rotation.y) * 2.5;
      actor.doll.root.position.set(sideX, getTerrainHeight(sideX, sideZ), sideZ);
      actor.doll.root.rotation.set(0, 0, 0);
    }
    actor.isNpcDriving = false;
    this.operator = null;
    if (this.state === 'drivingToStall' || this.state === 'selling' || this.state === 'drivingBack') {
      this.state = 'parked';
      this.root.position.copy(this.parkPos);
      this.root.rotation.set(0, this.parkYaw, 0);
      this.stateTimer = 18;
    } else {
      this.state = 'parked';
      this.stateTimer = 14;
    }
  }

  private mountInDriverSeat(actor: RabbitActor): void {
    this.driverSeat.add(actor.doll.root);
    const scale = actor.doll.config.scale ?? 1;
    actor.doll.root.position.set(0, -actor.doll.getSeatedRootOffset() + (1 - scale) * 0.08, 0);
    actor.doll.root.rotation.set(0, 0, 0);
    actor.isNpcDriving = true;
    actor.flyTimer = 0;
    actor.velocity.set(0, 0, 0);
    actor.verticalVelocity = 0;
    actor.isGrounded = true;
  }

  private moveToSellerWindow(actor: RabbitActor): void {
    // Move OUT of the driver's seat and stand right at the side serving window (賣雪糕位)!
    this.sellerStand.add(actor.doll.root);
    actor.doll.root.position.set(0, 0, 0);
    actor.doll.root.rotation.set(0, 0, 0);
    actor.isNpcDriving = true;
    actor.flyTimer = 0;
    actor.velocity.set(0, 0, 0);
    actor.verticalVelocity = 0;
    actor.isGrounded = true;
  }

  private unmountBackToWorld(actor: RabbitActor, scene: THREE.Scene): void {
    scene.add(actor.doll.root);
    const wx = this.root.position.x + Math.cos(this.root.rotation.y) * 2.3;
    const wz = this.root.position.z - Math.sin(this.root.rotation.y) * 2.3;
    actor.doll.root.position.set(wx, getTerrainHeight(wx, wz), wz);
    actor.doll.root.rotation.set(0, this.root.rotation.y, 0);
    actor.isNpcDriving = false;
    actor.pauseTimer = 1.5;
  }

  private pickOperator(rabbits: RabbitActor[], activeIndex: number): RabbitActor | null {
    const order: Array<'barnaby' | 'shaggy'> =
      this.nextOperatorId === 'barnaby' ? ['barnaby', 'shaggy'] : ['shaggy', 'barnaby'];
    for (const id of order) {
      const idx = rabbits.findIndex((r) => r.doll.config.id === id);
      if (idx < 0 || idx === activeIndex) continue;
      const actor = rabbits[idx];
      if (
        actor.indoorRoom ||
        actor.homeRoutine !== 'out' ||
        actor.isNpcDriving ||
        actor.isNpcBiking ||
        actor.isOnBus ||
        actor.isOnOutdoorRide ||
        actor.talkingToPlayer ||
        actor.giftingWithPlayer ||
        actor.inRingMatch ||
        actor.isInDojoRaidEvent ||
        actor.isInFounderPatrolEvent ||
        actor.isInCatwalkEvent ||
        actor.isInStallEvent ||
        actor.treatShopState !== 'none'
      ) {
        continue;
      }
      this.nextOperatorId = id === 'barnaby' ? 'shaggy' : 'barnaby';
      return actor;
    }
    return null;
  }

  public update(
    dt: number,
    elapsed: number,
    rabbits: RabbitActor[],
    activeIndex: number,
    scene: THREE.Scene
  ): void {
    const clampedDt = Math.min(dt, 0.1);
    const isZh = getLocale() === 'zh-TW';

    // Smoothly animate side serving awning open during selling, closed otherwise
    const targetAwning = this.state === 'selling' ? 1 : 0;
    this.awningOpenBlend += (targetAwning - this.awningOpenBlend) * Math.min(1, clampedDt * 5);
    this.awningGroup.rotation.z = THREE.MathUtils.lerp(-1.35, -0.22, this.awningOpenBlend);

    // Spin the giant roof ice cream cone gently when selling or driving!
    if (this.state === 'selling') {
      this.roofConeGroup.rotation.y += clampedDt * 1.4;
    } else if (this.state === 'drivingToStall' || this.state === 'drivingBack') {
      this.roofConeGroup.rotation.y += clampedDt * 0.5;
    }

    if (this.state === 'parked') {
      this.stateTimer -= clampedDt;
      if (this.stateTimer <= 0) {
        const op = this.pickOperator(rabbits, activeIndex);
        if (op) {
          // Clear any leftover autonomous flight / activity states so the bunny never flies away!
          op.flyTimer = 0;
          op.flyCooldown = Math.max(op.flyCooldown, 20);
          op.verticalVelocity = 0;
          op.isGrounded = true;
          op.velocity.set(0, 0, 0);
          op.bbqState = 'none';
          op.parkState = 'none';
          op.plazaBenchState = 'none';
          op.pondState = 'none';
          op.mulledWineState = 'none';
          cancelNpcTreatShop(op);
          cancelRabbitWalkTreat(op);
          op.interactionMode = 'none';
          op.partner = null;
          this.operator = op;
          this.state = 'walkingToTruck';
          this.stateTimer = 26;
          op.dialogueCloud.showTemporaryLine(
            isZh
              ? '去林寶隔離揸雪糕車出動！準備去藍屋頂同橙屋頂中間擺檔～ 🍦🚚'
              : 'Heading to the Ice Cream Truck beside the Lambo—time to open our stall! 🍦🚚',
            4.2
          );
        } else {
          this.stateTimer = 8;
        }
      }
      return;
    }

    const op = this.operator;
    if (!op || rabbits[activeIndex] === op) {
      if (op) this.cancelForActor(op, scene);
      return;
    }

    if (this.state === 'walkingToTruck') {
      const targetX = this.parkPos.x + Math.cos(this.parkYaw) * 2.1;
      const targetZ = this.parkPos.z - Math.sin(this.parkYaw) * 2.1;
      const dx = targetX - op.doll.root.position.x;
      const dz = targetZ - op.doll.root.position.z;
      const dist = Math.hypot(dx, dz);
      this.stateTimer -= clampedDt;
      if (dist < 1.2 || this.stateTimer <= 0) {
        this.mountInDriverSeat(op);
        this.state = 'drivingToStall';
        this.driveProgress = 0;
        op.dialogueCloud.showTemporaryLine(
          isZh
            ? '嘟嘟～雪糕車出發！去藍屋頂屋同橙屋頂屋中間開檔！🍦🎶'
            : 'Beep beep~ Ice Cream Truck rolling out to the meadow between the blue & orange cottages! 🍦🎶',
          4.2
        );
      } else {
        const speed = 4.6;
        op.doll.root.position.x += (dx / dist) * speed * clampedDt;
        op.doll.root.position.z += (dz / dist) * speed * clampedDt;
        op.doll.root.position.y = getTerrainHeight(op.doll.root.position.x, op.doll.root.position.z);
        op.doll.root.rotation.y = Math.atan2(dx, dz);
        op.doll.updateAnimation({
          dt: clampedDt,
          elapsed,
          speed,
          maxSpeed: 5.0,
          verticalVelocity: 0,
          isGrounded: true,
          justLanded: false,
          expression: 'happy',
        });
      }
      return;
    }

    if (this.state === 'drivingToStall' || this.state === 'drivingBack') {
      const curve = this.state === 'drivingToStall' ? this.routeToStall : this.routeToPark;
      const duration = 18.0;
      this.driveProgress = Math.min(1, this.driveProgress + clampedDt / duration);
      const pt = curve.getPointAt(this.driveProgress);
      const tan = curve.getTangentAt(this.driveProgress);
      this.root.position.set(pt.x, getTerrainHeight(pt.x, pt.z), pt.z);
      this.root.rotation.y = Math.atan2(tan.x, tan.z);

      for (const w of this.wheels) {
        w.rotation.x += clampedDt * 8.5;
      }

      op.doll.updateAnimation({
        dt: clampedDt,
        elapsed,
        speed: 4.5,
        maxSpeed: 10,
        verticalVelocity: 0,
        isGrounded: true,
        justLanded: false,
        driving: true,
        expression: 'happy',
      });

      if (this.driveProgress >= 1) {
        if (this.state === 'drivingToStall') {
          this.root.position.copy(this.stallPos);
          this.root.rotation.y = this.stallYaw;
          // Move OUT of the driver's seat and into the side serving window (賣雪糕位)!
          this.moveToSellerWindow(op);
          this.state = 'selling';
          this.stateTimer = 46 + Math.random() * 14;
          this.lineTimer = 1.4;
          op.dialogueCloud.showTemporaryLine(
            isZh
              ? '雪糕車開檔啦！我企喺賣雪糕窗口位等大家過嚟買軟雪糕～ 🍦✨'
              : 'Ice Cream Truck is open! Come to the serving window for fresh soft-serve~ 🍦✨',
            4.5
          );
        } else {
          this.root.position.copy(this.parkPos);
          this.root.rotation.y = this.parkYaw;
          this.unmountBackToWorld(op, scene);
          op.dialogueCloud.showTemporaryLine(
            isZh
              ? '雪糕車泊返喺林寶隔離啦！今日賣晒所有軟雪糕好開心～ 🍦🅿️'
              : 'Parked the Ice Cream Truck right back beside the Lambo! Sold out today~ 🍦🅿️',
            4.2
          );
          this.operator = null;
          this.state = 'parked';
          this.stateTimer = 28 + Math.random() * 14;
        }
      }
      return;
    }

    if (this.state === 'selling') {
      this.stateTimer -= clampedDt;
      // Standing cheerfully at the side serving window (NOT in driver's seat!)
      op.doll.updateAnimation({
        dt: clampedDt,
        elapsed,
        speed: 0,
        maxSpeed: 4.5,
        verticalVelocity: 0,
        isGrounded: true,
        justLanded: false,
        sitting: false,
        waving: Math.sin(elapsed * 1.4) > 0.45,
        expression: 'happy',
      });

      this.lineTimer -= clampedDt;
      if (this.lineTimer <= 0) {
        const lines = isZh
          ? [
              '叮噹叮噹～新鮮香滑軟雪糕，藍屋頂同橙屋頂中間開檔啦！🍦🔔',
              '雲呢拿配士多啤梨雙色軟雪糕！過嚟窗口位按 E 即買即食～ 🍓🍦',
              '開檔一定要企喺賣雪糕位遞雪糕，唔可以懶坐喺司機位㗎！🍦✨',
              '今日雪糕車生意超好，街坊兔仔一人一杯唔好爭呀～ 🐰🍦',
            ]
          : [
              'Ding-a-ling~ Fresh creamy soft-serve between the blue & orange cottages! 🍦🔔',
              'Vanilla-strawberry swirl cones! Press E at the window to grab one~ 🍓🍦',
              'Always serving fresh from the window counter—never slacking in the driver’s seat! 🍦✨',
              'Best soft-serve in Rabbit Kingdom! One cone for every bunny~ 🐰🍦',
            ];
        op.dialogueCloud.showTemporaryLine(lines[this.lineIndex % lines.length], 4.5);
        this.lineIndex++;
        this.lineTimer = 6.2 + Math.random() * 2.2;
      }

      if (this.stateTimer <= 0) {
        // Hop back into the driver's seat to drive back beside the Lamborghini!
        this.mountInDriverSeat(op);
        this.state = 'drivingBack';
        this.driveProgress = 0;
        op.dialogueCloud.showTemporaryLine(
          isZh
            ? '收檔啦！上返司機位揸雪糕車返林寶隔離泊車～ 🚚🍦'
            : 'Closing up! Hopping back in the driver’s seat to park beside the Lambo~ 🚚🍦',
          4.2
        );
      }
    }
  }
}
