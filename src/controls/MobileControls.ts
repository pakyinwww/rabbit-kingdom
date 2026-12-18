export type MobileControlMode = 'foot' | 'indoor' | 'car' | 'bike' | 'bus';

export interface MobileControlLabels {
  hop: string;
  honk: string;
  bell: string;
  sprint: string;
  boost: string;
  fly: string;
  kungfu: string;
  shove: string;
}

export interface MobileControlCallbacks {
  onHopOrHonk: () => void;
  onToggleHelicopter: () => void;
  onKungFu: () => void;
  onShove: () => void;
}

/**
 * Touch-native virtual analog joystick & pastel action pad for mobile / tablet play.
 * Uses Pointer Events with pointer capture so multi-touch (move + jump + camera orbit) works seamlessly.
 */
export class MobileControls {
  public moveX = 0; // -1 (left) to +1 (right)
  public moveY = 0; // -1 (down/reverse) to +1 (up/forward)
  public sprinting = false;
  public holdingJump = false;

  private readonly rootEl: HTMLElement;
  private readonly joyBaseEl: HTMLElement;
  private readonly joyKnobEl: HTMLElement;
  private readonly hopBtn: HTMLButtonElement;
  private readonly hopIconEl: HTMLElement;
  private readonly hopLabelEl: HTMLElement;
  private readonly sprintBtn: HTMLButtonElement;
  private readonly sprintLabelEl: HTMLElement;
  private readonly flyBtn: HTMLButtonElement;
  private readonly flyLabelEl: HTMLElement;
  private readonly kungfuBtn: HTMLButtonElement;
  private readonly kungfuLabelEl: HTMLElement;
  private readonly shoveBtn: HTMLButtonElement;
  private readonly shoveLabelEl: HTMLElement;

  private joyPointerId: number | null = null;
  private joyCenterX = 0;
  private joyCenterY = 0;
  private joyMaxRadius = 40;

  private hopPointerId: number | null = null;
  private sprintPointerId: number | null = null;
  private mode: MobileControlMode = 'foot';
  private labels: MobileControlLabels = {
    hop: '跳',
    honk: '響咹',
    bell: '響鈴',
    sprint: '衝刺',
    boost: '加速',
    fly: '飛行',
    kungfu: '功夫',
    shove: '推推',
  };

  constructor(private readonly callbacks: MobileControlCallbacks) {
    this.rootEl = document.getElementById('mobile-controls') as HTMLElement;
    this.joyBaseEl = document.getElementById('mobile-joystick') as HTMLElement;
    this.joyKnobEl = document.getElementById('mobile-joystick-knob') as HTMLElement;
    this.hopBtn = document.getElementById('mobile-btn-hop') as HTMLButtonElement;
    this.hopIconEl = this.hopBtn.querySelector('.m-btn-icon') as HTMLElement;
    this.hopLabelEl = this.hopBtn.querySelector('.m-btn-label') as HTMLElement;
    this.sprintBtn = document.getElementById('mobile-btn-sprint') as HTMLButtonElement;
    this.sprintLabelEl = this.sprintBtn.querySelector('.m-btn-label') as HTMLElement;
    this.flyBtn = document.getElementById('mobile-btn-fly') as HTMLButtonElement;
    this.flyLabelEl = this.flyBtn.querySelector('.m-btn-label') as HTMLElement;
    this.kungfuBtn = document.getElementById('mobile-btn-kungfu') as HTMLButtonElement;
    this.kungfuLabelEl = this.kungfuBtn.querySelector('.m-btn-label') as HTMLElement;
    this.shoveBtn = document.getElementById('mobile-btn-shove') as HTMLButtonElement;
    this.shoveLabelEl = this.shoveBtn.querySelector('.m-btn-label') as HTMLElement;

    this.bindJoystick();
    this.bindButtons();
    window.addEventListener('blur', this.resetAll);
  }

  public setLabels(labels: MobileControlLabels): void {
    this.labels = labels;
    this.flyLabelEl.textContent = labels.fly;
    this.kungfuLabelEl.textContent = labels.kungfu;
    this.shoveLabelEl.textContent = labels.shove;
    this.refreshModeUI();
  }

  public setMode(mode: MobileControlMode, heliActive = false): void {
    const modeChanged = this.mode !== mode;
    this.mode = mode;
    this.flyBtn.classList.toggle('active', heliActive && mode === 'foot');
    if (modeChanged) {
      this.refreshModeUI();
    }
  }

  private refreshModeUI(): void {
    const onVehicle = this.mode === 'car' || this.mode === 'bike' || this.mode === 'bus';
    const isFoot = this.mode === 'foot';

    if (this.mode === 'bike') {
      this.hopIconEl.textContent = '🔔';
      this.hopLabelEl.textContent = this.labels.bell;
    } else if (this.mode === 'car' || this.mode === 'bus') {
      this.hopIconEl.textContent = '📣';
      this.hopLabelEl.textContent = this.labels.honk;
    } else {
      this.hopIconEl.textContent = '⬆️';
      this.hopLabelEl.textContent = this.labels.hop;
    }

    this.sprintLabelEl.textContent = onVehicle ? this.labels.boost : this.labels.sprint;
    this.flyBtn.classList.toggle('m-hidden', !isFoot);
    this.kungfuBtn.classList.toggle('m-hidden', !isFoot);
    this.shoveBtn.classList.toggle('m-hidden', !isFoot);
  }

  private suppressed = false;

  public setVisible(visible: boolean): void {
    this.rootEl.classList.toggle('force-visible', visible);
  }

  public setSuppressed(suppressed: boolean): boolean {
    if (this.suppressed === suppressed) return false;
    this.suppressed = suppressed;
    this.rootEl.classList.toggle('is-hidden', suppressed);
    if (suppressed) {
      this.resetAll();
    }
    return true;
  }

