import * as THREE from 'three';

export type TimeOfDay = 'morning' | 'afternoon' | 'dusk' | 'night';
export type TimeOfDayMode = 'auto' | TimeOfDay;

export interface TimeOfDayPreset {
  skyTop: THREE.Color;
  skyMid: THREE.Color;
  skyHorizon: THREE.Color;
  sunGlow: THREE.Color;
  sunDir: THREE.Vector3;
  sunLightPos: THREE.Vector3;
  sunLightColor: THREE.Color;
  sunLightIntensity: number;
  hemiSky: THREE.Color;
  hemiGround: THREE.Color;
  hemiIntensity: number;
  rimColor: THREE.Color;
  rimIntensity: number;
  fogColor: THREE.Color;
  bgColor: THREE.Color;
  exposure: number;
  cloudColor: THREE.Color;
  cloudEmissive: THREE.Color;
  cloudEmissiveIntensity: number;
  lampFactor: number;
  windowFactor: number;
  starOpacity: number;
  moonOpacity: number;
}

export function getComputerTimeOfDay(date: Date = new Date()): TimeOfDay {
  const hour = date.getHours();
  if (hour >= 6 && hour < 12) return 'morning';
  if (hour >= 12 && hour < 17) return 'afternoon';
  if (hour >= 17 && hour < 20) return 'dusk';
  return 'night';
}

export const TIME_OF_DAY_PRESETS: Record<TimeOfDay, TimeOfDayPreset> = {
  morning: {
    skyTop: new THREE.Color('#7bc2f0'),
    skyMid: new THREE.Color('#c7e4f5'),
    skyHorizon: new THREE.Color('#ffe8cf'),
    sunGlow: new THREE.Color('#fff0c2'),
    sunDir: new THREE.Vector3(32, 16, 10).normalize(),
    sunLightPos: new THREE.Vector3(32, 18, 10),
    sunLightColor: new THREE.Color('#ffe5bd'),
    sunLightIntensity: 1.75,
    hemiSky: new THREE.Color('#fff8ee'),
    hemiGround: new THREE.Color('#8ec982'),
    hemiIntensity: 1.12,
    rimColor: new THREE.Color('#ffdbe8'),
    rimIntensity: 0.52,
    fogColor: new THREE.Color('#f4ede6'),
    bgColor: new THREE.Color('#d9edf7'),
    exposure: 1.06,
    cloudColor: new THREE.Color('#fff9f4'),
    cloudEmissive: new THREE.Color('#ffe7d1'),
    cloudEmissiveIntensity: 0.24,
    lampFactor: 0,
    windowFactor: 0.25,
    starOpacity: 0,
    moonOpacity: 0,
  },
  afternoon: {
    skyTop: new THREE.Color('#8bc6f2'),
    skyMid: new THREE.Color('#c2e3f8'),
    skyHorizon: new THREE.Color('#eef7fc'),
    sunGlow: new THREE.Color('#fff1d2'),
    sunDir: new THREE.Vector3(0.5, 0.55, 0.45).normalize(),
    sunLightPos: new THREE.Vector3(22, 30, 18),
    sunLightColor: new THREE.Color('#fff2d9'),
    sunLightIntensity: 1.95,
    hemiSky: new THREE.Color('#fffaf2'),
    hemiGround: new THREE.Color('#97c785'),
    hemiIntensity: 1.15,
    rimColor: new THREE.Color('#ffe4ec'),
    rimIntensity: 0.55,
    fogColor: new THREE.Color('#e6f3fa'),
    bgColor: new THREE.Color('#d7edf9'),
    exposure: 1.08,
    cloudColor: new THREE.Color('#ffffff'),
    cloudEmissive: new THREE.Color('#fff8f2'),
    cloudEmissiveIntensity: 0.18,
    lampFactor: 0,
    windowFactor: 0.2,
    starOpacity: 0,
    moonOpacity: 0,
  },
  dusk: {
    skyTop: new THREE.Color('#47538e'),
    skyMid: new THREE.Color('#c57b9c'),
    skyHorizon: new THREE.Color('#ff9d70'),
    sunGlow: new THREE.Color('#ffd08a'),
    sunDir: new THREE.Vector3(-34, 9, 14).normalize(),
    sunLightPos: new THREE.Vector3(-34, 11, 14),
    sunLightColor: new THREE.Color('#ff9d5e'),
    sunLightIntensity: 1.45,
    hemiSky: new THREE.Color('#ffcfb0'),
    hemiGround: new THREE.Color('#6a5d6e'),
    hemiIntensity: 0.84,
    rimColor: new THREE.Color('#b59ce0'),
    rimIntensity: 0.52,
    fogColor: new THREE.Color('#e3a28c'),
    bgColor: new THREE.Color('#c4847e'),
    exposure: 1.02,
    cloudColor: new THREE.Color('#ffd0bc'),
    cloudEmissive: new THREE.Color('#ff9b75'),
    cloudEmissiveIntensity: 0.34,
    lampFactor: 0.78,
    windowFactor: 0.85,
    starOpacity: 0.35,
    moonOpacity: 0.28,
  },
  night: {
    skyTop: new THREE.Color('#111836'),
    skyMid: new THREE.Color('#1d2a57'),
    skyHorizon: new THREE.Color('#2c3d70'),
    sunGlow: new THREE.Color('#9cb8ff'),
    sunDir: new THREE.Vector3(-18, 28, -14).normalize(),
    sunLightPos: new THREE.Vector3(-18, 28, -14),
    sunLightColor: new THREE.Color('#a8c4ff'),
    sunLightIntensity: 0.58,
    hemiSky: new THREE.Color('#5a75b8'),
    hemiGround: new THREE.Color('#242f42'),
    hemiIntensity: 0.62,
    rimColor: new THREE.Color('#6c84c2'),
    rimIntensity: 0.32,
    fogColor: new THREE.Color('#1d294f'),
    bgColor: new THREE.Color('#151f3d'),
    exposure: 0.98,
    cloudColor: new THREE.Color('#475987'),
    cloudEmissive: new THREE.Color('#2a3961'),
    cloudEmissiveIntensity: 0.22,
    lampFactor: 1.0,
    windowFactor: 1.3,
    starOpacity: 1.0,
    moonOpacity: 1.0,
  },
};

