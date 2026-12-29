/**
 * Unified Activity Lease & Transition Policy for all characters (Rabbits + Founders).
 *
 * Replaces scattered `isIn*Event` booleans and ad-hoc `cancelNpc*` cascades with:
 * 1. A 1D Priority Tier table (`ACTIVITY_POLICY`)
 * 2. Physical mount safety tags (`ground | seat | indoor | vehicle | water | air`)
 * 3. Sparse per-character personality overrides (`CHARACTER_PRIORITY_OVERRIDES`)
 * 4. Tiny event-vs-event exception overrides (`PAIR_TRANSITION_OVERRIDES`)
 * 5. Per-character `current` + 1-slot `next` handoff queue with TTL
 */

export type MountState = 'ground' | 'seat' | 'indoor' | 'vehicle' | 'water' | 'air';

export type ActivityKind =
  | 'idle'
  | 'wander'
  | 'bbq'
  | 'plazaBench'
  | 'park'
  | 'pond'
  | 'mulledWine'
  | 'clothingStall'
  | 'homeRoutine'
  | 'snackEat'
  | 'ringMatch'
  | 'snowPiano'
  | 'lampRepair'
  | 'boatReturn'
  | 'bbqReplace'
  | 'fireworks'
  | 'car'
  | 'lambo'
  | 'bus'
  | 'bike'
  | 'boat'
  | 'ferrisWheel'
  | 'hotAirBalloon'
  | 'christmasStall'
  | 'catwalk'
  | 'founderPatrol'
  | 'leungKick'
  | 'chiefLecture'
  | 'playerTalk'
  | 'playerGift'
  | 'weddingPhoto'
  | 'proposal'
  | 'dojoRaid'
  | 'playerControl';

export type TransitionDecision = 'preempt' | 'yield_then_switch' | 'reject';

export interface ActivityPolicySpec {
  /** Base priority tier (higher outranks lower). */
  readonly priority: number;
  /** Default physical mount while running this activity. */
  readonly defaultMount: MountState;
  /** Mounts from which this incoming activity is allowed to pull a character directly. */
  readonly canPullFrom: ReadonlySet<MountState>;
  /**
   * Mounts where this incoming activity should wait for a graceful exit
   * (`yield_then_switch`) instead of teleporting or rejecting immediately.
   */
  readonly yieldFrom?: ReadonlySet<MountState>;
}

const ALL_MOUNTS: ReadonlySet<MountState> = new Set([
  'ground',
  'seat',
  'indoor',
  'vehicle',
  'water',
  'air',
]);
const GROUND_AND_SEAT: ReadonlySet<MountState> = new Set(['ground', 'seat']);
const SAFE_YIELD_MOUNTS: ReadonlySet<MountState> = new Set(['vehicle', 'water', 'air']);
const GROUND_ONLY: ReadonlySet<MountState> = new Set(['ground']);

/**
 * Central 1D priority + mount-safety table for all activities.
 */
