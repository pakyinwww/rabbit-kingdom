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

const MAX_LOG_ENTRIES = 120;

export class DialogueLog {
  private readonly rootEl: HTMLElement | null;
  private readonly titleEl: HTMLElement | null;
  private readonly toggleBtn: HTMLButtonElement | null;
  private readonly clearBtn: HTMLButtonElement | null;
  private readonly listEl: HTMLElement | null;
  private readonly emptyEl: HTMLElement | null;

  private collapsed = false;
  private entryCount = 0;
  private lastEntryKey = '';
  private lastEntryTime = 0;

  constructor() {
    this.rootEl = document.getElementById('dialogue-log');
    this.titleEl = document.getElementById('dialogue-log-title');
    this.toggleBtn = document.getElementById('dialogue-log-toggle') as HTMLButtonElement | null;
    this.clearBtn = document.getElementById('dialogue-log-clear') as HTMLButtonElement | null;
    this.listEl = document.getElementById('dialogue-log-list');
    this.emptyEl = document.getElementById('dialogue-log-empty');

    this.toggleBtn?.addEventListener('click', () => {
      this.setCollapsed(!this.collapsed);
    });

    this.clearBtn?.addEventListener('click', () => {
      this.clear();
    });

    this.refreshLocale();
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
      this.listEl.scrollTop = this.listEl.scrollHeight;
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
      this.listEl.scrollHeight - this.listEl.scrollTop - this.listEl.clientHeight < 28;

    if (this.emptyEl) {
      this.emptyEl.classList.add('hidden');
    }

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
    textEl.textContent = text;

    itemEl.append(metaEl, textEl);
    this.listEl.appendChild(itemEl);
    this.entryCount++;

    while (this.entryCount > MAX_LOG_ENTRIES) {
      const firstItem = this.listEl.querySelector('.dialogue-log-item');
      if (!firstItem) break;
      firstItem.remove();
      this.entryCount--;
    }

    if (wasNearBottom && !this.collapsed) {
      this.listEl.scrollTop = this.listEl.scrollHeight;
    }
  }

  public clear(): void {
    if (!this.listEl) return;
    this.listEl.querySelectorAll('.dialogue-log-item').forEach((el) => el.remove());
    this.entryCount = 0;
    this.lastEntryKey = '';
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
    if (this.toggleBtn) {
      const label = this.collapsed ? tr.dialogueLog.expand : tr.dialogueLog.collapse;
      this.toggleBtn.title = label;
      this.toggleBtn.setAttribute('aria-label', label);
      this.toggleBtn.textContent = this.collapsed ? '▴' : '▾';
    }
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
