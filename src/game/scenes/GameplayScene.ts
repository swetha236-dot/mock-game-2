import Phaser from "phaser";
import { BobbinRenderer } from "../bobbin/BobbinRenderer";
import { BobbinSystem } from "../bobbin/BobbinSystem";
import { evaluateSeamPattern, type SeamPatternProgress } from "../bobbin/SeamPatterns";
import { SpoolManager, type SpoolSnapshot } from "../bobbin/SpoolManager";
import { SANCTUM_BOUNDS, type BobbinSnapshot } from "../bobbin/types";
import { applyDifficultyToLevel } from "../core/DifficultySystem";
import { getGameDifficulty, getGameSession, getGameStateManager } from "../core/GameServices";
import type { GameSessionSnapshot } from "../core/GameSession";
import { CanvasRenderLayer } from "../engine/CanvasRenderLayer";
import { PlayerInputController } from "../input/PlayerInputController";
import { getLevelByIndex, LEVELS, type LevelDefinition } from "../levels/levels";
import { validateLevelCompletion, type LevelValidationResult } from "../levels/LevelValidator";
import { DesertWindRenderer } from "../world/DesertWindRenderer";
import { DesertWindSystem, type WindSnapshot } from "../world/DesertWindSystem";
import { SandSpoutRenderer } from "../world/SandSpoutRenderer";
import { SandSpoutSystem } from "../world/SandSpoutSystem";
import { SentryRenderer } from "../world/SentryRenderer";
import { SentrySystem } from "../world/SentrySystem";
import { createButton } from "../ui/createButton";
import { drawBackdrop, drawPanel } from "../ui/drawBackdrop";
import { FloatingFeedback } from "../ui/FloatingFeedback";
import { CENTER_X, GAME_HEIGHT, GAME_WIDTH, UI_COLORS, UI_FONT_FAMILY, UI_TEXT } from "../ui/theme";

const MAX_DISPLAY_LIVES = 3;
const SPOOL_PATTERN_BONUS = 360;
const SPOOL_BAR_X = 562;
const SPOOL_BAR_Y = 50;
const SPOOL_BAR_WIDTH = 132;
const SPOOL_BAR_HEIGHT = 12;

interface MoveKeys {
  up: Phaser.Input.Keyboard.Key;
  down: Phaser.Input.Keyboard.Key;
  left: Phaser.Input.Keyboard.Key;
  right: Phaser.Input.Keyboard.Key;
  w: Phaser.Input.Keyboard.Key;
  a: Phaser.Input.Keyboard.Key;
  s: Phaser.Input.Keyboard.Key;
  d: Phaser.Input.Keyboard.Key;
}

export class GameplayScene extends Phaser.Scene {
  private scoreText?: Phaser.GameObjects.Text;
  private levelText?: Phaser.GameObjects.Text;
  private objectiveText?: Phaser.GameObjects.Text;
  private windBadgeText?: Phaser.GameObjects.Text;
  private spoolText?: Phaser.GameObjects.Text;
  private alertFlash?: Phaser.GameObjects.Rectangle;
  private alertFlashAlpha = 0;
  private floatingFeedback?: FloatingFeedback;
  private spoolBar?: Phaser.GameObjects.Graphics;
  private statusText?: Phaser.GameObjects.Text;
  private lifePips: Phaser.GameObjects.Graphics[] = [];
  private renderLayer?: CanvasRenderLayer;
  private bobbinSystem?: BobbinSystem;
  private bobbinRenderer?: BobbinRenderer;
  private currentLevelIndex = 0;
  private currentLevel: LevelDefinition = getLevelByIndex(0);
  private inputController?: PlayerInputController;
  private pointerReticle?: Phaser.GameObjects.Graphics;
  private spoolManager?: SpoolManager;
  private spoutSystem?: SandSpoutSystem;
  private spoutRenderer?: SandSpoutRenderer;
  private sentrySystem?: SentrySystem;
  private sentryRenderer?: SentryRenderer;
  private windSystem?: DesertWindSystem;
  private windRenderer?: DesertWindRenderer;
  private hazardBannerTimer = 0;
  private hazardBannerText = "";
  private lastWoundDistance = 0;
  private depletionBannerTimer = 0;
  private livesLostInLevel = 0;
  private transitionTimer = 0;
  private transitionOverlay?: Phaser.GameObjects.Container;
  private completionBannerTimer = 0;
  private lastCompletedName = "";
  private moveKeys?: MoveKeys;
  private telemetryText?: Phaser.GameObjects.Text;
  private showTelemetry = false;

  constructor() {
    super("gameplay");
  }

