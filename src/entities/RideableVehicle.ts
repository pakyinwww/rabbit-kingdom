import * as THREE from 'three';

/**
 * Common interface for all driveable ground vehicles (`CozyCar`, `CozyLamborghini`,
 * `CozyBus`, `CozyBike`) so collision, audio, and mount systems can operate generically
 * without branching on concrete vehicle classes.
 */
export interface RoadVehicle {
  readonly root: THREE.Group;
  speed: number;
  steerAngle: number;
}

export interface LaunchableRoadVehicle extends RoadVehicle {
  readonly bodyTilt: THREE.Group;
  readonly driverSeat: THREE.Group;
  verticalVelocity: number;
  isGrounded: boolean;
  readonly knockVelocity: THREE.Vector3;
  consumeHonkHop(): boolean;
  launch(vx: number, vy: number, vz: number): void;
}
