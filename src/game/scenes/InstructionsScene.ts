import Phaser from "phaser";
import { getGameSession, getGameStateManager } from "../core/GameServices";
import { createButton } from "../ui/createButton";
import { drawBackdrop, drawPanel } from "../ui/drawBackdrop";
import { CENTER_X, CENTER_Y, GAME_HEIGHT, UI_COLORS, UI_FONT_FAMILY, UI_TEXT } from "../ui/theme";

interface ControlRow {
  readonly key: string;
  readonly description: string;
}

const CONTROL_ROWS: readonly ControlRow[] = [
  { key: "W A S D / Arrows", description: "Navigate menus (and player movement in upcoming phases)" },
  { key: "Enter / Space", description: "Confirm selection or start the run" },
  { key: "P / Esc", description: "Pause and resume active gameplay" },
  { key: "M", description: "Return to Main Menu from Pause or Game Over" },
  { key: "S / L", description: "Prototype controls: +10 score / lose 1 life" },
];

export class InstructionsScene extends Phaser.Scene {
  constructor() {
    super("instructions");
  }

  create(): void {
    const stateManager = getGameStateManager(this.registry);
    const session = getGameSession(this.registry);

    drawBackdrop(this, { variant: "subtle", includeDustMotes: true });
    drawPanel(this, CENTER_X, CENTER_Y - 14, 740, 412, UI_COLORS.borderSubtle, 0.96);

    this.add.text(CENTER_X, 96, "How to Play", UI_TEXT.title).setOrigin(0.5);
    this.add
      .text(CENTER_X, 130, "OBJECTIVE", UI_TEXT.heading)
      .setOrigin(0.5);
    this.add
      .text(
        CENTER_X,
        158,
        "Guide your bobbin to weave matching glyphs, build your score, and protect your 3 lives.",
        UI_TEXT.body,
      )
      .setOrigin(0.5);

    this.add.text(CENTER_X, 198, "CONTROLS & NAVIGATION", UI_TEXT.heading).setOrigin(0.5);

    CONTROL_ROWS.forEach((row, index) => {
      const y = 232 + index * 36;
      const badge = this.add.graphics();
      badge.fillStyle(UI_COLORS.bgPanelAlt, 1);
      badge.fillRoundedRect(160, y - 14, 168, 28, 6);
      badge.lineStyle(1, UI_COLORS.accentTeal, 0.65);
      badge.strokeRoundedRect(160, y - 14, 168, 28, 6);

      this.add
        .text(244, y, row.key, {
          color: UI_COLORS.textTeal,
          fontFamily: UI_FONT_FAMILY,
          fontSize: "13px",
          fontStyle: "bold",
        })
        .setOrigin(0.5);

      this.add
        .text(348, y, row.description, {
          color: UI_COLORS.textSecondary,
          fontFamily: UI_FONT_FAMILY,
          fontSize: "14px",
        })
        .setOrigin(0, 0.5);
    });

    const backToMenu = () => {
      stateManager.transitionTo("menu");
      this.scene.start("start");
    };

    const startGame = () => {
      session.reset();
      stateManager.transitionTo("playing");
      this.scene.start("gameplay");
    };

    createButton(this, {
      x: CENTER_X - 132,
      y: 422,
      width: 212,
      height: 44,
      label: "Back to Menu",
      variant: "secondary",
      onClick: backToMenu,
    });

    createButton(this, {
      x: CENTER_X + 132,
      y: 422,
      width: 212,
      height: 44,
      label: "Start Game",
      variant: "primary",
      onClick: startGame,
    });

    this.add
      .text(CENTER_X, GAME_HEIGHT - 36, "Esc: Back to Menu  ·  Enter: Start Game", UI_TEXT.caption)
      .setOrigin(0.5);

    const keyboard = this.input.keyboard;
    if (!keyboard) {
      return;
    }

    const escKey = keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.ESC);
    const enterKey = keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.ENTER);

    escKey.once("down", backToMenu);
    enterKey.once("down", startGame);

    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      escKey.off("down", backToMenu);
      enterKey.off("down", startGame);
    });
  }
}
