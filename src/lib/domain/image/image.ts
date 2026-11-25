import { Coord } from './coord';

export type Color = 'black' | 'white';
export type Matrix = number[][];

export class Size {
  readonly rows: number;
  readonly cols: number;

  constructor(rows: number, cols: number) {
    this.rows = rows;
    this.cols = cols;
  }
}

export class Pixel {
  readonly coord: Coord;
  readonly color: Color;

  constructor(coord: Coord, color: Color) {
    this.coord = coord;
    this.color = color;
  }
}

export class Image {
  readonly size: Size;
  private readonly pixels: Pixel[][];

  constructor(matrix: Matrix) {
    this.size = new Size(matrix.length, matrix[0]?.length ?? 0);
    this.pixels = matrix.map((values, row) =>
      values.map((value, col) => {
        const coord = new Coord(row, col);
        const color: Color = value === 1 ? 'black' : 'white';
        return new Pixel(coord, color);
      }),
    );
  }

  get(coord: Coord): Pixel {
    return this.pixels[coord.row][coord.col];
  }

  has(coord: Coord): boolean {
    return (
      coord.row >= 0 &&
      coord.row < this.size.rows &&
      coord.col >= 0 &&
      coord.col < this.size.cols
    );
  }

  forEach(callback: (pixel: Pixel) => void): void {
    for (const row of this.pixels) {
      for (const pixel of row) {
        callback(pixel);
      }
    }
  }

  map<T>(fn: (pixel: Pixel) => T): T[][] {
    return this.pixels.map((row) => row.map(fn));
  }

  asMatrix(): Matrix {
    return this.pixels.map((row) =>
      row.map((pixel) => (pixel.color === 'black' ? 1 : 0)),
    );
  }

  x2(): Image {
    return new Image(
      this.asMatrix().flatMap((row) => {
        const doubled = row.flatMap((value) => [value, value]);
        return [doubled, doubled];
      }),
    );
  }
}
