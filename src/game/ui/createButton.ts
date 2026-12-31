import Phaser from "phaser";
import { UI_COLORS, UI_FONT_FAMILY } from "./theme";

export type ButtonVariant = "primary" | "secondary" | "ghost";

export interface UiButtonOptions {
  x: number;
  y: number;
  width?: number;
  height?: number;
  label: string;
  variant?: ButtonVariant;
  fontSize?: number;
  onClick: () => void;
  onHover?: () => void;
}

export interface UiButton {
  readonly container: Phaser.GameObjects.Container;
  setFocused(focused: boolean): void;
  activate(): void;
  setLabel(label: string): void;
}

interface VariantStyle {
  fill: number;
  fillHover: number;
  border: number;
  borderHover: number;
  text: string;
  alpha: number;
}

const VARIANT_STYLES: Readonly<Record<ButtonVariant, VariantStyle>> = {
  primary: {
    fill: UI_COLORS.accentGold,
    fillHover: UI_COLORS.accentGoldHover,
    border: UI_COLORS.accentGold,
    borderHover: 0xfff0d0,
    text: UI_COLORS.textDark,
    alpha: 1,
  },
  secondary: {
    fill: UI_COLORS.bgPanelAlt,
    fillHover: 0x463327,
    border: UI_COLORS.borderSubtle,
    borderHover: UI_COLORS.accentTeal,
    text: UI_COLORS.textPrimary,
    alpha: 0.96,
  },
  ghost: {
    fill: UI_COLORS.bgPanel,
    fillHover: UI_COLORS.bgPanelAlt,
    border: UI_COLORS.borderSubtle,
    borderHover: UI_COLORS.accentGold,
    text: UI_COLORS.textSecondary,
    alpha: 0.85,
  },
};

export function createButton(scene: Phaser.Scene, options: UiButtonOptions): UiButton {
  const width = options.width ?? 232;
  const height = options.height ?? 48;
  const variant = options.variant ?? "secondary";
  const fontSize = options.fontSize ?? 17;
  const style = VARIANT_STYLES[variant];
  const radius = 10;

  const container = scene.add.container(options.x, options.y);
  const bg = scene.add.graphics();
  const focusRing = scene.add.graphics();
  const labelText = scene.add
    .text(0, 0, options.label, {
      color: style.text,
      fontFamily: UI_FONT_FAMILY,
      fontSize: `${fontSize}px`,
      fontStyle: variant === "primary" ? "bold" : "600",
    })
    .setOrigin(0.5);

  let isHovered = false;
  let isPressed = false;
  let isFocused = false;

  const redraw = () => {
    const active = isHovered || isFocused;
    bg.clear();
    bg.fillStyle(active ? style.fillHover : style.fill, style.alpha);
    bg.fillRoundedRect(-width / 2, -height / 2, width, height, radius);
    bg.lineStyle(active ? 2 : 1.5, active ? style.borderHover : style.border, 1);
    bg.strokeRoundedRect(-width / 2, -height / 2, width, height, radius);

    focusRing.clear();
    if (isFocused) {
      focusRing.lineStyle(2, UI_COLORS.accentGold, 0.55);
      focusRing.strokeRoundedRect(-width / 2 - 4, -height / 2 - 4, width + 8, height + 8, radius + 3);
    }

    container.setScale(isPressed ? 0.97 : active ? 1.02 : 1);
  };

  redraw();

  const hitZone = scene.add
    .zone(0, 0, width, height)
    .setInteractive({ useHandCursor: true });

  hitZone.on("pointerover", () => {
    isHovered = true;
    redraw();
    options.onHover?.();
  });

  hitZone.on("pointerout", () => {
    isHovered = false;
    isPressed = false;
    redraw();
  });

  hitZone.on("pointerdown", () => {
    isPressed = true;
    redraw();
  });

  hitZone.on("pointerup", () => {
    const shouldActivate = isPressed;
    isPressed = false;
    redraw();
    if (shouldActivate) {
      options.onClick();
    }
  });

  container.add([focusRing, bg, labelText, hitZone]);

  return {
    container,
    setFocused(focused: boolean) {
      isFocused = focused;
      redraw();
    },
    activate() {
      options.onClick();
    },
    setLabel(label: string) {
      labelText.setText(label);
    },
  };
}