  private readonly resetAll = (): void => {
    this.joyPointerId = null;
    this.hopPointerId = null;
    this.sprintPointerId = null;
    this.moveX = 0;
    this.moveY = 0;
    this.sprinting = false;
    this.holdingJump = false;
    this.joyKnobEl.style.transform = 'translate(-50%, -50%)';
    this.joyBaseEl.classList.remove('active');
    this.hopBtn.classList.remove('pressed');
    this.sprintBtn.classList.remove('pressed');
  };

  private bindJoystick(): void {
    this.joyBaseEl.addEventListener('pointerdown', (e) => {
      if (this.joyPointerId !== null) return;
      e.preventDefault();
      e.stopPropagation();
      this.joyPointerId = e.pointerId;
      this.joyBaseEl.setPointerCapture(e.pointerId);
      const rect = this.joyBaseEl.getBoundingClientRect();
      this.joyCenterX = rect.left + rect.width / 2;
      this.joyCenterY = rect.top + rect.height / 2;
      this.joyMaxRadius = Math.max(28, rect.width * 0.36);
      this.joyBaseEl.classList.add('active');
      this.updateJoystickFromPoint(e.clientX, e.clientY);
    });

    this.joyBaseEl.addEventListener('pointermove', (e) => {
      if (e.pointerId !== this.joyPointerId) return;
      e.preventDefault();
      e.stopPropagation();
      this.updateJoystickFromPoint(e.clientX, e.clientY);
    });

    const releaseJoy = (e: PointerEvent): void => {
      if (e.pointerId !== this.joyPointerId) return;
      e.stopPropagation();
      this.joyPointerId = null;
      this.moveX = 0;
      this.moveY = 0;
      this.joyKnobEl.style.transform = 'translate(-50%, -50%)';
      this.joyBaseEl.classList.remove('active');
    };

    this.joyBaseEl.addEventListener('pointerup', releaseJoy);
    this.joyBaseEl.addEventListener('pointercancel', releaseJoy);
  }

  private updateJoystickFromPoint(clientX: number, clientY: number): void {
    const dx = clientX - this.joyCenterX;
    const dy = clientY - this.joyCenterY;
    const dist = Math.hypot(dx, dy);
    const clamped = Math.min(dist, this.joyMaxRadius);
    const angle = Math.atan2(dy, dx);
    const knobX = Math.cos(angle) * clamped;
    const knobY = Math.sin(angle) * clamped;

    this.joyKnobEl.style.transform = `translate(calc(-50% + ${knobX.toFixed(1)}px), calc(-50% + ${knobY.toFixed(1)}px))`;

    const norm = clamped / this.joyMaxRadius;
    if (norm < 0.08) {
      this.moveX = 0;
      this.moveY = 0;
    } else {
      this.moveX = knobX / this.joyMaxRadius;
      // Screen Y goes down, forward movement is +1
      this.moveY = -knobY / this.joyMaxRadius;
    }
  }

  private bindButtons(): void {
    // Hop / Honk / Bell (supports tap + hold for mid-air helicopter ears!)
    this.hopBtn.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      e.stopPropagation();
      this.hopPointerId = e.pointerId;
      this.hopBtn.setPointerCapture(e.pointerId);
      this.holdingJump = true;
      this.hopBtn.classList.add('pressed');
      this.callbacks.onHopOrHonk();
    });
    const releaseHop = (e: PointerEvent): void => {
      if (e.pointerId !== this.hopPointerId) return;
      e.stopPropagation();
      this.hopPointerId = null;
      this.holdingJump = false;
      this.hopBtn.classList.remove('pressed');
    };
    this.hopBtn.addEventListener('pointerup', releaseHop);
    this.hopBtn.addEventListener('pointercancel', releaseHop);

    // Sprint / Boost (hold)
    this.sprintBtn.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      e.stopPropagation();
      this.sprintPointerId = e.pointerId;
      this.sprintBtn.setPointerCapture(e.pointerId);
      this.sprinting = true;
      this.sprintBtn.classList.add('pressed');
    });
    const releaseSprint = (e: PointerEvent): void => {
      if (e.pointerId !== this.sprintPointerId) return;
      e.stopPropagation();
      this.sprintPointerId = null;
      this.sprinting = false;
      this.sprintBtn.classList.remove('pressed');
    };
    this.sprintBtn.addEventListener('pointerup', releaseSprint);
    this.sprintBtn.addEventListener('pointercancel', releaseSprint);

    // Helicopter toggle
    this.flyBtn.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      e.stopPropagation();
      this.flyBtn.classList.add('pressed');
      this.callbacks.onToggleHelicopter();
    });
    this.flyBtn.addEventListener('pointerup', () => this.flyBtn.classList.remove('pressed'));
    this.flyBtn.addEventListener('pointercancel', () => this.flyBtn.classList.remove('pressed'));

    // Kung Fu combo
    this.kungfuBtn.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      e.stopPropagation();
      this.kungfuBtn.classList.add('pressed');
      this.callbacks.onKungFu();
    });
    this.kungfuBtn.addEventListener('pointerup', () => this.kungfuBtn.classList.remove('pressed'));
    this.kungfuBtn.addEventListener('pointercancel', () => this.kungfuBtn.classList.remove('pressed'));

    // Playful bunny shove
    this.shoveBtn.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      e.stopPropagation();
      this.shoveBtn.classList.add('pressed');
      this.callbacks.onShove();
    });
    this.shoveBtn.addEventListener('pointerup', () => this.shoveBtn.classList.remove('pressed'));
    this.shoveBtn.addEventListener('pointercancel', () => this.shoveBtn.classList.remove('pressed'));
  }
}
