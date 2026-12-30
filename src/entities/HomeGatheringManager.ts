import * as THREE from 'three';
import { BOUTIQUE_OUTFIT_IDS, getItemName } from '../data/items';
import {
  HOME_GATHERING_ACTIVITIES,
  HOME_GATHERING_COPY,
  type GatheringExchange,
  type HomeGatheringActivity,
} from '../i18n/homeGatheringDialogues';
import { getLocale, t } from '../i18n/translations';
import { pickLine } from '../utils/random';
import { resolveCircleCollisions, type CircleCollider } from '../world/CottageVillage';
import type { RabbitHomeExteriorRecord } from '../world/RabbitHomesExterior';
import type { RabbitHomeRoomInstance } from '../world/RabbitHomeInterior';
import { RABBIT_HOME_SPECS, type RabbitHomeSpec } from '../world/rabbitHomesData';
import { getTerrainHeight } from '../world/terrain';
import {
  cancelNpcBbq,
  cancelNpcClothingStall,
  cancelNpcMulledWine,
  cancelNpcPark,
  cancelNpcPlazaBench,
  cancelNpcPond,
  cancelRabbitHomeRoutine,
  clearHomeActivityProps,
  clearInteraction,
  type RabbitActor,
} from './rabbitFamily';

export interface GatheringParticipant {
  actor: RabbitActor;
  rabbitIndex: number;
  seatIndex: number;
  isHost: boolean;
  arrived: boolean;
  tryOnOutfitId: string | null;
}

export interface ActiveHomeGathering {
  homeId: string;
  spec: RabbitHomeSpec;
  activity: HomeGatheringActivity;
  hostRabbitId: string;
  participants: GatheringParticipant[];
  durationRemaining: number;
  inviteElapsed: number;
}

export interface HomeGatheringUpdateContext {
  isPlayerIndoors: boolean;
  playerIndoorHomeId: string | null;
  activeActor: RabbitActor;
  isCinematicActive: boolean;
  colliders: CircleCollider[];
  plazaBenchStandPos?: THREE.Vector3;
  plazaBenchYaw?: number;
  cancelExtraRoutines?: (actor: RabbitActor) => void;
}

interface ActiveBanter {
  exchange: GatheringExchange;
  targetName: string;
  speakers: RabbitActor[];
  turnIndex: number;
  turnTimer: number;
  currentSpeaker: RabbitActor;
  currentListener: RabbitActor;
  currentExpression: 'happy' | 'surprised' | 'angry' | 'blush' | 'neutral';
}

interface PendingReaction {
  timer: number;
  actor: RabbitActor;
  line: string;
  expression: 'happy' | 'surprised' | 'angry' | 'blush';
}

const INITIAL_START_DELAY_MIN = 18;
const INITIAL_START_DELAY_MAX = 26;
const NEXT_COOLDOWN_MIN = 42;
const NEXT_COOLDOWN_MAX = 68;
const GATHERING_DURATION_MIN = 85;
const GATHERING_DURATION_MAX = 115;
const MAX_INVITE_WALK_SEC = 28;
const POST_VISIT_GRACE_SEC = 26;
const LINE_DISPLAY_SEC = 3.5;
const TURN_GAP_SEC = 3.65;

const ACTIVITY_WEIGHTS_BY_OWNER: Partial<Record<string, Partial<Record<HomeGatheringActivity, number>>>> = {
  chloe: { tryOn: 3.0, karaoke: 2.6, chat: 1.2 },
  maple: { tryOn: 2.8, karaoke: 2.4, movie: 1.8 },
  velvet: { tryOn: 2.8, karaoke: 2.4, chat: 1.3 },
  poppy: { tryOn: 2.6, karaoke: 2.4, snacks: 1.6 },
  plum: { tryOn: 2.2, movie: 2.6, chat: 1.6 },
  barnaby: { boardgame: 2.6, mahjong: 2.8, hotpot: 2.0 },
  willow: { boardgame: 2.4, mahjong: 2.6, snacks: 1.8 },
  bean: { boardgame: 2.4, mahjong: 2.6, movie: 1.8 },
  ribbonWhite: { boardgame: 2.4, mahjong: 2.4, karaoke: 1.8 },
  ribbonTan: { boardgame: 2.4, mahjong: 2.4, hotpot: 1.8 },
  peachy: { snacks: 2.8, hotpot: 3.0, chat: 1.4 },
  heartie: { hotpot: 2.8, snacks: 2.2, boardgame: 1.8 },
  noel: { hotpot: 2.8, snacks: 2.6, movie: 1.8 },
  clover: { chat: 2.4, movie: 2.6, hotpot: 1.8 },
  shaggy: { chat: 2.4, movie: 2.4, mahjong: 2.0 },
  bluebell: { movie: 2.8, chat: 2.2, snacks: 1.8 },
  bride: { tryOn: 2.4, karaoke: 2.4, movie: 1.8, chat: 1.6 },
  groom: { mahjong: 2.6, boardgame: 2.2, hotpot: 2.2 },
};

function randRange(min: number, max: number): number {
  return min + Math.random() * Math.max(0, max - min);
}

function getRabbitDisplayName(actor: RabbitActor): string {
  const tr = t();
  return tr.rabbitNames[actor.doll.config.id] ?? actor.doll.config.name;
}

function getHomeDisplayName(spec: RabbitHomeSpec): string {
  return getLocale() === 'zh-TW' ? spec.homeNameZh : spec.homeNameEn;
}

function pickWeightedActivity(ownerId: string, lastActivity: HomeGatheringActivity | null): HomeGatheringActivity {
  const prefs = ACTIVITY_WEIGHTS_BY_OWNER[ownerId] ?? {};
  const weights = HOME_GATHERING_ACTIVITIES.map((act) => {
    let w = prefs[act] ?? 1.0;
    if (act === lastActivity) w *= 0.35;
    return w;
  });
  let total = 0;
  for (const w of weights) total += w;
  let roll = Math.random() * total;
  for (let i = 0; i < HOME_GATHERING_ACTIVITIES.length; i++) {
    roll -= weights[i];
    if (roll <= 0) return HOME_GATHERING_ACTIVITIES[i];
  }
  return HOME_GATHERING_ACTIVITIES[0];
}

function pickRandomOutfit(excludeId: string | null): string | null {
  if (BOUTIQUE_OUTFIT_IDS.length === 0) return null;
  if (BOUTIQUE_OUTFIT_IDS.length === 1) return BOUTIQUE_OUTFIT_IDS[0];
  let chosen = BOUTIQUE_OUTFIT_IDS[Math.floor(Math.random() * BOUTIQUE_OUTFIT_IDS.length)];
  if (chosen === excludeId) {
    chosen =
      BOUTIQUE_OUTFIT_IDS[(BOUTIQUE_OUTFIT_IDS.indexOf(chosen) + 1) % BOUTIQUE_OUTFIT_IDS.length];
  }
  return chosen;
}

