import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { freezeStaticMatrices, IS_MOBILE } from '../config/performance';
import type { FounderLeungDoll } from '../entities/FounderLeungDoll';
import type { FounderWangDoll } from '../entities/FounderWangDoll';
import type { RabbitActor } from '../entities/rabbitFamily';
import { getLocale } from '../i18n/translations';
import type { LobbyDialogueCloudEntry } from './Apartment256LobbyInterior';
import type { CircleCollider } from './CottageVillage';
import {
  AURORA_IGLOOS_CENTER,
  AURORA_IGLOO_SPOTS,
  getRawTerrainHeight,
  type AuroraIglooSpot,
} from './terrain';

export interface AuroraIglooBedData {
  id: AuroraIglooSpot['id'];
  iglooCenter: THREE.Vector3;
  bedCenter: THREE.Vector3;
  standPos: THREE.Vector3;
  sleepYaw: number;
  /** First-person eye position on the pillow looking straight up through the open roof oculus. */
  firstPersonCamPos: THREE.Vector3;
  /** World-space lookAt point high in the night sky centered through the open roof oculus. */
  firstPersonLookAt: THREE.Vector3;
  getSleepPos: (scale?: number, out?: THREE.Vector3) => THREE.Vector3;
}

export interface SnowPianoContext {
  rabbits: readonly RabbitActor[];
  activeRabbit: RabbitActor | null;
  wangDoll: FounderWangDoll;
  leungDoll: FounderLeungDoll;
  isWangBusy: boolean;
  isLeungBusy: boolean;
}

export interface AuroraIgloosController {
  center: THREE.Vector3;
  beds: readonly AuroraIglooBedData[];
  snowPianoSpot: THREE.Vector3;
  snowPianoYaw: number;
  triggerPianoPlay: () => void;
  releaseSnowPianoRabbit: (actor?: RabbitActor) => void;
  isWangAtSnowPiano: () => boolean;
  isLeungAtSnowPiano: () => boolean;
  getDialogueClouds: () => LobbyDialogueCloudEntry[];
  setLod: (visible: boolean) => void;
  update: (dt: number, elapsed: number, pianoCtx?: SnowPianoContext) => void;
}

interface AnimatedFlame {
  mesh: THREE.Mesh;
  baseY: number;
  baseScaleY: number;
  phase: number;
}

/**
 * Generates a soft glowing circular snowflake sprite texture for the Lapland snowfall system.
 */
