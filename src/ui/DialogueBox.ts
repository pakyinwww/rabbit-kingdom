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
import {
  CHIEF_OFFICE_DIALOGUES,
  type ChiefOfficeChoice,
  type ChiefOfficeDialoguePack,
} from '../i18n/chiefOfficeDialogues';
import {
  FOUNDER_WANG_DIALOGUES,
  getFounderDialoguePoolInfo,
  getFounderDialogueScript,
  normalizeFounderLine,
  type FounderDialogueScript,
} from '../i18n/founderWangDialogues';
import {
  FOUNDER_LEUNG_DIALOGUES,
  getFounderLeungDialoguePoolInfo,
  getFounderLeungDialogueScript,
  normalizeFounderLeungLine,
  type FounderLeungDialogueScript,
  type FounderLeungReaction,
} from '../i18n/founderLeungDialogues';
import {
  LOBBY_RECEPTION_DIALOGUES,
  type LobbyReceptionChoice,
  type LobbyReceptionDialoguePack,
} from '../i18n/lobbyReceptionDialogues';
import type { ReceptionistSeason } from '../world/Apartment256LobbyInterior';

function shuffleArrayInPlace<T>(arr: T[]): T[] {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

type DialogueMode = 'standard' | 'chiefOffice' | 'founderWang' | 'founderLeung' | 'lobbyReception';
type DialoguePhase = 'opening' | 'choices' | 'reply' | 'followUpChoices' | 'followUpReply' | 'done';

export interface DialogueBoxCallbacks {
  onNpcReact?: (npc: RabbitActor) => void;
  onLineShown?: (speaker: RabbitActor, text: string) => void;
  onChoicePicked?: (player: RabbitActor, text: string) => void;
  onClose?: (npc: RabbitActor, farewellCloud?: string) => void;
  onGiftRequested?: (npc: RabbitActor) => void;
  onFounderReact?: (kicked: boolean) => void;
  onFounderLineShown?: (text: string) => void;
  onFounderClose?: (farewellCloud?: string) => void;
  onFounderLeungReact?: (reaction: FounderLeungReaction) => void;
  onFounderLeungLineShown?: (text: string) => void;
  onFounderLeungClose?: (farewellCloud?: string) => void;
  onLobbyReceptionReact?: () => void;
  onLobbyReceptionLineShown?: (text: string) => void;
  onLobbyReceptionSwitchSeason?: (season: ReceptionistSeason) => void;
  onLobbyReceptionClose?: (farewellCloud?: string) => void;
}

export class DialogueBox {
  private readonly rootEl: HTMLElement;
  private readonly cardEl: HTMLElement;
  private readonly swatchEl: HTMLElement;
  private readonly speakerNameEl: HTMLElement;
  private readonly pairBadgeEl: HTMLElement;
  private readonly giftBtn: HTMLButtonElement | null;
  private readonly closeBtn: HTMLButtonElement;
  private readonly textEl: HTMLElement;
  private readonly hintEl: HTMLElement;
  private readonly choicesEl: HTMLElement;

  private mode: DialogueMode = 'standard';
  private player: RabbitActor | null = null;
  private npc: RabbitActor | null = null;
  private script: DialogueScript | null = null;
  private founderScript: FounderDialogueScript | null = null;
  private founderLeungScript: FounderLeungDialogueScript | null = null;
  private currentChatIndex = 0;
  private currentOpeningIndex = 0;
  private isNight = false;

  private phase: DialoguePhase = 'opening';
  private lines: DialogueLine[] = [];
  private lineIndex = 0;
  private selectedChoiceIndex = -1;

  // Chief Office multi-branch report state
  private officeOpeningIndex = 0;
  private officeVisibleChoiceIds: string[] = [];
  private officeTopicQueue: string[] = [];
  private officeActiveChoiceId: string | null = null;
  private officeActiveFollowUpId: string | null = null;
  private officeFarewellIndex = 0;

  // 256 Residence Lobby Reception (皓皓兔) state
  private lobbyReceptionOpeningIndex = 0;
  private lobbyReceptionSeason: ReceptionistSeason = 'winter';
  private lobbyReceptionActiveChoiceId: string | null = null;
  private lobbyReceptionFarewellIndex = 0;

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
    this.giftBtn = document.getElementById('dialogue-gift-btn') as HTMLButtonElement | null;
    this.closeBtn = document.getElementById('dialogue-close-btn') as HTMLButtonElement;
    this.textEl = document.getElementById('dialogue-text') as HTMLElement;
    this.hintEl = document.getElementById('dialogue-hint') as HTMLElement;
    this.choicesEl = document.getElementById('dialogue-choices') as HTMLElement;

    this.giftBtn?.addEventListener('click', (e) => {
      e.stopPropagation();
      if (this.mode !== 'standard' || !this.npc) return;
      const target = this.npc;
      this.close(true);
      this.callbacks.onGiftRequested?.(target);
    });

    this.closeBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      this.close();
    });

    this.cardEl.addEventListener('click', (e) => {
      if (
        (e.target as HTMLElement).closest(
          '.dialogue-choice-btn, .dialogue-close-btn, .dialogue-gift-btn'
        )
      ) {
        return;
      }
      this.advance();
    });
  }

  public isOpen(): boolean {
    return (
      this.player !== null &&
      (this.npc !== null ||
        this.mode === 'founderWang' ||
        this.mode === 'founderLeung' ||
        this.mode === 'lobbyReception')
    );
  }

  public isTalkingToFounder(): boolean {
    return this.player !== null && this.mode === 'founderWang';
  }

  public isTalkingToFounderLeung(): boolean {
    return this.player !== null && this.mode === 'founderLeung';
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
        shuffleArrayInPlace(rest);
        queue = [0, ...rest];
      } else {
        queue = Array.from({ length: total }, (_, i) => i);
        shuffleArrayInPlace(queue);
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
      shuffleArrayInPlace(queue);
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
    this.mode = 'standard';
    this.player = player;
    this.npc = npc;
    this.founderScript = null;
    this.founderLeungScript = null;
    this.isNight = isNight;
    const key = `${isNight ? 'night:' : ''}${player.doll.config.id}:${npc.doll.config.id}`;
    this.currentChatIndex = this.pickNextChatIndex(key);

    this.loadScript(this.currentChatIndex);
    this.syncGiftBtnVisibility();
    this.rootEl.classList.remove('hidden');
    this.callbacks.onNpcReact?.(npc);
  }

  private syncGiftBtnVisibility(): void {
    if (!this.giftBtn) return;
    const canGift = this.mode === 'standard' && this.npc !== null && Boolean(this.callbacks.onGiftRequested);
    this.giftBtn.textContent = t().talk.dialogueGiftBtn;
    this.giftBtn.classList.toggle('hidden', !canGift);
  }

  private pickNextFounderChatIndex(key: string): number {
    if (!this.player) return 0;
    const { total, hasPersonalSpecial } = getFounderDialoguePoolInfo(
      getLocale(),
      this.player.doll.config.id,
      this.isNight
    );
    if (total <= 1) return 0;

    let queue = this.chatQueues.get(key);
    if (!queue || queue.length === 0) {
      const isFirstTime = !this.lastChatIndex.has(key);
      if (isFirstTime && hasPersonalSpecial) {
        const rest = Array.from({ length: total - 1 }, (_, i) => i + 1);
        shuffleArrayInPlace(rest);
        queue = [0, ...rest];
      } else {
        queue = Array.from({ length: total }, (_, i) => i);
        shuffleArrayInPlace(queue);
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

  public startFounderChat(player: RabbitActor, isNight = false): void {
    this.mode = 'founderWang';
    this.player = player;
    this.npc = null;
    this.script = null;
    this.founderLeungScript = null;
    this.isNight = isNight;
    const key = `founder:${isNight ? 'night:' : ''}${player.doll.config.id}`;
    this.currentChatIndex = this.pickNextFounderChatIndex(key);

    this.loadFounderScript(this.currentChatIndex);
    this.syncGiftBtnVisibility();
    this.rootEl.classList.remove('hidden');
    this.callbacks.onFounderReact?.(false);
  }

  private pickNextFounderLeungChatIndex(key: string): number {
    if (!this.player) return 0;
    const { total, hasPersonalSpecial } = getFounderLeungDialoguePoolInfo(
      getLocale(),
      this.player.doll.config.id,
      this.isNight
    );
    if (total <= 1) return 0;

    let queue = this.chatQueues.get(key);
    if (!queue || queue.length === 0) {
      const isFirstTime = !this.lastChatIndex.has(key);
      if (isFirstTime && hasPersonalSpecial) {
        const rest = Array.from({ length: total - 1 }, (_, i) => i + 1);
        shuffleArrayInPlace(rest);
        queue = [0, ...rest];
      } else {
        queue = Array.from({ length: total }, (_, i) => i);
        shuffleArrayInPlace(queue);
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

  public startFounderLeungChat(player: RabbitActor, isNight = false): void {
    this.mode = 'founderLeung';
    this.player = player;
    this.npc = null;
    this.script = null;
    this.founderScript = null;
    this.isNight = isNight;
    const key = `founderLeung:${isNight ? 'night:' : ''}${player.doll.config.id}`;
    this.currentChatIndex = this.pickNextFounderLeungChatIndex(key);

    this.loadFounderLeungScript(this.currentChatIndex);
    this.syncGiftBtnVisibility();
    this.rootEl.classList.remove('hidden');
    this.callbacks.onFounderLeungReact?.('happy');
  }

  private loadFounderLeungScript(chatIndex: number): void {
    if (!this.player) return;
    const locale = getLocale();
    const { script, isPersonalSpecial } = getFounderLeungDialogueScript(
      locale,
      this.player.doll.config.id,
      chatIndex,
      this.isNight
    );
    const openings = getScriptOpenings(script);
    const scriptKey = `founderLeung:${this.isNight ? 'night:' : ''}${this.player.doll.config.id}:${chatIndex}`;
    this.currentOpeningIndex = this.pickNextOpeningIndex(scriptKey, openings.length);

    this.founderLeungScript = script;
    this.phase = 'opening';
    this.selectedChoiceIndex = -1;
    this.lines = openings[this.currentOpeningIndex].map(normalizeFounderLeungLine);
    this.lineIndex = 0;

    const pack = FOUNDER_LEUNG_DIALOGUES[locale];
    this.pairBadgeEl.textContent = isPersonalSpecial ? pack.pairBadge : pack.badge;
    this.pairBadgeEl.classList.remove('hidden');
    this.closeBtn.title = t().talk.escHint;

    this.showCurrentLine();
  }

  private loadFounderScript(chatIndex: number): void {
    if (!this.player) return;
    const locale = getLocale();
    const { script, isPersonalSpecial } = getFounderDialogueScript(
      locale,
      this.player.doll.config.id,
      chatIndex,
      this.isNight
    );
    const openings = getScriptOpenings(script);
    const scriptKey = `founder:${this.isNight ? 'night:' : ''}${this.player.doll.config.id}:${chatIndex}`;
    this.currentOpeningIndex = this.pickNextOpeningIndex(scriptKey, openings.length);

    this.founderScript = script;
    this.phase = 'opening';
    this.selectedChoiceIndex = -1;
    this.lines = openings[this.currentOpeningIndex].map(normalizeFounderLine);
    this.lineIndex = 0;

    const pack = FOUNDER_WANG_DIALOGUES[locale];
    this.pairBadgeEl.textContent = isPersonalSpecial ? pack.pairBadge : pack.badge;
    this.pairBadgeEl.classList.remove('hidden');
    this.closeBtn.title = t().talk.escHint;

    this.showCurrentLine();
  }

  private getLobbyReceptionPack(): LobbyReceptionDialoguePack {
    return LOBBY_RECEPTION_DIALOGUES[getLocale()];
  }

  public startLobbyReceptionChat(player: RabbitActor, currentSeason: ReceptionistSeason): void {
    this.mode = 'lobbyReception';
    this.player = player;
    this.npc = null;
    this.script = null;
    this.founderScript = null;
    this.founderLeungScript = null;
    this.isNight = false;
    this.lobbyReceptionSeason = currentSeason;
    this.lobbyReceptionActiveChoiceId = null;

    const pack = this.getLobbyReceptionPack();
    this.lobbyReceptionOpeningIndex = this.pickNextOpeningIndex(
      'lobby_reception_openings',
      pack.openings.length
    );

    this.phase = 'opening';
    this.lines = pack.openings[this.lobbyReceptionOpeningIndex].map(normalizeLine);
    this.lineIndex = 0;

    this.pairBadgeEl.textContent = pack.badge;
    this.pairBadgeEl.classList.remove('hidden');
    this.closeBtn.title = t().talk.escHint;

    this.showCurrentLine();
    this.syncGiftBtnVisibility();
    this.rootEl.classList.remove('hidden');
    this.callbacks.onLobbyReceptionReact?.();
  }

  private getOfficePack(): ChiefOfficeDialoguePack {
    return CHIEF_OFFICE_DIALOGUES[getLocale()];
  }

  private dealOfficeChoicesBatch(batchSize = 5): void {
    const pack = this.getOfficePack();
    const pinnedIds = pack.choices.filter((c) => c.pinned).map((c) => c.id);
    const nonPinnedIds = pack.choices.filter((c) => !c.pinned).map((c) => c.id);

    const picked: string[] = [...pinnedIds];
    while (picked.length < pinnedIds.length + batchSize && nonPinnedIds.length > 0) {
      if (this.officeTopicQueue.length === 0) {
        this.officeTopicQueue = shuffleArrayInPlace([...nonPinnedIds]);
      }
      const nextId = this.officeTopicQueue.shift()!;
      if (!picked.includes(nextId)) {
        picked.push(nextId);
      }
      if (picked.length >= pinnedIds.length + nonPinnedIds.length) {
        break;
      }
    }
    this.officeVisibleChoiceIds = picked;
  }

  public startChiefOfficeReport(player: RabbitActor, chief: RabbitActor): void {
    this.mode = 'chiefOffice';
    this.player = player;
    this.npc = chief;
    this.script = null;
    this.isNight = false;
    this.officeActiveChoiceId = null;
    this.officeActiveFollowUpId = null;

    const pack = this.getOfficePack();
    this.officeOpeningIndex = this.pickNextOpeningIndex('chief_office_openings', pack.openings.length);
    this.dealOfficeChoicesBatch(5);

    this.phase = 'opening';
    this.lines = pack.openings[this.officeOpeningIndex].map(normalizeLine);
    this.lineIndex = 0;

    this.pairBadgeEl.textContent = pack.badge;
    this.pairBadgeEl.classList.remove('hidden');
    this.closeBtn.title = t().talk.escHint;

    this.showCurrentLine();
    this.syncGiftBtnVisibility();
    this.rootEl.classList.remove('hidden');
    this.callbacks.onNpcReact?.(chief);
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
    if (!this.player) return;
    if (
      this.mode !== 'founderWang' &&
      this.mode !== 'founderLeung' &&
      this.mode !== 'lobbyReception' &&
      !this.npc
    ) {
      return;
    }
    const line = this.lines[this.lineIndex];
    if (!line) return;

    const tr = t();
    if (this.mode === 'founderWang' && line.speaker !== 'player') {
      this.speakerNameEl.textContent = tr.founderPatrol.founderName;
      this.swatchEl.style.background = '#f5c71a';
      this.swatchEl.style.setProperty('--shirt-color', '#22262e');
      this.cardEl.classList.remove('player-speaking');
    } else if (this.mode === 'founderLeung' && line.speaker !== 'player') {
      this.speakerNameEl.textContent = tr.founderLeung.name;
      this.swatchEl.style.background = '#f5f1ec';
      this.swatchEl.style.setProperty('--shirt-color', '#c8a97e');
      this.cardEl.classList.remove('player-speaking');
    } else if (this.mode === 'lobbyReception' && line.speaker !== 'player') {
      this.speakerNameEl.textContent = tr.rabbitNames.haohao ?? '皓皓兔';
      this.swatchEl.style.background = '#ece7da';
      this.swatchEl.style.setProperty(
        '--shirt-color',
        this.lobbyReceptionSeason === 'winter' ? '#b91d2b' : '#566472'
      );
      this.cardEl.classList.remove('player-speaking');
    } else {
      const speakerActor = line.speaker === 'player' ? this.player : this.npc!;
      const localizedName =
        tr.rabbitNames[speakerActor.doll.config.id] ?? speakerActor.doll.config.name;
      this.speakerNameEl.textContent = localizedName;
      this.swatchEl.style.background = speakerActor.doll.config.furColor;
      this.swatchEl.style.setProperty('--shirt-color', speakerActor.doll.config.shirtColor);
      this.cardEl.classList.toggle('player-speaking', line.speaker === 'player');
    }

    this.fullText = line.text;
    this.revealedChars = 0;
    this.charAccum = 0;
    this.textEl.textContent = '';

    this.choicesEl.innerHTML = '';
    this.choicesEl.classList.add('hidden');
    this.hintEl.textContent = tr.talk.nextHint;
    this.hintEl.classList.remove('hidden');

    if (this.mode === 'founderWang' && line.speaker !== 'player') {
      this.callbacks.onFounderLineShown?.(line.text);
    } else if (this.mode === 'founderLeung' && line.speaker !== 'player') {
      this.callbacks.onFounderLeungLineShown?.(line.text);
    } else if (this.mode === 'lobbyReception' && line.speaker !== 'player') {
      this.callbacks.onLobbyReceptionLineShown?.(line.text);
    } else {
      const speakerActor = line.speaker === 'player' ? this.player : this.npc!;
      this.callbacks.onLineShown?.(speakerActor, line.text);
    }
  }

  private showChoices(): void {
    if (this.mode === 'chiefOffice') {
      this.showOfficeMainChoices();
      return;
    }
    if (this.mode === 'lobbyReception') {
      this.showLobbyReceptionChoices();
      return;
    }
    const choices =
      this.mode === 'founderWang'
        ? this.founderScript?.choices
        : this.mode === 'founderLeung'
          ? this.founderLeungScript?.choices
          : this.script?.choices;
    if (!choices) return;
    this.phase = 'choices';
    this.hintEl.classList.add('hidden');
    this.choicesEl.innerHTML = '';
    this.choicesEl.classList.remove('hidden');

    choices.forEach((choice, idx) => {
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

  private showOfficeMainChoices(): void {
    const pack = this.getOfficePack();
    this.phase = 'choices';
    this.hintEl.classList.add('hidden');
    this.choicesEl.innerHTML = '';
    this.choicesEl.classList.remove('hidden');

    for (const choiceId of this.officeVisibleChoiceIds) {
      const choice = pack.choices.find((c) => c.id === choiceId);
      if (!choice) continue;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'dialogue-choice-btn';
      btn.textContent = choice.label;
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        this.pickOfficeChoice(choice);
      });
      this.choicesEl.appendChild(btn);
    }

    const moreBtn = document.createElement('button');
    moreBtn.type = 'button';
    moreBtn.className = 'dialogue-choice-btn secondary';
    moreBtn.textContent = pack.moreTopicsLabel;
    moreBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      this.dealOfficeChoicesBatch(5);
      this.showOfficeMainChoices();
    });
    this.choicesEl.appendChild(moreBtn);

    const byeBtn = document.createElement('button');
    byeBtn.type = 'button';
    byeBtn.className = 'dialogue-choice-btn primary';
    byeBtn.textContent = pack.goodbyeLabel;
    byeBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      this.close();
    });
    this.choicesEl.appendChild(byeBtn);
  }

  private pickOfficeChoice(choice: ChiefOfficeChoice): void {
    if (!this.npc) return;
    this.officeActiveChoiceId = choice.id;
    this.officeActiveFollowUpId = null;
    this.phase = 'reply';
    this.lines = choice.reply.map(normalizeLine);
    this.lineIndex = 0;
    if (this.player) {
      this.callbacks.onChoicePicked?.(this.player, choice.label);
    }
    this.callbacks.onNpcReact?.(this.npc);
    this.showCurrentLine();
  }

  private showOfficeFollowUpChoices(parentChoice: ChiefOfficeChoice): void {
    const pack = this.getOfficePack();
    this.phase = 'followUpChoices';
    this.hintEl.classList.add('hidden');
    this.choicesEl.innerHTML = '';
    this.choicesEl.classList.remove('hidden');

    for (const fu of parentChoice.followUpChoices ?? []) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'dialogue-choice-btn';
      btn.textContent = fu.label;
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        this.pickOfficeFollowUp(fu);
      });
      this.choicesEl.appendChild(btn);
    }

    const backBtn = document.createElement('button');
    backBtn.type = 'button';
    backBtn.className = 'dialogue-choice-btn secondary';
    backBtn.textContent = pack.backToMenuLabel;
    backBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      this.officeActiveChoiceId = null;
      this.officeActiveFollowUpId = null;
      this.dealOfficeChoicesBatch(5);
      this.showOfficeMainChoices();
    });
    this.choicesEl.appendChild(backBtn);

    const byeBtn = document.createElement('button');
    byeBtn.type = 'button';
    byeBtn.className = 'dialogue-choice-btn primary';
    byeBtn.textContent = pack.goodbyeLabel;
    byeBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      this.close();
    });
    this.choicesEl.appendChild(byeBtn);
  }

  private pickOfficeFollowUp(followUp: ChiefOfficeChoice): void {
    if (!this.npc) return;
    this.officeActiveFollowUpId = followUp.id;
    this.phase = 'followUpReply';
    this.lines = followUp.reply.map(normalizeLine);
    this.lineIndex = 0;
    if (this.player) {
      this.callbacks.onChoicePicked?.(this.player, followUp.label);
    }
    this.callbacks.onNpcReact?.(this.npc);
    this.showCurrentLine();
  }

  private showOfficeEndOptions(): void {
    const pack = this.getOfficePack();
    this.phase = 'done';
    this.hintEl.classList.add('hidden');
    this.choicesEl.innerHTML = '';
    this.choicesEl.classList.remove('hidden');

    const continueBtn = document.createElement('button');
    continueBtn.type = 'button';
    continueBtn.className = 'dialogue-choice-btn secondary';
    continueBtn.textContent = pack.continueReportLabel;
    continueBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      this.officeActiveChoiceId = null;
      this.officeActiveFollowUpId = null;
      this.dealOfficeChoicesBatch(5);
      this.showOfficeMainChoices();
    });

    const byeBtn = document.createElement('button');
    byeBtn.type = 'button';
    byeBtn.className = 'dialogue-choice-btn primary';
    byeBtn.textContent = pack.goodbyeLabel;
    byeBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      this.close();
    });

    this.choicesEl.appendChild(continueBtn);
    this.choicesEl.appendChild(byeBtn);
  }

  private showLobbyReceptionChoices(): void {
    const pack = this.getLobbyReceptionPack();
    this.phase = 'choices';
    this.hintEl.classList.add('hidden');
    this.choicesEl.innerHTML = '';
    this.choicesEl.classList.remove('hidden');

    const switchChoice =
      this.lobbyReceptionSeason === 'winter'
        ? pack.switchToSummerChoice
        : pack.switchToWinterChoice;
    const allChoices: LobbyReceptionChoice[] = [...pack.choices, switchChoice];

    for (const choice of allChoices) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'dialogue-choice-btn';
      btn.textContent = choice.label;
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        this.pickLobbyReceptionChoice(choice);
      });
      this.choicesEl.appendChild(btn);
    }

    const byeBtn = document.createElement('button');
    byeBtn.type = 'button';
    byeBtn.className = 'dialogue-choice-btn primary';
    byeBtn.textContent = pack.goodbyeLabel;
    byeBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      this.close();
    });
    this.choicesEl.appendChild(byeBtn);
  }

  private pickLobbyReceptionChoice(choice: LobbyReceptionChoice): void {
    this.lobbyReceptionActiveChoiceId = choice.id;
    if (choice.switchToSeason) {
      this.lobbyReceptionSeason = choice.switchToSeason;
      this.callbacks.onLobbyReceptionSwitchSeason?.(choice.switchToSeason);
    } else {
      this.callbacks.onLobbyReceptionReact?.();
    }
    this.phase = 'reply';
    this.lines = choice.reply.map(normalizeLine);
    this.lineIndex = 0;
    if (this.player) {
      this.callbacks.onChoicePicked?.(this.player, choice.label);
    }
    this.showCurrentLine();
  }

  private showLobbyReceptionEndOptions(): void {
    const pack = this.getLobbyReceptionPack();
    this.phase = 'done';
    this.hintEl.classList.add('hidden');
    this.choicesEl.innerHTML = '';
    this.choicesEl.classList.remove('hidden');

    const moreBtn = document.createElement('button');
    moreBtn.type = 'button';
    moreBtn.className = 'dialogue-choice-btn secondary';
    moreBtn.textContent = pack.moreLabel;
    moreBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      this.lobbyReceptionActiveChoiceId = null;
      this.showLobbyReceptionChoices();
    });

    const byeBtn = document.createElement('button');
    byeBtn.type = 'button';
    byeBtn.className = 'dialogue-choice-btn primary';
    byeBtn.textContent = pack.goodbyeLabel;
    byeBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      this.close();
    });

    this.choicesEl.appendChild(moreBtn);
    this.choicesEl.appendChild(byeBtn);
  }

  private showEndOptions(): void {
    if (this.mode === 'lobbyReception') {
      this.showLobbyReceptionEndOptions();
      return;
    }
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
    if (this.mode === 'founderWang') {
      if (!this.founderScript) return;
      const choice = this.founderScript.choices[choiceIndex];
      if (!choice) return;
      this.selectedChoiceIndex = choiceIndex;
      this.phase = 'reply';
      this.lines = choice.reply.map(normalizeFounderLine);
      this.lineIndex = 0;
      if (this.player) {
        this.callbacks.onChoicePicked?.(this.player, choice.label);
      }
      this.callbacks.onFounderReact?.(Boolean(choice.triggersKick));
      this.showCurrentLine();
      return;
    }

    if (this.mode === 'founderLeung') {
      if (!this.founderLeungScript) return;
      const choice = this.founderLeungScript.choices[choiceIndex];
      if (!choice) return;
      this.selectedChoiceIndex = choiceIndex;
      this.phase = 'reply';
      this.lines = choice.reply.map(normalizeFounderLeungLine);
      this.lineIndex = 0;
      if (this.player) {
        this.callbacks.onChoicePicked?.(this.player, choice.label);
      }
      this.callbacks.onFounderLeungReact?.(choice.reaction ?? 'happy');
      this.showCurrentLine();
      return;
    }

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
    if (this.mode === 'founderWang') {
      if (!this.player) return;
      const key = `founder:${this.isNight ? 'night:' : ''}${this.player.doll.config.id}`;
      this.currentChatIndex = this.pickNextFounderChatIndex(key);
      this.loadFounderScript(this.currentChatIndex);
      this.callbacks.onFounderReact?.(false);
      return;
    }
    if (this.mode === 'founderLeung') {
      if (!this.player) return;
      const key = `founderLeung:${this.isNight ? 'night:' : ''}${this.player.doll.config.id}`;
      this.currentChatIndex = this.pickNextFounderLeungChatIndex(key);
      this.loadFounderLeungScript(this.currentChatIndex);
      this.callbacks.onFounderLeungReact?.('happy');
      return;
    }
    if (!this.player || !this.npc) return;
    const key = `${this.isNight ? 'night:' : ''}${this.player.doll.config.id}:${this.npc.doll.config.id}`;
    this.currentChatIndex = this.pickNextChatIndex(key);
    this.loadScript(this.currentChatIndex);
    this.callbacks.onNpcReact?.(this.npc);
  }

  public advance(): void {
    if (!this.isOpen()) return;
    if (this.phase === 'choices' || this.phase === 'followUpChoices' || this.phase === 'done') return;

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

    if (this.mode === 'chiefOffice') {
      this.advanceOfficePhase();
      return;
    }

    if (this.phase === 'opening') {
      const hasChoices =
        this.mode === 'founderWang'
          ? Boolean(this.founderScript && this.founderScript.choices.length > 0)
          : this.mode === 'founderLeung'
            ? Boolean(this.founderLeungScript && this.founderLeungScript.choices.length > 0)
            : this.mode === 'lobbyReception'
              ? true
              : Boolean(this.script && this.script.choices.length > 0);
      if (hasChoices) {
        this.showChoices();
      } else {
        this.showEndOptions();
      }
    } else if (this.phase === 'reply') {
      this.showEndOptions();
    }
  }

  private advanceOfficePhase(): void {
    const pack = this.getOfficePack();
    if (this.phase === 'opening') {
      this.showOfficeMainChoices();
    } else if (this.phase === 'reply') {
      const parentChoice = pack.choices.find((c) => c.id === this.officeActiveChoiceId);
      if (parentChoice?.followUpChoices && parentChoice.followUpChoices.length > 0) {
        this.showOfficeFollowUpChoices(parentChoice);
      } else {
        this.showOfficeEndOptions();
      }
    } else if (this.phase === 'followUpReply') {
      this.showOfficeEndOptions();
    }
  }

  private onLineFinishedTyping(): void {
    if (this.lineIndex + 1 >= this.lines.length) {
      if (this.mode === 'chiefOffice') {
        this.advanceOfficePhase();
        return;
      }
      const hasChoices =
        this.mode === 'founderWang'
          ? Boolean(this.founderScript && this.founderScript.choices.length > 0)
          : this.mode === 'founderLeung'
            ? Boolean(this.founderLeungScript && this.founderLeungScript.choices.length > 0)
            : this.mode === 'lobbyReception'
              ? true
              : Boolean(this.script && this.script.choices.length > 0);
      if (this.phase === 'opening' && hasChoices) {
        this.showChoices();
      } else if (this.phase === 'reply') {
        this.showEndOptions();
      }
    }
  }

  public update(dt: number): void {
    if (!this.isOpen()) return;
    if (this.phase !== 'opening' && this.phase !== 'reply' && this.phase !== 'followUpReply') return;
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
    if (!this.isOpen() || !this.player) return;
    if (this.mode === 'founderWang') {
      this.refreshFounderLocale();
      return;
    }
    if (this.mode === 'founderLeung') {
      this.refreshFounderLeungLocale();
      return;
    }
    if (this.mode === 'lobbyReception') {
      this.refreshLobbyReceptionLocale();
      return;
    }
    if (!this.npc) return;
    if (this.mode === 'chiefOffice') {
      this.refreshOfficeLocale();
      return;
    }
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
    this.syncGiftBtnVisibility();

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

  private refreshOfficeLocale(): void {
    if (!this.player || !this.npc) return;
    const pack = this.getOfficePack();
    this.pairBadgeEl.textContent = pack.badge;
    this.pairBadgeEl.classList.remove('hidden');
    this.closeBtn.title = t().talk.escHint;

    const applyLines = (rawLines: Array<string | DialogueLine>) => {
      this.lines = rawLines.map(normalizeLine);
      this.lineIndex = Math.min(this.lineIndex, Math.max(0, this.lines.length - 1));
      const cur = this.lines[this.lineIndex];
      if (cur && this.player && this.npc) {
        this.fullText = cur.text;
        this.revealedChars = this.fullText.length;
        this.textEl.textContent = this.fullText;
        const speakerActor = cur.speaker === 'player' ? this.player : this.npc;
        this.speakerNameEl.textContent =
          t().rabbitNames[speakerActor.doll.config.id] ?? speakerActor.doll.config.name;
      }
    };

    const parentChoice = pack.choices.find((c) => c.id === this.officeActiveChoiceId);

    if (this.phase === 'opening' || this.phase === 'choices') {
      const openingLines = pack.openings[this.officeOpeningIndex % pack.openings.length] ?? pack.openings[0];
      applyLines(openingLines);
      if (this.phase === 'choices') {
        this.showOfficeMainChoices();
      } else {
        this.hintEl.textContent = t().talk.nextHint;
      }
    } else if (this.phase === 'reply' || this.phase === 'followUpChoices') {
      if (parentChoice) {
        applyLines(parentChoice.reply);
      }
      if (this.phase === 'followUpChoices' && parentChoice) {
        this.showOfficeFollowUpChoices(parentChoice);
      } else {
        this.hintEl.textContent = t().talk.nextHint;
      }
    } else {
      const fu = parentChoice?.followUpChoices?.find((f) => f.id === this.officeActiveFollowUpId);
      if (fu) {
        applyLines(fu.reply);
      } else if (parentChoice) {
        applyLines(parentChoice.reply);
      }
      if (this.phase === 'done') {
        this.showOfficeEndOptions();
      } else {
        this.hintEl.textContent = t().talk.nextHint;
      }
    }
  }

  private refreshFounderLocale(): void {
    if (!this.player) return;
    const locale = getLocale();
    const { script, isPersonalSpecial } = getFounderDialogueScript(
      locale,
      this.player.doll.config.id,
      this.currentChatIndex,
      this.isNight
    );
    this.founderScript = script;
    const pack = FOUNDER_WANG_DIALOGUES[locale];
    this.pairBadgeEl.textContent = isPersonalSpecial ? pack.pairBadge : pack.badge;
    this.pairBadgeEl.classList.remove('hidden');
    this.closeBtn.title = t().talk.escHint;

    const applyCurLine = (rawLines: Array<string | DialogueLine>) => {
      this.lines = rawLines.map(normalizeFounderLine);
      this.lineIndex = Math.min(this.lineIndex, Math.max(0, this.lines.length - 1));
      const cur = this.lines[this.lineIndex];
      if (cur && this.player) {
        this.fullText = cur.text;
        this.revealedChars = this.fullText.length;
        this.textEl.textContent = this.fullText;
        this.speakerNameEl.textContent =
          cur.speaker === 'player'
            ? (t().rabbitNames[this.player.doll.config.id] ?? this.player.doll.config.name)
            : t().founderPatrol.founderName;
      }
    };

    if (this.phase === 'opening' || this.phase === 'choices') {
      const openings = getScriptOpenings(script);
      applyCurLine(openings[this.currentOpeningIndex % openings.length] ?? script.opening);
      if (this.phase === 'choices') {
        this.showChoices();
      } else {
        this.hintEl.textContent = t().talk.nextHint;
      }
    } else {
      const choice = script.choices[this.selectedChoiceIndex];
      if (choice) {
        applyCurLine(choice.reply);
      }
      if (this.phase === 'done') {
        this.showEndOptions();
      } else {
        this.hintEl.textContent = t().talk.nextHint;
      }
    }
  }

  private refreshFounderLeungLocale(): void {
    if (!this.player) return;
    const locale = getLocale();
    const { script, isPersonalSpecial } = getFounderLeungDialogueScript(
      locale,
      this.player.doll.config.id,
      this.currentChatIndex,
      this.isNight
    );
    this.founderLeungScript = script;
    const pack = FOUNDER_LEUNG_DIALOGUES[locale];
    this.pairBadgeEl.textContent = isPersonalSpecial ? pack.pairBadge : pack.badge;
    this.pairBadgeEl.classList.remove('hidden');
    this.closeBtn.title = t().talk.escHint;

    const applyCurLine = (rawLines: Array<string | DialogueLine>) => {
      this.lines = rawLines.map(normalizeFounderLeungLine);
      this.lineIndex = Math.min(this.lineIndex, Math.max(0, this.lines.length - 1));
      const cur = this.lines[this.lineIndex];
      if (cur && this.player) {
        this.fullText = cur.text;
        this.revealedChars = this.fullText.length;
        this.textEl.textContent = this.fullText;
        this.speakerNameEl.textContent =
          cur.speaker === 'player'
            ? (t().rabbitNames[this.player.doll.config.id] ?? this.player.doll.config.name)
            : t().founderLeung.name;
      }
    };

    if (this.phase === 'opening' || this.phase === 'choices') {
      const openings = getScriptOpenings(script);
      applyCurLine(openings[this.currentOpeningIndex % openings.length] ?? script.opening);
      if (this.phase === 'choices') {
        this.showChoices();
      } else {
        this.hintEl.textContent = t().talk.nextHint;
      }
    } else {
      const choice = script.choices[this.selectedChoiceIndex];
      if (choice) {
        applyCurLine(choice.reply);
      }
      if (this.phase === 'done') {
        this.showEndOptions();
      } else {
        this.hintEl.textContent = t().talk.nextHint;
      }
    }
  }

  private refreshLobbyReceptionLocale(): void {
    if (!this.player) return;
    const pack = this.getLobbyReceptionPack();
    this.pairBadgeEl.textContent = pack.badge;
    this.pairBadgeEl.classList.remove('hidden');
    this.closeBtn.title = t().talk.escHint;

    const applyLines = (rawLines: Array<string | DialogueLine>) => {
      this.lines = rawLines.map(normalizeLine);
      this.lineIndex = Math.min(this.lineIndex, Math.max(0, this.lines.length - 1));
      const cur = this.lines[this.lineIndex];
      if (cur && this.player) {
        this.fullText = cur.text;
        this.revealedChars = this.fullText.length;
        this.textEl.textContent = this.fullText;
        this.speakerNameEl.textContent =
          cur.speaker === 'player'
            ? (t().rabbitNames[this.player.doll.config.id] ?? this.player.doll.config.name)
            : (t().rabbitNames.haohao ?? '皓皓兔');
      }
    };

    if (this.phase === 'opening' || this.phase === 'choices') {
      applyLines(
        pack.openings[this.lobbyReceptionOpeningIndex % pack.openings.length] ?? pack.openings[0]
      );
      if (this.phase === 'choices') {
        this.showLobbyReceptionChoices();
      } else {
        this.hintEl.textContent = t().talk.nextHint;
      }
    } else {
      const all = [...pack.choices, pack.switchToSummerChoice, pack.switchToWinterChoice];
      const active = all.find((c) => c.id === this.lobbyReceptionActiveChoiceId);
      if (active) applyLines(active.reply);
      if (this.phase === 'done') {
        this.showLobbyReceptionEndOptions();
      } else {
        this.hintEl.textContent = t().talk.nextHint;
      }
    }
  }

  public close(suppressFarewell = false): void {
    if (!this.isOpen()) return;
    if (this.mode === 'lobbyReception') {
      let farewell: string | undefined;
      if (!suppressFarewell) {
        const lines = this.getLobbyReceptionPack().farewells;
        if (lines.length > 0) {
          farewell = lines[this.lobbyReceptionFarewellIndex % lines.length];
          this.lobbyReceptionFarewellIndex = (this.lobbyReceptionFarewellIndex + 1) % lines.length;
        }
      }
      this.mode = 'standard';
      this.player = null;
      this.npc = null;
      this.script = null;
      this.lobbyReceptionActiveChoiceId = null;
      this.lines = [];
      this.rootEl.classList.add('hidden');
      this.choicesEl.innerHTML = '';
      this.syncGiftBtnVisibility();
      this.callbacks.onLobbyReceptionClose?.(farewell);
      return;
    }
    if (this.mode === 'founderWang') {
      const farewell = suppressFarewell ? undefined : this.founderScript?.farewellCloud;
      this.mode = 'standard';
      this.player = null;
      this.npc = null;
      this.script = null;
      this.founderScript = null;
      this.founderLeungScript = null;
      this.lines = [];
      this.rootEl.classList.add('hidden');
      this.choicesEl.innerHTML = '';
      this.syncGiftBtnVisibility();
      this.callbacks.onFounderClose?.(farewell);
      return;
    }
    if (this.mode === 'founderLeung') {
      const farewell = suppressFarewell ? undefined : this.founderLeungScript?.farewellCloud;
      this.mode = 'standard';
      this.player = null;
      this.npc = null;
      this.script = null;
      this.founderScript = null;
      this.founderLeungScript = null;
      this.lines = [];
      this.rootEl.classList.add('hidden');
      this.choicesEl.innerHTML = '';
      this.syncGiftBtnVisibility();
      this.callbacks.onFounderLeungClose?.(farewell);
      return;
    }
    const finishedNpc = this.npc!;
    let farewell = suppressFarewell ? undefined : this.script?.farewellCloud;
    if (!suppressFarewell && this.mode === 'chiefOffice') {
      const clouds = this.getOfficePack().farewellClouds;
      if (clouds.length > 0) {
        farewell = clouds[this.officeFarewellIndex % clouds.length];
        this.officeFarewellIndex = (this.officeFarewellIndex + 1) % clouds.length;
      }
    }

    this.mode = 'standard';
    this.player = null;
    this.npc = null;
    this.script = null;
    this.officeActiveChoiceId = null;
    this.officeActiveFollowUpId = null;
    this.lines = [];
    this.rootEl.classList.add('hidden');
    this.choicesEl.innerHTML = '';
    this.syncGiftBtnVisibility();

    this.callbacks.onClose?.(finishedNpc, farewell);
  }
}
