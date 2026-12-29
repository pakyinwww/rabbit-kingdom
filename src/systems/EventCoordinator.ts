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

const DEFAULT_LANE_LIMITS: Readonly<Record<EventLane, number>> = {
  cinematic: 1,
  ambient: 2,
  maintenance: 99,
};

export class EventCoordinator {
  private readonly events = new Map<string, RegisteredWorldEvent>();
  private readonly queue: QueuedWorldEventRequest[] = [];
  private readonly laneLimits: Record<EventLane, number>;

  constructor(laneLimits?: Partial<Record<EventLane, number>>) {
    this.laneLimits = {
      ...DEFAULT_LANE_LIMITS,
      ...laneLimits,
    };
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
   * Drains eligible queued world events and expires stale requests.
   */
  public update(nowSeconds: number): void {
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
  }
}
