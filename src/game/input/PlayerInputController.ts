import { clamp } from "../engine/easings";
import type { BobbinInput, PlayfieldBounds, Vec2 } from "../bobbin/types";

export interface InputControllerOptions {
  readonly bounds: PlayfieldBounds;
  /** Distance from pointer target at which the bobbin stops steering. */
  readonly arrivalRadius?: number;
}

export interface PointerTargetState {
  readonly target: Readonly<Vec2> | null;
  readonly isActive: boolean;
}

/**
 * Pure input fusion controller uniting keyboard directional movement
 * with click/drag pointer steering inside the sanctum bounds.
 */
export class PlayerInputController {
  private readonly bounds: PlayfieldBounds;
  private readonly arrivalRadius: number;
  private pointerTarget: Vec2 | null = null;

  constructor(options: InputControllerOptions) {
    this.bounds = options.bounds;
    this.arrivalRadius = options.arrivalRadius ?? 10;
  }

  setPointerTarget(x: number, y: number): void {
    this.pointerTarget = {
      x: clamp(x, this.bounds.left, this.bounds.right),
      y: clamp(y, this.bounds.top, this.bounds.bottom),
    };
  }

  clearPointerTarget(): void {
    this.pointerTarget = null;
  }

  getPointerTarget(): PointerTargetState {
    return {
      target: this.pointerTarget ? { ...this.pointerTarget } : null,
      isActive: this.pointerTarget !== null,
    };
  }

  /**
   * Resolves the normalized movement vector for this frame.
   * Keyboard input always overrides any active pointer target.
   */
  resolveMove(keyboardInput: BobbinInput, bobbinPosition: Vec2): BobbinInput {
    const keyLen = Math.hypot(keyboardInput.moveX, keyboardInput.moveY);
    if (keyLen > 0) {
      this.pointerTarget = null;
      return {
        moveX: keyboardInput.moveX / keyLen,
        moveY: keyboardInput.moveY / keyLen,
      };
    }

    if (!this.pointerTarget) {
      return { moveX: 0, moveY: 0 };
    }

    const dx = this.pointerTarget.x - bobbinPosition.x;
    const dy = this.pointerTarget.y - bobbinPosition.y;
    const dist = Math.hypot(dx, dy);

    if (dist <= this.arrivalRadius) {
      this.pointerTarget = null;
      return { moveX: 0, moveY: 0 };
    }

    return {
      moveX: dx / dist,
      moveY: dy / dist,
    };
  }

  reset(): void {
    this.pointerTarget = null;
  }
}
