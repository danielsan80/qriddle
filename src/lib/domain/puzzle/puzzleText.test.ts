import { describe, it, expect } from 'vitest';
import { Image } from '../image';
import { aPuzzle } from './puzzle.mother';
import { ALL_WALLS, PuzzleText } from './puzzleText.testing';

describe('PuzzleText', () => {
  it('draws all the walls without the cells', () => {
    const puzzleText = PuzzleText.create(
      aPuzzle({
        qr: new Image([
          [1, 1],
          [1, 0],
        ]),
      }),
    );

    expect(puzzleText.walls(ALL_WALLS)).toBe(
      puzzleText.full().replace(/[◾◻◉]/g, ' '),
    );
  });

  it('draws only the external walls', () => {
    const puzzleText = PuzzleText.create(
      aPuzzle({ qr: new Image([[0, 1]]), seed: 'seed', prefillPercentage: 0 }),
    );

    // prettier-ignore
    expect(puzzleText.walls(['external'])).toBe(
      [
        '╔═══════╗',
        '║       ║',
        '║       ║',
        '║       ║',
        '╚═══════╝',
      ].join('\n'),
    );
  });

  it('draws only the walls inside the areas', () => {
    const puzzleText = PuzzleText.create(
      aPuzzle({ qr: new Image([[0, 1]]), seed: 'seed', prefillPercentage: 0 }),
    );

    // prettier-ignore
    expect(puzzleText.walls(['insideArea'])).toBe(
      [
        '  ╷      ',
        '  │      ',
        '  ╵   ╷  ',
        '      │  ',
        '      ╵  ',
      ].join('\n'),
    );
  });
});
