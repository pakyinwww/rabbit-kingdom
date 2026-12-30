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
    sunLightColor: new THREE.Color('#ffb57d'),
    sunLightIntensity: 1.75,
    hemiSky: new THREE.Color('#ffe2cc'),
    hemiGround: new THREE.Color('#9a8c9e'),
    hemiIntensity: 1.18,
    rimColor: new THREE.Color('#cfb9f2'),
    rimIntensity: 0.68,
    fogColor: new THREE.Color('#e8b29e'),
    bgColor: new THREE.Color('#cc948d'),
    exposure: 1.14,
    cloudColor: new THREE.Color('#ffdbca'),
    cloudEmissive: new THREE.Color('#ffa885'),
    cloudEmissiveIntensity: 0.38,
    lampFactor: 0.85,
    windowFactor: 0.95,
    starOpacity: 0.35,
    moonOpacity: 0.28,
  },
  night: {
    skyTop: new THREE.Color('#17244d'),
    skyMid: new THREE.Color('#293f7d'),
    skyHorizon: new THREE.Color('#4862a3'),
    sunGlow: new THREE.Color('#cfe0ff'),
    sunDir: new THREE.Vector3(-18, 28, -14).normalize(),
    sunLightPos: new THREE.Vector3(-18, 28, -14),
    sunLightColor: new THREE.Color('#eef4ff'),
    sunLightIntensity: 1.85,
    hemiSky: new THREE.Color('#c8dbff'),
    hemiGround: new THREE.Color('#8aa0b8'),
    hemiIntensity: 1.65,
    rimColor: new THREE.Color('#d4e3ff'),
    rimIntensity: 0.95,
    fogColor: new THREE.Color('#435c96'),
    bgColor: new THREE.Color('#243666'),
    exposure: 1.34,
    cloudColor: new THREE.Color('#7f96cc'),
    cloudEmissive: new THREE.Color('#546ba3'),
    cloudEmissiveIntensity: 0.38,
    lampFactor: 1.0,
    windowFactor: 1.6,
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
  private readonly auroraMat: THREE.ShaderMaterial;
  private readonly auroraGroup = new THREE.Group();
  private readonly overheadAuroraMat: THREE.ShaderMaterial;
  private readonly overheadAuroraGroup = new THREE.Group();
  private auroraWatchActive = false;
  private auroraWatchBoost = 0;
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

    // Shimmering Northern Lights (Aurora Borealis) curtains across the northern & zenith sky
    this.auroraMat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      fog: false,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
      uniforms: {
        uTime: { value: 0 },
        uOpacity: { value: initial.starOpacity },
      },
      vertexShader: `
        uniform float uTime;
        varying vec2 vUv;
        void main() {
          vUv = uv;
          vec3 pos = position;
          float wave = sin(uv.x * 10.0 + uTime * 0.45) * 4.5 + cos(uv.x * 17.0 - uTime * 0.3) * 2.2;
          pos.z += wave;
          pos.y += sin(uv.x * 6.0 + uTime * 0.35) * 2.0;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
        }
      `,
      fragmentShader: `
        uniform float uTime;
        uniform float uOpacity;
        varying vec2 vUv;
        void main() {
          // Soft horizontal and vertical curtain falloff
          float horizFade = smoothstep(0.0, 0.16, vUv.x) * (1.0 - smoothstep(0.84, 1.0, vUv.x));
          float vertBottom = smoothstep(0.0, 0.22, vUv.y);
          float vertTop = 1.0 - smoothstep(0.38, 1.0, vUv.y);
          float verticalShape = vertBottom * vertTop;

          // Animated vertical aurora rays
          float ray1 = 0.55 + 0.45 * sin(vUv.x * 36.0 + uTime * 0.75 + sin(vUv.x * 9.0 - uTime * 0.4));
          float ray2 = 0.5 + 0.5 * sin(vUv.x * 62.0 - uTime * 1.05);
          float shimmer = mix(ray1, ray1 * ray2, 0.42);

          // Classic Finnish Lapland aurora palette: bright emerald lower edge -> cyan-teal -> soft violet tips
          vec3 emerald = vec3(0.18, 0.96, 0.62);
          vec3 teal = vec3(0.14, 0.78, 0.86);
          vec3 violet = vec3(0.62, 0.36, 0.96);
          vec3 col = mix(emerald, teal, smoothstep(0.15, 0.52, vUv.y));
          col = mix(col, violet, smoothstep(0.48, 0.92, vUv.y));

          float alpha = horizFade * verticalShape * shimmer * uOpacity * 0.58;
          if (alpha < 0.004) discard;
          gl_FragColor = vec4(col, alpha);
        }
      `,
    });

    // Build two gracefully curved sky ribbons overhead & to the north-northeast (framed right above the Big Lake & Aurora Igloos!)
    const ribbonSpecs: Array<{ radius: number; y: number; height: number; arcStart: number; arcLen: number; rotY: number }> = [
      { radius: 98, y: 54, height: 28, arcStart: -Math.PI * 0.82, arcLen: Math.PI * 0.78, rotY: 0.18 },
      { radius: 84, y: 66, height: 24, arcStart: -Math.PI * 0.68, arcLen: Math.PI * 0.68, rotY: -0.14 },
    ];
    for (const spec of ribbonSpecs) {
      const ribbonGeo = new THREE.CylinderGeometry(
        spec.radius * 0.86,
        spec.radius,
        spec.height,
        48,
        1,
        true,
        spec.arcStart,
        spec.arcLen
      );
      const ribbon = new THREE.Mesh(ribbonGeo, this.auroraMat);
      ribbon.position.set(18, spec.y, -12);
      ribbon.rotation.y = spec.rotY;
      this.auroraGroup.add(ribbon);
    }
    this.auroraGroup.visible = initial.starOpacity > 0.05;
    this.group.add(this.auroraGroup);

    // Vivid overhead Northern Lights (Aurora Borealis) canopy directly above the Finnish Aurora Glass Igloos,
    // blooming dramatically across the open-sky view when lying down on an igloo bed at night!
    this.overheadAuroraMat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      fog: false,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
      uniforms: {
        uTime: { value: 0 },
        uOpacity: { value: 0 },
      },
      vertexShader: `
        uniform float uTime;
        varying vec2 vUv;
        void main() {
          vUv = uv;
          vec3 pos = position;
          float ripple1 = sin(uv.x * 11.0 + uTime * 0.65) * 3.8;
          float ripple2 = cos(uv.x * 19.0 - uTime * 0.48 + uv.y * 2.5) * 1.9;
          pos.z += ripple1 + ripple2;
          pos.y += sin(uv.x * 7.0 + uTime * 0.5) * 1.8;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
        }
      `,
      fragmentShader: `
        uniform float uTime;
        uniform float uOpacity;
        varying vec2 vUv;
        void main() {
          float horizFade = smoothstep(0.0, 0.14, vUv.x) * (1.0 - smoothstep(0.86, 1.0, vUv.x));
          float vertBottom = smoothstep(0.0, 0.18, vUv.y);
          float vertTop = 1.0 - smoothstep(0.42, 1.0, vUv.y);
          float verticalShape = vertBottom * vertTop;

          // Flowing vertical aurora curtains & fine shimmering streaks
          float wave = sin(vUv.x * 28.0 + uTime * 0.95 + sin(vUv.x * 8.0 - uTime * 0.55) * 1.4);
          float ray1 = 0.52 + 0.48 * wave;
          float ray2 = 0.5 + 0.5 * sin(vUv.x * 54.0 - uTime * 1.35 + vUv.y * 2.2);
          float pulse = 0.82 + 0.18 * sin(uTime * 0.7 + vUv.x * 6.0);
          float shimmer = mix(ray1, ray1 * ray2, 0.45) * pulse;

          // Vivid Lapland palette: luminous emerald bottom -> glowing cyan-teal -> soft magenta-violet crown
          vec3 emerald = vec3(0.16, 1.0, 0.64);
          vec3 cyan = vec3(0.14, 0.88, 0.96);
          vec3 violet = vec3(0.72, 0.36, 1.0);
          vec3 col = mix(emerald, cyan, smoothstep(0.14, 0.5, vUv.y));
          col = mix(col, violet, smoothstep(0.46, 0.92, vUv.y));

          float alpha = horizFade * verticalShape * shimmer * uOpacity * 0.88;
          if (alpha < 0.004) discard;
          gl_FragColor = vec4(col, alpha);
        }
      `,
    });

    // 4 sweeping aurora curtains arched directly above the Aurora Igloos (x ~ 76..90, z ~ 22..52, y ~ 40..58)
    // so looking straight up through the open top-1/3 oculus frames vivid dancing Northern Lights!
    const overheadSpecs: Array<{
      x: number;
      y: number;
      z: number;
      width: number;
      height: number;
      rotY: number;
      tiltX: number;
    }> = [
      { x: 81, y: 44, z: 37, width: 64, height: 22, rotY: Math.PI * 0.48, tiltX: -0.35 },
      { x: 86, y: 50, z: 32, width: 58, height: 22, rotY: Math.PI * 0.28, tiltX: -0.28 },
      { x: 78, y: 52, z: 42, width: 56, height: 20, rotY: Math.PI * 0.68, tiltX: 0.3 },
      { x: 82, y: 47, z: 37, width: 52, height: 18, rotY: Math.PI * 0.12, tiltX: 0.42 },
    ];
    for (const s of overheadSpecs) {
      const geo = new THREE.PlaneGeometry(s.width, s.height, 44, 6);
      const posAttr = geo.attributes.position as THREE.BufferAttribute;
      for (let i = 0; i < posAttr.count; i++) {
        const px = posAttr.getX(i);
        const normX = px / (s.width * 0.5);
        // Gentle S-curve drape across the night sky
        const curveZ = Math.sin(normX * Math.PI * 1.15) * 6.5;
        posAttr.setZ(i, curveZ);
      }
      geo.computeVertexNormals();
      const curtain = new THREE.Mesh(geo, this.overheadAuroraMat);
      curtain.position.set(s.x, s.y, s.z);
      curtain.rotation.set(s.tiltX, s.rotY, 0);
      this.overheadAuroraGroup.add(curtain);
    }
    this.overheadAuroraGroup.visible = false;
    this.group.add(this.overheadAuroraGroup);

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

  /**
   * Smoothly blooms the vivid overhead Northern Lights canopy directly above the Aurora Igloos
   * when the player lies down on an igloo bed at night.
   */
  setAuroraWatchingBoost(active: boolean): void {
    this.auroraWatchActive = active;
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

    this.auroraMat.uniforms.uTime.value = elapsed;
    const baseNightAurora = Math.max(0, (this.starOpacity - 0.08) / 0.92);
    const targetWatchBoost = !refs.isIndoors && this.auroraWatchActive && this.starOpacity > 0.2 ? 1 : 0;
    const boostAlpha = immediate ? 1 : 1 - Math.exp(-dt * 1.9);
    this.auroraWatchBoost = THREE.MathUtils.lerp(this.auroraWatchBoost, targetWatchBoost, boostAlpha);

    this.auroraMat.uniforms.uOpacity.value = Math.min(1.25, baseNightAurora * (1 + this.auroraWatchBoost * 0.55));
    this.auroraGroup.visible = !refs.isIndoors && this.starOpacity > 0.08;

    this.overheadAuroraMat.uniforms.uTime.value = elapsed;
    this.overheadAuroraMat.uniforms.uOpacity.value = baseNightAurora * this.auroraWatchBoost;
    this.overheadAuroraGroup.visible = !refs.isIndoors && this.auroraWatchBoost > 0.01 && this.starOpacity > 0.08;

    this.moonOpacity = THREE.MathUtils.lerp(this.moonOpacity, target.moonOpacity, alpha);
    this.moonMeshMat.opacity = this.moonOpacity;
    this.moonHaloMat.opacity = this.moonOpacity * 0.9;
    this.moonGroup.visible = !refs.isIndoors && this.moonOpacity > 0.01;
    this.group.visible = !refs.isIndoors;
  }
}
