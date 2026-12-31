import { clamp } from "../engine/easings";
import type {
  BobbinConfig,
  BobbinInput,
  BobbinSnapshot,
  PlayfieldBounds,
  ThreadActionResult,
  ThreadLink,
  ThreadNode,
  Vec2,
} from "./types";

function distance(ax: number, ay: number, bx: number, by: number): number {
  return Math.hypot(bx - ax, by - ay);
}

function makeLinkId(a: string, b: string): string {
  return a < b ? `${a}::${b}` : `${b}::${a}`;
}

/**
 * Pure simulation core for the player-controlled Glyph Bobbin and two-node thread mechanics.
 */
export class BobbinSystem {
  private readonly bounds: PlayfieldBounds;
  private readonly moveSpeed: number;
  private readonly accel: number;
  private readonly friction: number;
  private readonly bobbinRadius: number;
  private readonly grabRadius: number;
  private readonly maxThreadLength: number;
  private readonly chainLinks: boolean;

  private readonly nodes: ThreadNode[];
  private readonly links: ThreadLink[] = [];

  private position: Vec2;
  private velocity: Vec2 = { x: 0, y: 0 };
  private activeAnchorId: string | null = null;
  private windingAngle = 0;
  private totalWoundDistance = 0;
  private readonly trail: Vec2[] = [];
  private readonly maxTrail = 20;

  constructor(nodes: readonly ThreadNode[], config: BobbinConfig) {
    this.nodes = nodes.map((node) => ({ ...node }));
    this.bounds = config.bounds;
    this.moveSpeed = config.moveSpeed ?? 290;
    this.accel = config.accel ?? 1850;
    this.friction = config.friction ?? 11;
    this.bobbinRadius = config.bobbinRadius ?? 12;
    this.grabRadius = config.grabRadius ?? 46;
    this.maxThreadLength = config.maxThreadLength ?? 560;
    this.chainLinks = config.chainLinks ?? false;

    this.position = {
      x: (this.bounds.left + this.bounds.right) / 2,
      y: (this.bounds.top + this.bounds.bottom) / 2,
    };
  }

  getNodes(): readonly ThreadNode[] {
    return this.nodes;
  }

  getLinks(): readonly ThreadLink[] {
    return this.links;
  }

  getTrail(): readonly Vec2[] {
    return this.trail;
  }

  getNodeById(id: string | null): ThreadNode | undefined {
    if (!id) {
      return undefined;
    }
    return this.nodes.find((node) => node.id === id);
  }

  getNearbyNode(): ThreadNode | undefined {
    let bestNode: ThreadNode | undefined;
    let bestDist = Infinity;

    for (const node of this.nodes) {
      const d = distance(this.position.x, this.position.y, node.x, node.y);
      if (d <= this.grabRadius && d < bestDist) {
        bestDist = d;
        bestNode = node;
      }
    }

    return bestNode;
  }

  update(dt: number, input: BobbinInput, externalForce?: Vec2): BobbinSnapshot {
    if (dt > 0) {
      const inputLen = Math.hypot(input.moveX, input.moveY);
      const dirX = inputLen > 0 ? input.moveX / inputLen : 0;
      const dirY = inputLen > 0 ? input.moveY / inputLen : 0;

      if (inputLen > 0) {
        this.velocity.x += dirX * this.accel * dt;
        this.velocity.y += dirY * this.accel * dt;
      } else {
        const damp = Math.exp(-this.friction * dt);
        this.velocity.x *= damp;
        this.velocity.y *= damp;
        if (Math.hypot(this.velocity.x, this.velocity.y) < 3) {
          this.velocity.x = 0;
          this.velocity.y = 0;
        }
      }

      // Apply external environmental forces such as desert wind gusts.
      if (externalForce) {
        this.velocity.x += externalForce.x * dt;
        this.velocity.y += externalForce.y * dt;
      }

      const speed = Math.hypot(this.velocity.x, this.velocity.y);
      const maxSpeed = externalForce && Math.hypot(externalForce.x, externalForce.y) > 0
        ? this.moveSpeed + 75
        : this.moveSpeed;
      if (speed > maxSpeed) {
        const scale = maxSpeed / speed;
        this.velocity.x *= scale;
        this.velocity.y *= scale;
      }

      const prevX = this.position.x;
      const prevY = this.position.y;
      this.position.x += this.velocity.x * dt;
      this.position.y += this.velocity.y * dt;

      // Softly constrain active thread stretch to maxThreadLength.
      const anchor = this.getNodeById(this.activeAnchorId);
      if (anchor) {
        const dx = this.position.x - anchor.x;
        const dy = this.position.y - anchor.y;
        const dist = Math.hypot(dx, dy);
        if (dist > this.maxThreadLength && dist > 0.0001) {
          const clampScale = this.maxThreadLength / dist;
          this.position.x = anchor.x + dx * clampScale;
          this.position.y = anchor.y + dy * clampScale;
        }
      }

      // Clamp player bobbin inside the sandstone courtyard playfield.
      this.position.x = clamp(
        this.position.x,
        this.bounds.left + this.bobbinRadius,
        this.bounds.right - this.bobbinRadius,
      );
      this.position.y = clamp(
        this.position.y,
        this.bounds.top + this.bobbinRadius,
        this.bounds.bottom - this.bobbinRadius,
      );

      // Update winding angle & wound distance when carrying an active thread.
      const stepDist = distance(prevX, prevY, this.position.x, this.position.y);
      if (anchor && stepDist > 0.01) {
        this.totalWoundDistance += stepDist;
        this.windingAngle = (this.windingAngle + stepDist * 0.09) % (Math.PI * 2);
      }

      this.trail.push({ x: this.position.x, y: this.position.y });
      if (this.trail.length > this.maxTrail) {
        this.trail.shift();
      }
    }

    return this.getSnapshot();
  }

