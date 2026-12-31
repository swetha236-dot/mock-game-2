import { describe, expect, it } from "vitest";
import { getLevelByIndex, LEVELS } from "./levels";

describe("levels", () => {
  it("configures Level 1 as a calm single-screen puzzle with no winds or spouts", () => {
    const level1 = LEVELS[0];

    expect(level1.number).toBe(1);
    expect(level1.wind).toEqual({ x: 0, y: 0 });
    expect(level1.spouts).toHaveLength(0);
    expect(level1.spoolMax).toBeGreaterThanOrEqual(1500);
    expect(level1.nodes.length).toBeGreaterThanOrEqual(4);
  });

  it("ensures every level pattern edge references valid level nodes", () => {
    for (const level of LEVELS) {
      const nodeIds = new Set(level.nodes.map((n) => n.id));
      for (const edge of level.pattern.edges) {
        expect(nodeIds.has(edge.fromId)).toBe(true);
        expect(nodeIds.has(edge.toId)).toBe(true);
      }
    }
  });

  it("wraps level indices safely via getLevelByIndex", () => {
    expect(getLevelByIndex(0).id).toBe(LEVELS[0].id);
    expect(getLevelByIndex(LEVELS.length).id).toBe(LEVELS[0].id);
  });
});
