import * as THREE from 'three';
import { getTerrainHeight } from '../world/terrain';

/**
 * Smooth third-person orbit camera that follows the active rabbit doll.
 * Dragging (or arrow keys when not in lock-back mode) orbits yaw/pitch; mouse wheel adjusts zoom distance.
 */
export class OrbitFollowCamera {
  public yaw = 0.25;
  public pitch = 0.34;
  public distance = 7.4;
  /** True when the user has dragged the mouse/touch to freely orbit while in lock-back mode. */
  public freeLookActive = false;
  /** 0..1 dizziness wobble intensity (adds gentle roll/sway without locking controls). */
  public dizzyAmount = 0;
  private dizzyPhase = 0;

  private readonly minPitch = 0.08;
  private readonly maxPitch = 1.18;
  private readonly eyeLevelPitch = 0.14;
  private readonly minDistance = 3.2;
  private readonly maxDistance = 16.5;
  private readonly keyYawSpeed = 2.2;
  private readonly keyPitchSpeed = 1.4;

  private readonly orbitKeys = new Set<string>();
  private keyboardOrbitGate: () => boolean = () => true;
  private onZoomChangeCallback: ((normalized: number) => void) | null = null;

  private readonly activePointers = new Map<number, { x: number; y: number }>();
  private dragDistance = 0;
  private hadMultiTouch = false;
  private lastPointerType = 'mouse';
  private lastPinchDistance: number | null = null;

  private readonly currentTarget = new THREE.Vector3();
  private readonly desiredTarget = new THREE.Vector3();
  private readonly desiredPos = new THREE.Vector3();
  private initialized = false;

  constructor(
    private readonly camera: THREE.PerspectiveCamera,
    private readonly domElement: HTMLCanvasElement
  ) {
    this.domElement.addEventListener('pointerdown', this.onPointerDown);
    window.addEventListener('pointermove', this.onPointerMove);
    window.addEventListener('pointerup', this.onPointerUp);
    window.addEventListener('pointercancel', this.onPointerUp);
    this.domElement.addEventListener('wheel', this.onWheel, { passive: false });
    this.domElement.addEventListener('contextmenu', (e) => e.preventDefault());
    window.addEventListener('keydown', this.onKeyDown);
    window.addEventListener('keyup', this.onKeyUp);
    window.addEventListener('blur', this.onBlur);
  }

  public setKeyboardOrbitGate(gate: () => boolean): void {
    this.keyboardOrbitGate = gate;
  }

  /** Normalized zoom in [0, 1], where 0 is zoomed out (maxDistance) and 1 is zoomed in (minDistance). */
  public getZoomNormalized(): number {
    return THREE.MathUtils.clamp(
      (this.maxDistance - this.distance) / (this.maxDistance - this.minDistance),
      0,
      1
    );
  }

  public setZoomNormalized(normalized: number): void {
    const clamped = THREE.MathUtils.clamp(normalized, 0, 1);
    const nextDist = THREE.MathUtils.lerp(this.maxDistance, this.minDistance, clamped);
    if (Math.abs(nextDist - this.distance) > 1e-4) {
      this.distance = nextDist;
      this.notifyZoomChange();
    }
  }

  public adjustZoom(deltaNormalized: number): void {
    this.setZoomNormalized(this.getZoomNormalized() + deltaNormalized);
  }

  public setOnZoomChange(cb: (normalized: number) => void): void {
    this.onZoomChangeCallback = cb;
    cb(this.getZoomNormalized());
  }

  private notifyZoomChange(): void {
    if (this.onZoomChangeCallback) {
      this.onZoomChangeCallback(this.getZoomNormalized());
    }
  }

  private readonly onKeyDown = (e: KeyboardEvent): void => {
    if (
      e.code === 'ArrowUp' ||
      e.code === 'ArrowDown' ||
      e.code === 'ArrowLeft' ||
      e.code === 'ArrowRight'
    ) {
      this.orbitKeys.add(e.code);
      if (this.keyboardOrbitGate()) {
        e.preventDefault();
      }
    }
  };

  private readonly onKeyUp = (e: KeyboardEvent): void => {
    this.orbitKeys.delete(e.code);
  };