/**
 * Coordinates spontaneous multi-rabbit home gatherings inside any rabbit's house!
 * Supports cozy tea & chatting, board game nights (with animated rolling dice),
 * outfit try-on parties (with real 3D outfit swaps in front of a mirror), and dessert parties.
 */
export class HomeGatheringManager {
  private readonly rabbits: RabbitActor[];
  private readonly homes: Map<string, RabbitHomeExteriorRecord>;
  private active: ActiveHomeGathering | null = null;
  private cooldownTimer = randRange(INITIAL_START_DELAY_MIN, INITIAL_START_DELAY_MAX);
  private lastHomeId: string | null = null;
  private lastActivity: HomeGatheringActivity | null = null;

  // Live indoor banter & choreography state
  private banterIdleTimer = 1.6;
  private activeBanter: ActiveBanter | null = null;
  private lastBanterKey = '';
  private pendingReaction: PendingReaction | null = null;
  private boardGameTurnTimer = 4.2;
  private boardGameTurnCounter = 0;
  private activityActionTimer = 4.6;
  private activityTurnCounter = 0;
  private karaokeSingerSlot = 0;
  private karaokeTurnTimer = 6.5;
  private tryOnModelSlot = 0;
  private tryOnSwapTimer = 1.2;
  private tryOnCurrentOutfitId: string | null = null;
  private tryOnSwapCountForCurrentModel = 0;
  private playerTryOnOutfitId: string | null = null;
  private interiorPlacedSet = new Set<RabbitActor>();
  private welcomeSpokenForVisit = false;

  constructor(rabbits: RabbitActor[], homes: Map<string, RabbitHomeExteriorRecord>) {
    this.rabbits = rabbits;
    this.homes = homes;
  }

  public getActiveGathering(): ActiveHomeGathering | null {
    return this.active;
  }

  public isActive(): boolean {
    return this.active !== null;
  }

  public isGatheringAtHome(homeId: string | null): boolean {
    return this.active !== null && homeId !== null && this.active.homeId === homeId;
  }

  public getActivityForHome(homeId: string): HomeGatheringActivity | null {
    return this.active && this.active.homeId === homeId ? this.active.activity : null;
  }

  public isActorInGathering(actor: RabbitActor): boolean {
    return this.active !== null && this.active.participants.some((p) => p.actor === actor);
  }

  public getArrivedParticipants(): GatheringParticipant[] {
    if (!this.active) return [];
    return this.active.participants.filter((p) => p.arrived);
  }

  public getParticipantNames(includeWalking = true): string[] {
    if (!this.active) return [];
    return this.active.participants
      .filter((p) => includeWalking || p.arrived)
      .map((p) => getRabbitDisplayName(p.actor));
  }

  /** Called when the player enters a rabbit's home to sync & position any arrived gathering guests. */
  public onPlayerEnterHome(room: RabbitHomeRoomInstance, activeIndex: number): boolean {
    this.interiorPlacedSet.clear();
    this.activeBanter = null;
    this.pendingReaction = null;
    this.banterIdleTimer = 1.5;
    this.welcomeSpokenForVisit = false;
    this.playerTryOnOutfitId = null;

    if (!this.active || this.active.homeId !== room.spec.homeId) {
      room.setGatheringActivity(null);
      return false;
    }

    room.setGatheringActivity(this.active.activity);
    this.active.durationRemaining = Math.max(this.active.durationRemaining, POST_VISIT_GRACE_SEC);

    const arrived = this.active.participants.filter(
      (p) => p.arrived && p.rabbitIndex !== activeIndex
    );
    if (this.active.activity === 'tryOn' && arrived.length > 0) {
      this.tryOnModelSlot = this.tryOnModelSlot % arrived.length;
      this.tryOnSwapTimer = 1.4;
      this.tryOnSwapCountForCurrentModel = 0;
    } else if (this.active.activity === 'karaoke' && arrived.length > 0) {
      this.karaokeSingerSlot = this.karaokeSingerSlot % arrived.length;
      this.karaokeTurnTimer = 5.5;
    } else if (this.active.activity === 'boardgame') {
      this.boardGameTurnTimer = 3.2;
    } else if (
      this.active.activity === 'hotpot' ||
      this.active.activity === 'mahjong' ||
      this.active.activity === 'movie'
    ) {
      this.activityActionTimer = 3.6;
    }

    arrived.forEach((p) => {
      this.placeParticipantInRoom(p, room, false);
    });
    return true;
  }

  /** Called when the player leaves the gathering house. Cleans up visual props & keeps party going briefly. */
  public onPlayerExitHome(playerActor: RabbitActor, room: RabbitHomeRoomInstance | null): void {
    this.clearPlayerTryOn(playerActor);
    this.interiorPlacedSet.clear();
    this.activeBanter = null;
    this.pendingReaction = null;

    if (this.active && room && this.active.homeId === room.spec.homeId) {
      this.active.durationRemaining = Math.max(this.active.durationRemaining, POST_VISIT_GRACE_SEC);
      // Restore NPC try-on outfits while hidden outdoors so nothing lingers unexpectedly
      for (const p of this.active.participants) {
        if (p.tryOnOutfitId) {
          p.tryOnOutfitId = null;
          p.actor.doll.setTryOnOutfit(null);
        }
        p.actor.doll.root.visible = false;
      }
      this.tryOnCurrentOutfitId = null;
    }
  }

  public clearPlayerTryOn(playerActor: RabbitActor): void {
    if (this.playerTryOnOutfitId) {
      this.playerTryOnOutfitId = null;
      playerActor.doll.setTryOnOutfit(null);
    }
  }

