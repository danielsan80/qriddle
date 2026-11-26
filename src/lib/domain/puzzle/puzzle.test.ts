import { describe, it, expect } from 'vitest';
import { Coord, CoordSet, Image } from '../image';
import { aPuzzle } from './puzzle.mother';
import { PuzzleDriver } from './puzzle.driver';

describe('Puzzle', () => {
  it('doubles the QR into the image', () => {
    const qr = new Image([
      [1, 0],
      [1, 1],
    ]);

    expect(aPuzzle({ qr }).image).toEqual(qr.x2());
  });

  it('keeps the QR it comes from', () => {
    const qr = new Image([
      [1, 0],
      [1, 1],
    ]);

    expect(aPuzzle({ qr }).qr).toBe(qr);
  });

  it('draws the walls and the dots from the random', () => {
    const qr = new Image([
      [1, 1, 1],
      [1, 1, 0],
      [1, 0, 1],
    ]);

    const puzzle = aPuzzle({ qr, seed: 'fixed-seed', prefillPercentage: 0 });

    expect(new PuzzleDriver(puzzle).toText().full()).toBe(
      [
        '╔═══════════╗',
        '║◾ ◾ ◾ ◾ ◾ ◾║',
        '║ ┌─┬───╴ ╷ ║',
        '║◾│◾│◾ ◾ ◾│◾║',
        '║ ╵ │ ╶─┬─┼─╢',
        '║◾ ◾│◾ ◉│◻│◻║',
        '╟───┴─╴ │ ╵ ║',
        '║◾ ◾ ◾ ◾│◻ ◻║',
        '║ ╷ ┌─┬─┼───╢',
        '║◾│◾│◻│◻│◉ ◾║',
        '╟─┘ │ ╵ │ ╶─╢',
        '║◾ ◾│◻ ◻│◾ ◾║',
        '╚═══╧═══╧═══╝',
      ].join('\n'),
    );
  });

  describe('with prefilled cells', () => {
    const qr = new Image([
      [1, 1, 1, 0, 1, 1, 0, 1],
      [1, 0, 1, 1, 1, 0, 1, 1],
      [1, 1, 1, 0, 1, 1, 1, 0],
      [0, 1, 0, 1, 1, 0, 1, 1],
      [1, 1, 1, 1, 0, 1, 1, 1],
      [1, 0, 1, 1, 1, 1, 0, 1],
      [1, 1, 0, 1, 0, 1, 1, 1],
      [0, 1, 1, 1, 1, 1, 0, 1],
    ]);

    it('prefills no module at 0%', () => {
      expect(aPuzzle({ qr, prefillPercentage: 0 }).prefilledModules).toEqual(
        CoordSet.empty(),
      );
    });

    it('draws a prefilled module full, walled from the areas to solve', () => {
      const qr = new Image([
        [1, 1, 1],
        [1, 0, 1],
      ]);

      const puzzle = aPuzzle({ qr, seed: 'seed', prefillPercentage: 20 });

      expect(puzzle.prefilledModules).toEqual(
        CoordSet.create([new Coord(0, 1)]),
      );
      // prettier-ignore
      expect(new PuzzleDriver(puzzle).toText().full()).toBe([
        '╔═══╤═══╤═══╗',
        '║◾ ◾│■ ■│◾ ◾║',
        '║ ╷ │   │ ╷ ║',
        '║◾│◾│■ ■│◾│◾║',
        '║ │ ├───┤ │ ║',
        '║◾│◾│◻ ◻│◾│◾║',
        '║ └─┼─╴ │ │ ║',
        '║◉ ◾│◻ ◻│◾│◉║',
        '╚═══╧═══╧═╧═╝',
      ].join('\n'));
    });

    it('tells whether a cell is prefilled', () => {
      const qr = new Image([
        [1, 1, 1],
        [1, 0, 1],
      ]);
      const puzzle = aPuzzle({ qr, seed: 'seed', prefillPercentage: 20 });

      const prefilled: Coord[] = [];
      puzzle.image.forEach((pixel) => {
        if (puzzle.isPrefilledCell(pixel.coord)) prefilled.push(pixel.coord);
      });

      expect(CoordSet.create(prefilled)).toEqual(
        CoordSet.create([
          new Coord(0, 2),
          new Coord(0, 3),
          new Coord(1, 2),
          new Coord(1, 3),
        ]),
      );
    });

    for (const percentage of [20, 50, 80]) {
      it(`connects every area to solve at ${percentage}%`, () => {
        const puzzle = aPuzzle({ qr, prefillPercentage: percentage });

        for (const area of puzzle.areas.toSolve()) {
          expect(
            new PuzzleDriver(puzzle).reachableCellsFrom(area.pixels[0].coord),
          ).toEqual(area.cells());
        }
      });

      it(`leaves no 2x2 block in the areas to solve at ${percentage}%`, () => {
        const puzzle = aPuzzle({ qr, prefillPercentage: percentage });

        expect(new PuzzleDriver(puzzle).open2x2BlocksInAreasToSolve()).toEqual(
          CoordSet.empty(),
        );
      });

      it(`keeps at least 4 cells in every area to solve at ${percentage}%`, () => {
        const puzzle = aPuzzle({ qr, prefillPercentage: percentage });

        const smallAreas = puzzle.areas
          .toSolve()
          .filter((area) => area.pixels.length < 4);
        expect(smallAreas).toEqual([]);
      });
    }
  });
});
