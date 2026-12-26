import {
  EQUIPMENT_SLOTS,
  getItemDef,
  getItemName,
  type EquipmentSlot,
} from '../data/items';
import type { RabbitActor } from '../entities/rabbitFamily';
import { getLocale, t } from '../i18n/translations';
import type { InventorySystem } from '../systems/InventorySystem';

type GiftFilter = 'all' | 'consumable' | 'equipment';

export interface GiftPickerCallbacks {
  getFromRabbitId: () => string;
  onSelectGift: (
    fromRabbitId: string,
    toActor: RabbitActor,
    itemId: string,
    fromSlot?: EquipmentSlot
  ) => void;
  onClose?: (target: RabbitActor) => void;
}

/**
 * Compact bottom horizontal quick-gift bar that leaves the 3D scene completely visible
 * so the player can watch the recipient rabbit waiting, trying on gear, or munching snacks.
 */
export class GiftPicker {
  private readonly rootEl: HTMLElement;
  private readonly swatchEl: HTMLElement;
  private readonly titleEl: HTMLElement;
  private readonly filtersEl: HTMLElement;
  private readonly closeBtn: HTMLButtonElement;
  private readonly trayEl: HTMLElement;
  private readonly hintEl: HTMLElement;

  private readonly inventory: InventorySystem;
  private readonly callbacks: GiftPickerCallbacks;

  private target: RabbitActor | null = null;
  private filter: GiftFilter = 'all';

  constructor(inventory: InventorySystem, callbacks: GiftPickerCallbacks) {
    this.inventory = inventory;
    this.callbacks = callbacks;

    this.rootEl = document.getElementById('gift-picker') as HTMLElement;
    this.swatchEl = document.getElementById('gift-picker-swatch') as HTMLElement;
    this.titleEl = document.getElementById('gift-picker-title') as HTMLElement;
    this.filtersEl = document.getElementById('gift-picker-filters') as HTMLElement;
    this.closeBtn = document.getElementById('gift-picker-close-btn') as HTMLButtonElement;
    this.trayEl = document.getElementById('gift-picker-tray') as HTMLElement;
    this.hintEl = document.getElementById('gift-picker-hint') as HTMLElement;

    this.closeBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      this.close();
    });

    this.inventory.onChange(() => {
      if (this.target) {
        this.render();
      }
    });
  }

  public isOpen(): boolean {
    return this.target !== null;
  }

  public getTarget(): RabbitActor | null {
    return this.target;
  }

  public open(target: RabbitActor): void {
    if (this.target && this.target !== target) {
      this.close();
    }
    this.target = target;
    this.rootEl.classList.remove('hidden');
    this.render();
  }

  public close(): void {
    if (!this.target) return;
    const prev = this.target;
    this.target = null;
    this.rootEl.classList.add('hidden');
    this.callbacks.onClose?.(prev);
  }

  public refresh(): void {
    if (this.target) {
      this.render();
    }
  }

  private render(): void {
    if (!this.target) return;
    const locale = getLocale();
    const tr = t();
    const invTr = tr.inventory;
    const fromId = this.callbacks.getFromRabbitId();
    const state = this.inventory.getState(fromId);
    const targetName = tr.rabbitNames[this.target.doll.config.id] ?? this.target.doll.config.name;

    this.swatchEl.style.background = this.target.doll.config.furColor;
    this.titleEl.textContent = `${invTr.quickGiftTitlePrefix}${targetName}`;
    this.hintEl.textContent = invTr.quickGiftHint;

    this.filtersEl.innerHTML = '';
    const filters: Array<{ key: GiftFilter; label: string }> = [
      { key: 'all', label: invTr.filterAll },
      { key: 'consumable', label: invTr.filterConsumable },
      { key: 'equipment', label: invTr.filterEquipment },
    ];
    for (const f of filters) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `gift-filter-btn${this.filter === f.key ? ' active' : ''}`;
      btn.textContent = f.label;
      btn.setAttribute('role', 'tab');
      btn.setAttribute('aria-selected', String(this.filter === f.key));
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        this.filter = f.key;
        this.render();
      });
      this.filtersEl.appendChild(btn);
    }

    interface QuickGiftCandidate {
      itemId: string;
      count: number;
      fromSlot?: EquipmentSlot;
    }

    const candidates: QuickGiftCandidate[] = [];
    for (const entry of state.backpack) {
      const def = getItemDef(entry.itemId);
      if (!def || entry.count <= 0) continue;
      if (this.filter !== 'all' && def.category !== this.filter) continue;
      candidates.push({ itemId: entry.itemId, count: entry.count });
    }

    if (this.filter === 'all' || this.filter === 'equipment') {
      for (const slot of EQUIPMENT_SLOTS) {
        const equippedId = state.equipped[slot];
        if (!equippedId) continue;
        const def = getItemDef(equippedId);
        if (!def) continue;
        candidates.push({ itemId: equippedId, count: 1, fromSlot: slot });
      }
    }

    this.trayEl.innerHTML = '';
    if (candidates.length === 0) {
      const empty = document.createElement('p');
      empty.className = 'gift-picker-empty';
      empty.textContent = invTr.quickGiftEmpty;
      this.trayEl.appendChild(empty);
      return;
    }

    const recipient = this.target;
    for (const item of candidates) {
      const def = getItemDef(item.itemId);
      if (!def) continue;

      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `gift-item-chip${item.fromSlot ? ' is-worn' : ''}`;

      const iconWrap = document.createElement('span');
      iconWrap.className = 'gift-item-icon-wrap';
      const iconEl = document.createElement('span');
      iconEl.className = 'gift-item-icon';
      iconEl.textContent = def.icon;
      iconWrap.appendChild(iconEl);

      if (item.count > 1) {
        const badge = document.createElement('span');
        badge.className = 'gift-item-count';
        badge.textContent = `×${item.count}`;
        iconWrap.appendChild(badge);
      } else if (item.fromSlot) {
        const worn = document.createElement('span');
        worn.className = 'gift-item-worn-badge';
        worn.textContent = invTr.wornTag;
        iconWrap.appendChild(worn);
      }

      const nameEl = document.createElement('span');
      nameEl.className = 'gift-item-name';
      nameEl.textContent = getItemName(item.itemId, locale);

      const tagEl = document.createElement('span');
      tagEl.className = `gift-item-tag rarity-${def.rarity}`;
      tagEl.textContent = def.slot ? invTr.slots[def.slot] : invTr.consumableTag;

      btn.append(iconWrap, nameEl, tagEl);
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        this.callbacks.onSelectGift(fromId, recipient, item.itemId, item.fromSlot);
      });
      this.trayEl.appendChild(btn);
    }
  }
}
