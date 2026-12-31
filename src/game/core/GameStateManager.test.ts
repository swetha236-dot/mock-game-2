import { describe, expect, it, vi } from "vitest";
import { GameStateManager } from "./GameStateManager";

describe("GameStateManager", () => {
  it("accepts valid lifecycle transitions", () => {
    const states = new GameStateManager();

    states.transitionTo("instructions");
    states.transitionTo("menu");
    states.transitionTo("instructions");
    states.transitionTo("playing");
    states.transitionTo("paused");
    states.transitionTo("playing");
    states.transitionTo("victory");
    states.transitionTo("playing");
    states.transitionTo("game-over");
    states.transitionTo("playing");
    states.transitionTo("game-over");
    states.transitionTo("menu");

    expect(states.currentState).toBe("menu");
  });

  it("rejects transitions that are not allowed from the current state", () => {
    const states = new GameStateManager();

    expect(() => states.transitionTo("paused")).toThrow(
      'Cannot transition from "menu" to "paused".',
    );
    expect(states.currentState).toBe("menu");
  });

  it("notifies listeners and supports unsubscribing", () => {
    const states = new GameStateManager();
    const listener = vi.fn();
    const unsubscribe = states.onChange(listener);

    states.transitionTo("playing");
    unsubscribe();
    states.transitionTo("paused");

    expect(listener).toHaveBeenCalledOnce();
    expect(listener).toHaveBeenCalledWith("playing", "menu");
  });
});