export const ACTIVITY_POLICY: Readonly<Record<ActivityKind, ActivityPolicySpec>> = {
  // Tier 0: Idle / Wander
  idle: { priority: 0, defaultMount: 'ground', canPullFrom: GROUND_ONLY },
  wander: { priority: 0, defaultMount: 'ground', canPullFrom: GROUND_ONLY },

  // Tier 10: Autonomous Leisure
  bbq: { priority: 10, defaultMount: 'seat', canPullFrom: GROUND_ONLY },
  plazaBench: { priority: 10, defaultMount: 'seat', canPullFrom: GROUND_ONLY },
  park: { priority: 10, defaultMount: 'seat', canPullFrom: GROUND_ONLY },
  pond: { priority: 10, defaultMount: 'ground', canPullFrom: GROUND_ONLY },
  mulledWine: { priority: 10, defaultMount: 'ground', canPullFrom: GROUND_ONLY },
  clothingStall: { priority: 10, defaultMount: 'ground', canPullFrom: GROUND_ONLY },
  homeRoutine: { priority: 10, defaultMount: 'indoor', canPullFrom: GROUND_ONLY },
  snackEat: { priority: 12, defaultMount: 'ground', canPullFrom: GROUND_AND_SEAT },
  ringMatch: { priority: 15, defaultMount: 'ground', canPullFrom: GROUND_ONLY },
  snowPiano: { priority: 18, defaultMount: 'seat', canPullFrom: GROUND_AND_SEAT },

  // Tier 20: Village Maintenance Routines
  lampRepair: { priority: 20, defaultMount: 'ground', canPullFrom: GROUND_AND_SEAT },
  boatReturn: { priority: 20, defaultMount: 'water', canPullFrom: GROUND_AND_SEAT },
  bbqReplace: { priority: 22, defaultMount: 'ground', canPullFrom: GROUND_AND_SEAT },
  fireworks: { priority: 25, defaultMount: 'ground', canPullFrom: GROUND_AND_SEAT },

  // Tier 30: Vehicles & Scenic Rides
  bike: { priority: 30, defaultMount: 'vehicle', canPullFrom: GROUND_AND_SEAT },
  car: { priority: 30, defaultMount: 'vehicle', canPullFrom: GROUND_AND_SEAT },
  lambo: { priority: 30, defaultMount: 'vehicle', canPullFrom: GROUND_AND_SEAT },
  bus: { priority: 30, defaultMount: 'vehicle', canPullFrom: GROUND_AND_SEAT },
  boat: { priority: 30, defaultMount: 'water', canPullFrom: GROUND_AND_SEAT },
  ferrisWheel: { priority: 32, defaultMount: 'air', canPullFrom: GROUND_AND_SEAT },
  hotAirBalloon: { priority: 32, defaultMount: 'air', canPullFrom: GROUND_AND_SEAT },

  // Tier 40: World / Group Events
  christmasStall: { priority: 40, defaultMount: 'ground', canPullFrom: GROUND_AND_SEAT },
  catwalk: { priority: 40, defaultMount: 'ground', canPullFrom: GROUND_AND_SEAT },
  leungKick: { priority: 42, defaultMount: 'ground', canPullFrom: GROUND_AND_SEAT },
  founderPatrol: {
    priority: 45,
    defaultMount: 'ground',
    canPullFrom: GROUND_AND_SEAT,
    yieldFrom: SAFE_YIELD_MOUNTS,
  },

  // Tier 50: Player Social Interactions & Chief Office Lecture
  chiefLecture: { priority: 50, defaultMount: 'indoor', canPullFrom: ALL_MOUNTS },
  playerTalk: { priority: 50, defaultMount: 'ground', canPullFrom: ALL_MOUNTS },
  playerGift: { priority: 50, defaultMount: 'ground', canPullFrom: ALL_MOUNTS },

  // Tier 60: Cinematics & Village-Wide Events
  weddingPhoto: { priority: 60, defaultMount: 'ground', canPullFrom: ALL_MOUNTS },
  proposal: { priority: 65, defaultMount: 'air', canPullFrom: ALL_MOUNTS },
  dojoRaid: {
    priority: 65,
    defaultMount: 'ground',
    canPullFrom: GROUND_AND_SEAT,
    yieldFrom: SAFE_YIELD_MOUNTS,
  },

  // Tier 100: Direct Player Control (always wins)
  playerControl: { priority: 100, defaultMount: 'ground', canPullFrom: ALL_MOUNTS },
};

/**
 * Sparse per-character priority adjustments for distinct personalities.
 */
export const CHARACTER_PRIORITY_OVERRIDES: Readonly<
  Record<string, Partial<Record<ActivityKind, number>>>
> = {
  // 訓覺兔 loves napping — casual ambient events shouldn't wake him up easily
  bluebell: {
    plazaBench: 15,
    homeRoutine: 15,
  },
  // 木咀兔 prioritizes taking care of the BBQ grill
  clover: {
    bbqReplace: 15,
  },
  // 皓皓兔 stays on reception desk duty unless player or higher event intervenes
  haohao: {
    homeRoutine: 15,
  },
  // 婚B & 結B prioritize wedding photo shoots
  bride: {
    weddingPhoto: 10,
  },
  groom: {
    weddingPhoto: 10,
  },
};

export interface PairTransitionOverride {
  readonly from: ActivityKind;
  readonly to: ActivityKind;
  readonly decision: TransitionDecision;
  /** Optional character ID filter; omitted means applies to all characters. */
  readonly characterId?: string;
}

/**
 * Tiny exception table for specific (current -> incoming) pairs that deviate
 * from the standard priority + mount rules.
 */
export const PAIR_TRANSITION_OVERRIDES: readonly PairTransitionOverride[] = [
  { from: 'ringMatch', to: 'dojoRaid', decision: 'preempt' },
  { from: 'clothingStall', to: 'leungKick', decision: 'preempt' },
  { from: 'pond', to: 'bbq', decision: 'yield_then_switch' },
  { from: 'lambo', to: 'founderPatrol', decision: 'yield_then_switch' },
];

