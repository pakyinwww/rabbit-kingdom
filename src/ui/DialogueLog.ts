import { t } from '../i18n/translations';

export type DialogueLogKind = 'cloud' | 'dialogue';

export interface DialogueLogEntry {
  rabbitId: string;
  fallbackName: string;
  furColor: string;
  shirtColor: string;
  text: string;
  kind: DialogueLogKind;
}

const MAX_HISTORY_ENTRIES = 2000;
const WINDOW_DOM_SIZE = 40;
const LAZY_LOAD_BATCH = 30;

export class DialogueLog {
  private readonly rootEl: HTMLElement | null;
  private readonly titleEl: HTMLElement | null;
  private readonly toggleBtn: HTMLButtonElement | null;
  private readonly clearBtn: HTMLButtonElement | null;
  private readonly listEl: HTMLElement | null;
  private readonly emptyEl: HTMLElement | null;
  private readonly loadMoreBtn: HTMLButtonElement | null;
  private readonly mobileBtn: HTMLButtonElement | null;
  private readonly mobileBtnLabelEl: HTMLElement | null;
  private readonly unreadDotEl: HTMLElement | null;

  private readonly history: DialogueLogEntry[] = [];
  private renderedStartIndex = 0;
  private collapsed = false;
  private mobileOpen = false;
  private isAdjustingScroll = false;
  private lastEntryKey = '';
  private lastEntryTime = 0;

  constructor() {
    this.rootEl = document.getElementById('dialogue-log');
    this.titleEl = document.getElementById('dialogue-log-title');
    this.toggleBtn = document.getElementById('dialogue-log-toggle') as HTMLButtonElement | null;
    this.clearBtn = document.getElementById('dialogue-log-clear') as HTMLButtonElement | null;
    this.listEl = document.getElementById('dialogue-log-list');
    this.emptyEl = document.getElementById('dialogue-log-empty');
    this.mobileBtn = document.getElementById('dialogue-log-mobile-btn') as HTMLButtonElement | null;
    this.mobileBtnLabelEl = document.getElementById('dialogue-log-mobile-label');
    this.unreadDotEl = document.getElementById('dialogue-log-unread-dot');

    if (this.listEl) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'dialogue-log-more hidden';
      btn.addEventListener('click', () => this.loadOlderBatch());
      this.listEl.prepend(btn);
      this.loadMoreBtn = btn;

      this.listEl.addEventListener('scroll', () => this.onListScroll(), { passive: true });
    } else {
      this.loadMoreBtn = null;
    }

    this.toggleBtn?.addEventListener('click', () => {
      if (this.isMobileLayout()) {
        this.setMobileOpen(false);
        return;
      }
      this.setCollapsed(!this.collapsed);
    });

    this.mobileBtn?.addEventListener('click', () => {
      this.setMobileOpen(!this.mobileOpen);
    });

    this.clearBtn?.addEventListener('click', () => {
      this.clear();
    });