  /** Called when the player joins a tryOn gathering or clicks "Try Next Outfit". */
  public playerTryNextOutfit(playerActor: RabbitActor): string | null {
    if (!this.active || this.active.activity !== 'tryOn') return null;
    const picked = pickRandomOutfit(this.playerTryOnOutfitId);
    if (!picked) return null;
    this.playerTryOnOutfitId = picked;
    playerActor.doll.setTryOnOutfit(picked);

    const locale = getLocale();
    const copy = HOME_GATHERING_COPY[locale].activities.tryOn;
    const outfitName = getItemName(picked, locale);
    if (copy.tryOnModelLines && copy.tryOnModelLines.length > 0) {
      const line = pickLine(copy.tryOnModelLines).replace(/\{outfit\}/g, outfitName);
      playerActor.dialogueCloud.showTemporaryLine(line, LINE_DISPLAY_SEC);
    }

    // Queue an enthusiastic compliment from one of the seated NPC guests!
    const viewers = this.active.participants.filter(
      (p) => p.arrived && p.actor !== playerActor
    );
    if (viewers.length > 0 && copy.tryOnReactionLines && copy.tryOnReactionLines.length > 0) {
      const fan = viewers[Math.floor(Math.random() * viewers.length)].actor;
      const reactLine = pickLine(copy.tryOnReactionLines)
        .replace(/\{outfit\}/g, outfitName)
        .replace(/\{other\}/g, getRabbitDisplayName(playerActor));
      this.pendingReaction = {
        timer: 2.0,
        actor: fan,
        line: reactLine,
        expression: 'happy',
      };
    }
    return picked;
  }

  /** Called when the player rolls the dice in a boardgame gathering! */
  public playerRollBoardGame(room: RabbitHomeRoomInstance, playerActor: RabbitActor): void {
    if (!this.active || this.active.activity !== 'boardgame') return;
    room.triggerBoardGameRoll(3);
    this.boardGameTurnTimer = 5.2;

    const locale = getLocale();
    const copy = HOME_GATHERING_COPY[locale].activities.boardgame;
    const others = this.active.participants.filter((p) => p.arrived && p.actor !== playerActor);
    const randomOther = others.length > 0 ? others[Math.floor(Math.random() * others.length)].actor : null;

    if (copy.boardGameRollLines && copy.boardGameRollLines.length > 0) {
      const line = pickLine(copy.boardGameRollLines).replace(
        /\{other\}/g,
        randomOther ? getRabbitDisplayName(randomOther) : ''
      );
      playerActor.dialogueCloud.showTemporaryLine(line, LINE_DISPLAY_SEC);
    }
    if (randomOther && copy.boardGameReactLines && copy.boardGameReactLines.length > 0) {
      const react = pickLine(copy.boardGameReactLines).replace(
        /\{other\}/g,
        getRabbitDisplayName(playerActor)
      );
      this.pendingReaction = {
        timer: 2.1,
        actor: randomOther,
        line: react,
        expression: Math.random() < 0.5 ? 'surprised' : 'happy',
      };
    }
  }

  /** Called when the player triggers the interactive action in hotpot, mahjong, karaoke, or movie gatherings! */
  public playerTriggerGatheringAction(room: RabbitHomeRoomInstance, playerActor: RabbitActor): void {
    if (!this.active) return;
    const act = this.active.activity;
    if (act !== 'hotpot' && act !== 'mahjong' && act !== 'karaoke' && act !== 'movie') return;
    room.triggerGatheringAction(3);
    this.activityActionTimer = 5.5;
    this.karaokeTurnTimer = 6.5;

    const locale = getLocale();
    const copy = HOME_GATHERING_COPY[locale].activities[act];
    const others = this.active.participants.filter((p) => p.arrived && p.actor !== playerActor);
    const randomOther = others.length > 0 ? others[Math.floor(Math.random() * others.length)].actor : null;

    if (copy.actionLines && copy.actionLines.length > 0) {
      const line = pickLine(copy.actionLines).replace(
        /\{other\}/g,
        randomOther ? getRabbitDisplayName(randomOther) : ''
      );
      playerActor.dialogueCloud.showTemporaryLine(line, LINE_DISPLAY_SEC);
    }
    if (randomOther && copy.actionReactLines && copy.actionReactLines.length > 0) {
      const react = pickLine(copy.actionReactLines).replace(
        /\{other\}/g,
        getRabbitDisplayName(playerActor)
      );
      this.pendingReaction = {
        timer: 2.1,
        actor: randomOther,
        line: react,
        expression: act === 'mahjong' || act === 'movie' ? 'surprised' : 'happy',
      };
    }
  }

  /** Releases a single rabbit cleanly (e.g. when player switches to them or a cinematic needs them). */
  public releaseActor(actor: RabbitActor, placeAtDoor = false): void {
    if (!actor.isInHomeGathering) return;
    actor.isInHomeGathering = false;
    actor.doll.setTryOnOutfit(null);
    if (!this.active) return;

    const idx = this.active.participants.findIndex((p) => p.actor === actor);
    if (idx >= 0) {
      this.active.participants[idx].tryOnOutfitId = null;
      this.active.participants.splice(idx, 1);
    }
    if (placeAtDoor && actor.homeRoutine !== 'out') {
      cancelRabbitHomeRoutine(actor, true);
    }
    if (this.active.participants.length < 2) {
      this.endGathering(false, []);
    }
  }

  /** Ends the active gathering and gently sends all participants back out through the host's front door. */
  public endGathering(isPlayerIndoors: boolean, colliders: CircleCollider[]): void {
    if (!this.active) return;
    const g = this.active;
    const doorRec = this.homes.get(g.homeId);
    const doorPos = doorRec?.doorSpot.pos;
    const doorYaw = doorRec?.doorSpot.rotY ?? 0;
    const farewellPool = HOME_GATHERING_COPY[getLocale()].activities[g.activity].farewellLines;

    let spreadIdx = 0;
    for (const p of g.participants) {
      const actor = p.actor;
      actor.isInHomeGathering = false;
      if (p.tryOnOutfitId) {
        p.tryOnOutfitId = null;
        actor.doll.setTryOnOutfit(null);
      }
      clearHomeActivityProps(actor);

      const wasInside = actor.homeRoutine === 'atHomeInside';
      if (actor.homeRoutine !== 'out') {
        cancelRabbitHomeRoutine(actor, wasInside);
      }
      if (wasInside && doorPos) {
        const fwdX = Math.sin(doorYaw);
        const fwdZ = Math.cos(doorYaw);
        const rightX = Math.cos(doorYaw);
        const rightZ = -Math.sin(doorYaw);
        const lateral = ((spreadIdx % 4) - 1.5) * 0.55;
        const depth = 0.65 + Math.floor(spreadIdx / 4) * 0.65;
        spreadIdx++;

        const sx = doorPos.x + fwdX * depth + rightX * lateral;
        const sz = doorPos.z + fwdZ * depth + rightZ * lateral;
        actor.doll.root.position.set(sx, getTerrainHeight(sx, sz), sz);
        if (colliders.length > 0) {
          resolveCircleCollisions(actor.doll.root.position, 0.45, colliders);
          actor.doll.root.position.y = getTerrainHeight(
            actor.doll.root.position.x,
            actor.doll.root.position.z
          );
        }
        actor.doll.root.rotation.set(0, doorYaw, 0);
        actor.velocity.set(0, 0, 0);
        actor.verticalVelocity = 0;
        actor.isGrounded = true;
        actor.pauseTimer = 0.25 + spreadIdx * 0.12;
        const wx = sx + fwdX * (3.5 + Math.random() * 3.0) + rightX * (Math.random() - 0.5) * 4.0;
        const wz = sz + fwdZ * (3.5 + Math.random() * 3.0) + rightZ * (Math.random() - 0.5) * 4.0;
        actor.wanderTarget.set(wx, getTerrainHeight(wx, wz), wz);
        actor.doll.root.visible = !isPlayerIndoors;

        if (!isPlayerIndoors && spreadIdx <= 2 && farewellPool.length > 0) {
          actor.dialogueCloud.showTemporaryLine(pickLine(farewellPool), 4.2);
        }
      }
    }

    this.active = null;
    this.activeBanter = null;
    this.pendingReaction = null;
    this.tryOnCurrentOutfitId = null;
    this.interiorPlacedSet.clear();
    this.cooldownTimer = randRange(NEXT_COOLDOWN_MIN, NEXT_COOLDOWN_MAX);
  }