export interface ActivityLease {
  /** Unique lease instance identifier (e.g. 'lampRepair:heartie:1'). */
  readonly leaseId: string;
  readonly kind: ActivityKind;
  /** Current physical mount; defaults to ACTIVITY_POLICY[kind].defaultMount. */
  mount: MountState;
  /** Optional priority override for this specific lease instance. */
  readonly priorityOffset?: number;
  /** Called when immediately preempted by a higher-priority activity. */
  readonly onCancel: () => void;
  /**
   * Optional graceful-exit hook called on `yield_then_switch` (e.g. park Lambo,
   * land balloon, finish slide). When the activity finishes, it should call
   * `manager.release(characterId, leaseId, now)`.
   */
  readonly requestFinish?: () => void;
}

export interface PendingActivity {
  readonly lease: ActivityLease;
  readonly onActivated?: () => void;
  readonly onExpired?: () => void;
  readonly expiresAt: number;
}

/** Minimum effective priority at which characters sprint/run to reach an event. */
export const HIGH_PRIORITY_RUN_THRESHOLD = 40;
/** Energetic sprint speed used when heading to a priority >= 40 event. */
export const HIGH_PRIORITY_RUN_SPEED = 8.0;

export function getEffectivePriority(
  characterId: string,
  kind: ActivityKind,
  priorityOffset = 0
): number {
  const base = ACTIVITY_POLICY[kind].priority;
  const charBonus = CHARACTER_PRIORITY_OVERRIDES[characterId]?.[kind] ?? 0;
  return base + charBonus + priorityOffset;
}

/** Returns true if a character should run (sprint) when heading to `kind`. */
export function shouldRunToActivity(
  kind: ActivityKind,
  characterId?: string,
  priorityOffset = 0
): boolean {
  const prio = characterId
    ? getEffectivePriority(characterId, kind, priorityOffset)
    : ACTIVITY_POLICY[kind].priority + priorityOffset;
  return prio >= HIGH_PRIORITY_RUN_THRESHOLD;
}

/**
 * Returns the approach movement speed for heading to `kind`:
 * events with effective priority >= 40 upgrade the character to a sprint (`>= 8.0`).
 */
export function getActivityApproachSpeed(
  kind: ActivityKind,
  fallbackWalkSpeed: number,
  characterId?: string,
  priorityOffset = 0
): number {
  return shouldRunToActivity(kind, characterId, priorityOffset)
    ? Math.max(fallbackWalkSpeed, HIGH_PRIORITY_RUN_SPEED)
    : fallbackWalkSpeed;
}

/**
 * Evaluates whether `incoming` can preempt `current`, should wait for a graceful
 * handoff (`yield_then_switch`), or must be rejected.
 */
export function evaluateTransition(
  characterId: string,
  current: ActivityLease | null,
  incomingKind: ActivityKind,
  incomingPriorityOffset = 0
): TransitionDecision {
  if (!current) return 'preempt';
  if (current.kind === 'playerControl' && incomingKind !== 'playerControl') {
    return 'reject';
  }

  // 1. Check sparse explicit pair overrides first
  for (const rule of PAIR_TRANSITION_OVERRIDES) {
    if (
      rule.from === current.kind &&
      rule.to === incomingKind &&
      (!rule.characterId || rule.characterId === characterId)
    ) {
      return rule.decision;
    }
  }

  // 2. Compare effective priorities
  const currentPrio = getEffectivePriority(characterId, current.kind, current.priorityOffset);
  const incomingPrio = getEffectivePriority(characterId, incomingKind, incomingPriorityOffset);
  if (incomingPrio <= currentPrio) {
    return 'reject';
  }

  // 3. Check physical mount safety
  const policy = ACTIVITY_POLICY[incomingKind];
  if (policy.canPullFrom.has(current.mount)) {
    return 'preempt';
  }
  if (policy.yieldFrom?.has(current.mount) && current.requestFinish) {
    return 'yield_then_switch';
  }
  return 'reject';
}

/**
 * Per-character activity ownership manager supporting immediate preemption
 * and a 1-slot graceful handoff queue with TTL expiration.
 */
export class ActivityLeaseManager {
  private readonly currentByChar = new Map<string, ActivityLease>();
  private readonly pendingByChar = new Map<string, PendingActivity>();

  public getCurrent(characterId: string): ActivityLease | null {
    return this.currentByChar.get(characterId) ?? null;
  }

