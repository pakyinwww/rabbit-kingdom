import * as THREE from 'three';
import { t } from '../i18n/translations';
import type { CottageInterior } from '../world/CottageInterior';
import type { CottageInteriorStyle } from '../world/CottageVillage';
import type { RabbitActor } from './rabbitFamily';
import { FounderWangDoll, type FounderWangPose } from './FounderWangDoll';
import type { WeirdFaceStyle } from './RabbitDoll';

export type FounderIndoorSpot =
  | 'none'
  | 'bedPhone'
  | 'treadmill'
  | 'sofaTvAliens'
  | 'kitchenDining'
  | 'kitchenWeirdCook';

const ALL_SPOTS: Array<Exclude<FounderIndoorSpot, 'none'>> = [
  'bedPhone',
  'treadmill',
  'sofaTvAliens',
  'kitchenDining',
  'kitchenWeirdCook',
];

const WEIRD_FACE_STYLES: Array<Exclude<WeirdFaceStyle, 'none'>> = [
  'googlyWavy',
  'spiralTongue',
  'sourPucker',
  'queasyMelted',
];

const PEST_CANDIDATE_IDS = [
  'willow',
  'bean',
  'bluebell',
  'clover',
  'peachy',
  'ribbonWhite',
  'ribbonTan',
  'barnaby',
  'chloe',
  'heartie',
];

function pickLine(lines: string[]): string {
  return lines[Math.floor(Math.random() * lines.length)];
}

