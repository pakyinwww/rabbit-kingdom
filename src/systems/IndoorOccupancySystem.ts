import {
  cancelNpcBbq,
  cancelNpcClothingStall,
  cancelNpcMulledWine,
  cancelNpcPark,
  cancelNpcPlazaBench,
  cancelNpcPond,
  clearInteraction,
  stepRabbitTowardTarget,
  type IndoorRoomId,
  type RabbitActor,
} from '../entities/rabbitFamily';
import {
  resolveCircleCollisions,
  type CircleCollider,
  type CottageDoorSpot,
} from '../world/CottageVillage';
import { getTerrainHeight } from '../world/terrain';

export type IndoorRole = 'chief' | 'gym' | 'sofa' | 'macbook' | 'diner' | 'chef' | 'lobby';

export interface IndoorOccupantInfo {
  actor: RabbitActor;
  rabbitIndex: number;
  room: IndoorRoomId;
  role: IndoorRole;
  slotIndex: number;
}

interface IndoorScheduleConfig {
  rabbitId: string;
  room: IndoorRoomId;
  role: IndoorRole;
  minStaySec: number;
  maxStaySec: number;
  minOutSec: number;
  maxOutSec: number;
}

interface IndoorEntry {
  config: IndoorScheduleConfig;
  actor: RabbitActor;
  rabbitIndex: number;
  phase: 'outdoor' | 'walkingToDoor' | 'indoor';
  slotIndex: number;
  timer: number;
  door: CottageDoorSpot;
  walkElapsed: number;
}

export interface IndoorOccupancyUpdateContext {
  isPlayerIndoors: boolean;
  playerIndoorRoom: IndoorRoomId | null;
  activeActor: RabbitActor;
  isGatheringEventActive: boolean;
  colliders: CircleCollider[];
  canStartGoingIndoors: (actor: RabbitActor) => boolean;
}

const SCHEDULE_CONFIGS: IndoorScheduleConfig[] = [
  // Chief's Office — 吊頸兔 (Village Chief)
  {
    rabbitId: 'bean',
    room: 'office',
    role: 'chief',
    minStaySec: 80,
    maxStaySec: 125,
    minOutSec: 55,
    maxOutSec: 90,
  },
  // Boxing Gym — 白色粗腳兔 & 啡色粗腳兔 (wooden dummy training)
  {
    rabbitId: 'ribbonWhite',
    room: 'gym',
    role: 'gym',
    minStaySec: 55,
    maxStaySec: 95,
    minOutSec: 60,
    maxOutSec: 100,
  },
  {
    rabbitId: 'ribbonTan',
    room: 'gym',
    role: 'gym',
    minStaySec: 55,
    maxStaySec: 95,
    minOutSec: 60,
    maxOutSec: 100,
  },
  // Living Room — Say my name (sofa TV — brief & rare since she spends ~90% of her time at the clothing store) & ROSE (MacBook)
  {
    rabbitId: 'chloe',
    room: 'living',
    role: 'sofa',
    minStaySec: 18,
    maxStaySec: 28,
    minOutSec: 240,
    maxOutSec: 360,
  },
  {
    rabbitId: 'shaggy',
    room: 'living',
    role: 'macbook',
    minStaySec: 55,
    maxStaySec: 95,
    minOutSec: 60,
    maxOutSec: 105,
  },
  // Kitchen — 大B 2號 (cooking at stove) & 大B / 蠢蠢 / 訓覺兔 (dining table)
  {
    rabbitId: 'peachy',
    room: 'kitchen',
    role: 'chef',
    minStaySec: 55,
    maxStaySec: 95,
    minOutSec: 60,
    maxOutSec: 105,
  },
  {
    rabbitId: 'heartie',
    room: 'kitchen',
    role: 'diner',
    minStaySec: 50,
    maxStaySec: 85,
    minOutSec: 65,
    maxOutSec: 110,
  },
  {
    rabbitId: 'willow',
    room: 'kitchen',
    role: 'diner',
    minStaySec: 50,
    maxStaySec: 85,
    minOutSec: 65,
    maxOutSec: 110,
  },
  {
    rabbitId: 'bluebell',
    room: 'kitchen',
    role: 'diner',
    minStaySec: 50,
    maxStaySec: 85,
    minOutSec: 65,
    maxOutSec: 110,
  },
  // 256 Residence Luxury Lobby — lounging on the cream sofa (and 訓覺兔 napping!)
  {
    rabbitId: 'bluebell',
    room: 'lobby256',
    role: 'lobby',
    minStaySec: 65,
    maxStaySec: 110,
    minOutSec: 55,
    maxOutSec: 95,
  },
  {
    rabbitId: 'poppy',
    room: 'lobby256',
    role: 'lobby',
    minStaySec: 55,
    maxStaySec: 95,
    minOutSec: 75,
    maxOutSec: 125,
  },
  {
    rabbitId: 'velvet',
    room: 'lobby256',
    role: 'lobby',
    minStaySec: 55,
    maxStaySec: 95,
    minOutSec: 75,
    maxOutSec: 125,
  },
  {
    rabbitId: 'plum',
    room: 'lobby256',
    role: 'lobby',
    minStaySec: 55,
    maxStaySec: 95,
    minOutSec: 75,
    maxOutSec: 125,
  },
  {
    rabbitId: 'clover',
    room: 'lobby256',
    role: 'lobby',
    minStaySec: 55,
    maxStaySec: 95,
    minOutSec: 75,
    maxOutSec: 125,
  },
  {
    rabbitId: 'barnaby',
    room: 'lobby256',
    role: 'lobby',
    minStaySec: 55,
    maxStaySec: 95,
    minOutSec: 85,
    maxOutSec: 135,
  },
];

