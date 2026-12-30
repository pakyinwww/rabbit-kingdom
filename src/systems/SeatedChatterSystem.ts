import type { RabbitActor } from '../entities/rabbitFamily';
import {
  SEATED_CHAT_DIALOGUES,
  type SeatedChatExchange,
  type SeatedSpotKind,
} from '../i18n/seatedChatDialogues';
import { getLocale, t } from '../i18n/translations';

export interface SeatedGroup {
  /** Stable unique identifier for this sitting location (e.g. 'plazaBench', 'ferris-cap-2'). */
  groupId: string;
  /** Dialogue theme for this sitting spot. */
  kind: SeatedSpotKind;
  /** Rabbits currently sitting together at this spot. */
  members: RabbitActor[];
  /** When true, pauses starting/continuing chatter (e.g. during turbo dizziness or proposal). */
  paused?: boolean;
  /** When true, only picks spot-specific exchanges instead of mixing general shared village lines. */
  spotOnly?: boolean;
  /** When true, may mix in matching character/pair balloon specials when applicable. */
  allowBalloonSpecials?: boolean;
  /** Optional custom [min, max] initial delay (seconds) before the first exchange begins. */
  initialDelayRange?: readonly [number, number];
  /** Optional custom [min, max] pause (seconds) between completed exchanges. */
  idleGapRange?: readonly [number, number];
}

export interface ActiveConversationTurn {
  speaker: RabbitActor;
  listener: RabbitActor;
}

interface ActiveExchange {
  source: 'spot' | 'shared' | 'balloonSpecial';
  exchangeKind: SeatedSpotKind;
  index: number;
  participants: [RabbitActor, RabbitActor] | [RabbitActor, RabbitActor, RabbitActor];
  turnIndex: number;
  turnTimer: number;
  activeSpeaker: RabbitActor;
  activeListener: RabbitActor;
  lookHoldTimer: number;
}

interface GroupChatState {
  kind: SeatedSpotKind;
  idleTimer: number;
  active: ActiveExchange | null;
  lastExchangeKey: string;
  lastSpeakerId: string;
}

const LINE_DISPLAY_SECONDS = 3.15;
const TURN_GAP_SECONDS = 3.3;

function getDisplayName(actor: RabbitActor): string {
  const tr = t();
  return tr.rabbitNames[actor.doll.config.id] ?? actor.doll.config.name;
}

/**
 * Coordinates natural turn-by-turn speech-bubble conversations whenever 2 or more rabbits
 * sit together at ANY sitting spot in Rabbit Kingdom (outdoors, rides, bus, and indoors).
 */
export class SeatedChatterSystem {
  private readonly groups = new Map<string, GroupChatState>();
  private readonly activeMembersSet = new Set<RabbitActor>();
  private playerSpeakingTimer = 0;
  private currentPlayerRef: RabbitActor | null = null;

  /** True while the player-controlled rabbit is currently displaying a seated-chat bubble. */
  public isPlayerSpeaking(player: RabbitActor): boolean {
    return this.currentPlayerRef === player && this.playerSpeakingTimer > 0;
  }

  /** True if this rabbit is currently part of any 2+ seated group (suppresses solo monologues). */
  public isInSeatedGroup(actor: RabbitActor): boolean {
    return this.activeMembersSet.has(actor);
  }

  /**
   * Returns the current speaker and listener for an active group conversation while a line
   * is visibly being spoken, or null between exchanges.
   */
  public getActiveConversationTurn(groupId: string): ActiveConversationTurn | null {
    const st = this.groups.get(groupId);
    if (!st?.active || st.active.lookHoldTimer <= 0) return null;
    return {
      speaker: st.active.activeSpeaker,
      listener: st.active.activeListener,
    };
  }

  /** Clears all active seated conversations (e.g. when entering/exiting interiors or cinematics). */
  public resetAll(): void {
    this.groups.clear();
    this.activeMembersSet.clear();
    this.playerSpeakingTimer = 0;
    this.currentPlayerRef = null;
  }

