import { config } from '../config';
import { type Puzzle } from '../domain/puzzle';
import { puzzleDrawer } from './drawers';
import { type Drawing, type Rect } from './shape';

// The marker blackens the black areas whole, inner walls and dots included.
export function solvedOnPaper(puzzle: Puzzle): Drawing {
  const drawing = puzzleDrawer.draw(puzzle);
  return { ...drawing, shapes: [...drawing.shapes, ...blackCells(puzzle)] };
}

function blackCells(puzzle: Puzzle): Rect[] {
  const { cellSize } = config.puzzle;
  const rects: Rect[] = [];
  puzzle.image.forEach((pixel) => {
    if (pixel.color !== 'black') return;
    rects.push({
      kind: 'rect',
      color: '#000000',
      topLeft: { x: pixel.coord.col * cellSize, y: pixel.coord.row * cellSize },
      width: cellSize,
      height: cellSize,
    });
  });
  return rects;
}
