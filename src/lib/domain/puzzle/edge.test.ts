import { describe, it, expect } from 'vitest';
import { Coord, Image } from '../image';
import { EdgeStoreDriver } from './edge.driver';
import { EdgeStore } from './edge';

describe('EdgeStore', () => {
  it('has the external edges on the margin of the image', () => {
    const image = new Image([
      [0, 0, 0],
      [0, 1, 0],
      [0, 0, 0],
    ]);
    const edgeStoreDriver = new EdgeStoreDriver(EdgeStore.walled(image));

    expect(edgeStoreDriver.externalMap()).toEqual([
      ['NW', 'N', 'NE'],
      ['W', '-', 'E'],
      ['SW', 'S', 'ES'],
    ]);
  });

  it('starts with a wall on every edge', () => {
    const image = new Image([
      [1, 1, 1],
      [1, 1, 1],
      [1, 1, 1],
    ]);
    const edgeStoreDriver = new EdgeStoreDriver(EdgeStore.walled(image));

    expect(edgeStoreDriver.wallMap()).toEqual([
      ['NESW', 'NESW', 'NESW'],
      ['NESW', 'NESW', 'NESW'],
      ['NESW', 'NESW', 'NESW'],
    ]);
  });

  it('removes a wall', () => {
    const edgeStore = EdgeStore.walled(new Image([[1, 1]]));

    edgeStore.removeWall(new Coord(0, 0), 'east');

    expect(new EdgeStoreDriver(edgeStore).wallMap()).toEqual([['NSW', 'NES']]);
  });

  it('has walls between different colors and on the margin', () => {
    const image = new Image([
      [0, 1],
      [0, 1],
    ]);
    const edgeStoreDriver = new EdgeStoreDriver(EdgeStore.create(image));

    expect(edgeStoreDriver.wallMap()).toEqual([
      ['NEW', 'NEW'],
      ['ESW', 'ESW'],
    ]);
  });

  it('has no walls between same colors', () => {
    const image = new Image([
      [1, 1],
      [1, 1],
    ]);
    const edgeStoreDriver = new EdgeStoreDriver(EdgeStore.create(image));

    expect(edgeStoreDriver.wallMap()).toEqual([
      ['NW', 'NE'],
      ['SW', 'ES'],
    ]);
  });

  it('adds a wall', () => {
    const edgeStore = EdgeStore.create(new Image([[1, 1]]));

    edgeStore.addWall(new Coord(0, 0), 'east');

    expect(new EdgeStoreDriver(edgeStore).wallMap()).toEqual([
      ['NESW', 'NESW'],
    ]);
  });

  it('refuses to remove a wall between different colors', () => {
    const edgeStore = EdgeStore.walled(new Image([[0, 1]]));

    expect(() => edgeStore.removeWall(new Coord(0, 0), 'east')).toThrow(
      'Cannot remove wall between different colors',
    );
  });
});
