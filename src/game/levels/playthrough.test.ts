import { describe, expect, it } from "vitest";
import { BobbinSystem } from "../bobbin/BobbinSystem";
import { evaluateSeamPattern } from "../bobbin/SeamPatterns";
import { SpoolManager } from "../bobbin/SpoolManager";
import { SANCTUM_BOUNDS } from "../bobbin/types";
import { applyDifficultyToLevel, DIFFICULTY_PROFILES } from "../core/DifficultySystem";
import { DesertWindSystem } from "../world/DesertWindSystem";
import { SandSpoutSystem } from "../world/SandSpoutSystem";
import { SentrySystem } from "../world/SentrySystem";
import { LEVELS } from "./levels";
import { validateLevelCompletion } from "./LevelValidator";

describe("full level playthrough simulation", () => {
  it("completes Level 1 (First Loom) cleanly with 3 stars and no hazards", () => {
    const level = applyDifficultyToLevel(LEVELS[0], DIFFICULTY_PROFILES.weaver);
    const bobbin = new BobbinSystem(level.nodes, { bounds: SANCTUM_BOUNDS, chainLinks: true });
    const spool = new SpoolManager({ maxThread: level.spoolMax });
    const wind = new DesertWindSystem(level.wind);
    const spouts = new SandSpoutSystem(SANCTUM_BOUNDS, level.spouts);
    const sentries = new SentrySystem(level.sentries);

    expect(wind.isEnabled).toBe(false);
    expect(spouts.getSpouts()).toHaveLength(0);
    expect(sentries.getSentries()).toHaveLength(0);

    // Simulate weaving every edge in the Sun Diamond pattern.
    const links = level.pattern.edges.map((edge) => ({
      id: edge.fromId < edge.toId ? `${edge.fromId}::${edge.toId}` : `${edge.toId}::${edge.fromId}`,
      fromId: edge.fromId,
      toId: edge.toId,
    }));
    // Consume realistic thread length for weaving the diamond.
    expect(spool.consume(620)).toBe(false);
    const progress = evaluateSeamPattern(level.pattern, links);
    const validation = validateLevelCompletion({
      level,
      patternProgress: progress,
      spool: spool.getSnapshot(),
      livesLostInLevel: 0,
    });

    expect(bobbin.getNodes()).toHaveLength(4);
    expect(validation.isComplete).toBe(true);
    expect(validation.stars).toBe(3);
  });

  it("simulates Level 2 (Sanctum Tempest) with active sentries, wind gusts, and 6-node seal", () => {
    const level = applyDifficultyToLevel(LEVELS[1], DIFFICULTY_PROFILES.weaver);
    const wind = new DesertWindSystem(level.wind);
    const spouts = new SandSpoutSystem(SANCTUM_BOUNDS, level.spouts);
    const sentries = new SentrySystem(level.sentries);
    const spool = new SpoolManager({ maxThread: level.spoolMax });

    expect(wind.isEnabled).toBe(true);
    expect(spouts.getSpouts().length).toBeGreaterThan(0);
    expect(sentries.getSentries().length).toBeGreaterThanOrEqual(2);

    // Step simulation across a full wind gust cycle.
    let sawGust = false;
    for (let i = 0; i < 160; i += 1) {
      const snap = wind.update(0.05);
      if (snap.phase === "gust") {
        sawGust = true;
      }
      spouts.update(0.05);
      sentries.update(0.05, { x: 100, y: 120 });
    }
    expect(sawGust).toBe(true);

    // Verify acoustic alert triggers sentry investigation.
    sentries.emitSound(480, 286, 150);
    expect(sentries.getSentries().some((s) => s.state === "alert")).toBe(true);

    // Verify completing all 6 edges validates Level 2 cleanly.
    const links = level.pattern.edges.map((edge) => ({
      id: edge.fromId < edge.toId ? `${edge.fromId}::${edge.toId}` : `${edge.toId}::${edge.fromId}`,
      fromId: edge.fromId,
      toId: edge.toId,
    }));
    spool.consume(700);
    const progress = evaluateSeamPattern(level.pattern, links);
    const validation = validateLevelCompletion({
      level,
      patternProgress: progress,
      spool: spool.getSnapshot(),
      livesLostInLevel: 0,
    });
    expect(validation.isComplete).toBe(true);
    expect(validation.stars).toBe(3);
  });
});
