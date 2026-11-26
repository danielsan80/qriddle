import { describe, it, expect } from 'vitest';
import { Image } from '../image';
import { createRandom } from '../../util';
import { config } from '../../config';
import { aPuzzle } from './puzzle.mother';
import { PuzzleFactory } from './puzzleFactory';

describe('PuzzleFactory', () => {
  const qr = new Image([
    [1, 0],
    [1, 1],
  ]);
  const puzzleFactory = new PuzzleFactory(
    createRandom,
    config.puzzleGeneration,
  );

  it('creates the puzzle with the random of the seed', () => {
    expect(
      puzzleFactory.create({ qr, seed: 'seed', prefillPercentage: 50 }),
    ).toEqual(aPuzzle({ qr, seed: 'seed', prefillPercentage: 50 }));
  });
});
