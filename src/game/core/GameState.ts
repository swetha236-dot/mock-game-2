export type GameState = "menu" | "playing" | "paused" | "game-over";

export const gameStateTransitions: Readonly<Record<GameState, readonly GameState[]>> = {
  menu: ["playing"],
  playing: ["paused", "game-over"],
  paused: ["playing", "menu"],
  "game-over": ["menu"],
};
