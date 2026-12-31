import Phaser from "phaser";
import { GameSession } from "./core/GameSession";
import { GAME_DIFFICULTY_KEY, GAME_SESSION_KEY, GAME_STATE_MANAGER_KEY } from "./core/GameServices";
import { GameStateManager } from "./core/GameStateManager";
import { GameOverScene } from "./scenes/GameOverScene";
import { GameplayScene } from "./scenes/GameplayScene";
import { InstructionsScene } from "./scenes/InstructionsScene";
import { PauseScene } from "./scenes/PauseScene";
import { StartScene } from "./scenes/StartScene";
import { VictoryScene } from "./scenes/VictoryScene";

export const gameConfig: Phaser.Types.Core.GameConfig = {
  type: Phaser.AUTO,
  width: 960,
  height: 540,
  backgroundColor: "#1b1411",
  scale: {
    mode: Phaser.Scale.FIT,
    autoCenter: Phaser.Scale.CENTER_BOTH,
  },
  scene: [StartScene, InstructionsScene, GameplayScene, PauseScene, GameOverScene, VictoryScene],
  callbacks: {
    preBoot: (game) => {
      game.registry.set(GAME_STATE_MANAGER_KEY, new GameStateManager());
      game.registry.set(GAME_SESSION_KEY, new GameSession());
      game.registry.set(GAME_DIFFICULTY_KEY, "weaver");
    },
  },
};
