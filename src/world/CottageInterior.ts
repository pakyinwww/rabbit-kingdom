import * as THREE from 'three';
import { Reflector } from 'three/examples/jsm/objects/Reflector.js';
import { createFabricMaterial, IS_MOBILE } from '../config/performance';
import type { CircleCollider, CottageInteriorStyle } from './CottageVillage';
import { getBedDuvetTexture, WEST_COTTAGE_BED_STYLE } from '../textures/bedBlanketTextures';

export interface DiningSeatSpot {
  index: number;
  seatPos: THREE.Vector3;
  standPos: THREE.Vector3;
  faceYaw: number;
}

export type LivingTvChannel = 'makeup' | 'aliens';

export interface CottageInterior {
  root: THREE.Group;
  spawnPos: THREE.Vector3;
  doorPos: THREE.Vector3;
  isOnExitMat: (pos: THREE.Vector3) => boolean;
  bedSpot: THREE.Vector3;
  bedSleepPos: THREE.Vector3;
  getBedSleepPos: (scale?: number, out?: THREE.Vector3) => THREE.Vector3;
  treadmillSpot: THREE.Vector3;
  treadmillRunPos: THREE.Vector3;
  treadmillRunYaw: number;
  sofaSpot: THREE.Vector3;
  sofaSeatPlayer: THREE.Vector3;
  sofaSeatNpc: THREE.Vector3;
  tvSpot: THREE.Vector3;
  macbookSpot: THREE.Vector3;
  macbookSeatPos: THREE.Vector3;
  macbookStandPos: THREE.Vector3;
  macbookSeatYaw: number;
  diningTableCenter: THREE.Vector3;
  diningSeats: DiningSeatSpot[];
  kitchenCookSpot: THREE.Vector3;
  kitchenCookYaw: number;
  clockDoorSpot: THREE.Vector3;
  clockDoorReturnPos: THREE.Vector3;
  toiletSeatPos: THREE.Vector3;
  toiletStandPos: THREE.Vector3;
  bathSeatPos: THREE.Vector3;
  bathStandPos: THREE.Vector3;
  roomHalfW: number;
  roomHalfD: number;
  setHasBed: (hasBed: boolean) => void;
  setRoomStyle: (style: CottageInteriorStyle) => void;
  setTvOn: (on: boolean) => void;
  isTvOn: () => boolean;
  setTvChannel: (channel: LivingTvChannel) => void;
  getTvChannel: () => LivingTvChannel;
  setMacbookOpen: (open: boolean, instant?: boolean) => void;
  isMacbookOpen: () => boolean;
  setTreadmillRunning: (running: boolean) => void;
  isTreadmillRunning: () => boolean;
  setTreadmillSpeedMultiplier: (mult: number) => void;
  setWeirdFoodMode: (weird: boolean) => void;
  setShowerRunning: (running: boolean) => void;
  getColliders: () => CircleCollider[];
  setSleepingVisual: (sleeping: boolean) => void;
  update: (dt: number, elapsed: number, isSleeping: boolean, cameraPos?: THREE.Vector3) => void;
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

function createLivingRugTexture(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#f8f5ef';
  ctx.fillRect(0, 0, size, size);

  // Vibrant diamond pattern inspired by the living room rug (red, teal, pink, mustard, navy, sky, cream)
  const palette = [
    '#34949c',
    '#e9a6b0',
    '#b7333c',
    '#f2efe9',
    '#e3b652',
    '#364352',
    '#89c4cf',
    '#f5f2ec',
  ];
  const step = 64;
  let idx = 0;
  for (let row = 0; row < 4; row++) {
    for (let col = 0; col < 4; col++) {
      const x = col * step;
      const y = row * step;
      ctx.fillStyle = palette[(idx + row * 2) % palette.length];
      ctx.beginPath();
      ctx.moveTo(x + step / 2, y + 3);
      ctx.lineTo(x + step - 3, y + step / 2);
      ctx.lineTo(x + step / 2, y + step - 3);
      ctx.lineTo(x + 3, y + step / 2);
      ctx.closePath();
      ctx.fill();

      // Subtle playful dot accent on select diamonds
      if ((row + col) % 3 === 0) {
        ctx.fillStyle = 'rgba(255, 250, 242, 0.55)';
        ctx.beginPath();
        ctx.arc(x + step / 2, y + step / 2, 7, 0, Math.PI * 2);
        ctx.fill();
      }
      idx++;
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2.5, 2);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createLightWoodTexture(): THREE.CanvasTexture {
  const w = 256;
  const h = 256;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#dcc5a0';
  ctx.fillRect(0, 0, w, h);

  for (let y = 0; y < h; y += 3) {
    const tone = Math.sin(y * 0.14) * 7 + Math.cos(y * 0.37) * 4;
    ctx.fillStyle = tone > 0 ? 'rgba(176, 144, 102, 0.16)' : 'rgba(255, 245, 224, 0.14)';
    ctx.fillRect(0, y, w, 2);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createPolkaDotTexture(
  bgColor: string,
  dotColor: string,
  spacing: number,
  dotRadius: number
): THREE.CanvasTexture {
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = bgColor;
  ctx.fillRect(0, 0, size, size);

  ctx.fillStyle = dotColor;
  let row = 0;
  for (let y = spacing / 2; y < size; y += spacing) {
    const xOffset = row % 2 === 0 ? 0 : spacing / 2;
    for (let x = xOffset; x < size + spacing; x += spacing) {
      ctx.beginPath();
      ctx.arc(x % size, y, dotRadius, 0, Math.PI * 2);
      ctx.fill();
    }
    row++;
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 2);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

interface TvScreenController {
  texture: THREE.CanvasTexture;
  drawOff: () => void;
  drawMakeupTutorial: (elapsed: number) => void;
  drawAliensShow: (elapsed: number) => void;
}

function createTvScreenController(): TvScreenController {
  const w = 320;
  const h = 180;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;

  function drawOff(): void {
    const bg = ctx.createLinearGradient(0, 0, w, h);
    bg.addColorStop(0, '#1c2028');
    bg.addColorStop(0.5, '#12151b');
    bg.addColorStop(1, '#1a1f28');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    // Subtle soft window reflection streak on glossy screen
    ctx.fillStyle = 'rgba(215, 228, 248, 0.08)';
    ctx.beginPath();
    ctx.moveTo(w * 0.08, 0);
    ctx.lineTo(w * 0.42, 0);
    ctx.lineTo(w * 0.24, h);
    ctx.lineTo(0, h);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = 'rgba(255, 240, 220, 0.05)';
    ctx.fillRect(w * 0.56, h * 0.16, w * 0.28, h * 0.48);
    texture.needsUpdate = true;
  }

  function drawMakeupTutorial(elapsed: number): void {
    const cycle = elapsed % 16;
    const step = Math.floor(cycle / 4); // 0: foundation, 1: blush, 2: lipstick, 3: eyeliner + wink
    const stepT = (cycle % 4) / 4;

    // 1. Pastel pink beauty studio backdrop
    const bg = ctx.createLinearGradient(0, 0, 0, h);
    bg.addColorStop(0, '#ffe6f0');
    bg.addColorStop(0.65, '#ffd4e6');
    bg.addColorStop(1, '#f9c2da');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    // Soft glowing studio bokeh circles
    ctx.fillStyle = 'rgba(255, 255, 255, 0.35)';
    for (let i = 0; i < 6; i++) {
      const bx = 30 + i * 54 + Math.sin(elapsed * 0.8 + i) * 6;
      const by = 34 + (i % 2) * 32 + Math.cos(elapsed * 0.9 + i) * 5;
      ctx.beginPath();
      ctx.arc(bx, by, 14 + (i % 3) * 5, 0, Math.PI * 2);
      ctx.fill();
    }

    // 2. Cute Bunny Beauty Vlogger in the center
    const cx = w * 0.48;
    const cy = h * 0.57 + Math.sin(elapsed * 2.4) * 2.2;

    // Shoulders / cute pink cardigan
    ctx.fillStyle = '#f28cb1';
    ctx.beginPath();
    ctx.ellipse(cx, cy + 56, 46, 26, 0, Math.PI, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fff5f8';
    ctx.beginPath();
    ctx.ellipse(cx, cy + 56, 20, 14, 0, Math.PI, Math.PI * 2);
    ctx.fill();

    // Long bunny ears with pink inner ears
    const earWiggle = Math.sin(elapsed * 3.1) * 0.06;
    for (const side of [-1, 1]) {
      ctx.save();
      ctx.translate(cx + side * 19, cy - 32);
      ctx.rotate(side * 0.14 + earWiggle * side);
      ctx.fillStyle = '#fffaf4';
      ctx.beginPath();
      ctx.ellipse(0, -24, 10, 26, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffb8cd';
      ctx.beginPath();
      ctx.ellipse(0, -24, 5.5, 18, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Cute hair ribbon bow on right ear
    ctx.fillStyle = '#ff6b9a';
    ctx.beginPath();
    ctx.ellipse(cx + 22, cy - 42, 9, 5, -0.35, 0, Math.PI * 2);
    ctx.ellipse(cx + 34, cy - 39, 9, 5, 0.35, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffdf78';
    ctx.beginPath();
    ctx.arc(cx + 28, cy - 41, 3.8, 0, Math.PI * 2);
    ctx.fill();

    // Bunny head
    ctx.fillStyle = '#fffaf4';
    ctx.beginPath();
    ctx.ellipse(cx, cy, 38, 34, 0, 0, Math.PI * 2);
    ctx.fill();

    // Rosy blush (fades in during step 1 and stays for steps 2 & 3!)
    const blushAlpha = step === 0 ? 0.18 : step === 1 ? 0.18 + stepT * 0.55 : 0.72;
    ctx.fillStyle = `rgba(255, 118, 158, ${blushAlpha.toFixed(2)})`;
    for (const side of [-1, 1]) {
      ctx.beginPath();
      ctx.ellipse(cx + side * 21, cy + 7, 10, 6.5, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    // Eyes (sparkly eyelashes in step 3 + cute wink!)
    const isWinking = step === 3 && stepT > 0.55;
    for (const side of [-1, 1]) {
      const ex = cx + side * 14;
      const ey = cy - 4;
      if (isWinking && side === 1) {
        ctx.strokeStyle = '#2d2026';
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.arc(ex, ey + 2, 5.5, Math.PI * 1.1, Math.PI * 1.9);
        ctx.stroke();
      } else {
        ctx.fillStyle = '#2d2026';
        ctx.beginPath();
        ctx.arc(ex, ey, 4.6, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(ex - 1.5, ey - 1.5, 1.7, 0, Math.PI * 2);
        ctx.fill();
      }
      // Eyelashes appear during step 3
      if (step === 3) {
        ctx.strokeStyle = '#2d2026';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(ex + side * 4.5, ey - 2);
        ctx.lineTo(ex + side * 8.5, ey - 5.5);
        ctx.moveTo(ex + side * 5, ey + 0.5);
        ctx.lineTo(ex + side * 9, ey - 1);
        ctx.stroke();
      }
    }

    // Tiny pink bunny nose
    ctx.fillStyle = '#ff8fab';
    ctx.beginPath();
    ctx.ellipse(cx, cy + 5, 3.8, 2.6, 0, 0, Math.PI * 2);
    ctx.fill();

    // Mouth / Glossy Berry Lipstick (appears in step 2 & stays in step 3!)
    if (step >= 2) {
      const lipScale = step === 2 ? 0.5 + stepT * 0.5 : 1;
      ctx.fillStyle = '#ff4d84';
      ctx.beginPath();
      ctx.ellipse(cx, cy + 13.5, 6.5 * lipScale, 4.2 * lipScale, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(255, 255, 255, 0.55)';
      ctx.beginPath();
      ctx.ellipse(cx - 1.8, cy + 12.2, 2.2 * lipScale, 1.1 * lipScale, 0, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.strokeStyle = '#6c4952';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.arc(cx - 3.5, cy + 11, 3.5, 0.1, Math.PI * 0.9);
      ctx.arc(cx + 3.5, cy + 11, 3.5, 0.1, Math.PI * 0.9);
      ctx.stroke();
    }

    // 3. Animated Makeup Tool for the current step!
    const osc = Math.sin(elapsed * 7.5);
    if (step === 0) {
      // Fluffy foundation puff patting cheek
      const px = cx + 22 + osc * 4;
      const py = cy + 6 + Math.abs(osc) * 3;
      ctx.fillStyle = '#f5dec2';
      ctx.beginPath();
      ctx.arc(px, py, 11, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#e8a6be';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(px - 8, py);
      ctx.lineTo(px + 8, py);
      ctx.stroke();
    } else if (step === 1) {
      // Pink blush brush sweeping cheek
      const bx = cx + 24 + osc * 8;
      const by = cy + 12;
      ctx.save();
      ctx.translate(bx, by);
      ctx.rotate(0.55 + osc * 0.15);
      ctx.fillStyle = '#e0608c';
      ctx.fillRect(-3, 6, 6, 30);
      ctx.fillStyle = '#f2d388';
      ctx.fillRect(-4, -2, 8, 9);
      ctx.fillStyle = '#ff9cba';
      ctx.beginPath();
      ctx.ellipse(0, -10, 9, 11, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    } else if (step === 2) {
      // Glossy lipstick applying to lips
      const lx = cx + 10 + osc * 3;
      const ly = cy + 18 + Math.abs(osc) * 2;
      ctx.save();
      ctx.translate(lx, ly);
      ctx.rotate(0.5);
      ctx.fillStyle = '#2d252b';
      ctx.fillRect(-4.5, 10, 9, 24);
      ctx.fillStyle = '#f0ca68';
      ctx.fillRect(-4, 0, 8, 11);
      ctx.fillStyle = '#ff407a';
      ctx.beginPath();
      ctx.moveTo(-3.5, 0);
      ctx.lineTo(3.5, 0);
      ctx.lineTo(3.5, -10);
      ctx.lineTo(-3.5, -6);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    } else {
      // Sparkles & hearts celebrating finished bunny makeup!
      ctx.fillStyle = '#ffcf40';
      for (let i = 0; i < 4; i++) {
        const a = elapsed * 2.2 + (i * Math.PI) / 2;
        const sx = cx + Math.cos(a) * 48;
        const sy = cy - 6 + Math.sin(a) * 26;
        ctx.font = 'bold 14px "Segoe UI", sans-serif';
        ctx.fillText(i % 2 === 0 ? '✨' : '💖', sx - 6, sy + 5);
      }
    }

    // 4. Floating hearts on the right side (beauty stream vibe!)
    for (let i = 0; i < 4; i++) {
      const life = (elapsed * 0.55 + i * 0.25) % 1;
      const hx = w - 26 + Math.sin(elapsed * 3 + i * 2) * 8;
      const hy = h - 22 - life * 110;
      ctx.globalAlpha = Math.sin(life * Math.PI) * 0.9;
      ctx.font = '14px "Segoe UI", sans-serif';
      ctx.fillText(i % 2 === 0 ? '💗' : '💄', hx, hy);
    }
    ctx.globalAlpha = 1;

    // 5. Top-left LIVE Badge & Title Banner
    ctx.fillStyle = 'rgba(235, 62, 116, 0.92)';
    ctx.fillRect(10, 10, 134, 24);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 13px "Microsoft JhengHei", "Segoe UI", sans-serif';
    ctx.fillText('● LIVE 兔化粧教學 💄', 16, 26);

    // 6. Bottom step subtitle & progress bar
    const stepLabels = [
      'Step 1  輕輕拍粉底 ✨',
      'Step 2  打圈掃胭脂 🌸',
      'Step 3  搽兔仔唇膏 💋',
      'Step 4  閃閃眼線完成！💖',
    ];
    ctx.fillStyle = 'rgba(42, 24, 36, 0.68)';
    ctx.fillRect(0, h - 30, w, 30);
    ctx.fillStyle = '#fff5fa';
    ctx.font = 'bold 13px "Microsoft JhengHei", "Segoe UI", sans-serif';
    ctx.fillText(stepLabels[step], 12, h - 12);

    // Progress bar along bottom edge
    ctx.fillStyle = 'rgba(255, 255, 255, 0.25)';
    ctx.fillRect(0, h - 4, w, 4);
    ctx.fillStyle = '#ff6aa2';
    ctx.fillRect(0, h - 4, w * (cycle / 16), 4);

    texture.needsUpdate = true;
  }

  function drawAliensShow(elapsed: number): void {
    // 1. Deep cosmic night-space gradient backdrop
    const bg = ctx.createLinearGradient(0, 0, 0, h);
    bg.addColorStop(0, '#070b1c');
    bg.addColorStop(0.58, '#101d3a');
    bg.addColorStop(1, '#122926');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    // Twinkling stars
    for (let i = 0; i < 24; i++) {
      const sx = ((i * 67 + 19) % (w - 12)) + 6;
      const sy = ((i * 41 + 11) % (h - 56)) + 8;
      const twinkle = 0.45 + 0.55 * Math.sin(elapsed * (2.6 + (i % 4)) + i * 1.7);
      ctx.fillStyle = `rgba(225, 255, 238, ${twinkle.toFixed(2)})`;
      ctx.beginPath();
      ctx.arc(sx, sy, i % 5 === 0 ? 1.8 : 1.1, 0, Math.PI * 2);
      ctx.fill();
    }

    // Distant ringed purple-teal planet on top-right
    const px = w * 0.82;
    const py = h * 0.25;
    ctx.fillStyle = '#5a5096';
    ctx.beginPath();
    ctx.arc(px, py, 16, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(130, 232, 210, 0.72)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(px, py + 1, 28, 7, -0.25, 0, Math.PI * 2);
    ctx.stroke();

    // Rolling dark green alien hills at bottom
    ctx.fillStyle = '#18382e';
    ctx.beginPath();
    ctx.moveTo(0, h);
    ctx.quadraticCurveTo(w * 0.25, h - 52, w * 0.55, h - 38);
    ctx.quadraticCurveTo(w * 0.8, h - 26, w, h - 46);
    ctx.lineTo(w, h);
    ctx.closePath();
    ctx.fill();

    // 2. Hovering UFO Flying Saucer + Pulsing Neon-Green Tractor Beam!
    const ufoX = w * 0.36 + Math.sin(elapsed * 1.35) * 34;
    const ufoY = h * 0.24 + Math.cos(elapsed * 2.4) * 5;

    // Glowing tractor beam cone
    const beamPulse = 0.34 + 0.14 * Math.sin(elapsed * 6.5);
    const beamGrad = ctx.createLinearGradient(ufoX, ufoY + 6, ufoX, h - 26);
    beamGrad.addColorStop(0, `rgba(110, 255, 130, ${(beamPulse + 0.2).toFixed(2)})`);
    beamGrad.addColorStop(1, `rgba(72, 240, 120, ${(beamPulse * 0.25).toFixed(2)})`);
    ctx.fillStyle = beamGrad;
    ctx.beginPath();
    ctx.moveTo(ufoX - 16, ufoY + 8);
    ctx.lineTo(ufoX + 16, ufoY + 8);
    ctx.lineTo(ufoX + 52, h - 26);
    ctx.lineTo(ufoX - 52, h - 26);
    ctx.closePath();
    ctx.fill();

    // UFO glass dome & metallic saucer disc
    ctx.fillStyle = '#7bf5ff';
    ctx.beginPath();
    ctx.arc(ufoX, ufoY - 2, 16, Math.PI, Math.PI * 2);
    ctx.fill();
    // Tiny alien silhouette inside cockpit dome!
    ctx.fillStyle = '#6fe65c';
    ctx.beginPath();
    ctx.ellipse(ufoX, ufoY - 6, 5.5, 6.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#09120c';
    ctx.beginPath();
    ctx.ellipse(ufoX - 2.2, ufoY - 6, 1.5, 2.2, -0.2, 0, Math.PI * 2);
    ctx.ellipse(ufoX + 2.2, ufoY - 6, 1.5, 2.2, 0.2, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#9aa7bd';
    ctx.beginPath();
    ctx.ellipse(ufoX, ufoY + 2, 34, 9.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#5f6c82';
    ctx.beginPath();
    ctx.ellipse(ufoX, ufoY + 5, 24, 5, 0, 0, Math.PI * 2);
    ctx.fill();

    // Blinking rim lights around UFO
    for (let i = -2; i <= 2; i++) {
      const lit = Math.floor(elapsed * 7 + i + 10) % 3 === 0;
      ctx.fillStyle = lit ? '#7cff6b' : '#ffe45e';
      ctx.beginPath();
      ctx.arc(ufoX + i * 11, ufoY + 2, 2.6, 0, Math.PI * 2);
      ctx.fill();
    }

    // 3. Two Iconic Big-Headed Green Aliens (one floating in beam, one close-up waving!)
    const drawAlien = (ax: number, ay: number, sc: number, waveSign: number) => {
      ctx.save();
      ctx.translate(ax, ay);
      ctx.scale(sc, sc);

      // Slender green body
      ctx.fillStyle = '#6be65c';
      ctx.beginPath();
      ctx.ellipse(0, 26, 10, 17, 0, 0, Math.PI * 2);
      ctx.fill();

      // Waving alien arms
      const armWave = Math.sin(elapsed * 5.2 + waveSign) * 10;
      ctx.strokeStyle = '#6be65c';
      ctx.lineWidth = 5;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-8, 18);
      ctx.lineTo(-22, 6 + armWave * 0.5);
      ctx.moveTo(8, 18);
      ctx.lineTo(22, 4 - armWave * 0.7);
      ctx.stroke();

      // Bobbing antennae
      ctx.strokeStyle = '#59cc4c';
      ctx.lineWidth = 2.4;
      for (const s of [-1, 1]) {
        const tipX = s * (12 + Math.sin(elapsed * 4 + s) * 2.5);
        ctx.beginPath();
        ctx.moveTo(s * 8, -16);
        ctx.lineTo(tipX, -30);
        ctx.stroke();
        ctx.fillStyle = '#b4ff78';
        ctx.beginPath();
        ctx.arc(tipX, -30, 3.2, 0, Math.PI * 2);
        ctx.fill();
      }

      // Classic pear/teardrop big alien head
      ctx.fillStyle = '#74f064';
      ctx.beginPath();
      ctx.moveTo(0, 14);
      ctx.bezierCurveTo(-24, 10, -26, -18, 0, -20);
      ctx.bezierCurveTo(26, -18, 24, 10, 0, 14);
      ctx.closePath();
      ctx.fill();

      // Big glossy black almond alien eyes!
      for (const s of [-1, 1]) {
        ctx.save();
        ctx.translate(s * 9.5, -3);
        ctx.rotate(s * -0.32);
        ctx.fillStyle = '#090e10';
        ctx.beginPath();
        ctx.ellipse(0, 0, 6.4, 9.2, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = 'rgba(220, 255, 240, 0.85)';
        ctx.beginPath();
        ctx.ellipse(-1.8, -3.4, 1.8, 2.8, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // Tiny friendly alien smile
      ctx.strokeStyle = '#1d4d24';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.arc(0, 6, 4.5, 0.15 * Math.PI, 0.85 * Math.PI);
      ctx.stroke();

      ctx.restore();
    };

    // Floating alien inside the UFO beam
    drawAlien(ufoX, h * 0.56 + Math.sin(elapsed * 3.1) * 9, 0.72, 1);
    // Big foreground alien commentator waving at the camera on the right!
    drawAlien(w * 0.75, h * 0.62 + Math.sin(elapsed * 2.2) * 3, 1.16, -1);

    // 4. Sci-Fi LIVE badge + Bottom Alien Documentary Chyron
    const liveBlink = Math.floor(elapsed * 2.5) % 2 === 0;
    ctx.fillStyle = 'rgba(10, 22, 20, 0.78)';
    ctx.fillRect(10, 10, 114, 22);
    ctx.fillStyle = liveBlink ? '#3dff77' : '#1fa84a';
    ctx.beginPath();
    ctx.arc(21, 21, 4.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#d4ffde';
    ctx.font = 'bold 11px "Nunito", "Segoe UI", sans-serif';
    ctx.fillText('ALIEN TV  🛸', 31, 25);

    const tickerLabels = [
      '🛸 外星人機密檔案：UFO 飛碟現身！',
      '👽 神秘綠光波束：外星人嚟打招呼？',
      '🌌 宇宙探索：外星人其實都鍾意兔仔！',
    ];
    const tickerIdx = Math.floor((elapsed / 5) % tickerLabels.length);
    ctx.fillStyle = 'rgba(6, 18, 16, 0.82)';
    ctx.fillRect(0, h - 28, w, 28);
    ctx.fillStyle = '#9dffb0';
    ctx.font = 'bold 12px "Microsoft JhengHei", "Segoe UI", sans-serif';
    ctx.fillText(tickerLabels[tickerIdx], 10, h - 10);

    // Subtle green CRT scanline sheen
    ctx.fillStyle = 'rgba(120, 255, 160, 0.04)';
    for (let y = 0; y < h; y += 6) {
      ctx.fillRect(0, y, w, 1.5);
    }

    texture.needsUpdate = true;
  }

  drawOff();
  return { texture, drawOff, drawMakeupTutorial, drawAliensShow };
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
 * Helper: builds a tiny stylized plush bunny or bear figurine for the sofa & TV console.
 */
function createMiniPlush(
  bodyColor: string,
  accentColor: string,
  isBunny: boolean,
  scale = 1
): THREE.Group {
  const g = new THREE.Group();
  const bodyMat = new THREE.MeshStandardMaterial({ color: bodyColor, roughness: 0.88 });
  const accentMat = new THREE.MeshStandardMaterial({ color: accentColor, roughness: 0.85 });
  const eyeMat = new THREE.MeshStandardMaterial({ color: '#26201e', roughness: 0.4 });

  const body = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 8), accentMat);
  body.scale.set(0.95, 1.08, 0.88);
  body.position.y = 0.11;
  g.add(body);

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.095, 10, 8), bodyMat);
  head.position.y = 0.26;
  g.add(head);

  if (isBunny) {
    const earGeo = new THREE.CapsuleGeometry(0.022, 0.08, 4, 6);
    for (const side of [-1, 1]) {
      const ear = new THREE.Mesh(earGeo, bodyMat);
      ear.position.set(side * 0.04, 0.37, 0);
      ear.rotation.z = -side * 0.14;
      g.add(ear);
    }
  } else {
    const earGeo = new THREE.SphereGeometry(0.032, 8, 6);
    for (const side of [-1, 1]) {
      const ear = new THREE.Mesh(earGeo, bodyMat);
      ear.position.set(side * 0.068, 0.34, 0);
      g.add(ear);
    }
  }

  for (const side of [-1, 1]) {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.011, 6, 6), eyeMat);
    eye.position.set(side * 0.032, 0.275, 0.084);
    g.add(eye);
  }

  g.scale.setScalar(scale);
  return g;
}

interface MacbookScreenController {
  texture: THREE.CanvasTexture;
  drawOff: () => void;
  drawActive: (t: number) => void;
}

function createMacbookKeyboardTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 128;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#1b1e24';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  const rows = 5;
  const cols = 13;
  const padX = 10;
  const padY = 10;
  const gap = 4;
  const keyW = (canvas.width - padX * 2 - gap * (cols - 1)) / cols;
  const keyH = (canvas.height - padY * 2 - gap * (rows - 1)) / rows;

  ctx.fillStyle = '#2d323b';
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if (r === rows - 1 && c >= 4 && c <= 8) {
        if (c === 4) {
          ctx.fillRect(
            padX + c * (keyW + gap),
            padY + r * (keyH + gap),
            keyW * 5 + gap * 4,
            keyH
          );
        }
        continue;
      }
      ctx.fillRect(padX + c * (keyW + gap), padY + r * (keyH + gap), keyW, keyH);
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createMacbookScreenController(): MacbookScreenController {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 160;
  const ctx = canvas.getContext('2d')!;
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;

  function drawOff(): void {
    ctx.fillStyle = '#101218';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    texture.needsUpdate = true;
  }

  function drawActive(t: number): void {
    const w = canvas.width;
    const h = canvas.height;

    // Cozy pastel macOS-style wallpaper gradient
    const bg = ctx.createLinearGradient(0, 0, w, h);
    bg.addColorStop(0, '#ffd4e5');
    bg.addColorStop(0.52, '#d8c8ff');
    bg.addColorStop(1, '#b6e3ff');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    // Top macOS menu bar
    ctx.fillStyle = 'rgba(255, 255, 255, 0.72)';
    ctx.fillRect(0, 0, w, 14);
    ctx.fillStyle = '#3b3e47';
    ctx.beginPath();
    ctx.arc(10, 7, 3, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(20, 5, 26, 4);
    ctx.fillRect(54, 5, 20, 4);
    ctx.fillRect(w - 30, 5, 22, 4);

    // Main cozy window (Notes / Bunny Blog)
    const wx = 22;
    const wy = 24;
    const ww = 152;
    const wh = 98;
    ctx.fillStyle = 'rgba(255, 252, 248, 0.94)';
    ctx.fillRect(wx, wy, ww, wh);
    ctx.fillStyle = '#eef0f5';
    ctx.fillRect(wx, wy, ww, 14);

    // Traffic light window buttons
    const dots = ['#ff5f56', '#ffbd2e', '#27c93f'];
    dots.forEach((col, i) => {
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.arc(wx + 10 + i * 10, wy + 7, 2.8, 0, Math.PI * 2);
      ctx.fill();
    });

    // Animated typed text lines inside the window
    const lineWidths = [88, 118, 96, 112, 74];
    const progress = (t * 0.7) % 1;
    lineWidths.forEach((lw, idx) => {
      const ly = wy + 25 + idx * 13;
      const isLast = idx === lineWidths.length - 1;
      const drawW = isLast ? Math.max(12, lw * progress) : lw;
      ctx.fillStyle = idx === 0 ? '#d9789d' : '#7b8394';
      ctx.fillRect(wx + 12, ly, drawW, 5);
      if (isLast && Math.floor(t * 2.6) % 2 === 0) {
        ctx.fillStyle = '#3a82f6';
        ctx.fillRect(wx + 12 + drawW + 2, ly - 1, 2.5, 7);
      }
    });

    // Side photo/widget card on the right
    ctx.fillStyle = 'rgba(255, 255, 255, 0.88)';
    ctx.fillRect(184, 32, 54, 68);
    ctx.fillStyle = '#f8c6d8';
    ctx.fillRect(189, 37, 44, 34);
    // Tiny bunny silhouette in widget
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(211, 57, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(207, 46, 2.5, 6, -0.15, 0, Math.PI * 2);
    ctx.ellipse(215, 46, 2.5, 6, 0.15, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#9aa3b2';
    ctx.fillRect(191, 78, 38, 4);
    ctx.fillRect(191, 86, 28, 4);

    // Bottom macOS Dock
    ctx.fillStyle = 'rgba(255, 255, 255, 0.62)';
    ctx.fillRect(58, h - 20, 140, 15);
    const dockColors = ['#4da6ff', '#ff7aa2', '#6bd994', '#ffbe55', '#a688fa', '#ff7676'];
    dockColors.forEach((col, i) => {
      ctx.fillStyle = col;
      ctx.fillRect(67 + i * 21, h - 17, 13, 9);
    });

    texture.needsUpdate = true;
  }

  drawOff();
  return { texture, drawOff, drawActive };
}

/**
 * Builds the cozy living room set (Sofa on left wall, TV + TV stand on right wall,
 * light-wood coffee table in the center on the colorful diamond rug, and modern
 * white-framed window on the back wall) for the blue-roofed cottage!
 */
function buildLivingRoomFurniture(
  roomD: number
): {
  group: THREE.Group;
  backWallGroup: THREE.Group;
  colliders: CircleCollider[];
  setTvOn: (on: boolean) => void;
  isTvOn: () => boolean;
  setTvChannel: (channel: LivingTvChannel) => void;
  getTvChannel: () => LivingTvChannel;
  setMacbookOpen: (open: boolean, instant?: boolean) => void;
  isMacbookOpen: () => boolean;
  updateTv: (dt: number, elapsed: number) => void;
} {
  const group = new THREE.Group();
  const colliders: CircleCollider[] = [];

  const lightWoodTex = createLightWoodTexture();
  const lightWoodMat = new THREE.MeshStandardMaterial({
    map: lightWoodTex,
    roughness: 0.68,
  });
  const oakFrameMat = new THREE.MeshStandardMaterial({
    color: '#d4b282',
    roughness: 0.72,
  });
  const whiteMat = new THREE.MeshStandardMaterial({
    color: '#f6f5f2',
    roughness: 0.6,
  });
  const curtainMat = createFabricMaterial({
    color: '#e5e9ef',
    roughness: 0.9,
    sheen: 0.35,
    sheenColor: new THREE.Color('#ffffff'),
  });
  const pinkThrowMat = createFabricMaterial({
    color: '#dcb7bc',
    roughness: 0.92,
    sheen: 0.45,
    sheenColor: new THREE.Color('#f7e4e7'),
  });
  const brownPillowMat = createFabricMaterial({
    color: '#7a593f',
    roughness: 0.88,
    sheen: 0.3,
    sheenColor: new THREE.Color('#a88464'),
  });
  const sagePillowMat = createFabricMaterial({
    color: '#788e86',
    roughness: 0.9,
  });
  const polkaBlanketMat = createFabricMaterial({
    color: '#ffffff',
    map: createPolkaDotTexture('#5a3320', '#fffaf2', 22, 4.2),
    roughness: 0.9,
  });
  const polkaBinMat = new THREE.MeshStandardMaterial({
    map: createPolkaDotTexture('#a1917f', '#f7f3ec', 20, 2.8),
    roughness: 0.88,
  });
  const wickerMat = new THREE.MeshStandardMaterial({
    color: '#c7a474',
    roughness: 0.92,
  });
  const darkMetalMat = new THREE.MeshStandardMaterial({
    color: '#22242a',
    roughness: 0.42,
    metalness: 0.35,
  });
  const tvBezelMat = new THREE.MeshStandardMaterial({
    color: '#17191e',
    roughness: 0.32,
    metalness: 0.25,
  });
  const tvController = createTvScreenController();
  const tvScreenMat = new THREE.MeshStandardMaterial({
    map: tvController.texture,
    emissive: new THREE.Color('#ffffff'),
    emissiveMap: tvController.texture,
    emissiveIntensity: 0,
    roughness: 0.16,
    metalness: 0.14,
  });
  let tvOn = false;
  let tvChannel: LivingTvChannel = 'makeup';
  let tvFrameAccum = 0;
  const glassMat = new THREE.MeshStandardMaterial({
    color: '#e6f4f8',
    transparent: true,
    opacity: 0.52,
    roughness: 0.1,
    metalness: 0.08,
  });
  const waterMat = new THREE.MeshStandardMaterial({
    color: '#cdeaf2',
    transparent: true,
    opacity: 0.48,
    roughness: 0.12,
  });
  const silverMat = new THREE.MeshStandardMaterial({
    color: '#cfd6de',
    roughness: 0.25,
    metalness: 0.72,
  });

  // --- 0. Vibrant Colorful Diamond Rug (centered between Sofa & TV) ---
  const livingRug = new THREE.Mesh(
    new THREE.PlaneGeometry(5.4, 4.0),
    new THREE.MeshStandardMaterial({ map: createLivingRugTexture(), roughness: 0.95 })
  );
  livingRug.rotation.x = -Math.PI / 2;
  livingRug.position.set(0.15, 0.016, -0.2);
  livingRug.receiveShadow = true;
  group.add(livingRug);

  // --- 1. Cozy Long Wooden-Arm Sofa with Dusty-Pink Throw & Cushions (Left Wall, facing +X) ---
  const sofa = new THREE.Group();
  sofa.position.set(-3.65, 0, 0.25);
  sofa.rotation.y = Math.PI / 2; // local +Z faces +X (toward coffee table & TV)

  // Wooden base & legs (doubled length: 5.16)
  const sofaBase = new THREE.Mesh(new THREE.BoxGeometry(5.16, 0.24, 1.18), oakFrameMat);
  sofaBase.position.set(0, 0.34, 0);
  sofaBase.castShadow = true;
  sofaBase.receiveShadow = true;
  sofa.add(sofaBase);

  for (const lx of [-2.44, 2.44]) {
    for (const lz of [-0.48, 0.48]) {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.26, 0.1), oakFrameMat);
      leg.position.set(lx, 0.13, lz);
      leg.castShadow = true;
      sofa.add(leg);
    }
    // Signature flat light-wood armrests + vertical front/rear supports
    const armBar = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.07, 1.24), oakFrameMat);
    armBar.position.set(lx, 0.88, 0.04);
    armBar.castShadow = true;
    sofa.add(armBar);

    const armFront = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.56, 0.09), oakFrameMat);
    armFront.position.set(lx, 0.58, 0.56);
    armFront.castShadow = true;
    sofa.add(armFront);

    const armRear = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.56, 0.09), oakFrameMat);
    armRear.position.set(lx, 0.58, -0.5);
    sofa.add(armRear);
  }
  // Center support legs underneath the long sofa
  for (const lz of [-0.48, 0.48]) {
    const midLeg = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.26, 0.1), oakFrameMat);
    midLeg.position.set(0, 0.13, lz);
    sofa.add(midLeg);
  }

  // Plump dusty-pink covered seat cushion + draped front skirt
  const sofaSeat = new THREE.Mesh(new THREE.BoxGeometry(4.92, 0.34, 1.14), pinkThrowMat);
  sofaSeat.position.set(0, 0.58, 0.04);
  sofaSeat.castShadow = true;
  sofaSeat.receiveShadow = true;
  sofa.add(sofaSeat);

  const sofaSkirt = new THREE.Mesh(new THREE.BoxGeometry(4.9, 0.28, 0.08), pinkThrowMat);
  sofaSkirt.position.set(0, 0.34, 0.58);
  sofaSkirt.castShadow = true;
  sofa.add(sofaSkirt);

  // Angled backrest covered in the dusty-pink throw
  const sofaBack = new THREE.Mesh(new THREE.BoxGeometry(4.96, 0.92, 0.32), pinkThrowMat);
  sofaBack.position.set(0, 1.06, -0.44);
  sofaBack.rotation.x = -0.14;
  sofaBack.castShadow = true;
  sofaBack.receiveShadow = true;
  sofa.add(sofaBack);

  // Brown polka-dot throw blanket casually draped across the middle of the sofa
  const blanketMain = new THREE.Mesh(new THREE.BoxGeometry(1.65, 0.14, 0.96), polkaBlanketMat);
  blanketMain.position.set(-0.1, 0.78, 0.06);
  blanketMain.rotation.y = 0.08;
  blanketMain.castShadow = true;
  sofa.add(blanketMain);

  const blanketBackFold = new THREE.Mesh(new THREE.BoxGeometry(1.45, 0.52, 0.18), polkaBlanketMat);
  blanketBackFold.position.set(-0.18, 0.98, -0.28);
  blanketBackFold.rotation.x = -0.22;
  blanketBackFold.rotation.z = 0.05;
  sofa.add(blanketBackFold);

  // Two chocolate-brown cushions + sage cushion on the window side (+X in sofa local)
  const sagePillow = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.44, 0.18), sagePillowMat);
  sagePillow.position.set(1.94, 1.15, -0.26);
  sagePillow.rotation.x = -0.18;
  sofa.add(sagePillow);

  const brownPillowTop = new THREE.Mesh(new THREE.BoxGeometry(0.82, 0.48, 0.2), brownPillowMat);
  brownPillowTop.position.set(1.86, 1.04, -0.14);
  brownPillowTop.rotation.x = -0.24;
  brownPillowTop.rotation.y = -0.16;
  brownPillowTop.castShadow = true;
  sofa.add(brownPillowTop);

  const brownPillowLow = new THREE.Mesh(new THREE.BoxGeometry(0.74, 0.22, 0.56), brownPillowMat);
  brownPillowLow.position.set(1.9, 0.82, 0.14);
  brownPillowLow.rotation.y = 0.14;
  brownPillowLow.castShadow = true;
  sofa.add(brownPillowLow);

  // Cute plushie row perched along the top of the sofa backrest (matching Photo 1!)
  const sofaPlushies: Array<{ x: number; body: string; accent: string; bunny: boolean }> = [
    { x: -1.95, body: '#d8b48c', accent: '#c9a074', bunny: true },
    { x: -1.52, body: '#c99f78', accent: '#3d7c98', bunny: true },
    { x: -0.58, body: '#c8a584', accent: '#e8d7c5', bunny: true },
    { x: -0.15, body: '#c49d79', accent: '#3a3432', bunny: true },
    { x: 0.3, body: '#faf7f2', accent: '#f2eee8', bunny: false },
  ];
  for (const p of sofaPlushies) {
    const plush = createMiniPlush(p.body, p.accent, p.bunny, 0.92);
    plush.position.set(p.x, 1.44, -0.45);
    plush.rotation.y = 0.12;
    sofa.add(plush);
  }

  group.add(sofa);
  colliders.push(
    { x: -3.65, z: -1.9, radius: 0.62, height: 1.5 },
    { x: -3.65, z: -0.82, radius: 0.62, height: 1.5 },
    { x: -3.65, z: 0.25, radius: 0.62, height: 1.5 },
    { x: -3.65, z: 1.32, radius: 0.62, height: 1.5 },
    { x: -3.65, z: 2.4, radius: 0.62, height: 1.5 }
  );

  // --- 2. Large Flat-Screen TV & 2-Tier Light-Oak TV Cabinet (Right Wall, facing -X) ---
  const tvUnit = new THREE.Group();
  tvUnit.position.set(3.92, 0, -0.35);
  tvUnit.rotation.y = -Math.PI / 2; // local +Z faces -X (toward coffee table & sofa)

  const cabW = 3.12;
  const cabH = 0.96;
  const cabD = 0.82;

  // Outer light-oak cabinet frame (top, bottom, sides, back, middle shelf, vertical dividers)
  const cabTop = new THREE.Mesh(new THREE.BoxGeometry(cabW, 0.07, cabD), lightWoodMat);
  cabTop.position.set(0, cabH - 0.035, 0);
  cabTop.castShadow = true;
  cabTop.receiveShadow = true;
  tvUnit.add(cabTop);

  const cabBottom = new THREE.Mesh(new THREE.BoxGeometry(cabW, 0.06, cabD), lightWoodMat);
  cabBottom.position.set(0, 0.03, 0);
  cabBottom.receiveShadow = true;
  tvUnit.add(cabBottom);

  const cabMidShelf = new THREE.Mesh(new THREE.BoxGeometry(cabW - 0.12, 0.05, cabD - 0.04), lightWoodMat);
  cabMidShelf.position.set(0, 0.62, 0);
  tvUnit.add(cabMidShelf);

  const cabBack = new THREE.Mesh(new THREE.BoxGeometry(cabW - 0.04, cabH - 0.06, 0.04), lightWoodMat);
  cabBack.position.set(0, cabH / 2, -cabD / 2 + 0.02);
  tvUnit.add(cabBack);

  for (const sx of [-cabW / 2 + 0.035, cabW / 2 - 0.035]) {
    const sidePanel = new THREE.Mesh(new THREE.BoxGeometry(0.07, cabH, cabD), lightWoodMat);
    sidePanel.position.set(sx, cabH / 2, 0);
    sidePanel.castShadow = true;
    sidePanel.receiveShadow = true;
    tvUnit.add(sidePanel);
  }
  for (const dx of [-0.75, 0, 0.75]) {
    const div = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.56, cabD - 0.06), lightWoodMat);
    div.position.set(dx, 0.34, 0);
    tvUnit.add(div);
  }

  // 4 bottom cubby storage bins (alternating beige polka-dot & crisp white!)
  const binXs = [-1.12, -0.375, 0.375, 1.12];
  binXs.forEach((bx, idx) => {
    const bin = new THREE.Mesh(
      new THREE.BoxGeometry(0.67, 0.5, cabD - 0.12),
      idx % 2 === 0 ? polkaBinMat : whiteMat
    );
    bin.position.set(bx, 0.31, 0.03);
    bin.receiveShadow = true;
    tvUnit.add(bin);
  });

  // Middle open shelf items: woven wicker basket + dark media/console box
  const wickerBasket = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.22, 0.52), wickerMat);
  wickerBasket.position.set(-0.22, 0.76, 0.04);
  tvUnit.add(wickerBasket);

  const consoleBox = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.08, 0.44), darkMetalMat);
  consoleBox.position.set(0.68, 0.69, 0.04);
  tvUnit.add(consoleBox);

  // Sleek large flat-screen TV on angled dark V-legs
  const tvW = 2.28;
  const tvH = 1.32;
  const tvFrame = new THREE.Mesh(new THREE.BoxGeometry(tvW, tvH, 0.07), tvBezelMat);
  tvFrame.position.set(0.05, cabH + 0.12 + tvH / 2, -0.08);
  tvFrame.castShadow = true;
  tvUnit.add(tvFrame);

  const tvScreen = new THREE.Mesh(new THREE.PlaneGeometry(tvW - 0.09, tvH - 0.09), tvScreenMat);
  tvScreen.position.set(0.05, cabH + 0.12 + tvH / 2, -0.042);
  tvUnit.add(tvScreen);

  for (const fx of [-0.72, 0.82]) {
    const legA = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.16, 0.32), darkMetalMat);
    legA.position.set(fx, cabH + 0.07, -0.04);
    tvUnit.add(legA);
  }

  // Row of tiny colorful collectible figurines lined up right along the front edge of the TV stand!
  const figColors = [
    '#f4f4f6',
    '#f7f2ec',
    '#f6b8c6',
    '#f28da8',
    '#f7c5d2',
    '#ffd1dc',
    '#f5a3b8',
    '#f7b68a',
  ];
  figColors.forEach((col, i) => {
    const fx = -0.92 + i * 0.24;
    const fig = createMiniPlush(col, col, i % 3 !== 2, 0.42);
    fig.position.set(fx, cabH, 0.28);
    tvUnit.add(fig);
  });

  // Cute sitting blue-dress bunny plush on the far-left edge of the TV cabinet (matching Photo 2!)
  const tvCornerBunny = createMiniPlush('#efe6d8', '#6b9ed4', true, 0.85);
  tvCornerBunny.position.set(-1.32, cabH, 0.14);
  tvCornerBunny.rotation.y = 0.25;
  tvUnit.add(tvCornerBunny);

  // Small black bookshelf speaker on the right side of the TV
  const speaker = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.4, 0.34), darkMetalMat);
  speaker.position.set(1.36, cabH + 0.2, -0.02);
  speaker.castShadow = true;
  tvUnit.add(speaker);

  group.add(tvUnit);
  colliders.push(
    { x: 3.92, z: -1.35, radius: 0.48, height: 2.2 },
    { x: 3.92, z: -0.35, radius: 0.48, height: 2.2 },
    { x: 3.92, z: 0.65, radius: 0.48, height: 2.2 }
  );

  // --- 3. Tall Black Tripod Ring Light beside the TV Stand (matching Photo 2!) ---
  const ringLightGroup = new THREE.Group();
  ringLightGroup.position.set(3.96, 0, 1.68);
  ringLightGroup.rotation.y = -Math.PI * 0.65;

  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.026, 1.62, 8), darkMetalMat);
  pole.position.y = 1.26;
  ringLightGroup.add(pole);

  const tripodHub = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.046, 0.08, 10), darkMetalMat);
  tripodHub.position.y = 0.52;
  ringLightGroup.add(tripodHub);

  const upVec = new THREE.Vector3(0, 1, 0);
  const hubPos = new THREE.Vector3(0, 0.52, 0);
  for (let i = 0; i < 3; i++) {
    const angle = (i / 3) * Math.PI * 2;
    const footPos = new THREE.Vector3(Math.cos(angle) * 0.3, 0, Math.sin(angle) * 0.3);
    const legVec = hubPos.clone().sub(footPos);
    const leg = new THREE.Mesh(
      new THREE.CylinderGeometry(0.015, 0.017, legVec.length(), 6),
      darkMetalMat
    );
    leg.position.copy(footPos).add(hubPos).multiplyScalar(0.5);
    leg.quaternion.setFromUnitVectors(upVec, legVec.clone().normalize());
    ringLightGroup.add(leg);
  }

  const ringOuter = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.036, 10, 24), darkMetalMat);
  ringOuter.position.y = 2.34;
  ringLightGroup.add(ringOuter);

  const ringGlow = new THREE.Mesh(
    new THREE.TorusGeometry(0.28, 0.022, 8, 24),
    new THREE.MeshStandardMaterial({
      color: '#fffbf0',
      emissive: '#ffe9be',
      emissiveIntensity: 0.85,
      roughness: 0.25,
    })
  );
  ringGlow.position.set(0, 2.34, 0.02);
  ringLightGroup.add(ringGlow);

  group.add(ringLightGroup);
  colliders.push({ x: 3.96, z: 1.68, radius: 0.35, height: 2.4 });

  // --- 4. Light-Oak Square Coffee Table (Center on the Colorful Diamond Rug) ---
  const table = new THREE.Group();
  table.position.set(0.15, 0, -0.25);

  const tableW = 1.52;
  const tableH = 0.76;
  const tableTop = new THREE.Mesh(new THREE.BoxGeometry(tableW, 0.08, tableW), lightWoodMat);
  tableTop.position.y = tableH - 0.04;
  tableTop.castShadow = true;
  tableTop.receiveShadow = true;
  table.add(tableTop);

  for (const tx of [-tableW / 2 + 0.08, tableW / 2 - 0.08]) {
    for (const tz of [-tableW / 2 + 0.08, tableW / 2 - 0.08]) {
      const tLeg = new THREE.Mesh(new THREE.BoxGeometry(0.11, tableH - 0.06, 0.11), lightWoodMat);
      tLeg.position.set(tx, (tableH - 0.06) / 2, tz);
      tLeg.castShadow = true;
      tLeg.receiveShadow = true;
      table.add(tLeg);
    }
  }

  // White tissue box with upright tissue on the coffee table (matching Photos 1 & 2!)
  const tissueBox = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.2, 0.24), whiteMat);
  tissueBox.position.set(0.24, tableH + 0.1, -0.18);
  tissueBox.rotation.y = 0.18;
  tissueBox.castShadow = true;
  table.add(tissueBox);

  const tissueSheet = new THREE.Mesh(
    new THREE.ConeGeometry(0.08, 0.16, 4),
    new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.9 })
  );
  tissueSheet.position.set(0.24, tableH + 0.25, -0.18);
  tissueSheet.scale.set(1.2, 1, 0.45);
  table.add(tissueSheet);

  // Glass water pitcher with silver lid + water inside
  const pitcherBody = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.14, 0.34, 14), glassMat);
  pitcherBody.position.set(0.16, tableH + 0.17, -0.5);
  table.add(pitcherBody);

  const pitcherWater = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.128, 0.22, 14), waterMat);
  pitcherWater.position.set(0.16, tableH + 0.12, -0.5);
  table.add(pitcherWater);

  const pitcherLid = new THREE.Mesh(new THREE.CylinderGeometry(0.112, 0.112, 0.04, 14), silverMat);
  pitcherLid.position.set(0.16, tableH + 0.36, -0.5);
  table.add(pitcherLid);

  // Small glass cup on a cute pink coaster
  const coaster = new THREE.Mesh(
    new THREE.CylinderGeometry(0.095, 0.095, 0.014, 14),
    new THREE.MeshStandardMaterial({ color: '#f28eb0', roughness: 0.6 })
  );
  coaster.position.set(-0.22, tableH + 0.007, -0.42);
  table.add(coaster);

  const glassCup = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.056, 0.14, 12), glassMat);
  glassCup.position.set(-0.22, tableH + 0.08, -0.42);
  table.add(glassCup);

  // Tiny bright pink hair clip on the tabletop (iconic detail in both photos!)
  const hairClip = new THREE.Mesh(
    new THREE.BoxGeometry(0.09, 0.05, 0.055),
    new THREE.MeshStandardMaterial({ color: '#f04a8c', roughness: 0.45 })
  );
  hairClip.position.set(0.34, tableH + 0.025, 0.32);
  hairClip.rotation.y = 0.5;
  table.add(hairClip);

  // Sleek aluminum MacBook on the coffee table (opens when in use, closes when idle!)
  const macbookGroup = new THREE.Group();
  macbookGroup.position.set(-0.34, tableH, 0.18);
  macbookGroup.rotation.y = -Math.PI / 2; // local +Z faces -X (toward the sofa & rug floor seat)

  const mbW = 0.5;
  const mbD = 0.34;
  const mbBaseH = 0.018;
  const mbLidH = 0.012;
  const macbookAluminumMat = new THREE.MeshStandardMaterial({
    color: '#d2d7df',
    roughness: 0.24,
    metalness: 0.78,
  });
  const macbookBezelMat = new THREE.MeshStandardMaterial({
    color: '#15171c',
    roughness: 0.28,
    metalness: 0.2,
  });
  const macbookTrackpadMat = new THREE.MeshStandardMaterial({
    color: '#bcc2cc',
    roughness: 0.2,
    metalness: 0.65,
  });
  const macbookKeyboardMat = new THREE.MeshStandardMaterial({
    map: createMacbookKeyboardTexture(),
    roughness: 0.55,
    metalness: 0.1,
  });
  const macbookLogoMat = new THREE.MeshStandardMaterial({
    color: '#f4f7fb',
    emissive: '#ffffff',
    emissiveIntensity: 0.18,
    roughness: 0.12,
    metalness: 0.9,
  });
  const macbookScreenController = createMacbookScreenController();
  const macbookScreenMat = new THREE.MeshStandardMaterial({
    map: macbookScreenController.texture,
    emissive: new THREE.Color('#ffffff'),
    emissiveMap: macbookScreenController.texture,
    emissiveIntensity: 0,
    roughness: 0.14,
    metalness: 0.1,
  });

  // Unibody base deck
  const mbBase = new THREE.Mesh(new THREE.BoxGeometry(mbW, mbBaseH, mbD), macbookAluminumMat);
  mbBase.position.y = mbBaseH / 2;
  mbBase.castShadow = true;
  mbBase.receiveShadow = true;
  macbookGroup.add(mbBase);

  // Recessed keyboard & glass trackpad
  const mbKeyboard = new THREE.Mesh(
    new THREE.PlaneGeometry(mbW - 0.07, 0.155),
    macbookKeyboardMat
  );
  mbKeyboard.rotation.x = -Math.PI / 2;
  mbKeyboard.position.set(0, mbBaseH + 0.0012, -0.045);
  macbookGroup.add(mbKeyboard);

  const mbTrackpad = new THREE.Mesh(
    new THREE.PlaneGeometry(0.165, 0.098),
    macbookTrackpadMat
  );
  mbTrackpad.rotation.x = -Math.PI / 2;
  mbTrackpad.position.set(0, mbBaseH + 0.0012, 0.1);
  macbookGroup.add(mbTrackpad);

  // Dark rear hinge bar
  const mbHinge = new THREE.Mesh(
    new THREE.CylinderGeometry(0.008, 0.008, mbW - 0.11, 8),
    macbookBezelMat
  );
  mbHinge.rotation.z = Math.PI / 2;
  mbHinge.position.set(0, mbBaseH, -mbD / 2 + 0.012);
  macbookGroup.add(mbHinge);

  // Articulated lid pivot (rotation.x = 0 when closed flat; -Math.PI * 0.60 when open)
  const macbookLidPivot = new THREE.Group();
  macbookLidPivot.position.set(0, mbBaseH, -mbD / 2 + 0.012);
  macbookGroup.add(macbookLidPivot);

  const lidCenterZ = mbD / 2 - 0.012;
  const mbLidShell = new THREE.Mesh(
    new THREE.BoxGeometry(mbW, mbLidH, mbD),
    macbookAluminumMat
  );
  mbLidShell.position.set(0, mbLidH / 2, lidCenterZ);
  mbLidShell.castShadow = true;
  mbLidShell.receiveShadow = true;
  macbookLidPivot.add(mbLidShell);

  // Inner black screen bezel (underside of lid, visible when opened)
  const mbInnerBezel = new THREE.Mesh(
    new THREE.PlaneGeometry(mbW - 0.016, mbD - 0.018),
    macbookBezelMat
  );
  mbInnerBezel.rotation.x = Math.PI / 2;
  mbInnerBezel.position.set(0, -0.0008, lidCenterZ);
  macbookLidPivot.add(mbInnerBezel);

  // Glowing Retina display panel
  const mbScreen = new THREE.Mesh(
    new THREE.PlaneGeometry(mbW - 0.044, mbD - 0.048),
    macbookScreenMat
  );
  mbScreen.rotation.x = Math.PI / 2;
  mbScreen.position.set(0, -0.0016, lidCenterZ);
  macbookLidPivot.add(mbScreen);

  // Cute minimal silver emblem on the outer lid (visible when closed & from behind when open)
  const mbLogo = new THREE.Mesh(new THREE.CircleGeometry(0.032, 16), macbookLogoMat);
  mbLogo.rotation.x = -Math.PI / 2;
  mbLogo.position.set(0, mbLidH + 0.001, lidCenterZ);
  macbookLidPivot.add(mbLogo);

  table.add(macbookGroup);

  const macbookGlowLight = new THREE.PointLight('#dcecff', 0, 2.8, 1.8);
  macbookGlowLight.position.set(-0.38, tableH + 0.32, 0.18);
  table.add(macbookGlowLight);

  let macbookOpen = false;
  let macbookOpenAmount = 0;
  let macbookFrameAccum = 0;
  const MACBOOK_OPEN_ANGLE = -Math.PI * 0.6;

  function syncMacbookVisuals(): void {
    macbookLidPivot.rotation.x = MACBOOK_OPEN_ANGLE * macbookOpenAmount;
    const screenFactor = THREE.MathUtils.clamp((macbookOpenAmount - 0.22) / 0.78, 0, 1);
    macbookScreenMat.emissiveIntensity = screenFactor * 0.92;
    macbookGlowLight.intensity = screenFactor * 0.42;
    if (screenFactor <= 0.01) {
      macbookScreenController.drawOff();
    }
  }

  function setMacbookOpen(open: boolean, instant = false): void {
    macbookOpen = open;
    macbookFrameAccum = 1;
    if (instant) {
      macbookOpenAmount = open ? 1 : 0;
      if (open) {
        macbookScreenController.drawActive(0);
      }
      syncMacbookVisuals();
    }
  }

  group.add(table);
  colliders.push({ x: 0.15, z: -0.25, radius: 0.86, height: 0.9 });

  // --- 5. Modern Large White-Framed 2x2 Window, Curtain & Windowsill Flowers (Back Wall) ---
  const backWallGroup = new THREE.Group();
  group.add(backWallGroup);
  const backZ = -roomD / 2 + 0.14;
  const winW = 4.2;
  const winH = 3.1;
  const winY = 2.25;

  const bigWinFrame = new THREE.Mesh(new THREE.BoxGeometry(winW, winH, 0.16), whiteMat);
  bigWinFrame.position.set(-0.2, winY, backZ);
  backWallGroup.add(bigWinFrame);

  const nightGlassMat = new THREE.MeshStandardMaterial({
    color: '#2e3e54',
    emissive: '#3e5370',
    emissiveIntensity: 0.35,
    roughness: 0.16,
    metalness: 0.12,
  });
  const bigWinGlass = new THREE.Mesh(new THREE.BoxGeometry(winW - 0.24, winH - 0.24, 0.18), nightGlassMat);
  bigWinGlass.position.set(-0.2, winY, backZ + 0.01);
  backWallGroup.add(bigWinGlass);

  // Crisp white grid mullions
  const vMullion = new THREE.Mesh(new THREE.BoxGeometry(0.14, winH - 0.1, 0.22), whiteMat);
  vMullion.position.set(-0.2, winY, backZ + 0.02);
  const hMullion = new THREE.Mesh(new THREE.BoxGeometry(winW - 0.1, 0.14, 0.22), whiteMat);
  hMullion.position.set(-0.2, winY + 0.35, backZ + 0.02);
  backWallGroup.add(vMullion, hMullion);

  // White windowsill ledge
  const sill = new THREE.Mesh(new THREE.BoxGeometry(winW + 0.2, 0.12, 0.42), whiteMat);
  sill.position.set(-0.2, winY - winH / 2 - 0.02, backZ + 0.15);
  sill.receiveShadow = true;
  backWallGroup.add(sill);

  // Gathered light-grey curtain on the left side of the window
  const curtain = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.26, 3.4, 10), curtainMat);
  curtain.position.set(-2.22, 2.35, backZ + 0.26);
  backWallGroup.add(curtain);

  // Cute glass jar with pastel felt flowers sitting on the windowsill!
  const vase = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.09, 0.2, 10), glassMat);
  vase.position.set(0.35, winY - winH / 2 + 0.14, backZ + 0.22);
  backWallGroup.add(vase);

  const flowerColors = ['#f5a9c0', '#f7d87c', '#c3b2eb', '#f7b89c', '#ffffff'];
  flowerColors.forEach((fc, idx) => {
    const a = (idx / flowerColors.length) * Math.PI * 2;
    const fl = new THREE.Mesh(
      new THREE.SphereGeometry(0.062, 8, 6),
      new THREE.MeshStandardMaterial({ color: fc, roughness: 0.78 })
    );
    fl.position.set(
      0.35 + Math.cos(a) * 0.075,
      winY - winH / 2 + 0.32 + (idx % 2) * 0.05,
      backZ + 0.22 + Math.sin(a) * 0.06
    );
    backWallGroup.add(fl);
  });

  // Small light-wood side table tucked in the back-left corner between sofa and window (Photo 1!)
  const sideTable = new THREE.Group();
  sideTable.position.set(-3.35, 0, -3.45);
  const stTop = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.06, 0.62), lightWoodMat);
  stTop.position.y = 0.62;
  stTop.castShadow = true;
  sideTable.add(stTop);
  for (const sx of [-0.4, 0.4]) {
    for (const sz of [-0.24, 0.24]) {
      const stLeg = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.6, 0.06), lightWoodMat);
      stLeg.position.set(sx, 0.3, sz);
      sideTable.add(stLeg);
    }
  }
  // Mini white wireless keyboard & lotion bottle on the side table
  const kb = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.025, 0.18), whiteMat);
  kb.position.set(0.12, 0.665, -0.06);
  const bottle = new THREE.Mesh(
    new THREE.CylinderGeometry(0.045, 0.05, 0.2, 8),
    new THREE.MeshStandardMaterial({ color: '#e9eef4', roughness: 0.4 })
  );
  bottle.position.set(-0.28, 0.75, 0.06);
  sideTable.add(kb, bottle);
  group.add(sideTable);
  colliders.push({ x: -3.35, z: -3.45, radius: 0.5, height: 0.8 });

  // Warm cozy living room ceiling light + subtle TV screen glow light
  const ceilingLight = new THREE.PointLight('#fff0d4', 2.2, 16, 1.3);
  ceilingLight.position.set(0, 3.9, -0.3);
  ceilingLight.castShadow = !IS_MOBILE;
  group.add(ceilingLight);

  const tvGlowLight = new THREE.PointLight('#ffd6e8', 0, 7.5, 1.6);
  tvGlowLight.position.set(3.2, 1.65, -0.35);
  group.add(tvGlowLight);

  function setTvChannel(channel: LivingTvChannel): void {
    if (tvChannel === channel) return;
    tvChannel = channel;
    tvGlowLight.color.set(channel === 'aliens' ? '#7dffaa' : '#ffd6e8');
    tvFrameAccum = 1;
  }

  function setTvOn(on: boolean): void {
    tvOn = on;
    tvFrameAccum = 1; // force immediate draw on next update
    if (!on) {
      tvController.drawOff();
      tvScreenMat.emissiveIntensity = 0;
      tvGlowLight.intensity = 0;
    } else {
      tvScreenMat.emissiveIntensity = 0.88;
      tvGlowLight.intensity = 0.75;
    }
  }

  function updateTv(dt: number, elapsed: number): void {
    if (tvOn) {
      tvFrameAccum += dt;
      if (tvFrameAccum >= 0.085) {
        tvFrameAccum = 0;
        if (tvChannel === 'aliens') {
          tvController.drawAliensShow(elapsed);
        } else {
          tvController.drawMakeupTutorial(elapsed);
        }
        tvGlowLight.intensity = 0.72 + Math.sin(elapsed * 4.5) * 0.08;
      }
    }

    const targetOpen = macbookOpen ? 1 : 0;
    if (Math.abs(macbookOpenAmount - targetOpen) > 0.001) {
      macbookOpenAmount = THREE.MathUtils.lerp(
        macbookOpenAmount,
        targetOpen,
        1 - Math.exp(-8.5 * dt)
      );
      if (Math.abs(macbookOpenAmount - targetOpen) <= 0.002) {
        macbookOpenAmount = targetOpen;
      }
      syncMacbookVisuals();
    }
    if (macbookOpenAmount > 0.25) {
      macbookFrameAccum += dt;
      if (macbookFrameAccum >= 0.16) {
        macbookFrameAccum = 0;
        macbookScreenController.drawActive(elapsed);
      }
    }
  }

  group.visible = false;
  return {
    group,
    backWallGroup,
    colliders,
    setTvOn,
    isTvOn: () => tvOn,
    setTvChannel,
    getTvChannel: () => tvChannel,
    setMacbookOpen,
    isMacbookOpen: () => macbookOpen,
    updateTv,
  };
}