function createSnowflakeTexture(): THREE.CanvasTexture {
  const size = 64;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(size / 2, size / 2, 2, size / 2, size / 2, size / 2);
    grad.addColorStop(0, 'rgba(255, 255, 255, 1.0)');
    grad.addColorStop(0.42, 'rgba(238, 248, 255, 0.85)');
    grad.addColorStop(0.75, 'rgba(215, 236, 255, 0.25)');
    grad.addColorStop(1, 'rgba(215, 236, 255, 0.0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Builds a bilingual wooden Finnish Lapland signboard canvas texture.
 */
function createAuroraSignTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 192;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    // Deep Nordic night-pine wooden plaque with aurora accent stripe
    const bg = ctx.createLinearGradient(0, 0, 512, 192);
    bg.addColorStop(0, '#1e3240');
    bg.addColorStop(0.5, '#193b42');
    bg.addColorStop(1, '#272a47');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, 512, 192);

    // Subtle aurora shimmer arc at top
    const auroraGrad = ctx.createLinearGradient(40, 20, 472, 48);
    auroraGrad.addColorStop(0, 'rgba(61, 245, 168, 0.0)');
    auroraGrad.addColorStop(0.3, 'rgba(61, 245, 168, 0.72)');
    auroraGrad.addColorStop(0.65, 'rgba(72, 214, 224, 0.65)');
    auroraGrad.addColorStop(0.88, 'rgba(164, 118, 255, 0.55)');
    auroraGrad.addColorStop(1, 'rgba(164, 118, 255, 0.0)');
    ctx.strokeStyle = auroraGrad;
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(36, 36);
    ctx.bezierCurveTo(150, 12, 330, 52, 476, 26);
    ctx.stroke();

    // Warm golden border
    ctx.strokeStyle = '#e8cf9b';
    ctx.lineWidth = 6;
    ctx.strokeRect(10, 10, 492, 172);

    // Bilingual titles
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#fff9ec';
    ctx.font = 'bold 44px "Microsoft JhengHei", "PingFang TC", sans-serif';
    ctx.fillText('芬蘭北極光玻璃屋', 256, 86);

    ctx.fillStyle = '#9ef5d4';
    ctx.font = 'bold 24px "Segoe UI", system-ui, sans-serif';
    ctx.fillText('FINLAND AURORA GLASS IGLOOS', 256, 140);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Builds a Scandinavian geometric knit duvet texture for each igloo's stargazing bed.
 */
function createNordicDuvetTexture(baseHex: string, patternHex: string): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = baseHex;
    ctx.fillRect(0, 0, 256, 256);

    // Classic Nordic horizontal knit bands & snowflake diamonds
    ctx.fillStyle = patternHex;
    for (const yBand of [28, 124, 216]) {
      ctx.fillRect(0, yBand, 256, 10);
      ctx.fillRect(0, yBand + 26, 256, 6);
      for (let x = 16; x < 256; x += 32) {
        ctx.beginPath();
        ctx.moveTo(x, yBand + 10);
        ctx.lineTo(x + 8, yBand + 18);
        ctx.lineTo(x, yBand + 26);
        ctx.lineTo(x - 8, yBand + 18);
        ctx.closePath();
        ctx.fill();
      }
    }

    // Subtle knit weave dots
    ctx.fillStyle = 'rgba(255, 255, 255, 0.14)';
    for (let y = 70; y < 200; y += 16) {
      for (let x = 8; x < 256; x += 16) {
        ctx.fillRect(x, y, 4, 4);
      }
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Builds two walk-in Kakslauttanen-style Finnish Aurora Glass Igloos (芬蘭北極光玻璃屋)
 * on the original Big Lake site, complete with geodesic glass domes, cozy stargazing beds,
 * crackling Finnish wood stoves, a shared outdoor stone firepit lounge, boardwalks,
 * and snow-dusted Lapland spruce trees.
 */
export function buildAuroraIgloos(
  parent: THREE.Object3D,
  colliders: CircleCollider[],
  lampGlowMats: THREE.MeshStandardMaterial[],
  lampHaloMats: THREE.SpriteMaterial[],
  lampGlowTexture: THREE.Texture
): AuroraIgloosController {
  const group = new THREE.Group();
  parent.add(group);

  const staticGroup = new THREE.Group();
  group.add(staticGroup);

  const flames: AnimatedFlame[] = [];
  const beds: AuroraIglooBedData[] = [];

  // Shared materials
  const pineLogMat = new THREE.MeshStandardMaterial({ color: '#9c6e46', roughness: 0.85 });
  const darkTimberMat = new THREE.MeshStandardMaterial({ color: '#5c402c', roughness: 0.88 });
  const oakFloorMat = new THREE.MeshStandardMaterial({ color: '#c89b6e', roughness: 0.78 });
  const steelFrameMat = new THREE.MeshStandardMaterial({
    color: '#2c343d',
    roughness: 0.42,
    metalness: 0.58,
  });
  const glassDomeMat = new THREE.MeshStandardMaterial({
    color: '#c8f0ff',
    roughness: 0.08,
    metalness: 0.14,
    transparent: true,
    opacity: 0.21,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  const snowMat = new THREE.MeshStandardMaterial({ color: '#f3f8fc', roughness: 0.9 });
  const creamWoolMat = new THREE.MeshStandardMaterial({ color: '#faf4e8', roughness: 0.92 });
  const castIronMat = new THREE.MeshStandardMaterial({
    color: '#23262b',
    roughness: 0.55,
    metalness: 0.62,
  });
  const stoneMat = new THREE.MeshStandardMaterial({ color: '#8f969e', roughness: 0.92 });
  const emberMat = new THREE.MeshStandardMaterial({
    color: '#ff6d2b',
    emissive: '#ff4d12',
    emissiveIntensity: 1.5,
    roughness: 0.5,
  });
  const flameOuterMat = new THREE.MeshBasicMaterial({
    color: '#ff9c38',
    transparent: true,
    opacity: 0.88,
  });
  const flameInnerMat = new THREE.MeshBasicMaterial({
    color: '#fff2a6',
    transparent: true,
    opacity: 0.92,
  });

  // Warm fairy-light / lantern glow material (brightens smoothly at dusk & night!)
  const warmGlowMat = new THREE.MeshStandardMaterial({
    color: '#fff6da',
    emissive: '#ffd27a',
    emissiveIntensity: 0.85,
    roughness: 0.25,
  });
  lampGlowMats.push(warmGlowMat);

  const warmHaloMat = new THREE.SpriteMaterial({
    map: lampGlowTexture,
    color: '#ffcf78',
    transparent: true,
    opacity: 0,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  warmHaloMat.visible = false;
  lampHaloMats.push(warmHaloMat);

  // 1. Frosted Nordic clearing pad & warm cedar boardwalks connecting the two igloos
  buildCourtyardBase(staticGroup, oakFloorMat, darkTimberMat, snowMat);

  // 2. Build the two walk-in Finnish Aurora Glass Igloos
  const iglooThemes = [
    {
      duvetBase: '#276b5e', // Pine-Emerald Nordic knit
      duvetPattern: '#f7f1e3',
      chairColor: '#d9c5a9',
      mugColor: '#4da89b',
      accentRim: '#4ee0b0',
    },
    {
      duvetBase: '#8f3346', // Lapland Berry-Crimson Nordic knit
      duvetPattern: '#faf0e1',
      chairColor: '#d6c2c7',
      mugColor: '#d46a7e',
      accentRim: '#b388ff',
    },
  ];

  for (let i = 0; i < AURORA_IGLOO_SPOTS.length; i++) {
    const bedData = buildSingleAuroraIgloo(
      staticGroup,
      group,
      AURORA_IGLOO_SPOTS[i],
      iglooThemes[i % iglooThemes.length],
      {
        pineLogMat,
        darkTimberMat,
        oakFloorMat,
        steelFrameMat,
        glassDomeMat,
        snowMat,
        creamWoolMat,
        castIronMat,
        emberMat,
        flameOuterMat,
        flameInnerMat,
        warmGlowMat,
        warmHaloMat,
      },
      colliders,
      flames
    );
    beds.push(bedData);
  }

  // 3. Central outdoor Nordic stone firepit lounge between the two igloos
  buildOutdoorFirepitLounge(
    staticGroup,
    group,
    { stoneMat, pineLogMat, darkTimberMat, emberMat, flameOuterMat, flameInnerMat, warmHaloMat },
    colliders,
    flames
  );

  // 4. Bilingual Wooden Welcome Signboard at the front north approach
  buildAuroraSignboard(
    staticGroup,
    { darkTimberMat, pineLogMat, snowMat, warmGlowMat, warmHaloMat },
    colliders
  );

  // 5. Snow-dusted Lapland spruce trees framing the perimeter (leaving open corridor east to the Snow Piano!)
  buildLaplandSpruces(staticGroup, darkTimberMat, snowMat, colliders);

  // 5b. Romantic Snow-Dusted Grand Piano in the center of the expanded snowfield behind the Glass Igloos!
  const pianoX = 98.5;
  const pianoZ = 36.8;
  const pianoY = getRawTerrainHeight(pianoX, pianoZ);
  const pianoGroup = new THREE.Group();
  pianoGroup.position.set(pianoX, pianoY, pianoZ);
  // Keyboard faces West (-X) toward the Glass Igloos & village
  pianoGroup.rotation.y = -Math.PI / 2;
  staticGroup.add(pianoGroup);

  const ebonyMat = new THREE.MeshStandardMaterial({
    color: '#17191f',
    roughness: 0.16,
    metalness: 0.28,
  });
  const brassMat = new THREE.MeshStandardMaterial({
    color: '#e0b85c',
    roughness: 0.25,
    metalness: 0.78,
  });
  const ivoryMat = new THREE.MeshStandardMaterial({ color: '#fbfaf5', roughness: 0.28 });
  const soundboardMat = new THREE.MeshStandardMaterial({ color: '#c89448', roughness: 0.45 });

  // Soft circular snow clearing pad under the grand piano
  const pianoSnowPad = new THREE.Mesh(new THREE.CylinderGeometry(3.4, 3.8, 0.06, 24), snowMat);
  pianoSnowPad.position.y = 0.02;
  pianoSnowPad.receiveShadow = true;
  pianoGroup.add(pianoSnowPad);

  // Grand piano curved body (front rectangular keybed housing + rear curved tail)
  const pianoFrontBody = new THREE.Mesh(new THREE.BoxGeometry(1.68, 0.34, 1.05), ebonyMat);
  pianoFrontBody.position.set(0, 0.94, 0.12);
  pianoFrontBody.castShadow = !IS_MOBILE;
  pianoFrontBody.receiveShadow = true;
  pianoGroup.add(pianoFrontBody);

  const pianoTail = new THREE.Mesh(new THREE.CylinderGeometry(0.76, 0.76, 0.34, 22), ebonyMat);
  pianoTail.scale.set(0.95, 1, 1.25);
  pianoTail.position.set(-0.08, 0.94, -0.78);
  pianoTail.castShadow = !IS_MOBILE;
  pianoTail.receiveShadow = true;
  pianoGroup.add(pianoTail);

  // Golden inner harp / soundboard visible under the propped-open lid
  const soundboard = new THREE.Mesh(new THREE.CylinderGeometry(0.68, 0.68, 0.04, 20), soundboardMat);
  soundboard.scale.set(0.92, 1, 1.2);
  soundboard.position.set(-0.08, 1.11, -0.72);
  pianoGroup.add(soundboard);

  // Propped-open grand piano lid + brass prop stick + delicate snow dusting on top edge
  const lidGroup = new THREE.Group();
  lidGroup.position.set(-0.82, 1.12, -0.35);
  lidGroup.rotation.z = -0.46;
  const lidFront = new THREE.Mesh(new THREE.BoxGeometry(1.68, 0.045, 1.05), ebonyMat);
  lidFront.position.set(0.82, 0.02, 0.47);
  lidFront.castShadow = !IS_MOBILE;
  const lidTail = new THREE.Mesh(new THREE.CylinderGeometry(0.76, 0.76, 0.045, 22), ebonyMat);
  lidTail.scale.set(0.95, 1, 1.25);
  lidTail.position.set(0.74, 0.02, -0.43);
  lidTail.castShadow = !IS_MOBILE;
  const lidSnow = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.66, 0.03, 18), snowMat);
  lidSnow.scale.set(0.9, 1, 1.1);
  lidSnow.position.set(0.74, 0.055, -0.35);
  lidGroup.add(lidFront, lidTail, lidSnow);
  pianoGroup.add(lidGroup);

  const propStick = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.78, 8), brassMat);
  propStick.position.set(0.54, 1.46, -0.35);
  propStick.rotation.z = 0.24;
  pianoGroup.add(propStick);

  // Keyboard shelf + white keys + black sharps/flats
  const keybed = new THREE.Mesh(new THREE.BoxGeometry(1.68, 0.11, 0.42), ebonyMat);
  keybed.position.set(0, 0.82, 0.78);
  pianoGroup.add(keybed);

  const whiteKeys = new THREE.Mesh(new THREE.BoxGeometry(1.52, 0.045, 0.26), ivoryMat);
  whiteKeys.position.set(0, 0.895, 0.82);
  pianoGroup.add(whiteKeys);

  for (let k = -10; k <= 10; k++) {
    if (Math.abs(k) % 7 === 3 || Math.abs(k) % 7 === 0) continue;
    const blackKey = new THREE.Mesh(new THREE.BoxGeometry(0.036, 0.04, 0.15), ebonyMat);
    blackKey.position.set(k * 0.068, 0.93, 0.76);
    pianoGroup.add(blackKey);
  }

  // Sheet music desk + crisp sheet music pages
  const musicStand = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.34, 0.03), ebonyMat);
  musicStand.position.set(0, 1.24, 0.56);
  musicStand.rotation.x = -0.24;
  const sheetPage = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.26, 0.015), ivoryMat);
  sheetPage.position.set(0, 1.25, 0.585);
  sheetPage.rotation.x = -0.24;
  pianoGroup.add(musicStand, sheetPage);

  // Three sculpted grand piano legs + brass casters + pedal lyre with 3 brass pedals
  const legPositions: Array<[number, number]> = [
    [-0.68, 0.52],
    [0.68, 0.52],
    [-0.08, -1.32],
  ];
  for (const [lx, lz] of legPositions) {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.045, 0.78, 10), ebonyMat);
    leg.position.set(lx, 0.41, lz);
    leg.castShadow = !IS_MOBILE;
    const caster = new THREE.Mesh(new THREE.SphereGeometry(0.045, 8, 8), brassMat);
    caster.position.set(lx, 0.045, lz);
    pianoGroup.add(leg, caster);
  }
  const pedalPost = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.68, 0.06), ebonyMat);
  pedalPost.position.set(0, 0.44, 0.12);
  pianoGroup.add(pedalPost);
  for (const px of [-0.08, 0, 0.08]) {
    const pedal = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.025, 0.14), brassMat);
    pedal.position.set(px, 0.12, 0.2);
    pianoGroup.add(pedal);
  }

  // Matching tufted piano bench in front of the keyboard
  const benchSeat = new THREE.Mesh(new THREE.BoxGeometry(1.02, 0.11, 0.46), ebonyMat);
  benchSeat.position.set(0, 0.54, 1.48);
  benchSeat.castShadow = !IS_MOBILE;
  pianoGroup.add(benchSeat);
  for (const bx of [-0.42, 0.42]) {
    for (const bz of [1.3, 1.66]) {
      const bLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.026, 0.5, 8), ebonyMat);
      bLeg.position.set(bx, 0.25, bz);
      pianoGroup.add(bLeg);
    }
  }

  // Two warm Nordic snow lanterns flanking the grand piano
  for (const lx of [-1.85, 1.85]) {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.065, 1.35, 8), darkTimberMat);
    post.position.set(lx, 0.675, 0.35);
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.11, 8, 8), warmGlowMat);
    bulb.position.set(lx, 1.42, 0.35);
    const halo = new THREE.Sprite(warmHaloMat);
    halo.position.set(lx, 1.42, 0.35);
    halo.scale.set(1.9, 1.9, 1);
    pianoGroup.add(post, bulb, halo);
  }

  colliders.push({ x: pianoX, z: pianoZ, radius: 1.55, height: 1.6 });

  // Floating musical notes spawned when playing the Snow Piano!
  const pianoNotes: Array<{ mesh: THREE.Mesh; velY: number; phase: number; life: number }> = [];
  const noteMat = new THREE.MeshBasicMaterial({ color: '#ffe599' });
  const noteGeo = new THREE.SphereGeometry(0.08, 8, 8);
  const spawnPianoNotes = (): void => {
    for (let i = 0; i < 6; i++) {
      const m = new THREE.Mesh(noteGeo, noteMat);
      m.position.set(
        pianoX + (Math.random() - 0.5) * 1.1,
        pianoY + 1.35 + Math.random() * 0.35,
        pianoZ + (Math.random() - 0.5) * 1.1
      );
      group.add(m);
      pianoNotes.push({
        mesh: m,
        velY: 0.9 + Math.random() * 0.6,
        phase: Math.random() * Math.PI * 2,
        life: 1.8 + Math.random() * 0.6,
      });
    }
  };

  // =========================================================================
  // 5c. WINTER SONATA (裴勇俊彈琴劇場) AT THE SNOW PIANO!
  // Sometimes a rabbit OR 王柏然 cosplays Bae Yong-joon playing the piano,
  // and 梁敏嬋 sometimes watches them and drops weird commentary!
  // =========================================================================
  const buildBaeScarfAndGlasses = (neckY: number, eyeY: number, eyeZ: number): THREE.Group => {
    const prop = new THREE.Group();
    const whiteScarfMat = new THREE.MeshStandardMaterial({ color: '#f5f4ee', roughness: 0.92 });
    const collar = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.068, 10, 20), whiteScarfMat);
    collar.rotation.x = Math.PI / 2;
    collar.position.set(0, neckY, 0);
    const tail = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.54, 0.055), whiteScarfMat);
    tail.position.set(0.15, neckY - 0.24, 0.18);
    tail.rotation.z = -0.14;
    prop.add(collar, tail);

    const frameMat = new THREE.MeshStandardMaterial({
      color: '#cfd6e0',
      metalness: 0.82,
      roughness: 0.2,
    });
    for (const gx of [-0.095, 0.095]) {
      const rim = new THREE.Mesh(new THREE.TorusGeometry(0.068, 0.011, 8, 18), frameMat);
      rim.position.set(gx, eyeY, eyeZ);
      prop.add(rim);
    }
    const bridge = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.014, 0.014), frameMat);
    bridge.position.set(0, eyeY, eyeZ);
    prop.add(bridge);
    return prop;
  };

  // Reusable Winter Sonata scarf & glasses props temporarily attached to the real
  // shared outdoor FounderWangDoll or real village RabbitActor (巨B / 大B / 哥哥兔).
  // Zero duplicate character dolls are ever created here!
  const wangBaeProp = buildBaeScarfAndGlasses(1.36, 1.66, 0.27);
  const realRabbitBaeProp = buildBaeScarfAndGlasses(0.62, 0.96, 0.34);
  const PREFERRED_PIANO_RABBIT_IDS: readonly string[] = ['barnaby', 'heartie', 'gege'];

  const WANG_BAE_PIANO_LINES: Record<'zh-TW' | 'en', string[]> = {
    'zh-TW': [
      '你嘅初戀……係咪喺雪地食緊凍冰冰嘅紅蘿蔔？我是王勇俊… 🎹❄️🧣',
      '條白頸巾一定要圍夠三圈半，唔係彈《冬季戀歌》會走音㗎！🧣👓🎹',
      '雪花飄落喺琴鍵上……其實我淨係識彈〈兩隻老虎〉慢速深情版！🎹😂',
      '唔好問點解落雪室外鋼琴仲有聲，呢部係防雪核動力三角琴！❄️🎹✨',
      '敏嬋，快啲睇我個四十五度角裴勇俊側臉——唔好理我按錯晒黑鍵！👓💔🎹',
    ],
    en: [
      'Is your first love… eating a frozen carrot in the snow? Call me Wang Yong-joon… 🎹❄️🧣',
      'This white scarf MUST wrap 3.5 times or Winter Sonata goes out of tune! 🧣👓🎹',
      'Snowflakes on the keys… honestly I only know Twinkle Twinkle in dramatic slow-mo! 🎹😂',
      'Don’t ask how this piano works in a blizzard—it’s waterproof snow-powered! ❄️🎹✨',
      'Man Sim, behold my 45-degree Bae Yong-joon profile—ignore the wrong notes! 👓💔🎹',
    ],
  };

  const RABBIT_BAE_PIANO_LINES: Record<'zh-TW' | 'en', string[]> = {
    'zh-TW': [
      '戴咗眼鏡同白頸巾我就係兔界裴勇俊！聽我彈《冬季紅蘿蔔戀歌》！🧣👓🎹',
      '隻手仔太短按唔到高音區，唯有跳上去用兩隻腳踩琴鍵啦！🐰🎹❄️',
      '落雪彈琴好有韓劇 Feel……但係我隻耳仔凍到變咗兩條雪條！❄️🥶🎹',
      '彈琴最緊要唔係啱音，係要一邊憂鬱望住雪花一邊擺 Pose！✨🧣🎹',
      '呢首曲叫〈我條頸巾卡住咗喺琴蓋入面〉，請大家靜靜欣賞！🎹😂🧣',
    ],
    en: [
      'With this scarf and glasses I’m Bunny Bae Yong-joon! Enjoy Winter Carrot Sonata! 🧣👓🎹',
      'My paws can’t reach the high notes, so I’m hopping on the keys with my feet! 🐰🎹❄️',
      'Peak K-drama snow vibes… except my bunny ears just froze into popsicles! ❄️🥶🎹',
      'Wrong notes don’t matter as long as you stare dramatically into the snow! ✨🧣🎹',
      'This piece is titled “My Scarf Is Stuck Under the Piano Lid”—please applaud! 🎹😂🧣',
    ],
  };

  const LEUNG_PIANO_WATCH_LINES: Record<'zh-TW' | 'en', string[]> = {
    'zh-TW': [
      '你係扮緊裴勇俊定扮緊企鵝孵蛋呀？條頸巾長過部鋼琴啦！😂🧣',
      '你彈呢首係《冬季戀歌》定《冬季交響車禍》呀？連雪花都嚇到向上飄！❄️🤣',
      '唔怪得頭先啲雲杉樹震咗兩下，原來係你個低音鍵震到小雪崩！🌲🎹',
      '喂裴勇俊先生，你副眼鏡起晒霧，份譜係唔係外賣餐牌嚟㗎？！👓🍜',
      '好啦好深情好有型……但可唔可以彈快啲，我對鞋已經俾雪埋咗一半！❄️👟😂',
    ],
    en: [
      'Are you cosplaying Bae Yong-joon or a penguin on an egg? Your scarf is longer than the piano! 😂🧣',
      'Is that Winter Sonata or Winter Traffic Jam? Even the snowflakes are fleeing upward! ❄️🤣',
      'No wonder those spruce trees shook—your bass notes caused a mini avalanche! 🌲🎹',
      'Hey Mr. Bae Yong-joon, your glasses are fogged—are you reading a takeout menu?! 👓🍜',
      'Okay yes, very dramatic… now play faster before the snow buries my shoes! ❄️👟😂',
    ],
  };

  let pianoShowMode: 'none' | 'wang' | 'realRabbit' = 'none';
  let activeRealRabbit: RabbitActor | null = null;
  let activeWangDoll: FounderWangDoll | null = null;
  let activeLeungDoll: FounderLeungDoll | null = null;
  let pianoInitialized = false;
  let leungWatchingPiano = false;
  let pianoShowTimer = 0;
  let pianoNoteTimer = 1.6;
  let pianoChatTimer = 1.5;
  let pianoChatTurn = 0;
  let wangLineIdx = 0;
  let rabbitLineIdx = 0;
  let leungLineIdx = 0;

  const snowPianoSpot = new THREE.Vector3(pianoX - 2.15, pianoY, pianoZ);

  const releaseWangPianist = (): void => {
    if (!activeWangDoll) return;
    if (wangBaeProp.parent === activeWangDoll.root) {
      activeWangDoll.root.remove(wangBaeProp);
    }
    activeWangDoll.root.visible = false;
    activeWangDoll.dialogueCloud.hideImmediately(0.4);
    activeWangDoll = null;
    if (pianoShowMode === 'wang') {
      pianoShowMode = 'none';
    }
  };

  const releaseLeungWatcher = (): void => {
    if (!activeLeungDoll) return;
    activeLeungDoll.root.visible = false;
    activeLeungDoll.dialogueCloud.hideImmediately(0.4);
    activeLeungDoll = null;
    leungWatchingPiano = false;
  };

  const releaseRealRabbit = (onlyActor?: RabbitActor): void => {
    if (!activeRealRabbit) return;
    if (onlyActor && activeRealRabbit !== onlyActor) return;
    const actor = activeRealRabbit;
    if (realRabbitBaeProp.parent === actor.doll.root) {
      actor.doll.root.remove(realRabbitBaeProp);
    }
    actor.doll.root.position.set(snowPianoSpot.x, snowPianoSpot.y, snowPianoSpot.z);
    actor.doll.root.rotation.set(0, Math.PI / 2, 0);
    actor.isPlayingSnowPiano = false;
    actor.isGrounded = true;
    actor.verticalVelocity = 0;
    actor.velocity.set(0, 0, 0);
    actor.pauseTimer = 1.2;
    activeRealRabbit = null;
    if (pianoShowMode === 'realRabbit') {
      pianoShowMode = 'none';
    }
  };

  const isRabbitEligibleForPiano = (
    actor: RabbitActor,
    activeRabbit: RabbitActor | null
  ): boolean => {
    if (actor === activeRabbit) return false;
    return (
      actor.indoorRoom === null &&
      actor.homeRoutine === 'out' &&
      !actor.staysAtHome &&
      !actor.isNpcDriving &&
      !actor.isNpcBiking &&
      !actor.isOnBus &&
      !actor.isOnOutdoorRide &&
      !actor.talkingToPlayer &&
      !actor.giftingWithPlayer &&
      !actor.inRingMatch &&
      !actor.isInDojoRaidEvent &&
      !actor.isInFounderPatrolEvent &&
      !actor.isInCatwalkEvent &&
      !actor.isInStallEvent &&
      !actor.isRepairingLamp &&
      !actor.isLaunchingFireworks &&
      !actor.isReplacingBbqFood &&
      !actor.isWalkingToIndoorDoor
    );
  };

  const rollNextPianoShow = (pianoCtx?: SnowPianoContext, forceActive = false): void => {
    releaseRealRabbit();
    releaseWangPianist();
    releaseLeungWatcher();

    if (!pianoCtx) {
      pianoShowMode = 'none';
      pianoShowTimer = 12;
      return;
    }

    const wangAllowed = !pianoCtx.isWangBusy;
    const leungAllowed = !pianoCtx.isLeungBusy;
    const eligibleRealRabbits: RabbitActor[] = [];
    for (const actor of pianoCtx.rabbits) {
      if (
        PREFERRED_PIANO_RABBIT_IDS.includes(actor.doll.config.id) &&
        isRabbitEligibleForPiano(actor, pianoCtx.activeRabbit)
      ) {
        eligibleRealRabbits.push(actor);
      }
    }

    const r = Math.random();
    if (!forceActive && r < 0.2) {
      pianoShowMode = 'none';
    } else if (wangAllowed && (eligibleRealRabbits.length === 0 || r < 0.56)) {
      const wang = pianoCtx.wangDoll;
      wang.root.position.set(pianoX - 1.48, pianoY, pianoZ);
      wang.root.rotation.set(0, Math.PI / 2, 0);
      wang.root.visible = true;
      wang.root.add(wangBaeProp);
      activeWangDoll = wang;
      pianoShowMode = 'wang';
    } else if (eligibleRealRabbits.length > 0) {
      const actor = eligibleRealRabbits[Math.floor(Math.random() * eligibleRealRabbits.length)];
      actor.flyTimer = 0;
      actor.flyCooldown = Math.max(actor.flyCooldown, 20);
      actor.verticalVelocity = 0;
      actor.isGrounded = true;
      actor.velocity.set(0, 0, 0);
      actor.bbqState = 'none';
      actor.parkState = 'none';
      actor.plazaBenchState = 'none';
      actor.pondState = 'none';
      actor.mulledWineState = 'none';
      actor.interactionMode = 'none';
      actor.partner = null;
      actor.isPlayingSnowPiano = true;
      actor.doll.root.visible = true;
      actor.doll.root.position.set(
        pianoX - 1.48,
        pianoY + 0.56 - actor.doll.getSeatedRootOffset(),
        pianoZ
      );
      actor.doll.root.rotation.set(0, Math.PI / 2, 0);
      realRabbitBaeProp.scale.setScalar(actor.doll.config.scale ?? 1);
      actor.doll.root.add(realRabbitBaeProp);
      activeRealRabbit = actor;
      pianoShowMode = 'realRabbit';
    } else {
      pianoShowMode = 'none';
    }

    if (pianoShowMode !== 'none' && leungAllowed && Math.random() < 0.7) {
      const leung = pianoCtx.leungDoll;
      leung.root.position.set(pianoX - 0.52, pianoY, pianoZ + 2.25);
      leung.root.rotation.set(0, Math.atan2(-0.96, -2.25), 0);
      leung.root.visible = true;
      activeLeungDoll = leung;
      leungWatchingPiano = true;
    }

    pianoShowTimer = 38 + Math.random() * 18;
    pianoChatTimer = 1.8;
    pianoChatTurn = 0;
  };

  // 6. Gentle Lapland snowfall drifting down over the expanded Glass Igloos & Snow Piano meadow!
  const snowCount = IS_MOBILE ? 340 : 820;
  const snowCenterX = 92.5;
  const snowCenterZ = 37.5;
  const snowSpanX = 64;
  const snowSpanZ = 58;
  const snowMaxY = 18.5;
  const snowPositions = new Float32Array(snowCount * 3);
  const snowFallSpeeds = new Float32Array(snowCount);
  const snowPhases = new Float32Array(snowCount);
  const snowDriftAmp = new Float32Array(snowCount);
  const snowBaseX = new Float32Array(snowCount);
  const snowBaseZ = new Float32Array(snowCount);

  for (let i = 0; i < snowCount; i++) {
    const sx = snowCenterX + (Math.random() - 0.5) * snowSpanX;
    const sz = snowCenterZ + (Math.random() - 0.5) * snowSpanZ;
    const sy = 0.2 + Math.random() * snowMaxY;
    snowBaseX[i] = sx;
    snowBaseZ[i] = sz;
    snowPositions[i * 3] = sx;
    snowPositions[i * 3 + 1] = sy;
    snowPositions[i * 3 + 2] = sz;
    snowFallSpeeds[i] = 1.05 + Math.random() * 1.25;
    snowPhases[i] = Math.random() * Math.PI * 2;
    snowDriftAmp[i] = 0.35 + Math.random() * 0.65;
  }

  const snowGeo = new THREE.BufferGeometry();
  const snowPosAttr = new THREE.BufferAttribute(snowPositions, 3);
  snowGeo.setAttribute('position', snowPosAttr);
  const snowPointsMat = new THREE.PointsMaterial({
    map: createSnowflakeTexture(),
    color: '#f7fbff',
    size: IS_MOBILE ? 0.34 : 0.28,
    sizeAttenuation: true,
    transparent: true,
    opacity: 0.9,
    depthWrite: false,
  });
  const snowPoints = new THREE.Points(snowGeo, snowPointsMat);
  snowPoints.frustumCulled = false;
  group.add(snowPoints);

  freezeStaticMatrices(staticGroup);

  const center = new THREE.Vector3(AURORA_IGLOOS_CENTER.x, 0, AURORA_IGLOOS_CENTER.z);

  return {
    center,
    beds,
    snowPianoSpot,
    snowPianoYaw: Math.PI / 2,
    triggerPianoPlay() {
      spawnPianoNotes();
    },
    releaseSnowPianoRabbit(actor?: RabbitActor) {
      releaseRealRabbit(actor);
    },
    isWangAtSnowPiano() {
      return activeWangDoll !== null && pianoShowMode === 'wang';
    },
    isLeungAtSnowPiano() {
      return activeLeungDoll !== null && leungWatchingPiano;
    },
    getDialogueClouds(): LobbyDialogueCloudEntry[] {
      const entries: LobbyDialogueCloudEntry[] = [];
      if (activeWangDoll && pianoShowMode === 'wang') {
        entries.push({
          id: 'founderWang',
          name: '王柏然',
          furColor: '#f2d8c2',
          shirtColor: '#1f232b',
          visible: group.visible && activeWangDoll.root.visible,
          cloud: activeWangDoll.dialogueCloud,
        });
      }
      if (activeLeungDoll && leungWatchingPiano) {
        entries.push({
          id: 'founderLeung',
          name: '梁敏嬋',
          furColor: '#f3d8c4',
          shirtColor: '#4f7c9b',
          visible: group.visible && activeLeungDoll.root.visible,
          cloud: activeLeungDoll.dialogueCloud,
        });
      }
      return entries;
    },
    setLod(visible: boolean): void {
      group.visible = visible;
    },
    update(dt: number, elapsed: number, pianoCtx?: SnowPianoContext): void {
      // Always release a real village rabbit immediately if the player switches to them
      // or an external routine claims them — even while the igloo area is LOD-culled.
      if (activeRealRabbit) {
        if (
          activeRealRabbit === pianoCtx?.activeRabbit ||
          activeRealRabbit.indoorRoom !== null ||
          !activeRealRabbit.isPlayingSnowPiano
        ) {
          releaseRealRabbit();
          rollNextPianoShow(pianoCtx, false);
        }
      }

      // Always release shared Wang/Leung if an external event took over
      if (activeWangDoll && pianoCtx?.isWangBusy) {
        releaseWangPianist();
        rollNextPianoShow(pianoCtx, false);
      }
      if (activeLeungDoll && pianoCtx?.isLeungBusy) {
        releaseLeungWatcher();
      }

      if (!group.visible) return;
      for (let i = 0; i < flames.length; i++) {
        const f = flames[i];
        const flicker = 0.86 + Math.sin(elapsed * 9.5 + f.phase) * 0.14 + Math.cos(elapsed * 14.3 + f.phase * 1.7) * 0.08;
        f.mesh.scale.y = f.baseScaleY * flicker;
        f.mesh.position.y = f.baseY + (flicker - 1) * 0.08;
        f.mesh.rotation.y = elapsed * 1.2 + f.phase;
      }

      for (let i = pianoNotes.length - 1; i >= 0; i--) {
        const n = pianoNotes[i];
        n.life -= dt;
        n.mesh.position.y += n.velY * dt;
        n.mesh.position.x += Math.sin(elapsed * 4.2 + n.phase) * 0.35 * dt;
        n.mesh.scale.setScalar(Math.max(0.01, n.life * 0.55));
        if (n.life <= 0) {
          group.remove(n.mesh);
          pianoNotes.splice(i, 1);
        }
      }

      // Initialize the first Winter Sonata performance once pianoCtx is available
      if (!pianoInitialized && pianoCtx) {
        pianoInitialized = true;
        rollNextPianoShow(pianoCtx, true);
      }

      // Rotate & animate the Winter Sonata (裴勇俊彈琴) performance at the Snow Piano
      pianoShowTimer -= dt;
      if (pianoShowTimer <= 0) {
        rollNextPianoShow(pianoCtx, false);
      }
      if (pianoShowMode !== 'none') {
        pianoNoteTimer -= dt;
        if (pianoNoteTimer <= 0) {
          spawnPianoNotes();
          pianoNoteTimer = 2.4 + Math.random() * 1.4;
        }
        if (pianoShowMode === 'wang' && activeWangDoll) {
          activeWangDoll.root.position.set(pianoX - 1.48, pianoY, pianoZ);
          activeWangDoll.root.rotation.y = Math.PI / 2 + Math.sin(elapsed * 1.9) * 0.14;
          activeWangDoll.update({ dt, elapsed, pose: 'diningEat' });
          activeWangDoll.dialogueCloud.update(dt, elapsed, false, 0, false, false);
        } else if (pianoShowMode === 'realRabbit' && activeRealRabbit) {
          activeRealRabbit.doll.root.position.set(
            pianoX - 1.48,
            pianoY + 0.56 - activeRealRabbit.doll.getSeatedRootOffset(),
            pianoZ
          );
          activeRealRabbit.doll.root.rotation.y = Math.PI / 2 + Math.sin(elapsed * 2.4) * 0.16;
          activeRealRabbit.doll.updateAnimation({
            dt,
            elapsed,
            speed: 0,
            maxSpeed: 4.5,
            verticalVelocity: 0,
            isGrounded: true,
            justLanded: false,
            sitting: true,
            typing: true,
            expression: 'happy',
          });
        }
        if (leungWatchingPiano && activeLeungDoll) {
          activeLeungDoll.root.position.set(pianoX - 0.52, pianoY, pianoZ + 2.25);
          activeLeungDoll.root.rotation.set(0, Math.atan2(-0.96, -2.25), 0);
          activeLeungDoll.update({
            dt,
            elapsed,
            pose: pianoChatTurn % 2 === 1 ? 'scold' : 'photoSmile',
          });
          activeLeungDoll.dialogueCloud.update(dt, elapsed, false, 0, false, false);
        }
        pianoChatTimer -= dt;
        if (pianoChatTimer <= 0) {
          const loc = getLocale();
          const leungSpeaks = leungWatchingPiano && activeLeungDoll && pianoChatTurn % 2 === 1;
          pianoChatTurn++;
          if (leungSpeaks && activeLeungDoll) {
            const lines = LEUNG_PIANO_WATCH_LINES[loc];
            activeLeungDoll.dialogueCloud.showTemporaryLine(lines[leungLineIdx % lines.length], 4.8);
            leungLineIdx++;
          } else if (pianoShowMode === 'wang' && activeWangDoll) {
            const lines = WANG_BAE_PIANO_LINES[loc];
            activeWangDoll.dialogueCloud.showTemporaryLine(lines[wangLineIdx % lines.length], 4.8);
            wangLineIdx++;
          } else if (pianoShowMode === 'realRabbit' && activeRealRabbit) {
            const lines = RABBIT_BAE_PIANO_LINES[loc];
            activeRealRabbit.dialogueCloud.showTemporaryLine(
              lines[rabbitLineIdx % lines.length],
              4.8
            );
            rabbitLineIdx++;
          }
          pianoChatTimer = 5.4 + Math.random() * 1.4;
        }
      }

      // Animate falling snowflakes around the Glass Igloos (keep snowflakes outside the glass domes!)
      const clampedDt = Math.min(dt, 0.1);
      for (let i = 0; i < snowCount; i++) {
        let y = snowPositions[i * 3 + 1] - snowFallSpeeds[i] * clampedDt;
        const phase = snowPhases[i];
        const amp = snowDriftAmp[i];
        const x = snowBaseX[i] + Math.sin(elapsed * 0.85 + phase) * amp;
        const z = snowBaseZ[i] + Math.cos(elapsed * 0.72 + phase * 1.3) * amp;

        // If flake lands on ground or hits a glass igloo dome roof, respawn gently at top
        let hitDome = false;
        if (y < 4.7) {
          for (let j = 0; j < AURORA_IGLOO_SPOTS.length; j++) {
            const spot = AURORA_IGLOO_SPOTS[j];
            const dx = x - spot.x;
            const dz = z - spot.z;
            if (dx * dx + dz * dz < 4.45 * 4.45) {
              hitDome = true;
              break;
            }
          }
        }
        if (y < 0.12 || hitDome) {
          y = snowMaxY - Math.random() * 1.8;
        }
        snowPositions[i * 3] = x;
        snowPositions[i * 3 + 1] = y;
        snowPositions[i * 3 + 2] = z;
      }
      snowPosAttr.needsUpdate = true;
    },
  };
}

