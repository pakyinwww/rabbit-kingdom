import * as THREE from 'three';

export type DollSocketName = 'head' | 'rightHand' | 'leftHand' | 'back' | 'torso' | 'root';

export interface PropEntry {
  readonly socket: DollSocketName;
  readonly object: THREE.Object3D;
}

/**
 * Socket-based lazy prop registry for dolls (`RabbitDoll`, `FounderWangDoll`, `FounderLeungDoll`).
 * Allows new event/activity props to be registered and toggled by ID without adding
 * dozens of ad-hoc `setXVisible()` methods and fields directly onto the doll class.
 */
export class PropAttachmentRegistry {
  private readonly sockets = new Map<DollSocketName, THREE.Object3D>();
  private readonly entries = new Map<string, PropEntry>();

  public registerSocket(name: DollSocketName, anchor: THREE.Object3D): void {
    this.sockets.set(name, anchor);
  }

  public getOrCreate<T extends THREE.Object3D>(
    propId: string,
    socket: DollSocketName,
    factory: () => T
  ): T {
    const existing = this.entries.get(propId);
    if (existing) {
      return existing.object as T;
    }
    const anchor = this.sockets.get(socket);
    if (!anchor) {
      throw new Error(`Doll socket "${socket}" is not registered`);
    }
    const object = factory();
    anchor.add(object);
    this.entries.set(propId, { socket, object });
    return object;
  }

  public get<T extends THREE.Object3D = THREE.Object3D>(propId: string): T | null {
    return (this.entries.get(propId)?.object as T) ?? null;
  }

  public setVisible(propId: string, visible: boolean): boolean {
    const entry = this.entries.get(propId);
    if (!entry) return false;
    entry.object.visible = visible;
    return true;
  }

  public hideAll(): void {
    for (const entry of this.entries.values()) {
      entry.object.visible = false;
    }
  }
}
