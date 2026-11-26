import { describe, it, expect } from 'vitest';
import { Coord, CoordSet, Image } from '../image';
import { createRandom } from '../../util';
import { config } from '../../config';
import { AreaStore } from './area';
import { type EdgeStore } from './edge';
import { EdgeStoreDriver } from './edge.driver';
import { PathDigger } from './pathDigger';

function dig(image: Image, seed: string, prefilledCells: CoordSet): EdgeStore {
  return new PathDigger(config.puzzleGeneration).dig(
    new AreaStore(image, prefilledCells),
    createRandom(seed),
  );
}

describe('PathDigger', () => {
  it('goes straight whenever it can with a straight bias of 1', () => {
    const image = new Image([
      [1, 1, 1, 1, 1, 1],
      [1, 1, 1, 1, 1, 1],
    ]);

    const edges = new PathDigger({ biasStraight: 1 }).dig(
      new AreaStore(image, CoordSet.empty()),
      createRandom('seed'),
    );

    // prettier-ignore
    expect(new EdgeStoreDriver(edges).walls()).toBe(
      [
        '╔═══════════╗',
        '║           ║',
        '║ ╷ ┌─────╴ ║',
        '║ │ │       ║',
        '╚═╧═╧═══════╝',
      ].join('\n'),
    );
  });

  it('preserves external walls', () => {
    const image = new Image([
      [1, 1],
      [1, 1],
    ]);

    const edges = dig(image, 'seed', CoordSet.empty());

    // prettier-ignore
    expect(new EdgeStoreDriver(edges).walls()).toBe(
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
    const image = new Image([
      [0, 1],
      [0, 1],
    ]);

    const edges = dig(image, 'seed', CoordSet.empty());

    // prettier-ignore
    expect(new EdgeStoreDriver(edges).walls()).toBe(
      [
        '╔═╤═╗',
        '║ │ ║',
        '║ │ ║',
        '║ │ ║',
        '╚═╧═╝',
      ].join('\n'),
    );
  });

  it('connects all the cells of an area', () => {
    const image = new Image([
      [1, 1, 1, 1],
      [1, 1, 1, 1],
      [1, 1, 1, 1],
      [1, 1, 1, 1],
    ]);

    const edges = dig(image, 'seed', CoordSet.empty());
    const areas = new AreaStore(image, CoordSet.empty());

    const area = areas.at(0)!;
    const start = area.pixels[0].coord;

    // prettier-ignore
    expect(new EdgeStoreDriver(edges).reachableCellsFrom(start)).toEqual(
      area.cells(),
    );
  });

  describe('with prefilled cells', () => {
    const image = new Image([
      [1, 1, 1, 1],
      [1, 1, 1, 1],
    ]);
    const prefilledCells = CoordSet.create([
      new Coord(0, 0),
      new Coord(0, 1),
      new Coord(1, 0),
      new Coord(1, 1),
    ]);

    it('opens the prefilled module inside and walls it from the area to solve', () => {
      const edges = dig(image, 'seed', prefilledCells);

      expect(new EdgeStoreDriver(edges).walls()).toBe(
        ['╔═══╤═╤═╗', '║   │ │ ║', '║   │ ╵ ║', '║   │   ║', '╚═══╧═══╝'].join(
          '\n',
        ),
      );
    });
  });
});
