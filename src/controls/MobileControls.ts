export type MobileControlMode = 'foot' | 'indoor' | 'car' | 'bike' | 'boat' | 'bus';

export type SelfActionId = 'hop' | 'sprint' | 'fly' | 'kungfu' | 'shove';
export type ActionPadSlotId = 'main' | 'toe1' | 'toe2' | 'toe3';
export type ActionPadConfig = Record<ActionPadSlotId, SelfActionId>;

export const ALL_SELF_ACTIONS: readonly SelfActionId[] = [
  'hop',
  'sprint',
  'fly',
  'kungfu',
  'shove',
];

export const ACTION_PAD_SLOTS: readonly ActionPadSlotId[] = ['main', 'toe1', 'toe2', 'toe3'];

export const DEFAULT_ACTION_PAD_CONFIG: ActionPadConfig = {
  main: 'hop',
  toe1: 'sprint',
  toe2: 'fly',
  toe3: 'kungfu',
};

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

interface SlotElements {
  btn: HTMLButtonElement;
  iconEl: HTMLElement;
  labelEl: HTMLElement;
  keyEl: HTMLElement | null;
}

const ACTION_HOTKEYS: Record<SelfActionId, string> = {
  hop: 'Space',
  sprint: 'Shift',
  fly: 'F',
  kungfu: 'K',
  shove: 'P',
};

/**
 * Virtual analog joystick (mobile/touch) + customizable 4-button Bunny Paw action pad
 * (desktop & mobile). Uses Pointer Events with pointer capture for smooth multi-touch
 * and desktop click/hold support.
 */
export class MobileControls {
  public moveX = 0; // -1 (left) to +1 (right)
  public moveY = 0; // -1 (down/reverse) to +1 (up/forward)
  public sprinting = false;
  public holdingJump = false;

  private readonly rootEl: HTMLElement;
  private readonly joyBaseEl: HTMLElement;
  private readonly joyKnobEl: HTMLElement;
  private readonly pawPadEl: HTMLElement;
  private readonly slots: Record<ActionPadSlotId, SlotElements>;

  private joyPointerId: number | null = null;
  private joyCenterX = 0;
  private joyCenterY = 0;
  private joyMaxRadius = 40;

  private hopPointerId: number | null = null;
  private sprintPointerId: number | null = null;
  private mode: MobileControlMode = 'foot';
  private heliActive = false;
  private padVisible = true;
  private config: ActionPadConfig = { ...DEFAULT_ACTION_PAD_CONFIG };
  private labels: MobileControlLabels = {
    hop: '跳躍',
    honk: '響咹',
    bell: '響鈴',
    sprint: '奔跑',
    boost: '加速',
    fly: '直升機',
    kungfu: '功夫',
    shove: '推推',
  };

  constructor(private readonly callbacks: MobileControlCallbacks) {
    this.rootEl = document.getElementById('mobile-controls') as HTMLElement;
    this.joyBaseEl = document.getElementById('mobile-joystick') as HTMLElement;
    this.joyKnobEl = document.getElementById('mobile-joystick-knob') as HTMLElement;
    this.pawPadEl = document.getElementById('paw-action-pad') as HTMLElement;

    const getSlotEls = (id: string): SlotElements => {
      const btn = document.getElementById(id) as HTMLButtonElement;
      return {
        btn,
        iconEl: btn.querySelector('.paw-btn-icon') as HTMLElement,
        labelEl: btn.querySelector('.paw-btn-label') as HTMLElement,
        keyEl: btn.querySelector('.paw-btn-key'),
      };
    };

    this.slots = {
      main: getSlotEls('paw-btn-main'),
      toe1: getSlotEls('paw-btn-toe1'),
      toe2: getSlotEls('paw-btn-toe2'),
      toe3: getSlotEls('paw-btn-toe3'),
    };

    this.bindJoystick();
    this.bindPawButtons();
    this.refreshPadUI();
    window.addEventListener('blur', this.resetAll);
  }

  public setLabels(labels: MobileControlLabels): void {
    this.labels = labels;
    this.refreshPadUI();
  }

  public setActionConfig(nextConfig: ActionPadConfig): void {
    this.config = { ...nextConfig };
    this.releaseActionHolds();
    this.refreshPadUI();
  }

  public getActionConfig(): ActionPadConfig {
    return { ...this.config };
  }

  public setPadVisible(visible: boolean): void {
    this.padVisible = visible;
    this.pawPadEl.classList.toggle('paw-hidden', !visible);
    if (!visible) {
      this.releaseActionHolds();
    }
  }

  public isPadVisible(): boolean {
    return this.padVisible;
  }

  public setMode(mode: MobileControlMode, heliActive = false): void {
    const changed = this.mode !== mode || this.heliActive !== heliActive;
    this.mode = mode;
    this.heliActive = heliActive;
    if (changed) {
      this.refreshPadUI();
    }
  }

