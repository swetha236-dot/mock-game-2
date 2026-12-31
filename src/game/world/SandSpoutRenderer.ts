import Phaser from "phaser";
import { UI_COLORS } from "../ui/theme";
import type { SandSpout } from "./SandSpoutSystem";

/**
 * Renders swirling desert sand-spout hazards with layered rotating vortex arcs.
 */
export class SandSpoutRenderer {
  private readonly graphics: Phaser.GameObjects.Graphics;

  constructor(scene: Phaser.Scene, depth = 7) {
    this.graphics = scene.add.graphics().setDepth(depth);
  }

  render(spouts: readonly SandSpout[]): void {
    const g = this.graphics;
    g.clear();

    for (const spout of spouts) {
      const r = spout.radius;

      // Ground dust shadow.
      g.fillStyle(UI_COLORS.stoneShadow, 0.45);
      g.fillCircle(spout.x + 2, spout.y + 3, r + 5);

      // Outer warning vortex rim.
      g.fillStyle(UI_COLORS.accentRose, 0.14);
      g.fillCircle(spout.x, spout.y, r + 4);

      // Rotating outer sandstone wind arcs.
      g.lineStyle(2.4, UI_COLORS.stoneLight, 0.9);
      for (let i = 0; i < 3; i += 1) {
        const start = spout.phase + i * ((Math.PI * 2) / 3);
        g.beginPath();
        g.arc(spout.x, spout.y, r, start, start + 1.15);
        g.strokePath();
      }

      // Counter-rotating inner ember swirl.
      g.lineStyle(2, UI_COLORS.accentRose, 0.88);
      for (let i = 0; i < 2; i += 1) {
        const start = -spout.phase * 1.4 + i * Math.PI;
        g.beginPath();
        g.arc(spout.x, spout.y, r * 0.58, start, start + 1.45);
        g.strokePath();
      }

      // Dark vortex eye.
      g.fillStyle(UI_COLORS.bgDeep, 0.92);
      g.fillCircle(spout.x, spout.y, 4.5);
    }
  }

  destroy(): void {
    this.graphics.destroy();
  }
}