const GYM_NPC_DUMMY_SLOTS = [0, 2];
const KITCHEN_DINING_SLOTS = [0, 1, 2, 3];
const MAX_KITCHEN_DINERS = 3; // Always keep at least 1 of 4 chairs free for the player
const MAX_LOBBY_LOUNGERS = 1;
const DOOR_ARRIVE_DIST = 1.3;
const MAX_DOOR_WALK_SEC = 32;
const POST_VISIT_GRACE_MIN = 28;
const POST_VISIT_GRACE_RANGE = 18;

function randRange(min: number, max: number): number {
  return min + Math.random() * (max - min);
}

export function getDoorRoomId(door: CottageDoorSpot): IndoorRoomId | null {
  if (door.kind === 'office') return 'office';
  if (door.kind === 'gym') return 'gym';
  if (door.kind === 'lobby256') return 'lobby256';
  if (door.kind === 'cottage' || !door.kind) {
    const style = door.interiorStyle ?? (door.hasBed ? 'bedroom' : 'empty');
    if (style === 'living') return 'living';
    if (style === 'kitchen') return 'kitchen';
  }
  return null;
}

/**
 * Single source of truth for which rabbits are currently indoors vs outdoors.
 * Ensures full spatial continuity: a rabbit inside a building is hidden outdoors,
 * stays inside when the player steps out, walks to a building's front door to enter,
 * and steps back out through that same front door when finishing their indoor activity.
 */
export class IndoorOccupancySystem {
  private readonly entries: IndoorEntry[] = [];
  private readonly entryByActor = new Map<RabbitActor, IndoorEntry>();
  private readonly doorByRoom = new Map<IndoorRoomId, CottageDoorSpot>();
  private livingTvOn = false;
  private exitSpreadCounter = 0;

  constructor(
    rabbits: RabbitActor[],
    doors: CottageDoorSpot[],
    initialActiveIndex = 0
  ) {
    for (const door of doors) {
      const roomId = getDoorRoomId(door);
      if (roomId && !this.doorByRoom.has(roomId)) {
        this.doorByRoom.set(roomId, door);
      }
    }

    for (const cfg of SCHEDULE_CONFIGS) {
      const rabbitIndex = rabbits.findIndex((r) => r.doll.config.id === cfg.rabbitId);
      if (rabbitIndex < 0) continue;
      const door = this.doorByRoom.get(cfg.room);
      if (!door) continue;

      const entry: IndoorEntry = {
        config: cfg,
        actor: rabbits[rabbitIndex],
        rabbitIndex,
        phase: 'outdoor',
        slotIndex: -1,
        timer: randRange(cfg.minOutSec * 0.45, cfg.maxOutSec),
        door,
        walkElapsed: 0,
      };
      this.entries.push(entry);
      this.entryByActor.set(entry.actor, entry);
    }

    this.seedInitialOccupancy(initialActiveIndex);
  }

