import type { Vec2 } from "../bobbin/types";
import { clamp } from "../engine/easings";
import { circleIntersectsCircle } from "../physics/collision";

export type SentryState = "patrol" | "alert" | "chase";

export interface SoundRipple {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  alpha: number;
}

export interface SentryConfig {
  readonly id: string;
  readonly x: number;
  readonly y: number;
  readonly minX: number;
  readonly maxX: number;
  readonly speed: number;
  readonly radius?: number;
  readonly hearingRadius?: number;
}

export interface SentryEntity {
  id: string;
  x: number;
  y: number;
  minX: number;
  maxX: number;
  speed: number;
  direction: 1 | -1;
  radius: number;
  hearingRadius: number;
  state: SentryState;
  alertTimer: number;
  targetX: number;
  cooldown: number;
}

/**
 * Pure simulation for sound-sensitive sentries patrolling the central walkway.
 */
export class SentrySystem {
  private readonly sentries: SentryEntity[];
  private ripples: SoundRipple[] = [];

  constructor(configs: readonly SentryConfig[]) {
    this.sentries = configs.map((cfg) => ({
      id: cfg.id,
      x: cfg.x,
      y: cfg.y,
      minX: cfg.minX,
      maxX: cfg.maxX,
      speed: cfg.speed,
      direction: 1,
      radius: cfg.radius ?? 16,
      hearingRadius: cfg.hearingRadius ?? 138,
      state: "patrol",
      alertTimer: 0,
      targetX: cfg.x,
      cooldown: 0,
    }));
  }

  getSentries(): readonly SentryEntity[] {
    return this.sentries;
  }

  getRipples(): readonly SoundRipple[] {
    return this.ripples;
  }

  /**
   * Emits an acoustic ripple that can alert any sentry within hearing range.
   */
  emitSound(x: number, y: number, maxRadius = 120): void {
    this.ripples.push({
      x,
      y,
      radius: 10,
      maxRadius,
      alpha: 0.78,
    });

    for (const sentry of this.sentries) {
      const dist = Math.hypot(x - sentry.x, y - sentry.y);
      if (dist <= sentry.hearingRadius + maxRadius * 0.45) {
        sentry.state = "alert";
        sentry.alertTimer = 2.6;
        sentry.targetX = clamp(x, sentry.minX, sentry.maxX);
      }
    }
  }

  update(dt: number, bobbinPos: Vec2): boolean {
    if (dt <= 0) {
      return false;
    }

    // Expand and fade acoustic ripples.
    const activeRipples: SoundRipple[] = [];
    for (const ripple of this.ripples) {
      ripple.radius += 190 * dt;
      ripple.alpha = Math.max(0, 0.78 * (1 - ripple.radius / ripple.maxRadius));
      if (ripple.radius < ripple.maxRadius) {
        activeRipples.push(ripple);
      }
    }
    this.ripples = activeRipples;

    let caughtBobbin = false;

    for (const sentry of this.sentries) {
      if (sentry.cooldown > 0) {
        sentry.cooldown = Math.max(0, sentry.cooldown - dt);
      }

      if (sentry.alertTimer > 0) {
        sentry.alertTimer = Math.max(0, sentry.alertTimer - dt);
        const distToBobbin = Math.hypot(bobbinPos.x - sentry.x, bobbinPos.y - sentry.y);

        if (distToBobbin < 110) {
          sentry.state = "chase";
          sentry.targetX = clamp(bobbinPos.x, sentry.minX, sentry.maxX);
        } else {
          sentry.state = "alert";
        }

        const dx = sentry.targetX - sentry.x;
        if (Math.abs(dx) > 4) {
          sentry.direction = dx > 0 ? 1 : -1;
          const speedMult = sentry.state === "chase" ? 1.55 : 1.25;
          sentry.x = clamp(
            sentry.x + sentry.direction * sentry.speed * speedMult * dt,
            sentry.minX,
            sentry.maxX,
          );
        }

        if (sentry.alertTimer === 0) {
          sentry.state = "patrol";
        }
      } else {
        sentry.state = "patrol";
        sentry.x += sentry.direction * sentry.speed * dt;
        if (sentry.x <= sentry.minX) {
          sentry.x = sentry.minX;
          sentry.direction = 1;
        } else if (sentry.x >= sentry.maxX) {
          sentry.x = sentry.maxX;
          sentry.direction = -1;
        }
      }

      if (
        sentry.cooldown <= 0 &&
        circleIntersectsCircle(sentry, { x: bobbinPos.x, y: bobbinPos.y, radius: 12 })
      ) {
        sentry.cooldown = 1.6;
        caughtBobbin = true;
      }
    }

    return caughtBobbin;
  }

  reset(): void {
    this.ripples = [];
    for (const sentry of this.sentries) {
      sentry.state = "patrol";
      sentry.alertTimer = 0;
      sentry.cooldown = 0;
    }
  }
}