  /**
   * Main per-frame world update (call every frame in main.ts).
   * Handles starting new gatherings, tracking guest arrival, and concluding gatherings.
   */
  public updateWorld(dt: number, ctx: HomeGatheringUpdateContext): void {
    if (ctx.isCinematicActive) {
      if (this.active && !ctx.isPlayerIndoors) {
        this.endGathering(ctx.isPlayerIndoors, ctx.colliders);
      }
      return;
    }

    if (!this.active) {
      if (ctx.isPlayerIndoors) return;
      this.cooldownTimer -= dt;
      if (this.cooldownTimer <= 0) {
        const started = this.tryStartNewGathering(ctx);
        if (!started) {
          this.cooldownTimer = 10 + Math.random() * 8;
        }
      }
      return;
    }

    const g = this.active;
    const doorRec = this.homes.get(g.homeId);
    const doorPos = doorRec?.doorSpot.pos;

    // Remove anyone who became active player or got pulled into a special event
    for (let i = g.participants.length - 1; i >= 0; i--) {
      const p = g.participants[i];
      const a = p.actor;
      if (
        a === ctx.activeActor ||
        a.isInDojoRaidEvent ||
        a.isInCatwalkEvent ||
        a.isInStallEvent ||
        a.isInBandShowEvent ||
        a.isInFounderPatrolEvent ||
        a.isInLeungKickEvent ||
        a.inRingMatch ||
        a.isNpcDriving ||
        a.isNpcBiking ||
        a.isOnBus ||
        a.isOnOutdoorRide
      ) {
        a.isInHomeGathering = false;
        if (p.tryOnOutfitId) {
          p.tryOnOutfitId = null;
          a.doll.setTryOnOutfit(null);
        }
        g.participants.splice(i, 1);
      }
    }

    if (g.participants.length < 2) {
      this.endGathering(ctx.isPlayerIndoors, ctx.colliders);
      return;
    }

    // Track arrivals at the host house
    g.inviteElapsed += dt;
    let arrivedCount = 0;
    for (const p of g.participants) {
      const a = p.actor;
      if (a.homeRoutine === 'atHomeInside' && a.currentHomeTargetId === g.homeId) {
        p.arrived = true;
        // Keep personal homeRoutineTimer topped up so HomeGatheringManager owns exit timing
        a.homeRoutineTimer = Math.max(a.homeRoutineTimer, 30);
        arrivedCount++;
      } else if (!p.arrived) {
        // Safety net if a walking guest got delayed > MAX_INVITE_WALK_SEC
        if (g.inviteElapsed > MAX_INVITE_WALK_SEC && doorPos) {
          a.homeRoutine = 'atHomeInside';
          a.indoorRoom = 'rabbitHome';
          a.currentHomeTargetId = g.homeId;
          a.currentHomeDoorPos.copy(doorPos);
          a.isWalkingToIndoorDoor = false;
          a.homeRoutineTimer = 60;
          a.doll.root.position.copy(doorPos);
          a.doll.root.visible = false;
          p.arrived = true;
          arrivedCount++;
        } else if (a.homeRoutine === 'out' && doorPos && !ctx.isPlayerIndoors) {
          // Re-nudge toward host door if interrupted by a brief player chat
          if (!a.talkingToPlayer && !a.giftingWithPlayer && a.giftReactionTimer <= 0) {
            a.homeRoutine = 'walkingHome';
            a.currentHomeTargetId = g.homeId;
            a.currentHomeDoorPos.copy(doorPos);
            a.isWalkingToIndoorDoor = true;
          }
        }
      }
    }

    // Countdown duration once at least 2 rabbits are inside, pausing while player is visiting!
    const playerVisitingThisHome = ctx.isPlayerIndoors && ctx.playerIndoorHomeId === g.homeId;
    if (playerVisitingThisHome) {
      g.durationRemaining = Math.max(g.durationRemaining, POST_VISIT_GRACE_SEC);
    } else if (arrivedCount >= 2 || g.inviteElapsed > 12) {
      g.durationRemaining -= dt;
      if (g.durationRemaining <= 0) {
        this.endGathering(ctx.isPlayerIndoors, ctx.colliders);
      }
    }
  }

