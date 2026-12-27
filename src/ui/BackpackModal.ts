import {
  EQUIPMENT_SLOTS,
  getItemDef,
  getItemDescription,
  getItemName,
  type EquipmentSlot,
} from '../data/items';
import { getLocale, t } from '../i18n/translations';
import type { InventorySystem } from '../systems/InventorySystem';

export type BackpackTab = 'backpack' | 'equipment';
type BackpackFilter = 'all' | 'equipment' | 'consumable';

export interface ActiveRabbitContext {
  id: string;
  name: string;
  swatchColor: string;
  nearBbq?: boolean;
  nearbyRabbit?: {
    id: string;
    name: string;
  } | null;
}

export interface BackpackModalCallbacks {
  getContext: () => ActiveRabbitContext;
  onUseConsumable: (rabbitId: string, itemId: string) => void;
  onGrillFishAtBbq?: () => void;
  onGiftItem: (
    fromRabbitId: string,
    toRabbitId: string,
    itemId: string,
    fromSlot?: EquipmentSlot
  ) => void;
  onOpenChange?: (isOpen: boolean, activeTab: BackpackTab) => void;
}

/**
 * Merged Backpack & Equipment modal dialog for the currently controlled rabbit doll.
 */
export class BackpackModal {
  private readonly rootEl: HTMLElement;
  private readonly rabbitSwatchEl: HTMLElement;
  private readonly rabbitNameEl: HTMLElement;
  private readonly tabBackpackBtn: HTMLButtonElement;
  private readonly tabEquipmentBtn: HTMLButtonElement;
  private readonly closeBtn: HTMLButtonElement;
  private readonly bodyEl: HTMLElement;
  private readonly footerHintEl: HTMLElement;

  private readonly inventory: InventorySystem;
  private readonly callbacks: BackpackModalCallbacks;

  private open = false;
  private activeTab: BackpackTab = 'backpack';
  private filter: BackpackFilter = 'all';

  constructor(inventory: InventorySystem, callbacks: BackpackModalCallbacks) {
    this.inventory = inventory;
    this.callbacks = callbacks;

    this.rootEl = document.getElementById('backpack-modal') as HTMLElement;
    this.rabbitSwatchEl = document.getElementById('backpack-rabbit-swatch') as HTMLElement;
    this.rabbitNameEl = document.getElementById('backpack-rabbit-name') as HTMLElement;
    this.tabBackpackBtn = document.getElementById('backpack-tab-bag') as HTMLButtonElement;
    this.tabEquipmentBtn = document.getElementById('backpack-tab-equip') as HTMLButtonElement;
    this.closeBtn = document.getElementById('backpack-close-btn') as HTMLButtonElement;
    this.bodyEl = document.getElementById('backpack-body') as HTMLElement;
    this.footerHintEl = document.getElementById('backpack-footer-hint') as HTMLElement;

    this.tabBackpackBtn.addEventListener('click', () => {
      this.activeTab = 'backpack';
      this.render();
      this.callbacks.onOpenChange?.(this.open, this.activeTab);
    });

    this.tabEquipmentBtn.addEventListener('click', () => {
      this.activeTab = 'equipment';
      this.render();
      this.callbacks.onOpenChange?.(this.open, this.activeTab);
    });

    this.closeBtn.addEventListener('click', () => this.close());
    this.rootEl.addEventListener('click', (e) => {
      if (e.target === this.rootEl) {
        this.close();
      }
    });

    this.inventory.onChange(() => {
      if (this.open) {
        this.render();
      }
    });
  }

  public isOpen(): boolean {
    return this.open;
  }

  public getActiveTab(): BackpackTab {
    return this.activeTab;
  }

  public openTab(tab: BackpackTab): void {
    this.activeTab = tab;
    this.open = true;
    this.rootEl.classList.remove('hidden');
    this.render();
    this.callbacks.onOpenChange?.(true, this.activeTab);
  }

  public toggleTab(tab: BackpackTab): void {
    if (this.open && this.activeTab === tab) {
      this.close();
    } else {
      this.openTab(tab);
    }
  }

  public close(): void {
    if (!this.open) return;
    this.open = false;
    this.rootEl.classList.add('hidden');
    this.callbacks.onOpenChange?.(false, this.activeTab);
  }

  public refresh(): void {
    if (this.open) {
      this.render();
    }
  }

