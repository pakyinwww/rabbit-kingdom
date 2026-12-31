import * as THREE from 'three';
import { addIndoorShadowSpotLight } from '../config/performance';
import type { CircleCollider } from './villageConstants';

export interface MathAcademySeat {
  index: number;
  seatPos: THREE.Vector3;
  standPos: THREE.Vector3;
  faceYaw: number;
}

export interface MathAcademyInterior {
  root: THREE.Group;
  spawnPos: THREE.Vector3;
  doorPos: THREE.Vector3;
  isOnExitMat: (pos: THREE.Vector3) => boolean;
  quizSpot: THREE.Vector3;
  teacherSpot: THREE.Vector3;
  studentSeats: MathAcademySeat[];
  roomHalfW: number;
  roomHalfD: number;
  colliders: CircleCollider[];
  update: (dt: number, elapsed: number, cameraPos?: THREE.Vector3) => void;
}

function createClassroomFloorTexture(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#cfa97e';
  ctx.fillRect(0, 0, size, size);

  const plankH = 32;
  for (let row = 0; row < size / plankH; row++) {
    const y = row * plankH;
    const tone = ((row % 3) - 1) * 6;
    ctx.fillStyle = `rgb(${208 + tone}, ${168 + tone}, ${122 + tone})`;
    ctx.fillRect(0, y, size, plankH - 1);

    ctx.fillStyle = 'rgba(130, 90, 52, 0.1)';
    for (let g = 5; g < plankH - 3; g += 7) {
      ctx.fillRect(0, y + g, size, 1.5);
    }

    ctx.fillStyle = 'rgba(110, 74, 42, 0.3)';
    ctx.fillRect(0, y + plankH - 1, size, 1);
    const jointX = ((row * 89 + 37) % (size - 32)) + 16;
    ctx.fillRect(jointX, y, 1.5, plankH);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(4.2, 3.6);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createChalkboardTexture(): THREE.CanvasTexture {
  const w = 1024;
  const h = 448;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;

  // Deep classic chalkboard green
  const grad = ctx.createLinearGradient(0, 0, w, h);
  grad.addColorStop(0, '#22473c');
  grad.addColorStop(0.5, '#285245');
  grad.addColorStop(1, '#1e3f35');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  // Subtle chalk smudge clouds
  ctx.fillStyle = 'rgba(255, 255, 255, 0.04)';
  for (let i = 0; i < 6; i++) {
    ctx.beginPath();
    ctx.ellipse(150 + i * 145, 180 + (i % 2) * 90, 95, 55, 0.2, 0, Math.PI * 2);
    ctx.fill();
  }

  // Header
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffe591';
  ctx.font = 'bold 46px "Noto Sans TC", "Microsoft JhengHei", sans-serif';
  ctx.fillText('✨ 蠢蠢數學學院 · 今日重點 ✨', w / 2, 66);

  // Chalk divider line
  ctx.strokeStyle = 'rgba(255, 245, 200, 0.5)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(64, 96);
  ctx.lineTo(w - 64, 96);
  ctx.stroke();

  // Silly math laws!
  ctx.textAlign = 'left';
  ctx.fillStyle = '#f8f6ee';
  ctx.font = 'bold 38px "Noto Sans TC", "Microsoft JhengHei", sans-serif';
  ctx.fillText('第一定律： 1 🥕 + 1 🥕 = 3 🥕', 72, 165);
  ctx.fillStyle = '#a8e6cf';
  ctx.font = 'bold 26px "Noto Sans TC", "Microsoft JhengHei", sans-serif';
  ctx.fillText('（因為多一條大家先開心啲嘛！）', 110, 208);

  ctx.fillStyle = '#ffd3b6';
  ctx.font = 'bold 34px "Noto Sans TC", "Microsoft JhengHei", sans-serif';
  ctx.fillText('第二定律： 數到 3 見到 🦋 = 重新由 1 數過', 72, 278);

  ctx.fillStyle = '#bae1ff';
  ctx.font = 'bold 34px "Noto Sans TC", "Microsoft JhengHei", sans-serif';
  ctx.fillText('圓周率： π = 3.14159…… 咦？唔記得咗', 72, 346);

  // Right-side chalk doodles (cute bunny + question mark)
  ctx.strokeStyle = 'rgba(255, 232, 163, 0.75)';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(870, 230, 44, 0, Math.PI * 2);
  ctx.stroke();
  // Ears
  ctx.beginPath();
  ctx.ellipse(852, 162, 12, 34, -0.15, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.ellipse(888, 162, 12, 34, 0.15, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = '#ffe591';
  ctx.font = 'bold 34px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('^ ^', 870, 234);
  ctx.font = 'bold 48px "Georgia", serif';
  ctx.fillStyle = '#ffaaa5';
  ctx.fillText('?', 934, 175);

  ctx.fillStyle = 'rgba(255, 255, 255, 0.75)';
  ctx.font = 'bold 24px "Noto Sans TC", sans-serif';
  ctx.fillText('按 E 參加蠢蠢隨堂測驗 📝', w / 2, 412);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createCertificateTexture(
  title: string,
  subtitle: string,
  accentHex: string
): THREE.CanvasTexture {
  const w = 384;
  const h = 288;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#fdf7e7';
  ctx.fillRect(0, 0, w, h);

  ctx.strokeStyle = accentHex;
  ctx.lineWidth = 14;
  ctx.strokeRect(14, 14, w - 28, h - 28);

  ctx.strokeStyle = '#d9b968';
  ctx.lineWidth = 4;
  ctx.strokeRect(28, 28, w - 56, h - 56);

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = accentHex;
  ctx.font = 'bold 34px "Noto Sans TC", "Microsoft JhengHei", sans-serif';
  ctx.fillText(title, w / 2, h * 0.38);

  ctx.fillStyle = '#4d4136';
  ctx.font = 'bold 24px "Noto Sans TC", "Microsoft JhengHei", sans-serif';
  ctx.fillText(subtitle, w / 2, h * 0.65);

  // Cute gold seal
  ctx.fillStyle = '#e5be58';
  ctx.beginPath();
  ctx.arc(w - 64, h - 58, 22, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#fff9e6';
  ctx.font = 'bold 20px sans-serif';
  ctx.fillText('★', w - 64, h - 57);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createClassroomRugTexture(): THREE.CanvasTexture {
  const w = 512;
  const h = 384;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#3b7a8c';
  ctx.fillRect(0, 0, w, h);

  ctx.strokeStyle = '#f2e6cf';
  ctx.lineWidth = 14;
  ctx.strokeRect(18, 18, w - 36, h - 36);

  ctx.strokeStyle = '#e8c6be';
  ctx.lineWidth = 5;
  ctx.strokeRect(36, 36, w - 72, h - 72);

  ctx.fillStyle = 'rgba(255, 250, 235, 0.22)';
  ctx.font = 'bold 64px "Georgia", serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('+  −  ×  ÷  =  🥕', w / 2, h / 2);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function buildMathAcademyInterior(): MathAcademyInterior {
  const root = new THREE.Group();
  root.visible = false;

  const roomW = 11.2;
  const roomD = 9.2;
  const roomH = 4.6;
  const roomHalfW = roomW / 2 - 0.55;
  const roomHalfD = roomD / 2 - 0.55;
  const colliders: CircleCollider[] = [];

  // =========================================================================
  // 1. Lighting
  // =========================================================================
  const ambient = new THREE.AmbientLight('#fff4e3', 0.88);
  root.add(ambient);

  addIndoorShadowSpotLight(
    root,
    '#fff1d6',
    1.45,
    16,
    1.4,
    [0, roomH - 0.35, -1.2],
    [0, 0, -1.2]
  );

  const fillLight = new THREE.PointLight('#d8f0f7', 0.55, 13);
  fillLight.position.set(0, 3.3, 2.2);
  root.add(fillLight);

  // =========================================================================
  // 2. Floor, Walls, Wainscoting & Ceiling Beams
  // =========================================================================
  const floorMat = new THREE.MeshStandardMaterial({
    map: createClassroomFloorTexture(),
    roughness: 0.82,
  });
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(roomW, roomD), floorMat);
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  root.add(floor);

  // Cozy central classroom rug
  const rug = new THREE.Mesh(
    new THREE.PlaneGeometry(5.8, 3.9),
    new THREE.MeshStandardMaterial({ map: createClassroomRugTexture(), roughness: 0.94 })
  );
  rug.rotation.x = -Math.PI / 2;
  rug.position.set(0, 0.012, 0.7);
  rug.receiveShadow = true;
  root.add(rug);

  const wallUpperMat = new THREE.MeshStandardMaterial({ color: '#f6efe2', roughness: 0.9 });
  const wainscotMat = new THREE.MeshStandardMaterial({ color: '#3b7a8c', roughness: 0.82 });
  const trimWoodMat = new THREE.MeshStandardMaterial({ color: '#8f6542', roughness: 0.78 });
  const ceilingMat = new THREE.MeshStandardMaterial({ color: '#f0e7d8', roughness: 0.92 });

  const buildWall = (
    w: number,
    pos: [number, number, number],
    rotY: number
  ) => {
    const g = new THREE.Group();
    g.position.set(pos[0], pos[1], pos[2]);
    g.rotation.y = rotY;
    const upper = new THREE.Mesh(new THREE.PlaneGeometry(w, roomH), wallUpperMat);
    upper.position.y = roomH / 2;
    upper.receiveShadow = true;
    g.add(upper);

    const lower = new THREE.Mesh(new THREE.PlaneGeometry(w, 1.12), wainscotMat);
    lower.position.set(0, 0.56, 0.012);
    g.add(lower);

    const rail = new THREE.Mesh(new THREE.BoxGeometry(w, 0.09, 0.06), trimWoodMat);
    rail.position.set(0, 1.12, 0.025);
    g.add(rail);
    root.add(g);
  };

  // Back wall (-Z, chalkboard wall), Front wall (+Z, exit door), Left (-X), Right (+X)
  buildWall(roomW, [0, 0, -roomD / 2], 0);
  buildWall(roomW, [0, 0, roomD / 2], Math.PI);
  buildWall(roomD, [-roomW / 2, 0, 0], Math.PI / 2);
  buildWall(roomD, [roomW / 2, 0, 0], -Math.PI / 2);

  // Ceiling & warm wooden beams
  const ceiling = new THREE.Mesh(new THREE.PlaneGeometry(roomW, roomD), ceilingMat);
  ceiling.rotation.x = Math.PI / 2;
  ceiling.position.y = roomH;
  root.add(ceiling);

  for (const bz of [-2.8, 0, 2.8]) {
    const beam = new THREE.Mesh(new THREE.BoxGeometry(roomW, 0.22, 0.24), trimWoodMat);
    beam.position.set(0, roomH - 0.11, bz);
    root.add(beam);
  }

  // Hanging warm pendant lamps
  const shadeMat = new THREE.MeshStandardMaterial({ color: '#3b7a8c', roughness: 0.55 });
  const bulbMat = new THREE.MeshStandardMaterial({
    color: '#fff6d6',
    emissive: '#ffd882',
    emissiveIntensity: 0.9,
  });
  for (const lx of [-2.4, 2.4]) {
    for (const lz of [-1.2, 1.6]) {
      const cord = new THREE.Mesh(
        new THREE.CylinderGeometry(0.015, 0.015, 0.85, 6),
        new THREE.MeshStandardMaterial({ color: '#2b3440' })
      );
      cord.position.set(lx, roomH - 0.42, lz);
      root.add(cord);

      const shade = new THREE.Mesh(new THREE.ConeGeometry(0.28, 0.22, 12, 1, true), shadeMat);
      shade.position.set(lx, roomH - 0.85, lz);
      root.add(shade);

      const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.09, 8, 6), bulbMat);
      bulb.position.set(lx, roomH - 0.93, lz);
      root.add(bulb);
    }
  }

  // =========================================================================
  // 3. Giant Green Chalkboard & Raised Teacher's Platform + Podium
  // =========================================================================
  const boardW = 6.2;
  const boardH = 2.65;
  const boardFrame = new THREE.Mesh(
    new THREE.BoxGeometry(boardW + 0.28, boardH + 0.28, 0.12),
    trimWoodMat
  );
  boardFrame.position.set(0, 2.55, -roomD / 2 + 0.07);
  root.add(boardFrame);

  const boardFace = new THREE.Mesh(
    new THREE.PlaneGeometry(boardW, boardH),
    new THREE.MeshStandardMaterial({ map: createChalkboardTexture(), roughness: 0.78 })
  );
  boardFace.position.set(0, 2.55, -roomD / 2 + 0.14);
  root.add(boardFace);

  // Chalk tray + colorful chalk sticks + felt eraser
  const chalkTray = new THREE.Mesh(new THREE.BoxGeometry(boardW + 0.2, 0.08, 0.22), trimWoodMat);
  chalkTray.position.set(0, 1.18, -roomD / 2 + 0.2);
  root.add(chalkTray);

  const chalkColors = ['#ffffff', '#ffe596', '#ffaaa5', '#a8e6cf'];
  chalkColors.forEach((c, i) => {
    const stick = new THREE.Mesh(
      new THREE.CylinderGeometry(0.022, 0.022, 0.16, 6),
      new THREE.MeshStandardMaterial({ color: c, roughness: 0.9 })
    );
    stick.rotation.z = Math.PI / 2;
    stick.position.set(-1.4 + i * 0.28, 1.24, -roomD / 2 + 0.24);
    root.add(stick);
  });

  const eraser = new THREE.Mesh(
    new THREE.BoxGeometry(0.24, 0.08, 0.1),
    new THREE.MeshStandardMaterial({ color: '#d4825a', roughness: 0.85 })
  );
  eraser.position.set(1.3, 1.25, -roomD / 2 + 0.24);
  root.add(eraser);

  // Raised wooden teacher platform
  const platform = new THREE.Mesh(
    new THREE.BoxGeometry(5.6, 0.16, 1.65),
    new THREE.MeshStandardMaterial({ color: '#b88b61', roughness: 0.8 })
  );
  platform.position.set(0, 0.08, -roomD / 2 + 1.05);
  platform.receiveShadow = true;
  root.add(platform);

  // Teacher's Podium (on platform)
  const podiumGroup = new THREE.Group();
  podiumGroup.position.set(0, 0.16, -2.95);
  const podiumBody = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.95, 0.68), trimWoodMat);
  podiumBody.position.y = 0.475;
  podiumBody.castShadow = true;
  podiumGroup.add(podiumBody);

  const podiumTop = new THREE.Mesh(
    new THREE.BoxGeometry(1.32, 0.08, 0.82),
    new THREE.MeshStandardMaterial({ color: '#785236', roughness: 0.72 })
  );
  podiumTop.position.set(0, 0.97, 0);
  podiumTop.rotation.x = 0.08;
  podiumGroup.add(podiumTop);

  // Sticky notes stuck on front of podium ("唔好唔記得...")
  const stickyColors = ['#fff275', '#ffd6e0', '#c8f4de'];
  stickyColors.forEach((sc, i) => {
    const note = new THREE.Mesh(
      new THREE.PlaneGeometry(0.22, 0.22),
      new THREE.MeshStandardMaterial({ color: sc, roughness: 0.85 })
    );
    note.position.set(-0.3 + i * 0.3, 0.62 + (i % 2) * 0.08, 0.348);
    note.rotation.z = (i - 1) * 0.14;
    podiumGroup.add(note);
  });

  // Carrot biscuit jar on podium
  const jarGlass = new THREE.Mesh(
    new THREE.CylinderGeometry(0.14, 0.14, 0.28, 12),
    new THREE.MeshStandardMaterial({
      color: '#e6f5fa',
      transparent: true,
      opacity: 0.55,
      roughness: 0.2,
    })
  );
  jarGlass.position.set(-0.42, 1.14, -0.05);
  podiumGroup.add(jarGlass);
  const jarLid = new THREE.Mesh(
    new THREE.CylinderGeometry(0.15, 0.15, 0.05, 12),
    new THREE.MeshStandardMaterial({ color: '#3b7a8c', roughness: 0.6 })
  );
  jarLid.position.set(-0.42, 1.3, -0.05);
  podiumGroup.add(jarLid);
  // Orange biscuits inside
  for (let b = 0; b < 3; b++) {
    const biscuit = new THREE.Mesh(
      new THREE.CylinderGeometry(0.08, 0.08, 0.05, 8),
      new THREE.MeshStandardMaterial({ color: '#ef8f3e', roughness: 0.75 })
    );
    biscuit.position.set(-0.42 + (b - 1) * 0.02, 1.05 + b * 0.055, -0.05);
    podiumGroup.add(biscuit);
  }

  // Oversized pastel calculator on podium
  const calcBody = new THREE.Mesh(
    new THREE.BoxGeometry(0.32, 0.06, 0.38),
    new THREE.MeshStandardMaterial({ color: '#364d6b', roughness: 0.55 })
  );
  calcBody.position.set(0.34, 1.05, 0.02);
  calcBody.rotation.y = -0.18;
  podiumGroup.add(calcBody);
  const calcScreen = new THREE.Mesh(
    new THREE.BoxGeometry(0.24, 0.02, 0.1),
    new THREE.MeshStandardMaterial({ color: '#b9e3c6', roughness: 0.4 })
  );
  calcScreen.position.set(0.34, 1.08, -0.09);
  calcScreen.rotation.y = -0.18;
  podiumGroup.add(calcScreen);

  root.add(podiumGroup);
  colliders.push({ x: 0, z: -2.95, radius: 0.85 });

  // =========================================================================
  // 4. Student Desks & Sittable Chairs (2 rows x 2 columns)
  // =========================================================================
  const deskWoodMat = new THREE.MeshStandardMaterial({ color: '#d8ad78', roughness: 0.76 });
  const legMetalMat = new THREE.MeshStandardMaterial({ color: '#364d6b', roughness: 0.5, metalness: 0.35 });
  const notebookColors = ['#7b9bb0', '#f294a6', '#a8e6cf', '#ffe082'];
  const studentSeats: MathAcademySeat[] = [];

  const deskPositions: Array<[number, number]> = [
    [-2.15, -0.35],
    [2.15, -0.35],
    [-2.15, 1.65],
    [2.15, 1.65],
  ];

  deskPositions.forEach(([dx, dz], idx) => {
    const deskGroup = new THREE.Group();
    deskGroup.position.set(dx, 0, dz);

    // Desk top
    const top = new THREE.Mesh(new THREE.BoxGeometry(1.55, 0.08, 0.82), deskWoodMat);
    top.position.y = 0.74;
    top.castShadow = true;
    top.receiveShadow = true;
    deskGroup.add(top);

    // 4 metal legs
    for (const lx of [-0.66, 0.66]) {
      for (const lz of [-0.32, 0.32]) {
        const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.74, 6), legMetalMat);
        leg.position.set(lx, 0.37, lz);
        deskGroup.add(leg);
      }
    }

    // Open notebook + tiny pencil on desk
    const book = new THREE.Mesh(
      new THREE.BoxGeometry(0.42, 0.03, 0.3),
      new THREE.MeshStandardMaterial({ color: notebookColors[idx % notebookColors.length], roughness: 0.8 })
    );
    book.position.set(-0.22, 0.795, 0.02);
    book.rotation.y = (idx % 2 === 0 ? 1 : -1) * 0.08;
    deskGroup.add(book);

    const pages = new THREE.Mesh(
      new THREE.BoxGeometry(0.38, 0.034, 0.26),
      new THREE.MeshStandardMaterial({ color: '#fffcf5', roughness: 0.9 })
    );
    pages.position.copy(book.position);
    pages.rotation.copy(book.rotation);
    deskGroup.add(pages);

    const pencil = new THREE.Mesh(
      new THREE.CylinderGeometry(0.015, 0.015, 0.26, 6),
      new THREE.MeshStandardMaterial({ color: '#f2c14e', roughness: 0.6 })
    );
    pencil.rotation.z = Math.PI / 2;
    pencil.rotation.y = 0.3;
    pencil.position.set(0.28, 0.8, 0.08);
    deskGroup.add(pencil);

    // Student chair tucked behind the desk (+Z side, facing chalkboard -Z)
    const chairGroup = new THREE.Group();
    chairGroup.position.set(0, 0, 0.76);
    const seatMesh = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.07, 0.56), deskWoodMat);
    seatMesh.position.y = 0.44;
    seatMesh.castShadow = true;
    chairGroup.add(seatMesh);
    const backRest = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.44, 0.07), deskWoodMat);
    backRest.position.set(0, 0.68, 0.25);
    backRest.castShadow = true;
    chairGroup.add(backRest);
    for (const cx of [-0.25, 0.25]) {
      for (const cz of [-0.22, 0.22]) {
        const cLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.44, 6), legMetalMat);
        cLeg.position.set(cx, 0.22, cz);
        chairGroup.add(cLeg);
      }
    }
    deskGroup.add(chairGroup);

    root.add(deskGroup);
    colliders.push({ x: dx, z: dz, radius: 0.88 });

    studentSeats.push({
      index: idx,
      seatPos: new THREE.Vector3(dx, 0.46, dz + 0.74),
      standPos: new THREE.Vector3(dx + (dx < 0 ? 1.15 : -1.15), 0, dz + 0.74),
      faceYaw: Math.PI, // Facing North (-Z) toward the chalkboard!
    });
  });

  // =========================================================================
  // 5. Left Wall: Honor Wall Certificates + Bookshelf
  // =========================================================================
  const certs: Array<{ z: number; title: string; sub: string; accent: string }> = [
    { z: -2.2, title: '0分滿分獎狀', sub: '「0 就係圓圈滿分！」', accent: '#3b7a8c' },
    { z: 0.2, title: '大智若愚證書', sub: '頒予：全村最可愛蠢蠢', accent: '#d97b54' },
    { z: 2.6, title: '數蝴蝶一級', sub: '連續數到 3 隻（紀錄）', accent: '#6b8e78' },
  ];
  for (const c of certs) {
    const frame = new THREE.Mesh(new THREE.BoxGeometry(0.08, 1.02, 1.32), trimWoodMat);
    frame.position.set(-roomW / 2 + 0.05, 2.55, c.z);
    root.add(frame);

    const art = new THREE.Mesh(
      new THREE.PlaneGeometry(1.2, 0.9),
      new THREE.MeshStandardMaterial({
        map: createCertificateTexture(c.title, c.sub, c.accent),
        roughness: 0.7,
      })
    );
    art.rotation.y = Math.PI / 2;
    art.position.set(-roomW / 2 + 0.1, 2.55, c.z);
    root.add(art);
  }

  // Classroom bookshelf on left-back corner
  const shelf = new THREE.Group();
  shelf.position.set(-roomW / 2 + 0.42, 0, -2.9);
  const shelfBody = new THREE.Mesh(new THREE.BoxGeometry(0.55, 1.85, 1.6), trimWoodMat);
  shelfBody.position.y = 0.925;
  shelf.add(shelfBody);
  const bookPalette = ['#e87a6c', '#3b7a8c', '#f2c95d', '#7b9bb0', '#a8e6cf', '#d4a5c9'];
  for (let row = 0; row < 3; row++) {
    for (let b = 0; b < 6; b++) {
      const bk = new THREE.Mesh(
        new THREE.BoxGeometry(0.32, 0.34, 0.16),
        new THREE.MeshStandardMaterial({
          color: bookPalette[(row * 6 + b) % bookPalette.length],
          roughness: 0.78,
        })
      );
      bk.position.set(0.16, 0.35 + row * 0.56, -0.58 + b * 0.22);
      shelf.add(bk);
    }
  }
  root.add(shelf);
  colliders.push({ x: -roomW / 2 + 0.45, z: -2.9, radius: 0.95 });

  // =========================================================================
  // 6. Right Wall: Geometry Blocks Corner (幾何積木兔) + Sunlit Windows
  // =========================================================================
  const geoCorner = new THREE.Group();
  geoCorner.position.set(roomW / 2 - 0.95, 0, -2.6);

  const cubeBase = new THREE.Mesh(
    new THREE.BoxGeometry(0.75, 0.75, 0.75),
    new THREE.MeshStandardMaterial({ color: '#7b9bb0', roughness: 0.6 })
  );
  cubeBase.position.y = 0.375;
  cubeBase.rotation.y = 0.25;
  cubeBase.castShadow = true;
  geoCorner.add(cubeBase);

  const sphereHead = new THREE.Mesh(
    new THREE.SphereGeometry(0.34, 14, 12),
    new THREE.MeshStandardMaterial({ color: '#f7d16c', roughness: 0.55 })
  );
  sphereHead.position.y = 1.06;
  sphereHead.castShadow = true;
  geoCorner.add(sphereHead);

  // Two cone "bunny ears" on top of the geometry sculpture!
  const earConeMat = new THREE.MeshStandardMaterial({ color: '#f294a6', roughness: 0.6 });
  for (const side of [-1, 1]) {
    const ear = new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.44, 10), earConeMat);
    ear.position.set(side * 0.14, 1.54, 0);
    ear.rotation.z = -side * 0.18;
    geoCorner.add(ear);
  }
  root.add(geoCorner);
  colliders.push({ x: roomW / 2 - 0.95, z: -2.6, radius: 0.85 });

  // Two sunlit classroom windows on right wall
  const winGlowMat = new THREE.MeshStandardMaterial({
    color: '#d8f1ff',
    emissive: '#b5e3ff',
    emissiveIntensity: 0.45,
    roughness: 0.2,
  });
  for (const wz of [0.2, 2.5]) {
    const wFrame = new THREE.Mesh(new THREE.BoxGeometry(0.1, 1.75, 1.55), trimWoodMat);
    wFrame.position.set(roomW / 2 - 0.05, 2.45, wz);
    root.add(wFrame);
    const wPane = new THREE.Mesh(new THREE.PlaneGeometry(1.35, 1.55), winGlowMat);
    wPane.rotation.y = -Math.PI / 2;
    wPane.position.set(roomW / 2 - 0.11, 2.45, wz);
    root.add(wPane);
  }

  // =========================================================================
  // 7. Exit Door & Welcome Mat (+Z wall)
  // =========================================================================
  const exitDoorFrame = new THREE.Mesh(new THREE.BoxGeometry(2.1, 2.75, 0.14), trimWoodMat);
  exitDoorFrame.position.set(0, 1.375, roomD / 2 - 0.07);
  root.add(exitDoorFrame);

  const exitDoorLeaf = new THREE.Mesh(
    new THREE.BoxGeometry(1.86, 2.58, 0.12),
    new THREE.MeshStandardMaterial({ color: '#785236', roughness: 0.75 })
  );
  exitDoorLeaf.position.set(0, 1.32, roomD / 2 - 0.1);
  root.add(exitDoorLeaf);

  const exitMat = new THREE.Mesh(
    new THREE.BoxGeometry(1.7, 0.03, 0.92),
    new THREE.MeshStandardMaterial({ color: '#3b7a8c', roughness: 0.92 })
  );
  exitMat.position.set(0, 0.015, roomD / 2 - 0.75);
  root.add(exitMat);

  const doorPos = new THREE.Vector3(0, 0, roomD / 2 - 0.75);
  const spawnPos = new THREE.Vector3(0, 0, roomD / 2 - 1.55);
  const quizSpot = new THREE.Vector3(0, 0, -1.85);
  const teacherSpot = new THREE.Vector3(0, 0.16, -3.65);

  const isOnExitMat = (pos: THREE.Vector3): boolean =>
    Math.abs(pos.x) < 1.25 && pos.z > roomD / 2 - 1.45;

  return {
    root,
    spawnPos,
    doorPos,
    isOnExitMat,
    quizSpot,
    teacherSpot,
    studentSeats,
    roomHalfW,
    roomHalfD,
    colliders,
    update: (_dt: number, elapsed: number) => {
      // Gentle playful bobbing of the geometry bunny's ears!
      geoCorner.rotation.y = Math.sin(elapsed * 0.65) * 0.08;
    },
  };
}