  /**
   * Drives live indoor choreography, outfit swaps, boardgame dice rolls, and turn-by-turn
   * speech-bubble conversations when the player is inside the gathering house!
   */
  public updateIndoor(
    dt: number,
    elapsed: number,
    room: RabbitHomeRoomInstance,
    playerActor: RabbitActor,
    playerJoined: boolean,
    dialogueNpc: RabbitActor | null
  ): GatheringParticipant[] {
    if (!this.active || this.active.homeId !== room.spec.homeId) return [];
    const g = this.active;
    const stage = room.getGatheringStage();
    if (!stage) return [];

    const arrived = g.participants.filter((p) => p.arrived && p.actor !== playerActor);

    // Ensure any newly arrived guest is placed cleanly in the room
    for (const p of arrived) {
      if (!this.interiorPlacedSet.has(p.actor)) {
        this.placeParticipantInRoom(p, room, playerJoined);
      }
    }

    // Welcome line shortly after player enters
    if (!this.welcomeSpokenForVisit && arrived.length > 0) {
      this.welcomeSpokenForVisit = true;
      const hostP = arrived.find((p) => p.isHost) ?? arrived[0];
      const welcomeLines = HOME_GATHERING_COPY[getLocale()].activities[g.activity].welcomeLines;
      if (welcomeLines.length > 0) {
        hostP.actor.dialogueCloud.showTemporaryLine(pickLine(welcomeLines), 3.6);
      }
    }

    const locale = getLocale();
    const copy = HOME_GATHERING_COPY[locale].activities[g.activity];

    // --- Activity-specific live choreography ---
    let activeTryOnModel: GatheringParticipant | null = null;
    let activeKaraokeSinger: GatheringParticipant | null = null;
    if (g.activity === 'tryOn') {
      if (playerJoined) {
        // Player is on the spotlight mat! Move any previously modeling NPC back to their cushion
        for (const p of arrived) {
          if (p.tryOnOutfitId) {
            p.tryOnOutfitId = null;
            p.actor.doll.setTryOnOutfit(null);
          }
          this.snapParticipantToSeat(p, room, 'tryOn');
        }
        this.tryOnCurrentOutfitId = null;
      } else if (arrived.length > 0) {
        this.tryOnModelSlot = this.tryOnModelSlot % arrived.length;
        activeTryOnModel = arrived[this.tryOnModelSlot];

        this.tryOnSwapTimer -= dt;
        if (this.tryOnSwapTimer <= 0) {
          if (this.tryOnSwapCountForCurrentModel >= 2 && arrived.length > 1) {
            // Restore outgoing model's outfit & rotate to next bunny!
            if (activeTryOnModel.tryOnOutfitId) {
              activeTryOnModel.tryOnOutfitId = null;
              activeTryOnModel.actor.doll.setTryOnOutfit(null);
            }
            this.snapParticipantToSeat(activeTryOnModel, room, 'tryOn');
            this.tryOnModelSlot = (this.tryOnModelSlot + 1) % arrived.length;
            activeTryOnModel = arrived[this.tryOnModelSlot];
            this.tryOnSwapCountForCurrentModel = 0;
          }

          const picked = pickRandomOutfit(this.tryOnCurrentOutfitId);
          if (picked) {
            this.tryOnCurrentOutfitId = picked;
            activeTryOnModel.tryOnOutfitId = picked;
            activeTryOnModel.actor.doll.setTryOnOutfit(picked);
            this.tryOnSwapCountForCurrentModel++;

            // Stand model on the center try-on mat
            activeTryOnModel.actor.doll.root.position.copy(stage.tryOnModelPos);
            activeTryOnModel.actor.doll.root.rotation.set(0, stage.tryOnModelYaw, 0);

            const outfitName = getItemName(picked, locale);
            if (!dialogueNpc && copy.tryOnModelLines && copy.tryOnModelLines.length > 0) {
              const line = pickLine(copy.tryOnModelLines).replace(/\{outfit\}/g, outfitName);
              activeTryOnModel.actor.dialogueCloud.showTemporaryLine(line, LINE_DISPLAY_SEC);
            }
            // Queue a cheering friend's compliment 2.2s later
            const viewers = arrived.filter((p) => p !== activeTryOnModel);
            if (
              !dialogueNpc &&
              viewers.length > 0 &&
              copy.tryOnReactionLines &&
              copy.tryOnReactionLines.length > 0
            ) {
              const fan = viewers[Math.floor(Math.random() * viewers.length)].actor;
              const react = pickLine(copy.tryOnReactionLines)
                .replace(/\{outfit\}/g, outfitName)
                .replace(/\{other\}/g, getRabbitDisplayName(activeTryOnModel.actor));
              this.pendingReaction = {
                timer: 2.3,
                actor: fan,
                line: react,
                expression: 'happy',
              };
            }
          }
          this.tryOnSwapTimer = 7.2 + Math.random() * 2.5;
        } else {
          // Keep active model smoothly positioned on the try-on mat, glancing between mirror & friends
          activeTryOnModel.actor.doll.root.position.copy(stage.tryOnModelPos);
          const lookWave = Math.sin(elapsed * 0.9) * 0.55;
          activeTryOnModel.actor.doll.root.rotation.set(0, stage.tryOnModelYaw + lookWave, 0);
        }

        // Keep all other bunnies on their viewing cushions
        arrived.forEach((p, idx) => {
          if (p === activeTryOnModel) return;
          this.snapParticipantToSeat(p, room, 'tryOn', idx);
        });
      }
    } else if (g.activity === 'boardgame') {
      // Periodically roll the 3D dice on the board & react!
      if (!dialogueNpc && arrived.length > 0) {
        this.boardGameTurnTimer -= dt;
        if (this.boardGameTurnTimer <= 0) {
          const rollerP = arrived[this.boardGameTurnCounter % arrived.length];
          this.boardGameTurnCounter++;
          room.triggerBoardGameRoll(rollerP.seatIndex);

          const others = arrived.filter((p) => p !== rollerP);
          const otherActor =
            others.length > 0
              ? others[Math.floor(Math.random() * others.length)].actor
              : playerJoined
                ? playerActor
                : null;

          if (!this.activeBanter && copy.boardGameRollLines && copy.boardGameRollLines.length > 0) {
            const line = pickLine(copy.boardGameRollLines).replace(
              /\{other\}/g,
              otherActor ? getRabbitDisplayName(otherActor) : ''
            );
            rollerP.actor.dialogueCloud.showTemporaryLine(line, LINE_DISPLAY_SEC);
            if (
              otherActor &&
              otherActor !== playerActor &&
              copy.boardGameReactLines &&
              copy.boardGameReactLines.length > 0
            ) {
              const react = pickLine(copy.boardGameReactLines).replace(
                /\{other\}/g,
                getRabbitDisplayName(rollerP.actor)
              );
              this.pendingReaction = {
                timer: 2.2,
                actor: otherActor,
                line: react,
                expression: Math.random() < 0.5 ? 'surprised' : 'happy',
              };
            }
          }
          this.boardGameTurnTimer = 7.5 + Math.random() * 3.5;
        }
      }
    } else if (g.activity === 'karaoke') {
      if (playerJoined) {
        arrived.forEach((p, idx) => {
          this.snapParticipantToSeat(p, room, 'karaoke', idx);
        });
      } else if (arrived.length > 0) {
        this.karaokeSingerSlot = this.karaokeSingerSlot % arrived.length;
        activeKaraokeSinger = arrived[this.karaokeSingerSlot];

        this.karaokeTurnTimer -= dt;
        if (this.karaokeTurnTimer <= 0) {
          if (arrived.length > 1) {
            this.snapParticipantToSeat(activeKaraokeSinger, room, 'karaoke');
            this.karaokeSingerSlot = (this.karaokeSingerSlot + 1) % arrived.length;
            activeKaraokeSinger = arrived[this.karaokeSingerSlot];
          }
          room.triggerGatheringAction(this.karaokeSingerSlot);
          if (!dialogueNpc && !this.activeBanter && copy.actionLines && copy.actionLines.length > 0) {
            const fans = arrived.filter((p) => p !== activeKaraokeSinger);
            const fan = fans.length > 0 ? fans[Math.floor(Math.random() * fans.length)].actor : null;
            const line = pickLine(copy.actionLines).replace(
              /\{other\}/g,
              fan ? getRabbitDisplayName(fan) : ''
            );
            activeKaraokeSinger.actor.dialogueCloud.showTemporaryLine(line, LINE_DISPLAY_SEC);
            if (fan && copy.actionReactLines && copy.actionReactLines.length > 0) {
              const react = pickLine(copy.actionReactLines).replace(
                /\{other\}/g,
                getRabbitDisplayName(activeKaraokeSinger.actor)
              );
              this.pendingReaction = {
                timer: 2.2,
                actor: fan,
                line: react,
                expression: 'happy',
              };
            }
          }
          this.karaokeTurnTimer = 8.5 + Math.random() * 3.5;
        }

        // Keep lead singer on the spotlight mic mat grooving toward the audience
        activeKaraokeSinger.actor.doll.root.position.copy(stage.tryOnModelPos);
        const sway = Math.sin(elapsed * 1.45) * 0.36;
        activeKaraokeSinger.actor.doll.root.rotation.set(0, stage.tryOnModelYaw + sway, 0);

        arrived.forEach((p, idx) => {
          if (p === activeKaraokeSinger) return;
          this.snapParticipantToSeat(p, room, 'karaoke', idx);
        });
      }
    } else if (g.activity === 'hotpot' || g.activity === 'mahjong' || g.activity === 'movie') {
      if (!dialogueNpc && arrived.length > 0) {
        this.activityActionTimer -= dt;
        if (this.activityActionTimer <= 0) {
          const actorP = arrived[this.activityTurnCounter % arrived.length];
          this.activityTurnCounter++;
          room.triggerGatheringAction(actorP.seatIndex);

          const others = arrived.filter((p) => p !== actorP);
          const otherActor =
            others.length > 0
              ? others[Math.floor(Math.random() * others.length)].actor
              : playerJoined
                ? playerActor
                : null;

          if (!this.activeBanter && copy.actionLines && copy.actionLines.length > 0) {
            const line = pickLine(copy.actionLines).replace(
              /\{other\}/g,
              otherActor ? getRabbitDisplayName(otherActor) : ''
            );
            actorP.actor.dialogueCloud.showTemporaryLine(line, LINE_DISPLAY_SEC);
            if (
              otherActor &&
              otherActor !== playerActor &&
              copy.actionReactLines &&
              copy.actionReactLines.length > 0
            ) {
              const react = pickLine(copy.actionReactLines).replace(
                /\{other\}/g,
                getRabbitDisplayName(actorP.actor)
              );
              this.pendingReaction = {
                timer: 2.2,
                actor: otherActor,
                line: react,
                expression: g.activity === 'mahjong' || g.activity === 'movie' ? 'surprised' : 'happy',
              };
            }
          }
          this.activityActionTimer = 7.5 + Math.random() * 3.8;
        }
      }
    }

    // --- Pending quick reaction bubble (dice roll / outfit compliment) ---
    if (this.pendingReaction) {
      this.pendingReaction.timer -= dt;
      if (this.pendingReaction.timer <= 0) {
        if (!dialogueNpc) {
          this.pendingReaction.actor.dialogueCloud.showTemporaryLine(
            this.pendingReaction.line,
            LINE_DISPLAY_SEC
          );
        }
        this.pendingReaction = null;
      }
    }

    // --- Turn-by-turn group conversation ---
    const chatterMembers = playerJoined
      ? [...arrived.map((p) => p.actor), playerActor]
      : arrived.map((p) => p.actor);

    if (!dialogueNpc && chatterMembers.length >= 2) {
      this.updateGroupBanter(dt, g, chatterMembers, playerActor);
    }

    // --- Animate every arrived participant ---
    for (let i = 0; i < arrived.length; i++) {
      const p = arrived[i];
      const actor = p.actor;
      const isStagePerformer =
        (g.activity === 'tryOn' && p === activeTryOnModel) ||
        (g.activity === 'karaoke' && p === activeKaraokeSinger);
      const isTalkingToPlayer = dialogueNpc === actor;
      const isCurrentSpeaker = this.activeBanter?.currentSpeaker === actor;

      // Subtle playful gestures per activity
      const waveCycle = (elapsed * 0.45 + i * 1.37) % 5.5;
      const waving = !isStagePerformer && !isTalkingToPlayer && (
        (g.activity === 'tryOn' && waveCycle < 1.1) ||
        (g.activity === 'karaoke' && (elapsed * 0.8 + i * 0.9) % 3.0 < 1.5) ||
        (isCurrentSpeaker && waveCycle < 0.9)
      );
      const snackCycle = (elapsed * 0.35 + i * 1.9) % 7.0;
      const eatingSnack =
        (g.activity === 'snacks' || g.activity === 'hotpot' || g.activity === 'movie') &&
        !isTalkingToPlayer &&
        snackCycle < 2.2;

      const expr = isTalkingToPlayer
        ? 'happy'
        : isCurrentSpeaker && this.activeBanter
          ? this.activeBanter.currentExpression
          : (g.activity === 'boardgame' || g.activity === 'mahjong' || g.activity === 'movie') &&
              Math.sin(elapsed * 0.7 + i * 2.1) > 0.78
            ? 'surprised'
            : 'happy';

      actor.doll.updateAnimation({
        dt,
        elapsed,
        speed: 0,
        maxSpeed: 3.5,
        verticalVelocity: 0,
        isGrounded: true,
        justLanded: false,
        sitting: !isStagePerformer,
        catwalk: isStagePerformer ? 'pose' : 'none',
        waving,
        eating: eatingSnack,
        expression: expr,
      });
      actor.dialogueCloud.deferRandomLine(2.5, true);
      actor.dialogueCloud.update(dt, elapsed, false, 0, false, false);
    }

    return arrived;
  }

