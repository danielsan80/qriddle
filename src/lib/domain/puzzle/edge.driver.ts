import { Coord, CoordSet, directions } from '../image';
import { type Edge, type EdgeStore } from './edge';
import { CharGrid } from './drawing.testing';
import { reachableCellsFrom } from './reachability.testing';

type EdgeFilter = (edge: Edge) => boolean;

export class EdgeStoreDriver {
  private readonly edgeStore: EdgeStore;

  constructor(edgeStore: EdgeStore) {
    this.edgeStore = edgeStore;
  }

  reachableCellsFrom(start: Coord): CoordSet {
    return reachableCellsFrom(
      start,
      this.edgeStore.imageSize,
      (coord, direction) => this.edgeStore.get(coord, direction).hasWall,
    );
  }

  walls(): string {
    return this.draw((edge) => edge.hasWall);
  }

  externalEdges(): string {
    return this.draw((edge) => edge.isExternal);
  }

  private draw(edgeFilter: EdgeFilter): string {
    const size = this.edgeStore.imageSize;
    const grid = CharGrid.create(size);
    for (let row = 0; row < size.rows; row++) {
      for (let col = 0; col < size.cols; col++) {
        const coord = new Coord(row, col);
        for (const direction of directions) {
          const edge = this.edgeStore.get(coord, direction);
          if (!edgeFilter(edge)) continue;
          if (edge.isExternal) {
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
