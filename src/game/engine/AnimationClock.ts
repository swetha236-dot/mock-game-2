import { clamp, lerp } from "./easings";

export interface AnimationClockOptions {
  /** Maximum delta step in seconds to protect against tab-switch spikes. */
  maxDeltaSec?: number;
  /** Initial playback time scale (1 = real time). */
  timeScale?: number;
}

export interface ClockTick {
  /** Scaled delta time in seconds for this frame. */
  readonly dt: number;
  /** Total scaled elapsed time in seconds. */
  readonly elapsed: number;
  /** Total frames ticked. */
  readonly frameCount: number;
  /** Exponentially smoothed frames per second. */
  readonly fps: number;
}

export class AnimationClock {
  private readonly maxDeltaSec: number;
  private timeScale: number;
  private elapsed = 0;
  private frameCount = 0;
  private smoothedFps = 60;

  constructor(options: AnimationClockOptions = {}) {
    this.maxDeltaSec = options.maxDeltaSec ?? 0.05;
    this.timeScale = options.timeScale ?? 1;
  }

  get currentElapsed(): number {
    return this.elapsed;
  }

  get currentFps(): number {
    return Math.round(this.smoothedFps);
  }

  get currentTimeScale(): number {
    return this.timeScale;
  }

  setTimeScale(scale: number): void {
    this.timeScale = Math.max(0, scale);
  }

  /**
   * Advances the clock by a raw frame delta in milliseconds.
   */
  tick(deltaMs: number): ClockTick {
    const rawSec = Math.max(0, deltaMs / 1000);
    const clampedSec = clamp(rawSec, 0, this.maxDeltaSec);
    const dt = clampedSec * this.timeScale;

    if (rawSec > 0.0001) {
      const instantFps = clamp(1 / rawSec, 1, 240);
      this.smoothedFps = lerp(this.smoothedFps, instantFps, 0.12);
    }

    this.elapsed += dt;
    this.frameCount += 1;

    return {
      dt,
      elapsed: this.elapsed,
      frameCount: this.frameCount,
      fps: this.currentFps,
    };
  }

  reset(): void {
    this.elapsed = 0;
    this.frameCount = 0;
    this.smoothedFps = 60;
  }
}
