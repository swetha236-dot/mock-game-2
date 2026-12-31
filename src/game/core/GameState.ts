export type GameState = "menu" | "instructions" | "playing" | "paused" | "game-over";

export const gameStateTransitions: Readonly<Record<GameState, readonly GameState[]>> = {
  menu: ["playing", "instructions"],
  instructions: ["menu", "playing"],
  playing: ["paused", "game-over"],
  paused: ["playing", "menu"],
  "game-over": ["menu", "playing"],
};
