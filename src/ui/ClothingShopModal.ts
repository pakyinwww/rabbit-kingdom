import {
  BOUTIQUE_OUTFIT_IDS,
  ITEMS,
  SHOPKEEPER_FEATURED_OUTFITS,
  getItemDescription,
  getItemName,
  type ItemDefinition,
} from '../data/items';
import { getLocale, t } from '../i18n/translations';
import type { InventorySystem } from '../systems/InventorySystem';

export interface ClothingShopContext {
  buyerId: string;
  buyerName: string;
  sellerId: string;
  sellerName: string;
  sellerSwatchColor: string;
}

export interface ClothingShopModalCallbacks {
  getContext: () => ClothingShopContext | null;
  onBuyOutfit: (buyerId: string, sellerId: string, itemId: string, equipImmediately: boolean) => void;
  onEquipOwned: (buyerId: string, itemId: string) => void;
  onOpenChange?: (isOpen: boolean) => void;
}

const BOUTIQUE_SET = new Set(BOUTIQUE_OUTFIT_IDS);

/**
 * Boutique Clothing Stall modal allowing the active rabbit to buy and try on outfits
 * whenever a rotating shopkeeper rabbit (Chloe, Maple, or Velvet) is staffing the stall.
 */
export class ClothingShopModal {
  private readonly rootEl: HTMLElement;
  private readonly titleEl: HTMLElement;
  private readonly sellerSwatchEl: HTMLElement;
  private readonly sellerLabelEl: HTMLElement;
  private readonly closeBtn: HTMLButtonElement;
  private readonly bodyEl: HTMLElement;
  private readonly footerHintEl: HTMLElement;

  private readonly inventory: InventorySystem;
  private readonly callbacks: ClothingShopModalCallbacks;

  private open = false;
  private toastMessage: string | null = null;
  private toastTimeout: number | null = null;

