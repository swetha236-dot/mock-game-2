import type { LevelDefinition } from "../levels/levels";

export type DifficultyId = "apprentice" | "weaver" | "master";

export interface DifficultyProfile {
  readonly id: DifficultyId;
  readonly label: string;
  readonly description: string;
  readonly spoolMultiplier: number;
  readonly sentryHearingMultiplier: number;
  readonly sentrySpeedMultiplier: number;
  readonly windMultiplier: number;
  readonly spoutSpeedMultiplier: number;
  readonly scoreMultiplier: number;
}

export const DIFFICULTY_PROFILES: Readonly<Record<DifficultyId, DifficultyProfile>> = {
  apprentice: {
    id: "apprentice",
    label: "Apprentice",
    description: "Generous spool, calmer winds, shorter sentry hearing.",
    spoolMultiplier: 1.3,
    sentryHearingMultiplier: 0.78,
    sentrySpeedMultiplier: 0.82,
    windMultiplier: 0.7,
    spoutSpeedMultiplier: 0.8,
    scoreMultiplier: 0.85,
  },
  weaver: {
    id: "weaver",
    label: "Weaver",
    description: "Balanced spool limits, winds, and sentry awareness.",
    spoolMultiplier: 1.0,
    sentryHearingMultiplier: 1.0,
    sentrySpeedMultiplier: 1.0,
    windMultiplier: 1.0,
    spoutSpeedMultiplier: 1.0,
    scoreMultiplier: 1.0,
  },
  master: {
    id: "master",
    label: "Master",
    description: "Tight spool, fierce gusts, and sharp-eared sentries.",
    spoolMultiplier: 0.78,
    sentryHearingMultiplier: 1.24,
    sentrySpeedMultiplier: 1.22,
    windMultiplier: 1.28,
    spoutSpeedMultiplier: 1.24,
    scoreMultiplier: 1.35,
  },
};

export const DIFFICULTY_ORDER: readonly DifficultyId[] = ["apprentice", "weaver", "master"];

export function getNextDifficultyId(current: DifficultyId): DifficultyId {
  const idx = DIFFICULTY_ORDER.indexOf(current);
  return DIFFICULTY_ORDER[(idx + 1) % DIFFICULTY_ORDER.length];
}

export function getDifficultyProfile(id: DifficultyId): DifficultyProfile {
  return DIFFICULTY_PROFILES[id];
}

/**
 * Returns a new LevelDefinition scaled by the active difficulty profile.
 */
export function applyDifficultyToLevel(
  level: LevelDefinition,
  profile: DifficultyProfile,
): LevelDefinition {
  return {
    ...level,
    spoolMax: Math.max(400, Math.round(level.spoolMax * profile.spoolMultiplier)),
    wind: {
      x: Math.round(level.wind.x * profile.windMultiplier),
      y: Math.round(level.wind.y * profile.windMultiplier),
    },
    spouts: level.spouts.map((spout) => ({
      ...spout,
      vx: Math.round(spout.vx * profile.spoutSpeedMultiplier),
      vy: Math.round(spout.vy * profile.spoutSpeedMultiplier),
    })),
    sentries: level.sentries.map((sentry) => ({
      ...sentry,
      speed: Math.round(sentry.speed * profile.sentrySpeedMultiplier),
      hearingRadius: Math.round((sentry.hearingRadius ?? 136) * profile.sentryHearingMultiplier),
    })),
  };
}
