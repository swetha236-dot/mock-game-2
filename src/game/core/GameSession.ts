export interface GameSessionSnapshot {
  readonly score: number;
  readonly lives: number;
  readonly isGameOver: boolean;
}

export type GameSessionListener = (snapshot: GameSessionSnapshot) => void;

export class GameSession {
  private score = 0;
  private lives: number;
  private readonly initialLives: number;
  private readonly listeners = new Set<GameSessionListener>();

  constructor(initialLives = 3) {
    if (!Number.isInteger(initialLives) || initialLives < 1) {
      throw new RangeError("Initial lives must be a positive integer.");
    }

    this.initialLives = initialLives;
    this.lives = initialLives;
  }

  getSnapshot(): GameSessionSnapshot {
    return {
      score: this.score,
      lives: this.lives,
      isGameOver: this.lives === 0,
    };
  }

  awardPoints(points: number): void {
    if (!Number.isInteger(points) || points < 1) {
      throw new RangeError("Points must be a positive integer.");
    }
    if (this.lives === 0) {
      throw new Error("Cannot award points after the game is over.");
    }

    this.score += points;
    this.notify();
  }

  loseLife(): void {
    if (this.lives === 0) {
      return;
    }

    this.lives -= 1;
    this.notify();
  }

  reset(): void {
    this.score = 0;
    this.lives = this.initialLives;
    this.notify();
  }

  onChange(listener: GameSessionListener): () => void {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  private notify(): void {
    const snapshot = this.getSnapshot();
    for (const listener of this.listeners) {
      listener(snapshot);
    }
  }
}