function buildCourtyardBase(
  parent: THREE.Object3D,
  oakFloorMat: THREE.Material,
  darkTimberMat: THREE.Material,
  snowMat: THREE.Material
): void {
  const cx = AURORA_IGLOOS_CENTER.x;
  const cz = AURORA_IGLOOS_CENTER.z;
  const baseY = getRawTerrainHeight(cx, cz);

  // Soft snow-dusted Nordic clearing pad + fluffy snowdrifts around the perimeter
  const snowPad = new THREE.Mesh(new THREE.CylinderGeometry(12.2, 12.6, 0.06, 36), snowMat);
  snowPad.scale.set(0.76, 1, 1.12);
  snowPad.position.set(cx + 0.2, baseY + 0.015, cz);
  snowPad.receiveShadow = true;
  parent.add(snowPad);

  const driftSpots: Array<[number, number, number, number]> = [
    [cx - 11.5, cz - 11.2, 3.2, 0.45],
    [cx - 13.0, cz + 8.5, 3.6, 0.52],
    [cx + 8.4, cz - 12.8, 3.4, 0.48],
    [cx + 9.8, cz + 11.5, 3.8, 0.55],
    [cx - 4.2, cz + 14.2, 3.3, 0.44],
    [cx + 4.8, cz + 13.6, 2.9, 0.42],
  ];
  for (const [dx, dz, r, h] of driftSpots) {
    const dy = getRawTerrainHeight(dx, dz);
    const drift = new THREE.Mesh(new THREE.SphereGeometry(r, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.5), snowMat);
    drift.scale.set(1.15, h / r, 0.9);
    drift.position.set(dx, dy - 0.06, dz);
    drift.receiveShadow = true;
    parent.add(drift);
  }

  // Cedar boardwalk running North-South connecting the two West-facing igloo entrances along x ~ 77.2
  // + Welcoming West entrance spur boardwalk — batched into a single InstancedMesh (32 planks -> 1 draw call)
  const bridgePlanks = 24;
  const spurPlanks = 8;
  const startZ = AURORA_IGLOO_SPOTS[0].z;
  const endZ = AURORA_IGLOO_SPOTS[1].z;
  const walkX = 77.2;
  const plankGeo = new THREE.BoxGeometry(1, 0.07, 1);
  const plankInst = new THREE.InstancedMesh(plankGeo, oakFloorMat, bridgePlanks + spurPlanks);
  plankInst.receiveShadow = true;
  const plankDummy = new THREE.Object3D();
  let plankIdx = 0;
  for (let i = 0; i < bridgePlanks; i++) {
    const t = i / (bridgePlanks - 1);
    const pz = THREE.MathUtils.lerp(startZ, endZ, t);
    plankDummy.position.set(walkX, baseY + 0.06, pz);
    plankDummy.rotation.set(0, 0, 0);
    plankDummy.scale.set(1.55, 1, 0.46);
    plankDummy.updateMatrix();
    plankInst.setMatrixAt(plankIdx++, plankDummy.matrix);
  }
  for (let i = 0; i < spurPlanks; i++) {
    const px = walkX - 0.9 - i * 0.55;
    plankDummy.position.set(px, baseY + 0.06, cz);
    plankDummy.rotation.set(0, 0, 0);
    plankDummy.scale.set(0.42, 1, 1.7);
    plankDummy.updateMatrix();
    plankInst.setMatrixAt(plankIdx++, plankDummy.matrix);
  }
  plankInst.instanceMatrix.needsUpdate = true;
  parent.add(plankInst);

  // Two longitudinal boardwalk sleepers underneath
  for (const dx of [-0.55, 0.55]) {
    const rail = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.06, endZ - startZ + 0.5), darkTimberMat);
    rail.position.set(walkX + dx, baseY + 0.03, (startZ + endZ) * 0.5);
    parent.add(rail);
  }
}

