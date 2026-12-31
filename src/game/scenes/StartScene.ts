import Phaser from "phaser";
import { getGameSession, getGameStateManager } from "../core/GameServices";

export class StartScene extends Phaser.Scene {
  constructor() {
    super("start");
  }

  create(): void {
    const stateManager = getGameStateManager(this.registry);
    const session = getGameSession(this.registry);

    this.add
      .text(480, 270, "Glyph Bobbin", {
        color: "#f7f3e8",
        fontFamily: "system-ui, sans-serif",
        fontSize: "48px",
        fontStyle: "bold",
      })
      .setOrigin(0.5);

    this.add
      .text(480, 330, "Press Enter to begin", {
        color: "#c5bfd8",
        fontFamily: "system-ui, sans-serif",
        fontSize: "20px",
      })
      .setOrigin(0.5);

    this.input.keyboard?.once("keydown-ENTER", () => {
      session.reset();
      stateManager.transitionTo("playing");
      this.scene.start("gameplay");
    });
  }
}
