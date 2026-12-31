import Phaser from "phaser";
import { CENTER_X, UI_COLORS } from "../ui/theme";
import { AnimationClock } from "./AnimationClock";
import { easeInOutSine } from "./easings";
import { ParticleSystem } from "./ParticleSystem";

export interface RenderTelemetry {
  readonly fps: number;
  readonly particleCount: number;
  readonly elapsed: number;
}

interface TrailPoint {
  readonly x: number;
  readonly y: number;
}

const SANCTUM_CENTER_Y = 304;
const TRAIL_LENGTH = 26;

export interface CanvasRenderLayerOptions {
  depth?: number;
  showPreviewBobbin?: boolean;
}

/**
 * Coordinates frame-driven canvas animations, glyph trails, and particle rendering.
 */
export class CanvasRenderLayer {
  private readonly clock = new AnimationClock();
  private readonly particles = new ParticleSystem({ maxParticles: 160 });
  private readonly graphics: Phaser.GameObjects.Graphics;
  private readonly trail: TrailPoint[] = [];
  private readonly showPreviewBobbin: boolean;

  constructor(scene: Phaser.Scene, options: CanvasRenderLayerOptions = {}) {
    this.graphics = scene.add.graphics().setDepth(options.depth ?? 4);
    this.showPreviewBobbin = options.showPreviewBobbin ?? false;
  }

  emitBurst(x: number, y: number, color: number, count = 16): void {
    this.particles.emitBurst({
      x,
      y,
      color,
      count,
      minSpeed: 54,
      maxSpeed: 185,
      minLife: 0.42,
      maxLife: 0.85,
      radius: 3.2,
      gravity: 110,
    });
  }

  update(deltaMs: number): RenderTelemetry {
    const tick = this.clock.tick(deltaMs);
    this.particles.update(tick.dt);

    const t = tick.elapsed;
    const bobbinX = CENTER_X + Math.sin(t * 1.15) * 188;
    const bobbinY = SANCTUM_CENTER_Y + Math.sin(t * 2.3) * 52;

    this.trail.push({ x: bobbinX, y: bobbinY });
    if (this.trail.length > TRAIL_LENGTH) {
      this.trail.shift();
    }

    this.render(t, bobbinX, bobbinY);

    return {
      fps: tick.fps,
      particleCount: this.particles.count,
      elapsed: tick.elapsed,
    };
  }

  destroy(): void {
    this.particles.clear();
    this.trail.length = 0;
    this.graphics.destroy();
  }

  private render(elapsed: number, bobbinX: number, bobbinY: number): void {
    const g = this.graphics;
    g.clear();

    // Soft pulsing rune halos anchored in the sandstone sanctum corners.
    const pulse = easeInOutSine((Math.sin(elapsed * 2.2) + 1) / 2);
    const haloRadius = 10 + pulse * 8;
    const anchors = [
      { x: 64, y: 120 },
      { x: 896, y: 120 },
      { x: 64, y: 452 },
      { x: 896, y: 452 },
    ];

    for (const anchor of anchors) {
      g.lineStyle(1.4, UI_COLORS.accentTeal, 0.22 + pulse * 0.28);
      g.strokeCircle(anchor.x, anchor.y, haloRadius);
      g.fillStyle(UI_COLORS.accentGold, 0.4 + pulse * 0.35);
      g.fillCircle(anchor.x, anchor.y, 3);
    }

    if (this.showPreviewBobbin) {
      // Glowing woven thread trail behind the orbiting relic bobbin.
      for (let i = 1; i < this.trail.length; i += 1) {
        const prev = this.trail[i - 1];
        const curr = this.trail[i];
        const progress = i / this.trail.length;
        g.lineStyle(1 + progress * 2.5, UI_COLORS.accentTeal, progress * 0.42);
        g.lineBetween(prev.x, prev.y, curr.x, curr.y);
      }

      // Animated miniature Glyph Bobbin sprite drawn procedurally on the canvas layer.
      g.fillStyle(UI_COLORS.accentGold, 0.16 + pulse * 0.08);
      g.fillCircle(bobbinX, bobbinY, 16 + pulse * 3);
      g.fillStyle(UI_COLORS.accentGold, 0.96);
      g.fillRoundedRect(bobbinX - 9, bobbinY - 8, 18, 4, 2);
      g.fillRoundedRect(bobbinX - 9, bobbinY + 4, 18, 4, 2);
      g.fillStyle(UI_COLORS.accentTeal, 0.95);
      g.fillRoundedRect(bobbinX - 6, bobbinY - 4, 12, 8, 2);
    }

    // Active burst particles.
    for (const p of this.particles.activeParticles) {
      g.fillStyle(p.color, p.alpha);
      g.fillCircle(p.x, p.y, p.radius);
    }
  }
}
