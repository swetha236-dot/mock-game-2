import { describe, expect, it } from "vitest";
import { AnimationClock } from "./AnimationClock";

describe("AnimationClock", () => {
  it("clamps oversized delta spikes to keep animations stable", () => {
    const clock = new AnimationClock({ maxDeltaSec: 0.05 });

    const tick = clock.tick(2000);

    expect(tick.dt).toBeCloseTo(0.05);
    expect(tick.elapsed).toBeCloseTo(0.05);
    expect(tick.frameCount).toBe(1);
  });

  it("respects time scaling and resets cleanly", () => {
    const clock = new AnimationClock({ timeScale: 0.5 });

    clock.tick(20);
    expect(clock.currentElapsed).toBeCloseTo(0.01);

    clock.setTimeScale(0);
    clock.tick(20);
    expect(clock.currentElapsed).toBeCloseTo(0.01);

    clock.reset();
    expect(clock.currentElapsed).toBe(0);
    expect(clock.currentFps).toBe(60);
  });
});
