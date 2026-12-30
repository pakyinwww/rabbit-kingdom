import { CHRISTMAS_STALL, type VillageWorld } from '../world/CottageVillage';
import type { RoadVehicle } from '../entities/RideableVehicle';

export interface VehicleImpactSpec {
  readonly vehicle: RoadVehicle;
  readonly radius: number;
  readonly lampSpeedRetention: number;
  readonly stallSpeedRetention: number;
  /** Optional gate to allow or suppress smashing the Christmas stall (e.g. NPC cooldown). */
  readonly canSmashStall?: () => boolean;
}

/**
 * Evaluates high-speed vehicle impacts against breakable lampposts and
 * 聖誕兔's Christmas stall using the shared `RoadVehicle` interface.
 */
export function processVehicleWorldImpacts(
  specs: readonly VehicleImpactSpec[],
  village: VillageWorld,
  dt: number,
  onStallSmashed: (spec: VehicleImpactSpec) => void
): void {
  const lampHitPad = 0.24;
  const stall = village.christmasStall;

  for (const spec of specs) {
    const v = spec.vehicle;
    const vPos = v.root.position;
    const vYaw = v.root.rotation.y;
    const vSpeed = v.speed;
    const absSpeed = Math.abs(vSpeed);

    if (absSpeed >= 1.8) {
      const fwdX = Math.sin(vYaw);
      const fwdZ = Math.cos(vYaw);
      const predX = vPos.x + fwdX * vSpeed * dt;
      const predZ = vPos.z + fwdZ * vSpeed * dt;

      for (const lamp of village.lampPosts) {
        if (lamp.state !== 'intact') continue;
        if (Math.abs(vPos.y - lamp.y) > 2.2) continue;
        const dx = lamp.x - predX;
        const dz = lamp.z - predZ;
        const minDist = spec.radius + lamp.radius + lampHitPad;
        if (dx * dx + dz * dz < minDist * minDist) {
          const dirSign = vSpeed >= 0 ? 1 : -1;
          const hitDirX = dx * 0.45 + fwdX * dirSign * 0.85;
          const hitDirZ = dz * 0.45 + fwdZ * dirSign * 0.85;
          if (village.breakLampPost(lamp.id, hitDirX, hitDirZ, absSpeed)) {
            v.speed *= spec.lampSpeedRetention;
          }
        }
      }
    }

    if (
      stall.canSmash() &&
      (!spec.canSmashStall || spec.canSmashStall()) &&
      absSpeed >= 2.2 &&
      Math.abs(vPos.y - stall.y) <= 2.4
    ) {
      const fwdX = Math.sin(vYaw);
      const fwdZ = Math.cos(vYaw);
      const predX = vPos.x + fwdX * vSpeed * dt;
      const predZ = vPos.z + fwdZ * vSpeed * dt;
      const rx = predX - stall.x;
      const rz = predZ - stall.z;
      const cosR = Math.cos(stall.rotY);
      const sinR = Math.sin(stall.rotY);
      const lx = rx * cosR - rz * sinR;
      const lz = rx * sinR + rz * cosR;
      if (
        Math.abs(lx) <= CHRISTMAS_STALL.halfWidth + spec.radius &&
        Math.abs(lz) <= CHRISTMAS_STALL.halfDepth + spec.radius
      ) {
        const dirSign = vSpeed >= 0 ? 1 : -1;
        if (stall.smash(fwdX * dirSign, fwdZ * dirSign, absSpeed)) {
          v.speed *= spec.stallSpeedRetention;
          onStallSmashed(spec);
        }
      }
    }
  }
}
