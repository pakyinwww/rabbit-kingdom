import * as THREE from 'three';
import { t } from '../i18n/translations';

export type DialogueCloudSide = 'top' | 'left' | 'right';

const CLOUD_WIDTH = 512;
const CLOUD_HEIGHT = 220;
const cloudTemplateCache = new Map<DialogueCloudSide, HTMLCanvasElement>();

/**
 * Builds and caches the static fluffy cloud silhouette (including the expensive shadowBlur)
 * once per side mode so speech updates only blit the template + draw text.
 */
function getCloudTemplate(side: DialogueCloudSide): HTMLCanvasElement {
  const cached = cloudTemplateCache.get(side);
  if (cached) return cached;

  const canvas = document.createElement('canvas');
  canvas.width = CLOUD_WIDTH;
  canvas.height = CLOUD_HEIGHT;
  const ctx = canvas.getContext('2d')!;

  const ox = side === 'right' ? 28 : side === 'left' ? -28 : 0;
  const oy = side === 'top' ? 0 : 12;

  ctx.save();
  ctx.shadowColor = 'rgba(84, 62, 46, 0.18)';
  ctx.shadowBlur = 16;
  ctx.shadowOffsetY = 6;

  if (side === 'right') {
    ctx.fillStyle = 'rgba(255, 253, 248, 0.98)';
    ctx.beginPath();
    ctx.moveTo(96, 86 + oy);
    ctx.lineTo(14, 108 + oy);
    ctx.lineTo(96, 130 + oy);
    ctx.closePath();
    ctx.fill();
  } else if (side === 'left') {
    ctx.fillStyle = 'rgba(255, 253, 248, 0.98)';
    ctx.beginPath();
    ctx.moveTo(CLOUD_WIDTH - 96, 86 + oy);
    ctx.lineTo(CLOUD_WIDTH - 14, 108 + oy);
    ctx.lineTo(CLOUD_WIDTH - 96, 130 + oy);
    ctx.closePath();
    ctx.fill();
  }

  ctx.fillStyle = 'rgba(255, 253, 248, 0.96)';
  ctx.beginPath();
  ctx.arc(105 + ox, 96 + oy, 46, 0, Math.PI * 2);
  ctx.arc(168 + ox, 66 + oy, 52, 0, Math.PI * 2);
  ctx.arc(256 + ox, 58 + oy, 56, 0, Math.PI * 2);
  ctx.arc(344 + ox, 66 + oy, 52, 0, Math.PI * 2);
  ctx.arc(407 + ox, 96 + oy, 46, 0, Math.PI * 2);
  ctx.arc(364 + ox, 128 + oy, 42, 0, Math.PI * 2);
  ctx.arc(256 + ox, 134 + oy, 46, 0, Math.PI * 2);
  ctx.arc(148 + ox, 128 + oy, 42, 0, Math.PI * 2);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  ctx.save();
  ctx.fillStyle = 'rgba(255, 253, 248, 0.98)';
  ctx.beginPath();
  ctx.roundRect(74 + ox, 52 + oy, 364, 96, 48);
  ctx.fill();

  if (side === 'top') {
    ctx.shadowColor = 'rgba(84, 62, 46, 0.14)';
    ctx.shadowBlur = 8;
    ctx.shadowOffsetY = 3;
    ctx.fillStyle = 'rgba(255, 253, 248, 0.96)';
    ctx.beginPath();
    ctx.arc(246, 178, 13, 0, Math.PI * 2);
    ctx.fill();

    ctx.beginPath();
    ctx.arc(234, 202, 7.5, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  cloudTemplateCache.set(side, canvas);
  return canvas;
}

const CLOUD_FONT_FAMILY =
  '"Nunito", "PingFang TC", "Microsoft JhengHei", "Segoe UI", sans-serif';
const CJK_BREAK_PUNCT = new Set(['，', '！', '？', '～', '、', '。', '…', '⋯', '—', '：', '；', ',', '!', '?']);

function splitCloudTwoLines(text: string): [string, string] {
  const trimmed = text.trim();
  const words = trimmed.split(' ').filter((w) => w.length > 0);
  // Space-separated text (e.g. English): pick the word boundary closest to the middle
  if (words.length >= 4) {
    const targetLen = trimmed.length / 2;
    let bestSplit = Math.ceil(words.length / 2);
    let bestDiff = Infinity;
    let accLen = 0;
    for (let i = 0; i < words.length - 1; i++) {
      accLen += words[i].length + (i > 0 ? 1 : 0);
      const diff = Math.abs(accLen - targetLen);
      if (diff < bestDiff) {
        bestDiff = diff;
        bestSplit = i + 1;
      }
    }
    return [words.slice(0, bestSplit).join(' '), words.slice(bestSplit).join(' ')];
  }

  // CJK / Cantonese text (few or no spaces): split safely by Unicode codepoints near natural punctuation or midpoint
  const chars = Array.from(trimmed);
  if (chars.length <= 2) return [trimmed, ''];
  const mid = Math.ceil(chars.length / 2);
  const minIdx = Math.max(3, Math.floor(chars.length * 0.34));
  const maxIdx = Math.min(chars.length - 3, Math.ceil(chars.length * 0.68));

  let bestIdx = -1;
  let bestDist = Infinity;
  for (let i = minIdx; i <= maxIdx; i++) {
    const prev = chars[i - 1];
    if (CJK_BREAK_PUNCT.has(prev) || prev === ' ') {
      const dist = Math.abs(i - mid);
      if (dist < bestDist) {
        bestDist = dist;
        bestIdx = i;
      }
    }
  }
  const splitAt = bestIdx > 0 ? bestIdx : mid;
  return [chars.slice(0, splitAt).join('').trim(), chars.slice(splitAt).join('').trim()];
}

/**
 * Redraws text onto an existing reusable cloud canvas + CanvasTexture (zero allocations).
 */
function paintCloudCanvas(
  ctx: CanvasRenderingContext2D,
  texture: THREE.CanvasTexture,
  text: string,
  accentHex: string,
  side: DialogueCloudSide = 'top'
): void {
  const ox = side === 'right' ? 28 : side === 'left' ? -28 : 0;
  const oy = side === 'top' ? 0 : 12;

  ctx.clearRect(0, 0, CLOUD_WIDTH, CLOUD_HEIGHT);
  ctx.drawImage(getCloudTemplate(side), 0, 0);

  // Tiny decorative pastel dot accent on left of text
  ctx.fillStyle = accentHex;
  ctx.beginPath();
  ctx.arc(96 + ox, 100 + oy, 6.5, 0, Math.PI * 2);
  ctx.fill();

  // Cozy readable storybook text (automatically wraps long Cantonese & English lines onto 2 balanced lines!)
  ctx.fillStyle = '#4b3a32';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const textX = CLOUD_WIDTH / 2 + 6 + ox;
  ctx.font = `800 26px ${CLOUD_FONT_FAMILY}`;
  const singleWidth = ctx.measureText(text).width;
  if (singleWidth <= 324) {
    ctx.font = `800 28px ${CLOUD_FONT_FAMILY}`;
    ctx.fillText(text, textX, 101 + oy, 318);
  } else {
    const [line1, line2] = splitCloudTwoLines(text);
    if (line2.length === 0) {
      ctx.font = `800 22px ${CLOUD_FONT_FAMILY}`;
      ctx.fillText(line1, textX, 101 + oy, 326);
    } else {
      ctx.font = `800 21px ${CLOUD_FONT_FAMILY}`;
      const maxLineW = Math.max(ctx.measureText(line1).width, ctx.measureText(line2).width);
      if (maxLineW > 346) {
        ctx.font = `800 18.5px ${CLOUD_FONT_FAMILY}`;
      }
      ctx.fillText(line1, textX, 85 + oy, 326);
      ctx.fillText(line2, textX, 116 + oy, 326);
    }
  }

  texture.needsUpdate = true;
}

const CLOUD_SHOW_DISTANCE = 18;
const CLOUD_HIDE_DISTANCE = 20;

/**
 * Floating dialogue cloud sprite attached above a non-controlled rabbit doll.
 */
export class DialogueCloud {
  public readonly sprite: THREE.Sprite;
  private readonly material: THREE.SpriteMaterial;
  private readonly canvas: HTMLCanvasElement;
  private readonly ctx: CanvasRenderingContext2D;
  private readonly texture: THREE.CanvasTexture;
  private readonly rabbitId: string;
  private readonly accentHex: string;
  private readonly dollScale: number;
  private readonly baseY: number;

  private lineIndex = 0;
  private lineQueue: number[] = [];
  private lastPoolKey = '';
  private currentText = '';
  private displaySeq = 1;
  private lastLoggedSeq = 0;
  private visiblePhase = true;
  private phaseTimer: number;
  private currentScale = 0;
  private greetedNearby = false;
  private inHearingRange = true;
  private inPhotoMode = false;
  private isNight = false;
  private sideMode: DialogueCloudSide = 'top';
  private verticalOffset = 0;
  private lyingDownGetter: (() => boolean) | null = null;
  private lyingBlend = 0;
  private suppressedFor2dHud = false;
  private autoChatter = true;
  private isTemporaryLine = false;
  private suppressProximityGreetTimer = 0;

  constructor(rabbitId: string, accentHex: string, scale = 1, seed = 1) {
    this.rabbitId = rabbitId;
    this.accentHex = accentHex;
    this.dollScale = scale;
    this.baseY = 2.62 * scale;
    const lines = this.getLines();
    this.lineIndex = Math.floor(Math.random() * lines.length);

    // Stagger initial visibility so some rabbits are chatting right away
    this.visiblePhase = seed % 2 === 0;
    this.phaseTimer = this.visiblePhase ? 3.5 + (seed % 3) * 1.4 : 1.5 + (seed % 3) * 1.2;

    this.currentText = lines[this.lineIndex] ?? '';
    this.canvas = document.createElement('canvas');
    this.canvas.width = CLOUD_WIDTH;
    this.canvas.height = CLOUD_HEIGHT;
    this.ctx = this.canvas.getContext('2d')!;
    this.texture = new THREE.CanvasTexture(this.canvas);
    this.texture.colorSpace = THREE.SRGBColorSpace;
    paintCloudCanvas(this.ctx, this.texture, this.currentText, this.accentHex, this.sideMode);
    this.material = new THREE.SpriteMaterial({
      map: this.texture,
      transparent: true,
      opacity: 0,
      depthWrite: false,
    });

    this.sprite = new THREE.Sprite(this.material);
    this.sprite.position.set(0, this.baseY, 0);
    this.sprite.scale.set(0.001, 0.001, 1);
    this.sprite.visible = false;
    this.sprite.renderOrder = 10;
    // Prevent raycasting clicks on the dialogue cloud from intercepting clicks awkwardly
    this.sprite.raycast = () => {};
  }

  private getLines(): string[] {
    const tr = t();
    if (this.inPhotoMode) {
      return tr.photo.rabbitPoseLines[this.rabbitId] ?? tr.photo.poseLines;
    }
    if (this.isNight) {
      const nightLines = tr.nightRabbitLines[this.rabbitId];
      if (nightLines && nightLines.length > 0) {
        return nightLines;
      }
    }
    return tr.rabbitLines[this.rabbitId] ?? tr.defaultLines;
  }

  /**
   * Switches between normal overhead `'top'` placement and cinematic side placement
   * (`'left'` / `'right'`) with a pointer arrow pointing directly at the rabbit/dog so
   * close-up movie cameras never crop the cloud!
   */
  public setSideMode(mode: DialogueCloudSide): void {
    if (this.sideMode === mode) return;
    this.sideMode = mode;
    if (mode === 'right') {
      this.sprite.center.set(-0.22, 0.5);
    } else if (mode === 'left') {
      this.sprite.center.set(1.22, 0.5);
    } else {
      this.sprite.center.set(0.5, 0.5);
    }
    if (this.currentText.length > 0) {
      paintCloudCanvas(this.ctx, this.texture, this.currentText, this.accentHex, this.sideMode);
    }
  }

  private setText(text: string, bumpSeq = true): void {
    this.currentText = text;
    if (bumpSeq) {
      this.displaySeq++;
    }
    paintCloudCanvas(this.ctx, this.texture, text, this.accentHex, this.sideMode);
  }

  /**
   * Temporarily hides the 3D sprite when a 2D HUD bubble is rendering this cloud
   * (e.g. close-up balloon auto-camera), while keeping logical visibility and text intact.
   */
  public setSuppressedFor2dHud(suppressed: boolean): void {
    if (this.suppressedFor2dHud === suppressed) return;
    this.suppressedFor2dHud = suppressed;
    if (suppressed) {
      this.sprite.visible = false;
    } else if (this.currentScale >= 0.02 && this.inHearingRange) {
      this.sprite.visible = true;
    }
  }

  /** Returns the currently active dialogue line text. */
  public getCurrentText(): string {
    return this.currentText;
  }

  /** True when the cloud is actively visible on the rabbit (not faded/hidden). */
  public isVisiblyShowing(): boolean {
    return (
      this.inHearingRange &&
      (this.sprite.visible || this.suppressedFor2dHud) &&
      this.visiblePhase &&
      this.currentScale > 0.25 &&
      this.material.opacity > 0.25 &&
      this.currentText.length > 0
    );
  }

  /**
   * Returns the current line text once per displayed cloud instance, or null if
   * this cloud appearance has already been recorded.
   */
  public consumeUnloggedLine(): string | null {
    if (this.lastLoggedSeq === this.displaySeq || this.currentText.length === 0) {
      return null;
    }
    this.lastLoggedSeq = this.displaySeq;
    return this.currentText;
  }

  private setNextLine(): void {
    const lines = this.getLines();
    const poolKey = `${this.inPhotoMode ? 'p' : this.isNight ? 'n' : 'd'}:${lines.length}`;
    if (poolKey !== this.lastPoolKey || this.lineQueue.length === 0) {
      this.lastPoolKey = poolKey;
      const bag = Array.from({ length: lines.length }, (_, i) => i);
      for (let i = bag.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [bag[i], bag[j]] = [bag[j], bag[i]];
      }
      if (bag.length > 1 && bag[0] === this.lineIndex) {
        const swapIdx = 1 + Math.floor(Math.random() * (bag.length - 1));
        [bag[0], bag[swapIdx]] = [bag[swapIdx], bag[0]];
      }
      this.lineQueue = bag;
    }
    this.lineIndex = this.lineQueue.shift() ?? 0;
    this.isTemporaryLine = false;
    this.setText(lines[this.lineIndex]);
  }

  /** Re-renders the dialogue cloud immediately when the UI language changes. */
  public refreshLocale(): void {
    if (!this.autoChatter || this.isTemporaryLine) return;
    const lines = this.getLines();
    this.setText(lines[this.lineIndex % lines.length], false);
  }

  /**
   * Enables or disables automatic random idle lines and proximity greetings.
   * When disabled, the cloud only displays lines pushed via `showTemporaryLine` / `showScreamLine`
   * and fades out once their timer expires.
   */
  public setAutoChatter(enabled: boolean): void {
    this.autoChatter = enabled;
    if (!enabled && !this.visiblePhase) {
      this.currentText = '';
      this.phaseTimer = 0;
    }
  }

  /** Immediately pops up a custom line (e.g. during a hug or playful plushie fight). */
  public showTemporaryLine(text: string, duration = 3.8): void {
    this.isTemporaryLine = true;
    this.setText(text, true);
    this.visiblePhase = true;
    this.phaseTimer = duration;
  }

  /** Immediately pops up a startled line using the regular cozy cloud & font style. */
  public showScreamLine(text: string, duration = 4.2): void {
    this.isTemporaryLine = true;
    this.setText(text, true);
    this.visiblePhase = true;
    this.phaseTimer = duration;
    this.currentScale = Math.max(this.currentScale, 0.72);
  }

  /** Immediately hides the dialogue cloud and keeps it quiet for `quietDuration` seconds. */
  public hideImmediately(quietDuration = 5.0): void {
    this.visiblePhase = false;
    this.isTemporaryLine = false;
    this.phaseTimer = quietDuration;
    this.currentScale = 0;
    this.sprite.visible = false;
    this.material.opacity = 0;
  }

  /**
   * Keeps the cloud from spontaneously popping up a random solo idle line while this rabbit
   * is in a scripted event or seated conversation (without cutting off an already-visible scripted line).
   * When `clearAmbient` is true, any lingering non-scripted ambient line fades out immediately.
   */
  public deferRandomLine(minQuietSeconds = 2.0, clearAmbient = false): void {
    this.suppressProximityGreetTimer = Math.max(this.suppressProximityGreetTimer, minQuietSeconds);
    if (clearAmbient && this.visiblePhase && !this.isTemporaryLine) {
      this.visiblePhase = false;
    }
    if (!this.visiblePhase) {
      this.phaseTimer = Math.max(this.phaseTimer, minQuietSeconds);
    }
  }

  /**
   * Updates visibility, pop-in/out animation, gentle float, and proximity greetings.
   * When `isPlayerControlled` is true, the cloud smoothly hides.
   * Set `ignoreHearingRange` to keep scripted event clouds visible beyond the normal 18m gate
   * without switching the random pool to `photoMode` pose lines.
   */
  public update(
    dt: number,
    elapsed: number,
    isPlayerControlled: boolean,
    distanceToPlayer: number,
    photoMode = false,
    isNight = false,
    ignoreHearingRange = false
  ): void {
    this.inPhotoMode = photoMode;
    if (isNight !== this.isNight) {
      this.isNight = isNight;
      if (this.autoChatter) {
        const hasNightLines = (t().nightRabbitLines[this.rabbitId]?.length ?? 0) > 0;
        if (hasNightLines && !photoMode) {
          this.lineQueue = [];
          const nightLines = this.getLines();
          this.lineIndex = Math.floor(Math.random() * nightLines.length);
          if (this.visiblePhase && !this.isTemporaryLine && this.suppressProximityGreetTimer <= 0) {
            this.setText(nightLines[this.lineIndex]);
            this.phaseTimer = Math.max(this.phaseTimer, 4.0);
          } else if (!this.visiblePhase) {
            this.greetedNearby = false;
          }
        }
      }
    }
    if (isPlayerControlled) {
      this.greetedNearby = false;
      this.currentScale = THREE.MathUtils.lerp(this.currentScale, 0, 1 - Math.exp(-14 * dt));
      if (this.currentScale < 0.02) {
        this.sprite.visible = false;
        this.material.opacity = 0;
      } else {
        this.applyTransform(elapsed, dt);
      }
      return;
    }

    // Distance gate with hysteresis so distant rabbits stay uncluttered and skip off-range redraws
    if (photoMode || ignoreHearingRange) {
      this.inHearingRange = true;
    } else if (this.inHearingRange && distanceToPlayer > CLOUD_HIDE_DISTANCE) {
      this.inHearingRange = false;
    } else if (!this.inHearingRange && distanceToPlayer <= CLOUD_SHOW_DISTANCE) {
      this.inHearingRange = true;
    }

    if (!this.inHearingRange) {
      this.greetedNearby = false;
      this.phaseTimer -= dt;
      if (this.phaseTimer <= 0) {
        this.visiblePhase = false;
        this.isTemporaryLine = false;
        this.phaseTimer = 0.8;
      }
      this.currentScale = THREE.MathUtils.lerp(this.currentScale, 0, 1 - Math.exp(-10 * dt));
      if (this.currentScale < 0.02) {
        this.sprite.visible = false;
        this.material.opacity = 0;
      } else {
        this.applyTransform(elapsed, dt);
      }
      return;
    }

    if (this.suppressProximityGreetTimer > 0) {
      this.suppressProximityGreetTimer = Math.max(0, this.suppressProximityGreetTimer - dt);
    }

    if (this.autoChatter) {
      // If the player walks close, immediately pop up a friendly dialogue cloud (unless suppressed by event/group chatter)
      if (this.suppressProximityGreetTimer <= 0 && distanceToPlayer < 4.5 && !this.greetedNearby) {
        this.greetedNearby = true;
        if (!this.visiblePhase) {
          this.setNextLine();
          this.visiblePhase = true;
        }
        this.phaseTimer = 5.0;
      } else if (distanceToPlayer > 6.5) {
        this.greetedNearby = false;
      }

      this.phaseTimer -= dt;
      if (this.phaseTimer <= 0) {
        this.visiblePhase = !this.visiblePhase;
        if (this.visiblePhase) {
          this.setNextLine();
          this.phaseTimer = 4.2 + Math.random() * 2.6;
        } else {
          this.isTemporaryLine = false;
          this.phaseTimer = 2.6 + Math.random() * 3.4;
        }
      }
    } else if (this.visiblePhase) {
      this.phaseTimer -= dt;
      if (this.phaseTimer <= 0) {
        this.visiblePhase = false;
        this.isTemporaryLine = false;
        this.phaseTimer = 0;
      }
    }

    const targetScale = this.visiblePhase ? 1 : 0;
    this.currentScale = THREE.MathUtils.lerp(
      this.currentScale,
      targetScale,
      1 - Math.exp(-9 * dt)
    );

    if (this.currentScale < 0.02) {
      this.sprite.visible = false;
      this.material.opacity = 0;
    } else {
      this.sprite.visible = !this.suppressedFor2dHud;
      this.applyTransform(elapsed);
    }
  }

  public setVerticalOffset(offset: number): void {
    this.verticalOffset = offset;
  }

  public bindLyingDownGetter(getter: () => boolean): void {
    this.lyingDownGetter = getter;
  }

  private applyTransform(elapsed: number, dt = 0.016): void {
    const aspect = 512 / 220;
    const baseHeight = this.sideMode === 'top' ? 0.92 : 0.84;
    const s = this.currentScale;
    this.sprite.scale.set(baseHeight * aspect * s, baseHeight * s, 1);

    const targetLying = this.lyingDownGetter?.() ? 1 : 0;
    this.lyingBlend = THREE.MathUtils.lerp(this.lyingBlend, targetLying, 1 - Math.exp(-10 * dt));

    const standingY = (this.sideMode === 'top' ? this.baseY : this.baseY * 0.52) + this.verticalOffset;
    // When lying flat (sleeping in bed/bench/yard), keep the cloud comfortably low & centered over the head!
    const lyingY = 0.78 + 0.34 * this.dollScale + this.verticalOffset;
    const yBase = THREE.MathUtils.lerp(standingY, lyingY, this.lyingBlend);
    this.sprite.position.x = 0;
    this.sprite.position.y = yBase + Math.sin(elapsed * 2.4 + this.lineIndex) * 0.05;
    this.sprite.position.z = THREE.MathUtils.lerp(0, -1.15 * this.dollScale, this.lyingBlend);
    this.material.opacity = THREE.MathUtils.clamp(s * 1.15, 0, 1);
  }
}
