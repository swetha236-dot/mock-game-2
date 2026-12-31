import { describe, expect, it } from "vitest";
import { PlayerInputController } from "./PlayerInputController";
import type { PlayfieldBounds } from "../bobbin/types";

const BOUNDS: PlayfieldBounds = { left: 50, right: 500, top: 50, bottom: 400 };

describe("PlayerInputController", () => {
  it("normalizes diagonal keyboard movement and clears any active pointer target", () => {
    const controller = new PlayerInputController({ bounds: BOUNDS });
    controller.setPointerTarget(400, 300);

    const move = controller.resolveMove({ moveX: 1, moveY: 1 }, { x: 100, y: 100 });

    expect(Math.hypot(move.moveX, move.moveY)).toBeCloseTo(1);
    expect(controller.getPointerTarget().isActive).toBe(false);
  });

  it("steers smoothly toward a clamped pointer target and clears on arrival", () => {
    const controller = new PlayerInputController({ bounds: BOUNDS, arrivalRadius: 12 });
    controller.setPointerTarget(999, 100);

    expect(controller.getPointerTarget().target).toEqual({ x: 500, y: 100 });

    const steer = controller.resolveMove({ moveX: 0, moveY: 0 }, { x: 100, y: 100 });
    expect(steer.moveX).toBeCloseTo(1);
    expect(steer.moveY).toBeCloseTo(0);

    const arrived = controller.resolveMove({ moveX: 0, moveY: 0 }, { x: 492, y: 100 });
    expect(arrived).toEqual({ moveX: 0, moveY: 0 });
    expect(controller.getPointerTarget().isActive).toBe(false);
  });
});