  private seedInitialOccupancy(activeIndex: number): void {
    const putIndoorsNow = (entry: IndoorEntry): void => {
      if (
        entry.rabbitIndex === activeIndex ||
        entry.actor.homeRoutine !== 'out' ||
        entry.actor.clothingStallState !== 'none'
      ) {
        return;
      }
      const slot = this.allocateSlotForEntry(entry);
      if (slot === null) return;
      this.enterRoomImmediately(entry, slot);
      // Stagger initial stay timers so rabbits leave indoors naturally at different times
      entry.timer = randRange(entry.config.minStaySec * 0.6, entry.config.maxStaySec);
    };

    // 1. Chief's Office: 吊頸兔 starts on duty at the Village Chief's desk
    const chiefEntry = this.entries.find((e) => e.config.role === 'chief');
    if (chiefEntry) {
      putIndoorsNow(chiefEntry);
    }

    // 2. Boxing Gym: 1 (65%) or 2 (35%) of the Thick-Foot masters start training inside
    const gymEntries = this.entries.filter(
      (e) => e.config.role === 'gym' && e.rabbitIndex !== activeIndex
    );
    if (gymEntries.length > 0) {
      const shuffled = [...gymEntries].sort(() => Math.random() - 0.5);
      const count = shuffled.length >= 2 && Math.random() < 0.35 ? 2 : 1;
      for (let i = 0; i < count; i++) {
        putIndoorsNow(shuffled[i]);
      }
    }

    // 3. Living Room: eligible living-room rabbits (~55% chance to start inside, skipping anyone staffing the clothing stall)
    const livingEntries = this.entries.filter(
      (e) =>
        e.config.room === 'living' &&
        e.rabbitIndex !== activeIndex &&
        e.actor.clothingStallState === 'none'
    );
    let livingCount = 0;
    for (const e of livingEntries) {
      if (Math.random() < 0.55) {
        putIndoorsNow(e);
        livingCount++;
      }
    }
    if (livingCount === 0 && livingEntries.length > 0) {
      putIndoorsNow(livingEntries[Math.floor(Math.random() * livingEntries.length)]);
    }
    const chloeIndoors = this.entries.some(
      (e) => e.config.role === 'sofa' && e.phase === 'indoor'
    );
    this.livingTvOn = chloeIndoors || Math.random() < 0.45;

    // 4. Kitchen: chef (~55%) + 1-2 diners start inside while the others roam outdoors
    const chefEntry = this.entries.find(
      (e) => e.config.role === 'chef' && e.rabbitIndex !== activeIndex
    );
    if (chefEntry && Math.random() < 0.55) {
      putIndoorsNow(chefEntry);
    }
    const dinerEntries = this.entries.filter(
      (e) => e.config.role === 'diner' && e.rabbitIndex !== activeIndex
    );
    if (dinerEntries.length > 0) {
      const shuffled = [...dinerEntries].sort(() => Math.random() - 0.5);
      const count = shuffled.length >= 2 && Math.random() < 0.5 ? 2 : 1;
      for (let i = 0; i < count; i++) {
        putIndoorsNow(shuffled[i]);
      }
    }

    // 5. 256 Residence Lobby: ~65% chance one free bunny starts lounging on the cream sofa
    const lobbyEntries = this.entries.filter(
      (e) => e.config.role === 'lobby' && e.rabbitIndex !== activeIndex
    );
    if (lobbyEntries.length > 0 && Math.random() < 0.65) {
      putIndoorsNow(lobbyEntries[Math.floor(Math.random() * lobbyEntries.length)]);
    }
  }

  public isLivingTvOn(): boolean {
    return this.livingTvOn;
  }

  public setLivingTvOn(on: boolean): void {
    this.livingTvOn = on;
  }

  public getDoorForRoom(room: IndoorRoomId): CottageDoorSpot | null {
    return this.doorByRoom.get(room) ?? null;
  }

  public getOccupants(room: IndoorRoomId, excludeRabbitIndex = -1): IndoorOccupantInfo[] {
    const result: IndoorOccupantInfo[] = [];
    for (const entry of this.entries) {
      if (entry.phase !== 'indoor' || entry.config.room !== room) continue;
      if (entry.rabbitIndex === excludeRabbitIndex) continue;
      result.push({
        actor: entry.actor,
        rabbitIndex: entry.rabbitIndex,
        room: entry.config.room,
        role: entry.config.role,
        slotIndex: entry.slotIndex,
      });
    }
    return result;
  }