  private readonly onBlur = (): void => {
    this.orbitKeys.clear();
  };

  /** Returns true if the last pointer interaction was a clean click/tap (not a camera drag or pinch). */
  public wasClick(): boolean {
    if (this.hadMultiTouch) return false;
    const threshold = this.lastPointerType === 'touch' ? 12 : 6;
    return this.dragDistance < threshold;
  }

  private getPinchDistance(): number {
    const pts = Array.from(this.activePointers.values());
    if (pts.length < 2) return 0;
    return Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
  }

  private readonly onPointerDown = (e: PointerEvent): void => {
    this.lastPointerType = e.pointerType;
    if (this.activePointers.size === 0) {
      this.dragDistance = 0;
      this.hadMultiTouch = false;
    }
    this.activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (this.activePointers.size >= 2) {
      this.hadMultiTouch = true;
      this.lastPinchDistance = this.getPinchDistance();
    } else {
      this.lastPinchDistance = null;
    }
    this.domElement.classList.add('dragging');
  };

  private readonly onPointerMove = (e: PointerEvent): void => {
    const prev = this.activePointers.get(e.pointerId);
    if (!prev) return;

    const dx = e.clientX - prev.x;
    const dy = e.clientY - prev.y;
    prev.x = e.clientX;
    prev.y = e.clientY;
    this.dragDistance += Math.hypot(dx, dy);

    if (this.activePointers.size >= 2) {
      const pinchDist = this.getPinchDistance();
      if (this.lastPinchDistance !== null && pinchDist > 0) {
        const delta = this.lastPinchDistance - pinchDist;
        this.distance = THREE.MathUtils.clamp(
          this.distance + delta * 0.025,
          this.minDistance,
          this.maxDistance
        );
        this.notifyZoomChange();
      }
      this.lastPinchDistance = pinchDist;
      return;
    }

    const sensitivityYaw = e.pointerType === 'touch' ? 0.0075 : 0.0065;
    const sensitivityPitch = e.pointerType === 'touch' ? 0.006 : 0.0055;
    this.yaw -= dx * sensitivityYaw;
    this.pitch = THREE.MathUtils.clamp(
      this.pitch + dy * sensitivityPitch,
      this.minPitch,
      this.maxPitch
    );
    if (this.dragDistance >= 4) {
      this.freeLookActive = true;
    }
  };

  private readonly onPointerUp = (e: PointerEvent): void => {
    if (!this.activePointers.has(e.pointerId)) return;
    this.activePointers.delete(e.pointerId);
    if (this.activePointers.size < 2) {
      this.lastPinchDistance = null;
    }
    if (this.activePointers.size === 0) {
      this.domElement.classList.remove('dragging');
    }
  };

  private readonly onWheel = (e: WheelEvent): void => {
    e.preventDefault();
    this.distance = THREE.MathUtils.clamp(
      this.distance + e.deltaY * 0.005,
      this.minDistance,
      this.maxDistance
    );
    this.notifyZoomChange();
  };

  /** Returns true while a mouse button or touch pointer is actively dragging on the canvas. */
  public isDragging(): boolean {
    return this.activePointers.size > 0;
  }

  /** Cancels temporary mouse free-look so lock-back mode immediately returns behind the back. */
  public clearFreeLook(): void {
    this.freeLookActive = false;
  }

  /** Locks the camera yaw behind an entity's facing direction (facingYaw + PI) and levels pitch to eye height. */
  public followBackYaw(facingYaw: number, dt: number, snap = false): void {
    const targetYaw = facingYaw + Math.PI;
    if (snap) {
      this.freeLookActive = false;
      this.yaw = targetYaw;
      this.pitch = this.eyeLevelPitch;
      return;
    }
    if (this.freeLookActive) return;
    const alpha = 1 - Math.exp(-14 * dt);
    const diff = Math.atan2(Math.sin(targetYaw - this.yaw), Math.cos(targetYaw - this.yaw));
    this.yaw += diff * alpha;
    this.pitch += (this.eyeLevelPitch - this.pitch) * alpha;
  }

