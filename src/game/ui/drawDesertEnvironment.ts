import Phaser from "phaser";
import { buildDuneRidge, getMonolithLayout, type MonolithSpec } from "./desertLayout";
import { CENTER_X, GAME_HEIGHT, GAME_WIDTH, UI_COLORS } from "./theme";

export type DesertVariant = "menu" | "gameplay" | "subtle";

export interface DesertEnvironmentOptions {
  variant?: DesertVariant;
  includeDustMotes?: boolean;
}

/**
 * Renders the layered ancient desert sky, sandstone dunes, and carved monoliths.
 */
export function drawDesertEnvironment(
  scene: Phaser.Scene,
  options: DesertEnvironmentOptions = {},
): Phaser.GameObjects.Graphics {
  const variant = options.variant ?? "menu";
  const includeDustMotes = options.includeDustMotes ?? true;
  const g = scene.add.graphics();

  drawSkyGradient(g, variant);
  drawDesertSun(g, variant === "menu" ? 210 : 186);

  // Far horizon dunes.
  drawDuneLayer(g, 336, 22, 2.4, 0.6, UI_COLORS.duneFar, 0.85, 0.25);

  // Distant ruined temple spires along the ridge.
  drawDistantRuins(g);

  // Midground dunes.
  drawDuneLayer(g, 388, 28, 1.9, 2.1, UI_COLORS.duneMid, 0.96, 0.22);

  // Hero sandstone monoliths anchored behind/around the foreground sand.
  const monoliths = getMonolithLayout(variant);
  for (const spec of monoliths) {
    drawSandstoneMonolith(g, spec);
  }

  // Foreground drifted dune lip.
  drawDuneLayer(g, 456, 20, 2.2, 4.0, UI_COLORS.duneNear, 1, 0.16);

  // Subtle carved outer border frame.
  g.lineStyle(1.5, UI_COLORS.borderSubtle, 0.55);
  g.strokeRoundedRect(14, 14, GAME_WIDTH - 28, GAME_HEIGHT - 28, 16);

  if (variant === "menu") {
    drawHorizonGlyphHalo(g);
  }

  if (includeDustMotes) {
    spawnDustMotes(scene, variant === "gameplay" ? 10 : 18);
  }

  return g;
}

function drawSkyGradient(g: Phaser.GameObjects.Graphics, variant: DesertVariant): void {
  const bands = [
    { y: 0, h: 96, color: UI_COLORS.skyTop },
    { y: 96, h: 88, color: 0x2a1d20 },
    { y: 184, h: 76, color: UI_COLORS.skyMid },
    { y: 260, h: 66, color: 0x5c3626 },
    { y: 326, h: 80, color: UI_COLORS.skyHorizon },
    { y: 406, h: 134, color: UI_COLORS.duneNear },
  ];

  for (const band of bands) {
    g.fillStyle(band.color, 1);
    g.fillRect(0, band.y, GAME_WIDTH, band.h);
  }

  // Warm atmospheric horizon band.
  g.fillStyle(UI_COLORS.skyGlow, variant === "gameplay" ? 0.12 : 0.2);
  g.fillRect(0, 290, GAME_WIDTH, 74);

  // Subtle desert starlight specks in the upper twilight sky.
  const stars = [
    [94, 48], [176, 86], [268, 42], [352, 74], [430, 36],
    [548, 44], [628, 78], [716, 38], [802, 72], [892, 54],
    [138, 128], [308, 118], [672, 122], [848, 112],
  ];
  for (const [sx, sy] of stars) {
    g.fillStyle(UI_COLORS.sunCore, 0.35);
    g.fillCircle(sx, sy, 1.4);
  }
}

function drawDesertSun(g: Phaser.GameObjects.Graphics, sunY: number): void {
  g.fillStyle(UI_COLORS.skyGlow, 0.1);
  g.fillCircle(CENTER_X, sunY, 178);
  g.fillStyle(UI_COLORS.skyGlow, 0.14);
  g.fillCircle(CENTER_X, sunY, 122);
  g.fillStyle(UI_COLORS.sunCore, 0.22);
  g.fillCircle(CENTER_X, sunY, 74);
  g.fillStyle(UI_COLORS.sunCore, 0.72);
  g.fillCircle(CENTER_X, sunY, 44);
}

