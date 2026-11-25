import { Coord } from '../image';
import { type RandomFn } from './random';
import { type AreaStore } from './area';

export function chooseDots(areas: AreaStore, random: RandomFn): Coord[] {
  return areas
    .toSolve()
    .filter((area) => area.color === 'black')
    .map((area) => {
      const index = Math.floor(random() * area.pixels.length);
      return area.pixels[index].coord;
    });
}
