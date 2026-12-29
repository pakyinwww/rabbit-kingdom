/**
 * World-level Event Coordinator & Queue for group / cinematic / ambient events.
 *
 * Instead of queuing group events onto 17 individual characters (causing deadlocks)
 * or duplicating `!isWeddingPhotoActive && !dojoRaidEvent.isActive() && ...` across
 * `main.ts`, events register their lane here and query/enqueue through one coordinator.
 */

export type EventLane = 'cinematic' | 'ambient' | 'maintenance';

export interface RegisteredWorldEvent {
  readonly id: string;
  readonly lane: EventLane;
  /** Returns true while this event is currently running. */
  readonly isActive: () => boolean;
  /**
   * Optional list of lanes blocked while this event is active.
   * Defaults to:
   * - `cinematic` blocks `cinematic` and `ambient`
   * - `ambient` blocks nothing by default (subject to lane concurrency cap)
   * - `maintenance` blocks nothing
   */
  readonly blocksLanes?: readonly EventLane[];
}

export interface QueuedWorldEventRequest {
  readonly eventId: string;
  readonly lane: EventLane;
  readonly expiresAt: number;
  readonly canStart?: () => boolean;
  readonly onStart: () => void;
  readonly onExpired?: () => void;
}

export interface DirectorFocusPoint {
  readonly x: number;
  readonly z: number;
}

export interface DirectorEventSpec {
  readonly id: string;
  readonly lane: EventLane;
  /** Base weight when drawing from eligible candidates (default 1.0). */
  readonly baseWeight?: number;
  /** Per-event cooldown [min, max] seconds after finishing (prevents back-to-back repeats). */
  readonly cooldownRange: readonly [number, number];
  /** Optional initial delay in seconds from world start before this event can be rolled. */
  readonly initialDelay?: number;
  /**
   * Starvation weight ramp multiplier (default 1.0).
   * Adds `+starvationBoostRate` weight per 90s since last run (capped at 3x base).
   */
  readonly starvationBoostRate?: number;
  /** Optional world-space focus point (x, z) used for player-proximity weighting. */
  readonly getFocusPoint?: () => DirectorFocusPoint | null;
  /** Returns true when world and actor preconditions allow starting this event now. */
  readonly canStart: () => boolean;
  /**
   * Attempts to launch the event. Return `true` if started (or smoothly handed off),
   * or `false` if it could not start this tick (leaves cooldown untouched so another candidate can roll).
   */
  readonly tryStart: () => boolean;
}

export interface DirectorConfig {
  /** Initial grace period before the first director dice roll (seconds, default 12). */
  readonly initialDelay?: number;
  /** Global interval [min, max] seconds between director dice rolls (default [14, 24]). */
  readonly rollInterval?: readonly [number, number];
  /** Quiet breathing room [min, max] seconds after a director event finishes (default [10, 18]). */
  readonly postEventQuiet?: readonly [number, number];
  /** Short retry delay in seconds when a roll finds no eligible candidates (default 5). */
  readonly retryDelay?: number;
}

interface DirectorEventState {
  readonly spec: DirectorEventSpec;
  wasActive: boolean;
  nextEligibleAt: number;
  lastStartedAt: number;
}

const DEFAULT_LANE_LIMITS: Readonly<Record<EventLane, number>> = {
  cinematic: 1,
  ambient: 2,
  maintenance: 99,
};

function randomInRange(range: readonly [number, number]): number {
  const [min, max] = range;
  return min + Math.random() * Math.max(0, max - min);
}

export class EventCoordinator {
  private readonly events = new Map<string, RegisteredWorldEvent>();
  private readonly queue: QueuedWorldEventRequest[] = [];
  private readonly laneLimits: Record<EventLane, number>;
  private readonly directorEvents = new Map<string, DirectorEventState>();
  private readonly directorRollInterval: readonly [number, number];
  private readonly directorPostEventQuiet: readonly [number, number];
  private readonly directorRetryDelay: number;
  private nextDirectorRollAt: number;

