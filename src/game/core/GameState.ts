export type GameState = "menu" | "instructions" | "playing" | "paused" | "game-over" | "victory";

export const gameStateTransitions: Readonly<Record<GameState, readonly GameState[]>> = {
  menu: ["playing", "instructions"],
  instructions: ["menu", "playing"],
  playing: ["paused", "game-over", "victory"],
  paused: ["playing", "menu"],
  "game-over": ["menu", "playing"],
  victory: ["menu", "playing"],
};