interface IglooTheme {
  duvetBase: string;
  duvetPattern: string;
  chairColor: string;
  mugColor: string;
  accentRim: string;
}

interface IglooMaterials {
  pineLogMat: THREE.Material;
  darkTimberMat: THREE.Material;
  oakFloorMat: THREE.Material;
  steelFrameMat: THREE.Material;
  glassDomeMat: THREE.Material;
  snowMat: THREE.Material;
  creamWoolMat: THREE.Material;
  castIronMat: THREE.Material;
  emberMat: THREE.Material;
  flameOuterMat: THREE.Material;
  flameInnerMat: THREE.Material;
  warmGlowMat: THREE.Material;
  warmHaloMat: THREE.SpriteMaterial;
}

function buildSingleAuroraIgloo(
  staticParent: THREE.Object3D,
  animParent: THREE.Object3D,
  spot: AuroraIglooSpot,
  theme: IglooTheme,
  mats: IglooMaterials,
  colliders: CircleCollider[],
  flames: AnimatedFlame[]
): AuroraIglooBedData {
  const igloo = new THREE.Group();
  const groundY = getRawTerrainHeight(spot.x, spot.z);
  igloo.position.set(spot.x, groundY, spot.z);
  igloo.rotation.y = spot.rotY;
  staticParent.add(igloo);

  const R = 4.35; // Glass dome & floor radius
  const wallH = 0.92; // Low Nordic timber perimeter wall height
  const floorY = spot.floorY; // 0.20 walkable wood floor

  // Helper to convert igloo-local (lx, lz) into world (wx, wz) for colliders & animated flames
  const cosR = Math.cos(spot.rotY);
  const sinR = Math.sin(spot.rotY);
  const toWorld = (lx: number, lz: number) => ({
    x: spot.x + lx * cosR + lz * sinR,
    z: spot.z - lx * sinR + lz * cosR,
  });

  // 1. Warm oak circular floor & outer timber foundation plinth
  const plinth = new THREE.Mesh(new THREE.CylinderGeometry(R + 0.16, R + 0.24, floorY, 32), mats.darkTimberMat);
  plinth.position.y = floorY * 0.5;
  plinth.receiveShadow = true;
  igloo.add(plinth);

  const floorDisc = new THREE.Mesh(new THREE.CylinderGeometry(R, R, 0.04, 32), mats.oakFloorMat);
  floorDisc.position.y = floorY;
  floorDisc.receiveShadow = true;
  igloo.add(floorDisc);

  // 2. Low circular Nordic pine-log perimeter wall with open doorway gap at local +Z (theta ~ PI/2)
  // Batched into 2 InstancedMeshes (wall logs + snow caps) instead of 40 separate meshes
  const wallSegs = 22;
  const doorHalfAngle = 0.26; // ~2.25m wide open doorway — completely clear of wall & glass!
  const segLen = (2 * Math.PI * (R + 0.06)) / wallSegs + 0.06;
  const wallSpecs: Array<{ lx: number; lz: number; mid: number }> = [];
  for (let i = 0; i < wallSegs; i++) {
    const a0 = (i / wallSegs) * Math.PI * 2;
    const a1 = ((i + 1) / wallSegs) * Math.PI * 2;
    const mid = (a0 + a1) * 0.5;
    const lx = Math.sin(mid) * (R + 0.06);
    const lz = Math.cos(mid) * (R + 0.06);
    const angleFromFront = Math.abs(Math.atan2(lx, lz));
    if (angleFromFront < doorHalfAngle) continue;
    wallSpecs.push({ lx, lz, mid });
    const wp = toWorld(lx, lz);
    colliders.push({ x: wp.x, z: wp.z, radius: 0.42, height: 3.2 });
  }
  const wallInst = new THREE.InstancedMesh(
    new THREE.BoxGeometry(segLen, wallH, 0.22),
    mats.pineLogMat,
    wallSpecs.length
  );
  wallInst.castShadow = !IS_MOBILE;
  wallInst.receiveShadow = true;
  const capInst = new THREE.InstancedMesh(
    new THREE.BoxGeometry(segLen + 0.04, 0.1, 0.3),
    mats.snowMat,
    wallSpecs.length
  );
  const segDummy = new THREE.Object3D();
  for (let i = 0; i < wallSpecs.length; i++) {
    const { lx, lz, mid } = wallSpecs[i];
    segDummy.position.set(lx, floorY + wallH * 0.5, lz);
    segDummy.rotation.set(0, mid, 0);
    segDummy.scale.set(1, 1, 1);
    segDummy.updateMatrix();
    wallInst.setMatrixAt(i, segDummy.matrix);

    segDummy.position.set(lx, floorY + wallH + 0.04, lz);
    segDummy.updateMatrix();
    capInst.setMatrixAt(i, segDummy.matrix);
  }
  wallInst.instanceMatrix.needsUpdate = true;
  capInst.instanceMatrix.needsUpdate = true;
  igloo.add(wallInst, capInst);

  // 3. Open-Sky Geodesic Glass Dome rising from y = floorY + wallH:
  //    - Entrance arc (±doorHalfAngle around +Z) has NO glass or steel bars blocking the doorway!
  //    - Top 1/3 of the dome (theta 0 .. PI/6) is completely open to the sky for aurora viewing,
  //      leaving the curved lower 2/3 glass dome (elev 0 .. PI/3).
  const domeBaseY = floorY + wallH - 0.05;
  const doorClearElev = Math.PI / 6; // Above the vestibule gable roof (~3.25m)
  const maxDomeElev = Math.PI / 3; // Lower 2/3 glass dome; top 1/3 (theta 0 .. PI/6) is open sky!
  // In Three.js SphereGeometry, phi = PI/2 corresponds to local +Z (the front entrance).
  const glassPhiStart = Math.PI / 2 + doorHalfAngle;
  const glassPhiLength = Math.PI * 2 - doorHalfAngle * 2;

  // Lower glass band (elev 0 .. PI/6): skips the front doorway so nothing blocks the entrance!
  const lowerDomeGeo = new THREE.SphereGeometry(
    R,
    IS_MOBILE ? 20 : 28,
    IS_MOBILE ? 5 : 7,
    glassPhiStart,
    glassPhiLength,
    Math.PI / 2 - doorClearElev,
    doorClearElev
  );
  const lowerDomeMesh = new THREE.Mesh(lowerDomeGeo, mats.glassDomeMat);
  lowerDomeMesh.position.y = domeBaseY;
  igloo.add(lowerDomeMesh);

  // Upper glass band (elev PI/6 .. PI/3): full 360° curved ring above the vestibule roof up to the open top-1/3 oculus
  const upperDomeGeo = new THREE.SphereGeometry(
    R,
    IS_MOBILE ? 20 : 28,
    IS_MOBILE ? 5 : 7,
    0,
    Math.PI * 2,
    Math.PI / 2 - maxDomeElev,
    maxDomeElev - doorClearElev
  );
  const upperDomeMesh = new THREE.Mesh(upperDomeGeo, mats.glassDomeMat);
  upperDomeMesh.position.y = domeBaseY;
  igloo.add(upperDomeMesh);

  // Dark anthracite geodesic steel meridian ribs & rings — merged into 1 single Mesh!
  const steelParts: THREE.BufferGeometry[] = [];
  const addMeridianRib = (az: number, startElev: number, endElev: number): void => {
    const ribPts: THREE.Vector3[] = [];
    const steps = endElev - startElev > 0.7 ? 8 : 5;
    for (let s = 0; s <= steps; s++) {
      const elev = THREE.MathUtils.lerp(startElev, endElev, s / steps);
      const rHoriz = Math.cos(elev) * (R + 0.02);
      const y = domeBaseY + Math.sin(elev) * R;
      ribPts.push(new THREE.Vector3(Math.sin(az) * rHoriz, y, Math.cos(az) * rHoriz));
    }
    const curve = new THREE.CatmullRomCurve3(ribPts);
    steelParts.push(new THREE.TubeGeometry(curve, IS_MOBILE ? 6 : 10, 0.045, 6, false));
  };

  addMeridianRib(-doorHalfAngle, 0, maxDomeElev);
  addMeridianRib(doorHalfAngle, 0, maxDomeElev);
  const meridianCount = 12;
  for (let m = 0; m < meridianCount; m++) {
    const az = (m / meridianCount) * Math.PI * 2;
    const angleFromFront = Math.abs(Math.atan2(Math.sin(az), Math.cos(az)));
    if (angleFromFront < doorHalfAngle + 0.06) {
      addMeridianRib(az, doorClearElev, maxDomeElev);
    } else {
      addMeridianRib(az, 0, maxDomeElev);
    }
  }

  // Bottom open-arc steel ring (skips doorway)
  {
    const ringR = Math.cos(0.015) * (R + 0.02);
    const ringY = domeBaseY + Math.sin(0.015) * R;
    const arcPts: THREE.Vector3[] = [];
    const arcSteps = IS_MOBILE ? 22 : 30;
    const azStart = doorHalfAngle;
    const azEnd = Math.PI * 2 - doorHalfAngle;
    for (let s = 0; s <= arcSteps; s++) {
      const az = THREE.MathUtils.lerp(azStart, azEnd, s / arcSteps);
      arcPts.push(new THREE.Vector3(Math.sin(az) * ringR, ringY, Math.cos(az) * ringR));
    }
    const curve = new THREE.CatmullRomCurve3(arcPts);
    steelParts.push(new THREE.TubeGeometry(curve, arcSteps, 0.042, 6, false));
  }

  // Mid & top full circular steel rings above the vestibule
  for (const [elev, tubeR] of [
    [doorClearElev, 0.044],
    [maxDomeElev, 0.06],
  ] as const) {
    const ringR = Math.cos(elev) * (R + 0.02);
    const ringY = domeBaseY + Math.sin(elev) * R;
    const torus = new THREE.TorusGeometry(ringR, tubeR, 7, IS_MOBILE ? 24 : 32);
    torus.rotateX(Math.PI / 2);
    torus.translate(0, ringY, 0);
    steelParts.push(torus);
  }

  const mergedSteelGeo = mergeGeometries(steelParts, false);
  for (const g of steelParts) g.dispose();
  if (mergedSteelGeo) {
    igloo.add(new THREE.Mesh(mergedSteelGeo, mats.steelFrameMat));
  }

  // Subtle aurora-tinted LED crown ring around the open top-1/3 sky oculus
  const oculusGlowMat = new THREE.MeshStandardMaterial({
    color: theme.accentRim,
    emissive: theme.accentRim,
    emissiveIntensity: 0.55,
    roughness: 0.3,
  });
  const oculusR = Math.cos(maxDomeElev) * (R - 0.05);
  const oculusY = domeBaseY + Math.sin(maxDomeElev) * R;
  const oculusAccent = new THREE.Mesh(
    new THREE.TorusGeometry(oculusR, 0.03, 6, IS_MOBILE ? 22 : 28),
    oculusGlowMat
  );
  oculusAccent.rotation.x = Math.PI / 2;
  oculusAccent.position.y = oculusY;
  igloo.add(oculusAccent);

  // 4. Cozy Walk-In Finnish Timber Entrance Vestibule at local +Z (open doorway!)
  const vestZ = R + 0.65;
  const vestHalfW = 1.02;
  const vestH = 2.25;

  // Front wooden entry deck & step
  const porchDeck = new THREE.Mesh(new THREE.BoxGeometry(2.45, floorY, 1.85), mats.oakFloorMat);
  porchDeck.position.set(0, floorY * 0.5, vestZ + 0.1);
  porchDeck.receiveShadow = true;
  igloo.add(porchDeck);

  // Left & right vestibule timber walls
  for (const side of [-1, 1] as const) {
    const wall = new THREE.Mesh(new THREE.BoxGeometry(0.18, vestH, 1.55), mats.pineLogMat);
    wall.position.set(side * vestHalfW, floorY + vestH * 0.5, vestZ);
    wall.castShadow = !IS_MOBILE;
    wall.receiveShadow = true;
    igloo.add(wall);

    // Front corner wooden post
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.22, vestH + 0.15, 0.22), mats.darkTimberMat);
    post.position.set(side * (vestHalfW + 0.02), floorY + (vestH + 0.15) * 0.5, vestZ + 0.78);
    igloo.add(post);

    // Vestibule side collider (leaves the 1.8m middle doorway completely clear!)
    const wp = toWorld(side * (vestHalfW + 0.08), vestZ + 0.35);
    colliders.push({ x: wp.x, z: wp.z, radius: 0.32, height: 2.5 });
  }

  // Pitched snow-capped Nordic gable roof over the vestibule
  for (const side of [-1, 1] as const) {
    const roofSlope = new THREE.Mesh(new THREE.BoxGeometry(1.52, 0.12, 1.95), mats.darkTimberMat);
    roofSlope.position.set(side * 0.62, floorY + vestH + 0.32, vestZ + 0.05);
    roofSlope.rotation.z = -side * 0.44;
    roofSlope.castShadow = !IS_MOBILE;
    igloo.add(roofSlope);

    const roofSnow = new THREE.Mesh(new THREE.BoxGeometry(1.56, 0.1, 1.98), mats.snowMat);
    roofSnow.position.set(side * 0.64, floorY + vestH + 0.41, vestZ + 0.05);
    roofSnow.rotation.z = -side * 0.44;
    igloo.add(roofSnow);
  }

  // Warm brass entrance lantern hanging under the vestibule gable
  const porchBulb = new THREE.Mesh(new THREE.SphereGeometry(0.14, 10, 8), mats.warmGlowMat);
  porchBulb.position.set(0, floorY + vestH + 0.16, vestZ + 0.8);
  igloo.add(porchBulb);

  const porchHalo = new THREE.Sprite(mats.warmHaloMat);
  porchHalo.position.set(0, floorY + vestH + 0.16, vestZ + 0.8);
  porchHalo.scale.set(2.3, 2.3, 1);
  igloo.add(porchHalo);

  // 5. Interior Fairy-Light String along the wooden base rim (batched into 1 InstancedMesh)
  const bulbCount = 12;
  const bulbCoords: Array<{ lx: number; lz: number; b: number }> = [];
  for (let b = 0; b < bulbCount; b++) {
    const ang = (b / bulbCount) * Math.PI * 2;
    const lx = Math.sin(ang) * (R - 0.14);
    const lz = Math.cos(ang) * (R - 0.14);
    if (Math.abs(Math.atan2(lx, lz)) < doorHalfAngle + 0.05) continue;
    bulbCoords.push({ lx, lz, b });
  }
  const bulbInst = new THREE.InstancedMesh(
    new THREE.SphereGeometry(0.075, 7, 6),
    mats.warmGlowMat,
    bulbCoords.length
  );
  const bulbDummy = new THREE.Object3D();
  for (let i = 0; i < bulbCoords.length; i++) {
    const { lx, lz, b } = bulbCoords[i];
    bulbDummy.position.set(lx, floorY + wallH - 0.05, lz);
    bulbDummy.updateMatrix();
    bulbInst.setMatrixAt(i, bulbDummy.matrix);
    if (b % 3 === 0) {
      const halo = new THREE.Sprite(mats.warmHaloMat);
      halo.position.set(lx, floorY + wallH - 0.05, lz);
      halo.scale.set(1.65, 1.65, 1);
      igloo.add(halo);
    }
  }
  bulbInst.instanceMatrix.needsUpdate = true;
  igloo.add(bulbInst);

  // 6. Cozy Finnish Interior Furnishings!
  // 6a. Plush cream sheepskin rug in center
  const rug = new THREE.Mesh(new THREE.CylinderGeometry(2.15, 2.2, 0.04, 24), mats.creamWoolMat);
  rug.scale.set(1.15, 1, 0.95);
  rug.position.set(0, floorY + 0.02, 0.55);
  rug.receiveShadow = true;
  igloo.add(rug);

  // 6b. King-size Nordic Stargazing Bed (centered at z = -1.35, looking up through the glass dome & north!)
  const bedGroup = new THREE.Group();
  bedGroup.position.set(0, floorY, -1.35);
  igloo.add(bedGroup);

  const bedFrame = new THREE.Mesh(new THREE.BoxGeometry(2.55, 0.34, 2.35), mats.pineLogMat);
  bedFrame.position.y = 0.17;
  bedFrame.castShadow = !IS_MOBILE;
  bedFrame.receiveShadow = true;
  bedGroup.add(bedFrame);

  const headboard = new THREE.Mesh(new THREE.BoxGeometry(2.65, 1.05, 0.16), mats.darkTimberMat);
  headboard.position.set(0, 0.52, -1.16);
  bedGroup.add(headboard);

  const mattress = new THREE.Mesh(new THREE.BoxGeometry(2.38, 0.24, 2.18), mats.creamWoolMat);
  mattress.position.y = 0.44;
  bedGroup.add(mattress);

  const duvetMat = new THREE.MeshStandardMaterial({
    map: createNordicDuvetTexture(theme.duvetBase, theme.duvetPattern),
    roughness: 0.88,
  });
  const duvet = new THREE.Mesh(new THREE.BoxGeometry(2.44, 0.18, 1.56), duvetMat);
  duvet.position.set(0, 0.58, 0.26);
  bedGroup.add(duvet);

  // Two fluffy pillows
  for (const px of [-0.58, 0.58]) {
    const pillow = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.18, 0.46), mats.creamWoolMat);
    pillow.position.set(px, 0.62, -0.78);
    pillow.rotation.x = 0.16;
    bedGroup.add(pillow);
  }

  // Gentle collider for the bed
  const bedWorld = toWorld(0, -1.35);
  colliders.push({ x: bedWorld.x, z: bedWorld.z, radius: 1.35, height: 1.0 });

  // 6c. Two Nordic wooden nightstands with warm glowing table lamps & steaming cocoa mugs
  const mugMat = new THREE.MeshStandardMaterial({ color: theme.mugColor, roughness: 0.45 });
  for (const side of [-1, 1] as const) {
    const nx = side * 1.78;
    const nz = -1.95;
    const stand = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.54, 0.52), mats.pineLogMat);
    stand.position.set(nx, floorY + 0.27, nz);
    igloo.add(stand);

    const lampBase = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.11, 0.22, 8), mats.darkTimberMat);
    lampBase.position.set(nx, floorY + 0.65, nz - 0.04);
    igloo.add(lampBase);

    const lampShade = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.18, 0.2, 10), mats.warmGlowMat);
    lampShade.position.set(nx, floorY + 0.84, nz - 0.04);
    igloo.add(lampShade);

    const mug = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.055, 0.11, 8), mugMat);
    mug.position.set(nx - side * 0.14, floorY + 0.595, nz + 0.12);
    igloo.add(mug);
  }

  // 6d. Cast-iron Finnish wood-burning stove on the left side (-2.45, 0.55)
  const stoveX = -2.45;
  const stoveZ = 0.55;
  const hearthPad = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.65, 0.05, 16), mats.castIronMat);
  hearthPad.position.set(stoveX, floorY + 0.025, stoveZ);
  igloo.add(hearthPad);

  const stoveBody = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.4, 0.92, 12), mats.castIronMat);
  stoveBody.position.set(stoveX, floorY + 0.5, stoveZ);
  igloo.add(stoveBody);

  const stovePipe = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 2.35, 8), mats.castIronMat);
  stovePipe.position.set(stoveX, floorY + 2.08, stoveZ);
  igloo.add(stovePipe);

  // Glowing stove fire window & animated flame
  const stoveEmber = new THREE.Mesh(new THREE.SphereGeometry(0.16, 8, 8), mats.emberMat);
  stoveEmber.position.set(stoveX + 0.26, floorY + 0.44, stoveZ);
  igloo.add(stoveEmber);

  const stoveWorld = toWorld(stoveX + 0.26, stoveZ);
  const stoveFlame = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.26, 7), mats.flameOuterMat);
  stoveFlame.position.set(stoveWorld.x, groundY + floorY + 0.55, stoveWorld.z);
  animParent.add(stoveFlame);
  flames.push({ mesh: stoveFlame, baseY: groundY + floorY + 0.55, baseScaleY: 1, phase: spot.x * 0.3 });

  const stoveColWorld = toWorld(stoveX, stoveZ);
  colliders.push({ x: stoveColWorld.x, z: stoveColWorld.z, radius: 0.65, height: 2.2 });

  // 6e. Cozy shearling-draped Nordic viewing armchair & footstool on the right side (2.4, 0.75)
  const chairMat = new THREE.MeshStandardMaterial({ color: theme.chairColor, roughness: 0.88 });
  const chairGroup = new THREE.Group();
  chairGroup.position.set(2.38, floorY, 0.78);
  chairGroup.rotation.y = -0.75;
  igloo.add(chairGroup);

  const seat = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.32, 0.88), chairMat);
  seat.position.y = 0.26;
  chairGroup.add(seat);

  const back = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.72, 0.2), chairMat);
  back.position.set(0, 0.65, -0.36);
  back.rotation.x = -0.18;
  chairGroup.add(back);

  const furThrow = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.08, 0.62), mats.creamWoolMat);
  furThrow.position.set(0, 0.44, 0.02);
  chairGroup.add(furThrow);

  const chairWorld = toWorld(2.38, 0.78);
  colliders.push({ x: chairWorld.x, z: chairWorld.z, radius: 0.62, height: 1.0 });

  // Build stargazing bed interaction data for night-time press-E aurora watching
  const standWorld = toWorld(0, 0.65);
  const fpEyeWorld = toWorld(0, -1.85);
  const fpLookWorld = toWorld(0, 0.35);
  const bedData: AuroraIglooBedData = {
    id: spot.id,
    iglooCenter: new THREE.Vector3(spot.x, groundY + floorY, spot.z),
    bedCenter: new THREE.Vector3(bedWorld.x, groundY + floorY + 0.56, bedWorld.z),
    standPos: new THREE.Vector3(standWorld.x, groundY + floorY, standWorld.z),
    sleepYaw: spot.rotY,
    firstPersonCamPos: new THREE.Vector3(fpEyeWorld.x, groundY + floorY + 0.96, fpEyeWorld.z),
    firstPersonLookAt: new THREE.Vector3(fpLookWorld.x, groundY + floorY + 18.0, fpLookWorld.z),
    getSleepPos(scale = 1, out = new THREE.Vector3()): THREE.Vector3 {
      const wp = toWorld(0, -1.35 + 0.56 * scale);
      return out.set(wp.x, groundY + floorY + 0.58 + 0.24 * scale, wp.z);
    },
  };
  return bedData;
}