  constructor(
    laneLimits?: Partial<Record<EventLane, number>>,
    directorConfig?: DirectorConfig
  ) {
    this.laneLimits = {
      ...DEFAULT_LANE_LIMITS,
      ...laneLimits,
    };
    this.directorRollInterval = directorConfig?.rollInterval ?? [14, 24];
    this.directorPostEventQuiet = directorConfig?.postEventQuiet ?? [10, 18];
    this.directorRetryDelay = directorConfig?.retryDelay ?? 5;
    this.nextDirectorRollAt = directorConfig?.initialDelay ?? 12;
  }

  public register(event: RegisteredWorldEvent): void {
    this.events.set(event.id, event);
  }

  public unregister(eventId: string): void {
    this.events.delete(eventId);
  }

  public isActive(eventId: string): boolean {
    return this.events.get(eventId)?.isActive() ?? false;
  }

  public getActiveEventIds(lane?: EventLane): string[] {
    const out: string[] = [];
    for (const ev of this.events.values()) {
      if (lane && ev.lane !== lane) continue;
      if (ev.isActive()) out.push(ev.id);
    }
    return out;
  }

  public isAnyCinematicActive(excludeEventId?: string): boolean {
    for (const ev of this.events.values()) {
      if (ev.id === excludeEventId) continue;
      if (ev.lane === 'cinematic' && ev.isActive()) return true;
    }
    return false;
  }

  /**
   * Returns true if `lane` cannot currently accept another event (either blocked by
   * an active higher-lane event or at its concurrency cap).
   */
  public isLaneBlocked(lane: EventLane, excludeEventId?: string): boolean {
    let activeInLane = 0;
    for (const ev of this.events.values()) {
      if (ev.id === excludeEventId) continue;
      if (!ev.isActive()) continue;

      const blocked = ev.blocksLanes ?? (ev.lane === 'cinematic' ? ['cinematic', 'ambient'] : []);
      if (blocked.includes(lane)) return true;

      if (ev.lane === lane) activeInLane++;
    }
    return activeInLane >= this.laneLimits[lane];
  }

  /**
   * Enqueues a world event to start as soon as its lane is unblocked and `canStart()` passes.
   * Deduplicates by `eventId` so repeated triggers don't pile up.
   */
  public enqueue(
    eventId: string,
    lane: EventLane,
    nowSeconds: number,
    options: {
      ttlSeconds?: number;
      canStart?: () => boolean;
      onStart: () => void;
      onExpired?: () => void;
    }
  ): boolean {
    if (this.queue.some((q) => q.eventId === eventId)) {
      return false;
    }
    this.queue.push({
      eventId,
      lane,
      expiresAt: nowSeconds + (options.ttlSeconds ?? 20),
      canStart: options.canStart,
      onStart: options.onStart,
      onExpired: options.onExpired,
    });
    return true;
  }

  public cancelQueued(eventId: string): void {
    for (let i = this.queue.length - 1; i >= 0; i--) {
      if (this.queue[i].eventId === eventId) {
        const [removed] = this.queue.splice(i, 1);
        removed.onExpired?.();
      }
    }
  }

  /**
   * Registers an autonomous event into the Director dice-roll pool.
   * The Director rolls on a global heartbeat interval, filters eligible events,
   * weights them by starvation & player proximity, and launches one at a time.
   */
  public registerDirectorEvent(spec: DirectorEventSpec): void {
    this.directorEvents.set(spec.id, {
      spec,
      wasActive: false,
      nextEligibleAt: spec.initialDelay ?? 0,
      lastStartedAt: 0,
    });
  }

  /**
   * Pushes back a director event's next eligible timestamp (e.g. during dev QA or special scenes).
   */
  public delayDirectorEvent(eventId: string, minSecondsFromNow: number, nowSeconds = 0): void {
    const state = this.directorEvents.get(eventId);
    if (!state) return;
    state.nextEligibleAt = Math.max(state.nextEligibleAt, nowSeconds + minSecondsFromNow);
  }

