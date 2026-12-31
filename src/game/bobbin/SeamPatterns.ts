import type { ThreadLink } from "./types";

export interface PatternEdge {
  readonly fromId: string;
  readonly toId: string;
}

export interface SeamPattern {
  readonly id: string;
  readonly name: string;
  readonly description: string;
  readonly edges: readonly PatternEdge[];
  readonly bonusPoints: number;
}

export interface SeamPatternProgress {
  readonly pattern: SeamPattern;
  readonly completedEdgeIds: readonly string[];
  readonly remainingEdges: readonly PatternEdge[];
  readonly completedCount: number;
  readonly totalCount: number;
  readonly ratio: number;
  readonly isComplete: boolean;
}

export function normalizeEdgeId(a: string, b: string): string {
  return a < b ? `${a}::${b}` : `${b}::${a}`;
}

export const SEAM_PATTERNS: readonly SeamPattern[] = [
  {
    id: "sun-diamond",
    name: "Sun Diamond",
    description: "Weave the outer diamond around the sanctum.",
    bonusPoints: 100,
    edges: [
      { fromId: "node-west", toId: "node-north" },
      { fromId: "node-north", toId: "node-east" },
      { fromId: "node-east", toId: "node-south" },
      { fromId: "node-south", toId: "node-west" },
    ],
  },
  {
    id: "sun-cross",
    name: "Sun Cross",
    description: "Bind all four cardinal nodes to the center sun.",
    bonusPoints: 120,
    edges: [
      { fromId: "node-west", toId: "node-center" },
      { fromId: "node-center", toId: "node-east" },
      { fromId: "node-north", toId: "node-center" },
      { fromId: "node-center", toId: "node-south" },
    ],
  },
  {
    id: "hourglass",
    name: "Sand Hourglass",
    description: "Cross the desert loom in a balanced hourglass seam.",
    bonusPoints: 150,
    edges: [
      { fromId: "node-west", toId: "node-north" },
      { fromId: "node-north", toId: "node-south" },
      { fromId: "node-south", toId: "node-east" },
      { fromId: "node-east", toId: "node-west" },
    ],
  },
];

/**
 * Evaluates how close the player's woven links are to completing a target seam pattern.
 */
export function evaluateSeamPattern(
  pattern: SeamPattern,
  links: readonly ThreadLink[],
): SeamPatternProgress {
  const linkIds = new Set(links.map((link) => normalizeEdgeId(link.fromId, link.toId)));
  const completedEdgeIds: string[] = [];
  const remainingEdges: PatternEdge[] = [];

  for (const edge of pattern.edges) {
    const edgeId = normalizeEdgeId(edge.fromId, edge.toId);
    if (linkIds.has(edgeId)) {
      completedEdgeIds.push(edgeId);
    } else {
      remainingEdges.push(edge);
    }
  }

  const totalCount = pattern.edges.length;
  const completedCount = completedEdgeIds.length;

  return {
    pattern,
    completedEdgeIds,
    remainingEdges,
    completedCount,
    totalCount,
    ratio: totalCount > 0 ? completedCount / totalCount : 1,
    isComplete: remainingEdges.length === 0 && totalCount > 0,
  };
}