  create(): void {
    const stateManager = getGameStateManager(this.registry);
    const session = getGameSession(this.registry);
    const initialSnapshot = session.getSnapshot();
    const keyboard = this.input.keyboard;

    this.lifePips = [];
    drawBackdrop(this, { variant: "gameplay", includeDustMotes: true });

    // Top HUD bar.
    drawPanel(this, CENTER_X, 50, GAME_WIDTH - 48, 56, UI_COLORS.borderSubtle, 0.94);

    // Score readout on the left.
    this.add
      .text(46, 50, "SCORE", {
        color: UI_COLORS.textMuted,
        fontFamily: UI_FONT_FAMILY,
        fontSize: "12px",
        fontStyle: "bold",
      })
      .setOrigin(0, 0.5);
    this.scoreText = this.add
      .text(102, 50, "", {
        color: UI_COLORS.textGold,
        fontFamily: UI_FONT_FAMILY,
        fontSize: "22px",
        fontStyle: "bold",
      })
      .setOrigin(0, 0.5);

    // Lives pips positioned slightly left of center to make room for the spool meter.
    this.add
      .text(CENTER_X - 188, 50, "LIVES", {
        color: UI_COLORS.textMuted,
        fontFamily: UI_FONT_FAMILY,
        fontSize: "12px",
        fontStyle: "bold",
      })
      .setOrigin(0, 0.5);

    for (let i = 0; i < MAX_DISPLAY_LIVES; i += 1) {
      const pip = this.add.graphics();
      pip.setPosition(CENTER_X - 130 + i * 26, 50);
      this.lifePips.push(pip);
    }

    // Spool resource gauge inside the top HUD bar.
    this.add
      .text(SPOOL_BAR_X - 54, SPOOL_BAR_Y, "SPOOL", {
        color: UI_COLORS.textMuted,
        fontFamily: UI_FONT_FAMILY,
        fontSize: "12px",
        fontStyle: "bold",
      })
      .setOrigin(0, 0.5);
    this.spoolBar = this.add.graphics();
    this.spoolText = this.add
      .text(SPOOL_BAR_X + SPOOL_BAR_WIDTH + 8, SPOOL_BAR_Y, "100%", {
        color: UI_COLORS.textTeal,
        fontFamily: UI_FONT_FAMILY,
        fontSize: "13px",
        fontStyle: "bold",
      })
      .setOrigin(0, 0.5);

    const pauseGame = () => {
      if (stateManager.currentState !== "playing") {
        return;
      }
      stateManager.transitionTo("paused");
      this.scene.launch("pause");
      this.scene.pause();
    };

    createButton(this, {
      x: GAME_WIDTH - 92,
      y: 50,
      width: 112,
      height: 36,
      label: "Pause  (P)",
      variant: "ghost",
      fontSize: 13,
      onClick: pauseGame,
    });

    // Main sandstone courtyard playfield frame.
    drawPanel(this, CENTER_X, 286, GAME_WIDTH - 84, 376, UI_COLORS.borderAccent, 0.72);

    // Subtle inlaid courtyard tile grid for spatial readability.
    const floorGrid = this.add.graphics();
    floorGrid.lineStyle(1, UI_COLORS.threadLine, 0.42);
    const left = CENTER_X - (GAME_WIDTH - 84) / 2 + 18;
    const right = CENTER_X + (GAME_WIDTH - 84) / 2 - 18;
    const top = 286 - 376 / 2 + 18;
    const bottom = 286 + 376 / 2 - 18;
    for (let x = left; x <= right; x += 48) {
      floorGrid.lineBetween(x, top, x, bottom);
    }
    for (let y = top; y <= bottom; y += 48) {
      floorGrid.lineBetween(left, y, right, y);
    }

    this.levelText = this.add
      .text(68, 128, "", {
        color: UI_COLORS.textGold,
        fontFamily: UI_FONT_FAMILY,
        fontSize: "12px",
        fontStyle: "bold",
      })
      .setOrigin(0, 0.5)
      .setDepth(8);

    this.statusText = this.add
      .text(CENTER_X + 36, 128, "", {
        color: UI_COLORS.textSecondary,
        fontFamily: UI_FONT_FAMILY,
        fontSize: "14px",
      })
      .setOrigin(0.5)
      .setDepth(8);

    // Initialize Level 1 (calm introductory single-screen puzzle, no active desert winds).
    this.currentLevelIndex = 0;
    this.livesLostInLevel = 0;
    this.transitionTimer = 0;
    this.completionBannerTimer = 0;
    this.depletionBannerTimer = 0;
    this.hazardBannerTimer = 0;
    this.hazardBannerText = "";
    this.lastWoundDistance = 0;
    this.lastCompletedName = "";

    this.inputController = new PlayerInputController({
      bounds: SANCTUM_BOUNDS,
      arrivalRadius: 10,
    });
    this.pointerReticle = this.add.graphics().setDepth(5);
    this.input.mouse?.disableContextMenu();
    this.spoutRenderer = new SandSpoutRenderer(this, 7);
    this.sentryRenderer = new SentryRenderer(this, 7);
    this.windRenderer = new DesertWindRenderer(this, SANCTUM_BOUNDS, 5);
    this.floatingFeedback = new FloatingFeedback(this, 18);

    this.objectiveText = this.add
      .text(GAME_WIDTH - 64, 128, "", {
        color: UI_COLORS.textSecondary,
        fontFamily: UI_FONT_FAMILY,
        fontSize: "12px",
        fontStyle: "600",
      })
      .setOrigin(1, 0.5)
      .setDepth(8);

    this.windBadgeText = this.add
      .text(GAME_WIDTH - 64, 444, "", {
        color: UI_COLORS.textMuted,
        fontFamily: UI_FONT_FAMILY,
        fontSize: "12px",
        fontStyle: "bold",
      })
      .setOrigin(1, 0.5)
      .setDepth(8);

    this.alertFlash = this.add
      .rectangle(CENTER_X, 286, GAME_WIDTH - 84, 376, UI_COLORS.accentRose, 0)
      .setDepth(15);
    this.alertFlashAlpha = 0;

    this.loadLevel(this.currentLevelIndex);

    // Background animation & particle layer (preview bobbin disabled).
    this.renderLayer = new CanvasRenderLayer(this, { depth: 4, showPreviewBobbin: false });

    this.showTelemetry = false;
    this.telemetryText = this.add
      .text(GAME_WIDTH - 48, GAME_HEIGHT - 36, "", {
        color: UI_COLORS.textTeal,
        fontFamily: UI_FONT_FAMILY,
        fontSize: "12px",
      })
      .setOrigin(1, 0.5)
      .setVisible(false)
      .setDepth(10);

    // Bottom status / hint bar.
    this.add
      .text(
        CENTER_X,
        GAME_HEIGHT - 36,
        "WASD / Click: Move  ·  Space / E: Latch  ·  X / R-Click: Cancel  ·  R: Restart  ·  P: Pause",
        UI_TEXT.caption,
      )
      .setOrigin(0.5);

    this.updateHud(initialSnapshot);

    const unsubscribe = session.onChange((snapshot) => {
      this.updateHud(snapshot);

      if (snapshot.isGameOver && stateManager.currentState === "playing") {
        stateManager.transitionTo("game-over");
        this.scene.start("game-over");
      }
    });
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, unsubscribe);