function createSoftGlowTexture(inner: string, mid: string, outer: string): THREE.CanvasTexture {
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
    grad.addColorStop(0, inner);
    grad.addColorStop(0.4, mid);
    grad.addColorStop(1, outer);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export interface SkyAtmosphereState {
  lampFactor: number;
  windowFactor: number;
  cloudColor: THREE.Color;
  cloudEmissive: THREE.Color;
  cloudEmissiveIntensity: number;
  sunLightIntensity: number;
  hemiIntensity: number;
  rimIntensity: number;
  exposure: number;
}

export class SkyAtmosphere {
  readonly group = new THREE.Group();
  readonly state: SkyAtmosphereState;

  private readonly skyMat: THREE.ShaderMaterial;
  private readonly starsMat: THREE.PointsMaterial;
  private readonly moonMeshMat: THREE.MeshBasicMaterial;
  private readonly moonHaloMat: THREE.SpriteMaterial;
  private readonly moonGroup = new THREE.Group();
  private readonly sunDirCurrent = new THREE.Vector3();
  private readonly sunPosCurrent = new THREE.Vector3();
  private starOpacity = 0;
  private moonOpacity = 0;

  constructor(scene: THREE.Scene, initial: TimeOfDayPreset) {
    const skyGeo = new THREE.SphereGeometry(140, 32, 20);
    this.skyMat = new THREE.ShaderMaterial({
      side: THREE.BackSide,
      depthWrite: false,
      fog: false,
      uniforms: {
        topColor: { value: initial.skyTop.clone() },
        midColor: { value: initial.skyMid.clone() },
        horizonColor: { value: initial.skyHorizon.clone() },
        sunGlowColor: { value: initial.sunGlow.clone() },
        sunDir: { value: initial.sunDir.clone() },
      },
      vertexShader: `
        varying vec3 vWorldPosition;
        void main() {
          vec4 worldPos = modelMatrix * vec4(position, 1.0);
          vWorldPosition = worldPos.xyz;
          gl_Position = projectionMatrix * viewMatrix * worldPos;
        }
      `,
      fragmentShader: `
        uniform vec3 topColor;
        uniform vec3 midColor;
        uniform vec3 horizonColor;
        uniform vec3 sunGlowColor;
        uniform vec3 sunDir;
        varying vec3 vWorldPosition;
        void main() {
          vec3 dir = normalize(vWorldPosition);
          float h = clamp(dir.y * 1.15 + 0.08, 0.0, 1.0);
          vec3 lower = mix(horizonColor, midColor, smoothstep(0.0, 0.42, h));
          vec3 col = mix(lower, topColor, smoothstep(0.32, 1.0, h));
          float sunAmt = max(dot(dir, sunDir), 0.0);
          col += sunGlowColor * pow(sunAmt, 14.0) * 0.38;
          gl_FragColor = vec4(col, 1.0);
        }
      `,
    });
    this.group.add(new THREE.Mesh(skyGeo, this.skyMat));

    // Twinkling storybook starfield
    const starCount = 260;
    const positions = new Float32Array(starCount * 3);
    let seed = 1337;
    const rand = () => {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      return seed / 4294967296;
    };
    for (let i = 0; i < starCount; i++) {
      const theta = rand() * Math.PI * 2;
      const phi = Math.acos(0.18 + rand() * 0.82); // Upper sky dome above horizon
      const r = 122 + rand() * 10;
      positions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      positions[i * 3 + 1] = r * Math.cos(phi);
      positions[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);
    }
    const starGeo = new THREE.BufferGeometry();
    starGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const starTex = createSoftGlowTexture(
      'rgba(255,255,245,1)',
      'rgba(235,242,255,0.6)',
      'rgba(235,242,255,0)'
    );
    this.starsMat = new THREE.PointsMaterial({
      map: starTex,
      color: '#fffbe8',
      size: 2.1,
      sizeAttenuation: true,
      transparent: true,
      opacity: initial.starOpacity,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      fog: false,
    });
    const stars = new THREE.Points(starGeo, this.starsMat);
    stars.visible = initial.starOpacity > 0.01;
    this.group.add(stars);

    // Soft glowing storybook moon
    this.moonMeshMat = new THREE.MeshBasicMaterial({
      color: '#fff6d6',
      transparent: true,
      opacity: initial.moonOpacity,
      fog: false,
      depthWrite: false,
    });
    const moonDisc = new THREE.Mesh(new THREE.SphereGeometry(3.8, 20, 16), this.moonMeshMat);
    this.moonGroup.add(moonDisc);

    const moonHaloTex = createSoftGlowTexture(
      'rgba(255,244,205,0.55)',
      'rgba(182,208,255,0.22)',
      'rgba(182,208,255,0)'
    );
    this.moonHaloMat = new THREE.SpriteMaterial({
      map: moonHaloTex,
      transparent: true,
      opacity: initial.moonOpacity,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      fog: false,
    });
    const moonHalo = new THREE.Sprite(this.moonHaloMat);
    moonHalo.scale.set(26, 26, 1);
    this.moonGroup.add(moonHalo);

    const moonPos = TIME_OF_DAY_PRESETS.night.sunDir.clone().multiplyScalar(116);
    this.moonGroup.position.copy(moonPos);
    this.moonGroup.visible = initial.moonOpacity > 0.01;
    this.group.add(this.moonGroup);

    this.sunDirCurrent.copy(initial.sunDir);
    this.sunPosCurrent.copy(initial.sunLightPos);
    this.starOpacity = initial.starOpacity;
    this.moonOpacity = initial.moonOpacity;

    this.state = {
      lampFactor: initial.lampFactor,
      windowFactor: initial.windowFactor,
      cloudColor: initial.cloudColor.clone(),
      cloudEmissive: initial.cloudEmissive.clone(),
      cloudEmissiveIntensity: initial.cloudEmissiveIntensity,
      sunLightIntensity: initial.sunLightIntensity,
      hemiIntensity: initial.hemiIntensity,
      rimIntensity: initial.rimIntensity,
      exposure: initial.exposure,
    };

    scene.add(this.group);
  }

  update(
    target: TimeOfDayPreset,
    dt: number,
    elapsed: number,
    refs: {
      sunLight: THREE.DirectionalLight;
      hemiLight: THREE.HemisphereLight;
      rimLight: THREE.DirectionalLight;
      outdoorFog: THREE.Fog;
      outdoorBg: THREE.Color;
      renderer: THREE.WebGLRenderer;
      isIndoors: boolean;
    },
    immediate = false
  ): void {
    const alpha = immediate ? 1 : 1 - Math.exp(-dt * 2.4);

    (this.skyMat.uniforms.topColor.value as THREE.Color).lerp(target.skyTop, alpha);
    (this.skyMat.uniforms.midColor.value as THREE.Color).lerp(target.skyMid, alpha);
    (this.skyMat.uniforms.horizonColor.value as THREE.Color).lerp(target.skyHorizon, alpha);
    (this.skyMat.uniforms.sunGlowColor.value as THREE.Color).lerp(target.sunGlow, alpha);
    this.sunDirCurrent.lerp(target.sunDir, alpha).normalize();
    (this.skyMat.uniforms.sunDir.value as THREE.Vector3).copy(this.sunDirCurrent);

    this.sunPosCurrent.lerp(target.sunLightPos, alpha);
    refs.sunLight.position.copy(this.sunPosCurrent);
    refs.sunLight.color.lerp(target.sunLightColor, alpha);
    refs.hemiLight.color.lerp(target.hemiSky, alpha);
    refs.hemiLight.groundColor.lerp(target.hemiGround, alpha);
    refs.rimLight.color.lerp(target.rimColor, alpha);

    refs.outdoorFog.color.lerp(target.fogColor, alpha);
    refs.outdoorBg.lerp(target.bgColor, alpha);

    this.state.sunLightIntensity = THREE.MathUtils.lerp(
      this.state.sunLightIntensity,
      target.sunLightIntensity,
      alpha
    );
    this.state.hemiIntensity = THREE.MathUtils.lerp(
      this.state.hemiIntensity,
      target.hemiIntensity,
      alpha
    );
    this.state.rimIntensity = THREE.MathUtils.lerp(
      this.state.rimIntensity,
      target.rimIntensity,
      alpha
    );
    this.state.exposure = THREE.MathUtils.lerp(this.state.exposure, target.exposure, alpha);
    this.state.lampFactor = THREE.MathUtils.lerp(this.state.lampFactor, target.lampFactor, alpha);
    this.state.windowFactor = THREE.MathUtils.lerp(
      this.state.windowFactor,
      target.windowFactor,
      alpha
    );
    this.state.cloudColor.lerp(target.cloudColor, alpha);
    this.state.cloudEmissive.lerp(target.cloudEmissive, alpha);
    this.state.cloudEmissiveIntensity = THREE.MathUtils.lerp(
      this.state.cloudEmissiveIntensity,
      target.cloudEmissiveIntensity,
      alpha
    );

    if (!refs.isIndoors) {
      refs.sunLight.intensity = this.state.sunLightIntensity;
      refs.hemiLight.intensity = this.state.hemiIntensity;
      refs.rimLight.intensity = this.state.rimIntensity;
      refs.renderer.toneMappingExposure = this.state.exposure;
    }

    this.starOpacity = THREE.MathUtils.lerp(this.starOpacity, target.starOpacity, alpha);
    const twinkle = 0.88 + Math.sin(elapsed * 1.9) * 0.12;
    this.starsMat.opacity = this.starOpacity * twinkle;
    const starsObj = this.group.children[1];
    if (starsObj) {
      starsObj.visible = !refs.isIndoors && this.starOpacity > 0.01;
      starsObj.rotation.y = elapsed * 0.004;
    }

    this.moonOpacity = THREE.MathUtils.lerp(this.moonOpacity, target.moonOpacity, alpha);
    this.moonMeshMat.opacity = this.moonOpacity;
    this.moonHaloMat.opacity = this.moonOpacity * 0.9;
    this.moonGroup.visible = !refs.isIndoors && this.moonOpacity > 0.01;
    this.group.visible = !refs.isIndoors;
  }
}