function createWallClockTexture(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const cx = size / 2;
  const cy = size / 2;

  ctx.fillStyle = '#f4f4f2';
  ctx.beginPath();
  ctx.arc(cx, cy, 122, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = '#d4d4d0';
  ctx.lineWidth = 8;
  ctx.stroke();

  // Numbers 1..12 matching the clean white modern wall clock in the kitchen photo
  ctx.fillStyle = '#8b8e93';
  ctx.font = 'bold 26px "Segoe UI", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  for (let n = 1; n <= 12; n++) {
    const angle = (n / 12) * Math.PI * 2 - Math.PI / 2;
    const rx = cx + Math.cos(angle) * 90;
    const ry = cy + Math.sin(angle) * 90;
    ctx.fillText(String(n), rx, ry);
  }

  // Hour & minute hands (around 9:18 like the photo)
  ctx.strokeStyle = '#55585e';
  ctx.lineCap = 'round';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(cx, cy);
  ctx.lineTo(cx - 46, cy - 6);
  ctx.stroke();

  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(cx, cy);
  ctx.lineTo(cx + 68, cy + 20);
  ctx.stroke();

  ctx.fillStyle = '#484a50';
  ctx.beginPath();
  ctx.arc(cx, cy, 6, 0, Math.PI * 2);
  ctx.fill();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createKitchenMatTexture(): THREE.CanvasTexture {
  const w = 256;
  const h = 160;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;

  // Soft sky-blue outer border matching the cute Eiffel Tower kitchen mat in the photo
  ctx.fillStyle = '#6db5e8';
  ctx.fillRect(0, 0, w, h);

  // Inner park scene
  ctx.fillStyle = '#8fd0f5';
  ctx.fillRect(14, 14, w - 28, h - 28);

  // Green lawn at bottom
  ctx.fillStyle = '#5da85c';
  ctx.fillRect(14, h * 0.56, w - 28, h * 0.44 - 14);

  // Cute garden path
  ctx.fillStyle = '#e7d5b4';
  ctx.beginPath();
  ctx.moveTo(w * 0.44, h * 0.58);
  ctx.lineTo(w * 0.56, h * 0.58);
  ctx.lineTo(w * 0.68, h - 14);
  ctx.lineTo(w * 0.32, h - 14);
  ctx.closePath();
  ctx.fill();

  // Eiffel Tower silhouette in the center
  ctx.fillStyle = '#2d3b4e';
  ctx.beginPath();
  ctx.moveTo(w * 0.5, 22);
  ctx.lineTo(w * 0.58, h * 0.62);
  ctx.lineTo(w * 0.54, h * 0.62);
  ctx.lineTo(w * 0.5, h * 0.48);
  ctx.lineTo(w * 0.46, h * 0.62);
  ctx.lineTo(w * 0.42, h * 0.62);
  ctx.closePath();
  ctx.fill();

  // Fluffy bushes on both sides
  ctx.fillStyle = '#3c7a44';
  for (const bx of [46, 74, w - 74, w - 46]) {
    ctx.beginPath();
    ctx.arc(bx, h * 0.58, 22, 0, Math.PI * 2);
    ctx.fill();
  }

  // Cute tiny bunny silhouettes on the lawn
  ctx.fillStyle = '#fff9f0';
  ctx.beginPath();
  ctx.arc(w * 0.3, h * 0.76, 9, 0, Math.PI * 2);
  ctx.arc(w * 0.72, h * 0.74, 8, 0, Math.PI * 2);
  ctx.fill();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Builds the cozy Open Kitchen & Dining Room for the pond-side cottage,
 * inspired by the user's real kitchen photo (matte-grey/white cabinets, induction cooktop & oven,
 * hanging oven mitts, sink + yellow gloves + pink brush, paper towel roll, chrome wire appliance rack,
 * oak door with round white wall clock & pink towel, Eiffel Tower floor mat) plus a central dining table
 * with 4 chairs and a warm homemade feast where 大B, 蠢蠢 & 訓覺兔 sometimes eat together!
 */
function buildKitchenDiningFurniture(
  roomW: number,
  roomD: number
): {
  group: THREE.Group;
  backWallUpperGroup: THREE.Group;
  leftWallDoorGroup: THREE.Group;
  colliders: CircleCollider[];
  diningTableCenter: THREE.Vector3;
  diningSeats: DiningSeatSpot[];
  kitchenCookSpot: THREE.Vector3;
  kitchenCookYaw: number;
  clockDoorSpot: THREE.Vector3;
  clockDoorReturnPos: THREE.Vector3;
  setWeirdFoodMode: (weird: boolean) => void;
  updateKitchen: (dt: number, elapsed: number) => void;
} {
  const group = new THREE.Group();
  const backWallUpperGroup = new THREE.Group();
  const leftWallDoorGroup = new THREE.Group();
  group.add(backWallUpperGroup, leftWallDoorGroup);
  const colliders: CircleCollider[] = [];

  const lightWoodTex = createLightWoodTexture();
  const lightWoodMat = new THREE.MeshStandardMaterial({ map: lightWoodTex, roughness: 0.66 });
  const warmOakDoorMat = new THREE.MeshStandardMaterial({ color: '#b4783e', roughness: 0.64 });
  const cabinetLowerMat = new THREE.MeshStandardMaterial({ color: '#c4c0ba', roughness: 0.52 });
  const cabinetUpperMat = new THREE.MeshStandardMaterial({ color: '#e6e4e0', roughness: 0.48 });
  const countertopMat = new THREE.MeshStandardMaterial({ color: '#f7f7f5', roughness: 0.28 });
  const darkMetalMat = new THREE.MeshStandardMaterial({
    color: '#22242a',
    roughness: 0.38,
    metalness: 0.35,
  });
  const stainlessMat = new THREE.MeshStandardMaterial({
    color: '#cfd5dc',
    roughness: 0.26,
    metalness: 0.75,
  });
  const sinkBasinMat = new THREE.MeshStandardMaterial({
    color: '#9aa2ab',
    roughness: 0.32,
    metalness: 0.72,
  });
  const whiteCeramicMat = new THREE.MeshStandardMaterial({ color: '#fcfbf8', roughness: 0.28 });
  const pinkFabricMat = createFabricMaterial({
    color: '#f2c8d0',
    roughness: 0.9,
    sheen: 0.4,
    sheenColor: new THREE.Color('#fff0f3'),
  });
  const mittMat = createFabricMaterial({
    color: '#d8cfc4',
    roughness: 0.92,
  });
  const steamPuffs: Array<{ mesh: THREE.Mesh; mat: THREE.MeshBasicMaterial; ox: number; oy: number; oz: number; phase: number }> = [];

  function addSteamSource(parent: THREE.Object3D, ox: number, oy: number, oz: number, count = 3): void {
    const geo = new THREE.SphereGeometry(0.065, 8, 6);
    for (let i = 0; i < count; i++) {
      const mat = new THREE.MeshBasicMaterial({
        color: '#ffffff',
        transparent: true,
        opacity: 0.45,
        depthWrite: false,
      });
      const mesh = new THREE.Mesh(geo, mat);
      mesh.position.set(ox, oy, oz);
      parent.add(mesh);
      steamPuffs.push({ mesh, mat, ox, oy, oz, phase: i / count });
    }
  }

  const backZ = -roomD / 2;

  // =========================================================================
  // 1. OPEN KITCHEN COUNTER ALONG BACK WALL (x = -2.2 .. 4.35, z ≈ -3.62)
  // =========================================================================
  const counterW = 6.55;
  const counterD = 1.02;
  const counterH = 0.92;
  const counterCenterX = 1.08;
  const counterZ = backZ + 0.64;

  // Lower cabinet body & recessed kickboard
  const kickboard = new THREE.Mesh(
    new THREE.BoxGeometry(counterW - 0.08, 0.12, counterD - 0.14),
    darkMetalMat
  );
  kickboard.position.set(counterCenterX, 0.06, counterZ - 0.04);
  group.add(kickboard);

  const lowerCab = new THREE.Mesh(
    new THREE.BoxGeometry(counterW, counterH - 0.16, counterD - 0.06),
    cabinetLowerMat
  );
  lowerCab.position.set(counterCenterX, 0.12 + (counterH - 0.16) / 2, counterZ - 0.02);
  lowerCab.castShadow = true;
  lowerCab.receiveShadow = true;
  group.add(lowerCab);

  // Crisp white quartz countertop
  const countertop = new THREE.Mesh(
    new THREE.BoxGeometry(counterW + 0.08, 0.06, counterD + 0.06),
    countertopMat
  );
  countertop.position.set(counterCenterX, counterH - 0.03, counterZ);
  countertop.castShadow = true;
  countertop.receiveShadow = true;
  group.add(countertop);

  // Cabinet door seam lines & sleek black horizontal handles (skipping oven bay around x = -0.5)
  const cabFrontZ = counterZ + (counterD - 0.06) / 2 + 0.012;
  for (const hx of [-1.68, 0.68, 1.88, 3.05, 3.92]) {
    const handle = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.028, 0.035), darkMetalMat);
    handle.position.set(hx, counterH - 0.14, cabFrontZ + 0.01);
    group.add(handle);
  }
  for (const sx of [-1.15, 0.15, 1.32, 2.48, 3.52]) {
    const seam = new THREE.Mesh(new THREE.BoxGeometry(0.014, counterH - 0.18, 0.012), darkMetalMat);
    seam.position.set(sx, 0.5, cabFrontZ);
    group.add(seam);
  }

  // Built-in Stainless Steel & Black Glass Oven (x = -0.5) + Hanging Oven Mitts!
  const ovenX = -0.5;
  const ovenBezel = new THREE.Mesh(new THREE.BoxGeometry(1.06, 0.72, 0.05), stainlessMat);
  ovenBezel.position.set(ovenX, 0.5, cabFrontZ + 0.01);
  const ovenGlass = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.44, 0.06), darkMetalMat);
  ovenGlass.position.set(ovenX, 0.44, cabFrontZ + 0.016);
  const ovenHandle = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.78, 8), stainlessMat);
  ovenHandle.rotation.z = Math.PI / 2;
  ovenHandle.position.set(ovenX, 0.73, cabFrontZ + 0.065);
  group.add(ovenBezel, ovenGlass, ovenHandle);

  // Oven dial knobs
  for (const kx of [-0.32, -0.14, 0.14, 0.32]) {
    const knob = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.03, 10), darkMetalMat);
    knob.rotation.x = Math.PI / 2;
    knob.position.set(ovenX + kx, 0.8, cabFrontZ + 0.03);
    group.add(knob);
  }

  // Two cozy quilted oven mitts hanging over the oven handle (just like the photo!)
  for (const mx of [-0.26, 0.24]) {
    const mitt = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.34, 0.055), mittMat);
    mitt.position.set(ovenX + mx, 0.56, cabFrontZ + 0.075);
    mitt.rotation.z = mx < 0 ? 0.06 : -0.05;
    mitt.castShadow = true;
    group.add(mitt);
  }

  // Black Induction Cooktop on Countertop above Oven + Black Cooking Pot & Glass Lid
  const hob = new THREE.Mesh(new THREE.BoxGeometry(1.08, 0.025, 0.66), darkMetalMat);
  hob.position.set(ovenX, counterH + 0.012, counterZ);
  group.add(hob);

  // Subtle glowing burner rings
  const burnerMat = new THREE.MeshStandardMaterial({
    color: '#463838',
    emissive: '#ff5d38',
    emissiveIntensity: 0.45,
    roughness: 0.4,
  });
  for (const [bx, bz] of [
    [-0.24, -0.14],
    [0.24, 0.12],
  ]) {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.012, 8, 20), burnerMat);
    ring.rotation.x = Math.PI / 2;
    ring.position.set(ovenX + bx, counterH + 0.027, counterZ + bz);
    group.add(ring);
  }

  // Black stew pot bubbling gently on the cooktop
  const potBody = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.17, 0.22, 16), darkMetalMat);
  potBody.position.set(ovenX + 0.24, counterH + 0.13, counterZ + 0.12);
  potBody.castShadow = true;
  group.add(potBody);
  const stewTopMat = new THREE.MeshStandardMaterial({
    color: '#e68c45',
    emissive: '#000000',
    emissiveIntensity: 0,
    roughness: 0.45,
  });
  const stewTop = new THREE.Mesh(
    new THREE.CylinderGeometry(0.17, 0.17, 0.02, 14),
    stewTopMat
  );
  stewTop.position.set(ovenX + 0.24, counterH + 0.225, counterZ + 0.12);
  group.add(stewTop);
  addSteamSource(group, ovenX + 0.24, counterH + 0.28, counterZ + 0.12, 3);

  // Weird dark-cuisine props on the stove pot (visible only when 王柏然 is cooking bizarre food!)
  const weirdStoveGroup = new THREE.Group();
  weirdStoveGroup.position.set(ovenX + 0.24, counterH + 0.23, counterZ + 0.12);
  const toxicGreenMat = new THREE.MeshStandardMaterial({
    color: '#7ef043',
    emissive: '#47b818',
    emissiveIntensity: 0.65,
    roughness: 0.28,
  });
  const neonPurpleMat = new THREE.MeshStandardMaterial({
    color: '#9d4edd',
    emissive: '#6e22b8',
    emissiveIntensity: 0.55,
    roughness: 0.35,
  });
  const weirdStoveBubbles: Array<{ mesh: THREE.Mesh; baseX: number; baseZ: number; phase: number }> = [];
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    const b = new THREE.Mesh(
      new THREE.SphereGeometry(0.036 + (i % 2) * 0.014, 10, 8),
      i % 2 === 0 ? toxicGreenMat : neonPurpleMat
    );
    const bx = Math.cos(a) * 0.08;
    const bz = Math.sin(a) * 0.08;
    b.position.set(bx, 0.02, bz);
    weirdStoveGroup.add(b);
    weirdStoveBubbles.push({ mesh: b, baseX: bx, baseZ: bz, phase: i * 1.1 });
  }
  // Curled purple mystery tentacle poking right out of the stove pot!
  const stoveTentacle = new THREE.Mesh(
    new THREE.TorusGeometry(0.085, 0.024, 8, 16, Math.PI * 1.15),
    neonPurpleMat
  );
  stoveTentacle.position.set(0.05, 0.06, -0.02);
  stoveTentacle.rotation.set(0.3, 0.6, 0.2);
  weirdStoveGroup.add(stoveTentacle);
  const weirdStoveLight = new THREE.PointLight('#9bff5e', 1.4, 4.5, 1.8);
  weirdStoveLight.position.set(0, 0.26, 0);
  weirdStoveGroup.add(weirdStoveLight);
  weirdStoveGroup.visible = false;
  group.add(weirdStoveGroup);

  // Glass lid resting beside the pot
  const lidGlass = new THREE.Mesh(
    new THREE.CylinderGeometry(0.19, 0.19, 0.022, 16),
    new THREE.MeshStandardMaterial({
      color: '#dce8f0',
      transparent: true,
      opacity: 0.55,
      roughness: 0.15,
    })
  );
  lidGlass.position.set(ovenX - 0.26, counterH + 0.036, counterZ + 0.12);
  const lidKnob = new THREE.Mesh(new THREE.SphereGeometry(0.032, 8, 6), darkMetalMat);
  lidKnob.position.set(ovenX - 0.26, counterH + 0.068, counterZ + 0.12);
  group.add(lidGlass, lidKnob);

  // Stainless steel frying pan resting near the sink + blue & green dish cloths (matching photo!)
  const greenCloth = new THREE.Mesh(
    new THREE.BoxGeometry(0.32, 0.02, 0.24),
    new THREE.MeshStandardMaterial({ color: '#2ea86a', roughness: 0.92 })
  );
  greenCloth.position.set(1.22, counterH + 0.01, counterZ + 0.14);
  const blueCloth = new THREE.Mesh(
    new THREE.BoxGeometry(0.28, 0.02, 0.22),
    new THREE.MeshStandardMaterial({ color: '#2090c8', roughness: 0.92 })
  );
  blueCloth.position.set(0.95, counterH + 0.012, counterZ + 0.18);
  blueCloth.rotation.y = 0.25;
  group.add(greenCloth, blueCloth);

  const pan = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.17, 0.09, 16), stainlessMat);
  pan.position.set(1.18, counterH + 0.065, counterZ + 0.08);
  pan.castShadow = true;
  const panHandle = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.024, 0.045), stainlessMat);
  panHandle.position.set(0.86, counterH + 0.1, counterZ + 0.08);
  panHandle.rotation.z = -0.14;
  group.add(pan, panHandle);

  // Stainless Steel Sink & Curved Goose-Neck Faucet (x = 2.35)
  const sinkX = 2.35;
  const sinkRim = new THREE.Mesh(new THREE.BoxGeometry(0.96, 0.03, 0.64), stainlessMat);
  sinkRim.position.set(sinkX, counterH + 0.012, counterZ + 0.04);
  const sinkInner = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.036, 0.52), sinkBasinMat);
  sinkInner.position.set(sinkX, counterH + 0.014, counterZ + 0.04);
  group.add(sinkRim, sinkInner);

  const faucetPost = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.03, 0.34, 10), stainlessMat);
  faucetPost.position.set(sinkX + 0.06, counterH + 0.18, counterZ - 0.32);
  const faucetArc = new THREE.Mesh(
    new THREE.TorusGeometry(0.11, 0.02, 8, 16, Math.PI),
    stainlessMat
  );
  faucetArc.position.set(sinkX + 0.06, counterH + 0.34, counterZ - 0.21);
  faucetArc.rotation.y = Math.PI / 2;
  group.add(faucetPost, faucetArc);

  // Mint dish soap pump, honey jar with yellow lid, and two black thermos bottles
  const soapBottle = new THREE.Mesh(
    new THREE.CylinderGeometry(0.055, 0.06, 0.2, 10),
    new THREE.MeshStandardMaterial({ color: '#69a895', roughness: 0.45 })
  );
  soapBottle.position.set(sinkX + 0.64, counterH + 0.1, counterZ - 0.14);
  const honeyJar = new THREE.Mesh(
    new THREE.CylinderGeometry(0.06, 0.062, 0.16, 10),
    new THREE.MeshStandardMaterial({ color: '#d89132', roughness: 0.25 })
  );
  honeyJar.position.set(sinkX + 0.62, counterH + 0.08, counterZ + 0.22);
  const honeyCap = new THREE.Mesh(
    new THREE.CylinderGeometry(0.048, 0.048, 0.04, 10),
    new THREE.MeshStandardMaterial({ color: '#f2c938', roughness: 0.4 })
  );
  honeyCap.position.set(sinkX + 0.62, counterH + 0.175, counterZ + 0.22);
  const thermos1 = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.048, 0.28, 10), darkMetalMat);
  thermos1.position.set(0.68, counterH + 0.14, counterZ - 0.18);
  const thermos2 = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.24, 10), darkMetalMat);
  thermos2.position.set(0.84, counterH + 0.12, counterZ - 0.22);
  group.add(soapBottle, honeyJar, honeyCap, thermos1, thermos2);

  // Wooden cutting board propped neatly at the right end of the counter
  const cuttingBoard = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.46, 0.56), warmOakDoorMat);
  cuttingBoard.position.set(3.98, counterH + 0.24, counterZ + 0.08);
  cuttingBoard.rotation.z = 0.08;
  group.add(cuttingBoard);

  // =========================================================================
  // 2. UPPER MATTE-WHITE CABINETS, PAPER TOWEL ROLL & UTENSIL RAIL (Back Wall)
  // =========================================================================
  const upperCabW = 6.45;
  const upperCabH = 1.18;
  const upperCabD = 0.56;
  const upperCabY = 2.66;
  const upperCabZ = backZ + 0.42;

  const upperCab = new THREE.Mesh(
    new THREE.BoxGeometry(upperCabW, upperCabH, upperCabD),
    cabinetUpperMat
  );
  upperCab.position.set(counterCenterX, upperCabY, upperCabZ);
  upperCab.castShadow = true;
  upperCab.receiveShadow = true;
  backWallUpperGroup.add(upperCab);

  // Clean vertical cabinet door seams
  for (const sx of [-1.05, 0.25, 1.55, 2.85]) {
    const uSeam = new THREE.Mesh(
      new THREE.BoxGeometry(0.015, upperCabH - 0.02, 0.012),
      cabinetLowerMat
    );
    uSeam.position.set(sx, upperCabY, upperCabZ + upperCabD / 2 + 0.006);
    backWallUpperGroup.add(uSeam);
  }

  // Slim stainless steel range hood tucked under the upper cabinet above the cooktop
  const hood = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.09, 0.64), stainlessMat);
  hood.position.set(ovenX, upperCabY - upperCabH / 2 - 0.045, upperCabZ + 0.06);
  backWallUpperGroup.add(hood);

  // White Paper Towel Roll mounted under upper cabinet (x = 0.65)
  const paperRoll = new THREE.Mesh(
    new THREE.CylinderGeometry(0.085, 0.085, 0.36, 14),
    whiteCeramicMat
  );
  paperRoll.rotation.z = Math.PI / 2;
  paperRoll.position.set(0.65, upperCabY - upperCabH / 2 - 0.14, upperCabZ + 0.1);
  const paperSheet = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.16, 0.01), whiteCeramicMat);
  paperSheet.position.set(0.65, upperCabY - upperCabH / 2 - 0.24, upperCabZ + 0.18);
  backWallUpperGroup.add(paperRoll, paperSheet);

  // Wall Utensil Rail on right backsplash with Yellow Rubber Gloves, Pink Scrub Brush & Utensils!
  const rail = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 1.65, 8), stainlessMat);
  rail.rotation.z = Math.PI / 2;
  rail.position.set(3.25, 1.62, backZ + 0.18);
  backWallUpperGroup.add(rail);

  // Yellow rubber dishwashing gloves hanging from the rail (iconic photo detail!)
  const gloveYellowMat = new THREE.MeshStandardMaterial({ color: '#f2c94c', roughness: 0.55 });
  const gloveCuffMat = new THREE.MeshStandardMaterial({ color: '#f2e8d4', roughness: 0.72 });
  for (const gx of [2.62, 2.76]) {
    const cuff = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.18, 0.04), gloveCuffMat);
    cuff.position.set(gx, 1.5, backZ + 0.21);
    const palm = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.22, 0.04), gloveYellowMat);
    palm.position.set(gx, 1.32, backZ + 0.21);
    backWallUpperGroup.add(cuff, palm);
  }

  // Pink round scrub brush hanging beside the gloves!
  const pinkBrush = new THREE.Mesh(
    new THREE.CylinderGeometry(0.085, 0.085, 0.06, 12),
    new THREE.MeshStandardMaterial({ color: '#f27ea0', roughness: 0.78 })
  );
  pinkBrush.rotation.x = Math.PI / 2;
  pinkBrush.position.set(2.96, 1.66, backZ + 0.22);
  backWallUpperGroup.add(pinkBrush);

  // Hanging stainless steel kitchen utensils
  for (const ux of [3.22, 3.44, 3.66, 3.86]) {
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.34, 6), stainlessMat);
    stem.position.set(ux, 1.44, backZ + 0.2);
    const head = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.1, 0.018), stainlessMat);
    head.position.set(ux, 1.24, backZ + 0.2);
    backWallUpperGroup.add(stem, head);
  }

  // =========================================================================
  // 3. CHROME WIRE APPLIANCE RACK (Back-Left Corner, x = -3.35, z = -3.5)
  // =========================================================================
  const rack = new THREE.Group();
  rack.position.set(-3.35, 0, backZ + 0.68);
  const rackW = 1.45;
  const rackD = 0.78;
  const rackH = 1.48;

  for (const rx of [-rackW / 2, rackW / 2]) {
    for (const rz of [-rackD / 2, rackD / 2]) {
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, rackH, 8), stainlessMat);
      post.position.set(rx, rackH / 2, rz);
      rack.add(post);
    }
  }
  for (const sy of [0.14, 0.64, 1.18]) {
    const shelfMesh = new THREE.Mesh(new THREE.BoxGeometry(rackW, 0.032, rackD), stainlessMat);
    shelfMesh.position.set(0, sy, 0);
    shelfMesh.receiveShadow = true;
    rack.add(shelfMesh);
  }

  // Storage tubs on bottom shelf
  const tubMat = new THREE.MeshStandardMaterial({ color: '#d8dfe6', roughness: 0.55 });
  const tub1 = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.36, 0.56), tubMat);
  tub1.position.set(-0.34, 0.34, 0);
  const tub2 = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.36, 0.56), tubMat);
  tub2.position.set(0.34, 0.34, 0);
  rack.add(tub1, tub2);

  // Black Microwave Oven on middle shelf
  const micro = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.44, 0.58), darkMetalMat);
  micro.position.set(-0.18, 0.88, 0.02);
  micro.castShadow = true;
  const microScreen = new THREE.Mesh(
    new THREE.BoxGeometry(0.14, 0.08, 0.02),
    new THREE.MeshStandardMaterial({
      color: '#52e09b',
      emissive: '#38c77e',
      emissiveIntensity: 0.7,
    })
  );
  microScreen.position.set(0.14, 0.96, 0.31);
  rack.add(micro, microScreen);

  // Top shelf: Rice Cooker, Air Fryer & White Electric Kettle (matching photo!)
  const airFryer = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.36, 0.4), darkMetalMat);
  airFryer.position.set(-0.42, 1.38, 0.04);
  airFryer.castShadow = true;
  const riceCooker = new THREE.Mesh(
    new THREE.CylinderGeometry(0.18, 0.2, 0.28, 14),
    whiteCeramicMat
  );
  riceCooker.position.set(0.08, 1.34, -0.02);
  const kettle = new THREE.Mesh(
    new THREE.CylinderGeometry(0.11, 0.13, 0.3, 12),
    whiteCeramicMat
  );
  kettle.position.set(0.48, 1.35, 0.08);
  rack.add(airFryer, riceCooker, kettle);

  group.add(rack);

  // =========================================================================
  // 4. CUTE EIFFEL TOWER KITCHEN FLOOR MAT (in front of oven)
  // =========================================================================
  const kitchenMat = new THREE.Mesh(
    new THREE.PlaneGeometry(1.48, 0.92),
    new THREE.MeshStandardMaterial({ map: createKitchenMatTexture(), roughness: 0.92 })
  );
  kitchenMat.rotation.x = -Math.PI / 2;
  kitchenMat.position.set(ovenX, 0.016, counterZ + 1.04);
  kitchenMat.receiveShadow = true;
  group.add(kitchenMat);

  // =========================================================================
  // 5. WARM OAK KITCHEN DOOR WITH ROUND WHITE CLOCK & PINK TOWEL (Left Wall)
  // =========================================================================
  const doorX = -roomW / 2 + 0.16;
  const doorZ = -0.35;
  const doorFrame = new THREE.Mesh(new THREE.BoxGeometry(0.1, 3.16, 1.78), whiteCeramicMat);
  doorFrame.position.set(doorX - 0.02, 1.58, doorZ);
  const doorPanel = new THREE.Mesh(new THREE.BoxGeometry(0.08, 3.04, 1.62), warmOakDoorMat);
  doorPanel.position.set(doorX + 0.02, 1.52, doorZ);
  doorPanel.castShadow = true;
  doorPanel.receiveShadow = true;
  leftWallDoorGroup.add(doorFrame, doorPanel);

  // Round white modern wall clock mounted on the wooden door!
  const clockRim = new THREE.Mesh(
    new THREE.CylinderGeometry(0.32, 0.32, 0.05, 24),
    whiteCeramicMat
  );
  clockRim.rotation.z = -Math.PI / 2;
  clockRim.position.set(doorX + 0.075, 2.28, doorZ - 0.04);
  const clockFace = new THREE.Mesh(
    new THREE.CircleGeometry(0.3, 24),
    new THREE.MeshStandardMaterial({ map: createWallClockTexture(), roughness: 0.45 })
  );
  clockFace.rotation.y = Math.PI / 2;
  clockFace.position.set(doorX + 0.102, 2.28, doorZ - 0.04);
  leftWallDoorGroup.add(clockRim, clockFace);

  // Metallic door handle with cute pink patterned hand towel hanging over it!
  const doorHandle = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.04, 0.24), stainlessMat);
  doorHandle.position.set(doorX + 0.1, 1.24, doorZ + 0.56);
  const pinkTowel = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.58, 0.24), pinkFabricMat);
  pinkTowel.position.set(doorX + 0.13, 0.98, doorZ + 0.58);
  pinkTowel.rotation.x = 0.08;
  leftWallDoorGroup.add(doorHandle, pinkTowel);

  // Back wall & appliance rack colliders
  colliders.push(
    { x: -3.35, z: backZ + 0.68, radius: 0.72, height: 1.8 },
    { x: -1.7, z: counterZ, radius: 0.58, height: 1.4 },
    { x: -0.5, z: counterZ, radius: 0.58, height: 1.4 },
    { x: 0.7, z: counterZ, radius: 0.58, height: 1.4 },
    { x: 1.9, z: counterZ, radius: 0.58, height: 1.4 },
    { x: 3.1, z: counterZ, radius: 0.58, height: 1.4 },
    { x: 4.0, z: counterZ, radius: 0.58, height: 1.4 }
  );

  // =========================================================================
  // 6. CENTER DINING TABLE, 4 COZY CHAIRS & DELICIOUS HOMEMADE FEAST!
  // =========================================================================
  const diningTableCenter = new THREE.Vector3(0.0, 0, 0.35);
  const tableW = 2.55;
  const tableD = 1.62;
  const tableH = 0.86;

  const diningTable = new THREE.Group();
  diningTable.position.copy(diningTableCenter);

  // Warm light-oak dining tabletop & tapered legs
  const dTop = new THREE.Mesh(new THREE.BoxGeometry(tableW, 0.08, tableD), lightWoodMat);
  dTop.position.y = tableH - 0.04;
  dTop.castShadow = true;
  dTop.receiveShadow = true;
  diningTable.add(dTop);

  for (const lx of [-tableW / 2 + 0.14, tableW / 2 - 0.14]) {
    for (const lz of [-tableD / 2 + 0.14, tableD / 2 - 0.14]) {
      const leg = new THREE.Mesh(
        new THREE.CylinderGeometry(0.048, 0.038, tableH - 0.06, 10),
        lightWoodMat
      );
      leg.position.set(lx, (tableH - 0.06) / 2, lz);
      leg.castShadow = true;
      diningTable.add(leg);
    }
  }

  // Soft cream-sage linen table runner along the center
  const runner = new THREE.Mesh(
    new THREE.BoxGeometry(tableW + 0.04, 0.012, 0.54),
    createFabricMaterial({ color: '#e8efe6', roughness: 0.92 })
  );
  runner.position.y = tableH + 0.006;
  runner.receiveShadow = true;
  diningTable.add(runner);

  // Shared Centerpiece: Warm Carrot & Corn Soup Pot + Golden Croissant Platter + Fruit Bowl
  const soupPot = new THREE.Mesh(
    new THREE.CylinderGeometry(0.24, 0.22, 0.18, 16),
    new THREE.MeshStandardMaterial({ color: '#e2745c', roughness: 0.42 })
  );
  soupPot.position.set(0, tableH + 0.09, 0);
  soupPot.castShadow = true;
  const soupSurfaceMat = new THREE.MeshStandardMaterial({
    color: '#f3be5a',
    emissive: '#000000',
    emissiveIntensity: 0,
    roughness: 0.35,
  });
  const soupSurface = new THREE.Mesh(
    new THREE.CylinderGeometry(0.21, 0.21, 0.02, 14),
    soupSurfaceMat
  );
  soupSurface.position.set(0, tableH + 0.175, 0);
  diningTable.add(soupPot, soupSurface);
  addSteamSource(diningTable, 0, tableH + 0.24, 0, 3);

  // Weird dark-cuisine dining centerpiece overlay (bubbling toxic stew, purple tentacle, eyeball-olive, mutant buns!)
  const weirdTableGroup = new THREE.Group();
  const weirdTableBubbles: Array<{ mesh: THREE.Mesh; baseX: number; baseZ: number; phase: number }> = [];
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    const wb = new THREE.Mesh(
      new THREE.SphereGeometry(0.038 + (i % 2) * 0.014, 10, 8),
      i % 2 === 0 ? toxicGreenMat : neonPurpleMat
    );
    const bx = Math.cos(a) * 0.1;
    const bz = Math.sin(a) * 0.1;
    wb.position.set(bx, tableH + 0.2, bz);
    weirdTableGroup.add(wb);
    weirdTableBubbles.push({ mesh: wb, baseX: bx, baseZ: bz, phase: i * 1.2 + 0.5 });
  }
  const tableTentacle = new THREE.Mesh(
    new THREE.TorusGeometry(0.09, 0.024, 8, 16, Math.PI * 1.1),
    neonPurpleMat
  );
  tableTentacle.position.set(-0.04, tableH + 0.24, 0.03);
  tableTentacle.rotation.set(0.25, -0.5, 0.35);
  weirdTableGroup.add(tableTentacle);
  // Silly cartoon eyeball-olive floating in the weird soup!
  const eyeWhite = new THREE.Mesh(
    new THREE.SphereGeometry(0.042, 10, 8),
    new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.2 })
  );
  eyeWhite.position.set(0.07, tableH + 0.21, -0.04);
  const eyePupil = new THREE.Mesh(
    new THREE.SphereGeometry(0.02, 8, 8),
    new THREE.MeshStandardMaterial({ color: '#1a1a1a', roughness: 0.2 })
  );
  eyePupil.position.set(0.07, tableH + 0.242, -0.025);
  weirdTableGroup.add(eyeWhite, eyePupil);
  // Weird glowing purple/lime/charcoal mutant toppings on the bread & salad plates
  const mutantColors = ['#9b4dff', '#72f03c', '#2a2638'];
  [
    [-0.64, tableH + 0.09, -0.01],
    [-0.48, tableH + 0.09, 0.0],
    [-0.56, tableH + 0.09, 0.12],
  ].forEach(([mx, my, mz], i) => {
    const blob = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.068, 0),
      new THREE.MeshStandardMaterial({
        color: mutantColors[i],
        emissive: mutantColors[i],
        emissiveIntensity: 0.35,
        roughness: 0.4,
      })
    );
    blob.position.set(mx, my, mz);
    weirdTableGroup.add(blob);
  });
  const weirdJellyMat = new THREE.MeshStandardMaterial({
    color: '#3be8c4',
    emissive: '#14a88b',
    emissiveIntensity: 0.45,
    roughness: 0.2,
  });
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2;
    const cube = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.075, 0.075), weirdJellyMat);
    cube.position.set(0.56 + Math.cos(a) * 0.08, tableH + 0.14, 0.02 + Math.sin(a) * 0.08);
    cube.rotation.set(0.4 * i, 0.5 * i, 0.3);
    weirdTableGroup.add(cube);
  }
  const weirdTableLight = new THREE.PointLight('#a6ff5e', 1.35, 4.2, 1.8);
  weirdTableLight.position.set(0, tableH + 0.48, 0);
  weirdTableGroup.add(weirdTableLight);
  weirdTableGroup.visible = false;
  diningTable.add(weirdTableGroup);

  // Shared plate of golden buns / croissants
  const breadPlate = new THREE.Mesh(
    new THREE.CylinderGeometry(0.24, 0.2, 0.026, 16),
    whiteCeramicMat
  );
  breadPlate.position.set(-0.56, tableH + 0.014, 0.04);
  diningTable.add(breadPlate);
  const breadMat = new THREE.MeshStandardMaterial({ color: '#df9c4e', roughness: 0.72 });
  for (const [bx, bz] of [
    [-0.08, -0.05],
    [0.08, -0.04],
    [0.0, 0.08],
  ]) {
    const bun = new THREE.Mesh(new THREE.SphereGeometry(0.078, 10, 8), breadMat);
    bun.scale.set(1.25, 0.72, 0.92);
    bun.position.set(-0.56 + bx, tableH + 0.062, 0.04 + bz);
    bun.castShadow = true;
    diningTable.add(bun);
  }

  // Shared fresh salad & carrot platter on the right
  const saladBowl = new THREE.Mesh(
    new THREE.CylinderGeometry(0.22, 0.14, 0.1, 14),
    whiteCeramicMat
  );
  saladBowl.position.set(0.56, tableH + 0.05, 0.02);
  diningTable.add(saladBowl);
  const greensMat = new THREE.MeshStandardMaterial({ color: '#68b65c', roughness: 0.8 });
  const carrotMat = new THREE.MeshStandardMaterial({ color: '#f28232', roughness: 0.65 });
  const tomatoMat = new THREE.MeshStandardMaterial({ color: '#e24a4a', roughness: 0.45 });
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    const item = new THREE.Mesh(
      new THREE.SphereGeometry(0.055, 8, 6),
      i % 3 === 0 ? carrotMat : i % 3 === 1 ? greensMat : tomatoMat
    );
    item.position.set(0.56 + Math.cos(a) * 0.09, tableH + 0.105, 0.02 + Math.sin(a) * 0.09);
    diningTable.add(item);
  }

  // 4 Wooden Dining Chairs + 4 Individual Place Settings (North-Left, North-Right, West, East)
  // Leaving the South side open so entering players immediately see the bunnies' faces & food!
  const chairSeatH = 0.52;
  const chairCushionColors = ['#f2b8c6', '#9ec9d8', '#f4d58d', '#b8d8be'];
  const chairDefs: Array<{
    dx: number;
    dz: number;
    faceYaw: number;
    plateDx: number;
    plateDz: number;
    standDx: number;
    standDz: number;
  }> = [
    { dx: -0.62, dz: -1.16, faceYaw: 0, plateDx: -0.62, plateDz: -0.52, standDx: -0.62, standDz: -1.85 },
    { dx: 0.62, dz: -1.16, faceYaw: 0, plateDx: 0.62, plateDz: -0.52, standDx: 0.62, standDz: -1.85 },
    { dx: -1.62, dz: 0.0, faceYaw: Math.PI / 2, plateDx: -0.96, plateDz: 0.0, standDx: -2.35, standDz: 0.0 },
    { dx: 1.62, dz: 0.0, faceYaw: -Math.PI / 2, plateDx: 0.96, plateDz: 0.0, standDx: 2.35, standDz: 0.0 },
  ];

  const diningSeats: DiningSeatSpot[] = [];
  const foodFillMats: Array<{ mat: THREE.MeshStandardMaterial; normalColor: string }> = [];

  chairDefs.forEach((cd, idx) => {
    // Chair mesh
    const chair = new THREE.Group();
    chair.position.set(cd.dx, 0, cd.dz);
    chair.rotation.y = cd.faceYaw;

    const cSeat = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.07, 0.6), lightWoodMat);
    cSeat.position.y = chairSeatH - 0.035;
    cSeat.castShadow = true;
    cSeat.receiveShadow = true;
    chair.add(cSeat);

    const cushion = new THREE.Mesh(
      new THREE.BoxGeometry(0.54, 0.06, 0.52),
      createFabricMaterial({ color: chairCushionColors[idx % chairCushionColors.length], roughness: 0.88 })
    );
    cushion.position.y = chairSeatH + 0.025;
    chair.add(cushion);

    for (const cx of [-0.25, 0.25]) {
      for (const cz of [-0.24, 0.24]) {
        const cLeg = new THREE.Mesh(new THREE.BoxGeometry(0.06, chairSeatH - 0.04, 0.06), lightWoodMat);
        cLeg.position.set(cx, (chairSeatH - 0.04) / 2, cz);
        chair.add(cLeg);
      }
      // Backrest side posts (on local -Z side, opposite to facing +Z)
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.62, 0.055), lightWoodMat);
      post.position.set(cx, chairSeatH + 0.31, -0.26);
      post.castShadow = true;
      chair.add(post);
    }
    const backSlat = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.24, 0.05), lightWoodMat);
    backSlat.position.set(0, chairSeatH + 0.48, -0.26);
    backSlat.castShadow = true;
    chair.add(backSlat);

    diningTable.add(chair);

    // Individual ceramic rice/noodle bowl, chopsticks & pastel mug at each seat!
    const setting = new THREE.Group();
    setting.position.set(cd.plateDx, tableH, cd.plateDz);
    setting.rotation.y = cd.faceYaw;

    const bowl = new THREE.Mesh(
      new THREE.CylinderGeometry(0.145, 0.095, 0.09, 14),
      whiteCeramicMat
    );
    bowl.position.set(0, 0.045, 0);
    bowl.castShadow = true;
    const normalFoodColor = idx % 2 === 0 ? '#fff6e0' : '#f4cf7a';
    const foodFillMat = new THREE.MeshStandardMaterial({
      color: normalFoodColor,
      emissive: '#000000',
      emissiveIntensity: 0,
      roughness: 0.78,
    });
    foodFillMats.push({ mat: foodFillMat, normalColor: normalFoodColor });
    const foodFill = new THREE.Mesh(
      new THREE.SphereGeometry(0.125, 10, 8),
      foodFillMat
    );
    foodFill.scale.set(1, 0.45, 1);
    foodFill.position.set(0, 0.082, 0);

    // Cute carrot slice & green onion garnish on top of each bowl
    const garnish = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.036, 0.015, 8), carrotMat);
    garnish.position.set(0.03, 0.132, 0.01);

    const mug = new THREE.Mesh(
      new THREE.CylinderGeometry(0.052, 0.046, 0.11, 10),
      new THREE.MeshStandardMaterial({ color: chairCushionColors[idx % chairCushionColors.length], roughness: 0.4 })
    );
    mug.position.set(0.22, 0.055, 0.04);

    for (const chOffset of [-0.012, 0.012]) {
      const chopstick = new THREE.Mesh(
        new THREE.CylinderGeometry(0.006, 0.008, 0.26, 6),
        warmOakDoorMat
      );
      chopstick.rotation.z = Math.PI / 2;
      chopstick.position.set(0, 0.014, -0.17 + chOffset);
      setting.add(chopstick);
    }

    setting.add(bowl, foodFill, garnish, mug);
    diningTable.add(setting);

    diningSeats.push({
      index: idx,
      seatPos: new THREE.Vector3(
        diningTableCenter.x + cd.dx,
        chairSeatH + 0.05,
        diningTableCenter.z + cd.dz
      ),
      standPos: new THREE.Vector3(
        diningTableCenter.x + cd.standDx,
        0,
        diningTableCenter.z + cd.standDz
      ),
      faceYaw: cd.faceYaw,
    });
  });

  group.add(diningTable);

  // Table & chair colliders
  colliders.push(
    { x: diningTableCenter.x - 0.65, z: diningTableCenter.z, radius: 0.78, height: 1.0 },
    { x: diningTableCenter.x + 0.65, z: diningTableCenter.z, radius: 0.78, height: 1.0 },
    { x: diningTableCenter.x - 1.62, z: diningTableCenter.z, radius: 0.42, height: 1.1 },
    { x: diningTableCenter.x + 1.62, z: diningTableCenter.z, radius: 0.42, height: 1.1 },
    { x: diningTableCenter.x - 0.62, z: diningTableCenter.z - 1.16, radius: 0.42, height: 1.1 },
    { x: diningTableCenter.x + 0.62, z: diningTableCenter.z - 1.16, radius: 0.42, height: 1.1 }
  );

  // =========================================================================
  // 7. WARM PENDANT DINING LIGHT & KITCHEN LIGHTING
  // =========================================================================
  const pendantCord = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 1.35, 6), darkMetalMat);
  pendantCord.position.set(diningTableCenter.x, 3.85, diningTableCenter.z);
  const pendantShade = new THREE.Mesh(
    new THREE.ConeGeometry(0.46, 0.34, 18, 1, true),
    new THREE.MeshStandardMaterial({
      color: '#f8eedc',
      emissive: '#ffdfa8',
      emissiveIntensity: 0.55,
      side: THREE.DoubleSide,
      roughness: 0.55,
    })
  );
  pendantShade.position.set(diningTableCenter.x, 3.12, diningTableCenter.z);
  group.add(pendantCord, pendantShade);

  const diningLight = new THREE.PointLight('#fff1d4', 2.4, 15, 1.25);
  diningLight.position.set(diningTableCenter.x, 3.0, diningTableCenter.z);
  diningLight.castShadow = !IS_MOBILE;
  group.add(diningLight);

  const kitchenCounterLight = new THREE.PointLight('#fff8eb', 1.5, 10, 1.5);
  kitchenCounterLight.position.set(1.0, 2.05, counterZ + 0.45);
  group.add(kitchenCounterLight);

  let weirdFoodMode = false;

  function setWeirdFoodMode(weird: boolean): void {
    weirdFoodMode = weird;
    weirdStoveGroup.visible = weird;
    weirdTableGroup.visible = weird;
    if (weird) {
      stewTopMat.color.set('#7ee841');
      stewTopMat.emissive.set('#4eb81a');
      stewTopMat.emissiveIntensity = 0.6;
      soupSurfaceMat.color.set('#964be6');
      soupSurfaceMat.emissive.set('#621fb0');
      soupSurfaceMat.emissiveIntensity = 0.55;
      foodFillMats.forEach((f, idx) => {
        const isGreen = idx % 2 === 0;
        f.mat.color.set(isGreen ? '#85ec48' : '#a855f7');
        f.mat.emissive.set(isGreen ? '#46a814' : '#6b21a8');
        f.mat.emissiveIntensity = 0.45;
      });
      steamPuffs.forEach((sp, i) => {
        sp.mat.color.set(i % 2 === 0 ? '#a8ff66' : '#d28eff');
      });
    } else {
      stewTopMat.color.set('#e68c45');
      stewTopMat.emissive.set('#000000');
      stewTopMat.emissiveIntensity = 0;
      soupSurfaceMat.color.set('#f3be5a');
      soupSurfaceMat.emissive.set('#000000');
      soupSurfaceMat.emissiveIntensity = 0;
      foodFillMats.forEach((f) => {
        f.mat.color.set(f.normalColor);
        f.mat.emissive.set('#000000');
        f.mat.emissiveIntensity = 0;
      });
      steamPuffs.forEach((sp) => {
        sp.mat.color.set('#ffffff');
      });
    }
  }

  function updateKitchen(_dt: number, elapsed: number): void {
    for (const sp of steamPuffs) {
      const cycle = (elapsed * (weirdFoodMode ? 0.72 : 0.52) + sp.phase) % 1;
      sp.mesh.position.set(
        sp.ox + Math.sin(elapsed * 2.2 + sp.phase * 6.2) * (weirdFoodMode ? 0.095 : 0.055),
        sp.oy + cycle * (weirdFoodMode ? 0.68 : 0.48),
        sp.oz + Math.cos(elapsed * 1.9 + sp.phase * 5.0) * (weirdFoodMode ? 0.075 : 0.045)
      );
      const scale = (weirdFoodMode ? 0.85 : 0.65) + cycle * (weirdFoodMode ? 1.4 : 1.1);
      sp.mesh.scale.setScalar(scale);
      sp.mat.opacity = Math.sin(cycle * Math.PI) * (weirdFoodMode ? 0.58 : 0.38);
    }
    if (weirdFoodMode) {
      for (const b of weirdStoveBubbles) {
        const pop = 0.75 + Math.abs(Math.sin(elapsed * 4.5 + b.phase)) * 0.55;
        b.mesh.scale.setScalar(pop);
        b.mesh.position.y = 0.015 + Math.abs(Math.sin(elapsed * 3.8 + b.phase)) * 0.05;
      }
      for (const b of weirdTableBubbles) {
        const pop = 0.75 + Math.abs(Math.sin(elapsed * 4.2 + b.phase)) * 0.55;
        b.mesh.scale.setScalar(pop);
        b.mesh.position.y = tableH + 0.195 + Math.abs(Math.sin(elapsed * 3.5 + b.phase)) * 0.045;
      }
      stoveTentacle.rotation.z = 0.2 + Math.sin(elapsed * 3.4) * 0.25;
      tableTentacle.rotation.z = 0.35 + Math.cos(elapsed * 3.1) * 0.22;
    }
  }

  // Standing spot right on the Eiffel Tower mat facing the cooktop & simmering pot
  const kitchenCookSpot = new THREE.Vector3(ovenX + 0.14, 0, counterZ + 0.96);
  const kitchenCookYaw = Math.PI;
  // Clock door interaction spot (left wall door leads to the bathroom!)
  const clockDoorSpot = new THREE.Vector3(doorX + 0.85, 0, doorZ);
  const clockDoorReturnPos = new THREE.Vector3(doorX + 1.05, 0, doorZ);

  group.visible = false;
  return {
    group,
    backWallUpperGroup,
    leftWallDoorGroup,
    colliders,
    diningTableCenter,
    diningSeats,
    kitchenCookSpot,
    kitchenCookYaw,
    clockDoorSpot,
    clockDoorReturnPos,
    setWeirdFoodMode,
    updateKitchen,
  };
}

