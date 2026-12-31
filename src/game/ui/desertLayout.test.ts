import { describe, expect, it } from "vitest";
import { buildDuneRidge, getMonolithLayout } from "./desertLayout";

describe("buildDuneRidge", () => {
  it("spans the full width with deterministic heights", () => {
    const ridge = buildDuneRidge(960, 380, 24, 2, 0.5, 16);

    expect(ridge).toHaveLength(17);
    expect(ridge[0].x).toBe(0);
    expect(ridge[ridge.length - 1].x).toBe(960);
    for (const point of ridge) {
      expect(point.y).toBeGreaterThanOrEqual(340);
      expect(point.y).toBeLessThanOrEqual(420);
    }
  });

  it("clamps segment counts below 2 to produce a valid ridge", () => {
    const ridge = buildDuneRidge(500, 300, 10, 1, 0, 1);
    expect(ridge).toHaveLength(3);
  });
});

describe("getMonolithLayout", () => {
  it("provides distinct framing monolith sets for menu, gameplay, and subtle variants", () => {
    const menu = getMonolithLayout("menu");
    const gameplay = getMonolithLayout("gameplay");
    const subtle = getMonolithLayout("subtle");

    expect(menu.length).toBeGreaterThan(gameplay.length);
    expect(gameplay.length).toBe(2);
    expect(subtle.length).toBe(2);
    for (const spec of [...menu, ...gameplay, ...subtle]) {
      expect(spec.width).toBeGreaterThan(spec.taper * 2);
      expect(spec.glyphCount).toBeGreaterThan(0);
    }
  });
});