function buildOutdoorFirepitLounge(
  staticParent: THREE.Object3D,
  animParent: THREE.Object3D,
  mats: {
    stoneMat: THREE.Material;
    pineLogMat: THREE.Material;
    darkTimberMat: THREE.Material;
    emberMat: THREE.Material;
    flameOuterMat: THREE.Material;
    flameInnerMat: THREE.Material;
    warmHaloMat: THREE.SpriteMaterial;
  },
  colliders: CircleCollider[],
  flames: AnimatedFlame[]
): void {
  const fx = 81.2;
  const fz = AURORA_IGLOOS_CENTER.z;
  const fy = getRawTerrainHeight(fx, fz);

  const pitGroup = new THREE.Group();
  pitGroup.position.set(fx, fy, fz);
  staticParent.add(pitGroup);

  // Ring of 10 river stones (batched into 1 InstancedMesh)
  const stoneCount = 10;
  const stoneInst = new THREE.InstancedMesh(
    new THREE.DodecahedronGeometry(0.26, 0),
    mats.stoneMat,
    stoneCount
  );
  const stoneDummy = new THREE.Object3D();
  for (let i = 0; i < stoneCount; i++) {
    const ang = (i / stoneCount) * Math.PI * 2;
    stoneDummy.position.set(Math.cos(ang) * 0.88, 0.14, Math.sin(ang) * 0.88);
    stoneDummy.rotation.set(0, ang, 0);
    stoneDummy.scale.set(1.2, 0.72, 1.0);
    stoneDummy.updateMatrix();
    stoneInst.setMatrixAt(i, stoneDummy.matrix);
  }
  stoneInst.instanceMatrix.needsUpdate = true;
  pitGroup.add(stoneInst);

  // Crossed firewood logs & glowing embers
  for (let i = 0; i < 3; i++) {
    const log = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.095, 0.92, 7), mats.darkTimberMat);
    log.rotation.z = Math.PI / 2;
    log.rotation.y = (i / 3) * Math.PI;
    log.position.y = 0.14 + i * 0.04;
    pitGroup.add(log);
  }
  const emberBed = new THREE.Mesh(new THREE.CylinderGeometry(0.56, 0.62, 0.12, 12), mats.emberMat);
  emberBed.position.y = 0.08;
  pitGroup.add(emberBed);

  // Animated crackling firepit flames
  const outerFlame = new THREE.Mesh(new THREE.ConeGeometry(0.28, 0.72, 8), mats.flameOuterMat);
  outerFlame.position.set(fx, fy + 0.5, fz);
  animParent.add(outerFlame);
  flames.push({ mesh: outerFlame, baseY: fy + 0.5, baseScaleY: 1, phase: 0.4 });

  const innerFlame = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.48, 7), mats.flameInnerMat);
  innerFlame.position.set(fx, fy + 0.42, fz);
  animParent.add(innerFlame);
  flames.push({ mesh: innerFlame, baseY: fy + 0.42, baseScaleY: 1, phase: 2.1 });

  const fireHalo = new THREE.Sprite(mats.warmHaloMat);
  fireHalo.position.set(0, 0.65, 0);
  fireHalo.scale.set(3.4, 3.4, 1);
  pitGroup.add(fireHalo);

  colliders.push({ x: fx, z: fz, radius: 1.05, height: 0.85 });

  // Two rustic timber log benches facing the firepit (west-east sides, clear of both igloos)
  for (const dx of [-1.95, 1.95]) {
    const bench = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.25, 1.9, 10), mats.pineLogMat);
    bench.rotation.x = Math.PI / 2;
    bench.position.set(dx, 0.34, 0);
    bench.castShadow = !IS_MOBILE;
    bench.receiveShadow = true;
    pitGroup.add(bench);

    for (const lz of [-0.65, 0.65]) {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.14, 0.32, 7), mats.darkTimberMat);
      leg.position.set(dx, 0.16, lz);
      pitGroup.add(leg);
    }

    colliders.push({ x: fx + dx, z: fz, radius: 0.72, height: 0.55 });
  }
}

