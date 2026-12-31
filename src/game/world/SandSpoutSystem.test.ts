import { describe, expect, it } from "vitest";
import type { PlayfieldBounds, ThreadLink, ThreadNode } from "../bobbin/types";
import { SandSpoutSystem } from "./SandSpoutSystem";

const BOUNDS: PlayfieldBounds = { left: 0, right: 300, top: 0, bottom: 200 };
const NODES: readonly ThreadNode[] = [
  { id: "a", label: "A", x: 50, y: 100, radius: 16 },
  { id: "b", label: "B", x: 250, y: 100, radius: 16 },
];

describe("SandSpoutSystem", () => {
  it("moves spouts and bounces them cleanly inside playfield bounds", () => {
    const system = new SandSpoutSystem(BOUNDS, [
      { id: "s1", x: 280, y: 100, vx: 100, vy: 0, radius: 15, phase: 0 },
    ]);

    system.update(0.5);
    const [spout] = system.getSpouts();
    expect(spout.x).toBeLessThanOrEqual(BOUNDS.right - spout.radius);
    expect(spout.vx).toBeLessThan(0);
  });

  it("detects bobbin hit with invulnerability cooldown and cuts active threads", () => {
    const system = new SandSpoutSystem(BOUNDS, [
      { id: "s1", x: 150, y: 100, vx: 0, vy: 0, radius: 20, phase: 0 },
    ]);

    const firstHit = system.detectCollisions({
      bobbinPos: { x: 155, y: 100 },
      bobbinRadius: 12,
      activeAnchor: NODES[0],
      links: [],
      getNodeById: (id) => NODES.find((n) => n.id === id),
    });
    expect(firstHit.map((e) => e.type)).toEqual(["bobbin-hit"]);
    expect(system.isBobbinInvulnerable()).toBe(true);

    // Advance past spout cooldown, check active thread cut when bobbin moves away.
    system.update(1.0);
    const cutEvent = system.detectCollisions({
      bobbinPos: { x: 240, y: 100 },
      bobbinRadius: 12,
      activeAnchor: NODES[0],
      links: [],
      getNodeById: (id) => NODES.find((n) => n.id === id),
    });
    expect(cutEvent.map((e) => e.type)).toEqual(["active-thread-cut"]);
  });

  it("detects spout collisions against completed woven thread links", () => {
    const system = new SandSpoutSystem(BOUNDS, [
      { id: "s1", x: 150, y: 100, vx: 0, vy: 0, radius: 18, phase: 0 },
    ]);
    const links: ThreadLink[] = [{ id: "a::b", fromId: "a", toId: "b" }];

    const events = system.detectCollisions({
      bobbinPos: { x: 10, y: 10 },
      bobbinRadius: 12,
      activeAnchor: undefined,
      links,
      getNodeById: (id) => NODES.find((n) => n.id === id),
    });
    expect(events).toHaveLength(1);
    expect(events[0].type).toBe("link-snapped");
  });
});
