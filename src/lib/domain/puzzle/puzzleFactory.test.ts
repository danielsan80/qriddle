import { describe, it, expect } from 'vitest';
import { Image } from '../image';
import { createRandom } from '../../util';
import { config } from '../../config';
import { PathDigger } from './pathDigger';
import { Puzzle } from './puzzle';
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
    expect(puzzleFactory.create(qr, 'seed', 50)).toEqual(
      Puzzle.create(
        qr,
        createRandom('seed'),
        50,
        new PathDigger(config.puzzleGeneration),
      ),
    );
  });
});
