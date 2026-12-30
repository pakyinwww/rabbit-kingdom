import * as THREE from 'three';
import { createFabricMaterial } from '../config/performance';
import type { CircleCollider } from './CottageVillage';
import type { RabbitHomeSpec } from './rabbitHomesData';
import type { RabbitHomeHobbySpot } from './RabbitHomeInterior';
import {
  buildBookStack,
  buildDetailedCup,
  buildDetailedFloorCushion,
  buildDetailedLaptop,
  buildDetailedPottedPlant,
  buildDetailedStool,
  buildDetailedTable,
  buildDetailedTeapot,
  type RabbitHomeMaterialPalette,
} from './rabbitHomeDecor';

export interface HobbyStationBuildResult {
  hobbyActorPos: THREE.Vector3;
  hobbyActorYaw: number;
  hobbyIsSeated: boolean;
  customHobbySpots: RabbitHomeHobbySpot[] | null;
  spinDisc: THREE.Object3D | null;
  festiveLights: THREE.MeshStandardMaterial[];
  animatedOrbiters: THREE.Object3D[];
}

function createCanvasTex(
  w: number,
  h: number,
  draw: (ctx: CanvasRenderingContext2D, w: number, h: number) => void
): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d')!;
  draw(ctx, w, h);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Helper to craft a detailed wrapped gift box with crisp cross-ribbons & multi-loop satin bow.
 */
function buildGiftBox(
  w: number,
  h: number,
  d: number,
  boxColor: string,
  ribbonColor: string
): THREE.Group {
  const g = new THREE.Group();
  const boxMat = new THREE.MeshStandardMaterial({ color: boxColor, roughness: 0.7 });
  const ribMat = new THREE.MeshStandardMaterial({
    color: ribbonColor,
    roughness: 0.42,
    metalness: 0.12,
  });

  const base = new THREE.Mesh(new THREE.BoxGeometry(w, h * 0.78, d), boxMat);
  base.position.y = h * 0.39;
  base.castShadow = true;
  g.add(base);

  const lid = new THREE.Mesh(new THREE.BoxGeometry(w + 0.03, h * 0.24, d + 0.03), boxMat);
  lid.position.y = h * 0.88;
  lid.castShadow = true;
  g.add(lid);

  // Crossed satin ribbons
  const ribX = new THREE.Mesh(new THREE.BoxGeometry(w + 0.04, h + 0.015, 0.045), ribMat);
  ribX.position.y = h / 2;
  const ribZ = new THREE.Mesh(new THREE.BoxGeometry(0.045, h + 0.015, d + 0.04), ribMat);
  ribZ.position.y = h / 2;
  g.add(ribX, ribZ);

  // Multi-loop bow on top
  for (const ang of [0.35, -0.35, Math.PI - 0.35, Math.PI + 0.35]) {
    const loop = new THREE.Mesh(new THREE.TorusGeometry(0.055, 0.016, 6, 12), ribMat);
    loop.position.set(Math.cos(ang) * 0.045, h + 0.045, Math.sin(ang) * 0.045);
    loop.rotation.y = -ang;
    loop.rotation.x = 0.55;
    g.add(loop);
  }
  const knot = new THREE.Mesh(new THREE.SphereGeometry(0.028, 8, 8), ribMat);
  knot.position.y = h + 0.03;
  g.add(knot);
  return g;
}

/**
 * Helper to craft a cute sculpted 3D bunny-ear structured handbag with clasp & arched handle!
 */
function buildBunnyHandbag(bagColor: string, accentColor: string, goldMat: THREE.Material): THREE.Group {
  const g = new THREE.Group();
  const bagMat = new THREE.MeshStandardMaterial({ color: bagColor, roughness: 0.55 });
  const earInnerMat = new THREE.MeshStandardMaterial({ color: accentColor, roughness: 0.7 });

  // Structured trapezoidal handbag body
  const body = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.18, 0.11), bagMat);
  body.position.y = 0.09;
  body.castShadow = true;
  g.add(body);

  // Front flap & gold clasp
  const flap = new THREE.Mesh(new THREE.BoxGeometry(0.245, 0.075, 0.025), bagMat);
  flap.position.set(0, 0.135, 0.055);
  const clasp = new THREE.Mesh(new THREE.SphereGeometry(0.018, 8, 8), goldMat);
  clasp.position.set(0, 0.1, 0.072);
  g.add(flap, clasp);

  // Cute twin bunny ears on top of the handbag
  for (const sx of [-0.065, 0.065]) {
    const ear = new THREE.Mesh(new THREE.CapsuleGeometry(0.026, 0.075, 6, 8), bagMat);
    ear.scale.set(1, 1, 0.45);
    ear.position.set(sx, 0.23, 0);
    ear.rotation.z = -sx * 1.4;
    const inner = new THREE.Mesh(new THREE.CapsuleGeometry(0.014, 0.05, 4, 6), earInnerMat);
    inner.scale.set(1, 1, 0.35);
    inner.position.set(sx, 0.23, 0.012);
    inner.rotation.z = -sx * 1.4;
    g.add(ear, inner);
  }

  // Arched top carry handle
  const handle = new THREE.Mesh(
    new THREE.TorusGeometry(0.075, 0.012, 6, 14, Math.PI),
    goldMat
  );
  handle.position.set(0, 0.175, 0);
  g.add(handle);

  return g;
}

/**
 * Helper to craft a detailed multi-petal rose stem with leaves.
 */
function buildRoseStem(flowerColor: string, height: number): THREE.Group {
  const g = new THREE.Group();
  const stemMat = new THREE.MeshStandardMaterial({ color: '#3a7a42', roughness: 0.72 });
  const petalMat = new THREE.MeshStandardMaterial({ color: flowerColor, roughness: 0.62 });
  const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.01, height, 6), stemMat);
  stem.position.y = height / 2;
  g.add(stem);

  // 2 leaves along stem
  for (const side of [-1, 1]) {
    const leaf = new THREE.Mesh(new THREE.SphereGeometry(0.032, 6, 6), stemMat);
    leaf.scale.set(1.2, 0.35, 0.6);
    leaf.position.set(side * 0.035, height * 0.52 + side * 0.03, 0);
    leaf.rotation.z = side * 0.45;
    g.add(leaf);
  }

  // Layered spiral rose bud petals
  const bud = new THREE.Group();
  bud.position.y = height;
  const core = new THREE.Mesh(new THREE.SphereGeometry(0.03, 8, 8), petalMat);
  bud.add(core);
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    const petal = new THREE.Mesh(new THREE.SphereGeometry(0.032, 6, 6), petalMat);
    petal.scale.set(0.85, 1.1, 0.55);
    petal.position.set(Math.cos(a) * 0.028, 0.008, Math.sin(a) * 0.028);
    petal.rotation.y = -a;
    bud.add(petal);
  }
  g.add(bud);
  return g;
}

/**
 * Builds the rich, detailed bespoke hobby station for any of the 16 Rabbit Home styles.
 */