  private updateGroupBanter(
    dt: number,
    g: ActiveHomeGathering,
    members: RabbitActor[],
    playerActor: RabbitActor
  ): void {
    const localePack = HOME_GATHERING_COPY[getLocale()];
    const activityExchanges = localePack.activities[g.activity].exchanges;
    const gossipExchanges = localePack.gossipExchanges;
    if (activityExchanges.length === 0 && gossipExchanges.length === 0) return;

    if (this.activeBanter) {
      const b = this.activeBanter;
      b.turnTimer -= dt;
      if (b.turnTimer <= 0) {
        b.turnIndex++;
        if (b.turnIndex >= b.exchange.lines.length) {
          this.activeBanter = null;
          this.banterIdleTimer = 3.0 + Math.random() * 2.6;
        } else {
          this.speakBanterTurn(b, g);
          b.turnTimer = TURN_GAP_SEC;
        }
      }
      return;
    }

    this.banterIdleTimer -= dt;
    if (this.banterIdleTimer <= 0 && !this.pendingReaction) {
      const presentIds = new Set<string>([
        ...g.participants.map((p) => p.actor.doll.config.id),
        playerActor.doll.config.id,
      ]);
      const absentRabbits = this.rabbits.filter((r) => !presentIds.has(r.doll.config.id));
      const eligibleGossip = gossipExchanges
        .map((ex, idx) => ({ ex, key: `gossip:${idx}` }))
        .filter(({ ex }) =>
          ex.targetId ? !presentIds.has(ex.targetId) : absentRabbits.length > 0
        );

      const gossipChance = g.activity === 'chat' ? 0.68 : 0.48;
      const useGossip =
        eligibleGossip.length > 0 &&
        (activityExchanges.length === 0 || Math.random() < gossipChance);

      let chosenEx: GatheringExchange;
      let chosenKey: string;
      let targetName = '';

      if (useGossip) {
        const fresh = eligibleGossip.filter((item) => item.key !== this.lastBanterKey);
        const pool = fresh.length > 0 ? fresh : eligibleGossip;
        const picked = pool[Math.floor(Math.random() * pool.length)];
        chosenEx = picked.ex;
        chosenKey = picked.key;
        if (chosenEx.targetId) {
          targetName = t().rabbitNames[chosenEx.targetId] ?? chosenEx.targetId;
        } else if (absentRabbits.length > 0) {
          const targetActor = absentRabbits[Math.floor(Math.random() * absentRabbits.length)];
          targetName = getRabbitDisplayName(targetActor);
        }
      } else {
        const actPool = activityExchanges.map((ex, idx) => ({ ex, key: `act:${idx}` }));
        const fresh = actPool.filter((item) => item.key !== this.lastBanterKey);
        const pool = fresh.length > 0 ? fresh : actPool;
        const picked = pool[Math.floor(Math.random() * pool.length)];
        chosenEx = picked.ex;
        chosenKey = picked.key;
      }

      this.lastBanterKey = chosenKey;

      const shuffled = [...members].sort(() => Math.random() - 0.5);
      const speakers = shuffled.slice(0, Math.min(3, shuffled.length));
      const banter: ActiveBanter = {
        exchange: chosenEx,
        targetName,
        speakers,
        turnIndex: 0,
        turnTimer: TURN_GAP_SEC,
        currentSpeaker: speakers[0],
        currentListener: speakers[1] ?? speakers[0],
        currentExpression: chosenEx.expressions?.[0] ?? 'happy',
      };
      this.activeBanter = banter;
      this.speakBanterTurn(banter, g);
    }
  }

