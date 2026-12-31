import { describe, expect, it } from "vitest";
import { ParticleSystem } from "./ParticleSystem";

describe("ParticleSystem", () => {
  it("emits bursts, updates positions with gravity, fades alpha, and expires particles", () => {
    const system = new ParticleSystem({ maxParticles: 50 });

    system.spawn({
      x: 100,
      y: 100,
      vx: 50,
      vy: 0,
      radius: 3,
      baseAlpha: 1,
      color: 0xe6b465,
      life: 1,
      gravity: 100,
    });

    system.update(0.5);
    expect(system.count).toBe(1);
    const [p] = system.activeParticles;
    expect(p.x).toBeGreaterThan(100);
    expect(p.y).toBeGreaterThan(100);
    expect(p.alpha).toBeLessThan(1);

    system.update(0.6);
    expect(system.count).toBe(0);
  });

  it("enforces max particle capacity", () => {
    const system = new ParticleSystem({ maxParticles: 10 });
    system.emitBurst({ x: 0, y: 0, color: 0x5cc4b8, count: 25 });

    expect(system.count).toBe(10);
  });
});
