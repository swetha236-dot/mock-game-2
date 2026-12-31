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
    scenes/        Phaser scenes
    config.ts      Phaser game configuration
  main.ts          Browser entry point
  style.css        Page and canvas styling
index.html         Vite HTML entry point
```
