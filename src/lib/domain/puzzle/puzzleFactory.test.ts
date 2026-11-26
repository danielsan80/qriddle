import { describe, it, expect } from 'vitest';
import { Image } from '../image';
import { type Puzzle } from './puzzle';
import { createRandom } from '../../util';
import { config } from '../../config';
import { PuzzleDriver } from './puzzle.driver';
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

  it('gives the same puzzle for the same seed', () => {
    const puzzle = puzzleFactory.create({
      qr,
      seed: 'seed-a',
      prefillPercentage: 0,
    });
    const again = puzzleFactory.create({
      qr,
      seed: 'seed-a',
      prefillPercentage: 0,
    });

    expect(drawingOf(again)).toBe(drawingOf(puzzle));
  });

  it('gives different puzzles for different seeds', () => {
    const puzzle = puzzleFactory.create({
      qr,
      seed: 'seed-a',
      prefillPercentage: 0,
    });
    const other = puzzleFactory.create({
      qr,
      seed: 'seed-b',
      prefillPercentage: 0,
    });

    expect(drawingOf(other)).not.toBe(drawingOf(puzzle));
  });
});

function drawingOf(puzzle: Puzzle): string {
  return new PuzzleDriver(puzzle).toText().full();
}
