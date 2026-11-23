import { describe, it, expect } from 'vitest';
import { Image, Size } from './image';
import { Coord } from './coord';

describe('Image', () => {
  describe('size', () => {
    it('counts the rows and the columns', () => {
      const image = new Image([
        [0, 0, 0],
        [0, 0, 0],
      ]);

      expect(image.size).toEqual(new Size(2, 3));
    });
  });

  describe('get', () => {
    it('returns a white cell for 0', () => {
      const image = new Image([[0, 1]]);

      expect(image.get(new Coord(0, 0))).toEqual({
        coord: new Coord(0, 0),
        color: 'white',
      });
    });

    it('returns a black cell for 1', () => {
      const image = new Image([[0, 1]]);

      expect(image.get(new Coord(0, 1))).toEqual({
        coord: new Coord(0, 1),
        color: 'black',
      });
    });
  });

  describe('has', () => {
    it('has its first cell', () => {
      const image = new Image([
        [0, 0, 0],
        [0, 0, 0],
      ]);

      expect(image.has(new Coord(0, 0))).toBe(true);
    });

    it('has its last cell', () => {
      const image = new Image([
        [0, 0, 0],
        [0, 0, 0],
      ]);

      expect(image.has(new Coord(1, 2))).toBe(true);
    });

    it('has no cell before the first row', () => {
      const image = new Image([
        [0, 0, 0],
        [0, 0, 0],
      ]);

      expect(image.has(new Coord(-1, 0))).toBe(false);
    });

    it('has no cell past the last row', () => {
      const image = new Image([
        [0, 0, 0],
        [0, 0, 0],
      ]);

      expect(image.has(new Coord(2, 0))).toBe(false);
    });

    it('has no cell past the last column', () => {
      const image = new Image([
        [0, 0, 0],
        [0, 0, 0],
      ]);

      expect(image.has(new Coord(0, 3))).toBe(false);
    });
  });

  describe('forEach', () => {
    it('iterates all cells in row-major order', () => {
      const image = new Image([
        [0, 1, 0],
        [1, 0, 1],
      ]);

      const coords: string[] = [];
      image.forEach((cell) => coords.push(cell.coord.toString()));

      expect(coords).toEqual(['0,0', '0,1', '0,2', '1,0', '1,1', '1,2']);
    });
  });

  describe('asMatrix', () => {
    it('converts back to number matrix', () => {
      const matrix = [
        [0, 1, 0],
        [1, 0, 1],
      ];

      expect(new Image(matrix).asMatrix()).toEqual(matrix);
    });
  });

  describe('x2', () => {
    it('doubles every cell into a 2x2 block', () => {
      const image = new Image([
        [0, 1, 0],
        [1, 0, 1],
      ]);

      expect(image.x2().asMatrix()).toEqual([
        [0, 0, 1, 1, 0, 0],
        [0, 0, 1, 1, 0, 0],
        [1, 1, 0, 0, 1, 1],
        [1, 1, 0, 0, 1, 1],
      ]);
    });
  });
});
