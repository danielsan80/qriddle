import { describe, it, expect } from 'vitest';
import { Coord, CoordSet, Image } from '../image';
import { createRandom } from '../../util';
import { type Area, AreaStore } from './area';
import { chooseDots } from './dot';

function dotsOf(image: Image, seed: string, prefilledCells: CoordSet): Coord[] {
  return chooseDots(
    new AreaStore(image, prefilledCells).toSolve(),
    createRandom(seed),
  );
}

function dotsIn(area: Area, dots: Coord[]): number {
  return dots.filter((dot) => area.cells().has(dot)).length;
}

describe('chooseDots', () => {
  it('rejects a prefilled area', () => {
    const image = new Image([[1]]);
    const prefilled = new AreaStore(
      image,
      CoordSet.create([new Coord(0, 0)]),
    ).prefilled();

    expect(() => chooseDots(prefilled, createRandom('seed'))).toThrow(
      'A prefilled area gets no dot',
    );
  });

  it('produces same result with same seed', () => {
    const image = new Image([
      [1, 1, 1],
      [1, 1, 1],
      [1, 1, 1],
    ]);

    const dots1 = dotsOf(image, 'test-seed', CoordSet.empty());
    const dots2 = dotsOf(image, 'test-seed', CoordSet.empty());

    expect(dots1.map((dot) => dot.toString())).toEqual(
      dots2.map((dot) => dot.toString()),
    );
  });

  it('produces different results with different seeds', () => {
    const image = new Image([
      [1, 1, 1, 1, 1],
      [1, 1, 1, 1, 1],
      [1, 1, 1, 1, 1],
      [1, 1, 1, 1, 1],
      [1, 1, 1, 1, 1],
    ]);

    const dots1 = dotsOf(image, 'seed-a', CoordSet.empty());
    const dots2 = dotsOf(image, 'seed-b', CoordSet.empty());

    expect(dots1.map((dot) => dot.toString())).not.toEqual(
      dots2.map((dot) => dot.toString()),
    );
  });

  it('puts one dot in each black area and none in the white ones', () => {
    const image = new Image([
      [1, 1, 0, 0, 1, 1, 0, 0],
      [1, 1, 0, 0, 1, 1, 0, 0],
    ]);

    const dots = dotsOf(image, 'seed', CoordSet.empty());

    const areas = new AreaStore(image, CoordSet.empty()).toSolve();
    expect(areas.map((area) => dotsIn(area, dots))).toEqual([1, 0, 1, 0]);
  });

  it('returns empty array for all-white image', () => {
    const image = new Image([
      [0, 0],
      [0, 0],
    ]);

    const dots = dotsOf(image, 'seed', CoordSet.empty());

    expect(dots).toEqual([]);
  });

  it('puts one dot in each area to solve and none in the prefilled cells', () => {
    const image = new Image([
      [1, 1, 1, 1, 1, 1],
      [1, 1, 1, 1, 1, 1],
    ]);
    const prefilledCells = CoordSet.create([
      new Coord(0, 2),
      new Coord(0, 3),
      new Coord(1, 2),
      new Coord(1, 3),
    ]);

    const dots = dotsOf(image, 'seed', prefilledCells);

    const sides = dots.map((dot) =>
      dot.col < 2 ? 'left' : dot.col > 3 ? 'right' : 'prefilled',
    );
    expect(sides).toEqual(['left', 'right']);
  });
});
