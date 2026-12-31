import { describe, expect, it, vi } from "vitest";
import { GameSession } from "./GameSession";

describe("GameSession", () => {
  it("tracks score and notifies listeners with immutable snapshots", () => {
    const session = new GameSession();
    const listener = vi.fn();
    session.onChange(listener);

    session.awardPoints(25);

    expect(session.getSnapshot()).toEqual({ score: 25, lives: 3, isGameOver: false });
    expect(listener).toHaveBeenCalledWith({ score: 25, lives: 3, isGameOver: false });
  });

  it("marks the session over at zero lives and does not decrement below zero", () => {
    const session = new GameSession(1);
    const listener = vi.fn();
    session.onChange(listener);

    session.loseLife();
    session.loseLife();

    expect(session.getSnapshot()).toEqual({ score: 0, lives: 0, isGameOver: true });
    expect(listener).toHaveBeenCalledOnce();
  });

  it("rejects invalid score changes and life counts", () => {
    const session = new GameSession();

    expect(() => session.awardPoints(0)).toThrow(RangeError);
    expect(() => session.awardPoints(1.5)).toThrow(RangeError);
    expect(() => new GameSession(0)).toThrow(RangeError);
  });

  it("resets the score and lives to the configured starting values", () => {
    const session = new GameSession(5);
    session.awardPoints(10);
    session.loseLife();

    session.reset();

    expect(session.getSnapshot()).toEqual({ score: 0, lives: 5, isGameOver: false });
  });
});
