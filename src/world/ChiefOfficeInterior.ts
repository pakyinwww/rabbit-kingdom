import * as THREE from 'three';
import { createFabricMaterial, IS_MOBILE } from '../config/performance';
import type { CircleCollider } from './CottageVillage';
import foundersPhotoUrl from '../assets/founders-couple.jpg';

export interface ChiefOfficeInterior {
  root: THREE.Group;
  spawnPos: THREE.Vector3;
  doorPos: THREE.Vector3;
  isOnExitMat: (pos: THREE.Vector3) => boolean;
  deskSpot: THREE.Vector3;
  chiefSeatSurface: THREE.Vector3;
  roomHalfW: number;
  roomHalfD: number;
  colliders: CircleCollider[];
  update: (dt: number, elapsed: number, cameraPos?: THREE.Vector3) => void;
}

function createOfficeFloorTexture(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#c5996c';
  ctx.fillRect(0, 0, size, size);

  const plankH = 32;
  for (let row = 0; row < size / plankH; row++) {
    const y = row * plankH;
    const tone = (row % 3 - 1) * 7;
    ctx.fillStyle = `rgb(${196 + tone}, ${151 + tone}, ${106 + tone})`;
    ctx.fillRect(0, y, size, plankH - 1);

    // Subtle wood grain lines
    ctx.fillStyle = 'rgba(120, 82, 46, 0.12)';
    for (let g = 4; g < plankH - 3; g += 6) {
      ctx.fillRect(0, y + g, size, 1.5);
    }

    // Plank seam
    ctx.fillStyle = 'rgba(98, 66, 36, 0.35)';
    ctx.fillRect(0, y + plankH - 1, size, 1);
    const jointX = ((row * 97 + 43) % (size - 32)) + 16;
    ctx.fillRect(jointX, y, 1.5, plankH);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3.5, 3.2);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createOfficeRugTexture(): THREE.CanvasTexture {
  const w = 512;
  const h = 384;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;

  // Forest sage-green plush carpet base
  ctx.fillStyle = '#3f6b56';
  ctx.fillRect(0, 0, w, h);

  // Outer warm cream & gold woven borders
  ctx.strokeStyle = '#e7c87a';
  ctx.lineWidth = 14;
  ctx.strokeRect(20, 20, w - 40, h - 40);

  ctx.strokeStyle = '#f5ecd4';
  ctx.lineWidth = 5;
  ctx.strokeRect(36, 36, w - 72, h - 72);

  // Subtle geometric corner flourishes
  ctx.fillStyle = '#e7c87a';
  for (const [cx, cy] of [
    [54, 54],
    [w - 54, 54],
    [54, h - 54],
    [w - 54, h - 54],
  ]) {
    ctx.beginPath();
    ctx.arc(cx, cy, 10, 0, Math.PI * 2);
    ctx.fill();
  }

  // Center medallion
  ctx.strokeStyle = 'rgba(231, 200, 122, 0.55)';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.ellipse(w / 2, h / 2, 118, 74, 0, 0, Math.PI * 2);
  ctx.stroke();

  ctx.fillStyle = 'rgba(245, 236, 212, 0.14)';
  ctx.beginPath();
  ctx.ellipse(w / 2, h / 2, 92, 54, 0, 0, Math.PI * 2);
  ctx.fill();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createBrassPlaqueTexture(topLine: string, bottomLine: string): THREE.CanvasTexture {
  const w = 512;
  const h = 144;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;

  const grad = ctx.createLinearGradient(0, 0, w, h);
  grad.addColorStop(0, '#f0d388');
  grad.addColorStop(0.5, '#d8af56');
  grad.addColorStop(1, '#c4963f');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  ctx.strokeStyle = '#6b4c1e';
  ctx.lineWidth = 8;
  ctx.strokeRect(10, 10, w - 20, h - 20);

  // Tiny corner rivets
  ctx.fillStyle = '#6b4c1e';
  for (const [rx, ry] of [
    [24, 24],
    [w - 24, 24],
    [24, h - 24],
    [w - 24, h - 24],
  ]) {
    ctx.beginPath();
    ctx.arc(rx, ry, 5, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.fillStyle = '#33200c';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = 'bold 46px "Noto Sans TC", "Microsoft JhengHei", sans-serif';
  ctx.fillText(topLine, w / 2, h * 0.4);

  ctx.font = 'bold 26px "Georgia", serif';
  ctx.fillStyle = '#4f3416';
  ctx.fillText(bottomLine, w / 2, h * 0.75);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createVillageMapTexture(): THREE.CanvasTexture {
  const w = 512;
  const h = 384;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;

  // Warm parchment background
  ctx.fillStyle = '#f6ebd2';
  ctx.fillRect(0, 0, w, h);

  // Soft meadow green circle
  ctx.fillStyle = '#cde3b8';
  ctx.beginPath();
  ctx.arc(w / 2, h / 2 + 12, 152, 0, Math.PI * 2);
  ctx.fill();

  // Ring road
  ctx.strokeStyle = '#d7cbb2';
  ctx.lineWidth = 14;
  ctx.beginPath();
  ctx.arc(w / 2, h / 2 + 12, 134, 0, Math.PI * 2);
  ctx.stroke();

  // Village cross paths
  ctx.strokeStyle = '#e8d7b4';
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.moveTo(w / 2 - 125, h / 2 + 12);
  ctx.lineTo(w / 2 + 125, h / 2 + 12);
  ctx.moveTo(w / 2, h / 2 - 115);
  ctx.lineTo(w / 2, h / 2 + 135);
  ctx.stroke();

  // Pond (blue)
  ctx.fillStyle = '#8ccae6';
  ctx.beginPath();
  ctx.ellipse(w / 2 - 58, h / 2 - 52, 24, 18, 0.2, 0, Math.PI * 2);
  ctx.fill();

  // Park (sandy circle at north)
  ctx.fillStyle = '#efd8b4';
  ctx.beginPath();
  ctx.arc(w / 2, h / 2 - 86, 26, 0, Math.PI * 2);
  ctx.fill();

  // Cottages & landmarks as cute icons
  const markers: Array<{ x: number; y: number; color: string; pin?: boolean }> = [
    { x: w / 2 + 56, y: h / 2 - 48, color: '#5d9b72', pin: true }, // Chief's Office (green cottage!)
    { x: w / 2 - 74, y: h / 2 + 8, color: '#df7e78' },
    { x: w / 2 - 52, y: h / 2 + 64, color: '#7e9ec2' },
    { x: w / 2 + 54, y: h / 2 + 64, color: '#b986a7' },
    { x: w / 2 + 86, y: h / 2 + 10, color: '#f3d0c9' }, // Chapel
  ];
  for (const m of markers) {
    ctx.fillStyle = m.color;
    ctx.fillRect(m.x - 10, m.y - 8, 20, 16);
    if (m.pin) {
      ctx.fillStyle = '#e24a4a';
      ctx.beginPath();
      ctx.arc(m.x, m.y - 12, 8, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(m.x - 2, m.y - 14, 2.5, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Title banner at top
  ctx.fillStyle = '#4e3722';
  ctx.textAlign = 'center';
  ctx.font = 'bold 28px "Noto Sans TC", "Microsoft JhengHei", sans-serif';
  ctx.fillText('兔仔王國村落規劃圖', w / 2, 34);

  // Subtle decorative border
  ctx.strokeStyle = '#9c7852';
  ctx.lineWidth = 4;
  ctx.strokeRect(10, 10, w - 20, h - 20);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function buildChiefOfficeInterior(): ChiefOfficeInterior {
  const root = new THREE.Group();
  root.visible = false;

  const roomW = 9.2;
  const roomD = 7.8;
  const roomH = 4.6;

  // --- Materials ---
  const floorMat = new THREE.MeshStandardMaterial({
    map: createOfficeFloorTexture(),
    roughness: 0.78,
  });
  const upperWallMat = new THREE.MeshStandardMaterial({
    color: '#faf4e6',
    roughness: 0.92,
  });
  const wainscotMat = new THREE.MeshStandardMaterial({
    color: '#7da287',
    roughness: 0.85,
  });
  const walnutMat = new THREE.MeshStandardMaterial({
    color: '#6e472b',
    roughness: 0.68,
  });
  const warmWoodMat = new THREE.MeshStandardMaterial({
    color: '#9b6b43',
    roughness: 0.76,
  });
  const brassMat = new THREE.MeshStandardMaterial({
    color: '#e0b95a',
    metalness: 0.68,
    roughness: 0.28,
  });
  const leatherGreenMat = createFabricMaterial({
    color: '#2f5e47',
    roughness: 0.62,
    sheen: 0.35,
    sheenColor: new THREE.Color('#6ca88a'),
  });
  const cushionCreamMat = createFabricMaterial({
    color: '#f8eed8',
    roughness: 0.88,
    sheen: 0.45,
    sheenColor: new THREE.Color('#fffaf0'),
  });
  const paperMat = new THREE.MeshStandardMaterial({
    color: '#fffbf0',
    roughness: 0.9,
  });

  // --- Floor ---
  const floor = new THREE.Mesh(new THREE.BoxGeometry(roomW, 0.2, roomD), floorMat);
  floor.position.y = -0.1;
  floor.receiveShadow = true;
  root.add(floor);

  // Rich forest-green village rug
  const rug = new THREE.Mesh(
    new THREE.PlaneGeometry(5.6, 4.2),
    new THREE.MeshStandardMaterial({ map: createOfficeRugTexture(), roughness: 0.94 })
  );
  rug.rotation.x = -Math.PI / 2;
  rug.position.set(0, 0.015, 0.2);
  rug.receiveShadow = true;
  root.add(rug);

  // --- Cutaway Wall Groups ---
  const backWallGroup = new THREE.Group();
  const leftWallGroup = new THREE.Group();
  const rightWallGroup = new THREE.Group();
  root.add(backWallGroup, leftWallGroup, rightWallGroup);

  const wainscotH = 1.35;

  // Back wall
  const backWall = new THREE.Mesh(new THREE.BoxGeometry(roomW, roomH, 0.25), upperWallMat);
  backWall.position.set(0, roomH / 2, -roomD / 2);
  backWall.receiveShadow = true;
  backWallGroup.add(backWall);

  const backWainscot = new THREE.Mesh(new THREE.BoxGeometry(roomW, wainscotH, 0.29), wainscotMat);
  backWainscot.position.set(0, wainscotH / 2, -roomD / 2 + 0.01);
  backWainscot.receiveShadow = true;
  backWallGroup.add(backWainscot);

  const backRail = new THREE.Mesh(new THREE.BoxGeometry(roomW, 0.1, 0.33), walnutMat);
  backRail.position.set(0, wainscotH + 0.03, -roomD / 2 + 0.02);
  backWallGroup.add(backRail);

  // Left wall
  const leftWall = new THREE.Mesh(new THREE.BoxGeometry(0.25, roomH, roomD), upperWallMat);
  leftWall.position.set(-roomW / 2, roomH / 2, 0);
  leftWall.receiveShadow = true;
  leftWallGroup.add(leftWall);

  const leftWainscot = new THREE.Mesh(new THREE.BoxGeometry(0.29, wainscotH, roomD), wainscotMat);
  leftWainscot.position.set(-roomW / 2 + 0.01, wainscotH / 2, 0);
  leftWainscot.receiveShadow = true;
  leftWallGroup.add(leftWainscot);

  const leftRail = new THREE.Mesh(new THREE.BoxGeometry(0.33, 0.1, roomD), walnutMat);
  leftRail.position.set(-roomW / 2 + 0.02, wainscotH + 0.03, 0);
  leftWallGroup.add(leftRail);

  // Right wall
  const rightWall = new THREE.Mesh(new THREE.BoxGeometry(0.25, roomH, roomD), upperWallMat);
  rightWall.position.set(roomW / 2, roomH / 2, 0);
  rightWall.receiveShadow = true;
  rightWallGroup.add(rightWall);

  const rightWainscot = new THREE.Mesh(new THREE.BoxGeometry(0.29, wainscotH, roomD), wainscotMat);
  rightWainscot.position.set(roomW / 2 - 0.01, wainscotH / 2, 0);
  rightWainscot.receiveShadow = true;
  rightWallGroup.add(rightWainscot);

  const rightRail = new THREE.Mesh(new THREE.BoxGeometry(0.33, 0.1, roomD), walnutMat);
  rightRail.position.set(roomW / 2 - 0.02, wainscotH + 0.03, 0);
  rightWallGroup.add(rightRail);

  // =========================================================================
  // 1. FOUNDING COUPLE PORTRAIT ON BACK WALL (創村夫婦的相)
  // =========================================================================
  const portraitGroup = new THREE.Group();
  portraitGroup.position.set(0, 2.78, -roomD / 2 + 0.16);
  backWallGroup.add(portraitGroup);

  // Exact 3:2 landscape aspect ratio matching the uploaded 2000x1333 photo
  const photoW = 2.34;
  const photoH = 1.56;
  const matW = photoW + 0.22;
  const matH = photoH + 0.22;
  const frameW = matW + 0.24;
  const frameH = matH + 0.24;

  // Outer ornate gold-wood frame backing
  const frameBack = new THREE.Mesh(new THREE.BoxGeometry(frameW, frameH, 0.08), walnutMat);
  frameBack.castShadow = true;
  portraitGroup.add(frameBack);

  // Raised golden molding bars around the 4 sides
  const barThickness = 0.12;
  const barDepth = 0.11;
  const topBar = new THREE.Mesh(new THREE.BoxGeometry(frameW + 0.04, barThickness, barDepth), brassMat);
  topBar.position.set(0, frameH / 2 - barThickness / 2, 0.02);
  const botBar = new THREE.Mesh(new THREE.BoxGeometry(frameW + 0.04, barThickness, barDepth), brassMat);
  botBar.position.set(0, -frameH / 2 + barThickness / 2, 0.02);
  const leftBar = new THREE.Mesh(new THREE.BoxGeometry(barThickness, frameH, barDepth), brassMat);
  leftBar.position.set(-frameW / 2 + barThickness / 2, 0, 0.02);
  const rightBar = new THREE.Mesh(new THREE.BoxGeometry(barThickness, frameH, barDepth), brassMat);
  rightBar.position.set(frameW / 2 - barThickness / 2, 0, 0.02);
  portraitGroup.add(topBar, botBar, leftBar, rightBar);

  // Decorative corner rosettes
  for (const sx of [-1, 1]) {
    for (const sy of [-1, 1]) {
      const rosette = new THREE.Mesh(new THREE.SphereGeometry(0.075, 12, 10), brassMat);
      rosette.scale.set(1, 1, 0.55);
      rosette.position.set(
        sx * (frameW / 2 - barThickness / 2),
        sy * (frameH / 2 - barThickness / 2),
        0.075
      );
      portraitGroup.add(rosette);
    }
  }

  // Cream gallery mat board
  const matBoard = new THREE.Mesh(
    new THREE.PlaneGeometry(matW, matH),
    new THREE.MeshStandardMaterial({ color: '#fbf6ea', roughness: 0.92 })
  );
  matBoard.position.z = 0.046;
  portraitGroup.add(matBoard);

  // Founding couple photo canvas
  const foundersTex = new THREE.TextureLoader().load(foundersPhotoUrl);
  foundersTex.colorSpace = THREE.SRGBColorSpace;
  foundersTex.anisotropy = 8;

  const photoMesh = new THREE.Mesh(
    new THREE.PlaneGeometry(photoW, photoH),
    new THREE.MeshStandardMaterial({
      map: foundersTex,
      roughness: 0.36,
      metalness: 0.02,
      emissive: new THREE.Color('#ffffff'),
      emissiveMap: foundersTex,
      emissiveIntensity: 0.24,
    })
  );
  photoMesh.position.z = 0.052;
  portraitGroup.add(photoMesh);

  // Brass museum picture light mounted above the portrait
  const lightBar = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.038, 1.05, 14), brassMat);
  lightBar.rotation.z = Math.PI / 2;
  lightBar.position.set(0, frameH / 2 + 0.16, 0.22);
  portraitGroup.add(lightBar);

  for (const ax of [-0.34, 0.34]) {
    const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.24, 8), brassMat);
    arm.rotation.x = Math.PI / 2;
    arm.position.set(ax, frameH / 2 + 0.16, 0.1);
    portraitGroup.add(arm);
  }

  const pictureGlow = new THREE.Mesh(
    new THREE.BoxGeometry(0.92, 0.03, 0.05),
    new THREE.MeshStandardMaterial({
      color: '#fff6d6',
      emissive: '#ffdf8c',
      emissiveIntensity: 1.4,
      roughness: 0.3,
    })
  );
  pictureGlow.position.set(0, frameH / 2 + 0.125, 0.22);
  portraitGroup.add(pictureGlow);

  // Engraved brass plaque directly below the frame
  const foundersPlaque = new THREE.Mesh(
    new THREE.BoxGeometry(1.18, 0.32, 0.04),
    new THREE.MeshStandardMaterial({
      map: createBrassPlaqueTexture('創村夫婦', 'FOUNDERS OF RABBIT KINGDOM'),
      metalness: 0.35,
      roughness: 0.35,
    })
  );
  foundersPlaque.position.set(0, -frameH / 2 - 0.22, 0.02);
  portraitGroup.add(foundersPlaque);

  // =========================================================================
  // 2. VILLAGE CHIEF'S EXECUTIVE DESK & CHAIR (村長辦公桌 — 吊頸兔專用!)
  // =========================================================================
  const deskGroup = new THREE.Group();
  deskGroup.position.set(0, 0, -1.65);
  root.add(deskGroup);

  const deskW = 2.75;
  const deskH = 0.86;
  const deskD = 1.16;

  // Tabletop
  const deskTop = new THREE.Mesh(new THREE.BoxGeometry(deskW + 0.14, 0.1, deskD + 0.1), walnutMat);
  deskTop.position.y = deskH - 0.05;
  deskTop.castShadow = true;
  deskTop.receiveShadow = true;
  deskGroup.add(deskTop);

  // Left & right drawer pedestals
  for (const side of [-1, 1]) {
    const pedestal = new THREE.Mesh(new THREE.BoxGeometry(0.68, deskH - 0.1, deskD - 0.12), walnutMat);
    pedestal.position.set(side * (deskW / 2 - 0.36), (deskH - 0.1) / 2, 0);
    pedestal.castShadow = true;
    pedestal.receiveShadow = true;
    deskGroup.add(pedestal);

    // Three drawer faces & brass handles (on the chief's side -Z)
    for (let d = 0; d < 3; d++) {
      const handle = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.03, 0.04), brassMat);
      handle.position.set(side * (deskW / 2 - 0.36), 0.18 + d * 0.22, -(deskD - 0.12) / 2 - 0.02);
      deskGroup.add(handle);
    }
  }

  // Carved front modesty panel (facing visitor +Z)
  const frontPanel = new THREE.Mesh(new THREE.BoxGeometry(deskW - 0.2, deskH - 0.14, 0.08), walnutMat);
  frontPanel.position.set(0, (deskH - 0.14) / 2 + 0.04, deskD / 2 - 0.09);
  frontPanel.castShadow = true;
  deskGroup.add(frontPanel);

  // Decorative brass trim frame on the front of the desk
  const frontTrim = new THREE.Mesh(new THREE.BoxGeometry(1.45, 0.46, 0.03), warmWoodMat);
  frontTrim.position.set(0, 0.44, deskD / 2 - 0.04);
  deskGroup.add(frontTrim);

  // Green leather desk blotter pad
  const blotter = new THREE.Mesh(new THREE.BoxGeometry(1.12, 0.018, 0.64), leatherGreenMat);
  blotter.position.set(0, deskH + 0.009, 0.04);
  blotter.receiveShadow = true;
  deskGroup.add(blotter);

  // Desk nameplate facing visitor: 村長 吊頸兔 / VILLAGE CHIEF
  const nameplateBase = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.18, 0.12), walnutMat);
  nameplateBase.position.set(0, deskH + 0.09, 0.44);
  nameplateBase.castShadow = true;
  deskGroup.add(nameplateBase);

  const nameplateFace = new THREE.Mesh(
    new THREE.PlaneGeometry(0.7, 0.15),
    new THREE.MeshStandardMaterial({
      map: createBrassPlaqueTexture('村長 吊頸兔', 'VILLAGE CHIEF'),
      metalness: 0.35,
      roughness: 0.32,
    })
  );
  nameplateFace.position.set(0, deskH + 0.095, 0.502);
  deskGroup.add(nameplateFace);

  // Classic emerald-green banker's desk lamp (left side of desk)
  const bankerBase = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.14, 0.06, 16), brassMat);
  bankerBase.position.set(-1.02, deskH + 0.03, 0.18);
  deskGroup.add(bankerBase);

  const bankerStem = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.026, 0.36, 10), brassMat);
  bankerStem.position.set(-1.02, deskH + 0.22, 0.18);
  deskGroup.add(bankerStem);

  const bankerShadeMat = new THREE.MeshStandardMaterial({
    color: '#2f9e66',
    emissive: '#38c97e',
    emissiveIntensity: 0.85,
    roughness: 0.22,
  });
  const bankerShade = new THREE.Mesh(
    new THREE.CylinderGeometry(0.08, 0.11, 0.3, 14, 1, false, 0, Math.PI),
    bankerShadeMat
  );
  bankerShade.rotation.z = Math.PI / 2;
  bankerShade.rotation.y = 0.25;
  bankerShade.position.set(-1.02, deskH + 0.41, 0.18);
  deskGroup.add(bankerShade);

  // Village documents, red chief seal stamp (村長大印) & ink pad (right side of desk)
  for (let i = 0; i < 4; i++) {
    const sheet = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.012, 0.42), paperMat);
    sheet.position.set(0.86 + (i % 2) * 0.02, deskH + 0.006 + i * 0.013, 0.08);
    sheet.rotation.y = (i - 1.5) * 0.07;
    deskGroup.add(sheet);
  }

  // Red ink pad & wooden seal stamp
  const inkPad = new THREE.Mesh(
    new THREE.CylinderGeometry(0.07, 0.075, 0.03, 14),
    new THREE.MeshStandardMaterial({ color: '#c43b3b', roughness: 0.55 })
  );
  inkPad.position.set(0.42, deskH + 0.015, -0.14);
  deskGroup.add(inkPad);

  const stampHandle = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.042, 0.12, 12), walnutMat);
  stampHandle.position.set(0.58, deskH + 0.06, -0.18);
  deskGroup.add(stampHandle);

  // Feather quill in brass inkwell
  const inkwell = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.044, 0.07, 12), brassMat);
  inkwell.position.set(-0.46, deskH + 0.035, -0.18);
  deskGroup.add(inkwell);

  const quill = new THREE.Mesh(
    new THREE.ConeGeometry(0.026, 0.28, 6),
    new THREE.MeshStandardMaterial({ color: '#fff8ee', roughness: 0.7 })
  );
  quill.position.set(-0.44, deskH + 0.18, -0.18);
  quill.rotation.z = -0.35;
  deskGroup.add(quill);

  // --- Executive Chair with Booster Cushion for Tiny 吊頸兔! ---
  const chairGroup = new THREE.Group();
  chairGroup.position.set(0, 0, -2.58);
  root.add(chairGroup);

  // Wooden base & 4 sturdy legs
  for (const [lx, lz] of [
    [-0.36, -0.34],
    [0.36, -0.34],
    [-0.36, 0.34],
    [0.36, 0.34],
  ]) {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.032, 0.48, 10), walnutMat);
    leg.position.set(lx, 0.24, lz);
    leg.castShadow = true;
    chairGroup.add(leg);
  }

  // Green leather seat
  const chairSeat = new THREE.Mesh(new THREE.BoxGeometry(0.88, 0.14, 0.82), leatherGreenMat);
  chairSeat.position.y = 0.5;
  chairSeat.castShadow = true;
  chairSeat.receiveShadow = true;
  chairGroup.add(chairSeat);

  // High tufted executive backrest
  const chairBack = new THREE.Mesh(new THREE.BoxGeometry(0.88, 1.05, 0.16), leatherGreenMat);
  chairBack.position.set(0, 1.04, -0.35);
  chairBack.castShadow = true;
  chairGroup.add(chairBack);

  // Wooden crown cap on top of chair back
  const chairCrown = new THREE.Mesh(new THREE.BoxGeometry(0.94, 0.1, 0.2), walnutMat);
  chairCrown.position.set(0, 1.58, -0.35);
  chairGroup.add(chairCrown);

  // Armrests
  for (const side of [-1, 1]) {
    const arm = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.08, 0.72), walnutMat);
    arm.position.set(side * 0.44, 0.82, 0);
    chairGroup.add(arm);
    const armPost = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.28, 8), walnutMat);
    armPost.position.set(side * 0.44, 0.66, 0.26);
    chairGroup.add(armPost);
  }

  // Stacked cream booster cushions so tiny 0.42-scale 吊頸兔 sees proudly over the desk!
  const boosterBottom = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.35, 0.14, 18), cushionCreamMat);
  boosterBottom.position.set(0, 0.64, 0.04);
  boosterBottom.castShadow = true;
  chairGroup.add(boosterBottom);

  const boosterTop = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.31, 0.12, 18), cushionCreamMat);
  boosterTop.position.set(0, 0.76, 0.05);
  boosterTop.castShadow = true;
  chairGroup.add(boosterTop);

  // =========================================================================
  // 3. LEFT WALL: BOOKSHELF WITH VILLAGE LEDGERS + RABBIT KINGDOM MAP
  // =========================================================================
  const shelfGroup = new THREE.Group();
  shelfGroup.position.set(-roomW / 2 + 0.48, 0, -1.65);
  root.add(shelfGroup);

  const shelfBody = new THREE.Mesh(new THREE.BoxGeometry(0.56, 2.35, 1.85), walnutMat);
  shelfBody.position.y = 1.175;
  shelfBody.castShadow = true;
  shelfBody.receiveShadow = true;
  shelfGroup.add(shelfBody);

  // Colorful books arranged on 3 shelves
  const bookColors = ['#c95b5b', '#4d7ea8', '#5c946e', '#d9a441', '#8e6ca8', '#d47f57'];
  for (let row = 0; row < 3; row++) {
    const shelfY = 0.55 + row * 0.62;
    const plank = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.06, 1.76), warmWoodMat);
    plank.position.set(0.02, shelfY - 0.18, 0);
    shelfGroup.add(plank);

    for (let b = 0; b < 8; b++) {
      const bh = 0.24 + ((b * 13 + row * 7) % 4) * 0.035;
      const book = new THREE.Mesh(
        new THREE.BoxGeometry(0.34, bh, 0.14),
        new THREE.MeshStandardMaterial({
          color: bookColors[(b + row * 2) % bookColors.length],
          roughness: 0.75,
        })
      );
      book.position.set(0.14, shelfY - 0.15 + bh / 2, -0.66 + b * 0.19);
      shelfGroup.add(book);
    }
  }

  // Golden carrot trophy on top of bookshelf
  const trophyBase = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.13, 0.1, 12), walnutMat);
  trophyBase.position.set(0, 2.4, 0);
  const trophyBody = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.28, 12), brassMat);
  trophyBody.rotation.x = Math.PI;
  trophyBody.position.set(0, 2.58, 0);
  shelfGroup.add(trophyBase, trophyBody);

  // Rabbit Kingdom Village Map framed on left wall
  const mapFrame = new THREE.Mesh(new THREE.BoxGeometry(0.08, 1.38, 1.8), walnutMat);
  mapFrame.position.set(-roomW / 2 + 0.16, 2.42, 1.1);
  leftWallGroup.add(mapFrame);

  const mapPlane = new THREE.Mesh(
    new THREE.PlaneGeometry(1.66, 1.24),
    new THREE.MeshStandardMaterial({ map: createVillageMapTexture(), roughness: 0.85 })
  );
  mapPlane.rotation.y = Math.PI / 2;
  mapPlane.position.set(-roomW / 2 + 0.205, 2.42, 1.1);
  leftWallGroup.add(mapPlane);

  // =========================================================================
  // 4. RIGHT WALL: SUNLIT WINDOW, VISITOR TEA CORNER & POTTED PLANT
  // =========================================================================
  const winFrame = new THREE.Mesh(new THREE.BoxGeometry(0.14, 1.55, 1.85), warmWoodMat);
  winFrame.position.set(roomW / 2 - 0.14, 2.52, -0.95);
  rightWallGroup.add(winFrame);

  const winGlass = new THREE.Mesh(
    new THREE.BoxGeometry(0.16, 1.32, 1.62),
    new THREE.MeshStandardMaterial({
      color: '#cbe8fa',
      emissive: '#e9f6ff',
      emissiveIntensity: 0.65,
      roughness: 0.2,
    })
  );
  winGlass.position.set(roomW / 2 - 0.15, 2.52, -0.95);
  rightWallGroup.add(winGlass);

  // Window mullions
  const mullionV = new THREE.Mesh(new THREE.BoxGeometry(0.18, 1.36, 0.06), warmWoodMat);
  mullionV.position.set(roomW / 2 - 0.16, 2.52, -0.95);
  const mullionH = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.06, 1.66), warmWoodMat);
  mullionH.position.set(roomW / 2 - 0.16, 2.52, -0.95);
  rightWallGroup.add(mullionV, mullionH);

  // Visitor tea table & teapot
  const teaTableGroup = new THREE.Group();
  teaTableGroup.position.set(3.2, 0, 1.1);
  root.add(teaTableGroup);

  const tableTop = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.62, 0.07, 20), warmWoodMat);
  tableTop.position.y = 0.62;
  tableTop.castShadow = true;
  tableTop.receiveShadow = true;
  teaTableGroup.add(tableTop);

  const tablePedestal = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.14, 0.6, 12), walnutMat);
  tablePedestal.position.y = 0.3;
  teaTableGroup.add(tablePedestal);

  const teapot = new THREE.Mesh(
    new THREE.SphereGeometry(0.13, 14, 12),
    new THREE.MeshStandardMaterial({ color: '#f4efe4', roughness: 0.35 })
  );
  teapot.scale.set(1, 0.82, 1);
  teapot.position.set(0, 0.74, 0);
  teaTableGroup.add(teapot);

  // Two cozy visitor chairs flanking the tea table
  for (const zOff of [-0.92, 0.92]) {
    const vChair = new THREE.Group();
    vChair.position.set(3.25, 0, 1.1 + zOff);
    vChair.rotation.y = zOff < 0 ? 0 : Math.PI;
    const vSeat = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.08, 0.54), cushionCreamMat);
    vSeat.position.y = 0.44;
    vSeat.castShadow = true;
    const vBack = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.56, 0.08), warmWoodMat);
    vBack.position.set(0, 0.72, -0.24);
    vChair.add(vSeat, vBack);
    for (const [lx, lz] of [
      [-0.22, -0.22],
      [0.22, -0.22],
      [-0.22, 0.22],
      [0.22, 0.22],
    ]) {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.022, 0.44, 8), walnutMat);
      leg.position.set(lx, 0.22, lz);
      vChair.add(leg);
    }
    root.add(vChair);
  }

  // Lush potted office plant in back-right corner
  const plantGroup = new THREE.Group();
  plantGroup.position.set(3.65, 0, -2.95);
  root.add(plantGroup);

  const pot = new THREE.Mesh(
    new THREE.CylinderGeometry(0.28, 0.2, 0.44, 14),
    new THREE.MeshStandardMaterial({ color: '#c47451', roughness: 0.85 })
  );
  pot.position.y = 0.22;
  pot.castShadow = true;
  plantGroup.add(pot);

  const leafMat = new THREE.MeshStandardMaterial({ color: '#4d8a59', roughness: 0.72 });
  for (let i = 0; i < 6; i++) {
    const angle = (i / 6) * Math.PI * 2;
    const leaf = new THREE.Mesh(new THREE.SphereGeometry(0.24, 10, 8), leafMat);
    leaf.scale.set(0.75, 1.45, 0.45);
    leaf.position.set(Math.cos(angle) * 0.2, 0.72 + (i % 2) * 0.22, Math.sin(angle) * 0.2);
    leaf.rotation.y = -angle;
    leaf.rotation.z = 0.35;
    leaf.castShadow = true;
    plantGroup.add(leaf);
  }

  // =========================================================================
  // 5. FRONT EXIT DOORMAT & LIGHTING
  // =========================================================================
  const doorMatW = 1.7;
  const doorMatD = 0.92;
  const doorPos = new THREE.Vector3(0, 0, roomD / 2 - 0.8);
  const doormat = new THREE.Mesh(
    new THREE.BoxGeometry(doorMatW, 0.04, doorMatD),
    new THREE.MeshStandardMaterial({ color: '#b88352', roughness: 0.95 })
  );
  doormat.position.set(doorPos.x, 0.02, doorPos.z);
  doormat.receiveShadow = true;
  root.add(doormat);

  // Warm ambient + overhead office light + gallery light on the founding couple portrait
  const roomAmbient = new THREE.HemisphereLight('#fff8eb', '#c8a67c', 0.98);
  root.add(roomAmbient);

  const ceilingLight = new THREE.PointLight('#ffe4b3', 2.4, 16, 1.35);
  ceilingLight.position.set(0, 4.0, 0.2);
  ceilingLight.castShadow = !IS_MOBILE;
  root.add(ceilingLight);

  const portraitLight = new THREE.PointLight('#ffe8b8', 1.65, 7.5, 1.5);
  portraitLight.position.set(0, 3.65, -roomD / 2 + 1.15);
  root.add(portraitLight);

  const deskLampLight = new THREE.PointLight('#9cf0be', 0.95, 5.5, 1.6);
  deskLampLight.position.set(-1.02, 1.4, -1.45);
  root.add(deskLampLight);

  // --- Colliders ---
  const colliders: CircleCollider[] = [
    { x: 0, z: -1.65, radius: 1.05 },
    { x: -1.02, z: -1.65, radius: 0.66 },
    { x: 1.02, z: -1.65, radius: 0.66 },
    { x: 0, z: -2.62, radius: 0.62 },
    { x: -4.12, z: -1.65, radius: 0.82 },
    { x: 3.2, z: 1.1, radius: 0.85 },
    { x: 3.25, z: 0.18, radius: 0.48 },
    { x: 3.25, z: 2.02, radius: 0.48 },
    { x: 3.65, z: -2.95, radius: 0.52 },
  ];

  const deskSpot = new THREE.Vector3(0, 0, -0.32);
  const chiefSeatSurface = new THREE.Vector3(0, 0.82, -2.52);

  return {
    root,
    spawnPos: new THREE.Vector3(0, 0, 2.35),
    doorPos,
    isOnExitMat(pos: THREE.Vector3) {
      return (
        Math.abs(pos.x - doorPos.x) <= doorMatW / 2 + 0.15 &&
        Math.abs(pos.z - doorPos.z) <= doorMatD / 2 + 0.15
      );
    },
    deskSpot,
    chiefSeatSurface,
    roomHalfW: roomW / 2 - 0.75,
    roomHalfD: roomD / 2 - 0.75,
    colliders,
    update(_dt: number, elapsed: number, cameraPos?: THREE.Vector3) {
      // Camera-aware cutaway walls so orbiting behind walls never obstructs the view
      if (cameraPos) {
        leftWallGroup.visible = cameraPos.x >= -roomW / 2 + 1.05;
        rightWallGroup.visible = cameraPos.x <= roomW / 2 - 1.05;
        backWallGroup.visible = cameraPos.z >= -roomD / 2 + 1.05;
      } else {
        leftWallGroup.visible = true;
        rightWallGroup.visible = true;
        backWallGroup.visible = true;
      }

      // Subtle cozy breathing glow on the banker's lamp & picture light
      deskLampLight.intensity = 0.92 + Math.sin(elapsed * 2.1) * 0.06;
      portraitLight.intensity = 1.62 + Math.sin(elapsed * 1.4) * 0.05;
    },
  };
}
