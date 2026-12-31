import { gameStateTransitions, type GameState } from "./GameState";

export type GameStateListener = (state: GameState, previousState: GameState) => void;

export class GameStateManager {
  private state: GameState = "menu";
  private readonly listeners = new Set<GameStateListener>();

  get currentState(): GameState {
    return this.state;
  }

  transitionTo(nextState: GameState): void {
    if (!gameStateTransitions[this.state].includes(nextState)) {
      throw new Error(`Cannot transition from "${this.state}" to "${nextState}".`);
    }

    const previousState = this.state;
    this.state = nextState;

    for (const listener of this.listeners) {
      listener(nextState, previousState);
    }
  }

  onChange(listener: GameStateListener): () => void {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }
}