  public update(
    targetWorldPos: THREE.Vector3,
    dt: number,
    indoorMode = false,
    smoothScale = 1
  ): void {
    if (this.keyboardOrbitGate()) {
      const yawInput =
        (this.orbitKeys.has('ArrowLeft') ? 1 : 0) -
        (this.orbitKeys.has('ArrowRight') ? 1 : 0);
      const pitchInput =
        (this.orbitKeys.has('ArrowDown') ? 1 : 0) -
        (this.orbitKeys.has('ArrowUp') ? 1 : 0);
      if (yawInput !== 0) {
        this.yaw += yawInput * this.keyYawSpeed * dt;
      }
      if (pitchInput !== 0) {
        this.pitch = THREE.MathUtils.clamp(
          this.pitch + pitchInput * this.keyPitchSpeed * dt,
          this.minPitch,
          this.maxPitch
        );
      }
    }

    this.desiredTarget.set(
      targetWorldPos.x,
      targetWorldPos.y + 1.25,
      targetWorldPos.z
    );

    const clampedSmooth = THREE.MathUtils.clamp(smoothScale, 0.1, 1);
    if (!this.initialized) {
      this.currentTarget.copy(this.desiredTarget);
      this.initialized = true;
    } else {
      const followAlpha = 1 - Math.exp(-8.5 * clampedSmooth * dt);
      this.currentTarget.lerp(this.desiredTarget, followAlpha);
    }

    const effectiveDist = indoorMode ? Math.min(this.distance, 6.2) : this.distance;
    const horiz = Math.cos(this.pitch) * effectiveDist;
    const vert = Math.sin(this.pitch) * effectiveDist;

    this.desiredPos.set(
      this.currentTarget.x + Math.sin(this.yaw) * horiz,
      this.currentTarget.y + vert,
      this.currentTarget.z + Math.cos(this.yaw) * horiz
    );

    // Prevent camera from dipping below the rolling meadow terrain (or room floor)
    const groundClearance = indoorMode
      ? 0.55
      : getTerrainHeight(this.desiredPos.x, this.desiredPos.z) + 0.65;
    if (this.desiredPos.y < groundClearance) {
      this.desiredPos.y = groundClearance;
    }

    const posAlpha = 1 - Math.exp(-12 * clampedSmooth * dt);
    this.camera.position.lerp(this.desiredPos, posAlpha);
    this.camera.lookAt(this.currentTarget);

    if (this.dizzyAmount > 0.01) {
      const d = THREE.MathUtils.clamp(this.dizzyAmount, 0, 1);
      this.dizzyPhase += dt * (4.2 + d * 6.8);
      this.camera.rotation.z += Math.sin(this.dizzyPhase) * d * 0.22;
      this.camera.position.y += Math.cos(this.dizzyPhase * 1.15) * d * 0.08;
    }
  }

  /**
   * Smoothly guides the camera to a cinematic position and look-at target (e.g., story cutscene).
   * Keeps internal target synced so returning to normal orbit follow is seamless.
   */
  public updateCinematic(
    desiredCamPos: THREE.Vector3,
    desiredLookTarget: THREE.Vector3,
    dt: number,
    smoothSpeed = 3.2,
    lookSmoothSpeed = smoothSpeed
  ): void {
    const posAlpha = 1 - Math.exp(-smoothSpeed * dt);
    const lookAlpha = 1 - Math.exp(-lookSmoothSpeed * dt);
    if (!this.initialized) {
      this.currentTarget.copy(desiredLookTarget);
      this.camera.position.copy(desiredCamPos);
      this.initialized = true;
    } else {
      this.currentTarget.lerp(desiredLookTarget, lookAlpha);
      this.camera.position.lerp(desiredCamPos, posAlpha);
    }
    this.camera.lookAt(this.currentTarget);
  }

  /**
   * Immediately snaps the camera and internal look target to a cinematic pose (zero velocity lag),
   * while keeping internal state synced so subsequent smooth transitions are seamless.
   */
  public snapCinematic(camPos: THREE.Vector3, lookTarget: THREE.Vector3): void {
    this.currentTarget.copy(lookTarget);
    this.camera.position.copy(camPos);
    this.initialized = true;
    this.camera.lookAt(this.currentTarget);
  }
}
