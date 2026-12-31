import Phaser from "phaser";
import { CENTER_X, CENTER_Y, GAME_HEIGHT, GAME_WIDTH, UI_COLORS } from "./theme";

export interface BackdropOptions {
  showGlyphAccents?: boolean;
  gridSpacing?: number;
}

/**
 * Draws the shared woven-loom backdrop used across Glyph Bobbin scenes.
 */
export function drawBackdrop(scene: Phaser.Scene, options: BackdropOptions = {}): Phaser.GameObjects.Graphics {
  const showGlyphAccents = options.showGlyphAccents ?? true;
  const spacing = options.gridSpacing ?? 48;
  const graphics = scene.add.graphics();

  graphics.fillStyle(UI_COLORS.bgDeep, 1);
  graphics.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);

  // Subtle woven warp and weft grid lines.
  graphics.lineStyle(1, UI_COLORS.threadLine, 0.55);
  for (let x = spacing / 2; x < GAME_WIDTH; x += spacing) {
    graphics.lineBetween(x, 0, x, GAME_HEIGHT);
  }
  for (let y = spacing / 2; y < GAME_HEIGHT; y += spacing) {
    graphics.lineBetween(0, y, GAME_WIDTH, y);
  }

  // Soft outer frame.
  graphics.lineStyle(1.5, UI_COLORS.borderSubtle, 0.55);
  graphics.strokeRoundedRect(16, 16, GAME_WIDTH - 32, GAME_HEIGHT - 32, 16);

  if (showGlyphAccents) {
    // Decorative loom halo behind center stage.
    graphics.lineStyle(1.5, UI_COLORS.accentGold, 0.14);
    graphics.strokeCircle(CENTER_X, CENTER_Y - 12, 190);
    graphics.lineStyle(1, UI_COLORS.accentTeal, 0.12);
    graphics.strokeCircle(CENTER_X, CENTER_Y - 12, 238);

    // Subtle corner diamond glyphs.
    const corners = [
      { x: 52, y: 52 },
      { x: GAME_WIDTH - 52, y: 52 },
      { x: 52, y: GAME_HEIGHT - 52 },
      { x: GAME_WIDTH - 52, y: GAME_HEIGHT - 52 },
    ];

    for (const corner of corners) {
      drawDiamond(graphics, corner.x, corner.y, 10, UI_COLORS.accentGold, 0.35);
      drawDiamond(graphics, corner.x, corner.y, 4, UI_COLORS.accentTeal, 0.5);
    }
  }

  return graphics;
}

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
  graphics.lineStyle(1.5, borderColor, 0.9);
  graphics.strokeRoundedRect(x - width / 2, y - height / 2, width, height, 14);
  return graphics;
}

export function drawBobbinEmblem(scene: Phaser.Scene, x: number, y: number): Phaser.GameObjects.Graphics {
  const g = scene.add.graphics();
  g.lineStyle(2, UI_COLORS.accentTeal, 0.85);
  g.strokeCircle(x, y, 26);

  // Spool caps.
  g.fillStyle(UI_COLORS.accentGold, 1);
  g.fillRoundedRect(x - 16, y - 16, 32, 6, 3);
  g.fillRoundedRect(x - 16, y + 10, 32, 6, 3);

  // Wound thread coils.
  g.fillStyle(UI_COLORS.accentTeal, 0.92);
  g.fillRoundedRect(x - 10, y - 10, 20, 20, 4);
  g.lineStyle(1.5, UI_COLORS.bgDeep, 0.65);
  g.lineBetween(x - 10, y - 4, x + 10, y - 4);
  g.lineBetween(x - 10, y + 2, x + 10, y + 2);
  g.lineBetween(x - 10, y + 8, x + 10, y + 8);

  // Trailing thread curves.
  g.lineStyle(1.5, UI_COLORS.accentGold, 0.7);
  g.lineBetween(x + 10, y - 6, x + 36, y - 12);
  g.lineBetween(x - 10, y + 6, x - 36, y + 12);

  return g;
}

function drawDiamond(
  graphics: Phaser.GameObjects.Graphics,
  cx: number,
  cy: number,
  radius: number,
  color: number,
  alpha: number,
): void {
  graphics.lineStyle(1.5, color, alpha);
  graphics.beginPath();
  graphics.moveTo(cx, cy - radius);
  graphics.lineTo(cx + radius, cy);
  graphics.lineTo(cx, cy + radius);
  graphics.lineTo(cx - radius, cy);
  graphics.closePath();
  graphics.strokePath();
}
