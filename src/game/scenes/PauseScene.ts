import Phaser from "phaser";
import { getGameSession, getGameStateManager } from "../core/GameServices";
import { createButton, type UiButton } from "../ui/createButton";
import { drawPanel } from "../ui/drawBackdrop";
import { moveFocusIndex } from "../ui/navigation";
import { CENTER_X, CENTER_Y, GAME_HEIGHT, GAME_WIDTH, UI_COLORS, UI_TEXT } from "../ui/theme";

export class PauseScene extends Phaser.Scene {
  constructor() {
    super("pause");
  }

  create(): void {
    const stateManager = getGameStateManager(this.registry);
    const session = getGameSession(this.registry);
    const keyboard = this.input.keyboard;

    this.add
      .rectangle(CENTER_X, CENTER_Y, GAME_WIDTH, GAME_HEIGHT, UI_COLORS.bgDeep, 0.78)
      .setScrollFactor(0);
    drawPanel(this, CENTER_X, CENTER_Y, 380, 320, UI_COLORS.borderAccent, 0.98);

    this.add.text(CENTER_X, CENTER_Y - 112, "Paused", UI_TEXT.title).setOrigin(0.5);

    const resumeGame = () => {
      stateManager.transitionTo("playing");
      this.scene.stop();
      this.scene.resume("gameplay");
    };

    const restartGame = () => {
      session.reset();
      stateManager.transitionTo("playing");
      this.scene.stop("gameplay");
      this.scene.start("gameplay");
    };

    const returnToMenu = () => {
      stateManager.transitionTo("menu");
      this.scene.stop("gameplay");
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
        y: CENTER_Y - 40,
        width: 240,
        height: 46,
        label: "Resume Game",
        variant: "primary",
        onClick: resumeGame,
        onHover: () => updateFocus(0),
      }),
      createButton(this, {
        x: CENTER_X,
        y: CENTER_Y + 20,
        width: 240,
        height: 44,
        label: "Restart Run",
        variant: "secondary",
        onClick: restartGame,
        onHover: () => updateFocus(1),
      }),
      createButton(this, {
        x: CENTER_X,
        y: CENTER_Y + 78,
        width: 240,
        height: 44,
        label: "Main Menu",
        variant: "ghost",
        onClick: returnToMenu,
        onHover: () => updateFocus(2),
      }),
    );

    updateFocus(0);

    this.add
      .text(CENTER_X, CENTER_Y + 132, "P / Esc: Resume  ·  M: Main Menu", UI_TEXT.caption)
      .setOrigin(0.5);

    if (!keyboard) {
      return;
    }

    const onUp = () => updateFocus(moveFocusIndex(focusIndex, -1, buttons.length));
    const onDown = () => updateFocus(moveFocusIndex(focusIndex, 1, buttons.length));
    const onSelect = () => buttons[focusIndex]?.activate();

    const upKey = keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.UP);
    const downKey = keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.DOWN);
    const enterKey = keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.ENTER);
    const pauseKey = keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.P);
    const escKey = keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.ESC);
    const menuKey = keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.M);

    upKey.on("down", onUp);
    downKey.on("down", onDown);
    enterKey.on("down", onSelect);
    pauseKey.once("down", resumeGame);
    escKey.once("down", resumeGame);
    menuKey.once("down", returnToMenu);

    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      upKey.off("down", onUp);
      downKey.off("down", onDown);
      enterKey.off("down", onSelect);
      pauseKey.off("down", resumeGame);
      escKey.off("down", resumeGame);
      menuKey.off("down", returnToMenu);
    });
  }
}
