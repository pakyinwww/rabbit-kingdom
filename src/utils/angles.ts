import * as THREE from 'three';

/**
 * Wraps an angular delta into [-PI, PI].
 */
export function wrapAngleDiff(diff: number): number {
  while (diff > Math.PI) diff -= Math.PI * 2;
  while (diff < -Math.PI) diff += Math.PI * 2;
  return diff;
}

/**
 * Linearly interpolates between two angles along the shortest arc.
 */
export function lerpAngle(current: number, target: number, alpha: number): number {
  return current + wrapAngleDiff(target - current) * alpha;
}

/**
 * Exponentially damps an Object3D's Y rotation toward `targetYaw`.
 */
export function lerpYaw(
  obj: THREE.Object3D,
  targetYaw: number,
  speed: number,
  dt: number
): void {
  const diff = wrapAngleDiff(targetYaw - obj.rotation.y);
  obj.rotation.y += diff * (1 - Math.exp(-speed * dt));
}

/**
 * Computes yaw angle from `from` toward `(toX, toZ)`.
 */
export function yawToward(from: THREE.Vector3, toX: number, toZ: number): number {
  return Math.atan2(toX - from.x, toZ - from.z);
}