  constructor(inventory: InventorySystem, callbacks: ClothingShopModalCallbacks) {
    this.inventory = inventory;
    this.callbacks = callbacks;

    this.rootEl = document.getElementById('clothing-shop-modal') as HTMLElement;
    this.titleEl = document.getElementById('clothing-shop-title') as HTMLElement;
    this.sellerSwatchEl = document.getElementById('clothing-shop-seller-swatch') as HTMLElement;
    this.sellerLabelEl = document.getElementById('clothing-shop-seller-label') as HTMLElement;
    this.closeBtn = document.getElementById('clothing-shop-close-btn') as HTMLButtonElement;
    this.bodyEl = document.getElementById('clothing-shop-body') as HTMLElement;
    this.footerHintEl = document.getElementById('clothing-shop-footer-hint') as HTMLElement;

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

  public openShop(): void {
    if (!this.callbacks.getContext()) return;
    this.toastMessage = null;
    this.open = true;
    this.rootEl.classList.remove('hidden');
    this.render();
    this.callbacks.onOpenChange?.(true);
  }

  public close(): void {
    if (!this.open) return;
    this.open = false;
    this.toastMessage = null;
    if (this.toastTimeout !== null) {
      window.clearTimeout(this.toastTimeout);
      this.toastTimeout = null;
    }
    this.rootEl.classList.add('hidden');
    this.callbacks.onOpenChange?.(false);
  }

  public refresh(): void {
    if (this.open) {
      this.render();
    }
  }

  private showToast(msg: string): void {
    this.toastMessage = msg;
    if (this.toastTimeout !== null) {
      window.clearTimeout(this.toastTimeout);
    }
    this.toastTimeout = window.setTimeout(() => {
      this.toastMessage = null;
      this.toastTimeout = null;
      if (this.open) {
        this.renderFooter();
      }
    }, 3200);
    this.renderFooter();
  }

  private renderFooter(): void {
    const tr = t().clothingStall;
    if (this.toastMessage) {
      this.footerHintEl.textContent = this.toastMessage;
      this.footerHintEl.classList.add('toast-active');
    } else {
      this.footerHintEl.textContent = tr.footerHint;
      this.footerHintEl.classList.remove('toast-active');
    }
  }

  private getSortedOutfits(sellerId: string): ItemDefinition[] {
    const featured = new Set(SHOPKEEPER_FEATURED_OUTFITS[sellerId] ?? []);
    const allOutfits = Object.values(ITEMS).filter(
      (item) => item.category === 'equipment' && item.slot === 'outfit'
    );

    const priority = (item: ItemDefinition): number => {
      if (featured.has(item.id)) return 0;
      if (BOUTIQUE_SET.has(item.id)) return 1;
      return 2;
    };

    return allOutfits.sort((a, b) => {
      const pa = priority(a);
      const pb = priority(b);
      if (pa !== pb) return pa - pb;
      return 0;
    });
  }

  private render(): void {
    const ctx = this.callbacks.getContext();
    if (!ctx) {
      this.close();
      return;
    }

    const locale = getLocale();
    const tr = t().clothingStall;
    const state = this.inventory.getState(ctx.buyerId);
    const wornOutfitId = state.equipped.outfit ?? null;
    const ownedInBag = new Set(state.backpack.filter((e) => e.count > 0).map((e) => e.itemId));
    const featured = new Set(SHOPKEEPER_FEATURED_OUTFITS[ctx.sellerId] ?? []);

    this.titleEl.textContent = tr.shopTitle;
    this.sellerSwatchEl.style.background = ctx.sellerSwatchColor;
    this.sellerLabelEl.textContent = `${tr.shopkeeperPrefix}${ctx.sellerName}`;
    this.renderFooter();

    const outfits = this.getSortedOutfits(ctx.sellerId);
    this.bodyEl.innerHTML = '';

    const list = document.createElement('div');
    list.className = 'clothing-shop-list';

    for (const def of outfits) {
      const isWearing = wornOutfitId === def.id;
      const isInBag = ownedInBag.has(def.id);
      const isFeatured = featured.has(def.id);
      const isExclusive = BOUTIQUE_SET.has(def.id);

      const card = document.createElement('div');
      card.className = 'clothing-shop-card';
      if (isFeatured) card.classList.add('featured');
      if (isWearing) card.classList.add('wearing');

      const main = document.createElement('div');
      main.className = 'clothing-shop-main';

      const iconEl = document.createElement('span');
      iconEl.className = 'clothing-shop-icon';
      iconEl.textContent = def.icon;

      const info = document.createElement('div');
      info.className = 'clothing-shop-info';

      const titleRow = document.createElement('div');
      titleRow.className = 'clothing-shop-title-row';

      const nameEl = document.createElement('span');
      nameEl.className = 'clothing-shop-name';
      nameEl.textContent = getItemName(def.id, locale);
      titleRow.appendChild(nameEl);

      if (def.outfitSpec) {
        const swatches = document.createElement('span');
        swatches.className = 'clothing-shop-swatches';
        swatches.setAttribute('aria-hidden', 'true');
        const dot1 = document.createElement('span');
        dot1.className = 'clothing-shop-swatch-dot';
        dot1.style.background = def.outfitSpec.shirtColor;
        swatches.appendChild(dot1);
        const secondColor = def.outfitSpec.skirtColor ?? def.outfitSpec.bowColor;
        if (secondColor && secondColor !== def.outfitSpec.shirtColor) {
          const dot2 = document.createElement('span');
          dot2.className = 'clothing-shop-swatch-dot';
          dot2.style.background = secondColor;
          swatches.appendChild(dot2);
        }
        titleRow.appendChild(swatches);
      }

      if (isFeatured) {
        const badge = document.createElement('span');
        badge.className = 'clothing-shop-badge featured';
        badge.textContent = tr.featuredBadge;
        titleRow.appendChild(badge);
      } else if (isExclusive) {
        const badge = document.createElement('span');
        badge.className = 'clothing-shop-badge exclusive';
        badge.textContent = tr.exclusiveBadge;
        titleRow.appendChild(badge);
      }

      const descEl = document.createElement('p');
      descEl.className = 'clothing-shop-desc';
      descEl.textContent = getItemDescription(def.id, locale);

      info.append(titleRow, descEl);
      main.append(iconEl, info);

      const actions = document.createElement('div');
      actions.className = 'clothing-shop-actions';

      if (isWearing) {
        const wearingBadge = document.createElement('span');
        wearingBadge.className = 'clothing-shop-status-pill wearing';
        wearingBadge.textContent = tr.wearingBadge;
        actions.appendChild(wearingBadge);
      } else if (isInBag) {
        const ownedBadge = document.createElement('span');
        ownedBadge.className = 'clothing-shop-status-pill owned';
        ownedBadge.textContent = tr.ownedBadge;

        const wearBtn = document.createElement('button');
        wearBtn.type = 'button';
        wearBtn.className = 'clothing-shop-btn secondary';
        wearBtn.textContent = tr.wearNowBtn;
        wearBtn.addEventListener('click', () => {
          this.callbacks.onEquipOwned(ctx.buyerId, def.id);
          this.showToast(tr.equippedToast.replace('{name}', getItemName(def.id, locale)));
        });
        actions.append(ownedBadge, wearBtn);
      } else {
        const buyWearBtn = document.createElement('button');
        buyWearBtn.type = 'button';
        buyWearBtn.className = 'clothing-shop-btn primary';
        buyWearBtn.textContent = tr.buyAndWearBtn;
        buyWearBtn.addEventListener('click', () => {
          this.callbacks.onBuyOutfit(ctx.buyerId, ctx.sellerId, def.id, true);
          this.showToast(tr.boughtAndWoreToast.replace('{name}', getItemName(def.id, locale)));
        });

        const buyBagBtn = document.createElement('button');
        buyBagBtn.type = 'button';
        buyBagBtn.className = 'clothing-shop-btn secondary';
        buyBagBtn.textContent = tr.buyToBagBtn;
        buyBagBtn.addEventListener('click', () => {
          this.callbacks.onBuyOutfit(ctx.buyerId, ctx.sellerId, def.id, false);
          this.showToast(tr.boughtToBagToast.replace('{name}', getItemName(def.id, locale)));
        });

        actions.append(buyWearBtn, buyBagBtn);
      }

      card.append(main, actions);
      list.appendChild(card);
    }

    this.bodyEl.appendChild(list);
  }
}