  /**
   * Interacts with the nearest node to start anchoring or complete a two-node thread link.
   */
  triggerThreadAction(): ThreadActionResult {
    const nearby = this.getNearbyNode();
    if (!nearby) {
      return { type: "out-of-range" };
    }

    if (!this.activeAnchorId) {
      this.activeAnchorId = nearby.id;
      return { type: "anchored", node: nearby };
    }

    // Re-activating the same node cleanly cancels the active thread.
    if (this.activeAnchorId === nearby.id) {
      this.activeAnchorId = null;
      return { type: "cancelled" };
    }

    const fromNode = this.getNodeById(this.activeAnchorId);
    if (!fromNode) {
      this.activeAnchorId = nearby.id;
      return { type: "anchored", node: nearby };
    }

    const linkId = makeLinkId(fromNode.id, nearby.id);
    const exists = this.links.some((link) => link.id === linkId);
    if (exists) {
      this.activeAnchorId = null;
      return { type: "already-linked", from: fromNode, to: nearby };
    }

    const link: ThreadLink = {
      id: linkId,
      fromId: fromNode.id,
      toId: nearby.id,
    };
    this.links.push(link);
    this.activeAnchorId = this.chainLinks ? nearby.id : null;

    return { type: "linked", from: fromNode, to: nearby, link };
  }

  cancelActiveThread(): ThreadActionResult {
    if (!this.activeAnchorId) {
      return { type: "none" };
    }
    this.activeAnchorId = null;
    return { type: "cancelled" };
  }

  clearLinks(): void {
    this.links.length = 0;
    this.activeAnchorId = null;
  }

  removeLinkById(linkId: string): boolean {
    const index = this.links.findIndex((link) => link.id === linkId);
    if (index === -1) {
      return false;
    }
    this.links.splice(index, 1);
    return true;
  }

  reset(): void {
    this.links.length = 0;
    this.activeAnchorId = null;
    this.windingAngle = 0;
    this.totalWoundDistance = 0;
    this.velocity.x = 0;
    this.velocity.y = 0;
    this.trail.length = 0;
    this.position.x = (this.bounds.left + this.bounds.right) / 2;
    this.position.y = (this.bounds.top + this.bounds.bottom) / 2;
  }

  getSnapshot(): BobbinSnapshot {
    const anchor = this.getNodeById(this.activeAnchorId);
    const threadLength = anchor
      ? distance(anchor.x, anchor.y, this.position.x, this.position.y)
      : 0;
    const threadTension = anchor ? clamp(threadLength / this.maxThreadLength, 0, 1) : 0;
    const nearby = this.getNearbyNode();

    return {
      position: { ...this.position },
      velocity: { ...this.velocity },
      activeAnchorId: this.activeAnchorId,
      nearbyNodeId: nearby?.id ?? null,
      threadTension,
      threadLength,
      maxThreadLength: this.maxThreadLength,
      windingAngle: this.windingAngle,
      totalWoundDistance: this.totalWoundDistance,
      links: [...this.links],
      linkCount: this.links.length,
    };
  }
}
