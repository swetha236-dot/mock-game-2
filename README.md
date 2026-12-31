# Glyph Bobbin

Glyph Bobbin is a 2D game built with Phaser, TypeScript, and Vite.

## Requirements

- Node.js 20.19+ or 22.12+
- npm

## Getting started

```sh
npm install
npm run dev
```

Vite prints the local development URL after the server starts.

## Checks

```sh
npm run typecheck
npm run build
```

## Project structure

```text
public/
  assets/          Static assets served as-is
src/
  game/
    core/           State machine, session logic, and shared services
    scenes/         Menu, gameplay, pause, and game-over scenes
    config.ts       Phaser game configuration
  main.ts          Browser entry point
  style.css        Page and canvas styling
index.html         Vite HTML entry point
```

## Game architecture

The state manager owns the lifecycle (`menu`, `playing`, `paused`, and
`game-over`) and rejects transitions that are not valid for the current state.
The session module owns score and lives independently from Phaser rendering.
Scenes use these shared services to coordinate the menu, gameplay, pause, and
game-over flow. Gameplay systems can update the session through `awardPoints`
and `loseLife`; reaching zero lives moves the game to the game-over scene.
