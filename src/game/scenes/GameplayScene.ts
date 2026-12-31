import Phaser from "phaser";
import { getGameSession, getGameStateManager } from "../core/GameServices";
import type { GameSessionSnapshot } from "../core/GameSession";

export class GameplayScene extends Phaser.Scene {
  private scoreText?: Phaser.GameObjects.Text;
  private livesText?: Phaser.GameObjects.Text;

  constructor() {
    super("gameplay");
  }

  create(): void {
    const stateManager = getGameStateManager(this.registry);
    const session = getGameSession(this.registry);
    const initialSnapshot = session.getSnapshot();
    const keyboard = this.input.keyboard;

    this.add
      .text(480, 210, "Game systems ready", {
        color: "#f7f3e8",
        fontFamily: "system-ui, sans-serif",
        fontSize: "32px",
        fontStyle: "bold",
      })
      .setOrigin(0.5);
    this.add
      .text(480, 270, "S: score +10 | L: lose a life | P: pause", {
        color: "#c5bfd8",
        fontFamily: "system-ui, sans-serif",
        fontSize: "18px",
      })
      .setOrigin(0.5);

    this.scoreText = this.add.text(32, 24, "", {
      color: "#c5bfd8",
      fontFamily: "system-ui, sans-serif",
      fontSize: "18px",
    });
    this.livesText = this.add.text(32, 54, "", {
      color: "#c5bfd8",
      fontFamily: "system-ui, sans-serif",
      fontSize: "18px",
    });
    this.updateHud(initialSnapshot);

    const unsubscribe = session.onChange((snapshot) => {
      this.updateHud(snapshot);

      if (snapshot.isGameOver && stateManager.currentState === "playing") {
        stateManager.transitionTo("game-over");
        this.scene.start("game-over");
      }
    });
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, unsubscribe);

    if (!keyboard) {
      throw new Error("Keyboard input is unavailable in the gameplay scene.");
    }

    const pauseGame = () => {
      stateManager.transitionTo("paused");
      this.scene.launch("pause");
      this.scene.pause();
    };

    const pauseKey = keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.P);
    const scoreKey = keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.S);
    const loseLifeKey = keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.L);
    const addScore = () => session.awardPoints(10);
    const loseLife = () => session.loseLife();

    pauseKey.on("down", pauseGame);
    scoreKey.on("down", addScore);
    loseLifeKey.on("down", loseLife);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      pauseKey.off("down", pauseGame);
      scoreKey.off("down", addScore);
      loseLifeKey.off("down", loseLife);
    });
  }

  private updateHud(snapshot: GameSessionSnapshot): void {
    this.scoreText?.setText(`Score: ${snapshot.score}`);
    this.livesText?.setText(`Lives: ${snapshot.lives}`);
  }
}
