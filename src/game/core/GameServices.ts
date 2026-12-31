import Phaser from "phaser";
import { GameSession } from "./GameSession";
import { GameStateManager } from "./GameStateManager";

export const GAME_STATE_MANAGER_KEY = "gameStateManager";
export const GAME_SESSION_KEY = "gameSession";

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
