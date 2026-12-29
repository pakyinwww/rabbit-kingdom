import * as THREE from 'three';
import { getTerrainHeight, WORLD_RADIUS } from './terrain';

export const CHRISTMAS_STALL = {
  x: -9.5,
  z: 28.0,
  rotY: Math.PI,
  halfWidth: 4.1,
  halfDepth: 1.05,
};

/** Boutique clothing stall placed beside the pink-roof cottage, directly opposite 聖誕兔's stall. */
export const CLOTHING_STALL = {
  x: 9.5,
  z: 28.0,
  rotY: Math.PI,
  halfWidth: 4.1,
  halfDepth: 1.05,
};

/** World-space bounds of the lengthened Wedding Chapel red carpet & catwalk section in front of 結B & 婚B. */
export const RED_CARPET_RUNWAY = {
  z: 0.0,
  halfWidth: 0.92,
  /** Chapel doors end of the carpet (East) */
  carpetMaxX: 27.2,
  /** Extended plaza end of the carpet (West) */
  carpetMinX: 6.4,
  /** Catwalk runway start just in front of 結B & 婚B (at x ≈ 19.3) */
  runwayStartX: 17.6,
  /** Catwalk runway turnaround & pose spot near the west end */
  runwayEndX: 7.4,
};

/** 5 cozy standing spots in front of the Christmas stall where bunnies drink mulled wine. */
export function getChristmasStallDrinkSpots(): THREE.Vector3[] {
  const cos = Math.cos(CHRISTMAS_STALL.rotY);
  const sin = Math.sin(CHRISTMAS_STALL.rotY);
  const localSpots: Array<[number, number]> = [
    [-1.85, 2.85],
    [-0.78, 3.35],
    [0.78, 3.35],
    [1.85, 2.85],
    [0.0, 4.1],
  ];
  return localSpots.map(([lx, lz]) => {
    const wx = CHRISTMAS_STALL.x + lx * cos + lz * sin;
    const wz = CHRISTMAS_STALL.z - lx * sin + lz * cos;
    return new THREE.Vector3(wx, getTerrainHeight(wx, wz), wz);
  });
}

/** Seller standing spot right in front of the boutique clothing stall (mirroring 聖誕兔's spot). */
export function getClothingStallSellerSpot(): THREE.Vector3 {
  const wx = CLOTHING_STALL.x + Math.sin(CLOTHING_STALL.rotY) * 1.45;
  const wz = CLOTHING_STALL.z + Math.cos(CLOTHING_STALL.rotY) * 1.45;
  return new THREE.Vector3(wx, getTerrainHeight(wx, wz), wz);
}

/** 4 cozy browsing spots in front of the clothing stall where bunnies admire outfits. */
export function getClothingStallBrowseSpots(): THREE.Vector3[] {
  const cos = Math.cos(CLOTHING_STALL.rotY);
  const sin = Math.sin(CLOTHING_STALL.rotY);
  const localSpots: Array<[number, number]> = [
    [-1.95, 2.95],
    [-0.82, 3.45],
    [0.82, 3.45],
    [1.95, 2.95],
  ];
  return localSpots.map(([lx, lz]) => {
    const wx = CLOTHING_STALL.x + lx * cos + lz * sin;
    const wz = CLOTHING_STALL.z - lx * sin + lz * cos;
    return new THREE.Vector3(wx, getTerrainHeight(wx, wz), wz);
  });
}

export interface ParkingSpot {
  x: number;
  z: number;
  yaw: number;
}

export interface VillageParkingSpots {
  bus: ParkingSpot;
  car: ParkingSpot;
  bike: ParkingSpot;
  lambo: ParkingSpot;
  iceCream: ParkingSpot;
}

export interface CircleCollider {
  x: number;
  z: number;
  radius: number;
  height?: number;
  disabled?: boolean;
}

export function resolveCircleCollisions(
  pos: THREE.Vector3,
  actorRadius: number,
  colliders: CircleCollider[]
): void {
  for (let pass = 0; pass < 2; pass++) {
    let hit = false;
    for (const col of colliders) {
      if (col.disabled) continue;
      if (col.height !== undefined && pos.y > getTerrainHeight(col.x, col.z) + col.height) {
        continue;
      }
      const dx = pos.x - col.x;
      const dz = pos.z - col.z;
      const minDist = actorRadius + col.radius;
      const distSq = dx * dx + dz * dz;
      if (distSq < minDist * minDist && distSq > 1e-6) {
        const dist = Math.sqrt(distSq);
        const push = minDist - dist;
        pos.x += (dx / dist) * push;
        pos.z += (dz / dist) * push;
        hit = true;
      }
    }
    if (!hit) break;
  }

  // Keep comfortably inside the meadow bounds
  const r = Math.hypot(pos.x, pos.z);
  const maxR = WORLD_RADIUS - 4;
  if (r > maxR) {
    const scale = maxR / r;
    pos.x *= scale;
    pos.z *= scale;
  }
}