  public update(
    dt: number,
    activeGroups: readonly SeatedGroup[],
    playerActor: RabbitActor,
    globallyPaused = false
  ): void {
    if (this.currentPlayerRef !== playerActor) {
      this.currentPlayerRef = playerActor;
      this.playerSpeakingTimer = 0;
    } else if (this.playerSpeakingTimer > 0) {
      this.playerSpeakingTimer = Math.max(0, this.playerSpeakingTimer - dt);
    }

    this.activeMembersSet.clear();

    if (globallyPaused) {
      for (const st of this.groups.values()) {
        if (st.active) {
          st.active = null;
          st.idleTimer = 1.6 + Math.random() * 1.4;
        }
      }
      this.playerSpeakingTimer = 0;
      return;
    }

    const seenGroupIds = new Set<string>();

    for (const group of activeGroups) {
      if (group.paused || group.members.length < 2) continue;
      seenGroupIds.add(group.groupId);
      for (const m of group.members) {
        this.activeMembersSet.add(m);
      }

      let state = this.groups.get(group.groupId);
      if (!state) {
        const [minInit, maxInit] = group.initialDelayRange ?? [1.0, 2.3];
        state = {
          kind: group.kind,
          // Start chatting quickly after bunnies sit together so it feels lively right away!
          idleTimer: minInit + Math.random() * Math.max(0.1, maxInit - minInit),
          active: null,
          lastExchangeKey: '',
          lastSpeakerId: '',
        };
        this.groups.set(group.groupId, state);
      } else {
        state.kind = group.kind;
      }

      // Prevent non-speaking seated companions from blurting out unrelated solo lines
      for (const m of group.members) {
        m.dialogueCloud.deferRandomLine(2.2, true);
      }

      if (state.active) {
        const ex = state.active;
        // Cancel smoothly if either main conversationalist stood up
        const p0Here = group.members.includes(ex.participants[0]);
        const p1Here = group.members.includes(ex.participants[1]);
        if (!p0Here || !p1Here) {
          state.active = null;
          state.idleTimer = 1.4 + Math.random() * 1.2;
          continue;
        }

        if (ex.lookHoldTimer > 0) {
          ex.lookHoldTimer = Math.max(0, ex.lookHoldTimer - dt);
        }

        ex.turnTimer -= dt;
        if (ex.turnTimer <= 0) {
          const exchange = this.resolveExchange(ex.exchangeKind, ex.source, ex.index);
          ex.turnIndex++;
          if (!exchange || ex.turnIndex >= exchange.length) {
            state.active = null;
            const [minGap, maxGap] = group.idleGapRange ?? [2.6, 5.6];
            state.idleTimer = minGap + Math.random() * Math.max(0.1, maxGap - minGap);
          } else {
            this.speakTurn(ex, exchange[ex.turnIndex], group.members, playerActor);
            ex.turnTimer = TURN_GAP_SECONDS;
          }
        }
      } else {
        state.idleTimer -= dt;
        if (state.idleTimer <= 0) {
          this.startExchange(state, group, playerActor);
        }
      }
    }

    // Prune groups that no longer have 2+ seated bunnies
    for (const [groupId] of this.groups) {
      if (!seenGroupIds.has(groupId)) {
        this.groups.delete(groupId);
      }
    }

    // If the player is no longer seated with anyone, hide player's seated-chat bubble immediately
    if (!this.activeMembersSet.has(playerActor)) {
      this.playerSpeakingTimer = 0;
    }
  }

  private resolveExchange(
    kind: SeatedSpotKind,
    source: 'spot' | 'shared' | 'balloonSpecial',
    index: number
  ): SeatedChatExchange | null {
    const pack = SEATED_CHAT_DIALOGUES[getLocale()];
    if (source === 'balloonSpecial') {
      const specials = pack.balloonSpecials;
      if (!specials || specials.length === 0) return null;
      return specials[index % specials.length]?.lines ?? null;
    }
    const pool = source === 'spot' ? pack.spots[kind] : pack.shared;
    if (!pool || pool.length === 0) return null;
    return pool[index % pool.length] ?? null;
  }