function drawDuneLayer(
  g: Phaser.GameObjects.Graphics,
  baseY: number,
  amplitude: number,
  frequency: number,
  phase: number,
  fillColor: number,
  alpha: number,
  crestHighlightAlpha: number,
): void {
  const ridge = buildDuneRidge(GAME_WIDTH, baseY, amplitude, frequency, phase, 28);

  g.fillStyle(fillColor, alpha);
  g.beginPath();
  g.moveTo(0, GAME_HEIGHT);
  for (const point of ridge) {
    g.lineTo(point.x, point.y);
  }
  g.lineTo(GAME_WIDTH, GAME_HEIGHT);
  g.closePath();
  g.fillPath();

  // Warm sunlit crest along the ridge top.
  g.lineStyle(1.5, UI_COLORS.stoneLight, crestHighlightAlpha);
  g.beginPath();
  ridge.forEach((point, index) => {
    if (index === 0) {
      g.moveTo(point.x, point.y);
    } else {
      g.lineTo(point.x, point.y);
    }
  });
  g.strokePath();
}

function drawDistantRuins(g: Phaser.GameObjects.Graphics): void {
  const silhouetteColor = 0x3a241b;
  g.fillStyle(silhouetteColor, 0.78);

  // Far-left stepped ruin.
  g.fillRect(290, 316, 26, 48);
  g.fillRect(322, 304, 18, 60);
  g.fillRect(346, 326, 20, 38);

  // Far-right broken obelisk silhouette.
  g.beginPath();
  g.moveTo(604, 362);
  g.lineTo(610, 294);
  g.lineTo(622, 286);
  g.lineTo(632, 302);
  g.lineTo(636, 362);
  g.closePath();
  g.fillPath();
  g.fillRect(646, 322, 22, 42);
}

function drawSandstoneMonolith(g: Phaser.GameObjects.Graphics, spec: MonolithSpec): void {
  const halfBottom = spec.width / 2;
  const halfTop = halfBottom - spec.taper;
  const topY = spec.baseY - spec.height;

  // Soft cast shadow on the sand.
  g.fillStyle(UI_COLORS.stoneShadow, 0.55);
  g.fillEllipse(spec.x + 8, spec.baseY + 4, spec.width * 1.65, 18);

  // Stepped sandstone plinth base.
  g.fillStyle(UI_COLORS.stoneDark, 0.98);
  g.fillRoundedRect(spec.x - halfBottom - 10, spec.baseY - 16, spec.width + 20, 20, 4);
  g.fillStyle(UI_COLORS.stoneMid, 0.95);
  g.fillRect(spec.x - halfBottom - 5, spec.baseY - 26, spec.width + 10, 12);

  // Monolith body polygon (tapered obelisk / broken slab).
  const rightCapY = spec.cracked ? topY + 26 : topY + 12;
  g.fillStyle(UI_COLORS.stoneMid, 1);
  g.beginPath();
  g.moveTo(spec.x - halfBottom, spec.baseY - 24);
  g.lineTo(spec.x - halfTop, topY + 12);
  g.lineTo(spec.x, spec.cracked ? topY + 6 : topY);
  g.lineTo(spec.x + halfTop, rightCapY);
  g.lineTo(spec.x + halfBottom, spec.baseY - 24);
  g.closePath();
  g.fillPath();

  // Sunlit left bevel facet.
  g.fillStyle(UI_COLORS.stoneLight, 0.42);
  g.beginPath();
  g.moveTo(spec.x - halfBottom, spec.baseY - 24);
  g.lineTo(spec.x - halfTop, topY + 12);
  g.lineTo(spec.x - 4, topY + 12);
  g.lineTo(spec.x - 8, spec.baseY - 24);
  g.closePath();
  g.fillPath();

  // Shaded right facet.
  g.fillStyle(UI_COLORS.stoneDark, 0.56);
  g.beginPath();
  g.moveTo(spec.x + halfBottom, spec.baseY - 24);
  g.lineTo(spec.x + halfTop, rightCapY);
  g.lineTo(spec.x + 6, spec.cracked ? topY + 18 : topY + 10);
  g.lineTo(spec.x + 10, spec.baseY - 24);
  g.closePath();
  g.fillPath();

  // Stratified sandstone erosion lines.
  g.lineStyle(1, UI_COLORS.stoneDark, 0.45);
  for (let i = 1; i <= 4; i += 1) {
    const sy = topY + 34 + i * ((spec.height - 76) / 4.6);
    const ratio = (sy - topY) / spec.height;
    const w = halfTop + (halfBottom - halfTop) * ratio - 4;
    g.lineBetween(spec.x - w, sy, spec.x + w, sy + (i % 2 === 0 ? 1 : -1));
  }

  // Carved glowing glyph inscriptions along the monolith face.
  const glyphColor = spec.glyphTint === "teal" ? UI_COLORS.accentTeal : UI_COLORS.accentGold;
  const startY = topY + 52;
  const spacing = Math.min(48, (spec.height - 110) / Math.max(1, spec.glyphCount));
  for (let i = 0; i < spec.glyphCount; i += 1) {
    drawCarvedGlyph(g, spec.x, startY + i * spacing, 9, i, glyphColor);
  }

  // Crisp stone outline.
  g.lineStyle(1.2, UI_COLORS.stoneShadow, 0.72);
  g.beginPath();
  g.moveTo(spec.x - halfBottom, spec.baseY - 24);
  g.lineTo(spec.x - halfTop, topY + 12);
  g.lineTo(spec.x, spec.cracked ? topY + 6 : topY);
  g.lineTo(spec.x + halfTop, rightCapY);
  g.lineTo(spec.x + halfBottom, spec.baseY - 24);
  g.closePath();
  g.strokePath();
}

