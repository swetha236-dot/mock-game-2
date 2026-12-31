import type { SeamPatternProgress } from "../bobbin/SeamPatterns";
import type { SpoolSnapshot } from "../bobbin/SpoolManager";
import type { LevelDefinition } from "./levels";

export interface LevelObjectiveStatus {
  readonly id: "pattern" | "efficiency" | "unscathed";
  readonly label: string;
  readonly met: boolean;
}

export interface LevelValidationInput {
  readonly level: LevelDefinition;
  readonly patternProgress: SeamPatternProgress;
  readonly spool: SpoolSnapshot;
  readonly livesLostInLevel: number;
}

export interface LevelValidationResult {
  readonly isComplete: boolean;
  readonly stars: number;
  readonly bonusScore: number;
  readonly objectives: readonly LevelObjectiveStatus[];
}

export const EFFICIENCY_STAR_THRESHOLD = 0.35;

/**
 * Evaluates primary and bonus objectives for a level and computes star rating & bonus score.
 */
export function validateLevelCompletion(input: LevelValidationInput): LevelValidationResult {
  const patternMet = input.patternProgress.isComplete;
  const efficiencyMet = input.spool.ratio >= EFFICIENCY_STAR_THRESHOLD;
  const unscathedMet = input.livesLostInLevel === 0;

  const objectives: LevelObjectiveStatus[] = [
    {
      id: "pattern",
      label: `Weave ${input.level.pattern.name} (${input.patternProgress.completedCount}/${input.patternProgress.totalCount})`,
      met: patternMet,
    },
    {
      id: "efficiency",
      label: `Spool remaining ≥ ${Math.round(EFFICIENCY_STAR_THRESHOLD * 100)}%`,
      met: efficiencyMet,
    },
    {
      id: "unscathed",
      label: "No lives lost",
      met: unscathedMet,
    },
  ];

  if (!patternMet) {
    return {
      isComplete: false,
      stars: 0,
      bonusScore: 0,
      objectives,
    };
  }

  const stars = 1 + (efficiencyMet ? 1 : 0) + (unscathedMet ? 1 : 0);
  const starBonus = (stars - 1) * 50;
  return {
    isComplete: true,
    stars,
    bonusScore: input.level.pattern.bonusPoints + starBonus,
    objectives,
  };
}
