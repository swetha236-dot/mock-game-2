import { describe, expect, it } from "vitest";
import {
  circleIntersectsCircle,
  circleIntersectsSegment,
  distancePointToSegment,
} from "./collision";

describe("collision geometry", () => {
  it("detects circle-to-circle overlap accurately", () => {
    expect(
      circleIntersectsCircle({ x: 0, y: 0, radius: 10 }, { x: 15, y: 0, radius: 10 }),
    ).toBe(true);
    expect(
      circleIntersectsCircle({ x: 0, y: 0, radius: 10 }, { x: 25, y: 0, radius: 10 }),
    ).toBe(false);
  });

  it("computes point-to-segment distance for interior and endpoint projections", () => {
    expect(distancePointToSegment({ x: 50, y: 10 }, { x: 0, y: 0 }, { x: 100, y: 0 })).toBeCloseTo(10);
    expect(distancePointToSegment({ x: 120, y: 0 }, { x: 0, y: 0 }, { x: 100, y: 0 })).toBeCloseTo(20);
    expect(distancePointToSegment({ x: 3, y: 4 }, { x: 0, y: 0 }, { x: 0, y: 0 })).toBeCloseTo(5);
  });

  it("detects circle intersections with thread segments", () => {
    expect(
      circleIntersectsSegment({ x: 50, y: 12, radius: 15 }, { x: 0, y: 0 }, { x: 100, y: 0 }),
    ).toBe(true);
    expect(
      circleIntersectsSegment({ x: 50, y: 20, radius: 15 }, { x: 0, y: 0 }, { x: 100, y: 0 }),
    ).toBe(false);
  });
});
