import Phaser from "phaser";
import { gameConfig } from "./game/config";
import "./style.css";

const gameContainer = document.querySelector<HTMLDivElement>("#game");

if (!gameContainer) {
  throw new Error('Could not find the game container element "#game".');
}

new Phaser.Game({
  ...gameConfig,
  parent: gameContainer,
});