function buildAuroraSignboard(
  parent: THREE.Object3D,
  mats: {
    darkTimberMat: THREE.Material;
    pineLogMat: THREE.Material;
    snowMat: THREE.Material;
    warmGlowMat: THREE.Material;
    warmHaloMat: THREE.SpriteMaterial;
  },
  colliders: CircleCollider[]
): void {
  const sx = 74.0;
  const sz = 33.4;
  const sy = getRawTerrainHeight(sx, sz);

  const signGroup = new THREE.Group();
  signGroup.position.set(sx, sy, sz);
  // Face West toward arriving visitors from the village & Giant B
  signGroup.rotation.y = -Math.PI / 2;
  parent.add(signGroup);

  for (const px of [-1.25, 1.25]) {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.1, 2.35, 8), mats.darkTimberMat);
    post.position.set(px, 1.175, 0);
    post.castShadow = !IS_MOBILE;
    signGroup.add(post);
  }

  // Snow-dusted top beam
  const topBeam = new THREE.Mesh(new THREE.BoxGeometry(2.95, 0.18, 0.28), mats.pineLogMat);
  topBeam.position.set(0, 2.32, 0);
  signGroup.add(topBeam);

  const snowCap = new THREE.Mesh(new THREE.BoxGeometry(3.0, 0.1, 0.32), mats.snowMat);
  snowCap.position.set(0, 2.44, 0);
  signGroup.add(snowCap);

  // Bilingual sign plaque (double-sided so readable from both sides!)
  const signTex = createAuroraSignTexture();
  const faceMat = new THREE.MeshStandardMaterial({ map: signTex, roughness: 0.55 });
  const plaque = new THREE.Mesh(new THREE.BoxGeometry(2.35, 0.92, 0.1), [
    mats.darkTimberMat,
    mats.darkTimberMat,
    mats.darkTimberMat,
    mats.darkTimberMat,
    faceMat,
    faceMat,
  ]);
  plaque.position.set(0, 1.68, 0);
  plaque.castShadow = !IS_MOBILE;
  signGroup.add(plaque);

  // Small warm hanging lantern on the sign post
  const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.11, 8, 8), mats.warmGlowMat);
  bulb.position.set(1.42, 2.08, 0);
  signGroup.add(bulb);

  const halo = new THREE.Sprite(mats.warmHaloMat);
  halo.position.set(1.42, 2.08, 0);
  halo.scale.set(1.8, 1.8, 1);
  signGroup.add(halo);

  colliders.push({ x: sx, z: sz, radius: 0.65, height: 2.4 });
}

