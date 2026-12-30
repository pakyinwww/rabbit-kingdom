import * as THREE from 'three';

/**
 * Detects touch / small-viewport mobile devices once at startup so we can tune
 * GPU-heavy settings (pixel ratio, shadow map, physical shaders, light counts).
 */
export const IS_MOBILE: boolean =
  typeof window !== 'undefined' &&
  (window.matchMedia('(pointer: coarse)').matches || window.innerWidth <= 820);

export type QualityPreset = 'low' | 'medium' | 'high';

export const QUALITY_STORAGE_KEY = 'rabbit-kingdom-quality-preset';

export interface QualityConfig {
  maxPixelRatio: number;
  shadowsEnabled: boolean;
  shadowMapSize: number;
  softShadows: boolean;
  maxLampLights: number;
  fogNear: number;
  fogFar: number;
  detailCullDistance: number;
  objectCullDistance: number;
}

export function getDefaultQualityPreset(): QualityPreset {
  return 'medium';
}

export function loadInitialQualityPreset(): QualityPreset {
  try {
    const saved = window.localStorage.getItem(QUALITY_STORAGE_KEY);
    if (saved === 'low' || saved === 'medium' || saved === 'high') {
      return saved;
    }
  } catch {
    // ignore storage errors
  }
  return getDefaultQualityPreset();
}

export function getQualityConfig(preset: QualityPreset): QualityConfig {
  if (preset === 'low') {
    return {
      maxPixelRatio: 1.0,
      shadowsEnabled: false,
      shadowMapSize: 512,
      softShadows: false,
      maxLampLights: 4,
      fogNear: 28,
      fogFar: 74,
      detailCullDistance: 30,
      objectCullDistance: 78,
    };
  }
  if (preset === 'medium') {
    return {
      maxPixelRatio: IS_MOBILE ? 1.15 : 1.5,
      shadowsEnabled: true,
      shadowMapSize: IS_MOBILE ? 768 : 1024,
      softShadows: false,
      maxLampLights: IS_MOBILE ? 6 : 10,
      fogNear: 34,
      fogFar: 90,
      detailCullDistance: 42,
      objectCullDistance: 94,
    };
  }
  return {
    maxPixelRatio: IS_MOBILE ? 1.5 : 2.0,
    shadowsEnabled: true,
    shadowMapSize: IS_MOBILE ? 1024 : 2048,
    softShadows: true,
    maxLampLights: IS_MOBILE ? 8 : 12,
    fogNear: 36,
    fogFar: 98,
    detailCullDistance: 56,
    objectCullDistance: 104,
  };
}

/**
 * Creates a plush/fabric material.
 * On desktop, uses MeshPhysicalMaterial with soft sheen for plush realism.
 * On mobile, falls back to MeshStandardMaterial to avoid expensive sheen BRDF
 * shader instructions on tile-based mobile GPUs.
 */
export function createFabricMaterial(
  params: THREE.MeshPhysicalMaterialParameters
): THREE.MeshStandardMaterial {
  if (!IS_MOBILE) {
    return new THREE.MeshPhysicalMaterial(params);
  }
  const {
    sheen: _sheen,
    sheenRoughness: _sheenRoughness,
    sheenColor: _sheenColor,
    clearcoat: _clearcoat,
    clearcoatRoughness: _clearcoatRoughness,
    transmission: _transmission,
    thickness: _thickness,
    ior: _ior,
    specularIntensity: _specularIntensity,
    specularColor: _specularColor,
    ...standardParams
  } = params;
  return new THREE.MeshStandardMaterial(standardParams);
}

/**
 * Creates a single-pass downward SpotLight for indoor rooms instead of a shadow-casting
 * PointLight (which renders 6 CubeMap shadow passes per frame).
 */
export function addIndoorShadowSpotLight(
  parent: THREE.Object3D,
  color: THREE.ColorRepresentation,
  intensity: number,
  distance: number,
  decay: number,
  position: [number, number, number],
  targetPosition?: [number, number, number]
): THREE.SpotLight {
  const light = new THREE.SpotLight(
    color,
    intensity * 1.15,
    distance,
    Math.PI * 0.46,
    0.72,
    decay
  );
  light.position.set(position[0], position[1], position[2]);
  light.target.position.set(
    targetPosition ? targetPosition[0] : position[0],
    targetPosition ? targetPosition[1] : 0,
    targetPosition ? targetPosition[2] : position[2]
  );
  light.castShadow = !IS_MOBILE;
  if (light.castShadow) {
    light.shadow.mapSize.set(512, 512);
    light.shadow.bias = -0.0008;
    light.shadow.normalBias = 0.02;
    light.shadow.camera.near = 0.5;
    light.shadow.camera.far = Math.max(8, distance);
  }
  parent.add(light);
  parent.add(light.target);
  return light;
}

/**
 * Freezes world/local matrix updates on a static Object3D subtree after computing its
 * current transform once, avoiding thousands of redundant per-frame matrix multiplications.
 * Objects with `userData.dynamicMatrix = true` are skipped (along with their descendants).
 */
export function freezeStaticMatrices(root: THREE.Object3D): void {
  root.updateMatrixWorld(true);
  const walk = (obj: THREE.Object3D): void => {
    if (obj.userData.dynamicMatrix) return;
    obj.matrixAutoUpdate = false;
    for (let i = 0; i < obj.children.length; i++) {
      walk(obj.children[i]);
    }
  };
  walk(root);
}