  private render(): void {
    const locale = getLocale();
    const tr = t().inventory;
    const ctx = this.callbacks.getContext();
    const state = this.inventory.getState(ctx.id);
    const totalCount = this.inventory.getTotalItemCount(ctx.id);

    this.rabbitSwatchEl.style.background = ctx.swatchColor;
    this.rabbitNameEl.textContent = `${ctx.name}${tr.ownerSuffix}`;

    this.tabBackpackBtn.textContent = `${tr.tabBackpack} (${totalCount})`;
    this.tabEquipmentBtn.textContent = tr.tabEquipment;
    this.tabBackpackBtn.classList.toggle('active', this.activeTab === 'backpack');
    this.tabEquipmentBtn.classList.toggle('active', this.activeTab === 'equipment');
    this.tabBackpackBtn.setAttribute('aria-selected', String(this.activeTab === 'backpack'));
    this.tabEquipmentBtn.setAttribute('aria-selected', String(this.activeTab === 'equipment'));

    this.footerHintEl.textContent = ctx.nearbyRabbit
      ? `${tr.giftReadyPrefix}${ctx.nearbyRabbit.name}`
      : tr.giftHint;

    this.bodyEl.innerHTML = '';

    if (this.activeTab === 'equipment') {
      this.renderEquipmentTab(ctx, state.equipped, locale);
    } else {
      this.renderBackpackTab(ctx, state.backpack, locale);
    }
  }

  private renderEquipmentTab(
    ctx: ActiveRabbitContext,
    equipped: Partial<Record<EquipmentSlot, string | null>>,
    locale: 'zh-TW' | 'en'
  ): void {
    const tr = t().inventory;
    const list = document.createElement('div');
    list.className = 'equip-slot-list';

    for (const slot of EQUIPMENT_SLOTS) {
      const card = document.createElement('div');
      card.className = 'equip-slot-card';
      const itemId = equipped[slot] ?? null;
      const def = itemId ? getItemDef(itemId) : undefined;

      const header = document.createElement('div');
      header.className = 'equip-slot-head';

      const slotBadge = document.createElement('span');
      slotBadge.className = 'equip-slot-label';
      slotBadge.textContent = tr.slots[slot];
      header.appendChild(slotBadge);

      if (def) {
        const rarity = document.createElement('span');
        rarity.className = `item-rarity rarity-${def.rarity}`;
        rarity.textContent = tr.rarity[def.rarity];
        header.appendChild(rarity);
      }

      card.appendChild(header);

      const content = document.createElement('div');
      content.className = 'equip-slot-content';

      if (def && itemId) {
        const iconEl = document.createElement('span');
        iconEl.className = 'item-icon';
        iconEl.textContent = def.icon;

        const info = document.createElement('div');
        info.className = 'item-info';
        const nameEl = document.createElement('div');
        nameEl.className = 'item-name';
        nameEl.textContent = getItemName(itemId, locale);
        const descEl = document.createElement('div');
        descEl.className = 'item-desc';
        descEl.textContent = getItemDescription(itemId, locale);
        info.append(nameEl, descEl);

        const actions = document.createElement('div');
        actions.className = 'item-actions';

        const unequipBtn = document.createElement('button');
        unequipBtn.type = 'button';
        unequipBtn.className = 'inv-action-btn secondary';
        unequipBtn.textContent = tr.btnUnequip;
        unequipBtn.addEventListener('click', () => {
          this.inventory.unequipSlot(ctx.id, slot);
        });
        actions.appendChild(unequipBtn);

        if (ctx.nearbyRabbit) {
          const target = ctx.nearbyRabbit;
          const giftBtn = document.createElement('button');
          giftBtn.type = 'button';
          giftBtn.className = 'inv-action-btn gift';
          giftBtn.textContent = `${tr.btnGiftTo}${target.name} 🎁`;
          giftBtn.addEventListener('click', () => {
            this.callbacks.onGiftItem(ctx.id, target.id, itemId, slot);
          });
          actions.appendChild(giftBtn);
        }

        content.append(iconEl, info, actions);
      } else {
        const emptyText = document.createElement('span');
        emptyText.className = 'equip-empty-text';
        emptyText.textContent = slot === 'outfit' ? tr.outfitBarePlush : tr.slotEmpty;

        const pickBtn = document.createElement('button');
        pickBtn.type = 'button';
        pickBtn.className = 'inv-action-btn secondary';
        pickBtn.textContent = tr.btnPickFromBag;
        pickBtn.addEventListener('click', () => {
          this.activeTab = 'backpack';
          this.filter = 'equipment';
          this.render();
          this.callbacks.onOpenChange?.(this.open, this.activeTab);
        });
        content.append(emptyText, pickBtn);
      }

      card.appendChild(content);
      list.appendChild(card);
    }

    this.bodyEl.appendChild(list);
  }

