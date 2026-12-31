import Phaser from "phaser";

export class StartScene extends Phaser.Scene {
  constructor() {
    super("start");
  }

  create(): void {
    this.add
      .text(480, 270, "Glyph Bobbin", {
        color: "#f7f3e8",
        fontFamily: "system-ui, sans-serif",
        fontSize: "48px",
        fontStyle: "bold",
      })
      .setOrigin(0.5);
  }
}
