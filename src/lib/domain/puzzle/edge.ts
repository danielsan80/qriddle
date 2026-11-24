import { Coord, Image, type Direction, type Size } from '../image';
import { EdgeMap } from './edgeMap';

export class Edge {
  readonly isExternal: boolean;
  readonly hasWall: boolean;

  private constructor(isExternal: boolean, hasWall: boolean) {
    this.isExternal = isExternal;
    this.hasWall = hasWall;
  }

  static external(): Edge {
    return new Edge(true, true);
  }

  static internal(hasWall: boolean): Edge {
    return new Edge(false, hasWall);
  }
}

export class EdgeStore {
  private readonly image: Image;
  private readonly hasWallOverrides = new EdgeMap<boolean>();

  private constructor(image: Image) {
    this.image = image;
  }

  static create(image: Image): EdgeStore {
    return new EdgeStore(image);
  }

  get imageSize(): Size {
    return this.image.size;
  }

  static walled(image: Image): EdgeStore {
    const store = new EdgeStore(image);
    store.addAllWalls();
    return store;
  }

  get(coord: Coord, direction: Direction): Edge {
    const neighborCoord = coord.goTo(direction);
    const isExternal = !this.image.has(neighborCoord);

    if (isExternal) {
      return Edge.external();
    }

    const override = this.hasWallOverrides.get(coord, neighborCoord);
    if (override !== undefined) {
      return Edge.internal(override);
    }

    const pixel = this.image.get(coord);
    const neighbor = this.image.get(neighborCoord);
    return Edge.internal(pixel.color !== neighbor.color);
  }

  addWall(coord: Coord, direction: Direction): void {
    const neighborCoord = coord.goTo(direction);
    const pixel = this.image.get(coord);
    const neighbor = this.image.get(neighborCoord);
    if (pixel.color === neighbor.color) {
      this.hasWallOverrides.set(coord, neighborCoord, true);
    }
  }

  removeWall(coord: Coord, direction: Direction): void {
    const neighborCoord = coord.goTo(direction);
    const pixel = this.image.get(coord);
    const neighbor = this.image.get(neighborCoord);
    if (pixel.color !== neighbor.color) {
      throw new Error('Cannot remove wall between different colors');
    }
    if (this.hasWallOverrides.has(coord, neighborCoord)) {
      this.hasWallOverrides.unset(coord, neighborCoord);
    }
  }

  private addAllWalls(): void {
    this.image.forEach((pixel) => {
      if (this.image.has(pixel.coord.east())) {
        this.addWall(pixel.coord, 'east');
      }
      if (this.image.has(pixel.coord.south())) {
        this.addWall(pixel.coord, 'south');
      }
    });
  }
}
