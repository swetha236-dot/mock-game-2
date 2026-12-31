import { describe, expect, it } from "vitest";
import { evaluateSeamPattern, normalizeEdgeId, SEAM_PATTERNS } from "./SeamPatterns";
import type { ThreadLink } from "./types";

describe("SeamPatterns", () => {
  it("matches edges regardless of weaving direction", () => {
    const pattern = SEAM_PATTERNS[0]; // Sun Diamond
    const links: ThreadLink[] = [
      {
        id: normalizeEdgeId("node-north", "node-west"),
        fromId: "node-north",
        toId: "node-west",
      },
      {
        id: normalizeEdgeId("node-east", "node-north"),
        fromId: "node-east",
        toId: "node-north",
      },
    ];

    const progress = evaluateSeamPattern(pattern, links);
    expect(progress.completedCount).toBe(2);
    expect(progress.remainingEdges).toHaveLength(2);
    expect(progress.isComplete).toBe(false);
    expect(progress.ratio).toBeCloseTo(0.5);
  });

  it("marks a pattern complete once all required edges are woven", () => {
    const pattern = SEAM_PATTERNS[1]; // Sun Cross
    const links: ThreadLink[] = pattern.edges.map((edge) => ({
      id: normalizeEdgeId(edge.fromId, edge.toId),
      fromId: edge.toId,
      toId: edge.fromId,
    }));

    const progress = evaluateSeamPattern(pattern, links);
    expect(progress.isComplete).toBe(true);
    expect(progress.remainingEdges).toHaveLength(0);
    expect(progress.ratio).toBe(1);
  });
});