  public getOccupantInfo(actor: RabbitActor): IndoorOccupantInfo | null {
    const entry = this.entryByActor.get(actor);
    if (!entry || entry.phase !== 'indoor') return null;
    return {
      actor: entry.actor,
      rabbitIndex: entry.rabbitIndex,
      room: entry.config.room,
      role: entry.config.role,
      slotIndex: entry.slotIndex,
    };
  }

  public isWalkingToDoor(actor: RabbitActor): boolean {
    const entry = this.entryByActor.get(actor);
    return Boolean(entry && entry.phase === 'walkingToDoor');
  }

  /**
   * Called when the player exits an interior room so any NPCs currently inside
   * remain inside for a healthy grace period instead of stepping out right behind them.
   */
  public onPlayerExitRoom(room: IndoorRoomId | null): void {
    if (!room) return;
    for (const entry of this.entries) {
      if (entry.phase === 'indoor' && entry.config.room === room) {
        entry.timer = Math.max(
          entry.timer,
          POST_VISIT_GRACE_MIN + Math.random() * POST_VISIT_GRACE_RANGE
        );
      }
    }
  }

  /**
   * Aborts an in-progress outdoor walk toward a building door (e.g. if player talks to them or switches to them).
   */
  public abortDoorWalk(actor: RabbitActor, retryDelaySec = 14): void {
    const entry = this.entryByActor.get(actor);
    if (!entry || entry.phase !== 'walkingToDoor') return;
    entry.phase = 'outdoor';
    entry.walkElapsed = 0;
    entry.timer = retryDelaySec + Math.random() * 10;
    actor.isWalkingToIndoorDoor = false;
  }

  /**
   * Claims an indoor NPC when the player switches directly to controlling them,
   * returning their room/role/slot so main.ts can enter that building seamlessly in their place.
   */
  public claimIndoorActorForPlayer(actor: RabbitActor): IndoorOccupantInfo | null {
    const entry = this.entryByActor.get(actor);
    if (!entry) return null;
    if (entry.phase === 'walkingToDoor') {
      this.abortDoorWalk(actor, 20);
      return null;
    }
    if (entry.phase !== 'indoor') return null;

    const snapshot: IndoorOccupantInfo = {
      actor: entry.actor,
      rabbitIndex: entry.rabbitIndex,
      room: entry.config.room,
      role: entry.config.role,
      slotIndex: entry.slotIndex,
    };
    entry.phase = 'outdoor';
    entry.slotIndex = -1;
    entry.timer = randRange(entry.config.minOutSec, entry.config.maxOutSec);
    actor.indoorRoom = null;
    actor.isWalkingToIndoorDoor = false;
    actor.doll.setCookingSpatulaVisible(false);
    return snapshot;
  }

