import { describe, expect, it } from "vitest";
import { BobbinSystem } from "./BobbinSystem";
import type { PlayfieldBounds, ThreadNode } from "./types";

const BOUNDS: PlayfieldBounds = { left: 0, right: 400, top: 0, bottom: 200 };
const NODES: readonly ThreadNode[] = [
  { id: "a", label: "A", x: 100, y: 100, radius: 16 },
  { id: "b", label: "B", x: 300, y: 100, radius: 16 },
];

describe("BobbinSystem", () => {
  it("moves the player bobbin and clamps it inside playfield bounds", () => {
    const system = new BobbinSystem(NODES, { bounds: BOUNDS, moveSpeed: 400, accel: 4000, bobbinRadius: 10 });

    for (let i = 0; i < 40; i += 1) {
      system.update(0.05, { moveX: -1, moveY: 0 });
    }

    const snap = system.getSnapshot();
    expect(snap.position.x).toBe(10);
    expect(snap.position.y).toBe(100);
  });

  it("anchors to node A, stretches a live thread, and completes a two-node link with node B", () => {
    const system = new BobbinSystem(NODES, {
      bounds: BOUNDS,
      moveSpeed: 300,
      accel: 3000,
      grabRadius: 40,
      maxThreadLength: 250,
    });

    // Move left to reach node A.
    for (let i = 0; i < 20; i += 1) {
      system.update(0.05, { moveX: -1, moveY: 0 });
      if (system.getSnapshot().nearbyNodeId === "a") {
        break;
      }
    }
    const anchorResult = system.triggerThreadAction();
    expect(anchorResult.type).toBe("anchored");
    expect(system.getSnapshot().activeAnchorId).toBe("a");

    // Move right toward node B and verify thread tension grows.
    for (let i = 0; i < 30; i += 1) {
      system.update(0.05, { moveX: 1, moveY: 0 });
      if (system.getSnapshot().nearbyNodeId === "b") {
        break;
      }
    }
    expect(system.getSnapshot().threadTension).toBeGreaterThan(0.5);

    const linkResult = system.triggerThreadAction();
    expect(linkResult.type).toBe("linked");
    expect(system.getSnapshot().linkCount).toBe(1);
    expect(system.getSnapshot().activeAnchorId).toBeNull();
  });

  it("cancels an active anchor cleanly and resets state", () => {
    const system = new BobbinSystem(NODES, { bounds: BOUNDS, grabRadius: 120 });

    expect(system.triggerThreadAction().type).toBe("anchored");
    expect(system.cancelActiveThread().type).toBe("cancelled");
    expect(system.getSnapshot().activeAnchorId).toBeNull();

    system.reset();
    expect(system.getSnapshot().linkCount).toBe(0);
    expect(system.getSnapshot().totalWoundDistance).toBe(0);
    expect(system.getSnapshot().position).toEqual({ x: 200, y: 100 });
  });

  it("tracks thread winding distance and chains anchors when chainLinks is enabled", () => {
    const system = new BobbinSystem(NODES, {
      bounds: BOUNDS,
      moveSpeed: 300,
      accel: 3000,
      grabRadius: 40,
      chainLinks: true,
    });

    // Anchor to A.
    for (let i = 0; i < 20; i += 1) {
      system.update(0.05, { moveX: -1, moveY: 0 });
      if (system.getSnapshot().nearbyNodeId === "a") {
        break;
      }
    }
    expect(system.triggerThreadAction().type).toBe("anchored");

    // Weave to B.
    for (let i = 0; i < 30; i += 1) {
      system.update(0.05, { moveX: 1, moveY: 0 });
      if (system.getSnapshot().nearbyNodeId === "b") {
        break;
      }
    }
    expect(system.getSnapshot().totalWoundDistance).toBeGreaterThan(100);
    expect(system.triggerThreadAction().type).toBe("linked");
    expect(system.getSnapshot().activeAnchorId).toBe("b");

    system.clearLinks();
    expect(system.getSnapshot().linkCount).toBe(0);
    expect(system.getSnapshot().activeAnchorId).toBeNull();
  });
});
