import * as THREE from 'three';
import { freezeStaticMatrices } from '../config/performance';
import { BUILDING_256_CENTER, getTerrainHeight } from './terrain';
import type { CircleCollider, CottageDoorSpot } from './CottageVillage';

function seededRand(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

interface FacadeTexturePair {
  map: THREE.CanvasTexture;
  emissiveMap: THREE.CanvasTexture;
}

/**
 * Generates a crisp architectural facade texture (and matching warm-lit window emissive map)
 * matching the stepped white-grid + dark-bronze ribbed cladding + tall window rhythm.
 */
function createBayFacadeTextures(floors: number, seed: number): FacadeTexturePair {
  const w = 256;
  const floorPx = 96;
  const h = floors * floorPx;

  const colorCanvas = document.createElement('canvas');
  colorCanvas.width = w;
  colorCanvas.height = h;
  const ctx = colorCanvas.getContext('2d')!;

  const emCanvas = document.createElement('canvas');
  emCanvas.width = w;
  emCanvas.height = h;
  const eCtx = emCanvas.getContext('2d')!;

  const rand = seededRand(seed);

  // Base white structural grid background
  ctx.fillStyle = '#eff2f6';
  ctx.fillRect(0, 0, w, h);

  // Black base for emissive map (non-emissive everywhere except lit windows)
  eCtx.fillStyle = '#000000';
  eCtx.fillRect(0, 0, w, h);

  const outerFrameX = 12;
  const slabH = 11;
  const innerW = w - outerFrameX * 2;
  const innerH = floorPx - slabH;

  // Alternating layout per floor: 3 vertical modules across the bay width
  // Each module has a tall window + a dark-bronze ribbed cladding panel
  const cols = 3;
  const colW = innerW / cols;

  for (let f = 0; f < floors; f++) {
    const fy = f * floorPx + slabH;

    // Slight horizontal shadow right below each white floor slab
    ctx.fillStyle = 'rgba(28, 34, 44, 0.14)';
    ctx.fillRect(outerFrameX, fy, innerW, 4);

    for (let c = 0; c < cols; c++) {
      const cx = outerFrameX + c * colW;
      // Subtle floor-to-floor rhythmic variation like the real building
      const flipPattern = (f + c) % 4 === 1;
      const cladW = Math.round(colW * 0.44);
      const winW = colW - cladW - 4;
      const cladX = flipPattern ? cx + winW + 4 : cx + 2;
      const winX = flipPattern ? cx + 2 : cx + cladW + 2;

      // 1. Dark bronze / espresso vertical ribbed cladding panel
      ctx.fillStyle = '#3d251e';
      ctx.fillRect(cladX, fy, cladW, innerH);

      const ribStep = 5;
      for (let rx = cladX + 2; rx < cladX + cladW - 1; rx += ribStep) {
        ctx.fillStyle = '#56372d';
        ctx.fillRect(rx, fy, 2, innerH);
        ctx.fillStyle = '#281712';
        ctx.fillRect(rx + 2, fy, 1, innerH);
      }

      // 2. Tall modern apartment window with crisp white frame & mullions
      const isLit = rand() < 0.24;
      const pad = 2;
      const wx = winX + pad;
      const wy = fy + pad;
      const ww = Math.max(8, winW - pad * 2);
      const wh = innerH - pad * 2;

      // Window outer trim
      ctx.fillStyle = '#dfe5ec';
      ctx.fillRect(winX, fy, winW, innerH);

      if (isLit) {
        const grad = ctx.createLinearGradient(wx, wy, wx, wy + wh);
        grad.addColorStop(0, '#fff5cc');
        grad.addColorStop(0.65, '#ffe08f');
        grad.addColorStop(1, '#f3be62');
        ctx.fillStyle = grad;
        ctx.fillRect(wx, wy, ww, wh);

        // Emissive glow for lit room
        eCtx.fillStyle = '#ffd985';
        eCtx.fillRect(wx, wy, ww, wh);
      } else {
        const grad = ctx.createLinearGradient(wx, wy, wx + ww, wy + wh);
        grad.addColorStop(0, '#4f6a84');
        grad.addColorStop(0.45, '#6a89a6');
        grad.addColorStop(1, '#3f576f');
        ctx.fillStyle = grad;
        ctx.fillRect(wx, wy, ww, wh);

        // Soft diagonal glass reflection streak
        ctx.fillStyle = 'rgba(225, 240, 255, 0.16)';
        ctx.beginPath();
        ctx.moveTo(wx, wy + wh * 0.15);
        ctx.lineTo(wx + ww, wy);
        ctx.lineTo(wx + ww, wy + wh * 0.25);
        ctx.lineTo(wx, wy + wh * 0.42);
        ctx.closePath();
        ctx.fill();
      }

      // Crisp horizontal & vertical window mullions
      ctx.fillStyle = '#e7ecf2';
      ctx.fillRect(wx, wy + Math.round(wh * 0.56), ww, 3);
      ctx.fillRect(wx + Math.round(ww * 0.5) - 1, wy, 2, wh);
      if (isLit) {
        eCtx.fillStyle = '#000000';
        eCtx.fillRect(wx, wy + Math.round(wh * 0.56), ww, 3);
        eCtx.fillRect(wx + Math.round(ww * 0.5) - 1, wy, 2, wh);
      }
    }
  }

  // Crisp top horizontal white cap line
  ctx.fillStyle = '#f2f5f9';
  ctx.fillRect(0, 0, w, slabH);

  const map = new THREE.CanvasTexture(colorCanvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 4;

  const emissiveMap = new THREE.CanvasTexture(emCanvas);
  emissiveMap.colorSpace = THREE.SRGBColorSpace;

  return { map, emissiveMap };
}

/**
 * Generates a cohesive side-wall texture (white horizontal bands + dark bronze ribbed panels + narrow side windows).
 */
function createSideFacadeTexture(floors: number, seed: number): THREE.CanvasTexture {
  const w = 192;
  const floorPx = 64;
  const h = floors * floorPx;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;
  const rand = seededRand(seed);

  ctx.fillStyle = '#eef1f5';
  ctx.fillRect(0, 0, w, h);

  const slabH = 8;
  const borderX = 10;
  const innerW = w - borderX * 2;
  const innerH = floorPx - slabH;

  for (let f = 0; f < floors; f++) {
    const fy = f * floorPx + slabH;
    // Dark bronze ribbed side cladding
    ctx.fillStyle = '#3f2720';
    ctx.fillRect(borderX, fy, innerW, innerH);
    for (let rx = borderX + 3; rx < borderX + innerW - 2; rx += 6) {
      ctx.fillStyle = '#53352b';
      ctx.fillRect(rx, fy, 2, innerH);
    }

    // Two tidy side windows per floor
    for (const wxFrac of [0.22, 0.64]) {
      const wx = borderX + Math.round(innerW * wxFrac);
      const ww = 24;
      const wy = fy + 4;
      const wh = innerH - 8;
      ctx.fillStyle = '#dfe5ec';
      ctx.fillRect(wx - 2, wy - 2, ww + 4, wh + 4);
      ctx.fillStyle = rand() < 0.18 ? '#ffe399' : '#58748f';
      ctx.fillRect(wx, wy, ww, wh);
      ctx.fillStyle = '#e6ebf2';
      ctx.fillRect(wx, wy + Math.round(wh * 0.55), ww, 2);
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

/**
 * Creates a crisp, high-contrast "256" house number signage texture.
 */
function createHouseNumberTexture(
  width: number,
  height: number,
  options: { bg: string; border: string; text: string; subtitle?: string }
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = options.bg;
  ctx.fillRect(0, 0, width, height);

  // Sleek architectural inset border
  const pad = Math.round(Math.min(width, height) * 0.08);
  ctx.strokeStyle = options.border;
  ctx.lineWidth = Math.max(4, Math.round(Math.min(width, height) * 0.035));
  ctx.strokeRect(pad, pad, width - pad * 2, height - pad * 2);

  // Main "256" numerals
  ctx.fillStyle = options.text;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const mainFontSize = options.subtitle ? Math.round(height * 0.52) : Math.round(height * 0.64);
  ctx.font = `800 ${mainFontSize}px "Segoe UI", system-ui, sans-serif`;
  ctx.fillText('256', width / 2, options.subtitle ? height * 0.44 : height * 0.52);

  if (options.subtitle) {
    ctx.fillStyle = options.border;
    ctx.font = `600 ${Math.round(height * 0.15)}px "Segoe UI", system-ui, sans-serif`;
    ctx.fillText(options.subtitle, width / 2, height * 0.78);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

/**
 * Builds the landmark stepped modern apartment building "No. 256" (門牌256)
 * right beside the Village Parking Lot, inspired by the stepped white-grid
 * & dark-bronze vertical-cladding residential tower.
 */
export function buildApartment256(
  parent: THREE.Object3D,
  colliders: CircleCollider[],
  cottageDoors?: CottageDoorSpot[]
): void {
  const cx = BUILDING_256_CENTER.x;
  const cz = BUILDING_256_CENTER.z;
  const cy = getTerrainHeight(cx, cz);

  const group = new THREE.Group();
  group.position.set(cx, cy, cz);
  // Face North (-Z) toward the village plaza & outer ring road;
  // local -X is East (directly adjacent to the Parking Lot), local +X is West.
  group.rotation.y = Math.PI;

  const whiteFrameMat = new THREE.MeshStandardMaterial({
    color: '#f2f4f8',
    roughness: 0.62,
    metalness: 0.05,
  });
  const roofMat = new THREE.MeshStandardMaterial({
    color: '#c8cfd8',
    roughness: 0.88,
  });
  const railingMat = new THREE.MeshStandardMaterial({
    color: '#dde4ed',
    roughness: 0.45,
    metalness: 0.35,
  });
  const darkBronzeMat = new THREE.MeshStandardMaterial({
    color: '#3a241d',
    roughness: 0.58,
    metalness: 0.22,
  });
  const lobbyGlassMat = new THREE.MeshStandardMaterial({
    color: '#fff4d4',
    emissive: '#ffcf70',
    emissiveIntensity: 0.52,
    roughness: 0.2,
    metalness: 0.08,
  });
  const doorGlassMat = new THREE.MeshStandardMaterial({
    color: '#d8ebf8',
    emissive: '#ffe9b8',
    emissiveIntensity: 0.35,
    roughness: 0.16,
    metalness: 0.15,
  });
  const plazaMat = new THREE.MeshStandardMaterial({
    color: '#d7d3cb',
    roughness: 0.92,
  });
  const curbMat = new THREE.MeshStandardMaterial({
    color: '#c2bdb4',
    roughness: 0.88,
  });
  const hedgeMat = new THREE.MeshStandardMaterial({
    color: '#639b57',
    roughness: 0.88,
  });
  const planterMat = new THREE.MeshStandardMaterial({
    color: '#5a524c',
    roughness: 0.82,
  });
  const warmLightMat = new THREE.MeshStandardMaterial({
    color: '#fff8dc',
    emissive: '#ffd97d',
    emissiveIntensity: 0.95,
    roughness: 0.2,
  });

  // 1. Paved Concrete Plaza Apron + Walkway connecting seamlessly to the Parking Lot (-X side)
  const plaza = new THREE.Mesh(new THREE.BoxGeometry(26.4, 0.1, 11.4), plazaMat);
  plaza.position.set(-0.9, 0.01, 0.55);
  plaza.receiveShadow = true;
  group.add(plaza);

  // Subtle paved edge curbs along the front & sides of the plaza
  const frontCurb = new THREE.Mesh(new THREE.BoxGeometry(26.4, 0.12, 0.24), curbMat);
  frontCurb.position.set(-0.9, 0.05, 6.22);
  frontCurb.receiveShadow = true;
  group.add(frontCurb);

  // 2. Ground-Floor Warm-Lit Glazed Arcade / Lobby Base
  const bayCount = 9;
  const bayWidth = 2.48;
  const totalWidth = bayCount * bayWidth; // 22.32
  const groundH = 2.45;
  const baseDepth = 7.4;

  // Recessed glowing ground-floor glass core
  const groundCore = new THREE.Mesh(
    new THREE.BoxGeometry(totalWidth - 0.55, groundH - 0.12, baseDepth - 0.55),
    lobbyGlassMat
  );
  groundCore.position.set(0, groundH / 2 + 0.05, 0);
  groundCore.receiveShadow = true;
  group.add(groundCore);

  // Ground-floor horizontal white fascia beam (separates ground floor from upper stories)
  const fasciaBeam = new THREE.Mesh(
    new THREE.BoxGeometry(totalWidth + 0.28, 0.28, baseDepth + 0.36),
    whiteFrameMat
  );
  fasciaBeam.position.set(0, groundH + 0.08, 0);
  fasciaBeam.castShadow = true;
  fasciaBeam.receiveShadow = true;
  group.add(fasciaBeam);

  // Ground-floor structural white columns + dark window mullions along front & back
  const colGeo = new THREE.BoxGeometry(0.24, groundH, 0.28);
  const mullionGeo = new THREE.BoxGeometry(0.06, groundH - 0.18, 0.08);
  for (let i = 0; i <= bayCount; i++) {
    const lx = -totalWidth / 2 + i * bayWidth;
    for (const zSide of [-1, 1]) {
      const col = new THREE.Mesh(colGeo, whiteFrameMat);
      col.position.set(lx, groundH / 2 + 0.05, zSide * (baseDepth / 2 - 0.06));
      col.castShadow = true;
      col.receiveShadow = true;
      group.add(col);
    }
    // Mid-bay vertical bronze mullion for realistic glazed storefront look
    if (i < bayCount) {
      const midX = lx + bayWidth / 2;
      for (const zSide of [-1, 1]) {
        const mull = new THREE.Mesh(mullionGeo, darkBronzeMat);
        mull.position.set(midX, groundH / 2 + 0.05, zSide * (baseDepth / 2 - 0.24));
        group.add(mull);
      }
    }
  }

  // 3. Nine Stepped Upper Apartment Bays (left-to-right rising silhouette matching the photo!)
  // Local -X (i=0) is closest to the parking lot; local +X (i=8) is far west.
  const bayUpperFloors = [4, 5, 6, 7, 8, 9, 10, 9, 8];
  const floorH = 1.32;

  for (let i = 0; i < bayCount; i++) {
    const floors = bayUpperFloors[i];
    const upperH = floors * floorH;
    const bx = -totalWidth / 2 + (i + 0.5) * bayWidth;
    // Gentle architectural depth relief between neighboring bays (like the stepped facade in the photo)
    const zOffset = i === 6 ? 0.22 : (i % 2 === 1 ? 0.12 : 0.0);
    const bayDepth = baseDepth + (i === 6 ? 0.36 : 0.18);

    const { map: facadeMap, emissiveMap } = createBayFacadeTextures(floors, 2560 + i * 97);
    const sideMap = createSideFacadeTexture(floors, 5120 + i * 53);

    const frontBackMat = new THREE.MeshStandardMaterial({
      map: facadeMap,
      emissive: new THREE.Color('#ffd980'),
      emissiveMap,
      emissiveIntensity: 0.72,
      roughness: 0.52,
      metalness: 0.08,
    });
    const sideWallMat = new THREE.MeshStandardMaterial({
      map: sideMap,
      roughness: 0.65,
      metalness: 0.06,
    });

    // BoxGeometry material order: +X, -X, +Y, -Y, +Z, -Z
    const bayMesh = new THREE.Mesh(
      new THREE.BoxGeometry(bayWidth - 0.04, upperH, bayDepth),
      [sideWallMat, sideWallMat, roofMat, whiteFrameMat, frontBackMat, frontBackMat]
    );
    bayMesh.position.set(bx, groundH + 0.22 + upperH / 2, zOffset);
    bayMesh.castShadow = true;
    bayMesh.receiveShadow = true;
    group.add(bayMesh);

    // Protruding 3D white vertical frame pilasters on front & back edges of each bay
    const pilasterGeo = new THREE.BoxGeometry(0.14, upperH + 0.22, 0.16);
    for (const xSide of [-1, 1]) {
      for (const zSide of [-1, 1]) {
        const pilaster = new THREE.Mesh(pilasterGeo, whiteFrameMat);
        pilaster.position.set(
          bx + xSide * (bayWidth / 2 - 0.07),
          groundH + 0.22 + upperH / 2,
          zOffset + zSide * (bayDepth / 2 + 0.02)
        );
        pilaster.castShadow = true;
        group.add(pilaster);
      }
    }

    // Crisp 3D white roof parapet coping capping each stepped bay
    const roofY = groundH + 0.22 + upperH;
    const parapet = new THREE.Mesh(
      new THREE.BoxGeometry(bayWidth + 0.08, 0.22, bayDepth + 0.16),
      whiteFrameMat
    );
    parapet.position.set(bx, roofY + 0.11, zOffset);
    parapet.castShadow = true;
    parapet.receiveShadow = true;
    group.add(parapet);

    // Thin metallic rooftop safety railings along the top edge (visible on every stepped roof in the photo)
    const railY = roofY + 0.52;
    const railFront = new THREE.Mesh(
      new THREE.BoxGeometry(bayWidth - 0.12, 0.045, 0.045),
      railingMat
    );
    railFront.position.set(bx, railY, zOffset + bayDepth / 2 - 0.08);
    const railBack = railFront.clone();
    railBack.position.set(bx, railY, zOffset - bayDepth / 2 + 0.08);
    group.add(railFront, railBack);

    const postGeo = new THREE.BoxGeometry(0.035, 0.34, 0.035);
    for (const pxOff of [-bayWidth * 0.4, 0, bayWidth * 0.4]) {
      const pF = new THREE.Mesh(postGeo, railingMat);
      pF.position.set(bx + pxOff, roofY + 0.37, zOffset + bayDepth / 2 - 0.08);
      const pB = pF.clone();
      pB.position.set(bx + pxOff, roofY + 0.37, zOffset - bayDepth / 2 + 0.08);
      group.add(pF, pB);
    }
  }

  // 4. Main Entrance Lobby Portal & Prominent "256" House Number Signage (facing North / Ring Road)
  // Positioned near bay 2-3 (local x = -4.96) so it's super welcoming from both the village crosswalk and parking lot
  const entranceX = -4.96;
  const frontZ = baseDepth / 2;

  // Sleek dark-bronze entrance frame & double glass doors
  const doorSurround = new THREE.Mesh(
    new THREE.BoxGeometry(2.75, 2.32, 0.22),
    darkBronzeMat
  );
  doorSurround.position.set(entranceX, 1.21, frontZ - 0.12);
  group.add(doorSurround);

  for (const dSide of [-1, 1]) {
    const doorPane = new THREE.Mesh(new THREE.BoxGeometry(1.12, 2.08, 0.08), doorGlassMat);
    doorPane.position.set(entranceX + dSide * 0.62, 1.12, frontZ - 0.02);
    group.add(doorPane);

    const handle = new THREE.Mesh(
      new THREE.CylinderGeometry(0.022, 0.022, 0.56, 8),
      railingMat
    );
    handle.position.set(entranceX + dSide * 0.14, 1.12, frontZ + 0.06);
    group.add(handle);
  }

  // Modern cantilevered entrance canopy
  const canopy = new THREE.Mesh(
    new THREE.BoxGeometry(4.4, 0.26, 1.75),
    darkBronzeMat
  );
  canopy.position.set(entranceX, 2.52, frontZ + 0.72);
  canopy.castShadow = true;
  canopy.receiveShadow = true;
  group.add(canopy);

  const canopyTrim = new THREE.Mesh(
    new THREE.BoxGeometry(4.46, 0.06, 1.8),
    whiteFrameMat
  );
  canopyTrim.position.set(entranceX, 2.66, frontZ + 0.72);
  group.add(canopyTrim);

  // Warm recessed downlights under the canopy
  for (const lx of [-1.35, 0, 1.35]) {
    const spot = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.04, 10), warmLightMat);
    spot.position.set(entranceX + lx, 2.38, frontZ + 0.75);
    group.add(spot);
  }

  // Dark charcoal entrance welcome mat right under the canopy
  const entryMat = new THREE.Mesh(
    new THREE.BoxGeometry(2.55, 0.03, 1.15),
    new THREE.MeshStandardMaterial({ color: '#383d46', roughness: 0.94 })
  );
  entryMat.position.set(entranceX, 0.075, frontZ + 0.82);
  entryMat.receiveShadow = true;
  group.add(entryMat);

  // Large illuminated "256" architectural house-number sign mounted atop the entrance canopy!
  const canopySignTex = createHouseNumberTexture(384, 192, {
    bg: '#2c1e19',
    border: '#f3d286',
    text: '#ffffff',
  });
  const canopySignFaceMat = new THREE.MeshStandardMaterial({
    map: canopySignTex,
    emissive: new THREE.Color('#fff1cc'),
    emissiveMap: canopySignTex,
    emissiveIntensity: 0.35,
    roughness: 0.32,
  });
  const canopySign = new THREE.Mesh(new THREE.BoxGeometry(2.2, 1.05, 0.18), [
    darkBronzeMat,
    darkBronzeMat,
    darkBronzeMat,
    darkBronzeMat,
    canopySignFaceMat,
    darkBronzeMat,
  ]);
  canopySign.position.set(entranceX, 3.2, frontZ + 1.48);
  canopySign.castShadow = true;
  group.add(canopySign);

  // Stylish wall-mounted "256" house number plaque right beside the entrance door
  const plaqueTex = createHouseNumberTexture(256, 160, {
    bg: '#2c1e19',
    border: '#e8c87a',
    text: '#fff9ec',
    subtitle: 'NO. 256',
  });
  const plaqueMat = new THREE.MeshStandardMaterial({
    map: plaqueTex,
    roughness: 0.35,
  });
  const wallPlaque = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.48, 0.06), [
    darkBronzeMat,
    darkBronzeMat,
    darkBronzeMat,
    darkBronzeMat,
    plaqueMat,
    darkBronzeMat,
  ]);
  wallPlaque.position.set(entranceX - 1.92, 1.65, frontZ + 0.06);
  group.add(wallPlaque);

  // 5. Corner Street-Side "256" Monument Sign right beside the Parking Lot walkway!
  const monumentX = -totalWidth / 2 - 1.05;
  const monumentZ = frontZ + 1.35;
  const monumentGroup = new THREE.Group();
  monumentGroup.position.set(monumentX, 0, monumentZ);

  const monBase = new THREE.Mesh(new THREE.BoxGeometry(1.55, 0.24, 0.56), curbMat);
  monBase.position.y = 0.12;
  monBase.castShadow = true;
  monBase.receiveShadow = true;
  monumentGroup.add(monBase);

  const monTex = createHouseNumberTexture(320, 224, {
    bg: '#2c1e19',
    border: '#f0cf82',
    text: '#ffffff',
    subtitle: 'RESIDENCE',
  });
  const monFaceMat = new THREE.MeshStandardMaterial({
    map: monTex,
    emissive: new THREE.Color('#ffefc4'),
    emissiveMap: monTex,
    emissiveIntensity: 0.28,
    roughness: 0.38,
  });
  const monBody = new THREE.Mesh(new THREE.BoxGeometry(1.38, 1.55, 0.34), [
    darkBronzeMat,
    darkBronzeMat,
    whiteFrameMat,
    darkBronzeMat,
    monFaceMat,
    monFaceMat,
  ]);
  monBody.position.y = 1.02;
  monBody.castShadow = true;
  monBody.receiveShadow = true;
  monumentGroup.add(monBody);

  // Small top light bar on the monument sign
  const monLight = new THREE.Mesh(new THREE.BoxGeometry(1.22, 0.08, 0.14), warmLightMat);
  monLight.position.y = 1.83;
  monumentGroup.add(monLight);

  group.add(monumentGroup);

  // 6. Low Modern Planter Hedges & Warm Plaza Bollard Lights along the front edge
  const planterPositions = [-8.4, -0.4, 4.4, 8.6];
  for (const px of planterPositions) {
    const box = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.42, 0.72), planterMat);
    box.position.set(px, 0.26, frontZ + 1.65);
    box.castShadow = true;
    box.receiveShadow = true;
    group.add(box);

    const hedge = new THREE.Mesh(new THREE.BoxGeometry(2.38, 0.48, 0.54), hedgeMat);
    hedge.position.set(px, 0.62, frontZ + 1.65);
    hedge.castShadow = true;
    hedge.receiveShadow = true;
    group.add(hedge);
  }

  for (const bx of [-10.2, -2.5, 2.2, 6.6, 10.6]) {
    const bollard = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.09, 0.85, 10), darkBronzeMat);
    bollard.position.set(bx, 0.46, frontZ + 2.15);
    bollard.castShadow = true;
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.075, 0.14, 10), warmLightMat);
    cap.position.set(bx, 0.94, frontZ + 2.15);
    group.add(bollard, cap);
  }

  parent.add(group);

  // 7. Circle Colliders (mapped from local coords via rotY = Math.PI => world = (cx - lx, cz - lz))
  const addLocalCollider = (lx: number, lz: number, radius: number, height: number): void => {
    colliders.push({
      x: cx - lx,
      z: cz - lz,
      radius,
      height,
    });
  };

  // Building footprint: 6 columns x 2 rows covering the 22.3 x 7.8 footprint cleanly
  for (const lx of [-9.4, -5.6, -1.9, 1.9, 5.6, 9.4]) {
    for (const lz of [-1.95, 1.95]) {
      addLocalCollider(lx, lz, 2.25, 16.5);
    }
  }

  // Monument sign & front planters colliders
  addLocalCollider(monumentX, monumentZ, 0.85, 2.0);
  for (const px of planterPositions) {
    addLocalCollider(px, frontZ + 1.65, 1.15, 0.95);
  }

  // 8. Enterable Main Lobby Door Spot (mapped from local coords via rotY = Math.PI)
  if (cottageDoors) {
    const doorWorldX = cx - entranceX;
    const doorWorldZ = cz - (frontZ + 1.35);
    cottageDoors.push({
      pos: new THREE.Vector3(doorWorldX, getTerrainHeight(doorWorldX, doorWorldZ), doorWorldZ),
      rotY: Math.PI,
      hasBed: false,
      kind: 'lobby256',
    });
  }
  freezeStaticMatrices(group);
}
