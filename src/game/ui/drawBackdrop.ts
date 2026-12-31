import Phaser from "phaser";
import { drawDesertEnvironment, type DesertVariant } from "./drawDesertEnvironment";
import { UI_COLORS } from "./theme";

export interface BackdropOptions {
  showGlyphAccents?: boolean;
  variant?: DesertVariant;
  includeDustMotes?: boolean;
}

/**
 * Draws the ancient desert sandstone monolith backdrop for Glyph Bobbin scenes.
 */
export function drawBackdrop(scene: Phaser.Scene, options: BackdropOptions = {}): Phaser.GameObjects.Graphics {
  const variant = options.variant ?? (options.showGlyphAccents === false ? "subtle" : "menu");
  return drawDesertEnvironment(scene, {
    variant,
    includeDustMotes: options.includeDustMotes ?? true,
  });
}

/**
 * Draws a carved sandstone slab panel with gilded inset trim.
 */
export function drawPanel(
  scene: Phaser.Scene,
  x: number,
  y: number,
  width: number,
  height: number,
  borderColor: number = UI_COLORS.borderSubtle,
  alpha = 0.94,
): Phaser.GameObjects.Graphics {
  const graphics = scene.add.graphics();
  graphics.fillStyle(UI_COLORS.bgPanel, alpha);
  graphics.fillRoundedRect(x - width / 2, y - height / 2, width, height, 14);
  graphics.lineStyle(1.5, borderColor, 0.92);
  graphics.strokeRoundedRect(x - width / 2, y - height / 2, width, height, 14);

  // Subtle carved inner trim.
  graphics.lineStyle(1, UI_COLORS.stoneLight, 0.16);
  graphics.strokeRoundedRect(x - width / 2 + 5, y - height / 2 + 5, width - 10, height - 10, 10);
  return graphics;
}

/**
 * Draws the ancient gilded Glyph Bobbin relic emblem inlaid with turquoise thread.
 */
export function drawBobbinEmblem(scene: Phaser.Scene, x: number, y: number): Phaser.GameObjects.Graphics {
  const g = scene.add.graphics();

  // Sun-halo ring.
  g.lineStyle(1.8, UI_COLORS.accentGold, 0.85);
  g.strokeCircle(x, y, 29);
  g.lineStyle(1, UI_COLORS.accentTeal, 0.65);
  g.strokeCircle(x, y, 23);

  // Gilded spool caps.
  g.fillStyle(UI_COLORS.accentGold, 1);
  g.fillRoundedRect(x - 16, y - 16, 32, 6, 3);
  g.fillRoundedRect(x - 16, y + 10, 32, 6, 3);

  // Wound oasis-turquoise thread coils.
  g.fillStyle(UI_COLORS.accentTeal, 0.95);
  g.fillRoundedRect(x - 10, y - 10, 20, 20, 4);
  g.lineStyle(1.5, UI_COLORS.bgDeep, 0.65);
  g.lineBetween(x - 10, y - 4, x + 10, y - 4);
  g.lineBetween(x - 10, y + 2, x + 10, y + 2);
  g.lineBetween(x - 10, y + 8, x + 10, y + 8);

  // Trailing golden loom threads.
  g.lineStyle(1.5, UI_COLORS.accentGold, 0.78);
  g.lineBetween(x + 10, y - 6, x + 40, y - 12);
  g.lineBetween(x - 10, y + 6, x - 40, y + 12);

  return g;
}
