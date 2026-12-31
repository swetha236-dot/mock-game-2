import Phaser from "phaser";
import { getNextDifficultyId } from "../core/DifficultySystem";
import {
  getGameDifficulty,
  getGameSession,
  getGameStateManager,
  setGameDifficulty,
} from "../core/GameServices";
import { createButton, type UiButton } from "../ui/createButton";
import { drawBackdrop, drawBobbinEmblem } from "../ui/drawBackdrop";
import { moveFocusIndex } from "../ui/navigation";
import { CENTER_X, GAME_HEIGHT, UI_COLORS, UI_FONT_FAMILY, UI_TEXT } from "../ui/theme";

export class StartScene extends Phaser.Scene {
  constructor() {
    super("start");
  }

  create(): void {
    const stateManager = getGameStateManager(this.registry);
    const session = getGameSession(this.registry);

    drawBackdrop(this, { variant: "menu", includeDustMotes: true });
    drawBobbinEmblem(this, CENTER_X, 132);

    this.add.text(CENTER_X, 206, "GLYPH BOBBIN", UI_TEXT.display).setOrigin(0.5);
    this.add
      .text(CENTER_X, 250, "Weave runes. Keep the thread alive.", {
        color: UI_COLORS.textSecondary,
        fontFamily: UI_FONT_FAMILY,
        fontSize: "18px",
      })
      .setOrigin(0.5);

    const startGame = () => {
      session.reset();
      stateManager.transitionTo("playing");
      this.scene.start("gameplay");
    };

    const openInstructions = () => {
      stateManager.transitionTo("instructions");
      this.scene.start("instructions");
    };

    let focusIndex = 0;
    const buttons: UiButton[] = [];
    const updateFocus = (nextIndex: number) => {
      focusIndex = nextIndex;
      buttons.forEach((button, index) => button.setFocused(index === focusIndex));
    };

    let difficulty = getGameDifficulty(this.registry);
    let difficultyButton: UiButton | undefined;

    const cycleDifficulty = () => {
      const nextId = getNextDifficultyId(difficulty.id);
      setGameDifficulty(this.registry, nextId);
      difficulty = getGameDifficulty(this.registry);
      difficultyButton?.setLabel(`Difficulty: ${difficulty.label}`);
    };

    difficultyButton = createButton(this, {
      x: CENTER_X,
      y: 452,
      width: 248,
      height: 40,
      label: `Difficulty: ${difficulty.label}`,
      variant: "ghost",
      fontSize: 14,
      onClick: cycleDifficulty,
      onHover: () => updateFocus(2),
    });

    buttons.push(
      createButton(this, {
        x: CENTER_X,
        y: 332,
        width: 248,
        height: 52,
        label: "Play Game",
        variant: "primary",
        onClick: startGame,
        onHover: () => updateFocus(0),
      }),
      createButton(this, {
        x: CENTER_X,
        y: 396,
        width: 248,
        height: 46,
        label: "How to Play",
        variant: "secondary",
        onClick: openInstructions,
        onHover: () => updateFocus(1),
      }),
      difficultyButton,
    );

    updateFocus(0);

    this.add
      .text(CENTER_X, GAME_HEIGHT - 36, "Up/Down: Navigate  ·  Enter: Select  ·  H: Instructions  ·  D: Difficulty", UI_TEXT.caption)
      .setOrigin(0.5);

    const keyboard = this.input.keyboard;
    if (!keyboard) {
      return;
    }

    const onUp = () => updateFocus(moveFocusIndex(focusIndex, -1, buttons.length));
    const onDown = () => updateFocus(moveFocusIndex(focusIndex, 1, buttons.length));
    const onSelect = () => buttons[focusIndex]?.activate();

    const upKey = keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.UP);
    const wKey = keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.W);
    const downKey = keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.DOWN);
    const sKey = keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.S);
    const enterKey = keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.ENTER);
    const spaceKey = keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE);
    const hKey = keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.H);
    const dKey = keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.D);

    upKey.on("down", onUp);
    wKey.on("down", onUp);
    downKey.on("down", onDown);
    sKey.on("down", onDown);
    enterKey.on("down", onSelect);
    spaceKey.on("down", onSelect);
    hKey.once("down", openInstructions);
    dKey.on("down", cycleDifficulty);

    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      upKey.off("down", onUp);
      wKey.off("down", onUp);
      downKey.off("down", onDown);
      sKey.off("down", onDown);
      enterKey.off("down", onSelect);
      spaceKey.off("down", onSelect);
      hKey.off("down", openInstructions);
      dKey.off("down", cycleDifficulty);
    });
  }
}
