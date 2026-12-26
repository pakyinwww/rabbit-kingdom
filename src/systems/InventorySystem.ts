import {
  ITEMS,
  STARTER_BACKPACK_ITEMS,
  type EquipmentSlot,
  type ItemDefinition,
} from '../data/items';
import type { RabbitDollConfig } from '../entities/RabbitDoll';

export interface InventoryEntry {
  itemId: string;
  count: number;
}

export type EquippedMap = Partial<Record<EquipmentSlot, string | null>>;

export interface RabbitInventoryState {
  backpack: InventoryEntry[];
  equipped: EquippedMap;
}

interface PersistedInventory {
  version: 1 | 2;
  rabbits: Record<string, RabbitInventoryState>;
}

const STORAGE_KEY = 'rabbit-kingdom.inventory.v1';
const CURRENT_VERSION = 2;

export type InventoryChangeListener = (rabbitId: string) => void;

/**
 * Per-rabbit independent backpack & 5-slot equipment manager with localStorage persistence.
 */
export class InventorySystem {
  private readonly states = new Map<string, RabbitInventoryState>();
  private readonly listeners = new Set<InventoryChangeListener>();

  constructor(configs: RabbitDollConfig[]) {
    const saved = this.loadFromStorage();
    for (const cfg of configs) {
      const defaults = this.createDefaultState(cfg);
      const restored = saved?.rabbits?.[cfg.id];
      if (restored) {
        const sanitized = this.sanitizeState(restored);
        // Migrate Phase 1 (v1) saves: auto-equip each rabbit's signature default outfit
        if (saved.version === 1 && !sanitized.equipped.outfit && defaults.equipped.outfit) {
          sanitized.equipped.outfit = defaults.equipped.outfit;
        }
        this.states.set(cfg.id, sanitized);
      } else {
        this.states.set(cfg.id, defaults);
      }
    }
    this.saveToStorage();
  }

  private createDefaultState(cfg: RabbitDollConfig): RabbitInventoryState {
    const defaultOutfitId = `outfit_${cfg.id}`;
    const equipped: EquippedMap = {
      head: null,
      neckFace: null,
      bag: null,
      hand: null,
      outfit: ITEMS[defaultOutfitId] ? defaultOutfitId : null,
    };
    const backpack: InventoryEntry[] = [];
    const addToBag = (itemId: string, count = 1) => {
      if (!ITEMS[itemId]) return;
      const existing = backpack.find((e) => e.itemId === itemId);
      if (existing) existing.count += count;
      else backpack.push({ itemId, count });
    };

    // Externalized default headwear
    if (cfg.headFlower) {
      equipped.head = 'head_flower_blue';
    } else if (cfg.outfitStyle === 'santa') {
      equipped.head = 'head_santa_hat';
    } else if (cfg.outfitStyle === 'bride') {
      equipped.head = 'head_bride_veil';
    }

    // Externalized default neck/face gear
    if (cfg.scarfColor) {
      equipped.neckFace = 'neck_red_scarf';
    }

    // Externalized default bags
    if (cfg.bunnyBag) {
      equipped.bag = 'bag_bunny_pouch';
    }

    // Externalized character signature held/special gear
    if (cfg.id === 'barnaby') {
      // 巨B starts with his glowing lightsaber equipped in hand!
      equipped.hand = 'hand_lightsaber';
    } else if (cfg.id === 'bluebell') {
      // 訓覺兔 starts with his flashlight equipped & bandit bandana in backpack!
      equipped.hand = 'hand_flashlight';
      addToBag('face_bandana', 1);
    } else if (cfg.id === 'heartie') {
      // 大B starts with his repair wrench in backpack
      addToBag('hand_wrench', 1);
    } else if (cfg.id === 'groom') {
      // 結B starts with lucky wedding red packet in backpack
      addToBag('hand_laisee', 1);
    } else if (cfg.id === 'noel') {
      // 聖誕兔 keeps a spare mug of mulled wine in her backpack
      addToBag('food_mulled_wine', 1);
    }

    // Give every rabbit the starter headwear / accessory set
    for (const starterId of STARTER_BACKPACK_ITEMS) {
      if (
        equipped.head !== starterId &&
        equipped.neckFace !== starterId &&
        equipped.bag !== starterId &&
        equipped.hand !== starterId
      ) {
        addToBag(starterId, 1);
      }
    }

    return { backpack, equipped };
  }