  private getActionVisual(action: SelfActionId): {
    icon: string;
    label: string;
    key: string;
    disabled: boolean;
    active: boolean;
  } {
    const onVehicle = this.mode === 'boat' || this.mode === 'car' || this.mode === 'bike' || this.mode === 'bus';
    const isFoot = this.mode === 'foot';

    switch (action) {
      case 'hop':
        if (this.mode === 'bike') {
          return {
            icon: '🔔',
            label: this.labels.bell,
            key: ACTION_HOTKEYS.hop,
            disabled: false,
            active: false,
          };
        }
        if (this.mode === 'car' || this.mode === 'bus') {
          return {
            icon: '📣',
            label: this.labels.honk,
            key: ACTION_HOTKEYS.hop,
            disabled: false,
            active: false,
          };
        }
        return {
          icon: '⬆️',
          label: this.labels.hop,
          key: ACTION_HOTKEYS.hop,
          disabled: this.mode === 'boat',
          active: false,
        };

      case 'sprint':
        return {
          icon: onVehicle ? '🚀' : '⚡',
          label: onVehicle ? this.labels.boost : this.labels.sprint,
          key: ACTION_HOTKEYS.sprint,
          disabled: false,
          active: this.sprinting,
        };

      case 'fly':
        return {
          icon: '🚁',
          label: this.labels.fly,
          key: ACTION_HOTKEYS.fly,
          disabled: !isFoot,
          active: this.heliActive && isFoot,
        };

      case 'kungfu':
        return {
          icon: '🥋',
          label: this.labels.kungfu,
          key: ACTION_HOTKEYS.kungfu,
          disabled: !isFoot,
          active: false,
        };

      case 'shove':
        return {
          icon: '👋',
          label: this.labels.shove,
          key: ACTION_HOTKEYS.shove,
          disabled: !isFoot,
          active: false,
        };
    }
  }

  private refreshPadUI(): void {
    for (const slotId of ACTION_PAD_SLOTS) {
      const action = this.config[slotId];
      const el = this.slots[slotId];
      const vis = this.getActionVisual(action);

      el.btn.dataset.action = action;
      el.iconEl.textContent = vis.icon;
      el.labelEl.textContent = vis.label;
      if (el.keyEl) {
        el.keyEl.textContent = vis.key;
      }
      el.btn.title = `${vis.label} (${vis.key})`;
      el.btn.setAttribute('aria-label', vis.label);
      el.btn.classList.toggle('is-disabled', vis.disabled);
      el.btn.classList.toggle('active', vis.active);
      el.btn.disabled = vis.disabled;
    }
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

  private releaseActionHolds(): void {
    this.hopPointerId = null;
    this.sprintPointerId = null;
    this.sprinting = false;
    this.holdingJump = false;
    for (const slotId of ACTION_PAD_SLOTS) {
      this.slots[slotId].btn.classList.remove('pressed');
    }
  }

  private readonly resetAll = (): void => {
    this.joyPointerId = null;
    this.moveX = 0;
    this.moveY = 0;
    this.joyKnobEl.style.transform = 'translate(-50%, -50%)';
    this.joyBaseEl.classList.remove('active');
    this.releaseActionHolds();
    this.refreshPadUI();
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

  private bindPawButtons(): void {
    for (const slotId of ACTION_PAD_SLOTS) {
      const { btn } = this.slots[slotId];

      btn.addEventListener('pointerdown', (e) => {
        if (btn.disabled) return;
        e.preventDefault();
        e.stopPropagation();
        const action = this.config[slotId];
        btn.classList.add('pressed');

        if (action === 'hop') {
          this.hopPointerId = e.pointerId;
          try {
            btn.setPointerCapture(e.pointerId);
          } catch {
            // ignore capture error
          }
          this.holdingJump = true;
          this.callbacks.onHopOrHonk();
        } else if (action === 'sprint') {
          this.sprintPointerId = e.pointerId;
          try {
            btn.setPointerCapture(e.pointerId);
          } catch {
            // ignore capture error
          }
          this.sprinting = true;
          btn.classList.add('active');
        } else if (action === 'fly') {
          this.callbacks.onToggleHelicopter();
        } else if (action === 'kungfu') {
          this.callbacks.onKungFu();
        } else if (action === 'shove') {
          this.callbacks.onShove();
        }
      });

      const releaseSlot = (e: PointerEvent): void => {
        e.stopPropagation();
        btn.classList.remove('pressed');
        if (e.pointerId === this.hopPointerId) {
          this.hopPointerId = null;
          this.holdingJump = false;
        }
        if (e.pointerId === this.sprintPointerId) {
          this.sprintPointerId = null;
          this.sprinting = false;
          btn.classList.remove('active');
        }
      };

      btn.addEventListener('pointerup', releaseSlot);
      btn.addEventListener('pointercancel', releaseSlot);
      btn.addEventListener('lostpointercapture', releaseSlot);
    }
  }
}
