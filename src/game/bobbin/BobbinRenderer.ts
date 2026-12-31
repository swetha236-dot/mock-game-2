import Phaser from "phaser";
import { easeInOutSine } from "../engine/easings";
import { UI_COLORS, UI_FONT_FAMILY } from "../ui/theme";
import type { BobbinSystem } from "./BobbinSystem";
import type { SeamPatternProgress } from "./SeamPatterns";
import type { BobbinSnapshot, ThreadNode } from "./types";

/**
 * Renders the two-node thread pedestals, stretched threads, completed links,
 * and the player-controlled Glyph Bobbin onto Phaser graphics layers.
 */
export class BobbinRenderer {
  private readonly graphics: Phaser.GameObjects.Graphics;
  private readonly nodeLabels = new Map<string, Phaser.GameObjects.Text>();

  constructor(scene: Phaser.Scene, system: BobbinSystem, depth = 6) {
    this.graphics = scene.add.graphics().setDepth(depth);

    for (const node of system.getNodes()) {
      const label = scene.add
        .text(node.x, node.y, node.label, {
          color: UI_COLORS.textPrimary,
          fontFamily: UI_FONT_FAMILY,
          fontSize: "13px",
          fontStyle: "bold",
        })
        .setOrigin(0.5)
        .setDepth(depth + 1);
      this.nodeLabels.set(node.id, label);
    }
  }

  render(
    system: BobbinSystem,
    snapshot: BobbinSnapshot,
    elapsed: number,
    patternProgress?: SeamPatternProgress,
  ): void {
    const g = this.graphics;
    g.clear();

    const pulse = easeInOutSine((Math.sin(elapsed * 3.1) + 1) / 2);

    // 0. Dashed golden ghost guides for remaining edges of the active seam pattern.
    if (patternProgress) {
      for (const edge of patternProgress.remainingEdges) {
        const from = system.getNodeById(edge.fromId);
        const to = system.getNodeById(edge.toId);
        if (!from || !to) {
          continue;
        }
        this.drawDashedLine(g, from.x, from.y, to.x, to.y, UI_COLORS.accentGold, 0.28 + pulse * 0.14);
      }
    }

    // 1. Completed two-node thread links.
    for (const link of snapshot.links) {
      const from = system.getNodeById(link.fromId);
      const to = system.getNodeById(link.toId);
      if (!from || !to) {
        continue;
      }

      // Outer luminous halo.
      g.lineStyle(8, UI_COLORS.accentTeal, 0.14 + pulse * 0.1);
      g.lineBetween(from.x, from.y, to.x, to.y);
      // Primary turquoise core strand.
      g.lineStyle(3, UI_COLORS.accentTeal, 0.92);
      g.lineBetween(from.x, from.y, to.x, to.y);
      // Inner gilded weave highlight.
      g.lineStyle(1.2, UI_COLORS.accentGold, 0.65 + pulse * 0.25);
      g.lineBetween(from.x, from.y, to.x, to.y);
    }

    // 2. Active live thread stretching from anchorA to the player bobbin.
    if (snapshot.activeAnchorId) {
      const anchor = system.getNodeById(snapshot.activeAnchorId);
      if (anchor) {
        const tension = snapshot.threadTension;
        const threadColor =
          tension > 0.85
            ? UI_COLORS.accentRose
            : tension > 0.55
              ? UI_COLORS.accentGold
              : UI_COLORS.accentTeal;

        g.lineStyle(6, threadColor, 0.16);
        g.lineBetween(anchor.x, anchor.y, snapshot.position.x, snapshot.position.y);
        g.lineStyle(2.4 + tension * 0.8, threadColor, 0.95);
        g.lineBetween(anchor.x, anchor.y, snapshot.position.x, snapshot.position.y);
      }
    }

    // 3. Anchor nodes (carved sandstone pedestals with glowing rune rings).
    for (const node of system.getNodes()) {
      this.drawNode(g, node, snapshot, pulse);
    }

    // 4. Player bobbin silk motion trail.
    const trail = system.getTrail();
    for (let i = 1; i < trail.length; i += 1) {
      const prev = trail[i - 1];
      const curr = trail[i];
      const progress = i / trail.length;
      g.lineStyle(1 + progress * 2.2, UI_COLORS.accentGold, progress * 0.34);
      g.lineBetween(prev.x, prev.y, curr.x, curr.y);
    }

    // 5. Player-controlled gilded Glyph Bobbin.
    this.drawPlayerBobbin(g, snapshot, pulse);
  }

  destroy(): void {
    for (const label of this.nodeLabels.values()) {
      label.destroy();
    }
    this.nodeLabels.clear();
    this.graphics.destroy();
  }