  public getPending(characterId: string): PendingActivity | null {
    return this.pendingByChar.get(characterId) ?? null;
  }

  public getMount(characterId: string): MountState {
    return this.currentByChar.get(characterId)?.mount ?? 'ground';
  }

  public setMount(characterId: string, mount: MountState): void {
    const cur = this.currentByChar.get(characterId);
    if (cur) cur.mount = mount;
  }

  public canClaim(
    characterId: string,
    incomingKind: ActivityKind,
    incomingPriorityOffset = 0
  ): TransitionDecision {
    const current = this.currentByChar.get(characterId) ?? null;
    return evaluateTransition(characterId, current, incomingKind, incomingPriorityOffset);
  }

  /**
   * Attempts to claim `characterId` for `lease`.
   * - `preempt`: immediately cancels any existing lease and installs `lease`.
   * - `yield_then_switch`: stores `lease` in the 1-slot pending queue with `ttlSeconds`
   *   and asks the current lease to finish gracefully.
   * - `reject`: leaves current lease untouched.
   */
  public claim(
    characterId: string,
    lease: ActivityLease,
    nowSeconds: number,
    options?: {
      ttlSeconds?: number;
      onActivated?: () => void;
      onExpired?: () => void;
    }
  ): TransitionDecision {
    const current = this.currentByChar.get(characterId) ?? null;
    const decision = evaluateTransition(
      characterId,
      current,
      lease.kind,
      lease.priorityOffset ?? 0
    );

    if (decision === 'reject') {
      return 'reject';
    }

    if (decision === 'preempt') {
      this.clearPending(characterId, true);
      if (current && current.leaseId !== lease.leaseId) {
        this.currentByChar.delete(characterId);
        current.onCancel();
      }
      this.currentByChar.set(characterId, lease);
      options?.onActivated?.();
      return 'preempt';
    }

    // yield_then_switch: enqueue in 1-slot pending buffer with TTL
    const ttl = options?.ttlSeconds ?? 10;
    const existingPending = this.pendingByChar.get(characterId);
    if (existingPending) {
      const existingPrio = getEffectivePriority(
        characterId,
        existingPending.lease.kind,
        existingPending.lease.priorityOffset
      );
      const nextPrio = getEffectivePriority(characterId, lease.kind, lease.priorityOffset);
      if (nextPrio <= existingPrio) {
        return 'reject';
      }
      existingPending.onExpired?.();
    }

    this.pendingByChar.set(characterId, {
      lease,
      onActivated: options?.onActivated,
      onExpired: options?.onExpired,
      expiresAt: nowSeconds + ttl,
    });
    current?.requestFinish?.();
    return 'yield_then_switch';
  }

  /**
   * Releases the character's current lease (if `leaseId` matches, or unconditionally if omitted)
   * and immediately promotes any unexpired pending handoff lease.
   */
  public release(characterId: string, leaseId?: string, nowSeconds = 0): void {
    const current = this.currentByChar.get(characterId);
    if (current && (!leaseId || current.leaseId === leaseId)) {
      this.currentByChar.delete(characterId);
    }

    if (!this.currentByChar.has(characterId)) {
      const pending = this.pendingByChar.get(characterId);
      if (pending) {
        this.pendingByChar.delete(characterId);
        if (nowSeconds === 0 || nowSeconds <= pending.expiresAt) {
          this.currentByChar.set(characterId, pending.lease);
          pending.onActivated?.();
        } else {
          pending.onExpired?.();
        }
      }
    }
  }

  /**
   * Forcefully cancels both current and pending leases for `characterId`
   * (e.g. when player switches directly to this rabbit or resets state).
   */
  public forceCancelAll(characterId: string): void {
    this.clearPending(characterId, true);
    const current = this.currentByChar.get(characterId);
    if (current) {
      this.currentByChar.delete(characterId);
      current.onCancel();
    }
  }

  /**
   * Expires any stale pending handoffs whose TTL has elapsed.
   */
  public update(nowSeconds: number): void {
    for (const [charId, pending] of this.pendingByChar.entries()) {
      if (nowSeconds > pending.expiresAt) {
        this.pendingByChar.delete(charId);
        pending.onExpired?.();
      }
    }
  }

  private clearPending(characterId: string, notifyExpired: boolean): void {
    const pending = this.pendingByChar.get(characterId);
    if (!pending) return;
    this.pendingByChar.delete(characterId);
    if (notifyExpired) pending.onExpired?.();
  }
}
