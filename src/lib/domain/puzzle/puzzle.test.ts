import { describe, it, expect } from 'vitest';
import { Coord, CoordSet, Image } from '../image';
import { aPuzzle } from './puzzle.mother';
import { PuzzleDriver } from './puzzle.driver';
import { ALL_WALLS } from './puzzleText.testing';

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

  it('goes straight whenever it can with a straight bias of 1', () => {
    const qr = new Image([[1, 1, 1]]);

    const puzzle = aPuzzle({
      qr,
      seed: 'seed',
      prefillPercentage: 0,
      biasStraight: 1,
    });

    expect(new PuzzleDriver(puzzle).toText().full()).toBe(
      [
        '╔═══════════╗',
        '║◾ ◾ ◾ ◾ ◾ ◾║',
        '║ ╷ ┌─────╴ ║',
        '║◾│◉│◾ ◾ ◾ ◾║',
        '╚═╧═╧═══════╝',
      ].join('\n'),
    );
  });

  it('produces same result with same seed', () => {
    const qr = new Image([
      [1, 1],
      [1, 1],
    ]);

    const puzzle1 = aPuzzle({ qr, seed: 'test-seed' });
    const puzzle2 = aPuzzle({ qr, seed: 'test-seed' });

    expect(new PuzzleDriver(puzzle1).toText().full()).toEqual(
      new PuzzleDriver(puzzle2).toText().full(),
    );
  });

  it('produces different results with different seeds', () => {
    const qr = new Image([
      [1, 1],
      [1, 1],
    ]);

    const puzzle1 = aPuzzle({ qr, seed: 'seed-a' });
    const puzzle2 = aPuzzle({ qr, seed: 'seed-b' });

    expect(new PuzzleDriver(puzzle1).toText().full()).not.toEqual(
      new PuzzleDriver(puzzle2).toText().full(),
    );
  });

  it('preserves external walls', () => {
    const qr = new Image([[1]]);

    const puzzle = aPuzzle({ qr, seed: 'seed', prefillPercentage: 0 });

    // prettier-ignore
    expect(new PuzzleDriver(puzzle).toText().walls(['external'])).toBe(
      [
        '╔═══╗',
        '║   ║',
        '║   ║',
        '║   ║',
        '╚═══╝',
      ].join('\n'),
    );
    // prettier-ignore
    expect(new PuzzleDriver(puzzle).toText().walls(ALL_WALLS)).toBe(
      [
        '╔═╤═╗',
        '║ │ ║',
        '║ ╵ ║',
        '║   ║',
        '╚═══╝',
      ].join('\n'),
    );
  });

  it('preserves walls between different colors', () => {
    const qr = new Image([[0, 1]]);

    const puzzle = aPuzzle({ qr, seed: 'seed', prefillPercentage: 0 });

    // prettier-ignore
    expect(new PuzzleDriver(puzzle).toText().walls(['betweenAreas'])).toBe(
      [
        '    ╷    ',
        '    │    ',
        '    │    ',
        '    │    ',
        '    ╵    ',
      ].join('\n'),
    );
    // prettier-ignore
    expect(new PuzzleDriver(puzzle).toText().walls(ALL_WALLS)).toBe(
      [
        '╔═╤═╤═══╗',
        '║ │ │   ║',
        '║ ╵ │ ╷ ║',
        '║   │ │ ║',
        '╚═══╧═╧═╝',
      ].join('\n'),
    );
  });

  it('connects all the cells of an area', () => {
    const qr = new Image([
      [1, 1],
      [1, 1],
    ]);

    const puzzle = aPuzzle({ qr });

    const area = puzzle.areas.at(0)!;
    expect(
      new PuzzleDriver(puzzle).reachableCellsFrom(area.pixels[0].coord),
    ).toEqual(area.cells());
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

    it('puts one dot in each black area to solve', () => {
      const puzzle = aPuzzle({ qr, prefillPercentage: 50 });

      const blackAreas = puzzle.areas
        .toSolve()
        .filter((area) => area.color === 'black');
      const dotsInEachArea = blackAreas.map(
        (area) => puzzle.dots.filter((dot) => area.cells().has(dot)).length,
      );
      expect(dotsInEachArea).toEqual(blackAreas.map(() => 1));
    });
  });
});
