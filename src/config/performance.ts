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
}

export function getDefaultQualityPreset(): QualityPreset {
  return IS_MOBILE ? 'medium' : 'high';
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
      maxLampLights: 0,
    };
  }
  if (preset === 'medium') {
    return {
      maxPixelRatio: IS_MOBILE ? 1.15 : 1.5,
      shadowsEnabled: true,
      shadowMapSize: IS_MOBILE ? 768 : 1024,
      softShadows: false,
      maxLampLights: 2,
    };
  }
  return {
    maxPixelRatio: IS_MOBILE ? 1.5 : 2.0,
    shadowsEnabled: true,
    shadowMapSize: IS_MOBILE ? 1024 : 2048,
    softShadows: true,
    maxLampLights: 4,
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
