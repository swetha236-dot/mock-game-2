import Phaser from "phaser";
import type { PlayfieldBounds } from "../bobbin/types";
import { UI_COLORS } from "../ui/theme";
import type { WindSnapshot } from "./DesertWindSystem";

interface WindStreak {
  x: number;
  y: number;
  length: number;
  speedFactor: number;
}

/**
 * Renders drifting desert sand streaks that telegraph and visualize active wind gusts.
 */
export class DesertWindRenderer {
  private readonly graphics: Phaser.GameObjects.Graphics;
  private readonly bounds: PlayfieldBounds;
  private readonly streaks: WindStreak[] = [];

  constructor(scene: Phaser.Scene, bounds: PlayfieldBounds, depth = 5) {
    this.graphics = scene.add.graphics().setDepth(depth);
    this.bounds = bounds;

    const count = 22;
    for (let i = 0; i < count; i += 1) {
      this.streaks.push({
        x: bounds.left + ((i * 73) % (bounds.right - bounds.left)),
        y: bounds.top + 16 + ((i * 53) % (bounds.bottom - bounds.top - 32)),
        length: 28 + (i % 4) * 14,
        speedFactor: 0.75 + (i % 5) * 0.16,
      });
    }
  }

  updateAndRender(dt: number, wind: WindSnapshot): void {
    const g = this.graphics;
    g.clear();

    if (wind.phase === "calm" || wind.intensity <= 0.01) {
      return;
    }

    const baseSpeed = wind.phase === "gust" ? 420 : 140;
    const width = this.bounds.right - this.bounds.left;
    const height = this.bounds.bottom - this.bounds.top;
    const color = wind.phase === "gust" ? UI_COLORS.sunCore : UI_COLORS.stoneLight;
    const alpha = wind.phase === "gust" ? 0.18 + wind.intensity * 0.34 : 0.16 + wind.intensity * 0.16;

    g.lineStyle(wind.phase === "gust" ? 2 : 1.2, color, alpha);

    for (const streak of this.streaks) {
      streak.x += wind.direction.x * baseSpeed * streak.speedFactor * dt;
      streak.y += wind.direction.y * baseSpeed * streak.speedFactor * dt;

      if (streak.x > this.bounds.right) {
        streak.x -= width;
      } else if (streak.x < this.bounds.left) {
        streak.x += width;
      }
      if (streak.y > this.bounds.bottom) {
        streak.y -= height;
      } else if (streak.y < this.bounds.top) {
        streak.y += height;
      }

      const len = streak.length * (wind.phase === "gust" ? 1.35 : 0.75);
      g.lineBetween(
        streak.x,
        streak.y,
        streak.x - wind.direction.x * len,
        streak.y - wind.direction.y * len,
      );
    }
  }

  destroy(): void {
    this.graphics.destroy();
  }
}
