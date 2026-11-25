import { Coord, CoordSet } from '../image';
import { type Puzzle } from './puzzle';
import { PuzzleText } from './puzzleText.testing';
import { reachableCellsFrom } from './reachability.testing';

export class PuzzleDriver {
  private readonly puzzle: Puzzle;

  constructor(puzzle: Puzzle) {
    this.puzzle = puzzle;
  }

  reachableCellsFrom(start: Coord): CoordSet {
    return reachableCellsFrom(
      start,
      this.puzzle.image.size,
      (coord, direction) => this.puzzle.hasWall(coord, direction),
    );
  }

  open2x2BlocksInAreasToSolve(): CoordSet {
    const { rows, cols } = this.puzzle.image.size;
    const blocks: Coord[] = [];
    for (let row = 0; row < rows - 1; row++) {
      for (let col = 0; col < cols - 1; col++) {
        const topLeft = new Coord(row, col);
        const bottomRight = new Coord(row + 1, col + 1);
        if (this.puzzle.isPrefilledCell(topLeft)) continue;
        const open =
          !this.puzzle.hasWall(topLeft, 'east') &&
          !this.puzzle.hasWall(topLeft, 'south') &&
          !this.puzzle.hasWall(bottomRight, 'north') &&
          !this.puzzle.hasWall(bottomRight, 'west');
        if (open) blocks.push(topLeft);
      }
    }
    return CoordSet.create(blocks);
  }

  toText(): PuzzleText {
    return PuzzleText.create(this.puzzle);
  }
}
