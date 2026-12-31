import { clamp } from "../engine/easings";

export interface SpoolConfig {
  /** Maximum thread capacity in world units. */
  readonly maxThread?: number;
  /** Drain multiplier applied per unit of distance woven. */
  readonly drainRate?: number;
  /** Ratio threshold (0..1) below which low-thread warnings activate. */
  readonly lowThreshold?: number;
}

export interface SpoolSnapshot {
  readonly remaining: number;
  readonly maxThread: number;
  readonly ratio: number;
  readonly isLow: boolean;
  readonly isDepleted: boolean;
}

/**
 * Tracks finite thread resources, weaving consumption, refills, and depletion.
 */
export class SpoolManager {
  private readonly maxThread: number;
  private readonly drainRate: number;
  private readonly lowThreshold: number;
  private remaining: number;

  constructor(config: SpoolConfig = {}) {
    const maxThread = config.maxThread ?? 1200;
    if (maxThread <= 0) {
      throw new RangeError("maxThread must be a positive number.");
    }

    this.maxThread = maxThread;
    this.drainRate = config.drainRate ?? 1;
    this.lowThreshold = config.lowThreshold ?? 0.25;
    this.remaining = maxThread;
  }

  /**
   * Consumes thread based on distance moved while anchored.
   * Returns true if this call depleted the spool (transitioned to 0).
   */
  consume(distance: number): boolean {
    if (distance <= 0 || this.remaining === 0) {
      return false;
    }

    const amount = distance * this.drainRate;
    const prev = this.remaining;
    this.remaining = clamp(this.remaining - amount, 0, this.maxThread);
    return prev > 0 && this.remaining === 0;
  }

  restore(amount: number): void {
    if (amount <= 0) {
      return;
    }
    this.remaining = clamp(this.remaining + amount, 0, this.maxThread);
  }

  refill(): void {
    this.remaining = this.maxThread;
  }

  reset(): void {
    this.remaining = this.maxThread;
  }

  getSnapshot(): SpoolSnapshot {
    const ratio = this.remaining / this.maxThread;
    return {
      remaining: this.remaining,
      maxThread: this.maxThread,
      ratio,
      isLow: ratio > 0 && ratio <= this.lowThreshold,
      isDepleted: this.remaining <= 0,
    };
  }
}
