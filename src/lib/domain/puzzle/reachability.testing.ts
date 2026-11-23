import {
  Coord,
  CoordSet,
  type Direction,
  directions,
  type Size,
  Visited,
} from '../image';

type HasWall = (coord: Coord, direction: Direction) => boolean;

export function reachableCellsFrom(
  start: Coord,
  size: Size,
  hasWall: HasWall,
): CoordSet {
  const visited = Visited.create(size);
  visited.mark(start);
  const reached = [start];
  const queue = [start];
  while (queue.length > 0) {
    const coord = queue.shift()!;
    for (const direction of directions) {
      const neighbor = coord.goTo(direction);
      if (hasWall(coord, direction)) continue;
      if (visited.has(neighbor)) continue;
      visited.mark(neighbor);
      reached.push(neighbor);
      queue.push(neighbor);
    }
  }
  return CoordSet.create(reached);
}
