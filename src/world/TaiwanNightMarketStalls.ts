import * as THREE from 'three';
import { freezeStaticMatrices, IS_MOBILE } from '../config/performance';
import type { CircleCollider } from './CottageVillage';
import { getTerrainHeight } from './terrain';

export interface TaiwanNightMarketController {
  dartSpot: THREE.Vector3;
  dartYaw: number;
  bobaSpot: THREE.Vector3;
  bobaYaw: number;
  throwDart: () => { hit: boolean; poppedCount: number; totalCount: number; cleared: boolean };
  buyBoba: () => void;
  update: (dt: number, elapsed: number) => void;
}

interface BalloonTarget {
  mesh: THREE.Mesh;
  basePos: THREE.Vector3;
  color: THREE.Color;
  popped: boolean;
  phase: number;
}

interface FlyingDart {
  group: THREE.Group;
  start: THREE.Vector3;
  end: THREE.Vector3;
  progress: number;
  duration: number;
  targetIdx: number;
}

interface PopParticle {
  mesh: THREE.Mesh;
  vel: THREE.Vector3;
  life: number;
}

function createNightMarketSignTexture(
  titleZh: string,
  subEn: string,
  bgTop: string,
  bgBottom: string,
  borderHex: string
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 160;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createLinearGradient(0, 0, 512, 160);
    grad.addColorStop(0, bgTop);
    grad.addColorStop(1, bgBottom);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 512, 160);

    ctx.strokeStyle = borderHex;
    ctx.lineWidth = 8;
    ctx.strokeRect(8, 8, 496, 144);

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#fff9eb';
    ctx.font = 'bold 48px "Microsoft JhengHei", "PingFang TC", sans-serif';
    ctx.fillText(titleZh, 256, 68);

    ctx.fillStyle = '#ffe599';
    ctx.font = 'bold 22px "Segoe UI", system-ui, sans-serif';
    ctx.fillText(subEn, 256, 122);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Builds two authentic Taiwanese Night Market stalls directly behind 巨B's house (giantCabin):
 * 1) Balloon Dart Stall (台式夜市 · 掟飛鏢射氣球 🎯🎈)
 * 2) Bubble Tea Stall (台式夜市 · 黑糖珍珠奶茶 🧋)
 */