  private speakBanterTurn(banter: ActiveBanter, g: ActiveHomeGathering): void {
    const template = banter.exchange.lines[banter.turnIndex];
    if (!template) return;
    const s = banter.speakers;
    const speaker = s[banter.turnIndex % s.length];
    const listener = s[(banter.turnIndex + 1) % s.length];
    banter.currentSpeaker = speaker;
    banter.currentListener = listener;
    banter.currentExpression = banter.exchange.expressions?.[banter.turnIndex] ?? 'happy';

    const hostActor =
      g.participants.find((p) => p.isHost)?.actor ??
      this.rabbits.find((r) => r.doll.config.id === g.hostRabbitId);
    const hostName = hostActor ? getRabbitDisplayName(hostActor) : getHomeDisplayName(g.spec);

    const line = template
      .replace(/\{other\}/g, getRabbitDisplayName(listener))
      .replace(/\{host\}/g, hostName)
      .replace(/\{target\}/g, banter.targetName);
    speaker.dialogueCloud.showTemporaryLine(line, LINE_DISPLAY_SEC);
  }

  private placeParticipantInRoom(
    p: GatheringParticipant,
    room: RabbitHomeRoomInstance,
    playerJoined: boolean
  ): void {
    const g = this.active;
    if (!g) return;
    p.actor.doll.root.visible = true;
    p.actor.doll.setSelected(false);
    p.actor.doll.setSleepBlanketStyle(null);
    clearHomeActivityProps(p.actor);
    this.snapParticipantToSeat(p, room, g.activity);
    if ((g.activity === 'tryOn' || g.activity === 'karaoke') && !playerJoined) {
      const stage = room.getGatheringStage();
      const arrived = g.participants.filter((x) => x.arrived);
      const slot = g.activity === 'karaoke' ? this.karaokeSingerSlot : this.tryOnModelSlot;
      if (stage && arrived[slot % Math.max(1, arrived.length)] === p) {
        p.actor.doll.root.position.copy(stage.tryOnModelPos);
        p.actor.doll.root.rotation.set(0, stage.tryOnModelYaw, 0);
      }
    }
    this.interiorPlacedSet.add(p.actor);
  }

  private snapParticipantToSeat(
    p: GatheringParticipant,
    room: RabbitHomeRoomInstance,
    activity: HomeGatheringActivity,
    fallbackIdx?: number
  ): void {
    const stage = room.getGatheringStage();
    if (!stage) return;
    const seats = stage.getSeats(activity);
    // Reserve the last seat for the player in seated activities (0..3 for NPCs, 4 for player)
    const maxNpcSeats =
      activity === 'tryOn' || activity === 'karaoke'
        ? seats.length
        : Math.max(1, seats.length - 1);
    const seatIdx = (fallbackIdx ?? p.seatIndex) % maxNpcSeats;
    const seat = seats[seatIdx] ?? seats[0];
    const seatY = seat.pos.y - p.actor.doll.getSeatedRootOffset();
    p.actor.doll.root.position.set(seat.pos.x, seatY, seat.pos.z);
    p.actor.doll.root.rotation.set(0, seat.yaw, 0);
  }

