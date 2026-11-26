import { Coord, directions, type Direction } from '../image';
import { type Area } from './area';
import { CharGrid, cellSymbol } from './drawing.testing';
import { type Puzzle } from './puzzle';

export type WallKind = 'external' | 'betweenAreas' | 'insideArea';

export const ALL_WALLS: WallKind[] = ['external', 'betweenAreas', 'insideArea'];

type SymbolOf = (coord: Coord) => string;

export class PuzzleText {
  private readonly puzzle: Puzzle;

  private constructor(puzzle: Puzzle) {
    this.puzzle = puzzle;
  }

  static create(puzzle: Puzzle): PuzzleText {
    return new PuzzleText(puzzle);
  }

  full(): string {
    return this.draw((coord) => this.symbolOf(coord), ALL_WALLS);
  }

  walls(kinds: WallKind[]): string {
    return this.draw(noSymbol, kinds);
  }

  private kindOf(coord: Coord, direction: Direction): WallKind {
    const neighbor = coord.goTo(direction);
    if (this.isOutside(neighbor)) return 'external';
    return this.inSameArea(coord, neighbor) ? 'insideArea' : 'betweenAreas';
  }

  private isOutside(coord: Coord): boolean {
    return !this.puzzle.image.has(coord);
  }

  private inSameArea(coord: Coord, other: Coord): boolean {
    return this.areaOf(coord) === this.areaOf(other);
  }

  private areaOf(coord: Coord): Area {
    return this.puzzle.areas.all().find((area) => area.cells().has(coord))!;
  }

  private symbolOf(coord: Coord): string {
    if (this.puzzle.dots.some((dot) => dot.equals(coord))) {
      return '◉';
    }
    const area = this.areaOf(coord);
    return cellSymbol(area.kind, area.color);
  }

  private draw(symbolOf: SymbolOf, kinds: WallKind[]): string {
    const { size } = this.puzzle.image;
    const grid = CharGrid.create(size);
    for (let row = 0; row < size.rows; row++) {
      for (let col = 0; col < size.cols; col++) {
        const coord = new Coord(row, col);
        grid.drawCell(coord, symbolOf(coord));
        for (const direction of directions) {
          if (!this.puzzle.hasWall(coord, direction)) continue;
          const kind = this.kindOf(coord, direction);
          if (!kinds.includes(kind)) continue;
          if (kind === 'external') {
            grid.drawExternalWall(coord, direction);
          } else {
            grid.drawWall(coord, direction);
          }
        }
      }
    }
    return grid.toString();
  }
}

function noSymbol(): string {
  return ' ';
}