function drawCarvedGlyph(
  g: Phaser.GameObjects.Graphics,
  cx: number,
  cy: number,
  r: number,
  variant: number,
  color: number,
): void {
  // Subtle recessed glow behind the glyph.
  g.fillStyle(color, 0.14);
  g.fillCircle(cx, cy, r + 4);

  g.lineStyle(1.6, color, 0.78);
  const pattern = variant % 3;

  if (pattern === 0) {
    // Diamond eye glyph.
    g.beginPath();
    g.moveTo(cx, cy - r);
    g.lineTo(cx + r * 0.75, cy);
    g.lineTo(cx, cy + r);
    g.lineTo(cx - r * 0.75, cy);
    g.closePath();
    g.strokePath();
    g.fillStyle(color, 0.85);
    g.fillCircle(cx, cy, 2);
  } else if (pattern === 1) {
    // Hourglass / loom glyph.
    g.lineBetween(cx - r * 0.65, cy - r * 0.75, cx + r * 0.65, cy - r * 0.75);
    g.lineBetween(cx - r * 0.65, cy + r * 0.75, cx + r * 0.65, cy + r * 0.75);
    g.lineBetween(cx - r * 0.65, cy - r * 0.75, cx + r * 0.65, cy + r * 0.75);
    g.lineBetween(cx + r * 0.65, cy - r * 0.75, cx - r * 0.65, cy + r * 0.75);
  } else {
    // Sun pillar rune.
    g.strokeCircle(cx, cy, r * 0.58);
    g.lineBetween(cx, cy - r, cx, cy + r);
    g.lineBetween(cx - r * 0.85, cy, cx + r * 0.85, cy);
  }
}

function drawHorizonGlyphHalo(g: Phaser.GameObjects.Graphics): void {
  g.lineStyle(1.5, UI_COLORS.accentGold, 0.16);
  g.strokeCircle(CENTER_X, 210, 148);
  g.lineStyle(1, UI_COLORS.accentTeal, 0.14);
  g.strokeCircle(CENTER_X, 210, 198);
}

function spawnDustMotes(scene: Phaser.Scene, count: number): void {
  for (let i = 0; i < count; i += 1) {
    const startX = (i * 97) % GAME_WIDTH;
    const startY = 80 + ((i * 61) % (GAME_HEIGHT - 120));
    const radius = i % 3 === 0 ? 2 : 1.4;
    const mote = scene.add.circle(startX, startY, radius, UI_COLORS.sunCore, i % 2 === 0 ? 0.3 : 0.18);

    scene.tweens.add({
      targets: mote,
      x: startX + 34 + (i % 4) * 12,
      y: startY - 14 - (i % 3) * 8,
      alpha: { from: 0.12, to: 0.42 },
      duration: 4200 + (i % 5) * 900,
      yoyo: true,
      repeat: -1,
      ease: "Sine.easeInOut",
      delay: (i % 6) * 320,
    });
  }
}