  private renderBackpackTab(
    ctx: ActiveRabbitContext,
    entries: Array<{ itemId: string; count: number }>,
    locale: 'zh-TW' | 'en'
  ): void {
    const tr = t().inventory;

    const filterRow = document.createElement('div');
    filterRow.className = 'backpack-filters';
    const filters: Array<{ key: BackpackFilter; label: string }> = [
      { key: 'all', label: tr.filterAll },
      { key: 'equipment', label: tr.filterEquipment },
      { key: 'consumable', label: tr.filterConsumable },
    ];
    for (const f of filters) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `backpack-filter-btn${this.filter === f.key ? ' active' : ''}`;
      btn.textContent = f.label;
      btn.addEventListener('click', () => {
        this.filter = f.key;
        this.render();
      });
      filterRow.appendChild(btn);
    }
    this.bodyEl.appendChild(filterRow);

    const filtered = entries.filter((e) => {
      const def = getItemDef(e.itemId);
      if (!def) return false;
      if (this.filter === 'all') return true;
      return def.category === this.filter;
    });

    if (filtered.length === 0) {
      const empty = document.createElement('p');
      empty.className = 'backpack-empty';
      empty.textContent = tr.emptyBag;
      this.bodyEl.appendChild(empty);
      return;
    }

    const list = document.createElement('div');
    list.className = 'backpack-item-list';

    for (const entry of filtered) {
      const def = getItemDef(entry.itemId);
      if (!def) continue;

      const row = document.createElement('div');
      row.className = 'backpack-item-card';

      const iconWrap = document.createElement('div');
      iconWrap.className = 'item-icon-wrap';
      const iconEl = document.createElement('span');
      iconEl.className = 'item-icon';
      iconEl.textContent = def.icon;
      iconWrap.appendChild(iconEl);
      if (entry.count > 1) {
        const badge = document.createElement('span');
        badge.className = 'item-count-badge';
        badge.textContent = `×${entry.count}`;
        iconWrap.appendChild(badge);
      }

      const info = document.createElement('div');
      info.className = 'item-info';

      const titleRow = document.createElement('div');
      titleRow.className = 'item-title-row';
      const nameEl = document.createElement('span');
      nameEl.className = 'item-name';
      nameEl.textContent = getItemName(entry.itemId, locale);
      titleRow.appendChild(nameEl);

      const tagEl = document.createElement('span');
      tagEl.className = `item-rarity rarity-${def.rarity}`;
      tagEl.textContent = def.slot ? tr.slots[def.slot] : tr.consumableTag;
      titleRow.appendChild(tagEl);

      const descEl = document.createElement('div');
      descEl.className = 'item-desc';
      descEl.textContent = getItemDescription(entry.itemId, locale);

      info.append(titleRow, descEl);

      const actions = document.createElement('div');
      actions.className = 'item-actions';

      if (def.category === 'equipment' && def.slot) {
        const equipBtn = document.createElement('button');
        equipBtn.type = 'button';
        equipBtn.className = 'inv-action-btn primary';
        equipBtn.textContent = tr.btnEquip;
        equipBtn.addEventListener('click', () => {
          this.inventory.equipItem(ctx.id, entry.itemId);
        });
        actions.appendChild(equipBtn);
      } else if (def.category === 'consumable') {
        if (entry.itemId === 'food_fish_pond' && ctx.nearBbq && this.callbacks.onGrillFishAtBbq) {
          const grillBtn = document.createElement('button');
          grillBtn.type = 'button';
          grillBtn.className = 'inv-action-btn primary';
          grillBtn.textContent = t().bbq.backpackGrillBtn;
          grillBtn.addEventListener('click', () => {
            this.close();
            this.callbacks.onGrillFishAtBbq?.();
          });
          actions.appendChild(grillBtn);
        }
        const useBtn = document.createElement('button');
        useBtn.type = 'button';
        useBtn.className =
          entry.itemId === 'food_fish_pond' && ctx.nearBbq
            ? 'inv-action-btn secondary'
            : 'inv-action-btn primary';
        useBtn.textContent =
          entry.itemId === 'photo_balloon_couple'
            ? locale === 'en'
              ? 'View 📸'
              : '查看 📸'
            : tr.btnUse;
        useBtn.addEventListener('click', () => {
          this.callbacks.onUseConsumable(ctx.id, entry.itemId);
        });
        actions.appendChild(useBtn);
      }

      if (ctx.nearbyRabbit) {
        const target = ctx.nearbyRabbit;
        const giftBtn = document.createElement('button');
        giftBtn.type = 'button';
        giftBtn.className = 'inv-action-btn gift';
        giftBtn.textContent = `${tr.btnGiftTo}${target.name} 🎁`;
        giftBtn.addEventListener('click', () => {
          this.callbacks.onGiftItem(ctx.id, target.id, entry.itemId);
        });
        actions.appendChild(giftBtn);
      }

      row.append(iconWrap, info, actions);
      list.appendChild(row);
    }

    this.bodyEl.appendChild(list);
  }
}
