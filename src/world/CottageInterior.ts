import * as THREE from 'three';
import { createFabricMaterial, IS_MOBILE } from '../config/performance';

export interface CottageInterior {
  root: THREE.Group;
  spawnPos: THREE.Vector3;
  doorPos: THREE.Vector3;
  bedSpot: THREE.Vector3;
  bedSleepPos: THREE.Vector3;
  roomHalfW: number;
  roomHalfD: number;
  setHasBed: (hasBed: boolean) => void;
  setSleepingVisual: (sleeping: boolean) => void;
  update: (dt: number, elapsed: number, isSleeping: boolean) => void;
}

function createRugTexture(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#faf5ec';
  ctx.fillRect(0, 0, size, size);

  const colors = ['#7ec4b6', '#e88b98', '#f2cf78', '#48596e', '#a9b8d9'];
  const step = 64;
  let idx = 0;
  for (let y = 0; y < size; y += step) {
    for (let x = 0; x < size; x += step) {
      ctx.fillStyle = colors[idx % colors.length];
      ctx.beginPath();
      ctx.moveTo(x + step / 2, y + 6);
      ctx.lineTo(x + step - 6, y + step / 2);
      ctx.lineTo(x + step / 2, y + step - 6);
      ctx.lineTo(x + 6, y + step / 2);
      ctx.closePath();
      ctx.fill();
      idx++;
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 1.5);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createZzzSprite(): THREE.Sprite {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d')!;
  ctx.font = '800 68px "Nunito", "Segoe UI", sans-serif';
  ctx.fillStyle = '#fff9f0';
  ctx.strokeStyle = '#8b7499';
  ctx.lineWidth = 8;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.strokeText('Z', 64, 64);
  ctx.fillText('Z', 64, 64);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  const mat = new THREE.SpriteMaterial({
    map: tex,
    transparent: true,
    opacity: 0,
    depthWrite: false,
  });
  const sprite = new THREE.Sprite(mat);
  sprite.raycast = () => {};
  return sprite;
}

/**
 * Builds a warm, cozy 3D cottage bedroom where bunnies can walk in and sleep on a wooden-slatted bed!
 */
export function buildCottageInterior(): CottageInterior {
  const root = new THREE.Group();
  root.visible = false;

  const roomW = 9.2;
  const roomD = 8.4;
  const roomH = 4.6;

  // --- Materials ---
  const floorMat = new THREE.MeshStandardMaterial({ color: '#d9b88f', roughness: 0.82 });
  const wallMat = new THREE.MeshStandardMaterial({ color: '#fff6e8', roughness: 0.92 });
  const woodMat = new THREE.MeshStandardMaterial({ color: '#b58459', roughness: 0.8 });
  const darkWoodMat = new THREE.MeshStandardMaterial({ color: '#8f623d', roughness: 0.84 });
  const pillowMat = createFabricMaterial({
    color: '#fffbf2',
    roughness: 0.9,
    sheen: 0.5,
    sheenColor: new THREE.Color('#ffffff'),
  });
  const blanketMat = createFabricMaterial({
    color: '#b9decb',
    roughness: 0.88,
    sheen: 0.45,
    sheenColor: new THREE.Color('#e6f7ee'),
  });

  // --- Floor & Walls ---
  const floor = new THREE.Mesh(new THREE.BoxGeometry(roomW, 0.2, roomD), floorMat);
  floor.position.y = -0.1;
  floor.receiveShadow = true;
  root.add(floor);

  const backWall = new THREE.Mesh(new THREE.BoxGeometry(roomW, roomH, 0.25), wallMat);
  backWall.position.set(0, roomH / 2, -roomD / 2);
  backWall.receiveShadow = true;
  root.add(backWall);

  const leftWall = new THREE.Mesh(new THREE.BoxGeometry(0.25, roomH, roomD), wallMat);
  leftWall.position.set(-roomW / 2, roomH / 2, 0);
  leftWall.receiveShadow = true;
  root.add(leftWall);

  const rightWall = new THREE.Mesh(new THREE.BoxGeometry(0.25, roomH, roomD), wallMat);
  rightWall.position.set(roomW / 2, roomH / 2, 0);
  rightWall.receiveShadow = true;
  root.add(rightWall);

  // Cute wooden baseboard trim
  const trimBack = new THREE.Mesh(new THREE.BoxGeometry(roomW, 0.26, 0.3), woodMat);
  trimBack.position.set(0, 0.13, -roomD / 2 + 0.02);
  root.add(trimBack);

  // Colorful pastel diamond rug on the wooden floor
  const rug = new THREE.Mesh(
    new THREE.PlaneGeometry(4.2, 3.0),
    new THREE.MeshStandardMaterial({ map: createRugTexture(), roughness: 0.95 })
  );
  rug.rotation.x = -Math.PI / 2;
  rug.position.set(0.3, 0.015, 0.9);
  rug.receiveShadow = true;
  root.add(rug);

  // --- Cozy Wooden Slatted Bed (back-left corner, inspired by the bunny bedtime photos!) ---
  const bedGroup = new THREE.Group();
  bedGroup.position.set(-1.7, 0, -2.05);

  const bedFrame = new THREE.Mesh(new THREE.BoxGeometry(3.1, 0.42, 3.4), woodMat);
  bedFrame.position.y = 0.34;
  bedFrame.castShadow = true;
  bedFrame.receiveShadow = true;
  bedGroup.add(bedFrame);

  // Wooden slatted headboard
  for (const hx of [-1.45, 1.45]) {
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.16, 1.85, 0.16), woodMat);
    post.position.set(hx, 0.92, -1.65);
    post.castShadow = true;
    bedGroup.add(post);
  }
  for (const hy of [0.95, 1.32, 1.68]) {
    const slat = new THREE.Mesh(new THREE.BoxGeometry(2.95, 0.16, 0.09), woodMat);
    slat.position.set(0, hy, -1.65);
    slat.castShadow = true;
    bedGroup.add(slat);
  }

  // Soft mattress
  const mattress = new THREE.Mesh(new THREE.BoxGeometry(2.9, 0.34, 3.2), pillowMat);
  mattress.position.y = 0.68;
  mattress.receiveShadow = true;
  bedGroup.add(mattress);

  // Soft sage-mint quilted blanket covering lower 2/3 of the bed
  const blanket = new THREE.Mesh(new THREE.BoxGeometry(2.98, 0.22, 2.15), blanketMat);
  blanket.position.set(0, 0.82, 0.52);
  blanket.castShadow = true;
  blanket.receiveShadow = true;
  bedGroup.add(blanket);

  // Two plump pillows at the headboard
  for (const px of [-0.68, 0.68]) {
    const pillow = new THREE.Mesh(new THREE.BoxGeometry(1.12, 0.26, 0.68), pillowMat);
    pillow.position.set(px, 0.95, -1.08);
    pillow.rotation.x = 0.16;
    pillow.castShadow = true;
    bedGroup.add(pillow);
  }
  root.add(bedGroup);

  // --- Nightstand & Glowing Bedside Lamp ---
  const stand = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.88, 0.85), woodMat);
  stand.position.set(0.55, 0.44, -3.25);
  stand.castShadow = true;
  stand.receiveShadow = true;
  root.add(stand);

  const lampBase = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.16, 0.28, 12), darkWoodMat);
  lampBase.position.set(0.55, 1.02, -3.25);
  root.add(lampBase);

  const shadeMat = new THREE.MeshStandardMaterial({
    color: '#fff3cf',
    emissive: '#ffcf78',
    emissiveIntensity: 0.9,
    roughness: 0.6,
  });
  const lampShade = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.28, 0.32, 16), shadeMat);
  lampShade.position.set(0.55, 1.32, -3.25);
  root.add(lampShade);

  const lampLight = new THREE.PointLight('#ffd28a', 2.4, 14, 1.4);
  lampLight.position.set(0.55, 1.65, -3.0);
  lampLight.castShadow = !IS_MOBILE;
  root.add(lampLight);

  const roomAmbient = new THREE.HemisphereLight('#fff8eb', '#d9b88f', 0.9);
  root.add(roomAmbient);

  // --- Cozy Window on Back Wall ---
  const winFrame = new THREE.Mesh(new THREE.BoxGeometry(1.75, 1.45, 0.14), woodMat);
  winFrame.position.set(2.4, 2.35, -roomD / 2 + 0.14);
  const winGlass = new THREE.Mesh(
    new THREE.BoxGeometry(1.48, 1.18, 0.16),
    new THREE.MeshStandardMaterial({
      color: '#bfe3fa',
      emissive: '#e6f5ff',
      emissiveIntensity: 0.55,
      roughness: 0.2,
    })
  );
  winGlass.position.set(2.4, 2.35, -roomD / 2 + 0.15);
  root.add(winFrame, winGlass);

  // --- Cute Wooden Bookshelf on Right Wall ---
  const shelf = new THREE.Mesh(new THREE.BoxGeometry(0.55, 2.1, 1.65), woodMat);
  shelf.position.set(roomW / 2 - 0.42, 1.05, -0.5);
  shelf.castShadow = true;
  shelf.receiveShadow = true;
  root.add(shelf);

  // --- Front Exit Door Mat & Door Frame (South side) ---
  const doorPos = new THREE.Vector3(0, 0, roomD / 2 - 0.55);
  const doormat = new THREE.Mesh(
    new THREE.BoxGeometry(1.5, 0.04, 0.85),
    new THREE.MeshStandardMaterial({ color: '#c98a5b', roughness: 0.95 })
  );
  doormat.position.set(doorPos.x, 0.02, doorPos.z);
  doormat.receiveShadow = true;
  root.add(doormat);

  // --- Floating 'Z' Sleep Sprites above the bed ---
  const zzzSprites: Array<{ sprite: THREE.Sprite; phase: number }> = [];
  for (let i = 0; i < 3; i++) {
    const sp = createZzzSprite();
    root.add(sp);
    zzzSprites.push({ sprite: sp, phase: i / 3 });
  }

  const bedSleepPos = new THREE.Vector3(-1.7, 1.02, -1.95);
  const bedSpot = new THREE.Vector3(-1.7, 0, -0.6);

  return {
    root,
    spawnPos: new THREE.Vector3(0, 0, 2.3),
    doorPos,
    bedSpot,
    bedSleepPos,
    roomHalfW: roomW / 2 - 0.75,
    roomHalfD: roomD / 2 - 0.75,
    setHasBed(hasBed: boolean) {
      bedGroup.visible = hasBed;
    },
    setSleepingVisual(sleeping: boolean) {
      lampLight.intensity = sleeping ? 1.45 : 2.4;
      roomAmbient.intensity = sleeping ? 0.55 : 0.9;
    },
    update(_dt: number, elapsed: number, isSleeping: boolean) {
      for (const z of zzzSprites) {
        if (!isSleeping) {
          z.sprite.visible = false;
          continue;
        }
        z.sprite.visible = true;
        const cycle = (elapsed * 0.45 + z.phase) % 1;
        z.sprite.position.set(
          bedSleepPos.x + Math.sin(elapsed * 2 + z.phase * 6) * 0.28,
          bedSleepPos.y + 0.55 + cycle * 1.45,
          bedSleepPos.z - 0.25
        );
        const s = 0.26 + cycle * 0.24;
        z.sprite.scale.set(s, s, 1);
        (z.sprite.material as THREE.SpriteMaterial).opacity = Math.sin(cycle * Math.PI) * 0.9;
      }
    },
  };
}
