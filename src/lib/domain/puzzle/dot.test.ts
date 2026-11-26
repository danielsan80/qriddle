import { describe, it, expect } from 'vitest';
import { Coord, CoordSet, Image } from '../image';
import { createRandom } from '../../util';
import { type Area, AreaStore } from './area';
import { chooseDots } from './dot';

function dotsOf(image: Image, seed: string, prefilledCells: CoordSet): Coord[] {
  return chooseDots(new AreaStore(image, prefilledCells), createRandom(seed));
}

function dotsIn(area: Area, dots: Coord[]): number {
  return dots.filter((dot) => area.cells().has(dot)).length;
}

describe('chooseDots', () => {
  it('chooses the cell of each dot from the random', () => {
    const image = new Image([
      [1, 1, 0, 1, 1],
      [1, 1, 0, 1, 1],
    ]);

    const dots = dotsOf(image, 'seed', CoordSet.empty());

    expect(dots).toEqual([new Coord(0, 1), new Coord(0, 3)]);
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