function createBathroomTileTexture(
  tileColor: string,
  groutColor: string,
  cols = 4,
  rows = 4
): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = tileColor;
  ctx.fillRect(0, 0, size, size);

  ctx.strokeStyle = groutColor;
  ctx.lineWidth = 3;
  const stepX = size / cols;
  const stepY = size / rows;
  for (let x = 0; x <= size; x += stepX) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, size);
    ctx.stroke();
  }
  for (let y = 0; y <= size; y += stepY) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(size, y);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Builds the modern tiled Bathroom behind the Kitchen's clock door,
 * inspired by the user's real bathroom photo (beige ceramic tiles, wide wall mirror & vanity shelf
 * with reed diffuser, towel basket & mini drawers, pedestal sink with pink soap pump & pink laundry basket,
 * wall-hung toilet with flush button, toilet roll & pedal bin, 2-tier cleaning caddy, white bathtub with
 * clear glass shower screen & chrome showerhead, and left-wall heated towel rail with piggy towel & bunny headband!).
 */
function buildBathroomFurniture(
  roomW: number,
  roomD: number,
  roomH: number
): {
  group: THREE.Group;
  backWallGroup: THREE.Group;
  leftWallGroup: THREE.Group;
  rightWallGroup: THREE.Group;
  colliders: CircleCollider[];
  toiletSeatPos: THREE.Vector3;
  toiletStandPos: THREE.Vector3;
  bathSeatPos: THREE.Vector3;
  bathStandPos: THREE.Vector3;
  setShowerRunning: (running: boolean) => void;
  updateBathroom: (dt: number, elapsed: number) => void;
} {
  const group = new THREE.Group();
  const backWallGroup = new THREE.Group();
  const leftWallGroup = new THREE.Group();
  const rightWallGroup = new THREE.Group();
  group.add(backWallGroup, leftWallGroup, rightWallGroup);
  const colliders: CircleCollider[] = [];

  const wallTileTex = createBathroomTileTexture('#c8bdb0', '#b3a798', 4, 4);
  wallTileTex.repeat.set(3.5, 2.0);
  const wallTileMat = new THREE.MeshStandardMaterial({ map: wallTileTex, roughness: 0.36 });

  const floorTileTex = createBathroomTileTexture('#ebe3d7', '#d5cbbe', 4, 4);
  floorTileTex.repeat.set(3.2, 3.0);
  const floorTileMat = new THREE.MeshStandardMaterial({ map: floorTileTex, roughness: 0.45 });

  const porcelainMat = new THREE.MeshStandardMaterial({ color: '#fbfbf9', roughness: 0.22 });
  const chromeMat = new THREE.MeshStandardMaterial({
    color: '#dce2e8',
    roughness: 0.18,
    metalness: 0.85,
  });
  const glassScreenMat = new THREE.MeshStandardMaterial({
    color: '#e4f2f5',
    transparent: true,
    opacity: 0.32,
    roughness: 0.08,
    metalness: 0.1,
    side: THREE.DoubleSide,
  });
  const pinkMat = new THREE.MeshStandardMaterial({ color: '#e6a8b2', roughness: 0.65 });
  const dustyPinkMat = new THREE.MeshStandardMaterial({ color: '#cfa0a6', roughness: 0.78 });
  const woodMat = new THREE.MeshStandardMaterial({ color: '#c4986a', roughness: 0.65 });
  const towelBeigeMat = createFabricMaterial({ color: '#d8c7b4', roughness: 0.92 });
  const blueHeadbandMat = createFabricMaterial({ color: '#9ec4de', roughness: 0.9 });

  const backZ = -roomD / 2;

  // --- 0. Tiled Floor & Tiled Wall Overlays ---
  const tileFloor = new THREE.Mesh(new THREE.PlaneGeometry(roomW - 0.1, roomD - 0.1), floorTileMat);
  tileFloor.rotation.x = -Math.PI / 2;
  tileFloor.position.y = 0.012;
  tileFloor.receiveShadow = true;
  group.add(tileFloor);

  const backTileWall = new THREE.Mesh(new THREE.PlaneGeometry(roomW - 0.1, roomH), wallTileMat);
  backTileWall.position.set(0, roomH / 2, backZ + 0.135);
  backTileWall.receiveShadow = true;
  backWallGroup.add(backTileWall);

  const leftTileWall = new THREE.Mesh(new THREE.PlaneGeometry(roomD - 0.1, roomH), wallTileMat);
  leftTileWall.rotation.y = Math.PI / 2;
  leftTileWall.position.set(-roomW / 2 + 0.135, roomH / 2, 0);
  leftTileWall.receiveShadow = true;
  leftWallGroup.add(leftTileWall);

  const rightTileWall = new THREE.Mesh(new THREE.PlaneGeometry(roomD - 0.1, roomH), wallTileMat);
  rightTileWall.rotation.y = -Math.PI / 2;
  rightTileWall.position.set(roomW / 2 - 0.135, roomH / 2, 0);
  rightTileWall.receiveShadow = true;
  rightWallGroup.add(rightTileWall);

  // --- 1. Wide Wall Mirror & White Vanity Shelf Ledge (Back Wall) ---
  const ledgeW = 5.6;
  const ledgeY = 1.62;
  const ledgeCenterX = -1.6;
  const ledgeZ = backZ + 0.34;

  const ledgeBox = new THREE.Mesh(new THREE.BoxGeometry(ledgeW, 0.08, 0.44), porcelainMat);
  ledgeBox.position.set(ledgeCenterX, ledgeY, ledgeZ);
  ledgeBox.receiveShadow = true;
  backWallGroup.add(ledgeBox);

  const mirrorW = ledgeW - 0.1;
  const mirrorH = 1.95;
  const mirror = new Reflector(new THREE.PlaneGeometry(mirrorW, mirrorH), {
    clipBias: 0.003,
    textureWidth: IS_MOBILE ? 512 : 1024,
    textureHeight: IS_MOBILE ? 256 : 512,
    color: 0xe2e8ec,
    multisample: IS_MOBILE ? 0 : 4,
  });
  mirror.position.set(ledgeCenterX, ledgeY + 1.04, backZ + 0.175);
  backWallGroup.add(mirror);

  // Thin crisp mirror backing & subtle glass rim
  const mirrorRim = new THREE.Mesh(
    new THREE.BoxGeometry(mirrorW + 0.04, mirrorH + 0.04, 0.024),
    chromeMat
  );
  mirrorRim.position.set(ledgeCenterX, ledgeY + 1.04, backZ + 0.155);
  backWallGroup.add(mirrorRim);

  // Vanity shelf items matching the photo:
  // Tabletop wooden mirror on left
  const miniMirrorFrame = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.5, 0.05), woodMat);
  miniMirrorFrame.position.set(-3.85, ledgeY + 0.29, ledgeZ + 0.04);
  miniMirrorFrame.rotation.y = 0.22;
  miniMirrorFrame.rotation.x = -0.14;
  backWallGroup.add(miniMirrorFrame);

  // Skincare bottles & white tissue box
  const bottleColors = ['#f6f2ea', '#e8c47a', '#a9d2c5', '#f2b8c4'];
  bottleColors.forEach((col, i) => {
    const b = new THREE.Mesh(
      new THREE.CylinderGeometry(0.05, 0.055, 0.24 + (i % 2) * 0.08, 10),
      new THREE.MeshStandardMaterial({ color: col, roughness: 0.35 })
    );
    b.position.set(-3.28 + i * 0.18, ledgeY + 0.16 + (i % 2) * 0.04, ledgeZ + 0.02);
    backWallGroup.add(b);
  });
  const tissueBox = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.22, 0.24), porcelainMat);
  tissueBox.position.set(-2.3, ledgeY + 0.15, ledgeZ);
  backWallGroup.add(tissueBox);

  // Reed diffuser with wooden sticks in the center of the ledge!
  const diffBottle = new THREE.Mesh(
    new THREE.CylinderGeometry(0.06, 0.075, 0.18, 10),
    new THREE.MeshStandardMaterial({ color: '#d6c2a8', roughness: 0.3 })
  );
  diffBottle.position.set(-1.35, ledgeY + 0.13, ledgeZ);
  backWallGroup.add(diffBottle);
  for (let i = -2; i <= 2; i++) {
    const reed = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.42, 5), woodMat);
    reed.position.set(-1.35 + i * 0.025, ledgeY + 0.34, ledgeZ);
    reed.rotation.z = -i * 0.16;
    backWallGroup.add(reed);
  }

  // White storage basket filled with folded beige towels
  const towelBasket = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.38, 0.38), porcelainMat);
  towelBasket.position.set(-0.25, ledgeY + 0.23, ledgeZ + 0.02);
  const foldedTowel = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.22, 0.32), towelBeigeMat);
  foldedTowel.position.set(-0.25, ledgeY + 0.44, ledgeZ + 0.02);
  backWallGroup.add(towelBasket, foldedTowel);

  // Stacked white mini plastic drawers on the right end of the ledge
  for (const dy of [0.18, 0.46]) {
    const drawer = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.26, 0.38), porcelainMat);
    drawer.position.set(0.72, ledgeY + dy, ledgeZ + 0.02);
    backWallGroup.add(drawer);
  }

  // --- 2. Pedestal Sink, Pink Soap Pump, Toothbrushes & Pink Laundry Basket ---
  const sinkX = -2.65;
  const sinkZ = backZ + 0.68;

  const sinkPedestal = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.12, 0.66, 14), porcelainMat);
  sinkPedestal.position.set(sinkX, 0.56, sinkZ - 0.1);
  sinkPedestal.castShadow = true;
  const sinkBasin = new THREE.Mesh(new THREE.CylinderGeometry(0.56, 0.36, 0.26, 20), porcelainMat);
  sinkBasin.scale.set(1.18, 1, 0.85);
  sinkBasin.position.set(sinkX, 0.96, sinkZ);
  sinkBasin.castShadow = true;
  sinkBasin.receiveShadow = true;
  const sinkTap = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.038, 0.22, 10), chromeMat);
  sinkTap.position.set(sinkX, 1.18, sinkZ - 0.32);
  const sinkSpout = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.04, 0.18), chromeMat);
  sinkSpout.position.set(sinkX, 1.24, sinkZ - 0.24);
  group.add(sinkPedestal, sinkBasin, sinkTap, sinkSpout);

  // Pink soap dispenser pump on right side of sink
  const pinkSoap = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.06, 0.22, 10), pinkMat);
  pinkSoap.position.set(sinkX + 0.36, 1.18, sinkZ - 0.14);
  group.add(pinkSoap);

  // Pink wall toothbrush holder with 2 toothbrushes on left of sink
  const tbHolder = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.065, 0.16, 10), pinkMat);
  tbHolder.position.set(sinkX - 0.78, 1.38, backZ + 0.24);
  const tb1 = new THREE.Mesh(
    new THREE.CylinderGeometry(0.012, 0.012, 0.24, 6),
    new THREE.MeshStandardMaterial({ color: '#4c8ed8', roughness: 0.4 })
  );
  tb1.position.set(sinkX - 0.82, 1.26, backZ + 0.24);
  const tb2 = new THREE.Mesh(
    new THREE.CylinderGeometry(0.012, 0.012, 0.24, 6),
    new THREE.MeshStandardMaterial({ color: '#f282a8', roughness: 0.4 })
  );
  tb2.position.set(sinkX - 0.74, 1.26, backZ + 0.24);
  backWallGroup.add(tbHolder, tb1, tb2);

  // Dusty-pink laundry basket underneath the sink!
  const laundryBasket = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.52, 0.56), dustyPinkMat);
  laundryBasket.position.set(sinkX, 0.26, sinkZ + 0.08);
  laundryBasket.castShadow = true;
  const laundryClothes = new THREE.Mesh(
    new THREE.SphereGeometry(0.28, 10, 8),
    new THREE.MeshStandardMaterial({ color: '#d2c8e2', roughness: 0.9 })
  );
  laundryClothes.scale.set(1.2, 0.55, 0.85);
  laundryClothes.position.set(sinkX, 0.5, sinkZ + 0.08);
  group.add(laundryBasket, laundryClothes);

  // --- 3. Chrome Toilet Roll Holder & Small White Pedal Bin ---
  const binX = -1.72;
  const pedalBin = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.16, 0.4, 14), porcelainMat);
  pedalBin.position.set(binX, 0.2, backZ + 0.45);
  pedalBin.castShadow = true;
  const binPedal = new THREE.Mesh(
    new THREE.BoxGeometry(0.08, 0.04, 0.08),
    new THREE.MeshStandardMaterial({ color: '#222428', roughness: 0.5 })
  );
  binPedal.position.set(binX, 0.03, backZ + 0.64);
  const tpBar = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.03, 0.12), chromeMat);
  tpBar.position.set(binX, 0.86, backZ + 0.22);
  const tpRoll = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.085, 0.18, 12), porcelainMat);
  tpRoll.rotation.z = Math.PI / 2;
  tpRoll.position.set(binX, 0.76, backZ + 0.26);
  group.add(pedalBin, binPedal);
  backWallGroup.add(tpBar, tpRoll);

  // --- 4. Wall-Hung White Ceramic Toilet & Chrome Flush Button ---
  const toiletX = -0.82;
  const toiletZ = backZ + 0.66;

  const toiletBase = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.18, 0.44, 16), porcelainMat);
  toiletBase.position.set(toiletX, 0.36, toiletZ);
  toiletBase.castShadow = true;
  const toiletRim = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.28, 0.12, 18), porcelainMat);
  toiletRim.scale.set(0.95, 1, 1.2);
  toiletRim.position.set(toiletX, 0.58, toiletZ + 0.06);
  toiletRim.castShadow = true;
  const toiletSeat = new THREE.Mesh(new THREE.TorusGeometry(0.25, 0.052, 10, 20), porcelainMat);
  toiletSeat.rotation.x = Math.PI / 2;
  toiletSeat.scale.set(0.92, 1.15, 1);
  toiletSeat.position.set(toiletX, 0.65, toiletZ + 0.06);
  // Raised white toilet lid against the back wall
  const toiletLid = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.04, 18), porcelainMat);
  toiletLid.rotation.x = Math.PI / 2 - 0.1;
  toiletLid.scale.set(0.95, 1, 1.15);
  toiletLid.position.set(toiletX, 0.96, toiletZ - 0.26);
  // Chrome round flush button on tiled wall above-right
  const flushBtn = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.075, 0.03, 14), chromeMat);
  flushBtn.rotation.x = Math.PI / 2;
  flushBtn.position.set(toiletX + 0.85, 1.25, backZ + 0.16);
  group.add(toiletBase, toiletRim, toiletSeat, toiletLid);
  backWallGroup.add(flushBtn);

  // --- 5. 2-Tier Chrome Rolling Cleaning Caddy (between Toilet & Bathtub) ---
  const caddyX = 0.25;
  const caddyZ = backZ + 0.64;
  const caddy = new THREE.Group();
  caddy.position.set(caddyX, 0, caddyZ);
  for (const cx of [-0.32, 0.32]) {
    for (const cz of [-0.22, 0.22]) {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.78, 6), chromeMat);
      leg.position.set(cx, 0.4, cz);
      caddy.add(leg);
    }
  }
  for (const cy of [0.16, 0.56]) {
    const tray = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.04, 0.46), chromeMat);
    tray.position.y = cy;
    caddy.add(tray);
  }
  const sprayColors = ['#2e85d4', '#e86828', '#44a862', '#f4f4f2', '#e8c448'];
  sprayColors.forEach((col, i) => {
    const row = i < 3 ? 0.72 : 0.32;
    const xPos = i < 3 ? -0.2 + i * 0.2 : -0.12 + (i - 3) * 0.24;
    const bottle = new THREE.Mesh(
      new THREE.CylinderGeometry(0.055, 0.062, 0.28, 8),
      new THREE.MeshStandardMaterial({ color: col, roughness: 0.4 })
    );
    bottle.position.set(xPos, row, 0);
    caddy.add(bottle);
  });
  group.add(caddy);

  // --- 6. Built-in White Bathtub, Glass Shower Screen & Chrome Showerhead (Right Side) ---
  const tubW = 2.45;
  const tubL = 4.25;
  const tubH = 0.76;
  const tubX = roomW / 2 - tubW / 2 - 0.16;
  const tubZ = backZ + tubL / 2 + 0.18;

  // Bathtub outer walls & recessed floor
  const tubFrontWall = new THREE.Mesh(new THREE.BoxGeometry(0.18, tubH, tubL), porcelainMat);
  tubFrontWall.position.set(tubX - tubW / 2 + 0.09, tubH / 2, tubZ);
  tubFrontWall.castShadow = true;
  tubFrontWall.receiveShadow = true;

  const tubBackRim = new THREE.Mesh(new THREE.BoxGeometry(tubW, tubH, 0.22), porcelainMat);
  tubBackRim.position.set(tubX, tubH / 2, tubZ - tubL / 2 + 0.11);
  const tubFootRim = new THREE.Mesh(new THREE.BoxGeometry(tubW, tubH, 0.22), porcelainMat);
  tubFootRim.position.set(tubX, tubH / 2, tubZ + tubL / 2 - 0.11);
  const tubRightRim = new THREE.Mesh(new THREE.BoxGeometry(0.18, tubH, tubL), porcelainMat);
  tubRightRim.position.set(tubX + tubW / 2 - 0.09, tubH / 2, tubZ);
  const tubFloor = new THREE.Mesh(new THREE.BoxGeometry(tubW - 0.2, 0.18, tubL - 0.2), porcelainMat);
  tubFloor.position.set(tubX, 0.09, tubZ);

  // Warm inviting bathwater surface!
  const bathWater = new THREE.Mesh(
    new THREE.PlaneGeometry(tubW - 0.34, tubL - 0.38),
    new THREE.MeshStandardMaterial({
      color: '#bfeaf2',
      transparent: true,
      opacity: 0.68,
      roughness: 0.14,
    })
  );
  bathWater.rotation.x = -Math.PI / 2;
  bathWater.position.set(tubX, 0.58, tubZ);
  group.add(tubFrontWall, tubBackRim, tubFootRim, tubRightRim, tubFloor, bathWater);

  // Floating bubbly foam puffs on & above the bathwater!
  const bubbles: Array<{ mesh: THREE.Mesh; bx: number; by: number; bz: number; phase: number; r: number }> = [];
  const bubbleMat = new THREE.MeshStandardMaterial({
    color: '#ffffff',
    transparent: true,
    opacity: 0.72,
    roughness: 0.12,
  });
  for (let i = 0; i < 14; i++) {
    const r = 0.06 + (i % 4) * 0.025;
    const bMesh = new THREE.Mesh(new THREE.SphereGeometry(r, 10, 8), bubbleMat);
    const bx = tubX + ((i * 0.37) % 1.4) - 0.7;
    const bz = tubZ + ((i * 0.73) % 2.6) - 1.3;
    const by = 0.62;
    bMesh.position.set(bx, by, bz);
    group.add(bMesh);
    bubbles.push({ mesh: bMesh, bx, by, bz, phase: i * 0.7, r });
  }

  // Clear Glass Shower Screen with Chrome Frame along the front-north half of the tub
  const screenL = 2.1;
  const screenH = 2.15;
  const screenZ = tubZ - tubL / 2 + screenL / 2 + 0.08;
  const screenX = tubX - tubW / 2 + 0.1;
  const glassPane = new THREE.Mesh(new THREE.BoxGeometry(0.035, screenH, screenL), glassScreenMat);
  glassPane.position.set(screenX, tubH + screenH / 2, screenZ);
  const screenHinge = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, screenH + 0.04, 10), chromeMat);
  screenHinge.position.set(screenX, tubH + screenH / 2, tubZ - tubL / 2 + 0.1);
  group.add(glassPane, screenHinge);

  // Chrome Shower Slide Rail, Handheld Showerhead & Hanging Shampoo Caddy on Back Wall above Tub
  const showerRail = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 1.35, 8), chromeMat);
  showerRail.position.set(tubX - 0.15, 2.25, backZ + 0.24);
  const showerHead = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.045, 0.16, 12), chromeMat);
  showerHead.rotation.x = Math.PI * 0.32;
  showerHead.position.set(tubX - 0.15, 2.75, backZ + 0.36);
  const shampooCaddy = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.14, 0.22), chromeMat);
  shampooCaddy.position.set(tubX - 0.15, 1.82, backZ + 0.28);
  const purpleShampoo = new THREE.Mesh(
    new THREE.CylinderGeometry(0.055, 0.06, 0.28, 10),
    new THREE.MeshStandardMaterial({ color: '#785ca8', roughness: 0.35 })
  );
  purpleShampoo.position.set(tubX - 0.28, 1.98, backZ + 0.28);
  const whiteShampoo = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.06, 0.26, 10), porcelainMat);
  whiteShampoo.position.set(tubX - 0.02, 1.97, backZ + 0.28);
  backWallGroup.add(showerRail, showerHead, shampooCaddy, purpleShampoo, whiteShampoo);

  // Cute bath bucket tucked near the foot of the tub
  const bathBucket = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.17, 0.26, 14), porcelainMat);
  bathBucket.position.set(tubX + 0.2, 0.24, tubZ + tubL / 2 - 0.5);
  group.add(bathBucket);

  // Cute bobbing yellow rubber ducky on the bathwater!
  const duckyGroup = new THREE.Group();
  const duckYellowMat = new THREE.MeshStandardMaterial({ color: '#ffd43b', roughness: 0.35 });
  const duckBeakMat = new THREE.MeshStandardMaterial({ color: '#ff7b29', roughness: 0.45 });
  const duckBody = new THREE.Mesh(new THREE.SphereGeometry(0.11, 12, 10), duckYellowMat);
  duckBody.scale.set(1.0, 0.78, 1.25);
  const duckHead = new THREE.Mesh(new THREE.SphereGeometry(0.072, 12, 10), duckYellowMat);
  duckHead.position.set(0, 0.095, 0.085);
  const duckBeak = new THREE.Mesh(new THREE.ConeGeometry(0.032, 0.06, 8), duckBeakMat);
  duckBeak.rotation.x = Math.PI / 2;
  duckBeak.position.set(0, 0.09, 0.155);
  duckyGroup.add(duckBody, duckHead, duckBeak);
  duckyGroup.position.set(tubX - 0.45, 0.61, tubZ + 0.95);
  duckyGroup.rotation.y = 0.6;
  group.add(duckyGroup);

  // Animated Shower Water Spray Streams from the chrome showerhead down into the tub!
  const showerSprayGroup = new THREE.Group();
  showerSprayGroup.visible = false;
  const sprayOriginX = tubX - 0.15;
  const sprayOriginY = 2.66;
  const sprayOriginZ = backZ + 0.42;
  const dropletGeo = new THREE.CylinderGeometry(0.009, 0.009, 0.24, 5);
  const showerDrops: Array<{
    mesh: THREE.Mesh;
    mat: THREE.MeshBasicMaterial;
    phase: number;
    dx: number;
    dz: number;
  }> = [];
  for (let i = 0; i < 22; i++) {
    const ang = (i / 22) * Math.PI * 2 + (i % 3) * 0.4;
    const spread = 0.08 + (i % 4) * 0.09;
    const dMat = new THREE.MeshBasicMaterial({
      color: '#cceeff',
      transparent: true,
      opacity: 0.62,
      depthWrite: false,
    });
    const dMesh = new THREE.Mesh(dropletGeo, dMat);
    showerSprayGroup.add(dMesh);
    showerDrops.push({
      mesh: dMesh,
      mat: dMat,
      phase: (i * 0.17) % 1,
      dx: Math.cos(ang) * spread,
      dz: Math.sin(ang) * spread + 0.65,
    });
  }
  // Expanding water splash ring on the bathwater surface under the shower
  const splashRingMat = new THREE.MeshBasicMaterial({
    color: '#e8f9ff',
    transparent: true,
    opacity: 0.55,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  const splashRing = new THREE.Mesh(new THREE.RingGeometry(0.18, 0.26, 20), splashRingMat);
  splashRing.rotation.x = -Math.PI / 2;
  splashRing.position.set(sprayOriginX, 0.6, sprayOriginZ + 0.62);
  showerSprayGroup.add(splashRing);
  group.add(showerSprayGroup);

  let showerRunning = false;
  function setShowerRunning(running: boolean): void {
    showerRunning = running;
    showerSprayGroup.visible = running;
  }

  // --- 7. Left-Wall Chrome Heated Towel Rail with Piggy Towel, Bunny-Ear Headband & Tote Bag! ---
  const railX = -roomW / 2 + 0.22;
  const railZ = -0.6;
  for (const rz of [-0.62, 0.62]) {
    const vBar = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 1.65, 8), chromeMat);
    vBar.position.set(railX, 1.55, railZ + rz);
    leftWallGroup.add(vBar);
  }
  for (let i = 0; i < 6; i++) {
    const hBar = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 1.24, 8), chromeMat);
    hBar.rotation.x = Math.PI / 2;
    hBar.position.set(railX, 0.92 + i * 0.24, railZ);
    leftWallGroup.add(hBar);
  }

  // Cute pink piggy hand towel hanging from the heated rail
  const piggyTowel = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.56, 0.34), pinkMat);
  piggyTowel.position.set(railX + 0.06, 1.48, railZ - 0.28);
  const piggySnout = new THREE.Mesh(
    new THREE.CylinderGeometry(0.05, 0.05, 0.04, 10),
    new THREE.MeshStandardMaterial({ color: '#f28ca0', roughness: 0.6 })
  );
  piggySnout.rotation.z = Math.PI / 2;
  piggySnout.position.set(railX + 0.1, 1.58, railZ - 0.28);
  leftWallGroup.add(piggyTowel, piggySnout);

  // Fluffy blue bunny-ear spa headband hanging on the rail (matching photo!)
  const headbandRing = new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.045, 8, 16), blueHeadbandMat);
  headbandRing.rotation.y = Math.PI / 2;
  headbandRing.position.set(railX + 0.08, 1.92, railZ - 0.22);
  for (const ez of [-0.08, 0.08]) {
    const hbEar = new THREE.Mesh(new THREE.CapsuleGeometry(0.032, 0.14, 4, 6), blueHeadbandMat);
    hbEar.position.set(railX + 0.1, 2.08, railZ - 0.22 + ez);
    hbEar.rotation.x = ez * 2.4;
    leftWallGroup.add(hbEar);
  }
  leftWallGroup.add(headbandRing);

  // Patterned peach tote bag hanging from the lower left rail
  const toteBag = new THREE.Mesh(
    new THREE.BoxGeometry(0.14, 0.58, 0.48),
    createFabricMaterial({ color: '#f2c8b0', roughness: 0.85 })
  );
  toteBag.position.set(railX + 0.12, 0.62, railZ + 0.34);
  leftWallGroup.add(toteBag);

  // --- Warm Bright Bathroom Ceiling Spotlights ---
  const bathLight = new THREE.PointLight('#fff8ec', 2.5, 15, 1.25);
  bathLight.position.set(-0.6, 3.85, -1.2);
  bathLight.castShadow = !IS_MOBILE;
  const tubLight = new THREE.PointLight('#f2fbff', 1.4, 10, 1.4);
  tubLight.position.set(tubX, 3.6, tubZ);
  group.add(bathLight, tubLight);

  // Colliders
  colliders.push(
    { x: sinkX, z: sinkZ, radius: 0.62, height: 1.3 },
    { x: binX, z: backZ + 0.45, radius: 0.28, height: 0.6 },
    { x: toiletX, z: toiletZ, radius: 0.46, height: 1.0 },
    { x: caddyX, z: caddyZ, radius: 0.42, height: 0.9 },
    { x: tubX, z: tubZ - 1.3, radius: 1.25, height: 1.0 },
    { x: tubX, z: tubZ, radius: 1.25, height: 1.0 },
    { x: tubX, z: tubZ + 1.3, radius: 1.25, height: 1.0 }
  );

  // Interactive spots: sitting on the toilet & soaking in the bubbly bathtub!
  const toiletSeatPos = new THREE.Vector3(toiletX, 0.68, toiletZ + 0.08);
  const toiletStandPos = new THREE.Vector3(toiletX, 0, toiletZ + 1.15);
  const bathSeatPos = new THREE.Vector3(tubX, 0.48, tubZ + 0.15);
  const bathStandPos = new THREE.Vector3(tubX - tubW / 2 - 0.82, 0, tubZ + 0.55);

  function updateBathroom(_dt: number, elapsed: number): void {
    duckyGroup.position.y = 0.605 + Math.sin(elapsed * 2.6) * 0.018;
    duckyGroup.rotation.z = Math.sin(elapsed * 2.1) * 0.12;
    duckyGroup.rotation.y = 0.6 + Math.sin(elapsed * 0.85) * 0.25;

    for (const b of bubbles) {
      const bob = Math.sin(elapsed * 2.2 + b.phase) * 0.03;
      const floatUp = ((elapsed * (showerRunning ? 0.45 : 0.28) + b.phase) % 1);
      if (b.phase % 2.1 < 0.7) {
        // Rising floating soap bubbles above the tub
        b.mesh.position.set(
          b.bx + Math.sin(elapsed * 1.8 + b.phase) * 0.08,
          0.64 + floatUp * (showerRunning ? 1.25 : 0.95),
          b.bz + Math.cos(elapsed * 1.5 + b.phase) * 0.06
        );
        b.mesh.scale.setScalar(0.6 + Math.sin(floatUp * Math.PI) * 0.65);
      } else {
        // Bobbing foam clusters on the water surface
        b.mesh.position.set(b.bx, b.by + bob, b.bz);
      }
    }

    if (showerRunning) {
      for (const d of showerDrops) {
        const t = (elapsed * 2.1 + d.phase) % 1;
        const x = sprayOriginX + d.dx * t;
        const y = THREE.MathUtils.lerp(sprayOriginY, 0.62, t);
        const z = sprayOriginZ + d.dz * t;
        d.mesh.position.set(x, y, z);
        d.mesh.rotation.x = 0.28;
        d.mat.opacity = Math.sin(t * Math.PI) * 0.68;
      }
      const ripple = (elapsed * 2.4) % 1;
      splashRing.scale.setScalar(0.7 + ripple * 1.65);
      splashRingMat.opacity = (1 - ripple) * 0.62;
    }
  }

  group.visible = false;
  return {
    group,
    backWallGroup,
    leftWallGroup,
    rightWallGroup,
    colliders,
    toiletSeatPos,
    toiletStandPos,
    bathSeatPos,
    bathStandPos,
    setShowerRunning,
    updateBathroom,
  };
}