  /**
   * Brings an indoor rabbit back outdoors through their building's front door
   * (used both for natural indoor->outdoor transitions and village-wide gathering events).
   */
  public exitIndoorToOutdoor(
    actor: RabbitActor,
    isPlayerIndoors: boolean,
    colliders: CircleCollider[],
    cooldownSec?: number
  ): boolean {
    const entry = this.entryByActor.get(actor);
    if (!entry) return false;
    if (entry.phase === 'walkingToDoor') {
      this.abortDoorWalk(actor, cooldownSec ?? 18);
      return false;
    }
    if (entry.phase !== 'indoor') return false;

    const door = entry.door;
    entry.phase = 'outdoor';
    entry.slotIndex = -1;
    entry.walkElapsed = 0;
    entry.timer = cooldownSec ?? randRange(entry.config.minOutSec, entry.config.maxOutSec);

    actor.indoorRoom = null;
    actor.isWalkingToIndoorDoor = false;
    actor.doll.setCookingSpatulaVisible(false);

    // Step neatly outside the building's front door with slight lateral stagger
    const spreadIdx = this.exitSpreadCounter++ % 3;
    const lateralOffset = spreadIdx === 0 ? 0 : spreadIdx === 1 ? -0.65 : 0.65;
    const fwdX = Math.sin(door.rotY);
    const fwdZ = Math.cos(door.rotY);
    const rightX = Math.cos(door.rotY);
    const rightZ = -Math.sin(door.rotY);

    const sx = door.pos.x + fwdX * 0.55 + rightX * lateralOffset;
    const sz = door.pos.z + fwdZ * 0.55 + rightZ * lateralOffset;
    actor.doll.root.position.set(sx, getTerrainHeight(sx, sz), sz);
    resolveCircleCollisions(actor.doll.root.position, 0.45, colliders);
    actor.doll.root.position.y = getTerrainHeight(
      actor.doll.root.position.x,
      actor.doll.root.position.z
    );
    actor.doll.root.rotation.set(0, door.rotY, 0);
    actor.velocity.set(0, 0, 0);
    actor.verticalVelocity = 0;
    actor.isGrounded = true;
    actor.pauseTimer = 0.25;

    // Set a natural initial wander target slightly ahead of the front doorstep
    const wx = sx + fwdX * (3.2 + Math.random() * 2.4) + rightX * (Math.random() - 0.5) * 2.6;
    const wz = sz + fwdZ * (3.2 + Math.random() * 2.4) + rightZ * (Math.random() - 0.5) * 2.6;
    actor.wanderTarget.set(wx, getTerrainHeight(wx, wz), wz);

    actor.doll.root.visible = !isPlayerIndoors;
    return true;
  }

  /**
   * Advances indoor stay timers, outdoor->indoor scheduling, and smooth door walks.
   * Call once per frame from the main loop (both indoors and outdoors).
   */
  public update(dt: number, elapsed: number, ctx: IndoorOccupancyUpdateContext): void {
    for (const entry of this.entries) {
      const actor = entry.actor;
      if (actor === ctx.activeActor) {
        if (entry.phase === 'walkingToDoor') {
          this.abortDoorWalk(actor, 20);
        }
        continue;
      }

      if (entry.phase === 'indoor') {
        if (ctx.isPlayerIndoors && ctx.playerIndoorRoom === entry.config.room) {
          // Never make an NPC vanish while the player is inside the same room with them
          entry.timer = Math.max(entry.timer, POST_VISIT_GRACE_MIN);
        } else {
          entry.timer -= dt;
          if (entry.timer <= 0) {
            this.exitIndoorToOutdoor(actor, ctx.isPlayerIndoors, ctx.colliders);
          }
        }
        continue;
      }

      if (entry.phase === 'walkingToDoor') {
        if (ctx.isPlayerIndoors) {
          // Outdoor world is paused while player is inside another building
          continue;
        }
        if (
          ctx.isGatheringEventActive ||
          actor.talkingToPlayer ||
          actor.giftingWithPlayer ||
          actor.giftReactionTimer > 0 ||
          actor.photoPoseActive ||
          actor.knockedDownTimer > 0 ||
          actor.isNpcDriving ||
          actor.isNpcBiking ||
          actor.isOnBus ||
          actor.isOnOutdoorRide ||
          actor.isRepairingLamp ||
          actor.isReplacingBbqFood ||
          actor.isInStallEvent ||
          actor.isInCatwalkEvent ||
          actor.isInDojoRaidEvent ||
          actor.vehicleTransition !== null ||
          actor.inRingMatch
        ) {
          this.abortDoorWalk(actor, 16);
          continue;
        }

        entry.walkElapsed += dt;
        if (entry.walkElapsed >= MAX_DOOR_WALK_SEC) {
          this.abortDoorWalk(actor, 22);
          continue;
        }

        const pos = actor.doll.root.position;
        const dx = entry.door.pos.x - pos.x;
        const dz = entry.door.pos.z - pos.z;
        const dist = Math.hypot(dx, dz);

        if (dist <= DOOR_ARRIVE_DIST) {
          const slot = this.allocateSlotForEntry(entry);
          if (slot !== null) {
            this.enterRoomImmediately(entry, slot);
            if (entry.config.role === 'sofa') {
              this.livingTvOn = true;
            }
          } else {
            this.abortDoorWalk(actor, 24);
          }
        } else {
          const speed = stepRabbitTowardTarget(
            actor,
            entry.door.pos.x,
            entry.door.pos.z,
            2.65,
            dt,
            7,
            ctx.colliders
          );
          const groundY = getTerrainHeight(pos.x, pos.z);
          pos.y = groundY;
          actor.verticalVelocity = 0;
          actor.isGrounded = true;
          actor.doll.updateAnimation({
            dt,
            elapsed,
            speed,
            maxSpeed: 3.4,
            verticalVelocity: 0,
            isGrounded: true,
            justLanded: false,
          });
        }
        continue;
      }

      // Phase === 'outdoor'
      if (ctx.isPlayerIndoors || ctx.isGatheringEventActive) {
        continue;
      }
      entry.timer -= dt;
      if (entry.timer <= 0) {
        if (ctx.canStartGoingIndoors(actor) && this.hasAvailableSlot(entry)) {
          cancelNpcBbq(actor);
          cancelNpcPark(actor);
          cancelNpcPond(actor);
          cancelNpcMulledWine(actor);
          cancelNpcClothingStall(actor);
          cancelNpcPlazaBench(actor);
          if (actor.interactionMode !== 'none' || actor.inRingMatch) {
            clearInteraction(actor, false);
          }
          entry.phase = 'walkingToDoor';
          entry.walkElapsed = 0;
          actor.isWalkingToIndoorDoor = true;
          actor.pauseTimer = 0;
          actor.velocity.set(0, 0, 0);
        } else {
          entry.timer = 9 + Math.random() * 9;
        }
      }
    }
  }

