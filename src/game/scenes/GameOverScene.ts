import Phaser from "phaser";
import { getGameSession, getGameStateManager } from "../core/GameServices";

export class GameOverScene extends Phaser.Scene {
  constructor() {
    super("game-over");
  }

  create(): void {
    const stateManager = getGameStateManager(this.registry);
    const { score } = getGameSession(this.registry).getSnapshot();

    this.add
      .text(480, 230, "Game Over", {
        color: "#f7f3e8",
        fontFamily: "system-ui, sans-serif",
        fontSize: "40px",
        fontStyle: "bold",
      })
      .setOrigin(0.5);
    this.add
      .text(480, 290, `Final score: ${score}`, {
        color: "#c5bfd8",
        fontFamily: "system-ui, sans-serif",
        fontSize: "20px",
      })
      .setOrigin(0.5);
    this.add
      .text(480, 340, "Press Enter to return to the menu", {
        color: "#c5bfd8",
        fontFamily: "system-ui, sans-serif",
        fontSize: "18px",
      })
      .setOrigin(0.5);

    this.input.keyboard?.once("keydown-ENTER", () => {
      stateManager.transitionTo("menu");
      this.scene.start("start");
    });
  }
}