    if (!keyboard) {
      throw new Error("Keyboard input is unavailable in the gameplay scene.");
    }

    this.moveKeys = {
      up: keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.UP),
      down: keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.DOWN),
      left: keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.LEFT),
      right: keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.RIGHT),
      w: keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.W),
      a: keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.A),
      s: keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.S),
      d: keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.D),
    };

    const handleThreadAction = () => {
      if (stateManager.currentState !== "playing") {
        return;
      }
      if (this.transitionTimer > 0) {
        this.advanceToNextLevel();
        return;
      }

      const result = this.bobbinSystem?.triggerThreadAction();
      if (!result) {
        return;
      }

      if (result.type === "anchored") {
        this.renderLayer?.emitBurst(result.node.x, result.node.y, UI_COLORS.accentTeal, 14);
        this.sentrySystem?.emitSound(result.node.x, result.node.y, 130);
        this.floatingFeedback?.spawn(result.node.x, result.node.y - 20, "LATCHED", UI_COLORS.textTeal, 0.7);
      } else if (result.type === "linked") {
        const midX = (result.from.x + result.to.x) / 2;
        const midY = (result.from.y + result.to.y) / 2;
        this.renderLayer?.emitBurst(result.from.x, result.from.y, UI_COLORS.accentGold, 12);
        this.renderLayer?.emitBurst(result.to.x, result.to.y, UI_COLORS.accentGold, 12);
        this.renderLayer?.emitBurst(midX, midY, UI_COLORS.accentTeal, 18);
        this.sentrySystem?.emitSound(result.to.x, result.to.y, 165);
        session.awardPoints(25);
        this.floatingFeedback?.spawn(midX, midY - 12, "+25", UI_COLORS.textGold, 0.9);

        const activePattern = this.currentLevel.pattern;
        const progress = evaluateSeamPattern(activePattern, this.bobbinSystem?.getLinks() ?? []);
        if (progress.isComplete && this.spoolManager) {
          const validation = validateLevelCompletion({
            level: this.currentLevel,
            patternProgress: progress,
            spool: this.spoolManager.getSnapshot(),
            livesLostInLevel: this.livesLostInLevel,
          });
          session.awardPoints(validation.bonusScore);
          for (const node of this.bobbinSystem?.getNodes() ?? []) {
            this.renderLayer?.emitBurst(node.x, node.y, UI_COLORS.accentGold, 14);
          }
          this.showLevelTransition(validation);
        }
      } else if (result.type === "cancelled") {
        const pos = this.bobbinSystem?.getSnapshot().position;
        if (pos) {
          this.renderLayer?.emitBurst(pos.x, pos.y, UI_COLORS.accentRose, 10);
          this.sentrySystem?.emitSound(pos.x, pos.y, 140);
        }
      }
    };

    const cancelThread = () => {
      if (stateManager.currentState !== "playing" || this.transitionTimer > 0) {
        return;
      }
      const result = this.bobbinSystem?.cancelActiveThread();
      if (result?.type === "cancelled") {
        const pos = this.bobbinSystem?.getSnapshot().position;
        if (pos) {
          this.renderLayer?.emitBurst(pos.x, pos.y, UI_COLORS.accentRose, 10);
        }
      }
    };

    const pauseKey = keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.P);
    const escKey = keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.ESC);
    const fpsKey = keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.F);
    const restartKey = keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.R);
    const spaceKey = keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE);
    const interactKey = keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.E);
    const cancelKey = keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.X);
    const loseLifeKey = keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.L);

    const instantRestart = () => {
      if (stateManager.currentState !== "playing") {
        return;
      }
      session.reset();
      this.scene.restart();
    };

    const toggleTelemetry = () => {
      this.showTelemetry = !this.showTelemetry;
      this.telemetryText?.setVisible(this.showTelemetry);
    };
    const loseLife = () => {
      session.loseLife();
      this.renderLayer?.emitBurst(CENTER_X, 50, UI_COLORS.accentRose, 18);
    };

    let pointerDragging = false;
    const isInsideSanctum = (x: number, y: number) =>
      x >= SANCTUM_BOUNDS.left - 16 &&
      x <= SANCTUM_BOUNDS.right + 16 &&
      y >= SANCTUM_BOUNDS.top - 16 &&
      y <= SANCTUM_BOUNDS.bottom + 16;

    const onPointerDown = (pointer: Phaser.Input.Pointer) => {
      if (stateManager.currentState !== "playing") {
        return;
      }
      if (pointer.rightButtonDown()) {
        cancelThread();
        return;
      }
      if (!isInsideSanctum(pointer.worldX, pointer.worldY)) {
        return;
      }

      // Clicking directly on a nearby node triggers immediate latch/link.
      const nearby = this.bobbinSystem?.getNearbyNode();
      if (
        nearby &&
        Math.hypot(pointer.worldX - nearby.x, pointer.worldY - nearby.y) <= nearby.radius + 20
      ) {
        handleThreadAction();
        return;
      }

      pointerDragging = true;
      this.inputController?.setPointerTarget(pointer.worldX, pointer.worldY);
    };

    const onPointerMove = (pointer: Phaser.Input.Pointer) => {
      if (!pointerDragging || !pointer.isDown) {
        return;
      }
      if (isInsideSanctum(pointer.worldX, pointer.worldY)) {
        this.inputController?.setPointerTarget(pointer.worldX, pointer.worldY);
      }
    };

    const onPointerUp = () => {
      pointerDragging = false;
    };

    pauseKey.on("down", pauseGame);
    escKey.on("down", pauseGame);
    fpsKey.on("down", toggleTelemetry);
    restartKey.on("down", instantRestart);
    spaceKey.on("down", handleThreadAction);
    interactKey.on("down", handleThreadAction);
    cancelKey.on("down", cancelThread);
    loseLifeKey.on("down", loseLife);
    this.input.on("pointerdown", onPointerDown);
    this.input.on("pointermove", onPointerMove);
    this.input.on("pointerup", onPointerUp);

    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      pauseKey.off("down", pauseGame);
      escKey.off("down", pauseGame);
      fpsKey.off("down", toggleTelemetry);
      restartKey.off("down", instantRestart);
      spaceKey.off("down", handleThreadAction);
      interactKey.off("down", handleThreadAction);
      cancelKey.off("down", cancelThread);
      loseLifeKey.off("down", loseLife);
      this.input.off("pointerdown", onPointerDown);
      this.input.off("pointermove", onPointerMove);
      this.input.off("pointerup", onPointerUp);
      this.bobbinRenderer?.destroy();
      this.bobbinRenderer = undefined;
      this.bobbinSystem = undefined;
      this.inputController = undefined;
      this.pointerReticle?.destroy();
      this.pointerReticle = undefined;
      this.transitionOverlay?.destroy();
      this.transitionOverlay = undefined;
      this.spoutRenderer?.destroy();
      this.spoutRenderer = undefined;
      this.spoutSystem = undefined;
      this.sentryRenderer?.destroy();
      this.sentryRenderer = undefined;
      this.sentrySystem = undefined;
      this.windRenderer?.destroy();
      this.windRenderer = undefined;
      this.windSystem = undefined;
      this.floatingFeedback?.destroy();
      this.floatingFeedback = undefined;
      this.objectiveText = undefined;
      this.windBadgeText = undefined;
      this.alertFlash = undefined;
      this.spoolManager = undefined;
      this.spoolBar = undefined;
      this.levelText = undefined;
      this.spoolText = undefined;
      this.renderLayer?.destroy();
      this.renderLayer = undefined;
      this.moveKeys = undefined;
    });
  }

  update(_time: number, delta: number): void {
    const telemetry = this.renderLayer?.update(delta);
    const dt = Math.min(0.05, Math.max(0, delta / 1000));

    this.floatingFeedback?.update(dt);
    if (this.alertFlashAlpha > 0) {
      this.alertFlashAlpha = Math.max(0, this.alertFlashAlpha - dt * 0.9);
      this.alertFlash?.setFillStyle(UI_COLORS.accentRose, this.alertFlashAlpha);
    }

    if (this.completionBannerTimer > 0) {
      this.completionBannerTimer = Math.max(0, this.completionBannerTimer - dt);
    }
    if (this.depletionBannerTimer > 0) {
      this.depletionBannerTimer = Math.max(0, this.depletionBannerTimer - dt);
    }
    if (this.hazardBannerTimer > 0) {
      this.hazardBannerTimer = Math.max(0, this.hazardBannerTimer - dt);
    }

    if (this.transitionTimer > 0) {
      this.transitionTimer = Math.max(0, this.transitionTimer - dt);
      if (this.transitionTimer === 0) {
        this.advanceToNextLevel();
      }
      if (telemetry && this.showTelemetry) {
        this.telemetryText?.setText(`${telemetry.fps} FPS · ${telemetry.particleCount} pts`);
      }
      return;
    }

    if (this.spoutSystem && this.spoutRenderer) {
      this.spoutSystem.update(dt);
      this.spoutRenderer.render(this.spoutSystem.getSpouts());
    }

    if (this.sentrySystem && this.sentryRenderer && this.bobbinSystem) {
      const pos = this.bobbinSystem.getSnapshot().position;
      const caught = this.sentrySystem.update(dt, pos);
      this.sentryRenderer.render(this.sentrySystem.getSentries(), this.sentrySystem.getRipples());
      if (caught) {
        this.bobbinSystem.cancelActiveThread();
        this.renderLayer?.emitBurst(pos.x, pos.y, UI_COLORS.accentRose, 22);
        this.floatingFeedback?.spawn(pos.x, pos.y - 22, "-1 LIFE", "#f0a090", 1.1);
        this.alertFlashAlpha = 0.28;
        this.hazardBannerText = "Caught by walkway sentry! -1 Life";
        this.hazardBannerTimer = 1.8;
        this.livesLostInLevel += 1;
        getGameSession(this.registry).loseLife();
      }
    }

    if (this.bobbinSystem && this.bobbinRenderer && this.moveKeys) {
      const rawKeyX =
        (this.moveKeys.right.isDown || this.moveKeys.d.isDown ? 1 : 0) -
        (this.moveKeys.left.isDown || this.moveKeys.a.isDown ? 1 : 0);
      const rawKeyY =
        (this.moveKeys.down.isDown || this.moveKeys.s.isDown ? 1 : 0) -
        (this.moveKeys.up.isDown || this.moveKeys.w.isDown ? 1 : 0);

      const currentPos = this.bobbinSystem.getSnapshot().position;
      const moveInput = this.inputController
        ? this.inputController.resolveMove({ moveX: rawKeyX, moveY: rawKeyY }, currentPos)
        : { moveX: rawKeyX, moveY: rawKeyY };

      const windSnapshot: WindSnapshot = this.windSystem
        ? this.windSystem.update(dt)
        : { phase: "calm", force: { x: 0, y: 0 }, direction: { x: 0, y: 0 }, intensity: 0, label: "Calm" };
      this.windRenderer?.updateAndRender(dt, windSnapshot);

      let snapshot = this.bobbinSystem.update(dt, moveInput, windSnapshot.force);
      this.drawPointerReticle(telemetry?.elapsed ?? 0);

      // Resolve collisions between sand spouts, player bobbin, active thread, and woven links.
      if (this.spoutSystem) {
        const events = this.spoutSystem.detectCollisions({
          bobbinPos: snapshot.position,
          bobbinRadius: 12,
          activeAnchor: this.bobbinSystem.getNodeById(snapshot.activeAnchorId),
          links: snapshot.links,
          getNodeById: (id) => this.bobbinSystem?.getNodeById(id),
        });

        for (const event of events) {
          if (event.type === "bobbin-hit") {
            this.bobbinSystem.cancelActiveThread();
            this.renderLayer?.emitBurst(event.spout.x, event.spout.y, UI_COLORS.accentRose, 22);
            this.floatingFeedback?.spawn(event.spout.x, event.spout.y - 22, "-1 LIFE", "#f0a090", 1.1);
            this.alertFlashAlpha = 0.26;
            this.hazardBannerText = "Hit by sand spout! -1 Life";
            this.hazardBannerTimer = 1.8;
            this.livesLostInLevel += 1;
            getGameSession(this.registry).loseLife();
          } else if (event.type === "active-thread-cut") {
            this.bobbinSystem.cancelActiveThread();
            this.renderLayer?.emitBurst(event.spout.x, event.spout.y, UI_COLORS.accentGold, 16);
            this.floatingFeedback?.spawn(event.spout.x, event.spout.y - 18, "CUT!", UI_COLORS.textGold, 0.9);
            this.hazardBannerText = "Active thread severed by sand spout!";
            this.hazardBannerTimer = 1.5;
          } else if (event.type === "link-snapped") {
            this.bobbinSystem.removeLinkById(event.link.id);
            this.renderLayer?.emitBurst(event.spout.x, event.spout.y, UI_COLORS.accentRose, 14);
            this.floatingFeedback?.spawn(event.spout.x, event.spout.y - 18, "SNAP!", "#f0a090", 0.9);
            this.hazardBannerText = "Woven seam snapped by sand spout!";
            this.hazardBannerTimer = 1.5;
          }
        }

        if (events.length > 0) {
          snapshot = this.bobbinSystem.getSnapshot();
        }
      }

      if (this.spoolManager) {
        const woundDelta = Math.max(0, snapshot.totalWoundDistance - this.lastWoundDistance);
        this.lastWoundDistance = snapshot.totalWoundDistance;

        if (woundDelta > 0) {
          const depletedNow = this.spoolManager.consume(woundDelta);
          if (depletedNow) {
            this.bobbinSystem.cancelActiveThread();
            snapshot = this.bobbinSystem.getSnapshot();
            this.renderLayer?.emitBurst(snapshot.position.x, snapshot.position.y, UI_COLORS.accentRose, 22);
            this.depletionBannerTimer = 2.0;

            const session = getGameSession(this.registry);
            this.livesLostInLevel += 1;
            session.loseLife();
            if (!session.getSnapshot().isGameOver) {
              this.spoolManager.refill();
            }
          }
        }

        const spoolSnapshot = this.spoolManager.getSnapshot();
        this.updateSpoolHud(spoolSnapshot);

        const activePattern = this.currentLevel.pattern;
        const progress = evaluateSeamPattern(activePattern, snapshot.links);
        this.bobbinRenderer.render(this.bobbinSystem, snapshot, telemetry?.elapsed ?? 0, progress);
        this.updateThreadStatus(snapshot, progress, spoolSnapshot, windSnapshot);
      }
    }

    if (telemetry && this.showTelemetry) {
      this.telemetryText?.setText(`${telemetry.fps} FPS · ${telemetry.particleCount} pts`);
    }
  }

  private showLevelTransition(validation: LevelValidationResult): void {
    this.transitionOverlay?.destroy();
    this.transitionTimer = 2.0;
    this.lastCompletedName = `${this.currentLevel.name} (${this.currentLevel.pattern.name})`;

    const nextLevel = getLevelByIndex(this.currentLevelIndex + 1);
    const starsText = "★".repeat(validation.stars) + "☆".repeat(3 - validation.stars);

    const container = this.add.container(CENTER_X, 286).setDepth(20);
    const panel = this.add.graphics();
    panel.fillStyle(UI_COLORS.bgPanel, 0.96);
    panel.fillRoundedRect(-190, -88, 380, 176, 14);
    panel.lineStyle(2, UI_COLORS.accentGold, 0.95);
    panel.strokeRoundedRect(-190, -88, 380, 176, 14);

    const title = this.add
      .text(0, -48, `Level ${this.currentLevel.number} Complete`, {
        color: UI_COLORS.textPrimary,
        fontFamily: UI_FONT_FAMILY,
        fontSize: "24px",
        fontStyle: "bold",
      })
      .setOrigin(0.5);

    const stars = this.add
      .text(0, -10, starsText, {
        color: UI_COLORS.textGold,
        fontFamily: UI_FONT_FAMILY,
        fontSize: "28px",
      })
      .setOrigin(0.5);

    const bonus = this.add
      .text(0, 26, `Bonus: +${validation.bonusScore} pts`, {
        color: UI_COLORS.textTeal,
        fontFamily: UI_FONT_FAMILY,
        fontSize: "15px",
        fontStyle: "bold",
      })
      .setOrigin(0.5);

    const nextHint = this.add
      .text(0, 56, `Next: LVL ${nextLevel.number} · ${nextLevel.name} (Space to skip)`, {
        color: UI_COLORS.textMuted,
        fontFamily: UI_FONT_FAMILY,
        fontSize: "12px",
      })
      .setOrigin(0.5);

    container.add([panel, title, stars, bonus, nextHint]);
    this.transitionOverlay = container;
  }

  private advanceToNextLevel(): void {
    this.transitionOverlay?.destroy();
    this.transitionOverlay = undefined;
    this.transitionTimer = 0;

    if (this.currentLevelIndex + 1 >= LEVELS.length) {
      const stateManager = getGameStateManager(this.registry);
      if (stateManager.currentState === "playing") {
        stateManager.transitionTo("victory");
        this.scene.start("victory");
      }
      return;
    }

    this.completionBannerTimer = 2.0;
    this.currentLevelIndex += 1;
    this.loadLevel(this.currentLevelIndex);
  }

  private loadLevel(index: number): void {
    const baseLevel = getLevelByIndex(index);
    const difficulty = getGameDifficulty(this.registry);
    const level = applyDifficultyToLevel(baseLevel, difficulty);
    this.currentLevel = level;
    this.livesLostInLevel = 0;
    this.lastWoundDistance = 0;
    this.alertFlashAlpha = 0;
    this.alertFlash?.setFillStyle(UI_COLORS.accentRose, 0);
    this.inputController?.reset();

    this.bobbinRenderer?.destroy();
    this.bobbinSystem = new BobbinSystem(level.nodes, {
      bounds: SANCTUM_BOUNDS,
      moveSpeed: 295,
      accel: 1900,
      friction: 11,
      grabRadius: 50,
      maxThreadLength: 560,
      chainLinks: true,
    });
    this.bobbinRenderer = new BobbinRenderer(this, this.bobbinSystem, 6);

    this.spoolManager = new SpoolManager({
      maxThread: level.spoolMax,
      drainRate: 1,
      lowThreshold: 0.25,
    });
    this.updateSpoolHud(this.spoolManager.getSnapshot());

    this.spoutSystem = new SandSpoutSystem(SANCTUM_BOUNDS, level.spouts);
    this.sentrySystem = new SentrySystem(level.sentries);
    this.windSystem = new DesertWindSystem(level.wind);
    this.levelText?.setText(`LVL ${level.number} · ${level.name.toUpperCase()} (${difficulty.label.toUpperCase()})`);
  }

  private drawPointerReticle(elapsed: number): void {
    const g = this.pointerReticle;
    if (!g || !this.inputController) {
      return;
    }

    g.clear();
    const { target, isActive } = this.inputController.getPointerTarget();
    if (!isActive || !target) {
      return;
    }

    const pulse = 0.5 + 0.5 * Math.sin(elapsed * 6);
    g.lineStyle(1.4, UI_COLORS.accentGold, 0.45 + pulse * 0.3);
    g.strokeCircle(target.x, target.y, 10 + pulse * 5);
    g.fillStyle(UI_COLORS.accentTeal, 0.7);
    g.fillCircle(target.x, target.y, 2.5);
  }

  private updateSpoolHud(spool: SpoolSnapshot): void {
    const bar = this.spoolBar;
    if (!bar) {
      return;
    }

    const fillColor = spool.isLow || spool.isDepleted
      ? UI_COLORS.accentRose
      : spool.ratio < 0.45
        ? UI_COLORS.accentGold
        : UI_COLORS.accentTeal;

    bar.clear();
    bar.fillStyle(UI_COLORS.bgDeep, 0.92);
    bar.fillRoundedRect(SPOOL_BAR_X, SPOOL_BAR_Y - SPOOL_BAR_HEIGHT / 2, SPOOL_BAR_WIDTH, SPOOL_BAR_HEIGHT, 6);

    const fillWidth = Math.max(0, Math.round(SPOOL_BAR_WIDTH * spool.ratio));
    if (fillWidth > 0) {
      bar.fillStyle(fillColor, 0.95);
      bar.fillRoundedRect(SPOOL_BAR_X, SPOOL_BAR_Y - SPOOL_BAR_HEIGHT / 2, fillWidth, SPOOL_BAR_HEIGHT, 6);
    }

    bar.lineStyle(1.2, spool.isLow ? UI_COLORS.accentRose : UI_COLORS.borderSubtle, 0.95);
    bar.strokeRoundedRect(SPOOL_BAR_X, SPOOL_BAR_Y - SPOOL_BAR_HEIGHT / 2, SPOOL_BAR_WIDTH, SPOOL_BAR_HEIGHT, 6);

    const pct = Math.round(spool.ratio * 100);
    this.spoolText?.setText(`${pct}%`);
    this.spoolText?.setColor(
      spool.isLow || spool.isDepleted
        ? "#f0a090"
        : spool.ratio < 0.45
          ? UI_COLORS.textGold
          : UI_COLORS.textTeal,
    );
  }

  private updateThreadStatus(
    snapshot: BobbinSnapshot,
    progress: SeamPatternProgress,
    spool: SpoolSnapshot,
    wind: WindSnapshot,
  ): void {
    if (!this.statusText || !this.bobbinSystem) {
      return;
    }

    if (this.hazardBannerTimer > 0) {
      this.statusText.setText(this.hazardBannerText);
      this.statusText.setColor("#f0a090");
      return;
    }

    if (this.depletionBannerTimer > 0) {
      this.statusText.setText("Spool depleted! -1 Life · Thread spool rewound");
      this.statusText.setColor("#f0a090");
      return;
    }

    if (this.completionBannerTimer > 0) {
      this.statusText.setText(
        `Seam Complete: ${this.lastCompletedName}! +${SPOOL_PATTERN_BONUS} thread · Next: ${progress.pattern.name}`,
      );
      this.statusText.setColor(UI_COLORS.textGold);
      return;
    }

    const patternPrefix = `${progress.pattern.name} (${progress.completedCount}/${progress.totalCount})`;

    // Live objective & wind badges inside the sanctum frame.
    const spoolStar = spool.ratio >= 0.35 ? "★" : "☆";
    const safeStar = this.livesLostInLevel === 0 ? "★" : "☆";
    this.objectiveText?.setText(`OBJ ${progress.completedCount}/${progress.totalCount}  ·  ${spoolStar} SPOOL  ·  ${safeStar} SAFE`);
    this.objectiveText?.setColor(progress.completedCount > 0 ? UI_COLORS.textTeal : UI_COLORS.textSecondary);

    if (wind.phase === "gust") {
      const arrow = wind.direction.x >= 0 ? "→" : "←";
      this.windBadgeText?.setText(`WIND: GUST ${arrow}`);
      this.windBadgeText?.setColor("#f0a090");
    } else if (wind.phase === "telegraph") {
      const arrow = wind.direction.x >= 0 ? "→" : "←";
      this.windBadgeText?.setText(`WIND: RISING ${arrow}`);
      this.windBadgeText?.setColor(UI_COLORS.textGold);
    } else {
      this.windBadgeText?.setText("WIND: CALM");
      this.windBadgeText?.setColor(UI_COLORS.textMuted);
    }

    if (wind.phase === "gust") {
      this.statusText.setText(`${patternPrefix} · ${wind.label}! Brace your bobbin`);
      this.statusText.setColor(UI_COLORS.textGold);
      return;
    }

    if (wind.phase === "telegraph") {
      this.statusText.setText(`${patternPrefix} · ${wind.label} — reposition soon`);
      this.statusText.setColor(UI_COLORS.textSecondary);
      return;
    }

    if (spool.isLow) {
      this.statusText.setText(
        `${patternPrefix} · Low spool (${Math.round(spool.ratio * 100)}%) — complete seam to restore thread!`,
      );
      this.statusText.setColor("#f0a090");
      return;
    }

    if (snapshot.activeAnchorId) {
      const anchor = this.bobbinSystem.getNodeById(snapshot.activeAnchorId);
      const tensionPct = Math.round(snapshot.threadTension * 100);
      this.statusText.setText(
        `${patternPrefix} · Anchored ${anchor?.label ?? "?"} · Tension ${tensionPct}%`,
      );
      this.statusText.setColor(
        snapshot.threadTension > 0.85 ? "#f0a090" : UI_COLORS.textGold,
      );
    } else if (snapshot.nearbyNodeId) {
      const nearby = this.bobbinSystem.getNodeById(snapshot.nearbyNodeId);
      this.statusText.setText(`${patternPrefix} · Near ${nearby?.label ?? "?"} · Space / E to latch`);
      this.statusText.setColor(UI_COLORS.textTeal);
    } else {
      this.statusText.setText(`${patternPrefix} · Follow dashed golden seam guides`);
      this.statusText.setColor(UI_COLORS.textSecondary);
    }
  }

  private updateHud(snapshot: GameSessionSnapshot): void {
    this.scoreText?.setText(`${snapshot.score}`);
    this.lifePips.forEach((pip, index) => {
      const alive = index < snapshot.lives;
      pip.clear();
      pip.fillStyle(alive ? UI_COLORS.accentTeal : UI_COLORS.bgDeep, alive ? 1 : 0.7);
      pip.lineStyle(1.5, alive ? UI_COLORS.accentGold : UI_COLORS.borderSubtle, 1);
      pip.beginPath();
      pip.moveTo(0, -8);
      pip.lineTo(8, 0);
      pip.lineTo(0, 8);
      pip.lineTo(-8, 0);
      pip.closePath();
      pip.fillPath();
      pip.strokePath();
    });
  }
}