  private hasAvailableSlot(entry: IndoorEntry): boolean {
    const role = entry.config.role;
    if (role === 'gym') {
      return this.getUsedSlots('gym', 'gym').size < GYM_NPC_DUMMY_SLOTS.length;
    }
    if (role === 'diner') {
      return this.getUsedSlots('kitchen', 'diner').size < MAX_KITCHEN_DINERS;
    }
    if (role === 'lobby') {
      return this.countActiveOrHeading('lobby256', 'lobby') < MAX_LOBBY_LOUNGERS;
    }
    return true;
  }

  private countActiveOrHeading(room: IndoorRoomId, role: IndoorRole): number {
    let count = 0;
    for (const e of this.entries) {
      if (
        e.config.room === room &&
        e.config.role === role &&
        (e.phase === 'indoor' || e.phase === 'walkingToDoor')
      ) {
        count++;
      }
    }
    return count;
  }

  private getUsedSlots(room: IndoorRoomId, role: IndoorRole): Set<number> {
    const used = new Set<number>();
    for (const e of this.entries) {
      if (e.phase === 'indoor' && e.config.room === room && e.config.role === role && e.slotIndex >= 0) {
        used.add(e.slotIndex);
      }
    }
    return used;
  }

  private allocateSlotForEntry(entry: IndoorEntry): number | null {
    const role = entry.config.role;
    if (role === 'gym') {
      const used = this.getUsedSlots('gym', 'gym');
      const free = GYM_NPC_DUMMY_SLOTS.filter((s) => !used.has(s));
      if (free.length === 0) return null;
      return free[Math.floor(Math.random() * free.length)];
    }
    if (role === 'diner') {
      const used = this.getUsedSlots('kitchen', 'diner');
      if (used.size >= MAX_KITCHEN_DINERS) return null;
      const free = KITCHEN_DINING_SLOTS.filter((s) => !used.has(s));
      if (free.length === 0) return null;
      return free[Math.floor(Math.random() * free.length)];
    }
    if (role === 'lobby') {
      const occupied = this.entries.some(
        (e) => e !== entry && e.config.role === 'lobby' && e.phase === 'indoor'
      );
      if (occupied) return null;
      return 0;
    }
    return 0;
  }

  private enterRoomImmediately(entry: IndoorEntry, slotIndex: number): void {
    const actor = entry.actor;
    entry.phase = 'indoor';
    entry.slotIndex = slotIndex;
    entry.walkElapsed = 0;
    entry.timer = randRange(entry.config.minStaySec, entry.config.maxStaySec);

    actor.indoorRoom = entry.config.room;
    actor.isWalkingToIndoorDoor = false;
    actor.velocity.set(0, 0, 0);
    actor.verticalVelocity = 0;
    actor.isGrounded = true;
    actor.doll.root.position.copy(entry.door.pos);
    actor.doll.root.visible = false;
    actor.dialogueCloud.hideImmediately(0.1);
  }
}
