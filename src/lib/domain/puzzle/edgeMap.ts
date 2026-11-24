import { Coord } from '../image';

export class EdgeMap<T> {
  private map = new Map<string, T>();

  set(cell: Coord, neighbor: Coord, value: T): void {
    this.map.set(edgeKey(cell, neighbor), value);
  }

  get(cell: Coord, neighbor: Coord): T | undefined {
    return this.map.get(edgeKey(cell, neighbor));
  }

  has(cell: Coord, neighbor: Coord): boolean {
    return this.map.has(edgeKey(cell, neighbor));
  }

  unset(cell: Coord, neighbor: Coord): void {
    this.map.delete(edgeKey(cell, neighbor));
  }
}

function edgeKey(cell: Coord, neighbor: Coord): string {
  if (cell.distance(neighbor) !== 1) {
    throw new Error('The cells of an edge are adjacent');
  }
  const [first, second] = comesFirst(cell, neighbor)
    ? [cell, neighbor]
    : [neighbor, cell];
  return `${first}-${second}`;
}

function comesFirst(cell: Coord, other: Coord): boolean {
  return (
    cell.row < other.row || (cell.row === other.row && cell.col < other.col)
  );
}
