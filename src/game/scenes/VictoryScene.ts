import Phaser from "phaser";
import { getGameDifficulty, getGameSession, getGameStateManager } from "../core/GameServices";
import { createButton, type UiButton } from "../ui/createButton";
import { drawBackdrop, drawPanel } from "../ui/drawBackdrop";
import { moveFocusIndex } from "../ui/navigation";
import { CENTER_X, CENTER_Y, GAME_HEIGHT, UI_COLORS, UI_FONT_FAMILY, UI_TEXT } from "../ui/theme";

export class VictoryScene extends Phaser.Scene {
  constructor() {
    super("victory");
  }

  create(): void {
    const stateManager = getGameStateManager(this.registry);
    const session = getGameSession(this.registry);
    const difficulty = getGameDifficulty(this.registry);
    const { score } = session.getSnapshot();

    drawBackdrop(this, { variant: "menu", includeDustMotes: true });
    drawPanel(this, CENTER_X, CENTER_Y - 6, 460, 344, UI_COLORS.accentGold, 0.96);

    this.add
      .text(CENTER_X, CENTER_Y - 126, "Sanctum Restored", {
        ...UI_TEXT.title,
        color: UI_COLORS.textGold,
      })
      .setOrigin(0.5);

    this.add
      .text(CENTER_X, CENTER_Y - 84, `Difficulty: ${difficulty.label}`, UI_TEXT.caption)
      .setOrigin(0.5);

    this.add.text(CENTER_X, CENTER_Y - 46, "FINAL SCORE", UI_TEXT.caption).setOrigin(0.5);
    this.add
      .text(CENTER_X, CENTER_Y - 12, `${score}`, {
        color: UI_COLORS.textTeal,
        fontFamily: UI_FONT_FAMILY,
        fontSize: "44px",
        fontStyle: "bold",
      })
      .setOrigin(0.5);

    const playAgain = () => {
      session.reset();
      stateManager.transitionTo("playing");
      this.scene.start("gameplay");
    };

    const returnToMenu = () => {
      stateManager.transitionTo("menu");
      this.scene.start("start");
    };

    let focusIndex = 0;
    const buttons: UiButton[] = [];
    const updateFocus = (nextIndex: number) => {
      focusIndex = nextIndex;
      buttons.forEach((button, index) => button.setFocused(index === focusIndex));
    };

    buttons.push(
      createButton(this, {
        x: CENTER_X,
        y: CENTER_Y + 52,
        width: 248,
        height: 48,
        label: "Play Again",
        variant: "primary",
        onClick: playAgain,
        onHover: () => updateFocus(0),
      }),
      createButton(this, {
        x: CENTER_X,
        y: CENTER_Y + 112,
        width: 248,
        height: 44,
        label: "Main Menu",
        variant: "secondary",
        onClick: returnToMenu,
        onHover: () => updateFocus(1),
      }),
    );

    updateFocus(0);

    this.add
      .text(CENTER_X, GAME_HEIGHT - 36, "Enter: Select  ·  R: Play Again  ·  M: Main Menu", UI_TEXT.caption)
      .setOrigin(0.5);

    const keyboard = this.input.keyboard;
    if (!keyboard) {
      return;
    }

    const onUp = () => updateFocus(moveFocusIndex(focusIndex, -1, buttons.length));
    const onDown = () => updateFocus(moveFocusIndex(focusIndex, 1, buttons.length));
    const onSelect = () => buttons[focusIndex]?.activate();

    const upKey = keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.UP);
    const downKey = keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.DOWN);
    const enterKey = keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.ENTER);
    const rKey = keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.R);
    const mKey = keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.M);

    upKey.on("down", onUp);
    downKey.on("down", onDown);
    enterKey.on("down", onSelect);
    rKey.once("down", playAgain);
    mKey.once("down", returnToMenu);

    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      upKey.off("down", onUp);
      downKey.off("down", onDown);
      enterKey.off("down", onSelect);
      rKey.off("down", playAgain);
      mKey.off("down", returnToMenu);
    });
  }
}
