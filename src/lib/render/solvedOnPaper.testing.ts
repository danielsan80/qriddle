import { config } from '../config';
import { type Coord, type Direction, type Image } from '../domain/image';
import { type Puzzle } from '../domain/puzzle';
import { type RandomFn } from '../domain/puzzle/random';
import { createRandom } from '../util';
import { puzzleDrawer } from './drawers';
import { PUZZLE_WIDTH_MM } from './renderPdf';
import { type Circle, type Drawing, type Rect, type Shape } from './shape';

const MARKER_TIP_MM = 1;

export function solvedOnPaper(puzzle: Puzzle, hand: MarkerHand): Drawing {
  const drawing = puzzleDrawer.draw(puzzle);
  return { ...drawing, shapes: [...drawing.shapes, ...hand.blacken(puzzle)] };
}

type MarkerHandParams = { seed: string; wobbleMm: number };

// Blackens each black cell past the sides it shares with black cells, covering their walls. On the other
// sides it stops short of the wall or goes past it, by up to wobbleMm, and the round tip
// leaves the convex corners rounded.
export class MarkerHand {
  private readonly random: RandomFn;
  private readonly wobbleMm: number;

  private constructor(random: RandomFn, wobbleMm: number) {
    this.random = random;
    this.wobbleMm = wobbleMm;
  }

  static create({ seed, wobbleMm }: MarkerHandParams): MarkerHand {
    return new MarkerHand(createRandom(seed), wobbleMm);
  }

  blacken(puzzle: Puzzle): Shape[] {
    const unitsPerMm = drawingUnitsPerMm(puzzle);
    const shapes: Shape[] = [];
    puzzle.image.forEach((pixel) => {
      if (pixel.color !== 'black') return;
      shapes.push(...this.fill(pixel.coord, puzzle.image, unitsPerMm));
    });
    return shapes;
  }

  private fill(cell: Coord, image: Image, unitsPerMm: number): Shape[] {
    const box = this.reach(cell, image, unitsPerMm);
    const radius = this.cornerRadius(box, unitsPerMm);
    return [
      ...bands(box, radius),
      ...CORNERS.map((corner) =>
        isConvex(cell, corner, image)
          ? roundCorner(box, corner, radius)
          : squareCorner(box, corner, radius),
      ),
    ];
  }

  private reach(cell: Coord, image: Image, unitsPerMm: number): Box {
    const { cellSize, wallWidth } = config.puzzle;
    const overflow = (side: Direction) =>
      isExposed(cell, side, image) ? this.wobble() * unitsPerMm : wallWidth / 2;
    return {
      left: cell.col * cellSize - overflow('west'),
      top: cell.row * cellSize - overflow('north'),
      right: (cell.col + 1) * cellSize + overflow('east'),
      bottom: (cell.row + 1) * cellSize + overflow('south'),
    };
  }

  private cornerRadius(box: Box, unitsPerMm: number): number {
    const radiusMm = MARKER_TIP_MM / 2 + this.random() * this.wobbleMm;
    const fits = Math.min(box.right - box.left, box.bottom - box.top) / 2;
    return Math.min(radiusMm * unitsPerMm, fits);
  }

  private wobble(): number {
    return (2 * this.random() - 1) * this.wobbleMm;
  }
}

type Box = { left: number; top: number; right: number; bottom: number };
type Corner = ['north' | 'south', 'west' | 'east'];

const CORNERS: Corner[] = [
  ['north', 'west'],
  ['north', 'east'],
  ['south', 'east'],
  ['south', 'west'],
];

function drawingUnitsPerMm(puzzle: Puzzle): number {
  return (puzzle.image.size.cols * config.puzzle.cellSize) / PUZZLE_WIDTH_MM;
}

function isExposed(cell: Coord, side: Direction, image: Image): boolean {
  const neighbor = cell.goTo(side);
  return !image.has(neighbor) || image.get(neighbor).color === 'white';
}

function isConvex(cell: Coord, [vertical, horizontal]: Corner, image: Image) {
  return isExposed(cell, vertical, image) && isExposed(cell, horizontal, image);
}

function bands(box: Box, radius: number): Rect[] {
  const width = box.right - box.left;
  const height = box.bottom - box.top;
  return [
    rect(box.left, box.top + radius, width, height - 2 * radius),
    rect(box.left + radius, box.top, width - 2 * radius, height),
  ];
}

function roundCorner(
  box: Box,
  [vertical, horizontal]: Corner,
  radius: number,
): Circle {
  return {
    kind: 'circle',
    color: '#000000',
    center: {
      x: horizontal === 'west' ? box.left + radius : box.right - radius,
      y: vertical === 'north' ? box.top + radius : box.bottom - radius,
    },
    radius,
  };
}

function squareCorner(box: Box, corner: Corner, radius: number): Rect {
  const { x, y } = cornerSquareTopLeft(box, corner, radius);
  return rect(x, y, radius, radius);
}

function cornerSquareTopLeft(
  box: Box,
  [vertical, horizontal]: Corner,
  radius: number,
): { x: number; y: number } {
  return {
    x: horizontal === 'west' ? box.left : box.right - radius,
    y: vertical === 'north' ? box.top : box.bottom - radius,
  };
}

function rect(x: number, y: number, width: number, height: number): Rect {
  return { kind: 'rect', color: '#000000', topLeft: { x, y }, width, height };
}
