import { describe, expect, it } from "vitest";
import { SentrySystem } from "./SentrySystem";

describe("SentrySystem", () => {
  it("patrols back and forth along the central walkway bounds", () => {
    const system = new SentrySystem([
      { id: "s1", x: 300, y: 286, minX: 250, maxX: 350, speed: 100 },
    ]);

    system.update(1.0, { x: 0, y: 0 });
    const [sentry] = system.getSentries();
    expect(sentry.x).toBe(350);
    expect(sentry.direction).toBe(-1);
    expect(sentry.state).toBe("patrol");
  });

  it("alerts when a sound ripple is emitted within hearing range", () => {
    const system = new SentrySystem([
      { id: "s1", x: 300, y: 286, minX: 200, maxX: 500, speed: 80, hearingRadius: 120 },
    ]);

    system.emitSound(390, 286, 100);
    expect(system.getRipples()).toHaveLength(1);
    expect(system.getSentries()[0].state).toBe("alert");

    system.update(0.5, { x: 100, y: 100 });
    expect(system.getSentries()[0].x).toBeGreaterThan(300);
  });

  it("detects catching the player bobbin and applies a cooldown", () => {
    const system = new SentrySystem([
      { id: "s1", x: 300, y: 286, minX: 200, maxX: 500, speed: 0 },
    ]);

    expect(system.update(0.05, { x: 305, y: 286 })).toBe(true);
    expect(system.update(0.05, { x: 305, y: 286 })).toBe(false);
  });
});