  /**
   * Drains eligible queued world events, expires stale requests, and runs the
   * Director dice-roll scheduler for autonomous ambient events.
   */
  public update(nowSeconds: number, playerPos?: DirectorFocusPoint): void {
    for (let i = 0; i < this.queue.length; ) {
      const req = this.queue[i];
      if (nowSeconds > req.expiresAt) {
        this.queue.splice(i, 1);
        req.onExpired?.();
        continue;
      }
      if (!this.isLaneBlocked(req.lane, req.eventId) && (!req.canStart || req.canStart())) {
        this.queue.splice(i, 1);
        req.onStart();
        continue;
      }
      i++;
    }

    this.updateDirector(nowSeconds, playerPos);
  }

  private updateDirector(nowSeconds: number, playerPos?: DirectorFocusPoint): void {
    if (this.directorEvents.size === 0) return;

    // 1. Track active -> inactive transitions so per-event cooldowns start after completion
    for (const state of this.directorEvents.values()) {
      const activeNow = this.isActive(state.spec.id);
      if (state.wasActive && !activeNow) {
        state.nextEligibleAt = Math.max(
          state.nextEligibleAt,
          nowSeconds + randomInRange(state.spec.cooldownRange)
        );
        this.nextDirectorRollAt = Math.max(
          this.nextDirectorRollAt,
          nowSeconds + randomInRange(this.directorPostEventQuiet)
        );
      } else if (!state.wasActive && activeNow) {
        // Also record when an event was triggered externally (e.g. conditional trigger)
        state.lastStartedAt = nowSeconds;
      }
      state.wasActive = activeNow;
    }

    if (nowSeconds < this.nextDirectorRollAt) return;

    // 2. Collect currently eligible director candidates
    const candidates: Array<{ state: DirectorEventState; weight: number }> = [];
    for (const state of this.directorEvents.values()) {
      const { spec } = state;
      if (this.isActive(spec.id)) continue;
      if (nowSeconds < state.nextEligibleAt) continue;
      if (this.isLaneBlocked(spec.lane, spec.id)) continue;
      if (!spec.canStart()) continue;

      const base = spec.baseWeight ?? 1;
      const sinceLast = Math.max(0, nowSeconds - state.lastStartedAt);
      const starvationRate = spec.starvationBoostRate ?? 1.0;
      const starvationMult = Math.min(3.0, 1 + (sinceLast / 90) * starvationRate);

      let proximityMult = 1.0;
      if (playerPos && spec.getFocusPoint) {
        const focus = spec.getFocusPoint();
        if (focus) {
          const dist = Math.hypot(playerPos.x - focus.x, playerPos.z - focus.z);
          if (dist <= 22) {
            proximityMult = 1.45;
          } else if (dist < 55) {
            const t = (dist - 22) / (55 - 22);
            proximityMult = 1.45 - t * 0.6;
          } else {
            proximityMult = 0.75;
          }
        }
      }

      const weight = Math.max(0.05, base * starvationMult * proximityMult);
      candidates.push({ state, weight });
    }

    if (candidates.length === 0) {
      this.nextDirectorRollAt = nowSeconds + this.directorRetryDelay;
      return;
    }

    // 3. Weighted random draw; if the chosen event fails to start, fall back to remaining candidates
    while (candidates.length > 0) {
      let totalWeight = 0;
      for (const c of candidates) totalWeight += c.weight;
      let roll = Math.random() * totalWeight;
      let pickedIdx = candidates.length - 1;
      for (let i = 0; i < candidates.length; i++) {
        roll -= candidates[i].weight;
        if (roll <= 0) {
          pickedIdx = i;
          break;
        }
      }

      const [picked] = candidates.splice(pickedIdx, 1);
      if (picked.state.spec.tryStart()) {
        picked.state.lastStartedAt = nowSeconds;
        picked.state.nextEligibleAt =
          nowSeconds + randomInRange(picked.state.spec.cooldownRange);
        this.nextDirectorRollAt = nowSeconds + randomInRange(this.directorRollInterval);
        return;
      }
    }

    this.nextDirectorRollAt = nowSeconds + this.directorRetryDelay;
  }
}
