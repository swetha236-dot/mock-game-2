import Phaser from "phaser";
import { easeOutQuad } from "../engine/easings";
import { UI_FONT_FAMILY } from "./theme";

interface FloatingToast {
  readonly text: Phaser.GameObjects.Text;
  readonly startY: number;
  readonly riseDistance: number;
  age: number;
  readonly life: number;
}

/**
 * Lightweight manager for rising, fading floating feedback popups (+25, SNAP!, -1 LIFE).
 */
export class FloatingFeedback {
  private readonly scene: Phaser.Scene;
  private readonly depth: number;
  private toasts: FloatingToast[] = [];

  constructor(scene: Phaser.Scene, depth = 18) {
    this.scene = scene;
    this.depth = depth;
  }

  spawn(x: number, y: number, message: string, color: string, life = 1.05): void {
    const text = this.scene.add
      .text(x, y, message, {
        color,
        fontFamily: UI_FONT_FAMILY,
        fontSize: "15px",
        fontStyle: "bold",
        stroke: "#1b1411",
        strokeThickness: 3,
      })
      .setOrigin(0.5)
      .setDepth(this.depth);

    this.toasts.push({
      text,
      startY: y,
      riseDistance: 36,
      age: 0,
      life,
    });
  }

  update(dt: number): void {
    if (dt <= 0 || this.toasts.length === 0) {
      return;
    }

    const alive: FloatingToast[] = [];
    for (const toast of this.toasts) {
      toast.age += dt;
      if (toast.age >= toast.life) {
        toast.text.destroy();
        continue;
      }

      const t = toast.age / toast.life;
      const eased = easeOutQuad(t);
      toast.text.setY(toast.startY - toast.riseDistance * eased);
      toast.text.setAlpha(1 - t * t);
      alive.push(toast);
    }

    this.toasts = alive;
  }

  destroy(): void {
    for (const toast of this.toasts) {
      toast.text.destroy();
    }
    this.toasts = [];
  }
}