  private sanitizeState(raw: RabbitInventoryState): RabbitInventoryState {
    const equipped: EquippedMap = {
      head: null,
      neckFace: null,
      bag: null,
      hand: null,
      outfit: null,
    };
    if (raw.equipped && typeof raw.equipped === 'object') {
      for (const slot of ['head', 'neckFace', 'bag', 'hand', 'outfit'] as EquipmentSlot[]) {
        const id = raw.equipped[slot];
        if (typeof id === 'string' && ITEMS[id] && ITEMS[id].slot === slot) {
          equipped[slot] = id;
        }
      }
    }
    const backpack: InventoryEntry[] = [];
    if (Array.isArray(raw.backpack)) {
      for (const entry of raw.backpack) {
        if (
          entry &&
          typeof entry.itemId === 'string' &&
          ITEMS[entry.itemId] &&
          typeof entry.count === 'number' &&
          entry.count > 0
        ) {
          const existing = backpack.find((e) => e.itemId === entry.itemId);
          if (existing) existing.count += Math.floor(entry.count);
          else backpack.push({ itemId: entry.itemId, count: Math.floor(entry.count) });
        }
      }
    }
    return { backpack, equipped };
  }

  public onChange(listener: InventoryChangeListener): () => void {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  private emitChange(rabbitId: string): void {
    this.saveToStorage();
    for (const listener of this.listeners) {
      listener(rabbitId);
    }
  }

  public getState(rabbitId: string): RabbitInventoryState {
    let st = this.states.get(rabbitId);
    if (!st) {
      st = { backpack: [], equipped: { head: null, neckFace: null, bag: null, hand: null, outfit: null } };
      this.states.set(rabbitId, st);
    }
    return st;
  }

  public getEquipped(rabbitId: string): EquippedMap {
    return this.getState(rabbitId).equipped;
  }

  public getTotalItemCount(rabbitId: string): number {
    const st = this.getState(rabbitId);
    return st.backpack.reduce((sum, e) => sum + e.count, 0);
  }

  public getItemCount(rabbitId: string, itemId: string): number {
    const st = this.getState(rabbitId);
    return st.backpack.find((e) => e.itemId === itemId)?.count ?? 0;
  }

  public hasItemAnywhere(rabbitId: string, itemId: string): boolean {
    const st = this.getState(rabbitId);
    if (st.backpack.some((e) => e.itemId === itemId && e.count > 0)) return true;
    return Object.values(st.equipped).includes(itemId);
  }

  public addItem(rabbitId: string, itemId: string, count = 1): boolean {
    if (!ITEMS[itemId] || count <= 0) return false;
    const st = this.getState(rabbitId);
    const existing = st.backpack.find((e) => e.itemId === itemId);
    if (existing) {
      existing.count += count;
    } else {
      st.backpack.push({ itemId, count });
    }
    this.emitChange(rabbitId);
    return true;
  }

  public removeItem(rabbitId: string, itemId: string, count = 1): boolean {
    if (count <= 0) return false;
    const st = this.getState(rabbitId);
    const idx = st.backpack.findIndex((e) => e.itemId === itemId);
    if (idx === -1 || st.backpack[idx].count < count) return false;
    st.backpack[idx].count -= count;
    if (st.backpack[idx].count <= 0) {
      st.backpack.splice(idx, 1);
    }
    this.emitChange(rabbitId);
    return true;
  }

  /** Equips an item from the rabbit's backpack into its designated slot (swapping any current item back to backpack). */
  public equipItem(rabbitId: string, itemId: string): boolean {
    const def = ITEMS[itemId];
    if (!def || def.category !== 'equipment' || !def.slot) return false;
    const st = this.getState(rabbitId);
    const idx = st.backpack.findIndex((e) => e.itemId === itemId);
    if (idx === -1 || st.backpack[idx].count <= 0) return false;

    // Remove 1 from backpack
    st.backpack[idx].count -= 1;
    if (st.backpack[idx].count <= 0) {
      st.backpack.splice(idx, 1);
    }

    // Return previous equipped item in that slot to backpack
    const prevId = st.equipped[def.slot];
    if (prevId && ITEMS[prevId]) {
      const prevEntry = st.backpack.find((e) => e.itemId === prevId);
      if (prevEntry) prevEntry.count += 1;
      else st.backpack.push({ itemId: prevId, count: 1 });
    }

    st.equipped[def.slot] = itemId;
    this.emitChange(rabbitId);
    return true;
  }

  /** Unequips an item from a slot and puts it back into the rabbit's backpack. */
  public unequipSlot(rabbitId: string, slot: EquipmentSlot): boolean {
    const st = this.getState(rabbitId);
    const currentId = st.equipped[slot];
    if (!currentId) return false;
    st.equipped[slot] = null;
    if (ITEMS[currentId]) {
      const existing = st.backpack.find((e) => e.itemId === currentId);
      if (existing) existing.count += 1;
      else st.backpack.push({ itemId: currentId, count: 1 });
    }
    this.emitChange(rabbitId);
    return true;
  }

  /** Consumes 1 unit of a consumable item from the rabbit's backpack. */
  public useConsumable(rabbitId: string, itemId: string): ItemDefinition | null {
    const def = ITEMS[itemId];
    if (!def || def.category !== 'consumable') return null;
    if (!this.removeItem(rabbitId, itemId, 1)) return null;
    return def;
  }

  /**
   * Transfers 1 item from one rabbit (backpack or an equipped slot) to another rabbit.
   * When `autoEquip` is true and the item is equipment, the recipient immediately puts it on
   * (returning any previously worn item in that slot into the recipient's backpack).
   */
  public giftItem(
    fromRabbitId: string,
    toRabbitId: string,
    itemId: string,
    fromSlot?: EquipmentSlot,
    autoEquip = false
  ): boolean {
    const def = ITEMS[itemId];
    if (fromRabbitId === toRabbitId || !def) return false;
    const fromState = this.getState(fromRabbitId);

    if (fromSlot) {
      if (fromState.equipped[fromSlot] !== itemId) return false;
      fromState.equipped[fromSlot] = null;
    } else {
      const idx = fromState.backpack.findIndex((e) => e.itemId === itemId);
      if (idx === -1 || fromState.backpack[idx].count <= 0) return false;
      fromState.backpack[idx].count -= 1;
      if (fromState.backpack[idx].count <= 0) {
        fromState.backpack.splice(idx, 1);
      }
    }

    const toState = this.getState(toRabbitId);
    if (autoEquip && def.category === 'equipment' && def.slot) {
      const prevId = toState.equipped[def.slot];
      if (prevId && ITEMS[prevId]) {
        const prevEntry = toState.backpack.find((e) => e.itemId === prevId);
        if (prevEntry) prevEntry.count += 1;
        else toState.backpack.push({ itemId: prevId, count: 1 });
      }
      toState.equipped[def.slot] = itemId;
    } else {
      const toEntry = toState.backpack.find((e) => e.itemId === itemId);
      if (toEntry) toEntry.count += 1;
      else toState.backpack.push({ itemId, count: 1 });
    }

    this.emitChange(fromRabbitId);
    this.emitChange(toRabbitId);
    return true;
  }

  private loadFromStorage(): PersistedInventory | null {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw) as PersistedInventory;
      if (
        parsed &&
        (parsed.version === 1 || parsed.version === 2) &&
        parsed.rabbits &&
        typeof parsed.rabbits === 'object'
      ) {
        return parsed;
      }
    } catch {
      // Ignore storage errors
    }
    return null;
  }

  private saveToStorage(): void {
    try {
      const rabbits: Record<string, RabbitInventoryState> = {};
      for (const [id, st] of this.states.entries()) {
        rabbits[id] = st;
      }
      const payload: PersistedInventory = { version: CURRENT_VERSION, rabbits };
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // Ignore storage quota/privacy errors
    }
  }
}