    this.refreshLocale();
  }

  private isMobileLayout(): boolean {
    return window.matchMedia('(pointer: coarse), (max-width: 900px)').matches;
  }

  public setMobileOpen(open: boolean): void {
    this.mobileOpen = open;
    this.rootEl?.classList.toggle('mobile-open', open);
    this.mobileBtn?.classList.toggle('active', open);
    this.mobileBtn?.setAttribute('aria-expanded', String(open));
    if (open) {
      this.unreadDotEl?.classList.add('hidden');
      if (this.collapsed) {
        this.setCollapsed(false);
      } else if (this.listEl) {
        this.isAdjustingScroll = true;
        this.unloadTopToWindow();
        this.listEl.scrollTop = this.listEl.scrollHeight;
        this.isAdjustingScroll = false;
      }
    }
  }

  private createItemElement(entry: DialogueLogEntry): HTMLDivElement {
    const tr = t();
    const speakerName = tr.rabbitNames[entry.rabbitId] ?? entry.fallbackName;

    const itemEl = document.createElement('div');
    itemEl.className = `dialogue-log-item is-${entry.kind}`;

    const metaEl = document.createElement('span');
    metaEl.className = 'dialogue-log-meta';

    const swatchEl = document.createElement('span');
    swatchEl.className = 'dialogue-log-swatch';
    swatchEl.style.background = entry.furColor;
    swatchEl.style.setProperty('--shirt-color', entry.shirtColor);

    const badgeEl = document.createElement('span');
    badgeEl.className = 'dialogue-log-kind';
    badgeEl.dataset.kind = entry.kind;
    badgeEl.textContent = entry.kind === 'dialogue' ? '💬' : '☁️';
    badgeEl.title = entry.kind === 'dialogue' ? tr.dialogueLog.dialogueTag : tr.dialogueLog.cloudTag;

    const nameEl = document.createElement('span');
    nameEl.className = 'dialogue-log-speaker';
    nameEl.dataset.rabbitId = entry.rabbitId;
    nameEl.dataset.fallbackName = entry.fallbackName;
    nameEl.textContent = speakerName;

    metaEl.append(swatchEl, badgeEl, nameEl);

    const textEl = document.createElement('span');
    textEl.className = 'dialogue-log-text';
    textEl.textContent = entry.text;

    itemEl.append(metaEl, textEl);
    return itemEl;
  }

  private updateLoadMoreIndicator(): void {
    if (!this.loadMoreBtn) return;
    const remaining = this.renderedStartIndex;
    if (remaining <= 0) {
      this.loadMoreBtn.classList.add('hidden');
      return;
    }
    this.loadMoreBtn.textContent = `${t().dialogueLog.loadMore} (${remaining})`;
    this.loadMoreBtn.classList.remove('hidden');
  }

  private unloadTopToWindow(): void {
    if (!this.listEl) return;
    while (this.history.length - this.renderedStartIndex > WINDOW_DOM_SIZE) {
      const firstItem = this.listEl.querySelector('.dialogue-log-item');
      if (!firstItem) break;
      firstItem.remove();
      this.renderedStartIndex++;
    }
    this.updateLoadMoreIndicator();
  }

  private loadOlderBatch(): void {
    if (!this.listEl || this.renderedStartIndex <= 0) return;

    const nextStart = Math.max(0, this.renderedStartIndex - LAZY_LOAD_BATCH);
    const fragment = document.createDocumentFragment();
    for (let i = nextStart; i < this.renderedStartIndex; i++) {
      fragment.appendChild(this.createItemElement(this.history[i]));
    }

    const prevScrollHeight = this.listEl.scrollHeight;
    const prevScrollTop = this.listEl.scrollTop;

    const anchor = this.listEl.querySelector('.dialogue-log-item');
    if (anchor) {
      this.listEl.insertBefore(fragment, anchor);
    } else {
      this.listEl.appendChild(fragment);
    }

    this.renderedStartIndex = nextStart;
    this.updateLoadMoreIndicator();

    const newScrollHeight = this.listEl.scrollHeight;
    this.isAdjustingScroll = true;
    this.listEl.scrollTop = prevScrollTop + (newScrollHeight - prevScrollHeight);
    this.isAdjustingScroll = false;
  }

  private onListScroll(): void {
    if (!this.listEl || this.isAdjustingScroll || this.collapsed) return;

    if (this.listEl.scrollTop <= 24 && this.renderedStartIndex > 0) {
      this.loadOlderBatch();
      return;
    }

    const distFromBottom =
      this.listEl.scrollHeight - this.listEl.scrollTop - this.listEl.clientHeight;
    if (distFromBottom < 12 && this.history.length - this.renderedStartIndex > WINDOW_DOM_SIZE) {
      this.isAdjustingScroll = true;
      this.unloadTopToWindow();
      this.listEl.scrollTop = this.listEl.scrollHeight;
      this.isAdjustingScroll = false;
    }
  }

  public setCollapsed(next: boolean): void {
    this.collapsed = next;
    this.rootEl?.classList.toggle('collapsed', next);
    if (this.toggleBtn) {
      const tr = t().dialogueLog;
      this.toggleBtn.textContent = next ? '▴' : '▾';
      this.toggleBtn.setAttribute('aria-expanded', String(!next));
      this.toggleBtn.title = next ? tr.expand : tr.collapse;
      this.toggleBtn.setAttribute('aria-label', next ? tr.expand : tr.collapse);
    }
    if (!next && this.listEl) {
      this.isAdjustingScroll = true;
      this.unloadTopToWindow();
      this.listEl.scrollTop = this.listEl.scrollHeight;
      this.isAdjustingScroll = false;
    }
  }

  public addEntry(entry: DialogueLogEntry): void {
    if (!this.listEl) return;
    const text = entry.text.trim();
    if (!text) return;

    const now = performance.now();
    const key = `${entry.kind}:${entry.rabbitId}:${text}`;
    if (key === this.lastEntryKey && now - this.lastEntryTime < 1500) {
      return;
    }
    this.lastEntryKey = key;
    this.lastEntryTime = now;

    const wasNearBottom =
      this.collapsed ||
      this.listEl.scrollHeight - this.listEl.scrollTop - this.listEl.clientHeight < 28;

    const normalized: DialogueLogEntry = { ...entry, text };
    this.history.push(normalized);

    if (this.history.length > MAX_HISTORY_ENTRIES) {
      const overflow = this.history.length - MAX_HISTORY_ENTRIES;
      this.history.splice(0, overflow);
      if (this.renderedStartIndex >= overflow) {
        this.renderedStartIndex -= overflow;
      } else {
        let toRemove = overflow - this.renderedStartIndex;
        this.renderedStartIndex = 0;
        while (toRemove > 0) {
          const firstItem = this.listEl.querySelector('.dialogue-log-item');
          if (!firstItem) break;
          firstItem.remove();
          toRemove--;
        }
      }
    }

    if (this.emptyEl) {
      this.emptyEl.classList.add('hidden');
    }

    this.listEl.appendChild(this.createItemElement(normalized));

    if (wasNearBottom) {
      this.isAdjustingScroll = true;
      this.unloadTopToWindow();
      if (!this.collapsed) {
        this.listEl.scrollTop = this.listEl.scrollHeight;
      }
      this.isAdjustingScroll = false;
    } else {
      this.updateLoadMoreIndicator();
    }

    if (this.isMobileLayout() && !this.mobileOpen) {
      this.unreadDotEl?.classList.remove('hidden');
    }
  }

  public clear(): void {
    if (!this.listEl) return;
    this.listEl.querySelectorAll('.dialogue-log-item').forEach((el) => el.remove());
    this.history.length = 0;
    this.renderedStartIndex = 0;
    this.lastEntryKey = '';
    this.updateLoadMoreIndicator();
    this.unreadDotEl?.classList.add('hidden');
    this.emptyEl?.classList.remove('hidden');
  }

  public refreshLocale(): void {
    const tr = t();
    if (this.titleEl) {
      this.titleEl.textContent = tr.dialogueLog.title;
    }
    if (this.emptyEl) {
      this.emptyEl.textContent = tr.dialogueLog.empty;
    }
    if (this.clearBtn) {
      this.clearBtn.title = tr.dialogueLog.clear;
      this.clearBtn.setAttribute('aria-label', tr.dialogueLog.clear);
    }
    if (this.mobileBtn) {
      this.mobileBtn.title = tr.dialogueLog.title;
      this.mobileBtn.setAttribute('aria-label', tr.dialogueLog.title);
    }
    if (this.mobileBtnLabelEl) {
      this.mobileBtnLabelEl.textContent = tr.dialogueLog.mobileBtn;
    }
    if (this.toggleBtn) {
      const label = this.collapsed ? tr.dialogueLog.expand : tr.dialogueLog.collapse;
      this.toggleBtn.title = label;
      this.toggleBtn.setAttribute('aria-label', label);
      this.toggleBtn.textContent = this.collapsed ? '▴' : '▾';
    }
    this.updateLoadMoreIndicator();
    if (this.listEl) {
      this.listEl.querySelectorAll<HTMLElement>('.dialogue-log-speaker').forEach((el) => {
        const id = el.dataset.rabbitId;
        const fallback = el.dataset.fallbackName ?? el.textContent ?? '';
        if (id) {
          el.textContent = tr.rabbitNames[id] ?? fallback;
        }
      });
      this.listEl.querySelectorAll<HTMLElement>('.dialogue-log-kind').forEach((el) => {
        const kind = el.dataset.kind;
        el.title = kind === 'dialogue' ? tr.dialogueLog.dialogueTag : tr.dialogueLog.cloudTag;
      });
    }
  }
}
