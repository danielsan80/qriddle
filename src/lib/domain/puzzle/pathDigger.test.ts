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
  it('produces same result with same seed', () => {
    const image = new Image([
      [1, 1, 1],
      [1, 1, 1],
      [1, 1, 1],
    ]);

    const edges1 = dig(image, 'test-seed', CoordSet.empty());
    const edges2 = dig(image, 'test-seed', CoordSet.empty());

    expect(new EdgeStoreDriver(edges1).wallMap()).toEqual(
      new EdgeStoreDriver(edges2).wallMap(),
    );
  });

  it('produces different results with different seeds', () => {
    const image = new Image([
      [1, 1, 1, 1],
      [1, 1, 1, 1],
      [1, 1, 1, 1],
      [1, 1, 1, 1],
    ]);

    const edges1 = dig(image, 'seed-a', CoordSet.empty());
    const edges2 = dig(image, 'seed-b', CoordSet.empty());

    expect(new EdgeStoreDriver(edges1).wallMap()).not.toEqual(
      new EdgeStoreDriver(edges2).wallMap(),
    );
  });

  it('preserves external walls', () => {
    const image = new Image([
      [1, 1],
      [1, 1],
    ]);

    const edges = dig(image, 'seed', CoordSet.empty());

    expect(new EdgeStoreDriver(edges).wallMap()).toEqual([
      ['NEW', 'NEW'],
      ['SW', 'ES'],
    ]);
  });

  it('preserves walls between different colors', () => {
    const image = new Image([
      [0, 1],
      [0, 1],
    ]);

    const edges = dig(image, 'seed', CoordSet.empty());

    expect(new EdgeStoreDriver(edges).wallMap()).toEqual([
      ['NEW', 'NEW'],
      ['ESW', 'ESW'],
    ]);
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

      expect(new EdgeStoreDriver(edges).wallMap()).toEqual([
        ['NW', 'NE', 'NEW', 'NEW'],
        ['SW', 'ES', 'SW', 'ES'],
      ]);
    });
  });
});
