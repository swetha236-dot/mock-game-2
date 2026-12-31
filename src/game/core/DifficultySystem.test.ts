import { describe, expect, it } from "vitest";
import { LEVELS } from "../levels/levels";
import {
  applyDifficultyToLevel,
  DIFFICULTY_PROFILES,
  getNextDifficultyId,
} from "./DifficultySystem";

describe("DifficultySystem", () => {
  it("cycles cleanly through apprentice, weaver, and master profiles", () => {
    expect(getNextDifficultyId("apprentice")).toBe("weaver");
    expect(getNextDifficultyId("weaver")).toBe("master");
    expect(getNextDifficultyId("master")).toBe("apprentice");
  });

  it("scales spool limits, wind gusts, and sentry detection based on difficulty", () => {
    const level2 = LEVELS[1];
    const easy = applyDifficultyToLevel(level2, DIFFICULTY_PROFILES.apprentice);
    const hard = applyDifficultyToLevel(level2, DIFFICULTY_PROFILES.master);

    expect(easy.spoolMax).toBeGreaterThan(level2.spoolMax);
    expect(hard.spoolMax).toBeLessThan(level2.spoolMax);

    expect(easy.wind.x).toBeLessThan(level2.wind.x);
    expect(hard.wind.x).toBeGreaterThan(level2.wind.x);

    expect(easy.sentries[0].hearingRadius!).toBeLessThan(level2.sentries[0].hearingRadius!);
    expect(hard.sentries[0].hearingRadius!).toBeGreaterThan(level2.sentries[0].hearingRadius!);
  });
});