function buildLaplandSpruces(
  parent: THREE.Object3D,
  trunkMat: THREE.Material,
  snowMat: THREE.Material,
  colliders: CircleCollider[]
): void {
  const pineLeafMat = new THREE.MeshStandardMaterial({ color: '#2e5d4b', roughness: 0.88 });

  // Placed gracefully flanking the north/south/far-east snow perimeter (open corridor at z~36.8 to the Snow Piano!)
  const spots: Array<[number, number, number]> = [
    [88.6, 25.8, 1.05],
    [91.8, 28.8, 1.2],
    [106.5, 31.2, 1.25],
    [106.5, 42.4, 1.18],
    [91.5, 45.2, 1.15],
    [88.2, 48.2, 1.12],
    [83.0, 49.4, 1.08],
    [77.8, 48.6, 0.98],
  ];

  // Batched into 3 InstancedMeshes (trunks, pine cones, snow caps) instead of 49 separate meshes
  const tiers: Array<[number, number, number]> = [
    [1.35, 1.6, 1.65],
    [1.05, 1.45, 2.55],
    [0.72, 1.25, 3.35],
  ];
  const trunkInst = new THREE.InstancedMesh(
    new THREE.CylinderGeometry(0.16, 0.24, 1.4, 7),
    trunkMat,
    spots.length
  );
  const coneInst = new THREE.InstancedMesh(
    new THREE.ConeGeometry(1, 1, 8),
    pineLeafMat,
    spots.length * tiers.length
  );
  const snowInst = new THREE.InstancedMesh(
    new THREE.ConeGeometry(1, 1, 8),
    snowMat,
    spots.length * tiers.length
  );
  const dummy = new THREE.Object3D();
  let tierIdx = 0;

  for (let i = 0; i < spots.length; i++) {
    const [tx, tz, sc] = spots[i];
    const ty = getRawTerrainHeight(tx, tz);
    dummy.position.set(tx, ty + 0.7 * sc, tz);
    dummy.rotation.set(0, 0, 0);
    dummy.scale.setScalar(sc);
    dummy.updateMatrix();
    trunkInst.setMatrixAt(i, dummy.matrix);

    for (const [r, h, y] of tiers) {
      dummy.position.set(tx, ty + y * sc, tz);
      dummy.scale.set(r * sc, h * sc, r * sc);
      dummy.updateMatrix();
      coneInst.setMatrixAt(tierIdx, dummy.matrix);

      dummy.position.set(tx, ty + (y + h * 0.3) * sc, tz);
      dummy.scale.set(r * 0.62 * sc, h * 0.45 * sc, r * 0.62 * sc);
      dummy.updateMatrix();
      snowInst.setMatrixAt(tierIdx, dummy.matrix);
      tierIdx++;
    }

    colliders.push({ x: tx, z: tz, radius: 0.55 * sc, height: 4.0 * sc });
  }
  trunkInst.instanceMatrix.needsUpdate = true;
  coneInst.instanceMatrix.needsUpdate = true;
  snowInst.instanceMatrix.needsUpdate = true;
  parent.add(trunkInst, coneInst, snowInst);
}
