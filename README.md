# Glyph Bobbin

**Glyph Bobbin** is a 2D sandstone-desert puzzle action game built with **Phaser 3**, **TypeScript**, and **Vite**. Guide your gilded bobbin across ancient carved monolith sanctums, anchor and chain glowing threads between rune nodes, manage your finite spool, evade patrolling sand spouts and sound-sensitive sentries, and brace against shifting desert wind gusts.

## Features

- **Ancient Desert Aesthetic**: Procedural layered twilight sky, sun halo, drifting dust motes, receding dunes, and rune-lit sandstone monoliths.
- **Bobbin & Chained Thread Weaving**: Smooth velocity-based movement, live tension indicator, rotating winding arc, and undirected seam pattern completion (**Sun Diamond**, **Sanctum Seal**, **Sand Hourglass**).
- **Finite Spool Management**: Dynamic top-HUD spool gauge (`turquoise` → `gold` → `vermilion`) with low-thread alerts, depletion penalty, and pattern-completion thread bonuses.
- **Sand Spouts & Sound-Sensitive Sentries**: Exact circle-to-circle and circle-to-segment collision detection against active threads, completed seams, and the player bobbin. Anchoring/linking emits acoustic ripples that alert sentries patrolling the central walkway.
- **Dynamic Desert Winds**: Calm → telegraph warning → directional gust cycles with sweeping sand-streak visuals and physical forces pushing the bobbin.
- **Difficulty Profiles**: Select **Apprentice**, **Weaver**, or **Master** on the main menu (`D` key or click) to scale spool capacity, wind force, spout speed, and sentry detection.
- **Full Game States**: Main Menu, Instructions, Gameplay HUD (live objectives, wind badge, alert flash, floating popups), Pause modal, Instant Restart (`R`), Game Over, and Victory (**Sanctum Restored**).

## Controls

| Input | Action |
| --- | --- |
| `WASD` / `Arrow Keys` | Move the bobbin (overrides pointer target) |
| `Left-Click` / `Drag` | Steer smoothly toward cursor (or click a nearby node to latch) |
| `Space` / `E` | Anchor to a nearby node / complete a thread link |
| `X` / `Right-Click` | Cancel the active stretched thread |
| `P` / `Esc` | Pause and resume gameplay |
| `R` | Instant restart (during gameplay, Victory, or Game Over) |
| `D` | Cycle difficulty on Main Menu |
| `H` | Open Instructions from Main Menu |
| `F` | Toggle FPS & particle telemetry overlay |

## Levels

1. **Level 1 — First Loom**: Calm single-screen 4-node **Sun Diamond** puzzle with no winds, spouts, or sentries.
2. **Level 2 — Sanctum Tempest**: Advanced 6-node **Sanctum Seal** puzzle featuring active dual sentries, sand spouts, and desert wind gusts.
3. **Level 3 — Silent Citadel**: High-tension **Sand Hourglass** finale with stronger gusts and faster sentries.

## Project Structure

```text
public/
  assets/          Static assets served as-is
src/
  game/
    bobbin/        Bobbin physics, renderer, spool manager, seam patterns
    core/          State machine, session, services, difficulty profiles
    engine/        Animation clock, easings, particle system, canvas layer
    input/         Unified keyboard + mouse steering controller
    levels/        Data-driven level definitions, validator, playthrough tests
    physics/       Circle & line-segment collision geometry
    scenes/        Start, Instructions, Gameplay, Pause, GameOver, Victory
    ui/            Theme tokens, buttons, desert backdrop, floating feedback
    world/         Sand spouts, sound-sensitive sentries, desert wind systems
    config.ts      Phaser game configuration
  main.ts          Browser entry point
  style.css        Responsive viewport & canvas styling
index.html         HTML entry point
vite.config.ts     Production build & Phaser vendor chunking config
```

## Development & Verification

```sh
npm install        # Install dependencies
npm run dev        # Start local Vite dev server
npm run typecheck  # Run TypeScript strict type checking
npm test           # Run Vitest unit & level simulation suite
npm run build      # Typecheck and build production bundle to dist/
npm run preview    # Preview the production build locally
```

## Architecture

Core simulation modules (`core/`, `bobbin/`, `physics/`, `world/`, `levels/`, `input/`, `engine/`) are pure TypeScript with zero Phaser rendering dependency, making gameplay logic deterministic and thoroughly unit-tested with Vitest. Phaser scenes act as thin rendering and input coordinators reading shared services from the game registry.
