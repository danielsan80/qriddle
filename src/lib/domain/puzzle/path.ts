import { Coord, directions, type Direction, Visited } from '../image';
import { type RandomFn } from './random';
import { type Area, type AreaStore } from './area';
import { EdgeStore } from './edge';
import { type PuzzleConfig } from './puzzleConfig';

export function openPrefilledAreas(areas: AreaStore, edges: EdgeStore): void {
  for (const area of areas.prefilled()) {
    const cells = area.cells();
    for (const pixel of area.pixels) {
      for (const direction of ['east', 'south'] as const) {
        if (cells.has(pixel.coord.goTo(direction))) {
          edges.removeWall(pixel.coord, direction);
        }
      }
    }
  }
}

export function digPaths(
  areas: AreaStore,
  edges: EdgeStore,
  random: RandomFn,
  puzzleConfig: PuzzleConfig,
): void {
  for (const area of areas.toSolve()) {
    digAreaPaths(area, edges, random, puzzleConfig);
  }
}

type StackItem = { coord: Coord; lastDir: Direction | null };

function digAreaPaths(
  area: Area,
  edges: EdgeStore,
  random: RandomFn,
  puzzleConfig: PuzzleConfig,
): void {
  const cells = area.cells();
  const visited = Visited.create(edges.imageSize);

  const startIndex = Math.floor(random() * area.pixels.length);
  const start = area.pixels[startIndex].coord;

  const stack: StackItem[] = [{ coord: start, lastDir: null }];
  visited.mark(start);

  while (stack.length > 0) {
    const { coord, lastDir } = stack[stack.length - 1];

    const unvisitedDirs = directions.filter((dir) => {
      const neighbor = coord.goTo(dir);
      return cells.has(neighbor) && !visited.has(neighbor);
    });

    if (unvisitedDirs.length === 0) {
      stack.pop();
      continue;
    }

    const dir = chooseDirection(
      unvisitedDirs,
      lastDir,
      random,
      puzzleConfig.biasStraight,
    );
    const next = coord.goTo(dir);

    edges.removeWall(coord, dir);
    visited.mark(next);
    stack.push({ coord: next, lastDir: dir });
  }
}

function chooseDirection(
  candidates: Direction[],
  lastDir: Direction | null,
  random: RandomFn,
  biasStraight: number,
): Direction {
  if (candidates.length === 1) return candidates[0];

  const weights: number[] = candidates.map((dir) => {
    if (dir === lastDir) return biasStraight;
    const remaining =
      lastDir !== null && candidates.includes(lastDir)
        ? candidates.length - 1
        : candidates.length;
    return (1 - biasStraight) / remaining;
  });

  const total = weights.reduce((a, b) => a + b, 0);
  let r = random() * total;

  for (let i = 0; i < candidates.length; i++) {
    r -= weights[i];
    if (r <= 0) return candidates[i];
  }

  return candidates[candidates.length - 1];
}
