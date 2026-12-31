import Phaser from "phaser";
import { getGameStateManager } from "../core/GameServices";

export class PauseScene extends Phaser.Scene {
  constructor() {
    super("pause");
  }

  create(): void {
    const stateManager = getGameStateManager(this.registry);
    const keyboard = this.input.keyboard;

    if (!keyboard) {
      throw new Error("Keyboard input is unavailable in the pause scene.");
    }

    this.add
      .rectangle(480, 270, 960, 540, 0x16151f, 0.88)
      .setScrollFactor(0);
    this.add
      .text(480, 240, "Paused", {
        color: "#f7f3e8",
        fontFamily: "system-ui, sans-serif",
        fontSize: "40px",
        fontStyle: "bold",
      })
      .setOrigin(0.5);
    this.add
      .text(480, 300, "P to resume | M to return to menu", {
        color: "#c5bfd8",
        fontFamily: "system-ui, sans-serif",
        fontSize: "18px",
      })
      .setOrigin(0.5);

    const pauseKey = keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.P);
    const menuKey = keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.M);

    pauseKey.once("down", () => {
      stateManager.transitionTo("playing");
      this.scene.stop();
      this.scene.resume("gameplay");
    });

    menuKey.once("down", () => {
      stateManager.transitionTo("menu");
      this.scene.stop("gameplay");
      this.scene.start("start");
    });
  }
}
