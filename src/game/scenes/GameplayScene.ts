import Phaser from "phaser";
import { getGameSession, getGameStateManager } from "../core/GameServices";
import type { GameSessionSnapshot } from "../core/GameSession";
import { CanvasRenderLayer } from "../engine/CanvasRenderLayer";
import { createButton } from "../ui/createButton";
import { drawBackdrop, drawPanel } from "../ui/drawBackdrop";
import { CENTER_X, GAME_HEIGHT, GAME_WIDTH, UI_COLORS, UI_FONT_FAMILY, UI_TEXT } from "../ui/theme";

const MAX_DISPLAY_LIVES = 3;

export class GameplayScene extends Phaser.Scene {
  private scoreText?: Phaser.GameObjects.Text;
  private lifePips: Phaser.GameObjects.Graphics[] = [];
  private renderLayer?: CanvasRenderLayer;
  private telemetryText?: Phaser.GameObjects.Text;
  private showTelemetry = false;

  constructor() {
    super("gameplay");
  }

  create(): void {
    const stateManager = getGameStateManager(this.registry);
    const session = getGameSession(this.registry);
    const initialSnapshot = session.getSnapshot();
    const keyboard = this.input.keyboard;

    this.lifePips = [];
    drawBackdrop(this, { variant: "gameplay", includeDustMotes: true });

    // Top HUD bar.
    drawPanel(this, CENTER_X, 50, GAME_WIDTH - 48, 56, UI_COLORS.borderSubtle, 0.94);

    // Score readout on the left.
    this.add
      .text(46, 50, "SCORE", {
        color: UI_COLORS.textMuted,
        fontFamily: UI_FONT_FAMILY,
        fontSize: "12px",
        fontStyle: "bold",
      })
      .setOrigin(0, 0.5);
    this.scoreText = this.add
      .text(102, 50, "", {
        color: UI_COLORS.textGold,
        fontFamily: UI_FONT_FAMILY,
        fontSize: "22px",
        fontStyle: "bold",
      })
      .setOrigin(0, 0.5);

    // Lives pips centered in the HUD.
    this.add
      .text(CENTER_X - 72, 50, "LIVES", {
        color: UI_COLORS.textMuted,
        fontFamily: UI_FONT_FAMILY,
        fontSize: "12px",
        fontStyle: "bold",
      })
      .setOrigin(0, 0.5);

    for (let i = 0; i < MAX_DISPLAY_LIVES; i += 1) {
      const pip = this.add.graphics();
      pip.setPosition(CENTER_X - 10 + i * 28, 50);
      this.lifePips.push(pip);
    }

    const pauseGame = () => {
      if (stateManager.currentState !== "playing") {
        return;
      }
      stateManager.transitionTo("paused");
      this.scene.launch("pause");
      this.scene.pause();
    };

    createButton(this, {
      x: GAME_WIDTH - 92,
      y: 50,
      width: 112,
      height: 36,
      label: "Pause  (P)",
      variant: "ghost",
      fontSize: 13,
      onClick: pauseGame,
    });

    // Main sandstone courtyard playfield frame ready for core gameplay phases.
    drawPanel(this, CENTER_X, 286, GAME_WIDTH - 84, 376, UI_COLORS.borderAccent, 0.72);

    // Subtle inlaid courtyard tile grid for spatial readability.
    const floorGrid = this.add.graphics();
    floorGrid.lineStyle(1, UI_COLORS.threadLine, 0.42);
    const left = CENTER_X - (GAME_WIDTH - 84) / 2 + 18;
    const right = CENTER_X + (GAME_WIDTH - 84) / 2 - 18;
    const top = 286 - 376 / 2 + 18;
    const bottom = 286 + 376 / 2 - 18;
    for (let x = left; x <= right; x += 48) {
      floorGrid.lineBetween(x, top, x, bottom);
    }
    for (let y = top; y <= bottom; y += 48) {
      floorGrid.lineBetween(left, y, right, y);
    }

    this.add
      .text(CENTER_X, 248, "Sandstone Sanctum Ready", {
        color: UI_COLORS.textPrimary,
        fontFamily: UI_FONT_FAMILY,
        fontSize: "28px",
        fontStyle: "bold",
      })
      .setOrigin(0.5);
    this.add
      .text(
        CENTER_X,
        290,
        "Core glyph mechanics will weave here in upcoming phases.",
        UI_TEXT.body,
      )
      .setOrigin(0.5);
    this.add
      .text(
        CENTER_X,
        326,
        "Use prototype keys below to verify HUD scoring, lives, and game-over flow.",
        UI_TEXT.caption,
      )
      .setOrigin(0.5);

    this.renderLayer = new CanvasRenderLayer(this, 4);
    this.showTelemetry = false;
    this.telemetryText = this.add
      .text(GAME_WIDTH - 48, GAME_HEIGHT - 36, "", {
        color: UI_COLORS.textTeal,
        fontFamily: UI_FONT_FAMILY,
        fontSize: "12px",
      })
      .setOrigin(1, 0.5)
      .setVisible(false)
      .setDepth(10);

    // Bottom status / hint bar.
    this.add
      .text(
        CENTER_X,
        GAME_HEIGHT - 36,
        "P / Esc: Pause  ·  F: FPS  ·  Prototype Keys: S (+10 Score)  ·  L (-1 Life)",
        UI_TEXT.caption,
      )
      .setOrigin(0.5);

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

    const pauseKey = keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.P);
    const escKey = keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.ESC);
    const fpsKey = keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.F);
    const scoreKey = keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.S);
    const loseLifeKey = keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.L);
    const toggleTelemetry = () => {
      this.showTelemetry = !this.showTelemetry;
      this.telemetryText?.setVisible(this.showTelemetry);
    };
    const addScore = () => {
      session.awardPoints(10);
      this.renderLayer?.emitBurst(108, 50, UI_COLORS.accentGold, 16);
    };
    const loseLife = () => {
      session.loseLife();
      this.renderLayer?.emitBurst(CENTER_X, 50, UI_COLORS.accentRose, 18);
    };

    pauseKey.on("down", pauseGame);
    escKey.on("down", pauseGame);
    fpsKey.on("down", toggleTelemetry);
    scoreKey.on("down", addScore);
    loseLifeKey.on("down", loseLife);

    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      pauseKey.off("down", pauseGame);
      escKey.off("down", pauseGame);
      fpsKey.off("down", toggleTelemetry);
      scoreKey.off("down", addScore);
      loseLifeKey.off("down", loseLife);
      this.renderLayer?.destroy();
      this.renderLayer = undefined;
    });
  }

  update(_time: number, delta: number): void {
    const telemetry = this.renderLayer?.update(delta);
    if (telemetry && this.showTelemetry) {
      this.telemetryText?.setText(`${telemetry.fps} FPS · ${telemetry.particleCount} pts`);
    }
  }

  private updateHud(snapshot: GameSessionSnapshot): void {
    this.scoreText?.setText(`${snapshot.score}`);
    this.lifePips.forEach((pip, index) => {
      const alive = index < snapshot.lives;
      pip.clear();
      pip.fillStyle(alive ? UI_COLORS.accentTeal : UI_COLORS.bgDeep, alive ? 1 : 0.7);
      pip.lineStyle(1.5, alive ? UI_COLORS.accentGold : UI_COLORS.borderSubtle, 1);
      pip.beginPath();
      pip.moveTo(0, -8);
      pip.lineTo(8, 0);
      pip.lineTo(0, 8);
      pip.lineTo(-8, 0);
      pip.closePath();
      pip.fillPath();
      pip.strokePath();
    });
  }
}
