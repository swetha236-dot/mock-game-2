import { describe, expect, it } from "vitest";
import { SpoolManager } from "./SpoolManager";

describe("SpoolManager", () => {
  it("consumes thread, triggers low warning, and reports depletion once at zero", () => {
    const spool = new SpoolManager({ maxThread: 100, drainRate: 1, lowThreshold: 0.25 });

    expect(spool.consume(60)).toBe(false);
    expect(spool.getSnapshot().remaining).toBe(40);
    expect(spool.getSnapshot().isLow).toBe(false);

    expect(spool.consume(20)).toBe(false);
    expect(spool.getSnapshot().isLow).toBe(true);

    expect(spool.consume(50)).toBe(true);
    expect(spool.getSnapshot().isDepleted).toBe(true);
    expect(spool.getSnapshot().remaining).toBe(0);

    // Already depleted: does not re-trigger depletion.
    expect(spool.consume(10)).toBe(false);
  });

  it("restores thread up to max capacity and refills cleanly", () => {
    const spool = new SpoolManager({ maxThread: 200 });
    spool.consume(150);
    spool.restore(40);
    expect(spool.getSnapshot().remaining).toBe(90);

    spool.restore(500);
    expect(spool.getSnapshot().remaining).toBe(200);

    spool.consume(180);
    spool.refill();
    expect(spool.getSnapshot().ratio).toBe(1);
    expect(spool.getSnapshot().isDepleted).toBe(false);
  });

  it("rejects non-positive maxThread values", () => {
    expect(() => new SpoolManager({ maxThread: 0 })).toThrow(RangeError);
  });
});
