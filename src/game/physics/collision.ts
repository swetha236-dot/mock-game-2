import type { Vec2 } from "../bobbin/types";
import { clamp } from "../engine/easings";

export interface CircleBody {
  readonly x: number;
  readonly y: number;
  readonly radius: number;
}

/**
 * Returns true when two circular bodies overlap or touch.
 */
export function circleIntersectsCircle(a: CircleBody, b: CircleBody): boolean {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const radii = a.radius + b.radius;
  return dx * dx + dy * dy <= radii * radii;
}

/**
 * Computes the shortest distance from a point to a finite line segment [a, b].
 */
export function distancePointToSegment(p: Vec2, a: Vec2, b: Vec2): number {
  const abx = b.x - a.x;
  const aby = b.y - a.y;
  const lenSq = abx * abx + aby * aby;

  if (lenSq <= 0.000001) {
    return Math.hypot(p.x - a.x, p.y - a.y);
  }

  const apx = p.x - a.x;
  const apy = p.y - a.y;
  const t = clamp((apx * abx + apy * aby) / lenSq, 0, 1);
  const closestX = a.x + abx * t;
  const closestY = a.y + aby * t;
  return Math.hypot(p.x - closestX, p.y - closestY);
}

/**
 * Returns true when a circular body intersects a finite line segment [a, b].
 */
export function circleIntersectsSegment(circle: CircleBody, a: Vec2, b: Vec2): boolean {
  return distancePointToSegment(circle, a, b) <= circle.radius;
}