  private startExchange(
    state: GroupChatState,
    group: SeatedGroup,
    playerActor: RabbitActor
  ): void {
    const members = group.members;
    if (members.length < 2) return;

    const pack = SEATED_CHAT_DIALOGUES[getLocale()];

    // Check matching character/pair-specific balloon banter when riding hot air balloons!
    if (group.allowBalloonSpecials && pack.balloonSpecials && pack.balloonSpecials.length > 0) {
      const matchingSpecialIndices: number[] = [];
      for (let i = 0; i < pack.balloonSpecials.length; i++) {
        const spec = pack.balloonSpecials[i];
        const allPresent = spec.requiredIds.every((reqId) =>
          members.some((m) => m.doll.config.id === reqId)
        );
        if (allPresent && `balloonSpecial:${i}` !== state.lastExchangeKey) {
          matchingSpecialIndices.push(i);
        }
      }
      if (matchingSpecialIndices.length > 0 && Math.random() < 0.38) {
        const chosenIdx =
          matchingSpecialIndices[Math.floor(Math.random() * matchingSpecialIndices.length)];
        const spec = pack.balloonSpecials[chosenIdx];
        const p0 = members.find((m) => m.doll.config.id === spec.requiredIds[0]);
        const p1 =
          spec.requiredIds.length === 2
            ? members.find((m) => m.doll.config.id === spec.requiredIds[1])
            : members.find((m) => m !== p0 && m === playerActor) ??
              members.find((m) => m !== p0);
        if (p0 && p1 && p0 !== p1) {
          const third = members.find((m) => m !== p0 && m !== p1);
          const participants: ActiveExchange['participants'] = third
            ? [p0, p1, third]
            : [p0, p1];
          state.lastExchangeKey = `balloonSpecial:${chosenIdx}`;
          state.lastSpeakerId = p0.doll.config.id;
          const ex: ActiveExchange = {
            source: 'balloonSpecial',
            exchangeKind: group.kind,
            index: chosenIdx,
            participants,
            turnIndex: 0,
            turnTimer: TURN_GAP_SECONDS,
            activeSpeaker: p0,
            activeListener: p1,
            lookHoldTimer: LINE_DISPLAY_SECONDS,
          };
          state.active = ex;
          this.speakTurn(ex, spec.lines[0], members, playerActor);
          return;
        }
      }
    }

    const spotPool = pack.spots[group.kind];
    const sharedPool = pack.shared;

    // 76% location-specific conversation, 24% cozy shared village chatter (unless spotOnly is requested)
    const useShared =
      !group.spotOnly &&
      sharedPool.length > 0 &&
      (spotPool.length === 0 || Math.random() < 0.24);
    const source: 'spot' | 'shared' = useShared ? 'shared' : 'spot';
    const pool = useShared ? sharedPool : spotPool;
    if (pool.length === 0) return;

    let chosenIdx = Math.floor(Math.random() * pool.length);
    if (pool.length > 1 && `${source}:${chosenIdx}` === state.lastExchangeKey) {
      chosenIdx = (chosenIdx + 1 + Math.floor(Math.random() * (pool.length - 1))) % pool.length;
    }
    state.lastExchangeKey = `${source}:${chosenIdx}`;

    // Pick 2 (or 3) participants, favoring the player when seated so the player joins right in!
    const shuffled = [...members];
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }

    let first = shuffled[0];
    let second = shuffled[1];

    const playerIdx = shuffled.indexOf(playerActor);
    if (playerIdx >= 2 && Math.random() < 0.72) {
      // Bring player into the pair
      second = playerActor;
      shuffled[playerIdx] = shuffled[1];
      shuffled[1] = playerActor;
    }

    // Rotate who opens so the same bunny doesn't always speak first
    if (first.doll.config.id === state.lastSpeakerId && Math.random() < 0.8) {
      const tmp = first;
      first = second;
      second = tmp;
    }
    state.lastSpeakerId = first.doll.config.id;

    const third = shuffled.find((m) => m !== first && m !== second);
    const participants: ActiveExchange['participants'] = third
      ? [first, second, third]
      : [first, second];

    const ex: ActiveExchange = {
      source,
      exchangeKind: group.kind,
      index: chosenIdx,
      participants,
      turnIndex: 0,
      turnTimer: TURN_GAP_SECONDS,
      activeSpeaker: first,
      activeListener: second,
      lookHoldTimer: LINE_DISPLAY_SECONDS,
    };
    state.active = ex;

    const exchange = pool[chosenIdx];
    this.speakTurn(ex, exchange[0], members, playerActor);
  }

  private speakTurn(
    ex: ActiveExchange,
    template: string,
    groupMembers: RabbitActor[],
    playerActor: RabbitActor
  ): void {
    const [p0, p1, p2] = ex.participants;
    const hasThird = p2 !== undefined && groupMembers.includes(p2);
    let speaker: RabbitActor;
    let listener: RabbitActor;

    if (ex.turnIndex === 0) {
      speaker = p0;
      listener = p1;
    } else if (ex.turnIndex === 1) {
      speaker = p1;
      listener = p0;
    } else if (ex.turnIndex === 2) {
      // Turn 2: 3rd seated companion chimes in if still seated (except pair-specific specials where p0 wraps up!)
      if (hasThird && ex.source !== 'balloonSpecial') {
        speaker = p2;
        listener = p1;
      } else {
        speaker = p0;
        listener = p1;
      }
    } else {
      // Turn 3+: alternate back cleanly so the same rabbit never speaks twice in a row
      speaker = ex.activeSpeaker === p1 ? p0 : p1;
      listener = speaker === p0 ? p1 : p0;
    }

    ex.activeSpeaker = speaker;
    ex.activeListener = listener;
    ex.lookHoldTimer = LINE_DISPLAY_SECONDS + 0.15;

    const line = template.replace(/\{other\}/g, getDisplayName(listener));
    speaker.dialogueCloud.showTemporaryLine(line, LINE_DISPLAY_SECONDS);

    // Keep companions quiet while this speaker talks so nearby clouds never overlap
    for (const m of groupMembers) {
      if (m !== speaker) {
        m.dialogueCloud.deferRandomLine(TURN_GAP_SECONDS + 0.4);
      }
    }

    if (speaker === playerActor) {
      this.playerSpeakingTimer = LINE_DISPLAY_SECONDS + 0.25;
    }
  }
}
