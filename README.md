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
    scenes/         Menu, instructions, gameplay, pause, and game-over scenes
    ui/             Theme tokens, reusable buttons, backdrop, and navigation helpers
    config.ts       Phaser game configuration
  main.ts          Browser entry point
  style.css        Page and canvas styling
index.html         Vite HTML entry point
```

## Game architecture

The state manager owns the lifecycle (`menu`, `instructions`, `playing`, `paused`,
and `game-over`) and rejects transitions that are not valid for the current state.
The session module owns score and lives independently from Phaser rendering.
Scenes use these shared services and reusable UI components to coordinate the
main menu, instructions screen, gameplay HUD, pause modal, and game-over summary
with both mouse and keyboard navigation.
