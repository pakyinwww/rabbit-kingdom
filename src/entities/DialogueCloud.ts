import * as THREE from 'three';
import { t } from '../i18n/translations';

/**
 * Draws a fluffy storybook dialogue cloud onto a high-DPI canvas and returns a CanvasTexture.
 */
function renderCloudTexture(text: string, accentHex: string): THREE.CanvasTexture {
  const width = 512;
  const height = 220;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d')!;

  ctx.clearRect(0, 0, width, height);

  // Soft drop shadow
  ctx.save();
  ctx.shadowColor = 'rgba(84, 62, 46, 0.18)';
  ctx.shadowBlur = 16;
  ctx.shadowOffsetY = 6;

  // Fluffy cloud silhouette built from overlapping soft circles + rounded center
  const drawCloudPath = () => {
    ctx.beginPath();
    ctx.arc(105, 96, 46, 0, Math.PI * 2);
    ctx.arc(168, 66, 52, 0, Math.PI * 2);
    ctx.arc(256, 58, 56, 0, Math.PI * 2);
    ctx.arc(344, 66, 52, 0, Math.PI * 2);
    ctx.arc(407, 96, 46, 0, Math.PI * 2);
    ctx.arc(364, 128, 42, 0, Math.PI * 2);
    ctx.arc(256, 134, 46, 0, Math.PI * 2);
    ctx.arc(148, 128, 42, 0, Math.PI * 2);
    ctx.closePath();
  };

  // Warm cream cloud fill
  ctx.fillStyle = 'rgba(255, 253, 248, 0.96)';
  drawCloudPath();
  ctx.fill();
  ctx.restore();

  // Subtle pastel outline circles (drawn around outer rim via stroke on a clean rounded pill inside)
  ctx.save();
  ctx.fillStyle = 'rgba(255, 253, 248, 0.98)';
  ctx.beginPath();
  ctx.roundRect(74, 52, 364, 96, 48);
  ctx.fill();

  // Little trailing cloud/thought puffs pointing down to the rabbit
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
  ctx.restore();

  // Tiny decorative pastel dot accent on left of text
  ctx.save();
  ctx.fillStyle = accentHex;
  ctx.beginPath();
  ctx.arc(96, 100, 6.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Cozy readable storybook text (automatically wraps long chants onto 2 crisp lines!)
  ctx.save();
  ctx.fillStyle = '#4b3a32';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  if (text.length > 26) {
    ctx.font = '800 18px "Nunito", "PingFang TC", "Microsoft JhengHei", "Segoe UI", sans-serif';
    const words = text.split(' ');
    const mid = Math.ceil(words.length / 2);
    const line1 = words.slice(0, mid).join(' ');
    const line2 = words.slice(mid).join(' ');
    ctx.fillText(line1, width / 2 + 6, 86, 338);
    ctx.fillText(line2, width / 2 + 6, 114, 338);
  } else {
    ctx.font = '800 28px "Nunito", "PingFang TC", "Microsoft JhengHei", "Segoe UI", sans-serif';
    ctx.fillText(text, width / 2 + 6, 101, 330);
  }
  ctx.restore();

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.needsUpdate = true;
  return texture;
}

const CLOUD_SHOW_DISTANCE = 18;
const CLOUD_HIDE_DISTANCE = 20;

/**
 * Floating dialogue cloud sprite attached above a non-controlled rabbit doll.
 */
export class DialogueCloud {
  public readonly sprite: THREE.Sprite;
  private readonly material: THREE.SpriteMaterial;
  private readonly rabbitId: string;
  private readonly accentHex: string;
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

  constructor(rabbitId: string, accentHex: string, scale = 1, seed = 1) {
    this.rabbitId = rabbitId;
    this.accentHex = accentHex;
    this.baseY = 2.62 * scale;
    const lines = this.getLines();
    this.lineIndex = Math.floor(Math.random() * lines.length);

    // Stagger initial visibility so some rabbits are chatting right away
    this.visiblePhase = seed % 2 === 0;
    this.phaseTimer = this.visiblePhase ? 3.5 + (seed % 3) * 1.4 : 1.5 + (seed % 3) * 1.2;

    this.currentText = lines[this.lineIndex] ?? '';
    const initialTex = renderCloudTexture(this.currentText, this.accentHex);
    this.material = new THREE.SpriteMaterial({
      map: initialTex,
      transparent: true,
      opacity: 0,
      depthWrite: false,
    });

    this.sprite = new THREE.Sprite(this.material);
    this.sprite.position.set(0, this.baseY, 0);
    this.sprite.scale.set(0.001, 0.001, 1);
    this.sprite.visible = false;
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

  private setText(text: string, bumpSeq = true): void {
    this.currentText = text;
    if (bumpSeq) {
      this.displaySeq++;
    }
    const oldMap = this.material.map;
    this.material.map = renderCloudTexture(text, this.accentHex);
    this.material.needsUpdate = true;
    oldMap?.dispose();
  }

  /** True when the cloud is actively visible on the rabbit (not faded/hidden). */
  public isVisiblyShowing(): boolean {
    return (
      this.inHearingRange &&
      this.sprite.visible &&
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
    this.setText(lines[this.lineIndex]);
  }

  /** Re-renders the dialogue cloud immediately when the UI language changes. */
  public refreshLocale(): void {
    const lines = this.getLines();
    this.setText(lines[this.lineIndex % lines.length], false);
  }

  /** Immediately pops up a custom line (e.g. during a hug or playful plushie fight). */
  public showTemporaryLine(text: string, duration = 3.8): void {
    this.setText(text);
    this.visiblePhase = true;
    this.phaseTimer = duration;
  }

  /** Immediately hides the dialogue cloud and keeps it quiet for `quietDuration` seconds. */
  public hideImmediately(quietDuration = 5.0): void {
    this.visiblePhase = false;
    this.phaseTimer = quietDuration;
    this.currentScale = 0;
    this.sprite.visible = false;
    this.material.opacity = 0;
  }

  /**
   * Updates visibility, pop-in/out animation, gentle float, and proximity greetings.
   * When `isPlayerControlled` is true, the cloud smoothly hides.
   */
  public update(
    dt: number,
    elapsed: number,
    isPlayerControlled: boolean,
    distanceToPlayer: number,
    photoMode = false,
    isNight = false
  ): void {
    this.inPhotoMode = photoMode;
    if (isNight !== this.isNight) {
      this.isNight = isNight;
      const hasNightLines = (t().nightRabbitLines[this.rabbitId]?.length ?? 0) > 0;
      if (hasNightLines && !photoMode) {
        this.lineQueue = [];
        const nightLines = this.getLines();
        this.lineIndex = Math.floor(Math.random() * nightLines.length);
        if (this.visiblePhase) {
          this.setText(nightLines[this.lineIndex]);
          this.phaseTimer = Math.max(this.phaseTimer, 4.0);
        } else {
          this.greetedNearby = false;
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
        this.applyTransform(elapsed);
      }
      return;
    }

    // Distance gate with hysteresis so distant rabbits stay uncluttered and skip off-range redraws
    if (photoMode) {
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
        this.phaseTimer = 0.8;
      }
      this.currentScale = THREE.MathUtils.lerp(this.currentScale, 0, 1 - Math.exp(-10 * dt));
      if (this.currentScale < 0.02) {
        this.sprite.visible = false;
        this.material.opacity = 0;
      } else {
        this.applyTransform(elapsed);
      }
      return;
    }

    // If the player walks close, immediately pop up a friendly dialogue cloud
    if (distanceToPlayer < 4.5 && !this.greetedNearby) {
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
        this.phaseTimer = 2.6 + Math.random() * 3.4;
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
      this.sprite.visible = true;
      this.applyTransform(elapsed);
    }
  }

  private applyTransform(elapsed: number): void {
    const aspect = 512 / 220;
    const baseHeight = 0.92;
    const s = this.currentScale;
    this.sprite.scale.set(baseHeight * aspect * s, baseHeight * s, 1);
    this.sprite.position.y = this.baseY + Math.sin(elapsed * 2.4 + this.lineIndex) * 0.07;
    this.material.opacity = THREE.MathUtils.clamp(s * 1.15, 0, 1);
  }
}