export function buildDetailedHobbyStation(options: {
  spec: RabbitHomeSpec;
  palette: RabbitHomeMaterialPalette;
  hobbyGroup: THREE.Group;
  hx: number;
  hz: number;
  colliders: CircleCollider[];
}): HobbyStationBuildResult {
  const { spec, palette, hobbyGroup, hx, hz, colliders } = options;
  const {
    woodMat,
    darkWoodMat,
    darkMat,
    goldMat,
    chromeMat,
    sheetMat,
    accentMat,
    roofTintMat,
    trimMat,
    glassMat,
  } = palette;

  let hobbyIsSeated = true;
  const hobbyActorPos = new THREE.Vector3(hx - 0.15, 0.45, hz + 1.05);
  let hobbyActorYaw = Math.PI;
  let customHobbySpots: RabbitHomeHobbySpot[] | null = null;
  let spinDisc: THREE.Object3D | null = null;
  const festiveLights: THREE.MeshStandardMaterial[] = [];
  const animatedOrbiters: THREE.Object3D[] = [];

  switch (spec.archStyle) {
    // =========================================================================
    // 1. GIANT CABIN (巨B 巨型木屋) — Executive Timber Desk, Ultrawide Rig & Giant Swivel Chair
    // =========================================================================
    case 'giantCabin': {
      // Heavy executive oak desk with twin drawer pedestals, brass pulls & leather mat
      const deskGroup = new THREE.Group();
      deskGroup.position.set(0, 0, -0.35);
      hobbyGroup.add(deskGroup);

      const deskTop = new THREE.Mesh(new THREE.BoxGeometry(2.22, 0.08, 0.98), woodMat);
      deskTop.position.y = 0.74;
      deskTop.castShadow = true;
      deskTop.receiveShadow = true;
      deskGroup.add(deskTop);

      const deskEdge = new THREE.Mesh(new THREE.BoxGeometry(2.26, 0.03, 1.02), darkWoodMat);
      deskEdge.position.y = 0.7;
      deskGroup.add(deskEdge);

      for (const side of [-1, 1]) {
        const ped = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.68, 0.84), woodMat);
        ped.position.set(side * 0.76, 0.35, 0);
        ped.castShadow = true;
        deskGroup.add(ped);
        for (let d = 0; d < 3; d++) {
          const face = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.17, 0.025), darkWoodMat);
          face.position.set(side * 0.76, 0.16 + d * 0.21, 0.425);
          const pull = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.022, 0.03), goldMat);
          pull.position.set(side * 0.76, 0.16 + d * 0.21, 0.445);
          deskGroup.add(face, pull);
        }
      }
      const modesty = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.56, 0.06), darkWoodMat);
      modesty.position.set(0, 0.42, -0.36);
      deskGroup.add(modesty);

      // Navy leather desk blotter pad
      const pad = new THREE.Mesh(new THREE.BoxGeometry(0.96, 0.012, 0.46), roofTintMat);
      pad.position.set(-0.1, 0.786, 0.14);
      deskGroup.add(pad);

      // Ultrawide curved-look monitor with detailed Rabbit Kingdom BBQ & Village Dashboard!
      const monGroup = new THREE.Group();
      monGroup.position.set(-0.18, 0.78, -0.18);
      deskGroup.add(monGroup);

      const monFoot = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.026, 0.24), chromeMat);
      monFoot.position.y = 0.013;
      const monStem = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.32, 0.045), chromeMat);
      monStem.position.set(0, 0.18, -0.04);
      const monBezel = new THREE.Mesh(new THREE.BoxGeometry(1.06, 0.58, 0.05), darkMat);
      monBezel.position.set(0, 0.44, 0.01);
      monBezel.castShadow = true;

      const dashTex = createCanvasTex(320, 180, (ctx, w, h) => {
        ctx.fillStyle = '#122230';
        ctx.fillRect(0, 0, w, h);
        ctx.fillStyle = '#1d394d';
        ctx.fillRect(10, 10, w - 20, 28);
        ctx.fillStyle = '#ffd978';
        ctx.font = 'bold 15px sans-serif';
        ctx.fillText('GIANT B COMMAND  •  BBQ RADAR 🔥', 18, 29);
        // Village radar circle
        ctx.strokeStyle = '#6fe3b5';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(82, 106, 46, 0, Math.PI * 2);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(82, 106, 24, 0, Math.PI * 2);
        ctx.stroke();
        ctx.fillStyle = '#ff8a65';
        ctx.beginPath();
        ctx.arc(96, 94, 5, 0, Math.PI * 2);
        ctx.fill();
        // Status widgets on right
        ctx.fillStyle = '#24465e';
        ctx.fillRect(150, 52, 152, 46);
        ctx.fillRect(150, 108, 152, 54);
        ctx.fillStyle = '#a8e6ff';
        ctx.font = 'bold 13px sans-serif';
        ctx.fillText('TEA TEMP:  72°C ☕', 162, 79);
        ctx.fillStyle = '#ffd27a';
        ctx.fillText('ENERGY: ████████ 98%', 162, 138);
      });
      const monScreen = new THREE.Mesh(
        new THREE.PlaneGeometry(0.98, 0.5),
        new THREE.MeshStandardMaterial({
          map: dashTex,
          emissiveMap: dashTex,
          emissive: new THREE.Color('#ffffff'),
          emissiveIntensity: 0.62,
          roughness: 0.18,
        })
      );
      monScreen.position.set(0, 0.44, 0.038);
      monGroup.add(monFoot, monStem, monBezel, monScreen);

      // Mechanical keyboard + wireless mouse
      const kb = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.024, 0.18), darkMat);
      kb.position.set(-0.18, 0.802, 0.14);
      for (let r = 0; r < 3; r++) {
        const keyRow = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.012, 0.035), trimMat);
        keyRow.position.set(-0.18, 0.816, 0.09 + r * 0.05);
        deskGroup.add(keyRow);
      }
      const mouse = new THREE.Mesh(new THREE.CapsuleGeometry(0.032, 0.045, 6, 8), darkMat);
      mouse.rotation.x = Math.PI / 2;
      mouse.scale.set(1, 1, 0.55);
      mouse.position.set(0.22, 0.804, 0.16);
      deskGroup.add(kb, mouse);

      // Oversized golden porcelain tea mug with handle & saucer + book stack
      const giantMug = buildDetailedCup({
        cupMat: goldMat,
        liquidColor: '#9c5c2e',
        withSaucer: true,
        scale: 1.75,
      });
      giantMug.position.set(0.68, 0.78, 0.16);
      deskGroup.add(giantMug);

      const books = buildBookStack(['#275669', '#c96f4a', '#e3c066'], 1.08);
      books.position.set(0.74, 0.78, -0.22);
      deskGroup.add(books);

      // Mini desk lamp on left edge
      const dLampBase = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.11, 0.03, 12), darkMat);
      dLampBase.position.set(-0.88, 0.795, -0.2);
      const dLampArm = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.016, 0.42, 8), goldMat);
      dLampArm.position.set(-0.86, 1.0, -0.18);
      dLampArm.rotation.z = -0.25;
      const dLampHead = new THREE.Mesh(
        new THREE.ConeGeometry(0.11, 0.14, 12),
        new THREE.MeshStandardMaterial({
          color: '#275669',
          emissive: '#ffd584',
          emissiveIntensity: 0.35,
        })
      );
      dLampHead.position.set(-0.76, 1.16, -0.16);
      dLampHead.rotation.z = -0.55;
      deskGroup.add(dLampBase, dLampArm, dLampHead);

      // Giant custom-reinforced executive swivel chair (exact seat surface top y = 0.63!)
      const chair = new THREE.Group();
      chair.position.set(0, 0, 0.85);
      hobbyGroup.add(chair);

      // 5-star caster wheelbase + pneumatic cylinder
      const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 0.12, 12), darkMat);
      hub.position.y = 0.12;
      const piston = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.058, 0.32, 10), chromeMat);
      piston.position.y = 0.28;
      chair.add(hub, piston);
      for (let i = 0; i < 5; i++) {
        const a = (i / 5) * Math.PI * 2;
        const spoke = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.045, 0.06), darkMat);
        spoke.position.set(Math.cos(a) * 0.23, 0.1, Math.sin(a) * 0.23);
        spoke.rotation.y = -a;
        const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.04, 10), darkMat);
        wheel.rotation.z = Math.PI / 2;
        wheel.position.set(Math.cos(a) * 0.44, 0.045, Math.sin(a) * 0.44);
        chair.add(spoke, wheel);
      }

      // Plush tufted seat cushion (top surface = 0.52 + 0.11 = 0.63)
      const seatBase = new THREE.Mesh(new THREE.BoxGeometry(1.16, 0.06, 1.02), darkMat);
      seatBase.position.y = 0.44;
      const chairSeat = new THREE.Mesh(new THREE.BoxGeometry(1.14, 0.16, 0.98), roofTintMat);
      chairSeat.position.y = 0.55;
      chairSeat.castShadow = true;
      chairSeat.receiveShadow = true;
      chair.add(seatBase, chairSeat);

      // High tufted executive backrest + lumbar bolster + gold-trimmed headrest pillow
      const chairBack = new THREE.Mesh(new THREE.BoxGeometry(1.1, 1.12, 0.18), roofTintMat);
      chairBack.position.set(0, 1.12, 0.44);
      chairBack.rotation.x = 0.06;
      chairBack.castShadow = true;
      const headrest = new THREE.Mesh(new THREE.CapsuleGeometry(0.11, 0.52, 6, 10), trimMat);
      headrest.rotation.z = Math.PI / 2;
      headrest.position.set(0, 1.54, 0.36);
      const lumbar = new THREE.Mesh(new THREE.CapsuleGeometry(0.08, 0.64, 6, 10), accentMat);
      lumbar.rotation.z = Math.PI / 2;
      lumbar.position.set(0, 0.84, 0.34);
      chair.add(chairBack, headrest, lumbar);

      // Padded armrests on both sides
      for (const sx of [-0.56, 0.56]) {
        const post = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.3, 0.08), darkMat);
        post.position.set(sx, 0.68, 0.04);
        const padArm = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.065, 0.64), darkMat);
        padArm.position.set(sx, 0.84, 0.08);
        chair.add(post, padArm);
      }

      hobbyActorPos.set(hx, 0.63, hz + 0.82);
      hobbyActorYaw = Math.PI;
      hobbyIsSeated = true;
      customHobbySpots = [
        {
          pos: new THREE.Vector3(hx, 0.63, hz + 0.82),
          standPos: new THREE.Vector3(hx, 0, hz + 1.65),
          yaw: Math.PI,
          isSeated: true,
          anim: 'mulledWine',
          actionZh: spec.hobbyActionZh,
          actionEn: spec.hobbyActionEn,
          statusZh: spec.hobbyStatusZh,
          statusEn: spec.hobbyStatusEn,
        },
      ];
      break;
    }

    // =========================================================================
    // 2. GREENHOUSE (木咀兔花房小屋) — Open Botanical Potting Rack, Painting Easel & Wildflowers
    // =========================================================================
    case 'greenhouse': {
      // Multi-tier open wooden botanical plant stand with lattice back & hanging bar
      const rack = new THREE.Group();
      rack.position.set(-0.22, 0, -0.58);
      hobbyGroup.add(rack);

      for (const sx of [-0.88, 0.88]) {
        for (const sz of [-0.22, 0.22]) {
          const post = new THREE.Mesh(new THREE.BoxGeometry(0.06, 1.82, 0.06), woodMat);
          post.position.set(sx, 0.91, sz);
          post.castShadow = true;
          rack.add(post);
        }
      }
      // 3 open wooden slatted shelves
      for (const sy of [0.28, 0.86, 1.44]) {
        const shelf = new THREE.Mesh(new THREE.BoxGeometry(1.82, 0.045, 0.5), woodMat);
        shelf.position.y = sy;
        shelf.castShadow = true;
        shelf.receiveShadow = true;
        rack.add(shelf);
      }
      // Top cross-bar with 2 tiny hanging ivy planters
      const topBar = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 1.86, 8), darkWoodMat);
      topBar.rotation.z = Math.PI / 2;
      topBar.position.set(0, 1.82, 0);
      rack.add(topBar);

      // Detailed wildflowers & potted plants arranged across shelves!
      const topFlowers = ['#ff9db6', '#ffe078', '#89c4eb', '#c9a6f0'];
      topFlowers.forEach((col, i) => {
        const plant = buildDetailedPottedPlant({
          potColor: i % 2 === 0 ? '#cf7b52' : '#f4e6d2',
          leafColor: '#569c5b',
          flowerColor: col,
          scale: 0.72,
        });
        plant.position.set(-0.66 + i * 0.44, 1.46, 0);
        rack.add(plant);
      });

      // Middle shelf: Vintage metal watering can + open pressed-flower scrapbook + herb pot
      const canGroup = new THREE.Group();
      canGroup.position.set(-0.55, 0.88, 0.02);
      const canMat = new THREE.MeshStandardMaterial({
        color: '#7da8b8',
        metalness: 0.45,
        roughness: 0.35,
      });
      const canBody = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.13, 0.22, 12), canMat);
      canBody.position.y = 0.11;
      const canSpout = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.026, 0.24, 8), canMat);
      canSpout.position.set(0.16, 0.15, 0);
      canSpout.rotation.z = -0.78;
      const canRose = new THREE.Mesh(new THREE.ConeGeometry(0.042, 0.045, 10), goldMat);
      canRose.position.set(0.25, 0.22, 0);
      canRose.rotation.z = 0.82;
      const canHandle = new THREE.Mesh(
        new THREE.TorusGeometry(0.085, 0.012, 6, 12, Math.PI * 1.2),
        canMat
      );
      canHandle.position.set(-0.1, 0.12, 0);
      canHandle.rotation.z = Math.PI * 0.45;
      canGroup.add(canBody, canSpout, canRose, canHandle);
      rack.add(canGroup);

      // Open botanical pressed-flower book on middle shelf
      const bookTex = createCanvasTex(256, 160, (ctx, w, h) => {
        ctx.fillStyle = '#fdf7e7';
        ctx.fillRect(0, 0, w, h);
        ctx.strokeStyle = '#c8b698';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(w / 2, 0);
        ctx.lineTo(w / 2, h);
        ctx.stroke();
        // Pressed blue & pink flowers
        ctx.fillStyle = '#7bb0de';
        for (let i = 0; i < 5; i++) {
          const a = (i / 5) * Math.PI * 2;
          ctx.beginPath();
          ctx.arc(64 + Math.cos(a) * 16, 78 + Math.sin(a) * 16, 10, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.fillStyle = '#ffdf78';
        ctx.beginPath();
        ctx.arc(64, 78, 8, 0, Math.PI * 2);
        ctx.fill();
        // Notes lines on right page
        ctx.fillStyle = '#8b7a68';
        for (let y = 38; y <= 122; y += 18) ctx.fillRect(146, y, 88, 4);
      });
      const openBook = new THREE.Mesh(
        new THREE.BoxGeometry(0.42, 0.03, 0.28),
        new THREE.MeshStandardMaterial({ map: bookTex, roughness: 0.85 })
      );
      openBook.position.set(0.05, 0.9, 0.04);
      openBook.rotation.y = 0.08;
      rack.add(openBook);

      const herbPot = buildDetailedPottedPlant({
        potColor: '#e6d8c3',
        leafColor: '#69ad6d',
        flowerColor: '#fff2a6',
        scale: 0.65,
      });
      herbPot.position.set(0.6, 0.88, 0);
      rack.add(herbPot);

      // Lower shelf: ceramic pots & seed packets
      for (let i = 0; i < 3; i++) {
        const sparePot = new THREE.Mesh(
          new THREE.CylinderGeometry(0.095, 0.07, 0.16, 10),
          new THREE.MeshStandardMaterial({ color: '#c87752', roughness: 0.82 })
        );
        sparePot.position.set(-0.52 + i * 0.28, 0.38, 0);
        rack.add(sparePot);
      }

      // Wooden A-frame artist easel beside the plant stand with meadow watercolor painting!
      const easel = new THREE.Group();
      easel.position.set(1.05, 0, -0.35);
      easel.rotation.y = -0.38;
      hobbyGroup.add(easel);

      for (const sx of [-0.26, 0.26]) {
        const leg = new THREE.Mesh(new THREE.BoxGeometry(0.045, 1.55, 0.045), woodMat);
        leg.position.set(sx, 0.75, 0.08);
        leg.rotation.z = sx * 0.34;
        leg.rotation.x = -0.14;
        easel.add(leg);
      }
      const backLeg = new THREE.Mesh(new THREE.BoxGeometry(0.045, 1.5, 0.045), woodMat);
      backLeg.position.set(0, 0.72, -0.22);
      backLeg.rotation.x = 0.26;
      const ledge = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.045, 0.1), woodMat);
      ledge.position.set(0, 0.76, 0.14);
      easel.add(backLeg, ledge);

      const paintingTex = createCanvasTex(256, 200, (ctx, w, h) => {
        const sky = ctx.createLinearGradient(0, 0, 0, h);
        sky.addColorStop(0, '#9bd0f5');
        sky.addColorStop(0.55, '#eaf5ff');
        sky.addColorStop(0.56, '#9cd489');
        sky.addColorStop(1, '#75b566');
        ctx.fillStyle = sky;
        ctx.fillRect(0, 0, w, h);
        // Fluffy cloud + wildflower dots
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(105, 52, 22, 0, Math.PI * 2);
        ctx.arc(130, 48, 26, 0, Math.PI * 2);
        ctx.arc(154, 54, 20, 0, Math.PI * 2);
        ctx.fill();
        const cols = ['#ff9bb8', '#ffe478', '#89c4eb', '#ffffff'];
        for (let i = 0; i < 24; i++) {
          ctx.fillStyle = cols[i % cols.length];
          ctx.beginPath();
          ctx.arc(18 + ((i * 37) % 220), 122 + ((i * 29) % 66), 5, 0, Math.PI * 2);
          ctx.fill();
        }
      });
      const canvasFrame = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.54, 0.04), trimMat);
      canvasFrame.position.set(0, 1.05, 0.08);
      canvasFrame.rotation.x = -0.14;
      const canvasArt = new THREE.Mesh(
        new THREE.PlaneGeometry(0.6, 0.46),
        new THREE.MeshStandardMaterial({ map: paintingTex, roughness: 0.72 })
      );
      canvasArt.position.set(0, 1.05, 0.105);
      canvasArt.rotation.x = -0.14;
      easel.add(canvasFrame, canvasArt);

      // Detailed botanical floor cushion (top y = 0.22!)
      const cushion = buildDetailedFloorCushion(0.56, 0.22, accentMat, trimMat);
      cushion.position.set(0, 0, 0.85);
      hobbyGroup.add(cushion);

      hobbyActorPos.set(hx, 0.22, hz + 0.85);
      hobbyActorYaw = Math.PI;
      hobbyIsSeated = true;
      break;
    }

    // =========================================================================
    // 3. SLEEPY CLOUD (訓覺兔雲朵睡屋) — Marshmallow Pillow Nest + Orbiting Starry Nightlight
    // =========================================================================
    case 'sleepyCloud': {
      const cloudMat = createFabricMaterial({ color: '#ffffff', roughness: 0.92, sheen: 0.4 });
      const pastelBlueMat = createFabricMaterial({ color: '#bfd8f5', roughness: 0.9 });
      const starGoldMat = new THREE.MeshStandardMaterial({
        color: '#ffe685',
        emissive: '#ffd257',
        emissiveIntensity: 0.65,
        roughness: 0.35,
      });

      // Soft quilted circular marshmallow mat base
      const matBase = new THREE.Mesh(
        new THREE.CylinderGeometry(1.06, 1.12, 0.1, 24),
        pastelBlueMat
      );
      matBase.position.set(0, 0.05, 0.15);
      matBase.receiveShadow = true;
      hobbyGroup.add(matBase);

      // Sculpted multi-lobe marshmallow cloud pillow ring
      for (let i = 0; i < 6; i++) {
        const ang = (i / 6) * Math.PI * 2;
        const pGroup = new THREE.Group();
        pGroup.position.set(Math.cos(ang) * 0.56, 0.24, 0.15 + Math.sin(ang) * 0.48);
        pGroup.rotation.y = -ang;
        const mainPuff = new THREE.Mesh(new THREE.SphereGeometry(0.36, 12, 10), cloudMat);
        mainPuff.scale.set(1.25, 0.64, 1.0);
        mainPuff.castShadow = true;
        const sideL = new THREE.Mesh(new THREE.SphereGeometry(0.22, 10, 8), cloudMat);
        sideL.position.set(-0.28, -0.04, 0.04);
        const sideR = new THREE.Mesh(new THREE.SphereGeometry(0.22, 10, 8), cloudMat);
        sideR.position.set(0.28, -0.04, -0.04);
        pGroup.add(mainPuff, sideL, sideR);
        hobbyGroup.add(pGroup);
      }

      // Cozy folded sky-blue fleece blanket & crescent moon plush pillow inside the nest
      const foldedBlanket = new THREE.Mesh(
        new THREE.CapsuleGeometry(0.16, 0.58, 8, 12),
        roofTintMat
      );
      foldedBlanket.rotation.z = Math.PI / 2;
      foldedBlanket.rotation.y = 0.35;
      foldedBlanket.position.set(-0.1, 0.22, 0.12);
      hobbyGroup.add(foldedBlanket);

      const moonPlush = new THREE.Mesh(
        new THREE.TorusGeometry(0.2, 0.075, 10, 18, Math.PI * 1.25),
        starGoldMat
      );
      moonPlush.position.set(0.18, 0.38, -0.18);
      moonPlush.rotation.x = -0.7;
      moonPlush.rotation.z = 0.5;
      hobbyGroup.add(moonPlush);

      // Detailed Starry Projector Nightlight Dome on wooden pedestal + gently orbiting stars!
      const nlGroup = new THREE.Group();
      nlGroup.position.set(1.02, 0, -0.78);
      hobbyGroup.add(nlGroup);

      const nlStand = buildDetailedTable({
        width: 0.62,
        height: 0.42,
        depth: 0.56,
        topMat: trimMat,
        frameMat: accentMat,
        knobMat: goldMat,
        legRadiusTop: 0.028,
        legRadiusBot: 0.02,
      });
      nlGroup.add(nlStand);

      const domeBase = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.25, 0.09, 16), goldMat);
      domeBase.position.y = 0.465;
      const domeGlass = new THREE.Mesh(
        new THREE.SphereGeometry(0.21, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.65),
        new THREE.MeshStandardMaterial({
          color: '#fff6cc',
          emissive: '#ffda6b',
          emissiveIntensity: 0.95,
          roughness: 0.18,
        })
      );
      domeGlass.position.y = 0.5;
      const brassRing = new THREE.Mesh(new THREE.TorusGeometry(0.215, 0.014, 8, 20), goldMat);
      brassRing.rotation.x = Math.PI / 2;
      brassRing.position.y = 0.51;
      nlGroup.add(domeBase, domeGlass, brassRing);

      // Gently orbiting floating golden stars & mini crescent moon above nightlight
      const orbiter = new THREE.Group();
      orbiter.position.set(0, 0.92, 0);
      orbiter.userData.dynamicMatrix = true;
      for (let i = 0; i < 4; i++) {
        const a = (i / 4) * Math.PI * 2;
        const star = new THREE.Mesh(new THREE.OctahedronGeometry(0.055, 0), starGoldMat);
        star.position.set(Math.cos(a) * 0.28, Math.sin(a * 2) * 0.06, Math.sin(a) * 0.28);
        orbiter.add(star);
      }
      nlGroup.add(orbiter);
      animatedOrbiters.push(orbiter);

      hobbyActorPos.set(hx, 0.52, hz + 0.85);
      hobbyActorYaw = 0;
      hobbyIsSeated = false;
      break;
    }

    // =========================================================================
    // 4. FLORAL ATELIER (花裙兔復古花坊) — Vintage Sewing Table, Dressmaker Mannequin & Arched Gold Mirror
    // =========================================================================
    case 'floralAtelier': {
      // Turned-leg vintage sewing table with drawers + lace table runner
      const sewTable = buildDetailedTable({
        width: 1.58,
        height: 0.76,
        depth: 0.78,
        topMat: woodMat,
        frameMat: darkWoodMat,
        knobMat: goldMat,
        drawers: 2,
      });
      sewTable.position.set(-0.22, 0, -0.42);
      hobbyGroup.add(sewTable);

      // Draped patterned fabric runner on table
      const runner = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.014, 0.82), accentMat);
      runner.position.set(-0.22, 0.768, -0.42);
      hobbyGroup.add(runner);

      // Antique black-and-gold sewing machine on left side of table!
      const sewM = new THREE.Group();
      sewM.position.set(-0.56, 0.76, -0.42);
      hobbyGroup.add(sewM);
      const smBase = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.05, 0.24), darkMat);
      smBase.position.y = 0.025;
      const smPillar = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.055, 0.22, 10), darkMat);
      smPillar.position.set(0.15, 0.14, 0);
      const smArm = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.042, 0.34, 10), darkMat);
      smArm.rotation.z = Math.PI / 2;
      smArm.position.set(0, 0.24, 0);
      const smHead = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.028, 0.15, 10), darkMat);
      smHead.position.set(-0.15, 0.18, 0);
      const smNeedle = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.004, 0.08, 6), chromeMat);
      smNeedle.position.set(-0.15, 0.08, 0);
      const smWheel = new THREE.Mesh(new THREE.TorusGeometry(0.068, 0.014, 8, 16), goldMat);
      smWheel.rotation.y = Math.PI / 2;
      smWheel.position.set(0.22, 0.22, 0);
      const smSpool = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 0.06, 10), roofTintMat);
      smSpool.position.set(0.12, 0.31, 0);
      sewM.add(smBase, smPillar, smArm, smHead, smNeedle, smWheel, smSpool);

      // Rolled autumn-floral fabric bolts + pincushion + thread spools on right side of table
      const boltCols = ['#c95b48', '#f2d399', '#7d9e7a'];
      boltCols.forEach((col, i) => {
        const bolt = new THREE.Mesh(
          new THREE.CylinderGeometry(0.055, 0.055, 0.32, 12),
          new THREE.MeshStandardMaterial({ color: col, roughness: 0.85 })
        );
        bolt.rotation.x = Math.PI / 2;
        bolt.position.set(0.16 + i * 0.11, 0.82 + (i === 1 ? 0.07 : 0), -0.44);
        hobbyGroup.add(bolt);
      });
      const pinCushion = new THREE.Mesh(
        new THREE.SphereGeometry(0.055, 10, 8),
        new THREE.MeshStandardMaterial({ color: '#d44545', roughness: 0.88 })
      );
      pinCushion.scale.set(1.1, 0.72, 1.1);
      pinCushion.position.set(-0.08, 0.8, -0.2);
      hobbyGroup.add(pinCushion);

      // Sculpted Dressmaker Mannequin on turned tripod stand with tiered vintage dress!
      const manq = new THREE.Group();
      manq.position.set(1.08, 0, -0.42);
      hobbyGroup.add(manq);
      // Tripod wooden base
      for (let i = 0; i < 3; i++) {
        const a = (i / 3) * Math.PI * 2;
        const foot = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.045, 0.05), darkWoodMat);
        foot.position.set(Math.cos(a) * 0.14, 0.04, Math.sin(a) * 0.14);
        foot.rotation.y = -a;
        manq.add(foot);
      }
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.042, 0.72, 10), darkWoodMat);
      pole.position.y = 0.36;
      const skirtLower = new THREE.Mesh(new THREE.ConeGeometry(0.42, 0.62, 18), roofTintMat);
      skirtLower.position.y = 0.82;
      skirtLower.castShadow = true;
      const laceHem = new THREE.Mesh(new THREE.TorusGeometry(0.41, 0.025, 8, 20), sheetMat);
      laceHem.rotation.x = Math.PI / 2;
      laceHem.position.y = 0.52;
      const waistRibbon = new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.026, 8, 18), trimMat);
      waistRibbon.rotation.x = Math.PI / 2;
      waistRibbon.position.y = 1.09;
      const bodice = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.16, 0.36, 14), accentMat);
      bodice.position.y = 1.28;
      const collar = new THREE.Mesh(new THREE.TorusGeometry(0.12, 0.024, 8, 16), sheetMat);
      collar.rotation.x = Math.PI / 2;
      collar.position.y = 1.46;
      const neckKnob = new THREE.Mesh(new THREE.SphereGeometry(0.055, 10, 8), goldMat);
      neckKnob.position.y = 1.56;
      manq.add(pole, skirtLower, laceHem, waistRibbon, bodice, collar, neckKnob);

      // Ornate arched gilded standing full-length mirror behind table
      const mirrorGrp = new THREE.Group();
      mirrorGrp.position.set(-0.22, 0, -1.04);
      hobbyGroup.add(mirrorGrp);

      // Floor-resting gilded plinth feet so the mirror stands solidly on the floor
      for (const sx of [-0.36, 0.36]) {
        const mFoot = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.14, 0.28), goldMat);
        mFoot.position.set(sx, 0.07, 0);
        mirrorGrp.add(mFoot);
      }
      const mBack = new THREE.Mesh(new THREE.BoxGeometry(0.94, 1.88, 0.08), goldMat);
      mBack.position.y = 1.06;
      const mArch = new THREE.Mesh(new THREE.CylinderGeometry(0.47, 0.47, 0.08, 18), goldMat);
      mArch.rotation.x = Math.PI / 2;
      mArch.position.y = 1.98;
      const mGlassMat = new THREE.MeshStandardMaterial({
        color: '#e8f4fc',
        metalness: 0.78,
        roughness: 0.1,
      });
      const mGlass = new THREE.Mesh(new THREE.PlaneGeometry(0.76, 1.72), mGlassMat);
      mGlass.position.set(0, 1.08, 0.045);
      const mGlassTop = new THREE.Mesh(new THREE.CircleGeometry(0.38, 18), mGlassMat);
      mGlassTop.position.set(0, 1.94, 0.045);
      // Dried floral accents crowning the mirror arch
      for (let i = -2; i <= 2; i++) {
        const fl = new THREE.Mesh(
          new THREE.SphereGeometry(0.055, 8, 8),
          new THREE.MeshStandardMaterial({
            color: i % 2 === 0 ? '#e49f8a' : '#f2d399',
            roughness: 0.75,
          })
        );
        fl.position.set(i * 0.14, 2.38 - Math.abs(i) * 0.05, 0.06);
        mirrorGrp.add(fl);
      }
      mirrorGrp.add(mBack, mArch, mGlass, mGlassTop);

      hobbyActorPos.set(hx, 0, hz + 0.95);
      hobbyActorYaw = Math.PI;
      hobbyIsSeated = false;
      break;
    }

    // =========================================================================
    // 5. SPOTLESS COTTAGE (白雪雪潔淨小屋) — Pearl Hollywood Vanity, Perfume & Lavender Mist
    // =========================================================================
    case 'spotlessCottage': {
      // French-style ivory vanity desk with fluted legs & 3 drawers with crystal knobs
      const vanity = buildDetailedTable({
        width: 1.88,
        height: 0.76,
        depth: 0.74,
        topMat: sheetMat,
        frameMat: trimMat,
        knobMat: goldMat,
        drawers: 3,
      });
      vanity.position.set(0, 0, -0.45);
      hobbyGroup.add(vanity);

      // Hollywood round mirror on ornate gold easel stand with 12 glowing vanity bulbs!
      const mirrorGrp = new THREE.Group();
      mirrorGrp.position.set(0, 1.4, -0.72);
      hobbyGroup.add(mirrorGrp);

      const mStand = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.24, 0.06), goldMat);
      mStand.position.y = -0.54;
      const mDisc = new THREE.Mesh(
        new THREE.CircleGeometry(0.56, 24),
        new THREE.MeshStandardMaterial({ color: '#eef7ff', metalness: 0.76, roughness: 0.1 })
      );
      const mBack = new THREE.Mesh(new THREE.CylinderGeometry(0.6, 0.6, 0.05, 24), sheetMat);
      mBack.rotation.x = Math.PI / 2;
      mBack.position.z = -0.03;
      const mRing = new THREE.Mesh(new THREE.TorusGeometry(0.58, 0.038, 10, 28), goldMat);
      mirrorGrp.add(mStand, mBack, mDisc, mRing);

      const bulbMat = new THREE.MeshStandardMaterial({
        color: '#fffdf2',
        emissive: '#ffe9b0',
        emissiveIntensity: 1.15,
        roughness: 0.15,
      });
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * Math.PI * 2;
        const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.038, 8, 8), bulbMat);
        bulb.position.set(Math.cos(a) * 0.58, Math.sin(a) * 0.58, 0.04);
        mirrorGrp.add(bulb);
      }

      // Grooming accessories on top of vanity: lavender mist bottle, perfume atomizer, hairbrush, pearl tray!
      const perfume = new THREE.Group();
      perfume.position.set(-0.58, 0.76, -0.4);
      const pBottle = new THREE.Mesh(
        new THREE.OctahedronGeometry(0.085, 0),
        new THREE.MeshStandardMaterial({
          color: '#e0c6f0',
          transparent: true,
          opacity: 0.78,
          roughness: 0.15,
        })
      );
      pBottle.position.y = 0.08;
      const pCap = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.03, 0.05, 8), goldMat);
      pCap.position.y = 0.17;
      const pBulb = new THREE.Mesh(new THREE.SphereGeometry(0.038, 8, 8), roofTintMat);
      pBulb.position.set(-0.07, 0.16, 0);
      perfume.add(pBottle, pCap, pBulb);
      hobbyGroup.add(perfume);

      // Lavender fur mist spray bottle
      const spray = new THREE.Mesh(
        new THREE.CylinderGeometry(0.042, 0.046, 0.2, 10),
        new THREE.MeshStandardMaterial({ color: '#c4a6d8', roughness: 0.35 })
      );
      spray.position.set(-0.36, 0.86, -0.48);
      const sprayNozzle = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.035, 0.03), sheetMat);
      sprayNozzle.position.set(-0.35, 0.98, -0.48);
      hobbyGroup.add(spray, sprayNozzle);

      // Rose-gold grooming hairbrush + gold jewelry tray with tiny pearls
      const brushPad = new THREE.Mesh(new THREE.SphereGeometry(0.065, 10, 8), roofTintMat);
      brushPad.scale.set(0.85, 0.32, 1.35);
      brushPad.position.set(0.38, 0.78, -0.34);
      const brushHandle = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.018, 0.15, 8), goldMat);
      brushHandle.rotation.x = Math.PI / 2;
      brushHandle.position.set(0.38, 0.78, -0.2);
      hobbyGroup.add(brushPad, brushHandle);

      const tray = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.12, 0.018, 16), goldMat);
      tray.position.set(0.64, 0.77, -0.45);
      hobbyGroup.add(tray);
      for (let i = 0; i < 5; i++) {
        const a = (i / 5) * Math.PI * 2;
        const pearl = new THREE.Mesh(
          new THREE.SphereGeometry(0.02, 8, 8),
          new THREE.MeshStandardMaterial({ color: '#fffdf9', metalness: 0.2, roughness: 0.2 })
        );
        pearl.position.set(0.64 + Math.cos(a) * 0.055, 0.79, -0.45 + Math.sin(a) * 0.055);
        hobbyGroup.add(pearl);
      }

      // Tufted velvet vanity stool with gold legs (exact seat top y = 0.45!)
      const stool = buildDetailedStool({
        seatRadius: 0.36,
        seatHeight: 0.45,
        cushionMat: accentMat,
        legMat: goldMat,
        trimMat: sheetMat,
      });
      stool.position.set(0, 0, 0.75);
      hobbyGroup.add(stool);

      hobbyActorPos.set(hx, 0.45, hz + 0.75);
      hobbyActorYaw = Math.PI;
      hobbyIsSeated = true;
      break;
    }

    // =========================================================================
    // 6. DAISY CABIN (蠢蠢藍花小屋) — Low Chabudai Table, Glass Carrot-Biscuit Jar, Doodles & Daisies
    // =========================================================================
    case 'daisyCabin': {
      // Cozy low oak chabudai table with splayed legs
      const lowTable = buildDetailedTable({
        width: 1.78,
        height: 0.48,
        depth: 1.0,
        topMat: woodMat,
        frameMat: darkWoodMat,
        knobMat: goldMat,
        splayed: true,
      });
      lowTable.position.set(0, 0, -0.2);
      hobbyGroup.add(lowTable);

      // Transparent glass cookie jar packed with visible orange carrot biscuits!
      const jarGrp = new THREE.Group();
      jarGrp.position.set(-0.42, 0.48, -0.24);
      hobbyGroup.add(jarGrp);
      const jarGlass = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.2, 0.34, 16), glassMat);
      jarGlass.position.y = 0.17;
      const jarLid = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.19, 0.045, 16), woodMat);
      jarLid.position.y = 0.36;
      const lidKnob = new THREE.Mesh(new THREE.SphereGeometry(0.036, 8, 8), goldMat);
      lidKnob.position.y = 0.405;
      jarGrp.add(jarGlass, jarLid, lidKnob);
      // Visible orange carrot cookies piled inside!
      const cookieMat = new THREE.MeshStandardMaterial({ color: '#ee8e42', roughness: 0.75 });
      for (let i = 0; i < 8; i++) {
        const a = i * 1.4;
        const cookie = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.024, 10), cookieMat);
        cookie.position.set(Math.cos(a) * 0.075, 0.05 + i * 0.032, Math.sin(a) * 0.075);
        cookie.rotation.set(0.35 * (i % 2), a, 0.25);
        jarGrp.add(cookie);
      }

      // Ceramic snack plate with 2 carrot biscuits right beside the jar
      const plate = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.13, 0.02, 16), sheetMat);
      plate.position.set(-0.02, 0.49, 0.08);
      hobbyGroup.add(plate);
      for (const ox of [-0.05, 0.055]) {
        const ck = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.052, 0.022, 10), cookieMat);
        ck.position.set(-0.02 + ox, 0.51, 0.08 + ox * 0.4);
        hobbyGroup.add(ck);
      }

      // Open doodle pad & handwritten Cantonese sticky notes ("唔好唔記得…") + pencil cup!
      const noteTex = createCanvasTex(256, 200, (ctx, w, h) => {
        ctx.fillStyle = '#fff59d';
        ctx.fillRect(0, 0, w, h);
        ctx.strokeStyle = '#e0c760';
        ctx.lineWidth = 4;
        ctx.strokeRect(8, 8, w - 16, h - 16);
        ctx.fillStyle = '#4a3d33';
        ctx.font = 'bold 28px "Noto Sans TC", sans-serif';
        ctx.fillText('備忘錄 📝', 22, 46);
        ctx.font = 'bold 22px "Noto Sans TC", sans-serif';
        ctx.fillText('1. 唔好唔記得...', 22, 92);
        ctx.fillText('2. 買紅蘿蔔餅 🥕', 22, 134);
        ctx.fillText('3. ??? (唔記得)', 22, 172);
      });
      const notePad = new THREE.Mesh(
        new THREE.BoxGeometry(0.46, 0.024, 0.36),
        new THREE.MeshStandardMaterial({ map: noteTex, roughness: 0.88 })
      );
      notePad.position.set(0.36, 0.494, -0.08);
      notePad.rotation.y = -0.14;
      hobbyGroup.add(notePad);

      // Pencils in ceramic mug + blue daisy flower vase!
      const penCup = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.052, 0.14, 12), roofTintMat);
      penCup.position.set(0.68, 0.55, -0.35);
      hobbyGroup.add(penCup);
      const penCols = ['#ff6b6b', '#4d96ff', '#ffd93d'];
      penCols.forEach((col, i) => {
        const pen = new THREE.Mesh(
          new THREE.CylinderGeometry(0.009, 0.009, 0.22, 6),
          new THREE.MeshStandardMaterial({ color: col, roughness: 0.6 })
        );
        pen.position.set(0.66 + i * 0.02, 0.62, -0.35);
        pen.rotation.z = (i - 1) * 0.22;
        hobbyGroup.add(pen);
      });

      const daisyPot = buildDetailedPottedPlant({
        potColor: '#fffaf4',
        leafColor: '#569c5b',
        flowerColor: '#7bb5e8',
        scale: 0.58,
      });
      daisyPot.position.set(0.18, 0.48, -0.44);
      hobbyGroup.add(daisyPot);

      // Plump quilted floor cushion (exact top y = 0.18!)
      const cushion = buildDetailedFloorCushion(0.54, 0.18, roofTintMat, trimMat);
      cushion.position.set(0, 0, 0.88);
      hobbyGroup.add(cushion);

      hobbyActorPos.set(hx, 0.18, hz + 0.88);
      hobbyActorYaw = Math.PI;
      hobbyIsSeated = true;
      break;
    }

    // =========================================================================
    // 7. MINI BUNGALOW (吊頸兔迷你村長屋) — Mini Chief Command Desk, Kingdom Map, Laptop & Trophy
    // =========================================================================
    case 'miniBungalow': {
      const desk = buildDetailedTable({
        width: 1.78,
        height: 0.62,
        depth: 0.92,
        topMat: woodMat,
        frameMat: darkWoodMat,
        knobMat: goldMat,
        drawers: 2,
      });
      desk.position.set(0, 0, -0.35);
      hobbyGroup.add(desk);

      // Detailed Rabbit Kingdom village planning map with 3D red pushpins!
      const mapTex = createCanvasTex(256, 176, (ctx, w, h) => {
        ctx.fillStyle = '#f5ead0';
        ctx.fillRect(0, 0, w, h);
        ctx.fillStyle = '#cbe4b6';
        ctx.beginPath();
        ctx.arc(w / 2, h / 2, 68, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#d5c6a8';
        ctx.lineWidth = 8;
        ctx.beginPath();
        ctx.arc(w / 2, h / 2, 56, 0, Math.PI * 2);
        ctx.stroke();
        ctx.fillStyle = '#7fc2e6';
        ctx.beginPath();
        ctx.ellipse(w / 2 - 22, h / 2 - 18, 16, 11, 0.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#8b6a48';
        ctx.lineWidth = 4;
        ctx.strokeRect(6, 6, w - 12, h - 12);
      });
      const mapSheet = new THREE.Mesh(
        new THREE.BoxGeometry(0.88, 0.014, 0.6),
        new THREE.MeshStandardMaterial({ map: mapTex, roughness: 0.85 })
      );
      mapSheet.position.set(-0.22, 0.628, -0.32);
      hobbyGroup.add(mapSheet);
      // Tiny red 3D pushpins marking landmarks on the map
      const pinMat = new THREE.MeshStandardMaterial({ color: '#e04545', roughness: 0.4 });
      for (const [px, pz] of [
        [-0.36, -0.4],
        [-0.12, -0.24],
        [-0.02, -0.46],
      ]) {
        const pinStem = new THREE.Mesh(new THREE.CylinderGeometry(0.005, 0.005, 0.05, 6), chromeMat);
        pinStem.position.set(px, 0.655, pz);
        const pinHead = new THREE.Mesh(new THREE.SphereGeometry(0.022, 8, 8), pinMat);
        pinHead.position.set(px, 0.682, pz);
        hobbyGroup.add(pinStem, pinHead);
      }

      // Open hinged mini laptop showing Rabbit Kingdom OS!
      const laptop = buildDetailedLaptop({
        chassisColor: '#cfd5e6',
        screenTheme: 'chief',
        accentHex: spec.roofColor,
        scale: 1.0,
      });
      laptop.position.set(0.46, 0.62, -0.38);
      laptop.rotation.y = -0.22;
      hobbyGroup.add(laptop);

      // Sculpted Golden Village Chief Trophy Cup (pedestal, stem, flared cup, twin handles)
      const trophy = new THREE.Group();
      trophy.position.set(-0.74, 0.62, -0.58);
      hobbyGroup.add(trophy);
      const tBase = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.06, 0.18), darkWoodMat);
      tBase.position.y = 0.03;
      const tStem = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.045, 0.12, 10), goldMat);
      tStem.position.y = 0.12;
      const tCup = new THREE.Mesh(new THREE.CylinderGeometry(0.105, 0.048, 0.16, 14), goldMat);
      tCup.position.y = 0.25;
      for (const side of [-1, 1]) {
        const earH = new THREE.Mesh(new THREE.TorusGeometry(0.045, 0.012, 6, 12), goldMat);
        earH.position.set(side * 0.1, 0.26, 0);
        trophy.add(earH);
      }
      trophy.add(tBase, tStem, tCup);

      // Mini red seal stamp & Village Chief desk flag
      const flagPole = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.01, 0.34, 8), goldMat);
      flagPole.position.set(0.75, 0.79, -0.64);
      const flagCloth = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.11, 0.01), roofTintMat);
      flagCloth.position.set(0.66, 0.9, -0.64);
      hobbyGroup.add(flagPole, flagCloth);

      // Elevated chief booster chair (exact seat surface top y = 0.38!)
      const boosterChair = buildDetailedStool({
        seatRadius: 0.38,
        seatHeight: 0.38,
        cushionMat: roofTintMat,
        legMat: woodMat,
        trimMat: goldMat,
        withBackrest: true,
      });
      boosterChair.position.set(0, 0, 0.75);
      hobbyGroup.add(boosterChair);

      hobbyActorPos.set(hx, 0.38, hz + 0.75);
      hobbyActorYaw = Math.PI;
      hobbyIsSeated = true;
      break;
    }

    // =========================================================================
    // 8. BUNNY BAKERY (大B 2號粉紅兔耳甜品屋) — Patisserie Oven, Mixing Bowl, Rolling Pin & Strawberry Cake
    // =========================================================================
    case 'bunnyBakery': {
      const counter = new THREE.Group();
      counter.position.set(0, 0, -0.45);
      hobbyGroup.add(counter);

      // Pastel-pink patisserie cabinet base + white marble countertop slab
      const base = new THREE.Mesh(new THREE.BoxGeometry(2.08, 0.78, 0.86), accentMat);
      base.position.y = 0.39;
      base.castShadow = true;
      base.receiveShadow = true;
      const marbleTop = new THREE.Mesh(new THREE.BoxGeometry(2.16, 0.065, 0.92), sheetMat);
      marbleTop.position.y = 0.81;
      marbleTop.castShadow = true;
      marbleTop.receiveShadow = true;
      const backsplash = new THREE.Mesh(new THREE.BoxGeometry(2.14, 0.38, 0.06), sheetMat);
      backsplash.position.set(0, 1.03, -0.42);
      counter.add(base, marbleTop, backsplash);

      // Built-in Retro Pink Oven (left side) with glowing pie inside, handle & 4 temperature knobs!
      const ovenTrim = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.54, 0.04), sheetMat);
      ovenTrim.position.set(-0.46, 0.42, 0.43);
      const ovenGlass = new THREE.Mesh(
        new THREE.BoxGeometry(0.7, 0.38, 0.05),
        new THREE.MeshStandardMaterial({
          color: '#ffcf87',
          emissive: '#ff9c42',
          emissiveIntensity: 0.78,
          roughness: 0.2,
        })
      );
      ovenGlass.position.set(-0.46, 0.4, 0.44);
      const ovenHandle = new THREE.Mesh(
        new THREE.CylinderGeometry(0.016, 0.016, 0.56, 8),
        chromeMat
      );
      ovenHandle.rotation.z = Math.PI / 2;
      ovenHandle.position.set(-0.46, 0.62, 0.48);
      counter.add(ovenTrim, ovenGlass, ovenHandle);
      for (let k = 0; k < 4; k++) {
        const knob = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.028, 0.03, 10), goldMat);
        knob.rotation.x = Math.PI / 2;
        knob.position.set(-0.74 + k * 0.18, 0.73, 0.44);
        counter.add(knob);
      }

      // Right cabinet doors with brass knobs
      for (const cx of [0.28, 0.74]) {
        const door = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.62, 0.025), roofTintMat);
        door.position.set(cx, 0.4, 0.43);
        const pull = new THREE.Mesh(new THREE.SphereGeometry(0.022, 8, 8), goldMat);
        pull.position.set(cx + (cx < 0.5 ? 0.12 : -0.12), 0.44, 0.455);
        counter.add(door, pull);
      }

      // Mixing bowl + whisk + wooden rolling pin + cupcake tray on left countertop
      const bowl = new THREE.Mesh(
        new THREE.SphereGeometry(0.16, 14, 10, 0, Math.PI * 2, Math.PI * 0.45, Math.PI * 0.55),
        roofTintMat
      );
      bowl.position.set(-0.56, 1.0, 0.04);
      const batter = new THREE.Mesh(
        new THREE.CircleGeometry(0.145, 14),
        new THREE.MeshStandardMaterial({ color: '#fff0c4', roughness: 0.5 })
      );
      batter.rotation.x = -Math.PI / 2;
      batter.position.set(-0.56, 0.99, 0.04);
      const whisk = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.016, 0.24, 8), chromeMat);
      whisk.position.set(-0.52, 1.08, 0.04);
      whisk.rotation.z = -0.35;
      counter.add(bowl, batter, whisk);

      // Wooden rolling pin
      const roller = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.34, 10), woodMat);
      roller.rotation.z = Math.PI / 2;
      roller.rotation.y = 0.28;
      roller.position.set(-0.08, 0.875, 0.14);
      counter.add(roller);

      // Detailed 2-tier Strawberry Cream Cake on porcelain pedestal cake stand!
      const cakeGrp = new THREE.Group();
      cakeGrp.position.set(0.56, 0.84, 0.02);
      counter.add(cakeGrp);

      const standFoot = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.14, 0.12, 14), sheetMat);
      standFoot.position.y = 0.06;
      const standPlate = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.32, 0.028, 18), sheetMat);
      standPlate.position.y = 0.13;
      const tier1 = new THREE.Mesh(
        new THREE.CylinderGeometry(0.27, 0.28, 0.2, 18),
        new THREE.MeshStandardMaterial({ color: '#ffe8ef', roughness: 0.65 })
      );
      tier1.position.y = 0.24;
      tier1.castShadow = true;
      const tier2 = new THREE.Mesh(
        new THREE.CylinderGeometry(0.18, 0.19, 0.16, 16),
        new THREE.MeshStandardMaterial({ color: '#ffc2d4', roughness: 0.65 })
      );
      tier2.position.y = 0.42;
      cakeGrp.add(standFoot, standPlate, tier1, tier2);

      // Whipped cream rosettes + bright red strawberries on top!
      const creamMat = new THREE.MeshStandardMaterial({ color: '#fffdf9', roughness: 0.6 });
      const berryMat = new THREE.MeshStandardMaterial({ color: '#e33b52', roughness: 0.42 });
      const leafMat = new THREE.MeshStandardMaterial({ color: '#4d9c54', roughness: 0.7 });
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2;
        const puff = new THREE.Mesh(new THREE.SphereGeometry(0.036, 8, 8), creamMat);
        puff.position.set(Math.cos(a) * 0.24, 0.35, Math.sin(a) * 0.24);
        cakeGrp.add(puff);
      }
      for (let i = 0; i < 4; i++) {
        const a = (i / 4) * Math.PI * 2 + 0.3;
        const berry = new THREE.Mesh(new THREE.ConeGeometry(0.034, 0.06, 8), berryMat);
        berry.rotation.x = Math.PI;
        berry.position.set(Math.cos(a) * 0.09, 0.53, Math.sin(a) * 0.09);
        const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.01, 0.015, 6), leafMat);
        cap.position.set(Math.cos(a) * 0.09, 0.56, Math.sin(a) * 0.09);
        cakeGrp.add(berry, cap);
      }

      hobbyActorPos.set(hx, 0, hz + 0.78);
      hobbyActorYaw = Math.PI;
      hobbyIsSeated = false;
      break;
    }

    // =========================================================================
    // 9. FASHION STUDIO (Say my name 時裝總監館) — 3-Legged Ring-Light Tripod & Boutique Garment Rack
    // =========================================================================
    case 'fashionStudio': {
      // Professional 3-legged studio tripod with telescoping pole, phone mount & glowing LED ring-light!
      const triGrp = new THREE.Group();
      triGrp.position.set(-0.76, 0, -0.32);
      hobbyGroup.add(triGrp);

      for (let i = 0; i < 3; i++) {
        const a = (i / 3) * Math.PI * 2 + 0.25;
        const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.014, 0.78, 8), darkMat);
        leg.position.set(Math.cos(a) * 0.22, 0.35, Math.sin(a) * 0.22);
        leg.rotation.z = Math.cos(a) * 0.52;
        leg.rotation.x = -Math.sin(a) * 0.52;
        triGrp.add(leg);
      }
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.028, 1.38, 10), darkMat);
      pole.position.y = 0.76;
      const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.038, 0.08, 10), goldMat);
      collar.position.y = 1.05;
      const ringOuter = new THREE.Mesh(new THREE.TorusGeometry(0.38, 0.042, 10, 28), darkMat);
      ringOuter.position.set(0, 1.72, -0.02);
      const ringLight = new THREE.Mesh(
        new THREE.TorusGeometry(0.36, 0.034, 10, 28),
        new THREE.MeshStandardMaterial({
          color: '#ffffff',
          emissive: '#fff4e0',
          emissiveIntensity: 1.15,
        })
      );
      ringLight.position.set(0, 1.72, 0.015);
      // Smartphone holder in the center of the ring light!
      const phoneArm = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, 0.24, 6), darkMat);
      phoneArm.position.set(0, 1.48, 0);
      const phone = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.2, 0.018), darkMat);
      phone.position.set(0, 1.68, 0.01);
      const phoneScreen = new THREE.Mesh(
        new THREE.PlaneGeometry(0.092, 0.176),
        new THREE.MeshStandardMaterial({ color: '#c4e6ff', emissive: '#8cc9f5', emissiveIntensity: 0.7 })
      );
      phoneScreen.position.set(0, 1.68, 0.021);
      triGrp.add(pole, collar, ringOuter, ringLight, phoneArm, phone, phoneScreen);

      // Boutique gold garment rack with lower wooden shoe shelf, hatboxes & sculpted hanging outfits!
      const rack = new THREE.Group();
      rack.position.set(0.58, 0, -0.55);
      hobbyGroup.add(rack);

      const rackW = 1.62;
      const rackH = 1.62;
      const topRail = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.026, rackW, 10), goldMat);
      topRail.rotation.z = Math.PI / 2;
      topRail.position.y = rackH;
      rack.add(topRail);

      for (const sx of [-rackW / 2, rackW / 2]) {
        const up = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.03, rackH, 10), goldMat);
        up.position.set(sx, rackH / 2, 0);
        const footBar = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.04, 0.56), goldMat);
        footBar.position.set(sx, 0.06, 0);
        rack.add(up, footBar);
        for (const sz of [-0.24, 0.24]) {
          const caster = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.03, 8), darkMat);
          caster.rotation.z = Math.PI / 2;
          caster.position.set(sx, 0.03, sz);
          rack.add(caster);
        }
      }
      // Lower wooden boutique shelf with striped round hatboxes & fashion magazine stack
      const lowShelf = new THREE.Mesh(new THREE.BoxGeometry(rackW - 0.08, 0.04, 0.44), sheetMat);
      lowShelf.position.y = 0.24;
      rack.add(lowShelf);
      const hatBox1 = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.16, 16), accentMat);
      hatBox1.position.set(-0.46, 0.34, 0);
      const hatBox2 = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.12, 16), darkMat);
      hatBox2.position.set(-0.46, 0.48, 0);
      const mags = buildBookStack(['#24272b', '#e07a6c', '#fffaf4'], 0.92);
      mags.position.set(0.45, 0.26, 0);
      rack.add(hatBox1, hatBox2, mags);

      // 3 Sculpted boutique dresses/outfits on gold wire hangers!
      const outfits = [
        { x: -0.44, topCol: '#e07a6c', skirtCol: '#f5b8ac' },
        { x: 0.0, topCol: '#24272b', skirtCol: '#383d46' },
        { x: 0.44, topCol: '#f5c2d1', skirtCol: '#fce4ec' },
      ];
      outfits.forEach((o) => {
        const og = new THREE.Group();
        og.position.set(o.x, rackH - 0.04, 0);
        const hook = new THREE.Mesh(new THREE.TorusGeometry(0.032, 0.008, 6, 10, Math.PI * 1.4), goldMat);
        hook.position.y = 0.01;
        const hanger = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.08, 3), goldMat);
        hanger.scale.set(1.2, 1, 0.12);
        hanger.position.y = -0.07;
        const bodice = new THREE.Mesh(
          new THREE.BoxGeometry(0.26, 0.28, 0.09),
          new THREE.MeshStandardMaterial({ color: o.topCol, roughness: 0.78 })
        );
        bodice.position.y = -0.24;
        const skirt = new THREE.Mesh(
          new THREE.CylinderGeometry(0.12, 0.22, 0.46, 12),
          new THREE.MeshStandardMaterial({ color: o.skirtCol, roughness: 0.82 })
        );
        skirt.scale.set(1.05, 1, 0.42);
        skirt.position.y = -0.6;
        skirt.castShadow = true;
        // Crisp white collar accent
        const collar = new THREE.Mesh(new THREE.TorusGeometry(0.065, 0.018, 6, 12), sheetMat);
        collar.rotation.x = Math.PI / 2;
        collar.position.y = -0.11;
        og.add(hook, hanger, bodice, skirt, collar);
        rack.add(og);
      });

      hobbyActorPos.set(hx, 0, hz + 0.92);
      hobbyActorYaw = Math.PI * 0.9;
      hobbyIsSeated = false;
      break;
    }

    // =========================================================================
    // 10. WEDDING VILLA (結B ❤️ 婚B 新婚大宅) — Draped 3-Tier Bridal Cake Lounge & Red-Packet Desk
    // =========================================================================
    case 'weddingVilla': {
      // LEFT: 婚B's Draped Banquet Table + Ornate 3-Tier Wedding Cake + Champagne Flutes + Velvet Stool
      const cakeTblGrp = new THREE.Group();
      cakeTblGrp.position.set(-1.35, 0, -0.55);
      hobbyGroup.add(cakeTblGrp);

      // Pleated floor-length ivory tablecloth skirt
      const cloth = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.72, 0.72, 20), sheetMat);
      cloth.position.y = 0.36;
      cloth.castShadow = true;
      cloth.receiveShadow = true;
      const silkSash = new THREE.Mesh(new THREE.TorusGeometry(0.63, 0.032, 8, 24), roofTintMat);
      silkSash.rotation.x = Math.PI / 2;
      silkSash.position.y = 0.7;
      const plateBase = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.38, 0.04, 20), goldMat);
      plateBase.position.y = 0.74;
      cakeTblGrp.add(cloth, silkSash, plateBase);

      // Ornate 3-tier bridal cake with piped pearl trim & sugar roses
      for (let tier = 0; tier < 3; tier++) {
        const r = 0.35 - tier * 0.085;
        const ty = 0.86 + tier * 0.21;
        const c = new THREE.Mesh(
          new THREE.CylinderGeometry(r, r, 0.21, 20),
          tier === 1 ? roofTintMat : sheetMat
        );
        c.position.y = ty;
        c.castShadow = true;
        cakeTblGrp.add(c);
        // Piped gold pearl trim at bottom of each tier
        const trimRing = new THREE.Mesh(new THREE.TorusGeometry(r, 0.015, 6, 22), goldMat);
        trimRing.rotation.x = Math.PI / 2;
        trimRing.position.y = ty - 0.095;
        cakeTblGrp.add(trimRing);
        // Sugar pink roses accenting the tier
        for (let b = 0; b < 4; b++) {
          const a = (b / 4) * Math.PI * 2 + tier * 0.6;
          const rose = new THREE.Mesh(
            new THREE.SphereGeometry(0.032, 8, 8),
            new THREE.MeshStandardMaterial({ color: '#ff8da8', roughness: 0.6 })
          );
          rose.position.set(Math.cos(a) * (r + 0.01), ty - 0.06, Math.sin(a) * (r + 0.01));
          cakeTblGrp.add(rose);
        }
      }
      // Golden heart arch topper + two cute miniature bunny silhouettes!
      const topper = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.02, 8, 18), goldMat);
      topper.position.y = 1.5;
      cakeTblGrp.add(topper);
      for (const sx of [-0.042, 0.042]) {
        const miniHead = new THREE.Mesh(
          new THREE.SphereGeometry(0.032, 8, 8),
          sx < 0 ? sheetMat : darkMat
        );
        miniHead.position.set(sx, 1.44, 0);
        cakeTblGrp.add(miniHead);
      }

      // Two champagne flutes beside the cake
      for (const ox of [-0.46, 0.46]) {
        const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.03, 0.12, 8), goldMat);
        stem.position.set(ox, 0.78, 0.24);
        const flute = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.016, 0.14, 10), glassMat);
        flute.position.set(ox, 0.9, 0.24);
        cakeTblGrp.add(stem, flute);
      }

      // Detailed pastel bridal stool (exact seat surface top y = 0.42!)
      const cakeStool = buildDetailedStool({
        seatRadius: 0.34,
        seatHeight: 0.42,
        cushionMat: roofTintMat,
        legMat: goldMat,
        trimMat: sheetMat,
      });
      cakeStool.position.set(-1.35, 0, 0.62);
      hobbyGroup.add(cakeStool);

      // RIGHT: 結B's Gentleman Red-Packet Counting Desk + Embossed 利是 Stacks + Chair!
      const desk = buildDetailedTable({
        width: 1.52,
        height: 0.76,
        depth: 0.84,
        topMat: darkMat,
        frameMat: darkWoodMat,
        knobMat: goldMat,
        drawers: 2,
      });
      desk.position.set(0.85, 0, -0.5);
      hobbyGroup.add(desk);

      // Gold-embossed red packet (利是) canvas texture!
      const laiseeTex = createCanvasTex(128, 192, (ctx, w, h) => {
        ctx.fillStyle = '#d62828';
        ctx.fillRect(0, 0, w, h);
        ctx.strokeStyle = '#f5cb5c';
        ctx.lineWidth = 6;
        ctx.strokeRect(10, 10, w - 20, h - 20);
        ctx.fillStyle = '#f5cb5c';
        ctx.font = 'bold 58px "Noto Sans TC", serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('囍', w / 2, h / 2 + 4);
      });
      const redPacketMat = new THREE.MeshStandardMaterial({ map: laiseeTex, roughness: 0.48 });
      for (let i = 0; i < 8; i++) {
        const packet = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.032, 0.26), redPacketMat);
        packet.position.set(
          0.42 + (i % 3) * 0.34 + (i > 5 ? 0.04 : 0),
          0.778 + Math.floor(i / 3) * 0.034,
          -0.46 + ((i % 2) - 0.5) * 0.06
        );
        packet.rotation.y = (i - 3.5) * 0.14;
        hobbyGroup.add(packet);
      }

      // Open accounting ledger + gold pen + velvet bow-tie case on right edge
      const ledger = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.022, 0.24), sheetMat);
      ledger.position.set(1.32, 0.775, -0.34);
      const bowCase = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.055, 0.16), roofTintMat);
      bowCase.position.set(1.32, 0.79, -0.68);
      hobbyGroup.add(ledger, bowCase);

      // Proper upholstered gentleman's desk chair (exact seat surface top y = 0.46!)
      const chair = buildDetailedStool({
        seatRadius: 0.36,
        seatHeight: 0.46,
        cushionMat: darkMat,
        legMat: darkWoodMat,
        trimMat: goldMat,
        withBackrest: true,
        squareSeat: true,
      });
      chair.position.set(0.85, 0, 0.68);
      hobbyGroup.add(chair);

      hobbyActorPos.set(hx - 1.35, 0.42, hz + 0.62);
      hobbyActorYaw = Math.PI;
      hobbyIsSeated = true;
      customHobbySpots = [
        {
          pos: new THREE.Vector3(hx - 1.35, 0.42, hz + 0.62),
          standPos: new THREE.Vector3(hx - 1.35, 0, hz + 1.38),
          yaw: Math.PI,
          isSeated: true,
          anim: 'eating',
          actionZh: '按 E 坐喺蛋糕枱嘆結婚蛋糕 🎂💕',
          actionEn: 'Press E — Enjoy 3-Tier Wedding Cake 🎂💕',
          statusZh: '喺三層結婚蛋糕枱前開心品嚐忌廉蛋糕～ 🎂✨',
          statusEn: 'Happily enjoying a slice of 3-tier wedding cake~ 🎂✨',
        },
        {
          pos: new THREE.Vector3(hx + 0.85, 0.46, hz + 0.68),
          standPos: new THREE.Vector3(hx + 0.85, 0, hz + 1.46),
          yaw: Math.PI,
          isSeated: true,
          anim: 'laisee',
          actionZh: '按 E 坐書枱點算人情利是 🧧🎩',
          actionEn: 'Press E — Count Red Packets at Desk 🧧🎩',
          statusZh: '坐喺人情書枱逐封點算現金、PayMe 同紅蘿蔔利是！🧧✨',
          statusEn: 'Seated at the desk tallying wedding red packets! 🧧✨',
        },
      ];
      break;
    }

    // =========================================================================
    // 11. THICK-FOOT DOJO (粗腳門雙子武館居) — Braced Sandbag Rig, Wing Chun Wooden Dummy & Zen Tea Set
    // =========================================================================
    case 'thickFootDojo': {
      // 1. Sturdy timber punching-bag frame with diagonal braces, steel chains & stitched heavy bag!
      const bagFrame = new THREE.Group();
      bagFrame.position.set(-1.1, 0, -0.6);
      hobbyGroup.add(bagFrame);

      const topBar = new THREE.Mesh(new THREE.BoxGeometry(1.48, 0.12, 0.14), darkWoodMat);
      topBar.position.y = 2.38;
      bagFrame.add(topBar);
      for (const sx of [-0.66, 0.66]) {
        const post = new THREE.Mesh(new THREE.BoxGeometry(0.12, 2.38, 0.12), darkWoodMat);
        post.position.set(sx, 1.19, 0);
        post.castShadow = true;
        const foot = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.08, 0.56), darkWoodMat);
        foot.position.set(sx, 0.04, 0);
        const brace = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.42, 0.08), woodMat);
        brace.position.set(sx * 0.72, 2.18, 0);
        brace.rotation.z = sx > 0 ? -0.78 : 0.78;
        bagFrame.add(post, foot, brace);
      }
      // Steel suspension chains + stitched red leather punching bag with gold waist band
      for (const cx of [-0.12, 0.12]) {
        const chain = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.42, 6), chromeMat);
        chain.position.set(cx, 2.14, 0);
        chain.rotation.z = cx * 1.4;
        bagFrame.add(chain);
      }
      const bagMat = new THREE.MeshStandardMaterial({ color: '#c8342c', roughness: 0.52 });
      const bag = new THREE.Mesh(new THREE.CapsuleGeometry(0.26, 0.92, 8, 16), bagMat);
      bag.position.y = 1.42;
      bag.castShadow = true;
      const bagStripe = new THREE.Mesh(new THREE.CylinderGeometry(0.27, 0.27, 0.14, 16), goldMat);
      bagStripe.position.y = 1.54;
      const bagCollar = new THREE.Mesh(new THREE.CylinderGeometry(0.265, 0.265, 0.08, 16), darkMat);
      bagCollar.position.y = 1.88;
      bagFrame.add(bag, bagStripe, bagCollar);

      // 2. Authentic Wing Chun Wooden Dummy (木人樁) with cross-frame base, 3 angled arms & kicking leg!
      const dummy = new THREE.Group();
      dummy.position.set(0.62, 0, -0.6);
      hobbyGroup.add(dummy);
      const dummyWoodMat = new THREE.MeshStandardMaterial({ color: '#b97b42', roughness: 0.56 });
      const baseA = new THREE.Mesh(new THREE.BoxGeometry(0.96, 0.1, 0.2), darkWoodMat);
      baseA.position.y = 0.05;
      const baseB = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.1, 0.96), darkWoodMat);
      baseB.position.y = 0.05;
      const dCollar = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.26, 0.12, 14), darkWoodMat);
      dCollar.position.y = 0.14;
      const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.175, 1.66, 16), dummyWoodMat);
      trunk.position.y = 0.98;
      trunk.castShadow = true;
      const topCap = new THREE.Mesh(new THREE.SphereGeometry(0.16, 12, 10), dummyWoodMat);
      topCap.scale.set(1, 0.45, 1);
      topCap.position.y = 1.81;
      const strikeBand = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.17, 0.18, 16), bagMat);
      strikeBand.position.y = 1.38;
      dummy.add(baseA, baseB, dCollar, trunk, topCap, strikeBand);

      // Two upper parallel arms + middle lower arm + bent kicking leg
      for (const side of [-1, 1]) {
        const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.048, 0.48, 10), dummyWoodMat);
        arm.rotation.x = Math.PI / 2 - 0.1;
        arm.rotation.z = side * -0.14;
        arm.position.set(side * 0.13, 1.38, 0.28);
        dummy.add(arm);
      }
      const midArm = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.05, 0.48, 10), dummyWoodMat);
      midArm.rotation.x = Math.PI / 2 - 0.06;
      midArm.position.set(0, 1.08, 0.29);
      const legUp = new THREE.Mesh(new THREE.CylinderGeometry(0.054, 0.06, 0.36, 10), dummyWoodMat);
      legUp.rotation.x = Math.PI * 0.36;
      legUp.position.set(0, 0.54, 0.22);
      const legDn = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.054, 0.4, 10), dummyWoodMat);
      legDn.rotation.x = -0.12;
      legDn.position.set(0, 0.32, 0.36);
      dummy.add(midArm, legUp, legDn);

      // 3. Detailed Zen Mint-Tea Low Table + Bamboo Tray + Teapot + Tea Cups + Zabuton Cushion!
      const teaTable = buildDetailedTable({
        width: 1.12,
        height: 0.36,
        depth: 0.76,
        topMat: woodMat,
        frameMat: darkWoodMat,
        knobMat: goldMat,
        splayed: true,
      });
      teaTable.position.set(1.15, 0, 1.55);
      hobbyGroup.add(teaTable);

      // Bamboo tea tray + detailed celadon teapot + 2 glowing mint tea cups + tea caddy!
      const tray = new THREE.Mesh(new THREE.BoxGeometry(0.74, 0.025, 0.46), trimMat);
      tray.position.set(1.15, 0.375, 1.55);
      hobbyGroup.add(tray);

      const teapot = buildDetailedTeapot(accentMat, darkWoodMat, 0.95);
      teapot.position.set(0.98, 0.39, 1.54);
      hobbyGroup.add(teapot);

      for (const [cx, cz] of [
        [1.32, 1.62],
        [1.36, 1.44],
      ]) {
        const cup = buildDetailedCup({
          cupMat: sheetMat,
          liquidColor: '#76c98e',
          withSaucer: false,
          scale: 0.88,
        });
        cup.position.set(cx, 0.39, cz);
        hobbyGroup.add(cup);
      }

      // Braided Zen zabuton cushion (exact top y = 0.14!)
      const teaCushion = buildDetailedFloorCushion(0.44, 0.14, accentMat, roofTintMat);
      teaCushion.position.set(1.15, 0, 2.42);
      hobbyGroup.add(teaCushion);
      colliders.push({ x: hx + 1.15, z: hz + 1.55, radius: 0.65 });

      hobbyActorPos.set(hx - 1.1, 0, hz + 0.52);
      hobbyActorYaw = Math.PI;
      hobbyIsSeated = false;
      customHobbySpots = [
        {
          pos: new THREE.Vector3(hx - 1.1, 0, hz + 0.52),
          standPos: new THREE.Vector3(hx - 1.1, 0, hz + 0.95),
          yaw: Math.PI,
          isSeated: false,
          anim: 'kungfuKick',
          actionZh: '按 E 喺紅沙包練粗腳無影腳 🦵🥋',
          actionEn: 'Press E — Kick the Dojo Sandbag 🦵🥋',
          statusZh: '哈呀！對住紅沙包狂踢粗腳無影腳！🦵🔥',
          statusEn: 'Hi-yah! Drilling thick-foot flying kicks on the sandbag! 🦵🔥',
        },
        {
          pos: new THREE.Vector3(hx + 0.62, 0, hz + 0.52),
          standPos: new THREE.Vector3(hx + 0.62, 0, hz + 0.95),
          yaw: Math.PI,
          isSeated: false,
          anim: 'kungfuPunch',
          actionZh: '按 E 打木人樁練連環拳 🥊🥋',
          actionEn: 'Press E — Punch the Wooden Dummy 🥊🥋',
          statusZh: '喝！對住木人樁紮馬練粗腳連環拳！🥊🔥',
          statusEn: 'Hah! Drilling grandmaster combos on the wooden dummy! 🥊🔥',
        },
        {
          pos: new THREE.Vector3(hx + 1.15, 0.14, hz + 2.42),
          standPos: new THREE.Vector3(hx + 0.25, 0, hz + 2.42),
          yaw: Math.PI,
          isSeated: true,
          anim: 'mulledWine',
          actionZh: '按 E 坐喺茶枱嘆薄荷禪茶 🍵✨',
          actionEn: 'Press E — Sit & Sip Zen Mint Tea 🍵✨',
          statusZh: '坐喺榻榻米茶枱嘆住熱薄荷禪茶，靜心寫意～ 🍵✨',
          statusEn: 'Sipping warm Zen mint tea on the tatami cushion~ 🍵✨',
        },
      ];
      break;
    }

    // =========================================================================
    // 12. ROSE LOFT (ROSE 玫瑰文藝木屋) — Indie Writer Desk, Music Laptop, Rose Bouquet & Real Acoustic Guitar!
    // =========================================================================
    case 'roseLoft': {
      const desk = buildDetailedTable({
        width: 1.98,
        height: 0.74,
        depth: 0.86,
        topMat: woodMat,
        frameMat: darkWoodMat,
        knobMat: goldMat,
        drawers: 2,
        splayed: true,
      });
      desk.position.set(0, 0, -0.42);
      hobbyGroup.add(desk);

      // Detailed open rose-gold music studio laptop
      const laptop = buildDetailedLaptop({
        chassisColor: '#e8c4cf',
        screenTheme: 'music',
        accentHex: '#c94356',
        scale: 1.08,
      });
      laptop.position.set(-0.18, 0.74, -0.46);
      hobbyGroup.add(laptop);

      // Songwriting notebook with musical notes + coffee cup
      const sheetMusic = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.015, 0.24), sheetMat);
      sheetMusic.position.set(-0.7, 0.75, -0.25);
      sheetMusic.rotation.y = 0.22;
      const coffee = buildDetailedCup({ cupMat: sheetMat, liquidColor: '#4b2d1b', scale: 0.9 });
      coffee.position.set(0.36, 0.74, -0.18);
      hobbyGroup.add(sheetMusic, coffee);

      // Fluted porcelain vase with sculpted bouquet of 5 multi-petal red roses!
      const vaseGrp = new THREE.Group();
      vaseGrp.position.set(0.68, 0.74, -0.5);
      hobbyGroup.add(vaseGrp);
      const vase = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.12, 0.26, 14), sheetMat);
      vase.position.y = 0.13;
      const vaseNeck = new THREE.Mesh(new THREE.TorusGeometry(0.082, 0.015, 8, 16), goldMat);
      vaseNeck.rotation.x = Math.PI / 2;
      vaseNeck.position.y = 0.26;
      vaseGrp.add(vase, vaseNeck);
      for (let i = 0; i < 5; i++) {
        const a = (i / 5) * Math.PI * 2;
        const rose = buildRoseStem(i % 2 === 0 ? '#c9384f' : '#e35d73', 0.24 + (i % 2) * 0.05);
        rose.position.set(Math.cos(a) * 0.03, 0.18, Math.sin(a) * 0.03);
        rose.rotation.z = -Math.cos(a) * 0.28;
        rose.rotation.x = Math.sin(a) * 0.28;
        vaseGrp.add(rose);
      }

      // PROPER DETAILED ACOUSTIC GUITAR on an A-frame wooden stand!
      const guitarGrp = new THREE.Group();
      guitarGrp.position.set(-1.18, 0, -0.38);
      guitarGrp.rotation.y = 0.42;
      hobbyGroup.add(guitarGrp);

      // A-frame stand
      for (const sx of [-0.14, 0.14]) {
        const sLeg = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.56, 0.03), darkMat);
        sLeg.position.set(sx, 0.26, -0.06);
        sLeg.rotation.x = 0.25;
        guitarGrp.add(sLeg);
      }

      const gBody = new THREE.Group();
      gBody.position.set(0, 0.48, 0.04);
      gBody.rotation.x = -0.14;
      guitarGrp.add(gBody);

      const spruceMat = new THREE.MeshStandardMaterial({ color: '#dfa056', roughness: 0.48 });
      const sideWoodMat = new THREE.MeshStandardMaterial({ color: '#8f4f22', roughness: 0.58 });
      // Figure-8 acoustic guitar body (lower bout + upper bout)
      const lowerBout = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.11, 20), spruceMat);
      lowerBout.rotation.x = Math.PI / 2;
      lowerBout.position.y = -0.12;
      lowerBout.castShadow = true;
      const upperBout = new THREE.Mesh(new THREE.CylinderGeometry(0.185, 0.185, 0.11, 18), spruceMat);
      upperBout.rotation.x = Math.PI / 2;
      upperBout.position.y = 0.14;
      // Soundhole + rosette ring + dark bridge + pickguard
      const hole = new THREE.Mesh(new THREE.CircleGeometry(0.075, 16), darkMat);
      hole.position.set(0, 0.05, 0.058);
      const rosette = new THREE.Mesh(new THREE.TorusGeometry(0.082, 0.008, 6, 18), goldMat);
      rosette.position.set(0, 0.05, 0.059);
      const bridge = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.038, 0.018), darkWoodMat);
      bridge.position.set(0, -0.13, 0.06);
      // Fretted rosewood neck + headstock + tuning pegs + delicate strings!
      const neck = new THREE.Mesh(new THREE.BoxGeometry(0.068, 0.62, 0.032), sideWoodMat);
      neck.position.set(0, 0.56, 0.02);
      const headstock = new THREE.Mesh(new THREE.BoxGeometry(0.095, 0.18, 0.028), darkWoodMat);
      headstock.position.set(0, 0.94, 0.018);
      gBody.add(lowerBout, upperBout, hole, rosette, bridge, neck, headstock);
      for (const side of [-1, 1]) {
        for (let t = 0; t < 3; t++) {
          const peg = new THREE.Mesh(new THREE.CylinderGeometry(0.009, 0.009, 0.035, 6), goldMat);
          peg.rotation.z = Math.PI / 2;
          peg.position.set(side * 0.062, 0.89 + t * 0.045, 0.018);
          gBody.add(peg);
        }
      }
      for (let s = 0; s < 4; s++) {
        const str = new THREE.Mesh(new THREE.BoxGeometry(0.003, 0.98, 0.003), chromeMat);
        str.position.set(-0.021 + s * 0.014, 0.36, 0.062);
        gBody.add(str);
      }

      // Cushioned wooden studio stool with rungs (exact top y = 0.45!)
      const stool = buildDetailedStool({
        seatRadius: 0.38,
        seatHeight: 0.45,
        cushionMat: roofTintMat,
        legMat: darkWoodMat,
        trimMat: goldMat,
      });
      stool.position.set(0, 0, 0.75);
      hobbyGroup.add(stool);

      hobbyActorPos.set(hx, 0.45, hz + 0.75);
      hobbyActorYaw = Math.PI;
      hobbyIsSeated = true;
      break;
    }

    // =========================================================================
    // 13. HEART COTTAGE (大B 暖心織屋) — Craftsman Workbench, Pegboard Tools, Yarn Basket & Real Wrench!
    // =========================================================================
    case 'heartCottage': {
      // Sturdy timber craftsman workbench with lower shelf + wooden tool pegboard backsplash!
      const bench = buildDetailedTable({
        width: 1.98,
        height: 0.8,
        depth: 0.88,
        topMat: woodMat,
        frameMat: darkWoodMat,
        knobMat: goldMat,
        lowerShelf: true,
      });
      bench.position.set(0, 0, -0.42);
      hobbyGroup.add(bench);

      // Tool pegboard rising flush from the back edge of the workbench
      const pegboard = new THREE.Mesh(new THREE.BoxGeometry(1.82, 0.72, 0.045), trimMat);
      pegboard.position.set(0, 1.16, -0.84);
      const pegFrame = new THREE.Mesh(new THREE.BoxGeometry(1.88, 0.78, 0.03), darkWoodMat);
      pegFrame.position.set(0, 1.16, -0.86);
      hobbyGroup.add(pegFrame, pegboard);

      // Hanging tools on pegboard
      const sdHandle = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.028, 0.14, 8), roofTintMat);
      sdHandle.position.set(0.45, 1.32, -0.8);
      const sdShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.22, 6), chromeMat);
      sdShaft.position.set(0.45, 1.15, -0.8);
      const gear = new THREE.Mesh(new THREE.TorusGeometry(0.09, 0.022, 8, 12), goldMat);
      gear.position.set(0.72, 1.24, -0.8);
      hobbyGroup.add(sdHandle, sdShaft, gear);

      // Woven wicker yarn basket overflowing with colorful yarn balls + crossed knitting needles!
      const basketGrp = new THREE.Group();
      basketGrp.position.set(-0.52, 0.8, -0.38);
      hobbyGroup.add(basketGrp);
      const basketMat = new THREE.MeshStandardMaterial({ color: '#c49862', roughness: 0.88 });
      const basket = new THREE.Mesh(new THREE.CylinderGeometry(0.27, 0.21, 0.22, 16), basketMat);
      basket.position.y = 0.11;
      const basketRim = new THREE.Mesh(new THREE.TorusGeometry(0.27, 0.022, 8, 18), basketMat);
      basketRim.rotation.x = Math.PI / 2;
      basketRim.position.y = 0.22;
      basketGrp.add(basket, basketRim);

      const yarnSpecs: Array<[number, number, number, string, number]> = [
        [-0.08, 0.24, 0.04, spec.roofColor, 0.12],
        [0.1, 0.23, -0.05, spec.accentColor, 0.11],
        [0.02, 0.28, 0.08, '#fff7ed', 0.1],
      ];
      yarnSpecs.forEach(([yx, yy, yz, col, r]) => {
        const yBall = new THREE.Mesh(
          new THREE.SphereGeometry(r, 12, 10),
          createFabricMaterial({ color: col, roughness: 0.92 })
        );
        yBall.position.set(yx, yy, yz);
        basketGrp.add(yBall);
      });
      // Crossed wooden knitting needles poking out of the yarn!
      for (const side of [-1, 1]) {
        const needle = new THREE.Mesh(new THREE.CylinderGeometry(0.009, 0.006, 0.44, 6), woodMat);
        needle.position.set(side * 0.06, 0.36, 0.02);
        needle.rotation.z = side * 0.48;
        const bead = new THREE.Mesh(new THREE.SphereGeometry(0.022, 8, 8), roofTintMat);
        bead.position.set(side * 0.16, 0.55, 0.02);
        basketGrp.add(needle, bead);
      }

      // Half-knitted heart sweater patch resting neatly on workbench center
      const knitPatch = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.032, 0.28), roofTintMat);
      knitPatch.position.set(0.04, 0.818, -0.28);
      knitPatch.rotation.y = 0.12;
      const heartEmblem = new THREE.Mesh(new THREE.SphereGeometry(0.055, 8, 8), sheetMat);
      heartEmblem.scale.set(1.1, 0.3, 1.0);
      heartEmblem.position.set(0.04, 0.838, -0.28);
      hobbyGroup.add(knitPatch, heartEmblem);

      // Detailed Open-Jaw Lamppost Repair Wrench + Red Metal Toolbox on right side!
      const wrenchGrp = new THREE.Group();
      wrenchGrp.position.set(0.5, 0.822, -0.22);
      wrenchGrp.rotation.y = 0.45;
      hobbyGroup.add(wrenchGrp);
      const wHandle = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.024, 0.055), chromeMat);
      const wHeadL = new THREE.Mesh(new THREE.TorusGeometry(0.055, 0.018, 6, 12, Math.PI * 1.45), chromeMat);
      wHeadL.rotation.x = Math.PI / 2;
      wHeadL.rotation.z = 0.7;
      wHeadL.position.x = -0.22;
      const wHeadR = new THREE.Mesh(new THREE.TorusGeometry(0.045, 0.016, 6, 12, Math.PI * 1.45), chromeMat);
      wHeadR.rotation.x = Math.PI / 2;
      wHeadR.rotation.z = -2.4;
      wHeadR.position.x = 0.22;
      wrenchGrp.add(wHandle, wHeadL, wHeadR);

      // Red craftsman toolbox on lower shelf
      const tBox = new THREE.Mesh(
        new THREE.BoxGeometry(0.52, 0.24, 0.26),
        new THREE.MeshStandardMaterial({ color: '#c43b3b', metalness: 0.35, roughness: 0.45 })
      );
      tBox.position.set(0.45, 0.33, -0.42);
      const tHandle = new THREE.Mesh(new THREE.TorusGeometry(0.08, 0.012, 6, 10, Math.PI), chromeMat);
      tHandle.position.set(0.45, 0.45, -0.42);
      hobbyGroup.add(tBox, tHandle);

      hobbyActorPos.set(hx, 0, hz + 0.78);
      hobbyActorYaw = Math.PI;
      hobbyIsSeated = false;
      break;
    }

    // =========================================================================
    // 14. VELVET LOFT (黑裙兔暗黑黑膠閣樓) — Mid-Century Hi-Fi Credenza, Tonearm Turntable, Speakers & Lounge Chair
    // =========================================================================
    case 'velvetLoft': {
      // Sleek matte-black hi-fi credenza on tapered brass legs with vertical vinyl record cubbies!
      const credenza = new THREE.Group();
      credenza.position.set(0, 0, -0.45);
      hobbyGroup.add(credenza);

      const topSlab = new THREE.Mesh(new THREE.BoxGeometry(1.94, 0.06, 0.78), darkMat);
      topSlab.position.y = 0.74;
      topSlab.castShadow = true;
      const botSlab = new THREE.Mesh(new THREE.BoxGeometry(1.94, 0.06, 0.78), darkMat);
      botSlab.position.y = 0.22;
      const backPanel = new THREE.Mesh(new THREE.BoxGeometry(1.92, 0.52, 0.04), darkMat);
      backPanel.position.set(0, 0.48, -0.36);
      credenza.add(topSlab, botSlab, backPanel);
      for (const sx of [-0.94, -0.3, 0.32, 0.94]) {
        const div = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.52, 0.74), darkMat);
        div.position.set(sx, 0.48, 0);
        credenza.add(div);
      }
      // 4 brass hairpin/tapered legs
      for (const sx of [-0.84, 0.84]) {
        for (const sz of [-0.28, 0.28]) {
          const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.014, 0.22, 8), goldMat);
          leg.position.set(sx, 0.11, sz);
          credenza.add(leg);
        }
      }
      // Colorful vertical vinyl record sleeves lined up in the open cubbies!
      const sleeveCols = ['#f5a9bd', '#eae4dc', '#506480', '#d4a359', '#9c4c64', '#38404d'];
      for (let i = 0; i < 12; i++) {
        const sleeve = new THREE.Mesh(
          new THREE.BoxGeometry(0.022, 0.38, 0.42),
          new THREE.MeshStandardMaterial({ color: sleeveCols[i % sleeveCols.length], roughness: 0.7 })
        );
        sleeve.position.set(-0.82 + i * 0.042 + (i >= 6 ? 0.38 : 0), 0.44, 0.06);
        sleeve.rotation.z = (i === 5 || i === 11) ? -0.14 : 0;
        credenza.add(sleeve);
      }

      // Audiophile Vinyl Turntable with Plinth, Spinning Grooved Record & Chrome S-Tonearm!
      const deckBase = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.075, 0.62), darkWoodMat);
      deckBase.position.set(-0.14, 0.808, -0.45);
      hobbyGroup.add(deckBase);

      const vinylGroup = new THREE.Group();
      vinylGroup.position.set(-0.22, 0.86, -0.45);
      vinylGroup.userData.dynamicMatrix = true;
      const platter = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.285, 0.025, 24), chromeMat);
      const disc = new THREE.Mesh(
        new THREE.CylinderGeometry(0.265, 0.265, 0.016, 24),
        new THREE.MeshStandardMaterial({ color: '#111116', roughness: 0.22, metalness: 0.25 })
      );
      disc.position.y = 0.016;
      const label = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.095, 0.022, 16), accentMat);
      label.position.y = 0.018;
      const spindle = new THREE.Mesh(new THREE.CylinderGeometry(0.009, 0.009, 0.05, 8), chromeMat);
      spindle.position.y = 0.03;
      const dot = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.024, 0.018), sheetMat);
      dot.position.set(0.13, 0.018, 0);
      vinylGroup.add(platter, disc, label, spindle, dot);
      hobbyGroup.add(vinylGroup);
      spinDisc = vinylGroup;

      // Chrome tonearm & gimbal resting over the record
      const gimbal = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.048, 0.06, 12), chromeMat);
      gimbal.position.set(0.14, 0.87, -0.62);
      const toneArm = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.36, 8), chromeMat);
      toneArm.rotation.x = Math.PI / 2;
      toneArm.rotation.z = 0.38;
      toneArm.position.set(0.08, 0.895, -0.46);
      const powerLed = new THREE.Mesh(
        new THREE.SphereGeometry(0.014, 8, 8),
        new THREE.MeshStandardMaterial({ color: '#f5a9bd', emissive: '#f5a9bd', emissiveIntensity: 1.4 })
      );
      powerLed.position.set(0.18, 0.85, -0.2);
      hobbyGroup.add(gimbal, toneArm, powerLed);

      // Pair of sleek matte-black bookshelf speakers with copper woofer cones flanking the turntable!
      const copperMat = new THREE.MeshStandardMaterial({
        color: '#c97b4b',
        metalness: 0.65,
        roughness: 0.32,
      });
      for (const sx of [-0.76, 0.66]) {
        const spk = new THREE.Group();
        spk.position.set(sx, 0.77, -0.48);
        const spkBox = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.44, 0.3), darkMat);
        spkBox.position.y = 0.22;
        spkBox.castShadow = true;
        const woofer = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.06, 0.03, 16), copperMat);
        woofer.rotation.x = Math.PI / 2;
        woofer.position.set(0, 0.16, 0.145);
        const tweeter = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.03, 0.025, 14), goldMat);
        tweeter.rotation.x = Math.PI / 2;
        tweeter.position.set(0, 0.33, 0.145);
        spk.add(spkBox, woofer, tweeter);
        hobbyGroup.add(spk);
      }

      // Designer mid-century velvet lounge armchair with pink accent pillow (exact seat top y = 0.46!)
      const chair = buildDetailedStool({
        seatRadius: 0.46,
        seatHeight: 0.46,
        cushionMat: darkMat,
        legMat: goldMat,
        trimMat: accentMat,
        withBackrest: true,
        squareSeat: true,
      });
      chair.position.set(0, 0, 0.88);
      hobbyGroup.add(chair);

      hobbyActorPos.set(hx, 0.46, hz + 0.88);
      hobbyActorYaw = Math.PI;
      hobbyIsSeated = true;
      break;
    }

    // =========================================================================
    // 15. HANDBAG BOUTIQUE (手袋兔糖果茶室) — Illuminated Bunny-Bag Display Case & 3-Tier Afternoon Tea!
    // =========================================================================
    case 'handbagBoutique': {
      // Illuminated Parisian glass-and-gold open boutique display cabinet!
      const cabinet = new THREE.Group();
      cabinet.position.set(0, 0, -0.92);
      hobbyGroup.add(cabinet);

      const cabW = 1.98;
      const cabH = 1.78;
      const cabD = 0.48;
      const backBoard = new THREE.Mesh(new THREE.BoxGeometry(cabW, cabH, 0.05), sheetMat);
      backBoard.position.set(0, cabH / 2, -cabD / 2);
      const crown = new THREE.Mesh(new THREE.BoxGeometry(cabW + 0.1, 0.08, cabD + 0.06), goldMat);
      crown.position.y = cabH;
      cabinet.add(backBoard, crown);

      for (const sx of [-cabW / 2, cabW / 2]) {
        const pillar = new THREE.Mesh(new THREE.BoxGeometry(0.06, cabH, 0.06), goldMat);
        pillar.position.set(sx, cabH / 2, cabD / 2 - 0.03);
        cabinet.add(pillar);
      }
      // 3 glowing display shelves
      const ledMat = new THREE.MeshStandardMaterial({
        color: '#fff9e6',
        emissive: '#ffe099',
        emissiveIntensity: 0.9,
      });
      for (const sy of [0.16, 0.72, 1.26]) {
        const sh = new THREE.Mesh(new THREE.BoxGeometry(cabW, 0.045, cabD), sheetMat);
        sh.position.y = sy;
        const led = new THREE.Mesh(new THREE.BoxGeometry(cabW - 0.12, 0.018, 0.03), ledMat);
        led.position.set(0, sy + 0.48, -cabD / 2 + 0.05);
        cabinet.add(sh, led);
      }

      // 6 Sculpted 3D Bunny-Ear Handbags displayed across the illuminated shelves!
      const topBags: Array<[string, string]> = [
        ['#fffaf4', '#f5b3c4'],
        ['#f5b3c4', '#fffaf4'],
        ['#b51b42', '#ffd9e1'],
        ['#ffd899', '#fffaf4'],
      ];
      topBags.forEach(([col, acc], i) => {
        const bag = buildBunnyHandbag(col, acc, goldMat);
        bag.position.set(-0.68 + i * 0.45, 1.28, 0.02);
        cabinet.add(bag);
      });
      const midBags: Array<[string, string]> = [
        ['#c9a6f0', '#fffaf4'],
        ['#9bd4d0', '#fffaf4'],
        ['#f28c9c', '#ffe8a8'],
      ];
      midBags.forEach(([col, acc], i) => {
        const bag = buildBunnyHandbag(col, acc, goldMat);
        bag.position.set(-0.52 + i * 0.52, 0.74, 0.02);
        cabinet.add(bag);
      });

      // Scalloped afternoon tea table with 3-tier golden pastry stand, macarons & floral teapot!
      const tGrp = new THREE.Group();
      tGrp.position.set(0, 0, 0.05);
      hobbyGroup.add(tGrp);
      const tTop = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.6, 0.055, 22), sheetMat);
      tTop.position.y = 0.56;
      tTop.castShadow = true;
      const tRim = new THREE.Mesh(new THREE.TorusGeometry(0.61, 0.018, 8, 24), goldMat);
      tRim.rotation.x = Math.PI / 2;
      tRim.position.y = 0.56;
      const tPed = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.09, 0.52, 12), goldMat);
      tPed.position.y = 0.28;
      const tBase = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.34, 0.06, 16), roofTintMat);
      tBase.position.y = 0.03;
      tGrp.add(tTop, tRim, tPed, tBase);

      // 3-Tier Gold Afternoon Tea Stand with pastel macarons & mini treats!
      const tierPole = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.48, 8), goldMat);
      tierPole.position.set(0.18, 0.83, -0.04);
      const tierLoop = new THREE.Mesh(new THREE.TorusGeometry(0.035, 0.008, 6, 12), goldMat);
      tierLoop.position.set(0.18, 1.09, -0.04);
      tGrp.add(tierPole, tierLoop);
      const macCols = ['#ffb5c9', '#ffe082', '#a8e6cf', '#d7b8f3'];
      for (let t = 0; t < 3; t++) {
        const pr = 0.2 - t * 0.045;
        const py = 0.66 + t * 0.14;
        const trayMesh = new THREE.Mesh(new THREE.CylinderGeometry(pr, pr * 0.88, 0.018, 16), sheetMat);
        trayMesh.position.set(0.18, py, -0.04);
        tGrp.add(trayMesh);
        for (let m = 0; m < 4 - t; m++) {
          const a = (m / (4 - t)) * Math.PI * 2 + t;
          const mac = new THREE.Mesh(
            new THREE.CylinderGeometry(0.034, 0.034, 0.032, 10),
            new THREE.MeshStandardMaterial({ color: macCols[(m + t) % macCols.length], roughness: 0.6 })
          );
          mac.position.set(0.18 + Math.cos(a) * (pr * 0.56), py + 0.025, -0.04 + Math.sin(a) * (pr * 0.56));
          tGrp.add(mac);
        }
      }

      // Porcelain floral teapot + teacup on left side of table
      const teaPot = buildDetailedTeapot(roofTintMat, goldMat, 0.88);
      teaPot.position.set(-0.26, 0.59, -0.06);
      const teaCup = buildDetailedCup({ cupMat: sheetMat, liquidColor: '#d96b7c', scale: 0.92 });
      teaCup.position.set(-0.18, 0.59, 0.24);
      tGrp.add(teaPot, teaCup);

      // Boutique café chair with backrest (exact seat top y = 0.42!)
      const teaSeat = buildDetailedStool({
        seatRadius: 0.38,
        seatHeight: 0.42,
        cushionMat: accentMat,
        legMat: goldMat,
        trimMat: roofTintMat,
        withBackrest: true,
      });
      teaSeat.position.set(0, 0, 1.02);
      hobbyGroup.add(teaSeat);

      hobbyActorPos.set(hx, 0.42, hz + 1.02);
      hobbyActorYaw = Math.PI;
      hobbyIsSeated = true;
      break;
    }

    // =========================================================================
    // 16. CHRISTMAS CABIN (聖誕兔薑餅禮物屋) — Gift-Wrapping Workbench, Copper Mulled-Wine Kettle & Tiered Tree!
    // =========================================================================
    case 'christmasCabin': {
      // Timber gift-wrapping workbench with lower shelf & spools of festive ribbon
      const table = buildDetailedTable({
        width: 1.88,
        height: 0.78,
        depth: 0.86,
        topMat: woodMat,
        frameMat: darkWoodMat,
        knobMat: goldMat,
        drawers: 2,
        lowerShelf: true,
      });
      table.position.set(-0.18, 0, -0.42);
      hobbyGroup.add(table);

      // Detailed wrapped Christmas presents on workbench + lower shelf!
      const gift1 = buildGiftBox(0.38, 0.3, 0.38, '#bf1031', '#f2cf78');
      gift1.position.set(-0.62, 0.78, -0.44);
      gift1.rotation.y = 0.18;
      const gift2 = buildGiftBox(0.26, 0.22, 0.26, '#2d6b45', '#fffaf4');
      gift2.position.set(-0.22, 0.78, -0.58);
      gift2.rotation.y = -0.25;
      const shelfGift = buildGiftBox(0.36, 0.26, 0.34, '#e3b652', '#bf1031');
      shelfGift.position.set(-0.56, 0.2, -0.42);
      hobbyGroup.add(gift1, gift2, shelfGift);

      // Wrapping paper rolls standing in a basket at back-left of table
      for (let i = 0; i < 3; i++) {
        const roll = new THREE.Mesh(
          new THREE.CylinderGeometry(0.036, 0.036, 0.38, 10),
          new THREE.MeshStandardMaterial({
            color: i === 0 ? '#bf1031' : i === 1 ? '#2d6b45' : '#f2cf78',
            roughness: 0.65,
          })
        );
        roll.position.set(-0.96 + i * 0.07, 0.97, -0.68);
        roll.rotation.z = (i - 1) * 0.12;
        hobbyGroup.add(roll);
      }

      // Detailed Hammered Copper Mulled-Wine Kettle + 2 Holiday Cinnamon Mugs on wooden tray!
      const copperMat = new THREE.MeshStandardMaterial({
        color: '#c9713b',
        metalness: 0.64,
        roughness: 0.28,
      });
      const kettle = buildDetailedTeapot(copperMat, goldMat, 1.35);
      kettle.position.set(0.34, 0.78, -0.48);
      hobbyGroup.add(kettle);

      const mug1 = buildDetailedCup({ cupMat: roofTintMat, liquidColor: '#7a1c28', scale: 0.95 });
      mug1.position.set(0.14, 0.78, -0.14);
      const mug2 = buildDetailedCup({ cupMat: sheetMat, liquidColor: '#7a1c28', scale: 0.95 });
      mug2.position.set(0.46, 0.78, -0.16);
      hobbyGroup.add(mug1, mug2);

      // Lush 3-Tier Indoor Christmas Tree with Skirt, Mini Presents, Star Topper & 12 Twinkling Bulbs!
      const treeGrp = new THREE.Group();
      treeGrp.position.set(1.22, 0, -0.62);
      hobbyGroup.add(treeGrp);

      const skirt = new THREE.Mesh(
        new THREE.CylinderGeometry(0.56, 0.62, 0.04, 18),
        roofTintMat
      );
      skirt.position.y = 0.02;
      const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.12, 0.42, 10), darkWoodMat);
      trunk.position.y = 0.21;
      treeGrp.add(skirt, trunk);

      const treeMat = new THREE.MeshStandardMaterial({ color: '#1f613b', roughness: 0.85 });
      const tiers: Array<[number, number, number]> = [
        [0.62, 0.82, 0.74],
        [0.48, 0.72, 1.24],
        [0.34, 0.62, 1.68],
      ];
      tiers.forEach(([r, h, y]) => {
        const cone = new THREE.Mesh(new THREE.ConeGeometry(r, h, 14), treeMat);
        cone.position.y = y;
        cone.castShadow = true;
        treeGrp.add(cone);
      });

      // Glowing 3D Golden Star Topper!
      const starTopMat = new THREE.MeshStandardMaterial({
        color: '#ffe885',
        emissive: '#ffd24c',
        emissiveIntensity: 1.2,
        metalness: 0.45,
        roughness: 0.22,
      });
      festiveLights.push(starTopMat);
      const starTop = new THREE.Mesh(new THREE.OctahedronGeometry(0.13, 0), starTopMat);
      starTop.scale.set(1, 1.25, 0.45);
      starTop.position.y = 2.08;
      treeGrp.add(starTop);

      // 12 Animated Twinkling Christmas Tree Ornaments spiraling around all 3 tiers!
      const bulbColors = ['#ff5757', '#ffd659', '#6ee7b7', '#ff9ecd'];
      for (let i = 0; i < 12; i++) {
        const t = i / 11;
        const a = i * 1.65;
        const r = 0.54 * (1 - t * 0.62);
        const y = 0.56 + t * 1.22;
        const col = bulbColors[i % bulbColors.length];
        const bMat = new THREE.MeshStandardMaterial({
          color: col,
          emissive: col,
          emissiveIntensity: 0.9,
          roughness: 0.25,
        });
        festiveLights.push(bMat);
        const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.055, 8, 8), bMat);
        bulb.position.set(Math.cos(a) * r, y, Math.sin(a) * r);
        treeGrp.add(bulb);
      }

      // 2 Cute mini wrapped presents tucked under the Christmas tree
      const under1 = buildGiftBox(0.24, 0.2, 0.24, '#f2cf78', '#bf1031');
      under1.position.set(-0.32, 0.04, 0.34);
      under1.rotation.y = 0.4;
      const under2 = buildGiftBox(0.2, 0.18, 0.22, '#fffaf4', '#2d6b45');
      under2.position.set(0.26, 0.04, 0.38);
      under2.rotation.y = -0.35;
      treeGrp.add(under1, under2);

      hobbyActorPos.set(hx - 0.15, 0, hz + 0.78);
      hobbyActorYaw = Math.PI;
      hobbyIsSeated = false;
      break;
    }

    // =========================================================================
    // 17. AIBA STUDIO (相葉雅兔陽光綠星屋) — Emerald Idol Guitar Corner, Green Penlights & Chiba 桂花樓 Table!
    // =========================================================================
    case 'aibaStudio': {
      const emeraldGlowMat = new THREE.MeshStandardMaterial({
        color: '#2eb86b',
        emissive: '#38e884',
        emissiveIntensity: 0.85,
        roughness: 0.25,
      });
      festiveLights.push(emeraldGlowMat);

      // Left corner: Mini Idol Rehearsal Stage with Amp, Mic Stand, Emerald Electric Guitar & Green Penlights!
      const stageBase = new THREE.Mesh(new THREE.BoxGeometry(1.48, 0.12, 1.15), darkMat);
      stageBase.position.set(-0.78, 0.06, -0.58);
      stageBase.receiveShadow = true;
      const stageTrim = new THREE.Mesh(new THREE.BoxGeometry(1.52, 0.035, 1.19), emeraldGlowMat);
      stageTrim.position.set(-0.78, 0.125, -0.58);
      hobbyGroup.add(stageBase, stageTrim);

      // Guitar Amp on stage back-left
      const amp = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.58, 0.38), darkMat);
      amp.position.set(-1.12, 0.41, -0.84);
      amp.castShadow = true;
      const ampFace = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.38, 0.03), emeraldGlowMat);
      ampFace.position.set(-1.12, 0.38, -0.64);
      const ampKnobs = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.06, 0.03), goldMat);
      ampKnobs.position.set(-1.12, 0.62, -0.64);
      hobbyGroup.add(amp, ampFace, ampKnobs);

      // Sleek Emerald Electric Guitar on stand!
      const eGuitar = new THREE.Group();
      eGuitar.position.set(-0.48, 0.12, -0.8);
      eGuitar.rotation.y = -0.25;
      hobbyGroup.add(eGuitar);
      const egBody = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.44, 0.075), emeraldGlowMat);
      egBody.position.set(0, 0.32, 0);
      egBody.castShadow = true;
      const egPickguard = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.24, 0.082), sheetMat);
      egPickguard.position.set(0.02, 0.3, 0);
      const egNeck = new THREE.Mesh(new THREE.BoxGeometry(0.065, 0.58, 0.04), woodMat);
      egNeck.position.set(0, 0.78, 0);
      const egHead = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.15, 0.04), darkMat);
      egHead.position.set(0.02, 1.12, 0);
      eGuitar.add(egBody, egPickguard, egNeck, egHead);

      // Stage Mic Stand + 3 Glowing Green Concert Penlights along front edge of mini-stage!
      const micBase = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.16, 0.035, 14), darkMat);
      micBase.position.set(-0.78, 0.14, -0.35);
      const micPole = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.018, 1.24, 8), chromeMat);
      micPole.position.set(-0.78, 0.76, -0.35);
      const micHead = new THREE.Mesh(new THREE.SphereGeometry(0.055, 10, 8), chromeMat);
      micHead.position.set(-0.78, 1.38, -0.3);
      hobbyGroup.add(micBase, micPole, micHead);

      for (let i = 0; i < 3; i++) {
        const penHandle = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.02, 0.09, 8), sheetMat);
        penHandle.position.set(-1.2 + i * 0.42, 0.17, -0.1);
        const penGlow = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.19, 8), emeraldGlowMat);
        penGlow.position.set(-1.2 + i * 0.42, 0.3, -0.1);
        hobbyGroup.add(penHandle, penGlow);
      }

      // Baseball + Wooden Bat resting against the stage side
      const bat = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.02, 0.76, 10), woodMat);
      bat.position.set(-1.46, 0.42, -0.45);
      bat.rotation.z = -0.16;
      const baseball = new THREE.Mesh(new THREE.SphereGeometry(0.072, 10, 8), sheetMat);
      baseball.position.set(-1.38, 0.19, -0.2);
      hobbyGroup.add(bat, baseball);

      // Right side: Cozy Chiba "桂花樓" (Keikarou) Dining Table with Golden Fried Rice, Gyoza & Oolong Tea!
      const diningTable = buildDetailedTable({
        width: 1.26,
        height: 0.64,
        depth: 0.88,
        topMat: woodMat,
        frameMat: darkWoodMat,
        knobMat: goldMat,
        splayed: true,
      });
      diningTable.position.set(0.88, 0, -0.35);
      hobbyGroup.add(diningTable);

      // Red Chinese restaurant plate with golden egg fried rice mound & scallions
      const ricePlate = new THREE.Mesh(
        new THREE.CylinderGeometry(0.24, 0.18, 0.055, 16),
        new THREE.MeshStandardMaterial({ color: '#c4312d', roughness: 0.45 })
      );
      ricePlate.position.set(0.68, 0.67, -0.32);
      const friedRice = new THREE.Mesh(
        new THREE.SphereGeometry(0.18, 12, 10),
        new THREE.MeshStandardMaterial({ color: '#f3cf76', roughness: 0.82 })
      );
      friedRice.scale.set(1.05, 0.52, 1.05);
      friedRice.position.set(0.68, 0.71, -0.32);
      hobbyGroup.add(ricePlate, friedRice);

      // Gyoza plate & hot oolong teacup
      const gyozaPlate = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.025, 0.18), sheetMat);
      gyozaPlate.position.set(1.16, 0.655, -0.45);
      for (let g = 0; g < 3; g++) {
        const gyoza = new THREE.Mesh(
          new THREE.CapsuleGeometry(0.032, 0.055, 6, 8),
          new THREE.MeshStandardMaterial({ color: '#e5b363', roughness: 0.68 })
        );
        gyoza.rotation.z = Math.PI / 2;
        gyoza.position.set(1.07 + g * 0.09, 0.685, -0.45);
        hobbyGroup.add(gyoza);
      }
      const teaCup = buildDetailedCup({ cupMat: sheetMat, liquidColor: '#8c5327', withSaucer: false, scale: 0.95 });
      teaCup.position.set(1.16, 0.64, -0.15);
      hobbyGroup.add(gyozaPlate, teaCup);

      // Dining chair for Keikarou fried rice spot (exact seat top y = 0.42!)
      const diningChair = buildDetailedStool({
        seatRadius: 0.36,
        seatHeight: 0.42,
        cushionMat: roofTintMat,
        legMat: darkWoodMat,
        trimMat: goldMat,
        withBackrest: true,
      });
      diningChair.position.set(0.88, 0, 0.66);
      hobbyGroup.add(diningChair);
      colliders.push({ x: hx + 0.88, z: hz - 0.35, radius: 0.68 });

      hobbyActorPos.set(hx - 0.78, 0, hz + 0.52);
      hobbyActorYaw = Math.PI;
      hobbyIsSeated = false;
      customHobbySpots = [
        {
          pos: new THREE.Vector3(hx - 0.78, 0, hz + 0.52),
          standPos: new THREE.Vector3(hx - 0.78, 0, hz + 0.92),
          yaw: Math.PI,
          isSeated: false,
          anim: 'pose',
          actionZh: '按 E 喺綠星舞台拎電結他彩排 🎸💚',
          actionEn: 'Press E — Rehearse on the Emerald Star Stage 🎸💚',
          statusZh: '企喺閃閃發光嘅綠星舞台前練電結他，準備開 Show！🎸💚✨',
          statusEn: 'Rehearsing electric guitar on the glowing emerald mini-stage! 🎸💚✨',
        },
        {
          pos: new THREE.Vector3(hx + 0.88, 0.42, hz + 0.66),
          standPos: new THREE.Vector3(hx + 0.88, 0, hz + 1.38),
          yaw: Math.PI,
          isSeated: true,
          anim: 'eating',
          actionZh: '按 E 坐低嘆相葉家「桂花樓」炒飯 🍜💚',
          actionEn: 'Press E — Enjoy Keikarou Signature Fried Rice 🍜💚',
          statusZh: '坐喺飯枱嘆住香噴噴黃金炒飯同煎餃，好有家嘅味道～ 🍜✨',
          statusEn: 'Enjoying sizzling golden fried rice & gyoza at the dining table~ 🍜✨',
        },
      ];
      break;
    }

    // =========================================================================
    // 18. OIL KINGS PALACE (油王黃金宮殿) — Golden Oil & Bullion Vault, Majlis Lounge & Tasting Bar!
    // =========================================================================
    case 'oilKingsPalace': {
      const canolaMat = new THREE.MeshStandardMaterial({ color: '#154132', roughness: 0.62 });
      const peanutMat = new THREE.MeshStandardMaterial({ color: '#731d29', roughness: 0.62 });
      const oilGlowMat = new THREE.MeshStandardMaterial({
        color: '#ffd966',
        emissive: '#f5b82e',
        emissiveIntensity: 0.55,
        roughness: 0.16,
        metalness: 0.25,
      });
      festiveLights.push(oilGlowMat);

      // 1. Back Illuminated Royal Oil & Gold Bullion Vault Cabinet!
      const vault = new THREE.Group();
      vault.position.set(0, 0, -1.02);
      hobbyGroup.add(vault);

      const vW = 2.28;
      const vH = 1.88;
      const vD = 0.48;
      const vBack = new THREE.Mesh(new THREE.BoxGeometry(vW, vH, 0.06), peanutMat);
      vBack.position.set(0, vH / 2, -vD / 2);
      const vCrown = new THREE.Mesh(new THREE.BoxGeometry(vW + 0.14, 0.1, vD + 0.08), goldMat);
      vCrown.position.y = vH;
      vault.add(vBack, vCrown);
      for (const sx of [-vW / 2, vW / 2]) {
        const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.055, vH, 10), goldMat);
        pillar.position.set(sx, vH / 2, vD / 2 - 0.04);
        vault.add(pillar);
      }
      for (const sy of [0.22, 0.82, 1.38]) {
        const sh = new THREE.Mesh(new THREE.BoxGeometry(vW, 0.048, vD), goldMat);
        sh.position.y = sy;
        vault.add(sh);
      }
      // Top shelf: Glowing Reserve Canola & Peanut Oil Decanters!
      for (let i = 0; i < 5; i++) {
        const bx = -0.82 + i * 0.41;
        const bottle = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.1, 0.28, 12), oilGlowMat);
        bottle.position.set(bx, 1.54, 0.02);
        const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.036, 0.11, 10), goldMat);
        neck.position.set(bx, 1.72, 0.02);
        const band = new THREE.Mesh(
          new THREE.CylinderGeometry(0.088, 0.092, 0.07, 12),
          i % 2 === 0 ? canolaMat : peanutMat
        );
        band.position.set(bx, 1.53, 0.02);
        vault.add(bottle, neck, band);
      }
      // Middle shelf: Gleaming Solid-Gold Bullion Pyramid!
      const bullionOffsets: Array<[number, number, number]> = [
        [-0.45, 0.89, 0.02],
        [-0.15, 0.89, 0.02],
        [0.15, 0.89, 0.02],
        [0.45, 0.89, 0.02],
        [-0.3, 1.0, 0.02],
        [0, 1.0, 0.02],
        [0.3, 1.0, 0.02],
        [0, 1.11, 0.02],
      ];
      for (const [gx, gy, gz] of bullionOffsets) {
        const bar = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.09, 0.18), goldMat);
        bar.position.set(gx, gy, gz);
        bar.castShadow = true;
        vault.add(bar);
      }

      // 2. Center Brass Arabian Majlis Low Table with Moroccan Teapot, Golden Oil Goblets & Dates!
      const majlisTable = new THREE.Group();
      majlisTable.position.set(0, 0, 0.08);
      hobbyGroup.add(majlisTable);

      const mTop = new THREE.Mesh(new THREE.CylinderGeometry(0.68, 0.64, 0.055, 24), goldMat);
      mTop.position.y = 0.42;
      mTop.castShadow = true;
      const mLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.34, 0.4, 12), peanutMat);
      mLeg.position.y = 0.2;
      majlisTable.add(mTop, mLeg);

      const moroccanPot = buildDetailedTeapot(goldMat, canolaMat, 1.15);
      moroccanPot.position.set(-0.2, 0.45, -0.08);
      majlisTable.add(moroccanPot);

      for (const [gx, gz] of [
        [0.2, -0.14],
        [0.26, 0.12],
        [-0.08, 0.24],
      ]) {
        const goblet = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.024, 0.11, 12), goldMat);
        goblet.position.set(gx, 0.5, gz);
        const oilTop = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.042, 0.014, 10), oilGlowMat);
        oilTop.position.set(gx, 0.555, gz);
        majlisTable.add(goblet, oilTop);
      }

      // 3. Royal Velvet Floor Cushions: Left (Canola Oil King), Right (Peanut Oil King), Front (VIP Guest!)
      const canolaCushion = buildDetailedFloorCushion(0.46, 0.18, canolaMat, goldMat);
      canolaCushion.position.set(-1.05, 0, 0.18);
      const peanutCushion = buildDetailedFloorCushion(0.46, 0.18, peanutMat, goldMat);
      peanutCushion.position.set(1.05, 0, 0.18);
      const guestCushion = buildDetailedFloorCushion(0.48, 0.18, roofTintMat, goldMat);
      guestCushion.position.set(0, 0, 1.12);
      hobbyGroup.add(canolaCushion, peanutCushion, guestCushion);
      colliders.push({ x: hx, z: hz + 0.08, radius: 0.72 });

      hobbyActorPos.set(hx, 0.18, hz + 1.12);
      hobbyActorYaw = Math.PI;
      hobbyIsSeated = true;
      customHobbySpots = [
        {
          pos: new THREE.Vector3(hx, 0.18, hz + 1.12),
          standPos: new THREE.Vector3(hx, 0, hz + 1.85),
          yaw: Math.PI,
          isSeated: true,
          anim: 'mulledWine',
          actionZh: '按 E 坐皇室軟墊嘆頂級靚油同薄荷茶 👑🫖',
          actionEn: 'Press E — Sit on Royal Cushion for Oil & Mint Tea 👑🫖',
          statusZh: '同兩位油王圍埋坐喺天鵝絨軟墊飲薄荷茶、品嚐黃金靚油～ 👑🛢️✨',
          statusEn: 'Lounging on the royal cushion with the Oil Kings sipping mint tea~ 👑🛢️✨',
        },
      ];
      break;
    }

    // =========================================================================
    // 19. BROTHER HOUSE (哥哥 & 皓皓兄弟小屋) — 皓皓兔's 256 Parcel Desk & 哥哥兔's Home Sushi Counter!
    // =========================================================================
    case 'brotherHouse': {
      // 1. Left side: 皓皓兔's Cozy 256 Concierge & Parcel Desk with Shiny Brass Reception Bell!
      const desk = buildDetailedTable({
        width: 1.38,
        height: 0.72,
        depth: 0.76,
        topMat: woodMat,
        frameMat: darkWoodMat,
        knobMat: goldMat,
        drawers: 2,
      });
      desk.position.set(-0.92, 0, -0.45);
      hobbyGroup.add(desk);

      // Shiny brass reception service bell (that GeGe loves to ring!)
      const bellRim = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.12, 0.025, 16), darkMat);
      bellRim.position.set(-0.56, 0.735, -0.24);
      const bellDome = new THREE.Mesh(
        new THREE.SphereGeometry(0.095, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.62),
        goldMat
      );
      bellDome.position.set(-0.56, 0.745, -0.24);
      const bellPlunger = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.032, 10), goldMat);
      bellPlunger.position.set(-0.56, 0.845, -0.24);
      hobbyGroup.add(bellRim, bellDome, bellPlunger);

      // Open 256 Parcel Logbook + stacked cardboard parcels + warm cocoa mug!
      const logTex = createCanvasTex(256, 160, (ctx, w, h) => {
        ctx.fillStyle = '#fffaf0';
        ctx.fillRect(0, 0, w, h);
        ctx.fillStyle = '#1b3149';
        ctx.fillRect(0, 0, w, 30);
        ctx.fillStyle = '#ffe599';
        ctx.font = 'bold 16px sans-serif';
        ctx.fillText('256 RESIDENCE PARCEL LOG', 16, 20);
        ctx.fillStyle = '#5c4d42';
        for (let y = 48; y <= 136; y += 22) {
          ctx.fillRect(16, y, 160, 6);
          ctx.fillStyle = '#2eb86b';
          ctx.fillRect(190, y - 2, 46, 10);
          ctx.fillStyle = '#5c4d42';
        }
      });
      const logBook = new THREE.Mesh(
        new THREE.BoxGeometry(0.42, 0.024, 0.28),
        new THREE.MeshStandardMaterial({ map: logTex, roughness: 0.8 })
      );
      logBook.position.set(-1.02, 0.735, -0.34);
      const parcelMat = new THREE.MeshStandardMaterial({ color: '#d4a672', roughness: 0.85 });
      const parcel1 = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.22, 0.24), parcelMat);
      parcel1.position.set(-1.38, 0.83, -0.58);
      const parcel2 = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.16, 0.2), parcelMat);
      parcel2.position.set(-1.36, 1.02, -0.58);
      parcel2.rotation.y = 0.24;
      const cocoa = buildDetailedCup({ cupMat: sheetMat, liquidColor: '#5c331c', scale: 0.9 });
      cocoa.position.set(-0.62, 0.72, -0.62);
      hobbyGroup.add(logBook, parcel1, parcel2, cocoa);

      // HaoHao's red-cushioned study chair (exact seat top y = 0.44!)
      const haohaoSeat = buildDetailedStool({
        seatRadius: 0.35,
        seatHeight: 0.44,
        cushionMat: new THREE.MeshStandardMaterial({ color: '#b91d2b', roughness: 0.8 }),
        legMat: darkWoodMat,
        trimMat: goldMat,
        withBackrest: true,
      });
      haohaoSeat.position.set(-0.92, 0, 0.56);
      hobbyGroup.add(haohaoSeat);

      // 2. Right side: 哥哥兔's Cedar Home Sushi Counter with Nigiri Platter, Knife & Sweeping Broom!
      const cedarMat = new THREE.MeshStandardMaterial({ color: '#c89b6a', roughness: 0.62 });
      const sushiBar = buildDetailedTable({
        width: 1.34,
        height: 0.78,
        depth: 0.78,
        topMat: cedarMat,
        frameMat: darkWoodMat,
        knobMat: goldMat,
        lowerShelf: true,
      });
      sushiBar.position.set(0.86, 0, -0.45);
      hobbyGroup.add(sushiBar);

      // Wooden sushi geta platter with salmon, tuna & tamago nigiri!
      const geta = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.04, 0.3), cedarMat);
      geta.position.set(0.76, 0.8, -0.36);
      hobbyGroup.add(geta);
      const riceMat = new THREE.MeshStandardMaterial({ color: '#faf8f2', roughness: 0.78 });
      const fishColors = ['#f27957', '#d13d42', '#f7cf60', '#f59272'];
      for (let i = 0; i < 4; i++) {
        const sx = 0.57 + i * 0.125;
        const rice = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.042, 0.14), riceMat);
        rice.position.set(sx, 0.84, -0.36);
        const fish = new THREE.Mesh(
          new THREE.BoxGeometry(0.086, 0.024, 0.16),
          new THREE.MeshStandardMaterial({ color: fishColors[i], roughness: 0.32 })
        );
        fish.position.set(sx, 0.87, -0.36);
        hobbyGroup.add(rice, fish);
      }

      // Chef knife, soy dish & matcha cup on sushi counter
      const blade = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.01, 0.055), chromeMat);
      blade.position.set(1.22, 0.79, -0.52);
      blade.rotation.y = -0.35;
      const kHandle = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.02, 0.12, 8), darkWoodMat);
      kHandle.rotation.z = Math.PI / 2;
      kHandle.rotation.y = -0.35;
      kHandle.position.set(1.38, 0.795, -0.46);
      const matchaCup = buildDetailedCup({ cupMat: roofTintMat, liquidColor: '#679c4c', withSaucer: false, scale: 0.9 });
      matchaCup.position.set(1.24, 0.78, -0.2);
      hobbyGroup.add(blade, kHandle, matchaCup);

      // GeGe's signature tidy sweeping broom leaning beside the counter!
      const broomStick = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 1.32, 8), woodMat);
      broomStick.position.set(1.64, 0.66, -0.6);
      broomStick.rotation.z = -0.15;
      const broomBristles = new THREE.Mesh(
        new THREE.ConeGeometry(0.14, 0.32, 8),
        new THREE.MeshStandardMaterial({ color: '#dec37c', roughness: 0.9 })
      );
      broomBristles.position.set(1.54, 0.16, -0.6);
      hobbyGroup.add(broomStick, broomBristles);
      colliders.push({ x: hx + 0.86, z: hz - 0.45, radius: 0.68 });

      hobbyActorPos.set(hx - 0.92, 0.44, hz + 0.56);
      hobbyActorYaw = Math.PI;
      hobbyIsSeated = true;
      customHobbySpots = [
        {
          pos: new THREE.Vector3(hx - 0.92, 0.44, hz + 0.56),
          standPos: new THREE.Vector3(hx - 0.92, 0, hz + 1.32),
          yaw: Math.PI,
          isSeated: true,
          anim: 'typing',
          actionZh: '按 E 坐皓皓書枱整理 256 包裹登記簿 🔔📦',
          actionEn: "Press E — Log 256 Parcels at HaoHao's Desk 🔔📦",
          statusZh: '坐喺皓皓張書枱整理 256 包裹單，仲忍唔住輕輕叮咗一下前台鐘～ 🔔📦',
          statusEn: 'Tidying 256 parcel logs at HaoHao’s desk (and giving the brass bell a gentle tap)~ 🔔📦',
        },
        {
          pos: new THREE.Vector3(hx + 0.86, 0, hz + 0.52),
          standPos: new THREE.Vector3(hx + 0.86, 0, hz + 0.95),
          yaw: Math.PI,
          isSeated: false,
          anim: 'cooking',
          actionZh: '按 E 喺哥哥壽司吧練習握三文魚壽司 🍣🔪',
          actionEn: "Press E — Practice Salmon Nigiri at GeGe's Counter 🍣🔪",
          statusZh: '喺哥哥兔嘅家庭壽司吧握緊新鮮三文魚同玉子壽司！🍣✨',
          statusEn: 'Hand-pressing fresh salmon & tamago nigiri at GeGe’s home sushi counter! 🍣✨',
        },
      ];
      break;
    }
  }

  return {
    hobbyActorPos,
    hobbyActorYaw,
    hobbyIsSeated,
    customHobbySpots,
    spinDisc,
    festiveLights,
    animatedOrbiters,
  };
}
