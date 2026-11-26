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

    // prettier-ignore
    expect(edgeStoreDriver.externalEdges()).toBe(
      [
        '╔═════╗',
        '║     ║',
        '║     ║',
        '║     ║',
        '║     ║',
        '║     ║',
        '╚═════╝',
      ].join('\n'),
    );
  });

  it('starts with a wall on every edge', () => {
    const image = new Image([
      [1, 1, 1],
      [1, 1, 1],
      [1, 1, 1],
    ]);
    const edgeStoreDriver = new EdgeStoreDriver(EdgeStore.walled(image));

    // prettier-ignore
    expect(edgeStoreDriver.walls()).toBe(
      [
        '╔═╤═╤═╗',
        '║ │ │ ║',
        '╟─┼─┼─╢',
        '║ │ │ ║',
        '╟─┼─┼─╢',
        '║ │ │ ║',
        '╚═╧═╧═╝',
      ].join('\n'),
    );
  });

  it('removes a wall', () => {
    const edgeStore = EdgeStore.walled(new Image([[1, 1]]));

    edgeStore.removeWall(new Coord(0, 0), 'east');

    // prettier-ignore
    expect(new EdgeStoreDriver(edgeStore).walls()).toBe(
      [
        '╔═══╗',
        '║   ║',
        '╚═══╝',
      ].join('\n'),
    );
  });

  it('has walls between different colors and on the margin', () => {
    const image = new Image([
      [0, 1],
      [0, 1],
    ]);
    const edgeStoreDriver = new EdgeStoreDriver(EdgeStore.create(image));

    // prettier-ignore
    expect(edgeStoreDriver.walls()).toBe(
      [
        '╔═╤═╗',
        '║ │ ║',
        '║ │ ║',
        '║ │ ║',
        '╚═╧═╝',
      ].join('\n'),
    );
  });

  it('has no walls between same colors', () => {
    const image = new Image([
      [1, 1],
      [1, 1],
    ]);
    const edgeStoreDriver = new EdgeStoreDriver(EdgeStore.create(image));

    // prettier-ignore
    expect(edgeStoreDriver.walls()).toBe(
      [
        '╔═══╗',
        '║   ║',
        '║   ║',
        '║   ║',
        '╚═══╝',
      ].join('\n'),
    );
  });

  it('adds a wall', () => {
    const edgeStore = EdgeStore.create(new Image([[1, 1]]));

    edgeStore.addWall(new Coord(0, 0), 'east');

    // prettier-ignore
    expect(new EdgeStoreDriver(edgeStore).walls()).toBe(
      [
        '╔═╤═╗',
        '║ │ ║',
        '╚═╧═╝',
      ].join('\n'),
    );
  });

  it('refuses to remove a wall between different colors', () => {
    const edgeStore = EdgeStore.walled(new Image([[0, 1]]));

    expect(() => edgeStore.removeWall(new Coord(0, 0), 'east')).toThrow(
      'Cannot remove wall between different colors',
    );
  });
});