  private drawNode(
    g: Phaser.GameObjects.Graphics,
    node: ThreadNode,
    snapshot: BobbinSnapshot,
    pulse: number,
  ): void {
    const isAnchored = snapshot.activeAnchorId === node.id;
    const isNearby = snapshot.nearbyNodeId === node.id;
    const isLinked = snapshot.links.some(
      (link) => link.fromId === node.id || link.toId === node.id,
    );

    // Subtle proximity grab ring when the player bobbin is in latch range.
    if (isNearby) {
      g.lineStyle(1.8, UI_COLORS.accentGold, 0.45 + pulse * 0.4);
      g.strokeCircle(node.x, node.y, node.radius + 14 + pulse * 4);
    }

    // Sandstone pedestal disc.
    g.fillStyle(UI_COLORS.stoneDark, 0.96);
    g.fillCircle(node.x, node.y, node.radius + 5);
    g.lineStyle(
      isAnchored ? 2.6 : 1.8,
      isAnchored ? UI_COLORS.accentGold : isLinked ? UI_COLORS.accentTeal : UI_COLORS.stoneLight,
      0.95,
    );
    g.strokeCircle(node.x, node.y, node.radius + 5);

    // Inner glowing rune core.
    const coreColor = isAnchored
      ? UI_COLORS.accentGold
      : isLinked
        ? UI_COLORS.accentTeal
        : UI_COLORS.bgPanelAlt;
    g.fillStyle(coreColor, isAnchored || isLinked ? 0.35 + pulse * 0.2 : 0.9);
    g.fillCircle(node.x, node.y, node.radius - 1);
    g.lineStyle(1.2, isAnchored ? UI_COLORS.accentGold : UI_COLORS.accentTeal, 0.72);
    g.strokeCircle(node.x, node.y, node.radius - 1);

    const label = this.nodeLabels.get(node.id);
    if (label) {
      label.setColor(isAnchored ? UI_COLORS.textGold : UI_COLORS.textPrimary);
    }
  }

  private drawPlayerBobbin(
    g: Phaser.GameObjects.Graphics,
    snapshot: BobbinSnapshot,
    pulse: number,
  ): void {
    const { x, y } = snapshot.position;
    const isAnchored = snapshot.activeAnchorId !== null;
    const haloColor = isAnchored ? UI_COLORS.accentTeal : UI_COLORS.accentGold;

    // Soft outer halo.
    g.fillStyle(haloColor, 0.16 + pulse * 0.08);
    g.fillCircle(x, y, 20 + pulse * 3);

    // Active anchor ring & winding tension arc around bobbin when carrying a live thread.
    if (isAnchored) {
      g.lineStyle(1.4, UI_COLORS.accentTeal, 0.55);
      g.strokeCircle(x, y, 16);
      const startAngle = snapshot.windingAngle;
      const arcSpan = Math.max(0.4, snapshot.threadTension * Math.PI * 1.85);
      g.lineStyle(2.4, UI_COLORS.accentGold, 0.9);
      g.beginPath();
      g.arc(x, y, 20, startAngle, startAngle + arcSpan);
      g.strokePath();
    }

    // Gilded spool caps.
    g.fillStyle(UI_COLORS.accentGold, 1);
    g.fillRoundedRect(x - 11, y - 10, 22, 5, 2.5);
    g.fillRoundedRect(x - 11, y + 5, 22, 5, 2.5);

    // Wound oasis-turquoise thread body.
    g.fillStyle(UI_COLORS.accentTeal, 0.96);
    g.fillRoundedRect(x - 7.5, y - 5, 15, 10, 2.5);

    // Coiled thread lines.
    g.lineStyle(1.2, UI_COLORS.bgDeep, 0.65);
    g.lineBetween(x - 7, y - 1, x + 7, y - 1);
    g.lineBetween(x - 7, y + 2.5, x + 7, y + 2.5);
  }

  private drawDashedLine(
    g: Phaser.GameObjects.Graphics,
    ax: number,
    ay: number,
    bx: number,
    by: number,
    color: number,
    alpha: number,
  ): void {
    const dx = bx - ax;
    const dy = by - ay;
    const total = Math.hypot(dx, dy);
    if (total < 1) {
      return;
    }

    const dashLen = 10;
    const gapLen = 8;
    const step = dashLen + gapLen;
    g.lineStyle(1.8, color, alpha);

    for (let d = 0; d < total; d += step) {
      const startRatio = d / total;
      const endRatio = Math.min(total, d + dashLen) / total;
      g.lineBetween(
        ax + dx * startRatio,
        ay + dy * startRatio,
        ax + dx * endRatio,
        ay + dy * endRatio,
      );
    }
  }
}
