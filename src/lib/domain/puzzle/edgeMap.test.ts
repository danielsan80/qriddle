import { describe, it, expect } from 'vitest';
import { Coord } from '../image';
import { EdgeMap } from './edgeMap';

describe('EdgeMap', () => {
  it('gets the value set on an edge', () => {
    const edgeMap = new EdgeMap<string>();
    const cell = new Coord(0, 0);
    const eastNeighbor = new Coord(0, 1);

    edgeMap.set(cell, eastNeighbor, 'wall');

    expect(edgeMap.get(cell, eastNeighbor)).toBe('wall');
  });

  it('gets the value of an edge from either of its cells', () => {
    const edgeMap = new EdgeMap<string>();
    const cell = new Coord(0, 0);
    const eastNeighbor = new Coord(0, 1);

    edgeMap.set(cell, eastNeighbor, 'wall');

    expect(edgeMap.get(eastNeighbor, cell)).toBe('wall');
  });

  it('gets nothing from an edge never set', () => {
    const edgeMap = new EdgeMap<string>();

    expect(edgeMap.get(new Coord(0, 0), new Coord(0, 1))).toBeUndefined();
  });

  it('tells whether an edge is set', () => {
    const edgeMap = new EdgeMap<string>();
    const cell = new Coord(0, 0);
    const eastNeighbor = new Coord(0, 1);
    const southNeighbor = new Coord(1, 0);

    edgeMap.set(cell, eastNeighbor, 'wall');

    expect(edgeMap.has(eastNeighbor, cell)).toBe(true);
    expect(edgeMap.has(cell, southNeighbor)).toBe(false);
  });

  it('unsets an edge from either of its cells', () => {
    const edgeMap = new EdgeMap<string>();
    const cell = new Coord(0, 0);
    const eastNeighbor = new Coord(0, 1);
    edgeMap.set(cell, eastNeighbor, 'wall');

    edgeMap.unset(eastNeighbor, cell);

    expect(edgeMap.get(cell, eastNeighbor)).toBeUndefined();
  });

  it('refuses cells that are not adjacent', () => {
    const edgeMap = new EdgeMap<string>();

    expect(() => edgeMap.get(new Coord(0, 0), new Coord(1, 1))).toThrow(
      'The cells of an edge are adjacent',
    );
  });
});
