import type { RabbitActor } from '../entities/rabbitFamily';
import { getLocale, t } from '../i18n/translations';
import {
  getDialoguePoolInfo,
  getDialogueScript,
  getScriptOpenings,
  normalizeLine,
  type DialogueLine,
  type DialogueScript,
} from '../i18n/dialogues';

function shuffleInPlace(arr: number[]): number[] {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

type DialoguePhase = 'opening' | 'choices' | 'reply' | 'done';

export interface DialogueBoxCallbacks {
  onNpcReact?: (npc: RabbitActor) => void;
  onLineShown?: (speaker: RabbitActor, text: string) => void;
  onChoicePicked?: (player: RabbitActor, text: string) => void;
  onClose?: (npc: RabbitActor, farewellCloud?: string) => void;
}

export class DialogueBox {
  private readonly rootEl: HTMLElement;
  private readonly cardEl: HTMLElement;
  private readonly swatchEl: HTMLElement;
  private readonly speakerNameEl: HTMLElement;
  private readonly pairBadgeEl: HTMLElement;
  private readonly closeBtn: HTMLButtonElement;
  private readonly textEl: HTMLElement;
  private readonly hintEl: HTMLElement;
  private readonly choicesEl: HTMLElement;

  private player: RabbitActor | null = null;
  private npc: RabbitActor | null = null;
  private script: DialogueScript | null = null;
  private currentChatIndex = 0;
  private currentOpeningIndex = 0;
  private isNight = false;

  private phase: DialoguePhase = 'opening';
  private lines: DialogueLine[] = [];
  private lineIndex = 0;
  private selectedChoiceIndex = -1;

  private fullText = '';
  private revealedChars = 0;
  private charAccum = 0;
  private readonly chatQueues = new Map<string, number[]>();
  private readonly lastChatIndex = new Map<string, number>();
  private readonly openingQueues = new Map<string, number[]>();
  private readonly lastOpeningIndex = new Map<string, number>();

  constructor(private readonly callbacks: DialogueBoxCallbacks = {}) {
    this.rootEl = document.getElementById('dialogue-box') as HTMLElement;
    this.cardEl = document.getElementById('dialogue-card') as HTMLElement;
    this.swatchEl = document.getElementById('dialogue-swatch') as HTMLElement;
    this.speakerNameEl = document.getElementById('dialogue-speaker-name') as HTMLElement;
    this.pairBadgeEl = document.getElementById('dialogue-pair-badge') as HTMLElement;
    this.closeBtn = document.getElementById('dialogue-close-btn') as HTMLButtonElement;
    this.textEl = document.getElementById('dialogue-text') as HTMLElement;
    this.hintEl = document.getElementById('dialogue-hint') as HTMLElement;
    this.choicesEl = document.getElementById('dialogue-choices') as HTMLElement;

    this.closeBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      this.close();
    });

    this.cardEl.addEventListener('click', (e) => {
      if ((e.target as HTMLElement).closest('.dialogue-choice-btn, .dialogue-close-btn')) {
        return;
      }
      this.advance();
    });
  }

  public isOpen(): boolean {
    return this.npc !== null && this.player !== null;
  }

  public getNpc(): RabbitActor | null {
    return this.npc;
  }

  private pickNextChatIndex(key: string): number {
    if (!this.player || !this.npc) return 0;
    const { total, hasPairSpecial } = getDialoguePoolInfo(
      getLocale(),
      this.player.doll.config.id,
      this.npc.doll.config.id,
      this.isNight
    );
    if (total <= 1) return 0;

    let queue = this.chatQueues.get(key);
    if (!queue || queue.length === 0) {
      const isFirstTime = !this.lastChatIndex.has(key);
      if (isFirstTime && hasPairSpecial) {
        const rest = Array.from({ length: total - 1 }, (_, i) => i + 1);
        shuffleInPlace(rest);
        queue = [0, ...rest];
      } else {
        queue = Array.from({ length: total }, (_, i) => i);
        shuffleInPlace(queue);
        const prev = this.lastChatIndex.get(key);
        if (prev !== undefined && queue[0] === prev) {
          const swapIdx = 1 + Math.floor(Math.random() * (total - 1));
          [queue[0], queue[swapIdx]] = [queue[swapIdx], queue[0]];
        }
      }
      this.chatQueues.set(key, queue);
    }

    const next = queue.shift()!;
    this.lastChatIndex.set(key, next);
    return next;
  }

  private pickNextOpeningIndex(scriptKey: string, count: number): number {
    if (count <= 1) return 0;
    let queue = this.openingQueues.get(scriptKey);
    if (!queue || queue.length === 0) {
      queue = Array.from({ length: count }, (_, i) => i);
      shuffleInPlace(queue);
      const prev = this.lastOpeningIndex.get(scriptKey);
      if (prev !== undefined && queue[0] === prev) {
        const swapIdx = 1 + Math.floor(Math.random() * (count - 1));
        [queue[0], queue[swapIdx]] = [queue[swapIdx], queue[0]];
      }
      this.openingQueues.set(scriptKey, queue);
    }
    const next = queue.shift()!;
    this.lastOpeningIndex.set(scriptKey, next);
    return next;
  }

  public start(player: RabbitActor, npc: RabbitActor, isNight = false): void {
    this.player = player;
    this.npc = npc;
    this.isNight = isNight;
    const key = `${isNight ? 'night:' : ''}${player.doll.config.id}:${npc.doll.config.id}`;
    this.currentChatIndex = this.pickNextChatIndex(key);

    this.loadScript(this.currentChatIndex);
    this.rootEl.classList.remove('hidden');
    this.callbacks.onNpcReact?.(npc);
  }

  private loadScript(chatIndex: number): void {
    if (!this.player || !this.npc) return;
    const { script, isPairSpecial } = getDialogueScript(
      getLocale(),
      this.player.doll.config.id,
      this.npc.doll.config.id,
      chatIndex,
      this.isNight
    );
    const openings = getScriptOpenings(script);
    const scriptKey = `${this.isNight ? 'night:' : ''}${this.player.doll.config.id}:${this.npc.doll.config.id}:${chatIndex}`;
    this.currentOpeningIndex = this.pickNextOpeningIndex(scriptKey, openings.length);

    this.script = script;
    this.phase = 'opening';
    this.selectedChoiceIndex = -1;
    this.lines = openings[this.currentOpeningIndex].map(normalizeLine);
    this.lineIndex = 0;

    this.pairBadgeEl.textContent = t().talk.pairBadge;
    this.pairBadgeEl.classList.toggle('hidden', !isPairSpecial);
    this.closeBtn.title = t().talk.escHint;

    this.showCurrentLine();
  }

  private showCurrentLine(): void {
    if (!this.player || !this.npc) return;
    const line = this.lines[this.lineIndex];
    if (!line) return;

    const speakerActor = line.speaker === 'player' ? this.player : this.npc;
    const tr = t();
    const localizedName =
      tr.rabbitNames[speakerActor.doll.config.id] ?? speakerActor.doll.config.name;

    this.speakerNameEl.textContent = localizedName;
    this.swatchEl.style.background = speakerActor.doll.config.furColor;
    this.swatchEl.style.setProperty('--shirt-color', speakerActor.doll.config.shirtColor);
    this.cardEl.classList.toggle('player-speaking', line.speaker === 'player');

    this.fullText = line.text;
    this.revealedChars = 0;
    this.charAccum = 0;
    this.textEl.textContent = '';

    this.choicesEl.innerHTML = '';
    this.choicesEl.classList.add('hidden');
    this.hintEl.textContent = tr.talk.nextHint;
    this.hintEl.classList.remove('hidden');

    this.callbacks.onLineShown?.(speakerActor, line.text);
  }

  private showChoices(): void {
    if (!this.script) return;
    this.phase = 'choices';
    this.hintEl.classList.add('hidden');
    this.choicesEl.innerHTML = '';
    this.choicesEl.classList.remove('hidden');

    this.script.choices.forEach((choice, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'dialogue-choice-btn';
      btn.textContent = choice.label;
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        this.pickChoice(idx);
      });
      this.choicesEl.appendChild(btn);
    });
  }

  private showEndOptions(): void {
    this.phase = 'done';
    const tr = t();
    this.hintEl.classList.add('hidden');
    this.choicesEl.innerHTML = '';
    this.choicesEl.classList.remove('hidden');

    const moreBtn = document.createElement('button');
    moreBtn.type = 'button';
    moreBtn.className = 'dialogue-choice-btn secondary';
    moreBtn.textContent = tr.talk.chatMore;
    moreBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      this.startNextTopic();
    });

    const byeBtn = document.createElement('button');
    byeBtn.type = 'button';
    byeBtn.className = 'dialogue-choice-btn primary';
    byeBtn.textContent = tr.talk.goodbye;
    byeBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      this.close();
    });

    this.choicesEl.appendChild(moreBtn);
    this.choicesEl.appendChild(byeBtn);
  }

  private pickChoice(choiceIndex: number): void {
    if (!this.script || !this.npc) return;
    const choice = this.script.choices[choiceIndex];
    if (!choice) return;

    this.selectedChoiceIndex = choiceIndex;
    this.phase = 'reply';
    this.lines = choice.reply.map(normalizeLine);
    this.lineIndex = 0;
    if (this.player) {
      this.callbacks.onChoicePicked?.(this.player, choice.label);
    }
    this.callbacks.onNpcReact?.(this.npc);
    this.showCurrentLine();
  }

  private startNextTopic(): void {
    if (!this.player || !this.npc) return;
    const key = `${this.isNight ? 'night:' : ''}${this.player.doll.config.id}:${this.npc.doll.config.id}`;
    this.currentChatIndex = this.pickNextChatIndex(key);
    this.loadScript(this.currentChatIndex);
    this.callbacks.onNpcReact?.(this.npc);
  }

  public advance(): void {
    if (!this.isOpen()) return;
    if (this.phase === 'choices' || this.phase === 'done') return;

    // If still typing out characters, reveal the whole line immediately
    if (this.revealedChars < this.fullText.length) {
      this.revealedChars = this.fullText.length;
      this.textEl.textContent = this.fullText;
      this.onLineFinishedTyping();
      return;
    }

    // Move to the next line in the current phase
    if (this.lineIndex + 1 < this.lines.length) {
      this.lineIndex++;
      this.showCurrentLine();
      return;
    }

    if (this.phase === 'opening') {
      if (this.script && this.script.choices.length > 0) {
        this.showChoices();
      } else {
        this.showEndOptions();
      }
    } else if (this.phase === 'reply') {
      this.showEndOptions();
    }
  }

  private onLineFinishedTyping(): void {
    if (this.lineIndex + 1 >= this.lines.length) {
      if (this.phase === 'opening' && this.script && this.script.choices.length > 0) {
        this.showChoices();
      } else if (this.phase === 'reply') {
        this.showEndOptions();
      }
    }
  }

  public update(dt: number): void {
    if (!this.isOpen()) return;
    if (this.phase !== 'opening' && this.phase !== 'reply') return;
    if (this.revealedChars >= this.fullText.length) return;

    // Snappy cozy typewriter speed (~42 chars/sec)
    this.charAccum += dt * 42;
    const nextCount = Math.min(this.fullText.length, Math.floor(this.charAccum));
    if (nextCount > this.revealedChars) {
      this.revealedChars = nextCount;
      this.textEl.textContent = this.fullText.slice(0, this.revealedChars);
      if (this.revealedChars >= this.fullText.length) {
        this.onLineFinishedTyping();
      }
    }
  }

  public refreshLocale(): void {
    if (!this.isOpen() || !this.player || !this.npc) return;
    const { script, isPairSpecial } = getDialogueScript(
      getLocale(),
      this.player.doll.config.id,
      this.npc.doll.config.id,
      this.currentChatIndex,
      this.isNight
    );
    this.script = script;
    this.pairBadgeEl.textContent = t().talk.pairBadge;
    this.pairBadgeEl.classList.toggle('hidden', !isPairSpecial);
    this.closeBtn.title = t().talk.escHint;

    if (this.phase === 'opening' || this.phase === 'choices') {
      const openings = getScriptOpenings(script);
      const openingLines = openings[this.currentOpeningIndex % openings.length] ?? script.opening;
      this.lines = openingLines.map(normalizeLine);
      this.lineIndex = Math.min(this.lineIndex, Math.max(0, this.lines.length - 1));
      const cur = this.lines[this.lineIndex];
      if (cur) {
        this.fullText = cur.text;
        this.revealedChars = this.fullText.length;
        this.textEl.textContent = this.fullText;
        const speakerActor = cur.speaker === 'player' ? this.player : this.npc;
        this.speakerNameEl.textContent =
          t().rabbitNames[speakerActor.doll.config.id] ?? speakerActor.doll.config.name;
      }
      if (this.phase === 'choices') {
        this.showChoices();
      } else {
        this.hintEl.textContent = t().talk.nextHint;
      }
    } else {
      const choice = script.choices[this.selectedChoiceIndex];
      if (choice) {
        this.lines = choice.reply.map(normalizeLine);
        this.lineIndex = Math.min(this.lineIndex, Math.max(0, this.lines.length - 1));
        const cur = this.lines[this.lineIndex];
        if (cur) {
          this.fullText = cur.text;
          this.revealedChars = this.fullText.length;
          this.textEl.textContent = this.fullText;
          const speakerActor = cur.speaker === 'player' ? this.player : this.npc;
          this.speakerNameEl.textContent =
            t().rabbitNames[speakerActor.doll.config.id] ?? speakerActor.doll.config.name;
        }
      }
      if (this.phase === 'done') {
        this.showEndOptions();
      } else {
        this.hintEl.textContent = t().talk.nextHint;
      }
    }
  }

  public close(): void {
    if (!this.isOpen()) return;
    const finishedNpc = this.npc!;
    const farewell = this.script?.farewellCloud;

    this.player = null;
    this.npc = null;
    this.script = null;
    this.lines = [];
    this.rootEl.classList.add('hidden');
    this.choicesEl.innerHTML = '';

    this.callbacks.onClose?.(finishedNpc, farewell);
  }
}
