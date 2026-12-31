import { describe, expect, it } from "vitest";
import { evaluateSeamPattern, normalizeEdgeId } from "../bobbin/SeamPatterns";
import { LEVELS } from "./levels";
import { validateLevelCompletion } from "./LevelValidator";

describe("validateLevelCompletion", () => {
  it("marks level incomplete when the target seam pattern is unfinished", () => {
    const level = LEVELS[0];
    const progress = evaluateSeamPattern(level.pattern, []);
    const result = validateLevelCompletion({
      level,
      patternProgress: progress,
      spool: { remaining: 1800, maxThread: 1800, ratio: 1, isLow: false, isDepleted: false },
      livesLostInLevel: 0,
    });

    expect(result.isComplete).toBe(false);
    expect(result.stars).toBe(0);
    expect(result.bonusScore).toBe(0);
  });

  it("awards 3 stars and full bonus when all objectives are met", () => {
    const level = LEVELS[0];
    const links = level.pattern.edges.map((edge) => ({
      id: normalizeEdgeId(edge.fromId, edge.toId),
      fromId: edge.fromId,
      toId: edge.toId,
    }));
    const progress = evaluateSeamPattern(level.pattern, links);

    const result = validateLevelCompletion({
      level,
      patternProgress: progress,
      spool: { remaining: 900, maxThread: 1800, ratio: 0.5, isLow: false, isDepleted: false },
      livesLostInLevel: 0,
    });

    expect(result.isComplete).toBe(true);
    expect(result.stars).toBe(3);
    expect(result.bonusScore).toBe(level.pattern.bonusPoints + 100);
    expect(result.objectives.every((o) => o.met)).toBe(true);
  });

  it("awards 1 star when only the primary pattern objective is met", () => {
    const level = LEVELS[0];
    const links = level.pattern.edges.map((edge) => ({
      id: normalizeEdgeId(edge.fromId, edge.toId),
      fromId: edge.fromId,
      toId: edge.toId,
    }));
    const progress = evaluateSeamPattern(level.pattern, links);

    const result = validateLevelCompletion({
      level,
      patternProgress: progress,
      spool: { remaining: 180, maxThread: 1800, ratio: 0.1, isLow: true, isDepleted: false },
      livesLostInLevel: 1,
    });

    expect(result.isComplete).toBe(true);
    expect(result.stars).toBe(1);
    expect(result.bonusScore).toBe(level.pattern.bonusPoints);
  });
});
