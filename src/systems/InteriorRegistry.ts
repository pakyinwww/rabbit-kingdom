import * as THREE from 'three';

export interface InteriorWithRoot {
  root: THREE.Group;
}

export interface LazyInteriorHandle<T extends InteriorWithRoot> {
  readonly id: string;
  readonly proxy: T;
  readonly isBuilt: () => boolean;
  readonly setVisibleIfBuilt: (visible: boolean) => void;
  readonly notifyLeaveIfBuilt: () => void;
}

interface InternalEntry<T extends InteriorWithRoot = InteriorWithRoot> {
  readonly id: string;
  readonly handle: LazyInteriorHandle<T>;
  readonly group?: string;
}

/**
 * Data-driven registry for lazy-constructed 3D interior scenes.
 * Centralizes proxy creation, visibility toggling, and `onLeave` hooks so adding
 * a new interior never requires duplicating hide/leave boilerplate across `main.ts`.
 */
export class InteriorRegistry {
  private readonly scene: THREE.Scene;
  private readonly entries = new Map<string, InternalEntry>();

  constructor(scene: THREE.Scene) {
    this.scene = scene;
  }

  public register<T extends InteriorWithRoot>(
    id: string,
    build: () => T,
    options?: {
      group?: string;
      onLeave?: (instance: T) => void;
    }
  ): LazyInteriorHandle<T> {
    let instance: T | null = null;
    const get = (): T => {
      if (!instance) {
        instance = build();
        this.scene.add(instance.root);
      }
      return instance;
    };

    const proxy = new Proxy({} as T, {
      get(_target, prop) {
        const inst = get();
        const val = Reflect.get(inst, prop, inst);
        return typeof val === 'function' ? val.bind(inst) : val;
      },
      set(_target, prop, value) {
        const inst = get();
        return Reflect.set(inst, prop, value, inst);
      },
    });

    const handle: LazyInteriorHandle<T> = {
      id,
      proxy,
      isBuilt: () => instance !== null,
      setVisibleIfBuilt: (visible: boolean) => {
        if (instance) instance.root.visible = visible;
      },
      notifyLeaveIfBuilt: () => {
        if (instance && options?.onLeave) {
          options.onLeave(instance);
        }
      },
    };

    this.entries.set(id, {
      id,
      handle: handle as unknown as LazyInteriorHandle<InteriorWithRoot>,
      group: options?.group,
    });
    return handle;
  }

  public isBuilt(id: string): boolean {
    return this.entries.get(id)?.handle.isBuilt() ?? false;
  }

  public setVisibleIfBuilt(id: string, visible: boolean): void {
    this.entries.get(id)?.handle.setVisibleIfBuilt(visible);
  }

  /**
   * Hides all registered built interiors, or only those belonging to `group`.
   * Optionally invokes each interior's `onLeave` callback before hiding.
   */
  public hideAll(options?: { group?: string; notifyLeave?: boolean; exceptId?: string }): void {
    for (const entry of this.entries.values()) {
      if (options?.group && entry.group !== options.group) continue;
      if (options?.exceptId && entry.id === options.exceptId) continue;
      if (options?.notifyLeave) {
        entry.handle.notifyLeaveIfBuilt();
      }
      entry.handle.setVisibleIfBuilt(false);
    }
  }

  /**
   * Shows only `activeId` (building it if needed) and hides every other built interior.
   */
  public showOnly(activeId: string, notifyLeaveOthers = false): void {
    this.hideAll({ exceptId: activeId, notifyLeave: notifyLeaveOthers });
    const target = this.entries.get(activeId);
    if (target) {
      target.handle.proxy.root.visible = true;
    }
  }
}