export function buildTaiwanNightMarketStalls(
  parent: THREE.Object3D,
  colliders: CircleCollider[],
  lampGlowMats: THREE.MeshStandardMaterial[],
  lampHaloMats: THREE.SpriteMaterial[],
  lampGlowTexture: THREE.Texture
): TaiwanNightMarketController {
  const root = new THREE.Group();
  parent.add(root);

  const staticGroup = new THREE.Group();
  root.add(staticGroup);

  // Place both stalls on the opposite (south/outer) side of the Scenic East Footpath ([41.8, 51.4] -> [48.6, 54.0]),
  // facing directly north-northwest across the footpath toward Giant B's house!
  const pathAx = 41.8;
  const pathAz = 51.4;
  const pathBx = 48.6;
  const pathBz = 54.0;
  const segDx = pathBx - pathAx;
  const segDz = pathBz - pathAz;
  const segLen = Math.hypot(segDx, segDz);
  const tanX = segDx / segLen;
  const tanZ = segDz / segLen;
  // Normal pointing from the south/outer side across the footpath toward Giant B's house (-Z / NNW)
  const fwdX = tanZ;
  const fwdZ = -tanX;
  const backX = -fwdX;
  const backZ = -fwdZ;

  const pathClearance = 3.55;
  const dartT = 0.2;
  const bobaT = 0.85;

  const dartCenterX = pathAx + segDx * dartT + backX * pathClearance;
  const dartCenterZ = pathAz + segDz * dartT + backZ * pathClearance;
  const dartCenterY = getTerrainHeight(dartCenterX, dartCenterZ);

  const bobaCenterX = pathAx + segDx * bobaT + backX * pathClearance;
  const bobaCenterZ = pathAz + segDz * bobaT + backZ * pathClearance;
  const bobaCenterY = getTerrainHeight(bobaCenterX, bobaCenterZ);

  // Stalls face directly toward the footpath (+fwd)
  const stallRotY = Math.atan2(fwdX, fwdZ);

  // Shared night-market materials
  const woodMat = new THREE.MeshStandardMaterial({ color: '#8d5b34', roughness: 0.78 });
  const darkWoodMat = new THREE.MeshStandardMaterial({ color: '#4d301d', roughness: 0.82 });
  const redCanopyMat = new THREE.MeshStandardMaterial({ color: '#cc2929', roughness: 0.72 });
  const creamCanopyMat = new THREE.MeshStandardMaterial({ color: '#fff4df', roughness: 0.78 });
  const amberCanopyMat = new THREE.MeshStandardMaterial({ color: '#d97b24', roughness: 0.72 });
  const steelMat = new THREE.MeshStandardMaterial({ color: '#cfd6de', metalness: 0.65, roughness: 0.28 });

  const lanternMat = new THREE.MeshStandardMaterial({
    color: '#ff4733',
    emissive: '#ff3b1f',
    emissiveIntensity: 0.95,
    roughness: 0.4,
  });
  lampGlowMats.push(lanternMat);

  const lanternHaloMat = new THREE.SpriteMaterial({
    map: lampGlowTexture,
    color: '#ff9052',
    transparent: true,
    opacity: 0.28,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  lampHaloMats.push(lanternHaloMat);

  const buildStallFrame = (
    gx: number,
    gy: number,
    gz: number,
    rotY: number,
    canopyA: THREE.Material,
    canopyB: THREE.Material,
    signTex: THREE.CanvasTexture
  ): THREE.Group => {
    const g = new THREE.Group();
    g.position.set(gx, gy, gz);
    g.rotation.y = rotY;
    staticGroup.add(g);

    // Warm wooden stall base counter
    const counter = new THREE.Mesh(new THREE.BoxGeometry(3.2, 1.0, 1.15), woodMat);
    counter.position.set(0, 0.5, 0.35);
    counter.castShadow = !IS_MOBILE;
    counter.receiveShadow = true;
    g.add(counter);

    const counterTop = new THREE.Mesh(new THREE.BoxGeometry(3.36, 0.09, 1.32), darkWoodMat);
    counterTop.position.set(0, 1.03, 0.35);
    counterTop.castShadow = !IS_MOBILE;
    g.add(counterTop);

    // 4 Corner posts
    for (const px of [-1.52, 1.52]) {
      for (const pz of [-0.88, 0.88]) {
        const post = new THREE.Mesh(new THREE.BoxGeometry(0.11, 2.75, 0.11), darkWoodMat);
        post.position.set(px, 1.375, pz);
        post.castShadow = !IS_MOBILE;
        g.add(post);
      }
    }

    // Sloped striped Taiwanese night-market canopy roof
    const stripeCount = 6;
    const stripeW = 3.54 / stripeCount;
    for (let i = 0; i < stripeCount; i++) {
      const stripe = new THREE.Mesh(
        new THREE.BoxGeometry(stripeW, 0.08, 2.35),
        i % 2 === 0 ? canopyA : canopyB
      );
      stripe.position.set(-1.77 + stripeW * (i + 0.5), 2.84, 0);
      stripe.rotation.x = 0.14;
      stripe.castShadow = !IS_MOBILE;
      g.add(stripe);
    }

    // Illuminated bilingual Taiwanese night-market signboard across the front eaves
    const signBoard = new THREE.Mesh(
      new THREE.BoxGeometry(2.92, 0.72, 0.1),
      new THREE.MeshStandardMaterial({
        map: signTex,
        emissive: new THREE.Color('#ffda9e'),
        emissiveMap: signTex,
        emissiveIntensity: 0.45,
        roughness: 0.45,
      })
    );
    signBoard.position.set(0, 2.52, 1.02);
    g.add(signBoard);

    // Glowing red Taiwanese night-market lanterns hanging on both corners
    for (const lx of [-1.45, 0, 1.45]) {
      const lantern = new THREE.Mesh(new THREE.SphereGeometry(0.16, 12, 10), lanternMat);
      lantern.scale.set(1, 1.28, 1);
      lantern.position.set(lx, 2.02, 1.04);
      g.add(lantern);

      const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.05, 8), darkWoodMat);
      cap.position.set(lx, 2.22, 1.04);
      g.add(cap);

      const halo = new THREE.Sprite(lanternHaloMat);
      halo.position.set(lx, 2.02, 1.08);
      halo.scale.set(1.5, 1.5, 1);
      g.add(halo);
    }

    return g;
  };

  // =========================================================================
  // 1. BALLOON DART STALL (台式夜市 · 掟飛鏢射氣球 🎯🎈)
  // =========================================================================
  const dartSignTex = createNightMarketSignTexture(
    '🎯 夜市掟飛鏢射氣球',
    'TAIWAN NIGHT MARKET · BALLOON DARTS',
    '#b81d24',
    '#7c1118',
    '#ffd266'
  );
  const dartStatic = buildStallFrame(
    dartCenterX,
    dartCenterY,
    dartCenterZ,
    stallRotY,
    redCanopyMat,
    creamCanopyMat,
    dartSignTex
  );

  // Back wooden balloon dartboard wall
  const boardMesh = new THREE.Mesh(
    new THREE.BoxGeometry(2.85, 1.75, 0.12),
    new THREE.MeshStandardMaterial({ color: '#2b2238', roughness: 0.85 })
  );
  boardMesh.position.set(0, 1.52, -0.82);
  dartStatic.add(boardMesh);

  // Tray of spare darts resting on the front counter
  const tray = new THREE.Mesh(
    new THREE.BoxGeometry(0.68, 0.05, 0.34),
    new THREE.MeshStandardMaterial({ color: '#e6be6c', roughness: 0.6 })
  );
  tray.position.set(0.75, 1.1, 0.45);
  dartStatic.add(tray);

  const dartColors = ['#ff4d6d', '#ffd166', '#4cc9f0', '#70e000'];
  for (let i = 0; i < 4; i++) {
    const spareDart = new THREE.Mesh(
      new THREE.CylinderGeometry(0.014, 0.014, 0.24, 6),
      new THREE.MeshStandardMaterial({ color: dartColors[i], roughness: 0.4 })
    );
    spareDart.rotation.z = Math.PI / 2;
    spareDart.position.set(0.75, 1.14, 0.34 + i * 0.07);
    dartStatic.add(spareDart);
  }

  // Dynamic group for balloons, flying darts, and pop confetti particles
  const dartDynamic = new THREE.Group();
  dartDynamic.position.set(dartCenterX, dartCenterY, dartCenterZ);
  dartDynamic.rotation.y = stallRotY;
  root.add(dartDynamic);

  const balloonPalette = [
    '#ff4d6d',
    '#ffd166',
    '#4cc9f0',
    '#80ed99',
    '#ff9f1c',
    '#c77dff',
    '#ff758f',
    '#00bbf9',
    '#f9c74f',
    '#90be6d',
    '#f72585',
    '#48cae4',
  ];
  const balloonGeo = new THREE.SphereGeometry(0.18, 14, 12);
  const balloons: BalloonTarget[] = [];
  for (let row = 0; row < 3; row++) {
    for (let col = 0; col < 4; col++) {
      const idx = row * 4 + col;
      const colHex = balloonPalette[idx % balloonPalette.length];
      const bMat = new THREE.MeshStandardMaterial({
        color: colHex,
        roughness: 0.25,
        metalness: 0.08,
      });
      const mesh = new THREE.Mesh(balloonGeo, bMat);
      mesh.scale.set(0.95, 1.16, 0.88);
      const bx = -0.96 + col * 0.64;
      const by = 1.98 - row * 0.46;
      const bz = -0.62;
      mesh.position.set(bx, by, bz);
      dartDynamic.add(mesh);
      balloons.push({
        mesh,
        basePos: new THREE.Vector3(bx, by, bz),
        color: new THREE.Color(colHex),
        popped: false,
        phase: idx * 0.7,
      });
    }
  }

  const flyingDarts: FlyingDart[] = [];
  const popParticles: PopParticle[] = [];
  let refillTimer = 0;

  const spawnPopBurst = (pos: THREE.Vector3, color: THREE.Color): void => {
    const pMat = new THREE.MeshBasicMaterial({ color });
    const pGeo = new THREE.BoxGeometry(0.06, 0.06, 0.06);
    for (let i = 0; i < 10; i++) {
      const mesh = new THREE.Mesh(pGeo, pMat);
      mesh.position.copy(pos);
      dartDynamic.add(mesh);
      popParticles.push({
        mesh,
        vel: new THREE.Vector3(
          (Math.random() - 0.5) * 3.4,
          1.2 + Math.random() * 2.4,
          0.6 + Math.random() * 2.2
        ),
        life: 0.55 + Math.random() * 0.25,
      });
    }
  };

  // =========================================================================
  // 2. BUBBLE TEA STALL (台式夜市 · 黑糖珍珠奶茶 🧋)
  // =========================================================================
  const bobaSignTex = createNightMarketSignTexture(
    '🧋 台式黑糖珍珠奶茶',
    'TAIWAN NIGHT MARKET · BOBA MILK TEA',
    '#8c4618',
    '#4a220b',
    '#ffd97d'
  );
  const bobaStatic = buildStallFrame(
    bobaCenterX,
    bobaCenterY,
    bobaCenterZ,
    stallRotY,
    amberCanopyMat,
    creamCanopyMat,
    bobaSignTex
  );

  // Boba cup sealing machine + stainless tea shaker on counter
  const sealer = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.62, 0.44), steelMat);
  sealer.position.set(-1.05, 1.38, 0.28);
  bobaStatic.add(sealer);

  const shaker = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.065, 0.34, 12), steelMat);
  shaker.position.set(-0.48, 1.24, 0.36);
  bobaStatic.add(shaker);

  // Glass jar of shiny brown-sugar tapioca pearls (黑糖珍珠)
  const jarGlass = new THREE.Mesh(
    new THREE.CylinderGeometry(0.16, 0.16, 0.34, 16),
    new THREE.MeshStandardMaterial({ color: '#fff8ec', transparent: true, opacity: 0.42, roughness: 0.15 })
  );
  jarGlass.position.set(0.18, 1.24, 0.32);
  const pearlsFill = new THREE.Mesh(
    new THREE.CylinderGeometry(0.14, 0.14, 0.2, 14),
    new THREE.MeshStandardMaterial({ color: '#2b1912', roughness: 0.25 })
  );
  pearlsFill.position.set(0.18, 1.18, 0.32);
  bobaStatic.add(jarGlass, pearlsFill);

  // Dynamic group for featured boba cup bounce when buying!
  const bobaDynamic = new THREE.Group();
  bobaDynamic.position.set(bobaCenterX, bobaCenterY, bobaCenterZ);
  bobaDynamic.rotation.y = stallRotY;
  root.add(bobaDynamic);

  const makeBobaCup = (x: number, y: number, z: number, strawHex: string): THREE.Group => {
    const cup = new THREE.Group();
    cup.position.set(x, y, z);
    const teaBody = new THREE.Mesh(
      new THREE.CylinderGeometry(0.095, 0.068, 0.28, 14),
      new THREE.MeshStandardMaterial({ color: '#d8ab79', roughness: 0.35 })
    );
    teaBody.position.y = 0.14;
    const pearlBase = new THREE.Mesh(
      new THREE.CylinderGeometry(0.076, 0.066, 0.08, 14),
      new THREE.MeshStandardMaterial({ color: '#24140e', roughness: 0.3 })
    );
    pearlBase.position.y = 0.045;
    const lid = new THREE.Mesh(
      new THREE.SphereGeometry(0.095, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.5),
      new THREE.MeshStandardMaterial({ color: '#ffffff', transparent: true, opacity: 0.65, roughness: 0.15 })
    );
    lid.position.y = 0.28;
    const straw = new THREE.Mesh(
      new THREE.CylinderGeometry(0.018, 0.018, 0.38, 8),
      new THREE.MeshStandardMaterial({ color: strawHex, roughness: 0.45 })
    );
    straw.position.set(0.015, 0.24, 0);
    straw.rotation.z = -0.1;
    cup.add(teaBody, pearlBase, lid, straw);
    return cup;
  };

  const featuredCup = makeBobaCup(0.82, 1.08, 0.42, '#ff6b81');
  bobaDynamic.add(featuredCup);
  bobaDynamic.add(makeBobaCup(1.12, 1.08, 0.32, '#ffd166'));
  bobaDynamic.add(makeBobaCup(0.56, 1.08, 0.32, '#4cc9f0'));

  let bobaBounceTimer = 0;

  // Colliders for both stalls
  colliders.push(
    { x: dartCenterX, z: dartCenterZ, radius: 1.85, height: 2.9 },
    { x: bobaCenterX, z: bobaCenterZ, radius: 1.85, height: 2.9 }
  );

  // Player interaction spots right in front of each stall
  const dartSpot = new THREE.Vector3(
    dartCenterX + fwdX * 2.25,
    getTerrainHeight(dartCenterX + fwdX * 2.25, dartCenterZ + fwdZ * 2.25),
    dartCenterZ + fwdZ * 2.25
  );
  const bobaSpot = new THREE.Vector3(
    bobaCenterX + fwdX * 2.25,
    getTerrainHeight(bobaCenterX + fwdX * 2.25, bobaCenterZ + fwdZ * 2.25),
    bobaCenterZ + fwdZ * 2.25
  );
  const faceStallYaw = Math.atan2(backX, backZ);

  freezeStaticMatrices(staticGroup);

  return {
    dartSpot,
    dartYaw: faceStallYaw,
    bobaSpot,
    bobaYaw: faceStallYaw,
    throwDart() {
      // Pick a random unpopped balloon target
      const available = balloons
        .map((b, i) => ({ b, i }))
        .filter((e) => !e.b.popped && !flyingDarts.some((d) => d.targetIdx === e.i));
      if (available.length === 0) {
        // Refill immediately if all balloons are currently popped
        for (const b of balloons) {
          b.popped = false;
          b.mesh.visible = true;
        }
        refillTimer = 0;
        return { hit: false, poppedCount: 0, totalCount: balloons.length, cleared: false };
      }

      const chosen = available[Math.floor(Math.random() * available.length)];
      const dartGroup = new THREE.Group();
      const shaft = new THREE.Mesh(
        new THREE.CylinderGeometry(0.016, 0.012, 0.26, 6),
        new THREE.MeshStandardMaterial({
          color: dartColors[Math.floor(Math.random() * dartColors.length)],
          roughness: 0.35,
        })
      );
      shaft.rotation.x = Math.PI / 2;
      const tip = new THREE.Mesh(
        new THREE.ConeGeometry(0.018, 0.07, 6),
        steelMat
      );
      tip.rotation.x = -Math.PI / 2;
      tip.position.z = -0.16;
      dartGroup.add(shaft, tip);

      const start = new THREE.Vector3((Math.random() - 0.5) * 0.4, 1.35, 1.55);
      const end = chosen.b.basePos.clone();
      dartGroup.position.copy(start);
      dartDynamic.add(dartGroup);

      flyingDarts.push({
        group: dartGroup,
        start,
        end,
        progress: 0,
        duration: 0.26,
        targetIdx: chosen.i,
      });

      const willPoppedCount = balloons.filter((b) => b.popped).length + flyingDarts.length;
      return {
        hit: true,
        poppedCount: Math.min(balloons.length, willPoppedCount),
        totalCount: balloons.length,
        cleared: willPoppedCount >= balloons.length,
      };
    },
    buyBoba() {
      bobaBounceTimer = 0.72;
    },
    update(dt: number, elapsed: number) {
      const clampedDt = Math.min(dt, 0.1);

      // Gentle balloon bobbing
      for (const b of balloons) {
        if (!b.popped) {
          b.mesh.position.y = b.basePos.y + Math.sin(elapsed * 2.6 + b.phase) * 0.025;
        }
      }

      // Update flying darts
      for (let i = flyingDarts.length - 1; i >= 0; i--) {
        const d = flyingDarts[i];
        d.progress += clampedDt / d.duration;
        const t = Math.min(1, d.progress);
        d.group.position.lerpVectors(d.start, d.end, t);
        d.group.position.y += Math.sin(t * Math.PI) * 0.28;
        if (t >= 1) {
          dartDynamic.remove(d.group);
          flyingDarts.splice(i, 1);
          const target = balloons[d.targetIdx];
          if (target && !target.popped) {
            target.popped = true;
            target.mesh.visible = false;
            spawnPopBurst(target.basePos, target.color);
            if (balloons.every((b) => b.popped)) {
              refillTimer = 2.2;
            }
          }
        }
      }

      // Update confetti burst particles
      for (let i = popParticles.length - 1; i >= 0; i--) {
        const p = popParticles[i];
        p.life -= clampedDt;
        p.vel.y -= 7.2 * clampedDt;
        p.mesh.position.addScaledVector(p.vel, clampedDt);
        p.mesh.rotation.x += 8 * clampedDt;
        p.mesh.rotation.y += 6 * clampedDt;
        if (p.life <= 0) {
          dartDynamic.remove(p.mesh);
          popParticles.splice(i, 1);
        }
      }

      // Auto-refill all balloons after full clear
      if (refillTimer > 0) {
        refillTimer -= clampedDt;
        if (refillTimer <= 0) {
          for (const b of balloons) {
            b.popped = false;
            b.mesh.visible = true;
          }
        }
      }

      // Boba cup celebratory bounce when player buys a drink
      if (bobaBounceTimer > 0) {
        bobaBounceTimer = Math.max(0, bobaBounceTimer - clampedDt);
        const phase = 1 - bobaBounceTimer / 0.72;
        featuredCup.position.y = 1.08 + Math.sin(phase * Math.PI * 2) * 0.14 * (1 - phase * 0.4);
        featuredCup.rotation.y = phase * Math.PI * 2;
      } else {
        featuredCup.position.y = 1.08;
        featuredCup.rotation.y = 0;
      }
    },
  };
}