function shuffleInPlace<T>(arr: T[]): T[] {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

interface SavedPestTransform {
  pos: THREE.Vector3;
  rot: THREE.Euler;
  visible: boolean;
}

interface ExtraKitchenCompanion {
  actor: RabbitActor;
  seatIndex: number;
  saved: SavedPestTransform;
}

interface WeirdDinerReactionState {
  phase: 'tasting' | 'weirdFace';
  timer: number;
  style: WeirdFaceStyle;
  styleIndex: number;
}

/**
 * Manages 王柏然's occasional cozy appearances inside the village-center cottages:
 * - Bedroom cottage: lying on the bed scrolling his phone (`bedPhone`), OR
 *   walking on the treadmill (`treadmill`).
 * - Living room cottage: lying on the sofa watching an Alien TV show (`sofaTvAliens`).
 * - Kitchen cottage: sitting at the dining table eating & chatting with rabbits (`kitchenDining`),
 *   OR cooking bizarre experimental food at the stove that gives rabbits hilarious weird faces (`kitchenWeirdCook`)!
 *
 * Also spawns a cheeky village rabbit inside the bedroom/living cottage to playfully bother him,
 * coordinates kitchen dining companions, and supports bothering (`P`/`K`) or chatting (`T`/`E`/click)!
 */
export class FounderIndoorManager {
  public readonly founder: FounderWangDoll;
  private readonly interior: CottageInterior;
  private readonly rabbits: RabbitActor[];

  private spot: FounderIndoorSpot = 'none';
  private spotBag: Array<Exclude<FounderIndoorSpot, 'none'>> = [];
  private scheduleTimer = 0;

  private playerInFounderRoom = false;
  private talkingToPlayer = false;
  private soloLineTimer = 3.2;
  private playerBotherCooldown = 0;

  // Comedic treadmill speed-up (occasional roll-onto-floor gag; most times he catches his balance!)
  private treadmillFallPhase:
    | 'none'
    | 'quickStumble'
    | 'turboSprint'
    | 'tumbleOff'
    | 'onFloor'
    | 'getUp' = 'none';
  private treadmillFallTimer = 0;
  private treadmillBotherStreak = 0;

  // Cheeky NPC rabbit bothering 王柏然 inside the cottage
  private pestActor: RabbitActor | null = null;
  private pestSaved: SavedPestTransform | null = null;
  private pestBasePos = new THREE.Vector3();
  private pestFaceYaw = 0;
  private pestActionTimer = 2.6;
  private pestActionDuration = 0;
  private pestHitTriggered = false;
  private pestHopOffset = 0;
  private pestHopVel = 0;
  private pendingFounderReplyTimer = -1;
  private pendingFounderReplyText = '';

  // Kitchen dining / weird-cooking companions & comedy timers
  private extraKitchenCompanions: ExtraKitchenCompanion[] = [];
  private kitchenDiningChatTimer = 2.6;
  private kitchenDiningChatIndex = 0;
  private pendingKitchenRabbitReply: { actor: RabbitActor; text: string; timer: number } | null = null;
  private weirdDinerStates = new Map<RabbitActor, WeirdDinerReactionState>();
  private weirdCookAnnounceTimer = 3.2;
  private weirdCookDishIndex = 0;
  private hiddenForBathroom = false;

  constructor(interior: CottageInterior, rabbits: RabbitActor[]) {
    this.interior = interior;
    this.rabbits = rabbits;

    this.founder = new FounderWangDoll();
    this.founder.root.visible = false;
    this.interior.root.add(this.founder.root);

    // Start in one of the 3 village-center cottage spots so visitors can discover him quickly!
    this.spot = this.drawNextSpot();
    this.scheduleTimer = 65 + Math.random() * 30;
  }

  private drawNextSpot(): Exclude<FounderIndoorSpot, 'none'> {
    if (this.spotBag.length === 0) {
      this.spotBag = shuffleInPlace([...ALL_SPOTS]);
      if (this.spotBag[0] === this.spot && this.spotBag.length > 1) {
        [this.spotBag[0], this.spotBag[1]] = [this.spotBag[1], this.spotBag[0]];
      }
    }
    return this.spotBag.shift()!;
  }

  public getCurrentSpot(): FounderIndoorSpot {
    return this.spot;
  }

  /** Dev-only helper to jump directly to a specific indoor spot for visual QA. */
  public setSpotForDev(spot: FounderIndoorSpot): void {
    this.spot = spot;
    this.scheduleTimer = 90;
  }

  /** True when 王柏然 is currently inside the given cottage room style (`'bedroom'`, `'living'`, or `'kitchen'`). */
  public isInCottageStyle(style: CottageInteriorStyle): boolean {
    if (style === 'bedroom') {
      return this.spot === 'bedPhone' || this.spot === 'treadmill';
    }
    if (style === 'living') {
      return this.spot === 'sofaTvAliens';
    }
    if (style === 'kitchen') {
      return this.spot === 'kitchenDining' || this.spot === 'kitchenWeirdCook';
    }
    return false;
  }

  public isPlayerInSameRoom(): boolean {
    return this.playerInFounderRoom && !this.hiddenForBathroom && this.founder.root.visible;
  }

  public getFounderDiningSeatIndex(): number {
    return this.playerInFounderRoom && this.spot === 'kitchenDining' ? 0 : -1;
  }

  public isFounderCookingAtStove(): boolean {
    return this.playerInFounderRoom && this.spot === 'kitchenWeirdCook';
  }

  public isWeirdCookingActive(): boolean {
    return this.playerInFounderRoom && !this.hiddenForBathroom && this.spot === 'kitchenWeirdCook';
  }

  public getExtraKitchenCompanionSeats(): number[] {
    return this.extraKitchenCompanions.map((c) => c.seatIndex);
  }

  public getExtraKitchenCompanionActors(): RabbitActor[] {
    return this.playerInFounderRoom ? this.extraKitchenCompanions.map((c) => c.actor) : [];
  }

  /** Returns the current hilarious weird-face style for a rabbit tasting 王柏然's bizarre food. */
  public getWeirdFaceForActor(actor: RabbitActor): WeirdFaceStyle {
    if (!this.isWeirdCookingActive()) return 'none';
    const st = this.weirdDinerStates.get(actor);
    return st && st.phase === 'weirdFace' ? st.style : 'none';
  }

  /** Temporarily hides/shows 王柏然 and his kitchen companions while the player steps into the bathroom. */
  public setHiddenForBathroom(hidden: boolean): void {
    if (!this.playerInFounderRoom) return;
    this.hiddenForBathroom = hidden;
    this.founder.root.visible = !hidden;
    for (const c of this.extraKitchenCompanions) {
      c.actor.doll.root.visible = !hidden;
    }
  }

  public getActivePestActor(): RabbitActor | null {
    return this.playerInFounderRoom && !this.hiddenForBathroom ? this.pestActor : null;
  }

  public getFounderAnchorPosition(out = new THREE.Vector3()): THREE.Vector3 {
    if (this.spot === 'bedPhone') {
      return out.set(-1.7, 1.0, -2.1);
    }
    if (this.spot === 'treadmill') {
      return out.copy(this.interior.treadmillRunPos);
    }
    if (this.spot === 'sofaTvAliens') {
      return out.set(-3.52, 0.9, -0.75);
    }
    if (this.spot === 'kitchenDining') {
      const seat = this.interior.diningSeats[0];
      if (seat) return out.set(seat.seatPos.x, 0.9, seat.seatPos.z);
    }
    if (this.spot === 'kitchenWeirdCook') {
      return out.copy(this.interior.kitchenCookSpot);
    }
    return out.copy(this.founder.root.position);
  }

  public isPlayerNearFounder(playerPos: THREE.Vector3): boolean {
    if (!this.isPlayerInSameRoom()) return false;
    const anchor = this.getFounderAnchorPosition();
    return Math.hypot(playerPos.x - anchor.x, playerPos.z - anchor.z) < 2.65;
  }

  public setTalkingToPlayer(talking: boolean): void {
    this.talkingToPlayer = talking;
    if (talking) {
      this.pendingFounderReplyTimer = -1;
      this.pendingFounderReplyText = '';
      if (this.spot === 'treadmill' && this.treadmillFallPhase !== 'none') {
        this.treadmillFallPhase = 'none';
        this.treadmillFallTimer = 0;
        this.interior.setTreadmillSpeedMultiplier(1.0);
        this.founder.root.position.copy(this.interior.treadmillRunPos);
        this.founder.root.rotation.set(0, this.interior.treadmillRunYaw, 0);
      }
    }
  }

  public reactToPlayerChat(kicked: boolean): void {
    if (kicked) {
      this.founder.triggerKickReaction();
    }
  }

  /** Exposes 王柏然's indoor dialogue cloud for the bottom-left Dialogue Log. */
  public getFounderDialogueCloud(): {
    id: string;
    name: string;
    furColor: string;
    shirtColor: string;
    cloud: FounderWangDoll['dialogueCloud'];
    visible: boolean;
  } {
    return {
      id: 'founderWang',
      name: t().founderPatrol.founderName,
      furColor: '#f5c71a',
      shirtColor: '#22262e',
      cloud: this.founder.dialogueCloud,
      visible: this.playerInFounderRoom && !this.hiddenForBathroom && this.founder.root.visible,
    };
  }

  /**
   * Speeds up the treadmill when bothered: most times 王柏然 scrambles & catches his balance
   * (`quickStumble`), and occasionally (~35%, or guaranteed on the 3rd consecutive bother)
   * he hits full turbo and tumbles right off onto the floor!
   */
  private triggerTreadmillSpeedUpTumble(): boolean {
    if (this.spot !== 'treadmill' || this.treadmillFallPhase !== 'none') return false;
    const shouldTumble = this.treadmillBotherStreak >= 2 || Math.random() < 0.35;
    this.treadmillFallTimer = 0;
    this.interior.setTreadmillRunning(true);
    this.founder.triggerKickReaction();

    if (shouldTumble) {
      this.treadmillBotherStreak = 0;
      this.treadmillFallPhase = 'turboSprint';
      this.interior.setTreadmillSpeedMultiplier(3.8);
      this.soloLineTimer = 7.5;
    } else {
      this.treadmillBotherStreak += 1;
      this.treadmillFallPhase = 'quickStumble';
      this.interior.setTreadmillSpeedMultiplier(2.35);
      this.soloLineTimer = 5.0;
    }
    return true;
  }

  /** Lets the player rabbit bother/poke 王柏然 (or speed up his treadmill!) while indoors. */
  public tryPlayerBother(player: RabbitActor): boolean {
    if (!this.isPlayerInSameRoom() || this.talkingToPlayer) return false;
    if (this.playerBotherCooldown > 0) return false;
    if (!this.isPlayerNearFounder(player.doll.root.position)) return false;

    this.playerBotherCooldown = 1.5;
    const anchor = this.getFounderAnchorPosition();
    const pPos = player.doll.root.position;
    player.doll.root.rotation.y = Math.atan2(anchor.x - pPos.x, anchor.z - pPos.z);

    const tr = t().founderIndoor;
    if (this.spot === 'bedPhone') {
      this.founder.triggerKickReaction();
      player.dialogueCloud.showTemporaryLine(pickLine(tr.bedPhone.rabbitBotherLines), 3.4);
      this.founder.dialogueCloud.showTemporaryLine(pickLine(tr.bedPhone.founderReactLines), 3.8);
    } else if (this.spot === 'treadmill') {
      player.dialogueCloud.showTemporaryLine(pickLine(tr.treadmill.rabbitBotherLines), 3.4);
      if (this.triggerTreadmillSpeedUpTumble()) {
        this.founder.dialogueCloud.showTemporaryLine(pickLine(tr.treadmill.founderReactLines), 3.2);
      } else {
        this.founder.triggerKickReaction();
      }
    } else if (this.spot === 'sofaTvAliens') {
      this.founder.triggerKickReaction();
      player.dialogueCloud.showTemporaryLine(pickLine(tr.sofaTvAliens.rabbitBotherLines), 3.4);
      this.founder.dialogueCloud.showTemporaryLine(pickLine(tr.sofaTvAliens.founderReactLines), 3.8);
    } else if (this.spot === 'kitchenDining') {
      this.founder.triggerKickReaction();
      player.dialogueCloud.showTemporaryLine(pickLine(tr.kitchenDining.rabbitBotherLines), 3.4);
      this.founder.dialogueCloud.showTemporaryLine(pickLine(tr.kitchenDining.founderReactLines), 3.8);
    } else if (this.spot === 'kitchenWeirdCook') {
      this.founder.triggerKickReaction();
      player.dialogueCloud.showTemporaryLine(pickLine(tr.kitchenWeirdCook.rabbitBotherLines), 3.4);
      this.founder.dialogueCloud.showTemporaryLine(pickLine(tr.kitchenWeirdCook.founderReactLines), 3.8);
    }
    return true;
  }

  /**
   * Advances 王柏然's background schedule across the village-center cottages.
   * Automatically clears his indoor spot whenever he's out patrolling the village!
   */
  public updateSchedule(dt: number, isOutdoorPatrolActive: boolean): void {
    if (this.playerBotherCooldown > 0) {
      this.playerBotherCooldown = Math.max(0, this.playerBotherCooldown - dt);
    }

    if (isOutdoorPatrolActive) {
      if (!this.playerInFounderRoom && this.spot !== 'none') {
        this.spot = 'none';
        this.scheduleTimer = 14 + Math.random() * 10;
      }
      return;
    }

    // Never despawn or switch rooms while the player is inside watching him!
    if (this.playerInFounderRoom) return;

    this.scheduleTimer -= dt;
    if (this.scheduleTimer <= 0) {
      if (this.spot === 'none') {
        this.spot = this.drawNextSpot();
        this.scheduleTimer = 65 + Math.random() * 35;
      } else {
        this.spot = 'none';
        this.scheduleTimer = 18 + Math.random() * 14;
      }
    }
  }

  /**
   * Called right when the player enters a village-center cottage (`'bedroom'`, `'living'`, or `'kitchen'`).
   * Places 王柏然 in his active spot, configures the TV/treadmill/weird-food props, and spawns companions!
   */
  public onEnterCottage(
    roomStyle: CottageInteriorStyle,
    activeActor: RabbitActor,
    occupiedIndoorActors: RabbitActor[],
    isOutdoorPatrolActive: boolean,
    takenDiningSeats: number[] = []
  ): void {
    this.cleanupPest();
    this.cleanupExtraKitchenCompanions();
    this.weirdDinerStates.clear();
    this.pendingKitchenRabbitReply = null;
    this.hiddenForBathroom = false;
    this.playerInFounderRoom = false;
    this.talkingToPlayer = false;
    this.treadmillFallPhase = 'none';
    this.treadmillFallTimer = 0;
    this.treadmillBotherStreak = 0;
    this.pendingFounderReplyTimer = -1;
    this.pendingFounderReplyText = '';

    if (roomStyle === 'kitchen') {
      this.interior.setWeirdFoodMode(false);
    }

    if (isOutdoorPatrolActive || !this.isInCottageStyle(roomStyle)) {
      this.founder.root.visible = false;
      if (roomStyle === 'living') {
        this.interior.setTvChannel('makeup');
      }
      return;
    }

    this.playerInFounderRoom = true;
    this.founder.root.visible = true;
    this.soloLineTimer = 2.0;

    if (this.spot === 'bedPhone') {
      // Lying flat on the bedroom bed with head resting on the pillows & legs across the blanket!
      this.founder.root.position.set(-1.7, 1.18, -1.25);
      this.founder.root.rotation.set(0, 0, 0);
      this.pestBasePos.set(-0.08, 0, -2.05);
      this.pestFaceYaw = -Math.PI / 2;
      this.founder.dialogueCloud.showTemporaryLine(
        pickLine(t().founderIndoor.bedPhone.founderIdleLines),
        4.2
      );
      if (Math.random() < 0.88) {
        this.spawnPestRabbit(activeActor, occupiedIndoorActors);
      }
    } else if (this.spot === 'treadmill') {
      // Briskly walking on the bedroom treadmill!
      this.founder.root.position.copy(this.interior.treadmillRunPos);
      this.founder.root.rotation.set(0, this.interior.treadmillRunYaw, 0);
      this.interior.setTreadmillRunning(true);
      this.pestBasePos.set(2.12, 0, -2.55);
      this.pestFaceYaw = Math.PI / 2;
      this.founder.dialogueCloud.showTemporaryLine(
        pickLine(t().founderIndoor.treadmill.founderIdleLines),
        4.2
      );
      if (Math.random() < 0.88) {
        this.spawnPestRabbit(activeActor, occupiedIndoorActors);
      }
    } else if (this.spot === 'sofaTvAliens') {
      // Lounging lengthwise on the dusty-pink living room sofa with head on cushions watching the Alien TV!
      this.founder.root.position.set(-3.52, 1.0, 0.25);
      this.founder.root.rotation.set(0, 0, 0);
      this.interior.setTvChannel('aliens');
      this.interior.setTvOn(true);
      // Cheeky rabbit hops right in front of the sofa blocking the Alien TV!
      this.pestBasePos.set(-1.92, 0, -0.65);
      this.pestFaceYaw = -Math.PI / 2;
      this.founder.dialogueCloud.showTemporaryLine(
        pickLine(t().founderIndoor.sofaTvAliens.founderIdleLines),
        4.2
      );
      if (Math.random() < 0.88) {
        this.spawnPestRabbit(activeActor, occupiedIndoorActors);
      }
    } else if (this.spot === 'kitchenDining') {
      // 王柏然 sits warmly at seat 0 of the dining table eating & chatting with other rabbits!
      const founderSeat = this.interior.diningSeats[0];
      if (founderSeat) {
        this.founder.root.position.set(founderSeat.seatPos.x, 0.14, founderSeat.seatPos.z);
        this.founder.root.rotation.set(0, founderSeat.faceYaw, 0);
      }
      // Guarantee at least 2 companion rabbits at the table while keeping at least 1 seat free for the player!
      this.spawnExtraKitchenCompanions(
        activeActor,
        occupiedIndoorActors,
        new Set<number>([0, ...takenDiningSeats]),
        2
      );
      this.kitchenDiningChatIndex = Math.floor(
        Math.random() * t().founderIndoor.kitchenDining.exchanges.length
      );
      this.kitchenDiningChatTimer = 2.4;
      this.soloLineTimer = 999;
      this.founder.dialogueCloud.showTemporaryLine(
        pickLine(t().founderIndoor.kitchenDining.founderIdleLines),
        4.2
      );
    } else if (this.spot === 'kitchenWeirdCook') {
      // 王柏然 stands at the stove cooking glowing weird dark-cuisine for the seated rabbits!
      this.founder.root.position.copy(this.interior.kitchenCookSpot);
      this.founder.root.rotation.set(0, this.interior.kitchenCookYaw, 0);
      this.interior.setWeirdFoodMode(true);
      // Guarantee at least 2 tasting rabbits at the table while keeping at least 1 seat free for the player!
      this.spawnExtraKitchenCompanions(
        activeActor,
        occupiedIndoorActors,
        new Set<number>(takenDiningSeats),
        2
      );
      this.weirdCookDishIndex = Math.floor(
        Math.random() * t().founderIndoor.kitchenWeirdCook.founderCookLines.length
      );
      this.weirdCookAnnounceTimer = 5.4;
      this.soloLineTimer = 999;
      this.founder.dialogueCloud.showTemporaryLine(
        t().founderIndoor.kitchenWeirdCook.founderCookLines[this.weirdCookDishIndex],
        4.6
      );
    }
  }

  /** Called when the player exits the cottage so companions, weird food & TV channel restore cleanly. */
  public onExitCottage(): void {
    this.cleanupPest();
    this.cleanupExtraKitchenCompanions();
    for (const actor of this.weirdDinerStates.keys()) {
      actor.doll.setSweating(false);
    }
    this.weirdDinerStates.clear();
    this.pendingKitchenRabbitReply = null;
    this.hiddenForBathroom = false;
    this.interior.setWeirdFoodMode(false);
    if (this.spot === 'treadmill') {
      this.interior.setTreadmillSpeedMultiplier(1.0);
      this.interior.setTreadmillRunning(false);
    }
    if (this.spot === 'sofaTvAliens') {
      this.interior.setTvChannel('makeup');
    }
    this.founder.root.visible = false;
    this.founder.dialogueCloud.hideImmediately(1.0);
    this.playerInFounderRoom = false;
    this.talkingToPlayer = false;
    this.treadmillFallPhase = 'none';
    this.treadmillFallTimer = 0;
    this.treadmillBotherStreak = 0;
    this.pendingFounderReplyTimer = -1;
    this.pendingFounderReplyText = '';
  }

  /** Per-frame indoor update for 王柏然, bedroom/living pest, and kitchen dining / weird-food scenes! */
  public updateIndoor(
    dt: number,
    elapsed: number,
    isNight: boolean,
    kitchenSeatedActors: RabbitActor[] = [],
    playerActor?: RabbitActor,
    isPlayerSeatedAtDining = false
  ): void {
    if (!this.playerInFounderRoom || this.hiddenForBathroom || !this.founder.root.visible) return;

    let pose: FounderWangPose = 'idle';
    let moveSpeed = 0;
    let tumblePitch: number | undefined = undefined;

    if (this.spot === 'bedPhone') {
      pose = 'bedPhone';
    } else if (this.spot === 'treadmill') {
      if (!this.interior.isTreadmillRunning()) {
        this.interior.setTreadmillRunning(true);
      }
      const runPos = this.interior.treadmillRunPos;
      const runYaw = this.interior.treadmillRunYaw;

      if (this.treadmillFallPhase === 'none') {
        pose = 'treadmillWalk';
        moveSpeed = 2.4;
        this.founder.root.position.copy(runPos);
        this.founder.root.rotation.set(0, runYaw, 0);
      } else if (this.treadmillFallPhase === 'quickStumble') {
        // Brief frantic sprint burst where 王柏然 manages to keep his footing without falling!
        this.treadmillFallTimer += dt;
        const p = THREE.MathUtils.clamp(this.treadmillFallTimer / 1.05, 0, 1);
        pose = 'treadmillSprint';
        moveSpeed = 5.2;
        const wobbleBack = Math.sin(p * Math.PI) * 0.28;
        this.founder.root.position.set(
          runPos.x + Math.sin(elapsed * 24) * 0.03,
          runPos.y,
          runPos.z + wobbleBack
        );
        this.founder.root.rotation.set(0, runYaw, 0);
        if (this.treadmillFallTimer >= 1.05) {
          this.treadmillFallPhase = 'none';
          this.treadmillFallTimer = 0;
          this.interior.setTreadmillSpeedMultiplier(1.0);
          this.founder.root.position.copy(runPos);
        }
      } else if (this.treadmillFallPhase === 'turboSprint') {
        this.treadmillFallTimer += dt;
        const p = THREE.MathUtils.clamp(this.treadmillFallTimer / 0.72, 0, 1);
        pose = 'treadmillSprint';
        moveSpeed = 6.5;
        // Belt drags him slightly toward the rear roller while he sprints frantically!
        this.founder.root.position.set(
          runPos.x + Math.sin(elapsed * 28) * 0.04,
          runPos.y,
          THREE.MathUtils.lerp(runPos.z, runPos.z + 0.62, p * p)
        );
        this.founder.root.rotation.set(0, runYaw, 0);
        if (this.treadmillFallTimer >= 0.72) {
          this.treadmillFallPhase = 'tumbleOff';
          this.treadmillFallTimer = 0;
        }
      } else if (this.treadmillFallPhase === 'tumbleOff') {
        this.treadmillFallTimer += dt;
        const p = THREE.MathUtils.clamp(this.treadmillFallTimer / 0.64, 0, 1);
        pose = 'treadmillFallen';
        const startZ = runPos.z + 0.62;
        const landZ = runPos.z + 2.15;
        const arcY = Math.sin(p * Math.PI) * 0.56;
        const baseY = THREE.MathUtils.lerp(runPos.y, 0.26, p);
        this.founder.root.position.set(
          runPos.x,
          baseY + arcY,
          THREE.MathUtils.lerp(startZ, landZ, p)
        );
        this.founder.root.rotation.set(0, runYaw, 0);
        // Smooth full comical roll backward off the belt onto his back!
        tumblePitch = -p * Math.PI * 2.5;
        if (this.treadmillFallTimer >= 0.64) {
          this.treadmillFallPhase = 'onFloor';
          this.treadmillFallTimer = 0;
          this.interior.setTreadmillSpeedMultiplier(1.0);
          this.founder.triggerKickReaction();
          this.founder.dialogueCloud.showTemporaryLine(
            pickLine(t().founderIndoor.treadmill.founderFallenLines),
            3.6
          );
          this.pendingFounderReplyTimer = -1;
          this.pendingFounderReplyText = '';
        }
      } else if (this.treadmillFallPhase === 'onFloor') {
        this.treadmillFallTimer += dt;
        pose = 'treadmillFallen';
        this.founder.root.position.set(runPos.x, 0.26, runPos.z + 2.15);
        this.founder.root.rotation.set(0, runYaw, 0);
        if (this.treadmillFallTimer >= 1.65) {
          this.treadmillFallPhase = 'getUp';
          this.treadmillFallTimer = 0;
        }
      } else if (this.treadmillFallPhase === 'getUp') {
        this.treadmillFallTimer += dt;
        const p = THREE.MathUtils.clamp(this.treadmillFallTimer / 0.9, 0, 1);
        const smooth = p * p * (3 - 2 * p);
        pose = 'walk';
        moveSpeed = 2.8;
        // Stand back up & step back onto the treadmill belt!
        this.founder.root.position.set(
          runPos.x,
          THREE.MathUtils.lerp(0.0, runPos.y, smooth),
          THREE.MathUtils.lerp(runPos.z + 2.15, runPos.z, smooth)
        );
        this.founder.root.rotation.set(0, runYaw, 0);
        if (this.treadmillFallTimer >= 0.9) {
          this.treadmillFallPhase = 'none';
          this.treadmillFallTimer = 0;
          this.founder.root.position.copy(runPos);
        }
      }
    } else if (this.spot === 'sofaTvAliens') {
      pose = 'sofaTv';
    } else if (this.spot === 'kitchenDining') {
      pose = 'diningEat';
    } else if (this.spot === 'kitchenWeirdCook') {
      pose = 'weirdCook';
    }

    this.founder.update({
      dt,
      elapsed,
      pose,
      moveSpeed,
      tumblePitch,
    });

    if (this.talkingToPlayer) {
      this.founder.dialogueCloud.update(dt, elapsed, true, 0, false, isNight);
    } else if (this.spot === 'kitchenDining') {
      this.updateKitchenDiningChat(dt, kitchenSeatedActors, playerActor, isPlayerSeatedAtDining);
      this.founder.dialogueCloud.update(dt, elapsed, false, 0, true, isNight);
    } else if (this.spot === 'kitchenWeirdCook') {
      this.updateKitchenWeirdCooking(
        dt,
        kitchenSeatedActors,
        playerActor,
        isPlayerSeatedAtDining
      );
      this.founder.dialogueCloud.update(dt, elapsed, false, 0, true, isNight);
    } else {
      if (this.pendingFounderReplyTimer >= 0) {
        this.pendingFounderReplyTimer -= dt;
        if (this.pendingFounderReplyTimer <= 0) {
          this.pendingFounderReplyTimer = -1;
          if (this.pendingFounderReplyText) {
            this.founder.dialogueCloud.showTemporaryLine(this.pendingFounderReplyText, 4.0);
            this.pendingFounderReplyText = '';
          }
        }
      }

      this.soloLineTimer -= dt;
      if (this.soloLineTimer <= 0 && this.pendingFounderReplyTimer < 0) {
        const lines = this.getSpotCopy()?.founderIdleLines ?? [];
        if (lines.length > 0) {
          this.founder.dialogueCloud.showTemporaryLine(pickLine(lines), 4.2);
        }
        this.soloLineTimer = 7.5 + Math.random() * 4.0;
      }

      this.founder.dialogueCloud.update(dt, elapsed, false, 0, true, isNight);
    }

    this.updateExtraKitchenCompanions(dt, elapsed, isNight);
    this.updatePest(dt, elapsed, isNight);
  }

  private updateKitchenDiningChat(
    dt: number,
    kitchenSeatedActors: RabbitActor[],
    playerActor?: RabbitActor,
    isPlayerSeatedAtDining = false
  ): void {
    const allCompanions: RabbitActor[] = [
      ...kitchenSeatedActors,
      ...this.extraKitchenCompanions.map((c) => c.actor),
    ];
    if (isPlayerSeatedAtDining && playerActor) {
      allCompanions.push(playerActor);
    }
    for (const m of allCompanions) {
      m.dialogueCloud.deferRandomLine(2.2);
    }

    if (this.pendingKitchenRabbitReply) {
      this.pendingKitchenRabbitReply.timer -= dt;
      if (this.pendingKitchenRabbitReply.timer <= 0) {
        const { actor, text } = this.pendingKitchenRabbitReply;
        this.pendingKitchenRabbitReply = null;
        actor.dialogueCloud.showTemporaryLine(text, 3.8);
      }
      return;
    }

    this.kitchenDiningChatTimer -= dt;
    if (this.kitchenDiningChatTimer <= 0) {
      const exchanges = t().founderIndoor.kitchenDining.exchanges;
      if (exchanges.length > 0) {
        const ex = exchanges[this.kitchenDiningChatIndex % exchanges.length];
        this.kitchenDiningChatIndex = (this.kitchenDiningChatIndex + 1) % exchanges.length;
        this.founder.dialogueCloud.showTemporaryLine(ex.founderLine, 4.0);
        const npcPool = allCompanions.filter((a) => a !== playerActor);
        const responder =
          npcPool.length > 0
            ? npcPool[this.kitchenDiningChatIndex % npcPool.length]
            : allCompanions[0];
        if (responder) {
          this.pendingKitchenRabbitReply = {
            actor: responder,
            text: ex.rabbitReply,
            timer: 2.35,
          };
        }
      }
      this.kitchenDiningChatTimer = 6.2 + Math.random() * 2.4;
    }
  }

  private updateKitchenWeirdCooking(
    dt: number,
    kitchenSeatedActors: RabbitActor[],
    playerActor?: RabbitActor,
    isPlayerSeatedAtDining = false
  ): void {
    const weirdCopy = t().founderIndoor.kitchenWeirdCook;

    // 1. 王柏然 proudly announces his bizarre experimental dishes at the stove!
    this.weirdCookAnnounceTimer -= dt;
    if (this.weirdCookAnnounceTimer <= 0) {
      const lines = weirdCopy.founderCookLines;
      if (lines.length > 0) {
        this.weirdCookDishIndex = (this.weirdCookDishIndex + 1) % lines.length;
        this.founder.dialogueCloud.showTemporaryLine(lines[this.weirdCookDishIndex], 4.4);
      }
      this.weirdCookAnnounceTimer = 6.8 + Math.random() * 2.6;
    }

    // 2. Track every seated rabbit (plus the player if seated!) cycling between tasting -> hilarious WEIRD FACE!
    const activeDiners = new Set<RabbitActor>([
      ...kitchenSeatedActors,
      ...this.extraKitchenCompanions.map((c) => c.actor),
    ]);
    if (isPlayerSeatedAtDining && playerActor) {
      activeDiners.add(playerActor);
    }

    // Clean up any rabbit that stood up from the dining table (e.g. the player!)
    for (const [actor] of this.weirdDinerStates) {
      if (!activeDiners.has(actor)) {
        actor.doll.setSweating(false);
        this.weirdDinerStates.delete(actor);
      }
    }

    let staggerIdx = 0;
    for (const actor of activeDiners) {
      actor.dialogueCloud.deferRandomLine(2.2);
      let st = this.weirdDinerStates.get(actor);
      if (!st) {
        const startStyleIdx = (staggerIdx + Math.floor(Math.random() * WEIRD_FACE_STYLES.length)) % WEIRD_FACE_STYLES.length;
        st = {
          phase: 'tasting',
          // Quick first bite so the player sees the hilarious weird faces right after walking in!
          timer: actor === playerActor ? 1.35 : 1.1 + staggerIdx * 1.15,
          style: 'none',
          styleIndex: startStyleIdx,
        };
        this.weirdDinerStates.set(actor, st);
      }
      staggerIdx++;

      st.timer -= dt;
      if (st.timer <= 0) {
        if (st.phase === 'tasting') {
          st.phase = 'weirdFace';
          st.style = WEIRD_FACE_STYLES[st.styleIndex % WEIRD_FACE_STYLES.length];
          st.styleIndex = (st.styleIndex + 1) % WEIRD_FACE_STYLES.length;
          st.timer = 6.2 + Math.random() * 2.4;
          actor.doll.setSweating(true);
          actor.dialogueCloud.showTemporaryLine(
            pickLine(weirdCopy.rabbitWeirdReactLines),
            4.2
          );
        } else {
          st.phase = 'tasting';
          st.style = 'none';
          st.timer = 2.0 + Math.random() * 1.2;
          actor.doll.setSweating(false);
        }
      }
    }
  }

  private spawnExtraKitchenCompanions(
    activeActor: RabbitActor,
    occupiedIndoorActors: RabbitActor[],
    takenSeats: Set<number>,
    minTotalDiners: number
  ): void {
    const currentDiningCount = occupiedIndoorActors.length;
    const needed = Math.max(0, minTotalDiners - currentDiningCount);
    if (needed === 0) return;

    // Always leave at least 1 seat free so the player can sit down too!
    const allSeatIndices = [1, 2, 3, 0].filter((s) => !takenSeats.has(s));
    const maxCanAdd = Math.max(0, allSeatIndices.length - 1);
    const toSpawn = Math.min(needed, maxCanAdd);
    if (toSpawn <= 0) return;

    const busySet = new Set<RabbitActor>([activeActor, ...occupiedIndoorActors]);
    const pool = shuffleInPlace([...PEST_CANDIDATE_IDS]);

    let added = 0;
    for (const id of pool) {
      if (added >= toSpawn) break;
      const cand = this.rabbits.find((r) => r.doll.config.id === id);
      if (!cand || busySet.has(cand)) continue;
      if (
        cand.isNpcDriving ||
        cand.isNpcBiking ||
        cand.isOnBus ||
        cand.isOnFerrisWheel ||
        cand.indoorRoom !== null
      ) {
        continue;
      }
      const seatIdx = allSeatIndices[added];
      const seat = this.interior.diningSeats[seatIdx];
      if (!seat) break;

      const saved: SavedPestTransform = {
        pos: cand.doll.root.position.clone(),
        rot: cand.doll.root.rotation.clone(),
        visible: cand.doll.root.visible,
      };
      cand.doll.root.visible = true;
      cand.doll.setSelected(false);
      cand.doll.root.position.set(
        seat.seatPos.x,
        seat.seatPos.y - cand.doll.getSeatedRootOffset(),
        seat.seatPos.z
      );
      cand.doll.root.rotation.set(0, seat.faceYaw, 0);

      this.extraKitchenCompanions.push({ actor: cand, seatIndex: seatIdx, saved });
      busySet.add(cand);
      added++;
    }
  }

  private cleanupExtraKitchenCompanions(): void {
    for (const c of this.extraKitchenCompanions) {
      c.actor.doll.setSweating(false);
      c.actor.doll.root.position.copy(c.saved.pos);
      c.actor.doll.root.rotation.copy(c.saved.rot);
      c.actor.doll.root.visible = c.saved.visible;
      c.actor.dialogueCloud.hideImmediately(0.2);
    }
    this.extraKitchenCompanions = [];
  }

  private updateExtraKitchenCompanions(dt: number, elapsed: number, isNight: boolean): void {
    for (const c of this.extraKitchenCompanions) {
      const wf = this.getWeirdFaceForActor(c.actor);
      c.actor.doll.updateAnimation({
        dt,
        elapsed,
        speed: 0,
        maxSpeed: 4.5,
        verticalVelocity: 0,
        isGrounded: true,
        justLanded: false,
        sitting: true,
        eating: wf === 'none',
        weirdFace: wf,
        dizzy: wf !== 'none' ? 0.18 : 0,
      });
      c.actor.dialogueCloud.update(dt, elapsed, false, 0, true, isNight);
    }
  }

  private getSpotCopy() {
    const tr = t().founderIndoor;
    if (this.spot === 'bedPhone') return tr.bedPhone;
    if (this.spot === 'treadmill') return tr.treadmill;
    if (this.spot === 'sofaTvAliens') return tr.sofaTvAliens;
    return null;
  }

  private spawnPestRabbit(activeActor: RabbitActor, occupiedIndoorActors: RabbitActor[]): void {
    const busySet = new Set<RabbitActor>([activeActor, ...occupiedIndoorActors]);
    // If 王柏然 is on the living room sofa watching Aliens, Say my name (chloe) is an extra-funny pest!
    const pool =
      this.spot === 'sofaTvAliens'
        ? ['chloe', ...PEST_CANDIDATE_IDS.filter((id) => id !== 'chloe')]
        : shuffleInPlace([...PEST_CANDIDATE_IDS]);

    let chosen: RabbitActor | null = null;
    for (const id of pool) {
      const candidate = this.rabbits.find((r) => r.doll.config.id === id);
      if (!candidate || busySet.has(candidate)) continue;
      if (candidate.isNpcDriving || candidate.isNpcBiking || candidate.isOnBus || candidate.isOnFerrisWheel) {
        continue;
      }
      chosen = candidate;
      break;
    }
    if (!chosen) return;

    this.pestActor = chosen;
    this.pestSaved = {
      pos: chosen.doll.root.position.clone(),
      rot: chosen.doll.root.rotation.clone(),
      visible: chosen.doll.root.visible,
    };

    chosen.doll.root.visible = true;
    chosen.doll.setSelected(false);
    chosen.doll.root.position.copy(this.pestBasePos);
    chosen.doll.root.rotation.set(0, this.pestFaceYaw, 0);
    this.pestActionTimer = 2.0 + Math.random() * 1.4;
    this.pestActionDuration = 0;
    this.pestHitTriggered = false;
    this.pestHopOffset = 0;
    this.pestHopVel = 0;
  }

  private cleanupPest(): void {
    if (this.pestActor && this.pestSaved) {
      this.pestActor.doll.root.position.copy(this.pestSaved.pos);
      this.pestActor.doll.root.rotation.copy(this.pestSaved.rot);
      this.pestActor.doll.root.visible = this.pestSaved.visible;
    }
    this.pestActor = null;
    this.pestSaved = null;
    this.pestActionDuration = 0;
    this.pestHopOffset = 0;
    this.pestHopVel = 0;
  }

  private updatePest(dt: number, elapsed: number, isNight: boolean): void {
    const pest = this.pestActor;
    if (!pest) return;

    // Gentle mischievous side-to-side pacing right next to 王柏然
    const sway = this.talkingToPlayer ? 0 : Math.sin(elapsed * 2.2) * 0.24;
    const isLunge = this.pestActionDuration > 0 && !this.talkingToPlayer;
    const lungeFwd = isLunge ? Math.sin((this.pestActionDuration / 0.58) * Math.PI) * 0.28 : 0;

    if (this.pestHopOffset > 0 || this.pestHopVel > 0) {
      this.pestHopVel -= 22 * dt;
      this.pestHopOffset += this.pestHopVel * dt;
      if (this.pestHopOffset <= 0) {
        this.pestHopOffset = 0;
        this.pestHopVel = 0;
      }
    }

    const fwdX = Math.sin(this.pestFaceYaw);
    const fwdZ = Math.cos(this.pestFaceYaw);
    const sideX = Math.cos(this.pestFaceYaw);
    const sideZ = -Math.sin(this.pestFaceYaw);

    pest.doll.root.position.set(
      this.pestBasePos.x + sideX * sway + fwdX * lungeFwd,
      this.pestBasePos.y + this.pestHopOffset,
      this.pestBasePos.z + sideZ * sway + fwdZ * lungeFwd
    );
    pest.doll.root.rotation.set(0, this.pestFaceYaw, 0);

    let pushing = false;

    if (!this.talkingToPlayer) {
      if (this.pestActionDuration > 0) {
        this.pestActionDuration = Math.max(0, this.pestActionDuration - dt);
        pushing = true;
        if (!this.pestHitTriggered && this.pestActionDuration <= 0.4) {
          this.pestHitTriggered = true;
          const copy = this.getSpotCopy();
          if (this.spot === 'treadmill') {
            if (this.triggerTreadmillSpeedUpTumble() && copy) {
              this.pendingFounderReplyText = pickLine(copy.founderReactLines);
              this.pendingFounderReplyTimer = 0.22;
              this.soloLineTimer = Math.max(this.soloLineTimer, 7.5);
            }
          } else {
            this.founder.triggerKickReaction();
            if (copy) {
              this.pendingFounderReplyText = pickLine(copy.founderReactLines);
              this.pendingFounderReplyTimer = 0.42;
              this.soloLineTimer = Math.max(this.soloLineTimer, 6.2);
            }
          }
        }
      } else {
        this.pestActionTimer -= dt;
        if (this.pestActionTimer <= 0 && this.treadmillFallPhase === 'none') {
          this.pestActionTimer = this.spot === 'treadmill' ? 6.8 + Math.random() * 3.0 : 5.2 + Math.random() * 3.0;
          this.pestActionDuration = 0.58;
          this.pestHitTriggered = false;
          this.pestHopVel = 3.2;
          const copy = this.getSpotCopy();
          if (copy) {
            pest.dialogueCloud.showTemporaryLine(pickLine(copy.rabbitBotherLines), 3.6);
          }
        }
      }
    }

    pest.doll.updateAnimation({
      dt,
      elapsed,
      speed: this.talkingToPlayer ? 0 : 1.1,
      maxSpeed: 3.5,
      verticalVelocity: this.pestHopVel,
      isGrounded: this.pestHopOffset <= 0.01,
      justLanded: false,
      pushing,
      expression: isLunge ? 'happy' : 'blush',
    });
    pest.dialogueCloud.update(dt, elapsed, this.talkingToPlayer, 0, true, isNight);
  }
}
