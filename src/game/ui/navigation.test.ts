import { describe, expect, it } from "vitest";
import { moveFocusIndex } from "./navigation";

describe("moveFocusIndex", () => {
  it("wraps forward and backward around interactive button lists", () => {
    expect(moveFocusIndex(0, -1, 3)).toBe(2);
    expect(moveFocusIndex(2, 1, 3)).toBe(0);
    expect(moveFocusIndex(1, 1, 3)).toBe(2);
  });

  it("returns -1 when there are no interactive items", () => {
    expect(moveFocusIndex(0, 1, 0)).toBe(-1);
  });
});
