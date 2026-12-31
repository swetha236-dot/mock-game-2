import type { Vec2 } from "../bobbin/types";
import { easeInOutSine } from "../engine/easings";

export type WindPhase = "calm" | "telegraph" | "gust";

export interface WindSnapshot {
  readonly phase: WindPhase;
  /** Active force applied to the player bobbin in pixels/sec^2. */
  readonly force: Readonly<Vec2>;
  /** Normalized direction vector of the current or upcoming gust. */
  readonly direction: Readonly<Vec2>;
  /** Intensity ratio (0..1) used for rendering streaks and warnings. */
  readonly intensity: number;
  readonly label: string;
}

const CALM_DURATION = 4.2;
const TELEGRAPH_DURATION = 1.25;
const GUST_DURATION = 2.8;
const CYCLE_DURATION = CALM_DURATION + TELEGRAPH_DURATION + GUST_DURATION;

/**
 * Simulates dynamic desert wind gusts that alternate between calm windows,
 * telegraphed warnings, and active directional surges.
 */
export class DesertWindSystem {
  private readonly baseStrength: Vec2;
  private elapsed = 0;
  private cycleCount = 0;

  constructor(baseStrength: Vec2) {
    this.baseStrength = { ...baseStrength };
  }

  get isEnabled(): boolean {
    return Math.hypot(this.baseStrength.x, this.baseStrength.y) > 0.1;
  }

  update(dt: number): WindSnapshot {
    if (!this.isEnabled) {
      return {
        phase: "calm",
        force: { x: 0, y: 0 },
        direction: { x: 0, y: 0 },
        intensity: 0,
        label: "Calm",
      };
    }

    if (dt > 0) {
      this.elapsed += dt;
      if (this.elapsed >= CYCLE_DURATION) {
        this.elapsed -= CYCLE_DURATION;
        this.cycleCount += 1;
      }
    }

    // Alternate wind direction cleanly each cycle for varied repositioning.
    const signX = this.cycleCount % 2 === 0 ? 1 : -1;
    const signY = this.cycleCount % 3 === 0 ? 1 : -1;
    const targetX = this.baseStrength.x * signX;
    const targetY = this.baseStrength.y * signY;
    const mag = Math.hypot(targetX, targetY) || 1;
    const dirX = targetX / mag;
    const dirY = targetY / mag;
    const label = targetX >= 0 ? "East" : "West";

    if (this.elapsed < CALM_DURATION) {
      return {
        phase: "calm",
        force: { x: 0, y: 0 },
        direction: { x: dirX, y: dirY },
        intensity: 0,
        label: "Calm",
      };
    }

    if (this.elapsed < CALM_DURATION + TELEGRAPH_DURATION) {
      const progress = (this.elapsed - CALM_DURATION) / TELEGRAPH_DURATION;
      return {
        phase: "telegraph",
        force: { x: 0, y: 0 },
        direction: { x: dirX, y: dirY },
        intensity: 0.2 + easeInOutSine(progress) * 0.25,
        label: `Gust incoming (${label})`,
      };
    }

    const gustProgress = (this.elapsed - CALM_DURATION - TELEGRAPH_DURATION) / GUST_DURATION;
    // Smooth ramp-up and fade-out envelope so gusts feel physical and readable.
    const envelope = Math.sin(gustProgress * Math.PI);
    return {
      phase: "gust",
      force: { x: targetX * envelope, y: targetY * envelope },
      direction: { x: dirX, y: dirY },
      intensity: envelope,
      label: `Desert gust (${label})`,
    };
  }

  reset(): void {
    this.elapsed = 0;
    this.cycleCount = 0;
  }
}
