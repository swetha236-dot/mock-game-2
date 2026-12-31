import type { PlayfieldBounds, ThreadLink, ThreadNode, Vec2 } from "../bobbin/types";
import { circleIntersectsCircle, circleIntersectsSegment } from "../physics/collision";

export interface SandSpout {
  id: string;
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  phase: number;
  cooldown: number;
}

export type CollisionEvent =
  | { readonly type: "bobbin-hit"; readonly spout: SandSpout }
  | { readonly type: "active-thread-cut"; readonly spout: SandSpout }
  | { readonly type: "link-snapped"; readonly spout: SandSpout; readonly link: ThreadLink };

export interface CollisionCheckInput {
  readonly bobbinPos: Vec2;
  readonly bobbinRadius: number;
  readonly activeAnchor: ThreadNode | undefined;
  readonly links: readonly ThreadLink[];
  readonly getNodeById: (id: string) => ThreadNode | undefined;
}

export const DEFAULT_SAND_SPOUTS: readonly Omit<SandSpout, "cooldown">[] = [
  { id: "spout-north", x: 356, y: 176, vx: 68, vy: 44, radius: 17, phase: 0 },
  { id: "spout-south", x: 604, y: 394, vx: -62, vy: -48, radius: 17, phase: Math.PI },
];

/**
 * Manages patrolling desert sand-spout hazards and checks collisions
 * against the player bobbin, live stretched thread, and completed woven links.
 */
export class SandSpoutSystem {
  private readonly bounds: PlayfieldBounds;
  private readonly spouts: SandSpout[];
  private bobbinInvulnTimer = 0;

  constructor(bounds: PlayfieldBounds, initialSpouts = DEFAULT_SAND_SPOUTS) {
    this.bounds = bounds;
    this.spouts = initialSpouts.map((spout) => ({ ...spout, cooldown: 0 }));
  }

  getSpouts(): readonly SandSpout[] {
    return this.spouts;
  }

  isBobbinInvulnerable(): boolean {
    return this.bobbinInvulnTimer > 0;
  }

  update(dt: number): void {
    if (dt <= 0) {
      return;
    }

    if (this.bobbinInvulnTimer > 0) {
      this.bobbinInvulnTimer = Math.max(0, this.bobbinInvulnTimer - dt);
    }

    for (const spout of this.spouts) {
      if (spout.cooldown > 0) {
        spout.cooldown = Math.max(0, spout.cooldown - dt);
      }

      spout.phase = (spout.phase + dt * 5.2) % (Math.PI * 2);
      spout.x += spout.vx * dt;
      spout.y += spout.vy * dt;

      if (spout.x - spout.radius < this.bounds.left) {
        spout.x = this.bounds.left + spout.radius;
        spout.vx = Math.abs(spout.vx);
      } else if (spout.x + spout.radius > this.bounds.right) {
        spout.x = this.bounds.right - spout.radius;
        spout.vx = -Math.abs(spout.vx);
      }

      if (spout.y - spout.radius < this.bounds.top) {
        spout.y = this.bounds.top + spout.radius;
        spout.vy = Math.abs(spout.vy);
      } else if (spout.y + spout.radius > this.bounds.bottom) {
        spout.y = this.bounds.bottom - spout.radius;
        spout.vy = -Math.abs(spout.vy);
      }
    }
  }

  detectCollisions(input: CollisionCheckInput): CollisionEvent[] {
    const events: CollisionEvent[] = [];

    for (const spout of this.spouts) {
      // 1. Bobbin vs. sand spout.
      if (
        this.bobbinInvulnTimer <= 0 &&
        circleIntersectsCircle(spout, {
          x: input.bobbinPos.x,
          y: input.bobbinPos.y,
          radius: input.bobbinRadius,
        })
      ) {
        this.bobbinInvulnTimer = 1.4;
        spout.cooldown = 0.8;
        events.push({ type: "bobbin-hit", spout });
        continue;
      }

      if (spout.cooldown > 0) {
        continue;
      }

      // 2. Active stretched thread vs. sand spout.
      if (
        input.activeAnchor &&
        circleIntersectsSegment(spout, input.activeAnchor, input.bobbinPos)
      ) {
        spout.cooldown = 1.1;
        events.push({ type: "active-thread-cut", spout });
        continue;
      }

      // 3. Completed woven thread link vs. sand spout.
      for (const link of input.links) {
        const from = input.getNodeById(link.fromId);
        const to = input.getNodeById(link.toId);
        if (!from || !to) {
          continue;
        }
        if (circleIntersectsSegment(spout, from, to)) {
          spout.cooldown = 1.4;
          events.push({ type: "link-snapped", spout, link });
          break;
        }
      }
    }

    return events;
  }

  reset(initialSpouts = DEFAULT_SAND_SPOUTS): void {
    this.bobbinInvulnTimer = 0;
    this.spouts.length = 0;
    for (const spout of initialSpouts) {
      this.spouts.push({ ...spout, cooldown: 0 });
    }
  }
}
