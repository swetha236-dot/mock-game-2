import Phaser from "phaser";
import { UI_COLORS } from "../ui/theme";
import type { SentryEntity, SoundRipple } from "./SentrySystem";

/**
 * Renders sound-sensitive sandstone sentries and expanding acoustic ripples.
 */
export class SentryRenderer {
  private readonly graphics: Phaser.GameObjects.Graphics;

  constructor(scene: Phaser.Scene, depth = 7) {
    this.graphics = scene.add.graphics().setDepth(depth);
  }

  render(sentries: readonly SentryEntity[], ripples: readonly SoundRipple[]): void {
    const g = this.graphics;
    g.clear();

    // Expanding sound ripple rings.
    for (const ripple of ripples) {
      g.lineStyle(1.6, UI_COLORS.sunCore, ripple.alpha);
      g.strokeCircle(ripple.x, ripple.y, ripple.radius);
    }

    // Sandstone sentinel guards patrolling the central walkway.
    for (const sentry of sentries) {
      const stateColor =
        sentry.state === "chase"
          ? UI_COLORS.accentRose
          : sentry.state === "alert"
            ? UI_COLORS.accentGold
            : UI_COLORS.accentTeal;

      // Subtle central hearing aura.
      g.lineStyle(1.1, stateColor, sentry.state === "patrol" ? 0.14 : 0.34);
      g.strokeCircle(sentry.x, sentry.y, sentry.hearingRadius);

      // Walkway track guide shadow.
      g.lineStyle(1, UI_COLORS.stoneLight, 0.14);
      g.lineBetween(sentry.minX, sentry.y, sentry.maxX, sentry.y);

      // Ground shadow.
      g.fillStyle(UI_COLORS.stoneShadow, 0.5);
      g.fillEllipse(sentry.x, sentry.y + 8, sentry.radius * 1.9, 12);

      // Octagonal sandstone sentinel chassis.
      const r = sentry.radius;
      g.fillStyle(UI_COLORS.stoneDark, 0.98);
      g.beginPath();
      g.moveTo(sentry.x, sentry.y - r - 2);
      g.lineTo(sentry.x + r, sentry.y - r * 0.35);
      g.lineTo(sentry.x + r * 0.8, sentry.y + r * 0.7);
      g.lineTo(sentry.x - r * 0.8, sentry.y + r * 0.7);
      g.lineTo(sentry.x - r, sentry.y - r * 0.35);
      g.closePath();
      g.fillPath();

      g.lineStyle(2, stateColor, 0.95);
      g.strokePath();

      // Glowing directional eye slit.
      const eyeOffsetX = sentry.direction * 4;
      g.fillStyle(stateColor, 0.98);
      g.fillRoundedRect(sentry.x + eyeOffsetX - 5, sentry.y - 3, 10, 4, 2);
    }
  }

  destroy(): void {
    this.graphics.destroy();
  }
}
