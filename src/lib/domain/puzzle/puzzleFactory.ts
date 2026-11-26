import { Image } from '../image';
import { PathDigger } from './pathDigger';
import { Puzzle } from './puzzle';
import { type PuzzleConfig } from './puzzleConfig';
import { type CreateRandomFn } from './random';

export type PuzzleParams = {
  qr: Image;
  seed: string;
  prefillPercentage: number;
};

export class PuzzleFactory {
  private readonly createRandom: CreateRandomFn;
  private readonly pathDigger: PathDigger;

  constructor(createRandom: CreateRandomFn, puzzleConfig: PuzzleConfig) {
    this.createRandom = createRandom;
    this.pathDigger = new PathDigger(puzzleConfig);
  }

  create({ qr, seed, prefillPercentage }: PuzzleParams): Puzzle {
    return Puzzle.create(
      qr,
      this.createRandom(seed),
      prefillPercentage,
      this.pathDigger,
    );
  }
}
