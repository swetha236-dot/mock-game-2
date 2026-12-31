import Phaser from "phaser";
import { DIFFICULTY_PROFILES, type DifficultyId, type DifficultyProfile } from "./DifficultySystem";
import { GameSession } from "./GameSession";
import { GameStateManager } from "./GameStateManager";

export const GAME_STATE_MANAGER_KEY = "gameStateManager";
export const GAME_SESSION_KEY = "gameSession";
export const GAME_DIFFICULTY_KEY = "gameDifficulty";

export function getGameStateManager(registry: Phaser.Data.DataManager): GameStateManager {
  const service = registry.get(GAME_STATE_MANAGER_KEY);
  if (!(service instanceof GameStateManager)) {
    throw new Error("Game state manager was not initialized.");
  }
  return service;
}

export function getGameSession(registry: Phaser.Data.DataManager): GameSession {
  const service = registry.get(GAME_SESSION_KEY);
  if (!(service instanceof GameSession)) {
    throw new Error("Game session was not initialized.");
  }
  return service;
}

export function getGameDifficulty(registry: Phaser.Data.DataManager): DifficultyProfile {
  const id = registry.get(GAME_DIFFICULTY_KEY) as DifficultyId | undefined;
  return DIFFICULTY_PROFILES[id ?? "weaver"] ?? DIFFICULTY_PROFILES.weaver;
}

export function setGameDifficulty(registry: Phaser.Data.DataManager, id: DifficultyId): void {
  registry.set(GAME_DIFFICULTY_KEY, id);
}
