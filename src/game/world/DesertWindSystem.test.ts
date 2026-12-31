import { describe, expect, it } from "vitest";
import { DesertWindSystem } from "./DesertWindSystem";

describe("DesertWindSystem", () => {
  it("stays calm when wind strength is zero", () => {
    const wind = new DesertWindSystem({ x: 0, y: 0 });
    expect(wind.isEnabled).toBe(false);

    const snap = wind.update(5);
    expect(snap.phase).toBe("calm");
    expect(snap.force).toEqual({ x: 0, y: 0 });
  });

  it("cycles from calm through telegraph warning into an active directional gust", () => {
    const wind = new DesertWindSystem({ x: 520, y: 60 });
    expect(wind.isEnabled).toBe(true);

    expect(wind.update(1.0).phase).toBe("calm");
    expect(wind.update(3.6).phase).toBe("telegraph");

    const gust = wind.update(1.8);
    expect(gust.phase).toBe("gust");
    expect(Math.hypot(gust.force.x, gust.force.y)).toBeGreaterThan(0);
    expect(gust.intensity).toBeGreaterThan(0);
  });
});