  private isActorEligible(actor: RabbitActor, activeActor: RabbitActor, hostHomeId?: string): boolean {
    if (actor === activeActor) return false;
    if (actor.isInHomeGathering) return false;
    // Allow rabbits already inside the chosen host home to stay and host!
    const alreadyInTargetHome =
      hostHomeId !== undefined &&
      actor.homeRoutine === 'atHomeInside' &&
      actor.currentHomeTargetId === hostHomeId;
    if (!alreadyInTargetHome && (actor.indoorRoom !== null || actor.isWalkingToIndoorDoor)) {
      return false;
    }
    if (!alreadyInTargetHome && actor.homeRoutine !== 'out') {
      return false;
    }
    // Keep shopkeepers free when actively serving customers
    if (
      (actor.doll.config.id === 'chloe' &&
        (actor.clothingStallServingPlayer || actor.clothingStallServingLeung)) ||
      (actor.doll.config.id === 'noel' && actor.noelPourTimer > 0)
    ) {
      return false;
    }
    return !(
      actor.talkingToPlayer ||
      actor.giftingWithPlayer ||
      actor.giftReactionTimer > 0 ||
      actor.photoPoseActive ||
      actor.isNpcDriving ||
      actor.isNpcBiking ||
      actor.isOnBus ||
      actor.isOnOutdoorRide ||
      actor.isRepairingLamp ||
      actor.isLaunchingFireworks ||
      actor.isReplacingBbqFood ||
      actor.isInStallEvent ||
      actor.isInCatwalkEvent ||
      actor.isInFounderPatrolEvent ||
      actor.isInLeungKickEvent ||
      actor.isInDojoRaidEvent ||
      actor.isInBandShowEvent ||
      actor.vehicleTransition !== null ||
      actor.inRingMatch
    );
  }

  private tryStartNewGathering(ctx: HomeGatheringUpdateContext): boolean {
    // 1. Pick a candidate host house with at least one eligible owner (avoiding repeating last house)
    const candidateSpecs = RABBIT_HOME_SPECS.filter((spec) => {
      if (!this.homes.has(spec.homeId)) return false;
      return spec.ownerIds.some((oid) => {
        const ownerActor = this.rabbits.find((r) => r.doll.config.id === oid);
        return ownerActor ? this.isActorEligible(ownerActor, ctx.activeActor, spec.homeId) : false;
      });
    });
    if (candidateSpecs.length === 0) return false;

    const freshSpecs = candidateSpecs.filter((s) => s.homeId !== this.lastHomeId);
    const pool = freshSpecs.length > 0 ? freshSpecs : candidateSpecs;
    const chosenSpec = pool[Math.floor(Math.random() * pool.length)];
    const doorRec = this.homes.get(chosenSpec.homeId);
    if (!doorRec) return false;

    // 2. Collect eligible hosts (owners of this house)
    const hostActors = chosenSpec.ownerIds
      .map((oid) => this.rabbits.find((r) => r.doll.config.id === oid))
      .filter((a): a is RabbitActor =>
        Boolean(a && this.isActorEligible(a, ctx.activeActor, chosenSpec.homeId))
      );
    if (hostActors.length === 0) return false;

    // 3. Pick 2–3 eligible guest rabbits (total 3–4 NPCs so the circle looks full & leaves room for player!)
    const eligibleGuests = this.rabbits.filter(
      (r) =>
        !chosenSpec.ownerIds.includes(r.doll.config.id) &&
        this.isActorEligible(r, ctx.activeActor)
    );
    if (eligibleGuests.length < 2) return false;

    // Sort guests slightly favoring bunnies closer to the host house so they arrive promptly!
    const doorPos = doorRec.doorSpot.pos;
    const scoredGuests = eligibleGuests
      .map((actor) => ({
        actor,
        score:
          Math.hypot(
            actor.doll.root.position.x - doorPos.x,
            actor.doll.root.position.z - doorPos.z
          ) *
            0.45 +
          Math.random() * 28,
      }))
      .sort((a, b) => a.score - b.score);

    const maxNpcParticipants = 4;
    const desiredGuests = Math.min(
      scoredGuests.length,
      Math.max(2, maxNpcParticipants - hostActors.length)
    );
    const chosenGuests = scoredGuests.slice(0, desiredGuests).map((s) => s.actor);

    const primaryHost = hostActors[0];
    const activity = pickWeightedActivity(primaryHost.doll.config.id, this.lastActivity);
    this.lastHomeId = chosenSpec.homeId;
    this.lastActivity = activity;

    const allChosen = [...hostActors, ...chosenGuests].slice(0, maxNpcParticipants);
    const participants: GatheringParticipant[] = allChosen.map((actor, idx) => {
      const rabbitIndex = this.rabbits.indexOf(actor);
      const isHost = hostActors.includes(actor);
      const alreadyInside =
        actor.homeRoutine === 'atHomeInside' && actor.currentHomeTargetId === chosenSpec.homeId;

      if (!alreadyInside) {
        cancelNpcBbq(actor);
        cancelNpcPark(actor);
        cancelNpcPond(actor);
        cancelNpcMulledWine(actor);
        cancelNpcClothingStall(actor);
        cancelNpcPlazaBench(actor, ctx.plazaBenchStandPos, ctx.plazaBenchYaw);
        ctx.cancelExtraRoutines?.(actor);
        if (actor.interactionMode !== 'none') clearInteraction(actor, false);
        actor.chapelDutyActive = false;
        actor.laiseeTimer = 0;
        actor.laiseeTargetPos = null;
        actor.kungfuPose = 'none';
        actor.flyTimer = 0;

        actor.homeRoutine = 'walkingHome';
        actor.currentHomeTargetId = chosenSpec.homeId;
        actor.currentHomeDoorPos.copy(doorPos);
        actor.isWalkingToIndoorDoor = true;
        actor.homeWalkStuckTimer = 0;
      } else {
        actor.homeRoutineTimer = Math.max(actor.homeRoutineTimer, 60);
      }

      actor.isInHomeGathering = true;
      return {
        actor,
        rabbitIndex,
        seatIndex: idx,
        isHost,
        arrived: alreadyInside,
        tryOnOutfitId: null,
      };
    });

    // Show excited heading-to-gathering speech bubbles for guests walking over!
    const headingPool = HOME_GATHERING_COPY[getLocale()].activities[activity].headingLines;
    const homeName = getHomeDisplayName(chosenSpec);
    let shownHeadingCount = 0;
    for (const p of participants) {
      if (!p.arrived && headingPool.length > 0 && shownHeadingCount < 3) {
        const line = pickLine(headingPool).replace(/\{hostHome\}/g, homeName);
        p.actor.dialogueCloud.showTemporaryLine(line, 4.4);
        shownHeadingCount++;
      }
    }

    this.active = {
      homeId: chosenSpec.homeId,
      spec: chosenSpec,
      activity,
      hostRabbitId: primaryHost.doll.config.id,
      participants,
      durationRemaining: randRange(GATHERING_DURATION_MIN, GATHERING_DURATION_MAX),
      inviteElapsed: 0,
    };
    return true;
  }
}