function createTreadmillBeltTexture(): THREE.CanvasTexture {
  const w = 128;
  const h = 256;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;

  // Matte dark rubber belt surface
  ctx.fillStyle = '#252830';
  ctx.fillRect(0, 0, w, h);

  // Subtle horizontal grip tread lines
  for (let y = 0; y < h; y += 16) {
    ctx.fillStyle = 'rgba(255, 255, 255, 0.06)';
    ctx.fillRect(6, y, w - 12, 2);
    ctx.fillStyle = 'rgba(0, 0, 0, 0.28)';
    ctx.fillRect(6, y + 2, w - 12, 2);
  }

  // Side alignment stripes
  ctx.fillStyle = 'rgba(223, 126, 120, 0.55)';
  ctx.fillRect(8, 0, 4, h);
  ctx.fillRect(w - 12, 0, 4, h);

  // Repeating center pace chevrons so belt motion is immediately clear
  ctx.strokeStyle = 'rgba(255, 245, 236, 0.32)';
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  for (const cy of [64, 192]) {
    ctx.beginPath();
    ctx.moveTo(w * 0.34, cy + 14);
    ctx.lineTo(w * 0.5, cy - 8);
    ctx.lineTo(w * 0.66, cy + 14);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(1, 2.4);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

interface TreadmillScreenController {
  texture: THREE.CanvasTexture;
  drawStandby: () => void;
  drawRunning: (runTime: number, elapsed: number) => void;
}

function createTreadmillScreenController(): TreadmillScreenController {
  const w = 256;
  const h = 112;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;

  function drawStandby(): void {
    ctx.fillStyle = '#121822';
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#df7e78';
    ctx.lineWidth = 3;
    ctx.strokeRect(5, 5, w - 10, h - 10);

    ctx.fillStyle = '#6fe3c1';
    ctx.font = 'bold 24px "Segoe UI", monospace';
    ctx.textAlign = 'center';
    ctx.fillText('READY', w / 2, 48);

    ctx.fillStyle = '#9aa8bd';
    ctx.font = '15px "Segoe UI", monospace';
    ctx.fillText('0.0 km/h   00:00', w / 2, 82);
    texture.needsUpdate = true;
  }

  function drawRunning(runTime: number, elapsed: number): void {
    ctx.fillStyle = '#0f1722';
    ctx.fillRect(0, 0, w, h);

    ctx.strokeStyle = '#5ee8b7';
    ctx.lineWidth = 3;
    ctx.strokeRect(4, 4, w - 8, h - 8);

    const mins = Math.floor(runTime / 60);
    const secs = Math.floor(runTime % 60);
    const timeStr = `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
    const speed = (8.6 + Math.sin(elapsed * 0.9) * 0.3).toFixed(1);
    const kcal = Math.floor(runTime * 0.28 + 1);

    ctx.textAlign = 'left';
    ctx.fillStyle = '#5ee8b7';
    ctx.font = 'bold 30px "Segoe UI", monospace';
    ctx.fillText(`${speed}`, 16, 46);
    ctx.font = 'bold 13px "Segoe UI", sans-serif';
    ctx.fillStyle = '#9be8cf';
    ctx.fillText('km/h', 78, 44);

    ctx.textAlign = 'right';
    ctx.fillStyle = '#ffd57a';
    ctx.font = 'bold 22px "Segoe UI", monospace';
    ctx.fillText(timeStr, w - 16, 44);

    // Bottom metrics bar
    ctx.fillStyle = 'rgba(255, 255, 255, 0.08)';
    ctx.fillRect(12, 60, w - 24, 38);

    ctx.textAlign = 'left';
    ctx.fillStyle = '#ff8b84';
    ctx.font = 'bold 15px "Segoe UI", monospace';
    ctx.fillText(`♥ ${136 + Math.round(Math.sin(elapsed * 4.5) * 4)}`, 20, 84);

    ctx.textAlign = 'right';
    ctx.fillStyle = '#9ad0ff';
    ctx.fillText(`${kcal} kcal`, w - 20, 84);

    // Animated pace progress dots in the middle
    const activeDot = Math.floor(elapsed * 5) % 4;
    for (let i = 0; i < 4; i++) {
      ctx.fillStyle = i === activeDot ? '#5ee8b7' : 'rgba(94, 232, 183, 0.25)';
      ctx.beginPath();
      ctx.arc(108 + i * 13, 79, 3.5, 0, Math.PI * 2);
      ctx.fill();
    }

    texture.needsUpdate = true;
  }

  drawStandby();
  return { texture, drawStandby, drawRunning };
}

/**
 * Builds a sleek home treadmill tucked into the back-right corner of the red-roofed bedroom cottage.
 */
function buildBedroomTreadmill(): {
  group: THREE.Group;
  colliders: CircleCollider[];
  treadmillSpot: THREE.Vector3;
  treadmillRunPos: THREE.Vector3;
  treadmillRunYaw: number;
  setRunning: (running: boolean) => void;
  isRunning: () => boolean;
  setSpeedMultiplier: (mult: number) => void;
  update: (dt: number, elapsed: number) => void;
} {
  const group = new THREE.Group();
  const baseX = 3.28;
  const baseZ = -2.82;
  group.position.set(baseX, 0, baseZ);

  const matRubberMat = new THREE.MeshStandardMaterial({ color: '#2b2e36', roughness: 0.94 });
  const frameDarkMat = new THREE.MeshStandardMaterial({
    color: '#2d313a',
    roughness: 0.42,
    metalness: 0.45,
  });
  const silverMat = new THREE.MeshStandardMaterial({
    color: '#cfd6de',
    roughness: 0.28,
    metalness: 0.72,
  });
  const accentCoralMat = new THREE.MeshStandardMaterial({
    color: '#df7e78',
    roughness: 0.4,
    metalness: 0.22,
  });
  const foamGripMat = new THREE.MeshStandardMaterial({ color: '#1f2228', roughness: 0.88 });
  const redKeyMat = new THREE.MeshStandardMaterial({
    color: '#e5484d',
    emissive: '#6e1619',
    emissiveIntensity: 0.35,
    roughness: 0.35,
  });
  const greenBtnMat = new THREE.MeshStandardMaterial({
    color: '#46c98b',
    emissive: '#1a5c3c',
    emissiveIntensity: 0.4,
    roughness: 0.35,
  });

  // Protective floor mat under the treadmill
  const floorMat = new THREE.Mesh(new THREE.BoxGeometry(1.24, 0.02, 2.22), matRubberMat);
  floorMat.position.set(0, 0.01, 0);
  floorMat.receiveShadow = true;
  group.add(floorMat);

  // Main deck chassis
  const deckBase = new THREE.Mesh(new THREE.BoxGeometry(0.96, 0.13, 1.88), frameDarkMat);
  deckBase.position.set(0, 0.095, 0.02);
  deckBase.castShadow = true;
  deckBase.receiveShadow = true;
  group.add(deckBase);

  // Side foot rails (silver) + coral-red accent trim matching the red cottage roof
  for (const side of [-1, 1]) {
    const footRail = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.03, 1.56), silverMat);
    footRail.position.set(side * 0.41, 0.165, 0.15);
    footRail.receiveShadow = true;
    group.add(footRail);

    const sideAccent = new THREE.Mesh(new THREE.BoxGeometry(0.025, 0.05, 1.62), accentCoralMat);
    sideAccent.position.set(side * 0.485, 0.1, 0.12);
    group.add(sideAccent);
  }

  // Moving running belt
  const beltTex = createTreadmillBeltTexture();
  const beltMat = new THREE.MeshStandardMaterial({
    map: beltTex,
    roughness: 0.86,
  });
  const beltMesh = new THREE.Mesh(new THREE.PlaneGeometry(0.68, 1.56), beltMat);
  beltMesh.rotation.x = -Math.PI / 2;
  beltMesh.position.set(0, 0.164, 0.15);
  beltMesh.receiveShadow = true;
  group.add(beltMesh);

  // Rear roller & rubber end caps
  const rearRoller = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.72, 14), frameDarkMat);
  rearRoller.rotation.z = Math.PI / 2;
  rearRoller.position.set(0, 0.1, 0.95);
  rearRoller.castShadow = true;
  group.add(rearRoller);

  // Front motor hood (at -Z end, facing the back wall/window)
  const motorHood = new THREE.Mesh(new THREE.BoxGeometry(0.94, 0.22, 0.44), frameDarkMat);
  motorHood.position.set(0, 0.19, -0.76);
  motorHood.castShadow = true;
  motorHood.receiveShadow = true;
  group.add(motorHood);

  const motorAccent = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.028, 0.08), accentCoralMat);
  motorAccent.position.set(0, 0.305, -0.68);
  group.add(motorAccent);

  // Dual upright support columns + side handrails with pulse grips
  for (const side of [-1, 1]) {
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.075, 1.18, 0.095), frameDarkMat);
    post.position.set(side * 0.44, 0.73, -0.67);
    post.rotation.x = 0.14;
    post.castShadow = true;
    group.add(post);

    const postTrim = new THREE.Mesh(new THREE.BoxGeometry(0.082, 0.82, 0.024), silverMat);
    postTrim.position.set(side * 0.44, 0.74, -0.62);
    postTrim.rotation.x = 0.14;
    group.add(postTrim);

    // Side handrail extending back toward runner
    const rail = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.56, 10), foamGripMat);
    rail.rotation.x = Math.PI / 2 + 0.12;
    rail.position.set(side * 0.44, 1.07, -0.34);
    rail.castShadow = true;
    group.add(rail);

    const pulseSensor = new THREE.Mesh(new THREE.CylinderGeometry(0.031, 0.031, 0.14, 10), silverMat);
    pulseSensor.rotation.x = Math.PI / 2 + 0.12;
    pulseSensor.position.set(side * 0.44, 1.05, -0.18);
    group.add(pulseSensor);
  }

  // Tilted console bridge facing the runner (+Z)
  const consoleGroup = new THREE.Group();
  consoleGroup.position.set(0, 1.28, -0.56);
  consoleGroup.rotation.x = -0.52;
  group.add(consoleGroup);

  const consoleBody = new THREE.Mesh(new THREE.BoxGeometry(0.98, 0.34, 0.12), frameDarkMat);
  consoleBody.castShadow = true;
  consoleGroup.add(consoleBody);

  // Glowing LED screen on the console face (+Z in console local)
  const screenController = createTreadmillScreenController();
  const screenMat = new THREE.MeshStandardMaterial({
    map: screenController.texture,
    emissive: new THREE.Color('#ffffff'),
    emissiveMap: screenController.texture,
    emissiveIntensity: 0.32,
    roughness: 0.22,
  });
  const screenMesh = new THREE.Mesh(new THREE.PlaneGeometry(0.56, 0.24), screenMat);
  screenMesh.position.set(0, 0.02, 0.064);
  consoleGroup.add(screenMesh);

  // Quick start / stop buttons & red safety key
  const startBtn = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.038, 0.022), greenBtnMat);
  startBtn.position.set(-0.36, -0.06, 0.065);
  consoleGroup.add(startBtn);

  const stopBtn = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.038, 0.022), redKeyMat);
  stopBtn.position.set(0.36, -0.06, 0.065);
  consoleGroup.add(stopBtn);

  const safetyKey = new THREE.Mesh(new THREE.BoxGeometry(0.065, 0.045, 0.028), redKeyMat);
  safetyKey.position.set(0, -0.13, 0.068);
  consoleGroup.add(safetyKey);

  // Cute pastel mint water bottle tucked into the right-side console bottle holder
  const holder = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.05, 0.12, 12), frameDarkMat);
  holder.position.set(0.37, 0.05, 0.08);
  holder.rotation.x = 0.52;
  consoleGroup.add(holder);

  const bottle = new THREE.Mesh(
    new THREE.CylinderGeometry(0.042, 0.042, 0.22, 12),
    new THREE.MeshStandardMaterial({ color: '#9de0cf', roughness: 0.32 })
  );
  bottle.position.set(0.37, 0.14, 0.13);
  bottle.rotation.x = 0.52;
  consoleGroup.add(bottle);

  const bottleCap = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.032, 0.04, 10), accentCoralMat);
  bottleCap.position.set(0.37, 0.24, 0.19);
  bottleCap.rotation.x = 0.52;
  consoleGroup.add(bottleCap);

  const colliders: CircleCollider[] = [
    { x: baseX, z: baseZ - 0.52, radius: 0.56, height: 1.5 },
    { x: baseX, z: baseZ + 0.42, radius: 0.54, height: 0.45 },
  ];

  // Approach spot just behind-left of the belt, and running spot centered on the belt facing -Z (console)
  const treadmillSpot = new THREE.Vector3(baseX - 0.12, 0, baseZ + 1.32);
  const treadmillRunPos = new THREE.Vector3(baseX, 0.165, baseZ + 0.2);
  const treadmillRunYaw = Math.PI;

  let running = false;
  let speedMultiplier = 1.0;
  let runTime = 0;
  let screenAccum = 0;

  function setSpeedMultiplier(mult: number): void {
    speedMultiplier = THREE.MathUtils.clamp(mult, 0.5, 5.0);
  }

  function setRunning(next: boolean): void {
    if (running === next) return;
    running = next;
    screenMat.emissiveIntensity = running ? 0.72 : 0.32;
    if (!running) {
      speedMultiplier = 1.0;
      runTime = 0;
      screenAccum = 0;
      screenController.drawStandby();
    } else {
      screenController.drawRunning(0, 0);
    }
  }

  function update(dt: number, elapsed: number): void {
    if (!running) return;
    runTime += dt;
    // Scroll running belt backward (+Z direction relative to runner facing -Z)
    beltTex.offset.y = (beltTex.offset.y + dt * 1.95 * speedMultiplier) % 1;
    screenAccum += dt;
    if (screenAccum >= 0.2) {
      screenAccum = 0;
      screenController.drawRunning(runTime, elapsed);
    }
  }

  return {
    group,
    colliders,
    treadmillSpot,
    treadmillRunPos,
    treadmillRunYaw,
    setRunning,
    isRunning: () => running,
    setSpeedMultiplier,
    update,
  };
}

/**
 * Builds a warm, cozy 3D cottage interior supporting:
 * - 'bedroom': wooden-slatted bed, corner treadmill, nightstand & bedside lamp, bookshelf, cozy window
 * - 'living': sofa, flat-screen TV + cabinet, light-wood coffee table, colorful diamond rug & large window
 * - 'empty': open room with colorful diamond rug & cozy window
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
    map: getBedDuvetTexture(WEST_COTTAGE_BED_STYLE),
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

  // --- Standard Bedroom/Empty Decor Group ---
  const standardDecorGroup = new THREE.Group();
  root.add(standardDecorGroup);

  // Colorful pastel diamond rug on the wooden floor
  const rug = new THREE.Mesh(
    new THREE.PlaneGeometry(4.2, 3.0),
    new THREE.MeshStandardMaterial({ map: createRugTexture(), roughness: 0.95 })
  );
  rug.rotation.x = -Math.PI / 2;
  rug.position.set(0.3, 0.015, 0.9);
  rug.receiveShadow = true;
  standardDecorGroup.add(rug);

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
  standardDecorGroup.add(stand);

  const lampBase = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.16, 0.28, 12), darkWoodMat);
  lampBase.position.set(0.55, 1.02, -3.25);
  standardDecorGroup.add(lampBase);

  const shadeMat = new THREE.MeshStandardMaterial({
    color: '#fff3cf',
    emissive: '#ffcf78',
    emissiveIntensity: 0.9,
    roughness: 0.6,
  });
  const lampShade = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.28, 0.32, 16), shadeMat);
  lampShade.position.set(0.55, 1.32, -3.25);
  standardDecorGroup.add(lampShade);

  const lampLight = new THREE.PointLight('#ffd28a', 2.4, 14, 1.4);
  lampLight.position.set(0.55, 1.65, -3.0);
  lampLight.castShadow = !IS_MOBILE;
  standardDecorGroup.add(lampLight);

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
  standardDecorGroup.add(winFrame, winGlass);

  // --- Cute Wooden Bookshelf on Right Wall ---
  const shelf = new THREE.Mesh(new THREE.BoxGeometry(0.55, 2.1, 1.65), woodMat);
  shelf.position.set(roomW / 2 - 0.42, 1.05, -0.5);
  shelf.castShadow = true;
  shelf.receiveShadow = true;
  standardDecorGroup.add(shelf);

  // --- Corner Home Treadmill (back-right corner of the red-roofed bedroom cottage!) ---
  const bedroomTreadmill = buildBedroomTreadmill();
  root.add(bedroomTreadmill.group);

  // --- Living Room Set (Sofa, TV + Cabinet, Coffee Table, Diamond Rug, Large Window) ---
  const livingRoom = buildLivingRoomFurniture(roomD);
  root.add(livingRoom.group);

  // --- Open Kitchen & Dining Room Set (Pond-side Cottage) ---
  const kitchenRoom = buildKitchenDiningFurniture(roomW, roomD);
  root.add(kitchenRoom.group);

  // --- Modern Tiled Bathroom behind the Kitchen's Clock Door ---
  const bathroomRoom = buildBathroomFurniture(roomW, roomD, roomH);
  root.add(bathroomRoom.group);

  // --- Front Exit Door Mat & Door Frame (South side) ---
  const doorMatW = 1.6;
  const doorMatD = 0.9;
  const doorPos = new THREE.Vector3(0, 0, roomD / 2 - 0.8);
  const doormat = new THREE.Mesh(
    new THREE.BoxGeometry(doorMatW, 0.04, doorMatD),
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

  // Compute scale-aware sleeping anchor so every rabbit (from tiny 吊頸兔 to giant 巨B)
  // rests its head on the pillow with zero headboard clipping and its back on top of the blanket.
  const BED_HEAD_Z = -2.8;
  const BLANKET_TOP_Y = 0.93;
  function getBedSleepPos(scale = 1, out = new THREE.Vector3()): THREE.Vector3 {
    return out.set(-1.7, BLANKET_TOP_Y + 0.27 * scale, BED_HEAD_Z + 1.64 * scale);
  }
  const bedSleepPos = getBedSleepPos(1);
  const bedSpot = new THREE.Vector3(-1.7, 0, -0.6);
  const sofaSpot = new THREE.Vector3(-2.35, 0, 0.25);
  const sofaSeatPlayer = new THREE.Vector3(-3.62, 0.76, 1.05);
  const sofaSeatNpc = new THREE.Vector3(-3.62, 0.76, -0.65);
  const tvSpot = new THREE.Vector3(2.65, 0, -0.35);
  const macbookSpot = new THREE.Vector3(-1.02, 0, -0.07);
  // Top surface of the living room rug (livingRug.position.y = 0.016)
  const macbookSeatPos = new THREE.Vector3(-1.02, 0.02, -0.07);
  const macbookStandPos = new THREE.Vector3(-1.26, 0, 0.56);
  const macbookSeatYaw = Math.PI / 2;

  let currentStyle: CottageInteriorStyle = 'bedroom';
  const emptyColliders: CircleCollider[] = [];

  function applyRoomStyle(style: CottageInteriorStyle): void {
    currentStyle = style;
    const isLiving = style === 'living';
    const isKitchen = style === 'kitchen';
    const isBathroom = style === 'bathroom';
    livingRoom.group.visible = isLiving;
    kitchenRoom.group.visible = isKitchen;
    bathroomRoom.group.visible = isBathroom;
    standardDecorGroup.visible = !isLiving && !isKitchen && !isBathroom;
    bedGroup.visible = style === 'bedroom';
    bedroomTreadmill.group.visible = style === 'bedroom';
    if (style !== 'bedroom') {
      bedroomTreadmill.setRunning(false);
    }
    wallMat.color.set(isBathroom ? '#c8bdb0' : isLiving || isKitchen ? '#f7f7f5' : '#fff6e8');
  }

  return {
    root,
    spawnPos: new THREE.Vector3(0, 0, 2.3),
    doorPos,
    isOnExitMat(pos: THREE.Vector3) {
      return (
        Math.abs(pos.x - doorPos.x) <= doorMatW / 2 + 0.15 &&
        Math.abs(pos.z - doorPos.z) <= doorMatD / 2 + 0.15
      );
    },
    bedSpot,
    bedSleepPos,
    getBedSleepPos,
    treadmillSpot: bedroomTreadmill.treadmillSpot,
    treadmillRunPos: bedroomTreadmill.treadmillRunPos,
    treadmillRunYaw: bedroomTreadmill.treadmillRunYaw,
    sofaSpot,
    sofaSeatPlayer,
    sofaSeatNpc,
    tvSpot,
    macbookSpot,
    macbookSeatPos,
    macbookStandPos,
    macbookSeatYaw,
    diningTableCenter: kitchenRoom.diningTableCenter,
    diningSeats: kitchenRoom.diningSeats,
    kitchenCookSpot: kitchenRoom.kitchenCookSpot,
    kitchenCookYaw: kitchenRoom.kitchenCookYaw,
    clockDoorSpot: kitchenRoom.clockDoorSpot,
    clockDoorReturnPos: kitchenRoom.clockDoorReturnPos,
    toiletSeatPos: bathroomRoom.toiletSeatPos,
    toiletStandPos: bathroomRoom.toiletStandPos,
    bathSeatPos: bathroomRoom.bathSeatPos,
    bathStandPos: bathroomRoom.bathStandPos,
    roomHalfW: roomW / 2 - 0.75,
    roomHalfD: roomD / 2 - 0.75,
    setHasBed(hasBed: boolean) {
      applyRoomStyle(hasBed ? 'bedroom' : 'empty');
    },
    setRoomStyle(style: CottageInteriorStyle) {
      applyRoomStyle(style);
    },
    setTvOn(on: boolean) {
      livingRoom.setTvOn(on);
    },
    isTvOn() {
      return livingRoom.isTvOn();
    },
    setTvChannel(channel: LivingTvChannel) {
      livingRoom.setTvChannel(channel);
    },
    getTvChannel() {
      return livingRoom.getTvChannel();
    },
    setMacbookOpen(open: boolean, instant = false) {
      livingRoom.setMacbookOpen(open, instant);
    },
    isMacbookOpen() {
      return livingRoom.isMacbookOpen();
    },
    setTreadmillRunning(running: boolean) {
      bedroomTreadmill.setRunning(running);
    },
    isTreadmillRunning() {
      return bedroomTreadmill.isRunning();
    },
    setTreadmillSpeedMultiplier(mult: number) {
      bedroomTreadmill.setSpeedMultiplier(mult);
    },
    setWeirdFoodMode(weird: boolean) {
      kitchenRoom.setWeirdFoodMode(weird);
    },
    setShowerRunning(running: boolean) {
      bathroomRoom.setShowerRunning(running);
    },
    getColliders() {
      if (currentStyle === 'bedroom') return bedroomTreadmill.colliders;
      if (currentStyle === 'living') return livingRoom.colliders;
      if (currentStyle === 'kitchen') return kitchenRoom.colliders;
      if (currentStyle === 'bathroom') return bathroomRoom.colliders;
      return emptyColliders;
    },
    setSleepingVisual(sleeping: boolean) {
      lampLight.intensity = sleeping ? 1.45 : 2.4;
      roomAmbient.intensity = sleeping ? 0.55 : 0.9;
    },
    update(dt: number, elapsed: number, isSleeping: boolean, cameraPos?: THREE.Vector3) {
      // Automatic camera-aware cutaway walls so orbiting behind the sofa, TV, kitchen, bathroom, or window never blocks the view!
      if (cameraPos) {
        const showLeftWall = cameraPos.x >= -roomW / 2 + 1.05;
        const showRightWall = cameraPos.x <= roomW / 2 - 1.05;
        const showBackWall = cameraPos.z >= -roomD / 2 + 1.05;
        leftWall.visible = showLeftWall;
        kitchenRoom.leftWallDoorGroup.visible = showLeftWall;
        bathroomRoom.leftWallGroup.visible = showLeftWall;
        rightWall.visible = showRightWall;
        bathroomRoom.rightWallGroup.visible = showRightWall;
        backWall.visible = showBackWall;
        trimBack.visible = showBackWall;
        winFrame.visible = showBackWall;
        winGlass.visible = showBackWall;
        livingRoom.backWallGroup.visible = showBackWall;
        kitchenRoom.backWallUpperGroup.visible = showBackWall;
        bathroomRoom.backWallGroup.visible = showBackWall;
      } else {
        leftWall.visible = true;
        kitchenRoom.leftWallDoorGroup.visible = true;
        bathroomRoom.leftWallGroup.visible = true;
        rightWall.visible = true;
        bathroomRoom.rightWallGroup.visible = true;
        backWall.visible = true;
        trimBack.visible = true;
        winFrame.visible = true;
        winGlass.visible = true;
        livingRoom.backWallGroup.visible = true;
        kitchenRoom.backWallUpperGroup.visible = true;
        bathroomRoom.backWallGroup.visible = true;
      }

      if (currentStyle === 'bedroom') {
        bedroomTreadmill.update(dt, elapsed);
      } else if (currentStyle === 'living') {
        livingRoom.updateTv(dt, elapsed);
      } else if (currentStyle === 'kitchen') {
        kitchenRoom.updateKitchen(dt, elapsed);
      } else if (currentStyle === 'bathroom') {
        bathroomRoom.updateBathroom(dt, elapsed);
      }
      for (const z of zzzSprites) {
        if (!isSleeping) {
          z.sprite.visible = false;
          continue;
        }
        z.sprite.visible = true;
        const cycle = (elapsed * 0.45 + z.phase) % 1;
        z.sprite.position.set(
          bedSleepPos.x + Math.sin(elapsed * 2 + z.phase * 6) * 0.28,
          1.45 + cycle * 1.45,
          BED_HEAD_Z
        );
        const s = 0.26 + cycle * 0.24;
        z.sprite.scale.set(s, s, 1);
        (z.sprite.material as THREE.SpriteMaterial).opacity = Math.sin(cycle * Math.PI) * 0.9;
      }
    },
  };
}
