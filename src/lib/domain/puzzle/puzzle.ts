import { Coord, CoordSet, Image, type Direction } from '../image';
import { AreaStore } from './area';
import { chooseDots } from './dot';
import { type EdgeStore } from './edge';
import { type PathDigger } from './pathDigger';
import { choosePrefilledModules } from './prefill';
import { type RandomFn } from './random';

export class Puzzle {
  readonly qr: Image;
  readonly areas: AreaStore;
  readonly dots: Coord[];
  readonly prefilledModules: CoordSet;
  private readonly edges: EdgeStore;

  private constructor(
    qr: Image,
    areas: AreaStore,
    edges: EdgeStore,
    dots: Coord[],
    prefilledModules: CoordSet,
  ) {
    this.qr = qr;
    this.areas = areas;
    this.edges = edges;
    this.dots = dots;
    this.prefilledModules = prefilledModules;
  }

  get image(): Image {
    return this.areas.image;
  }

  static create(
    qr: Image,
    random: RandomFn,
    prefillPercentage: number,
    pathDigger: PathDigger,
  ): Puzzle {
    const prefilledModules = choosePrefilledModules(
      qr,
      prefillPercentage,
      random,
    );
    const areas = new AreaStore(qr.x2(), prefilledModules.x2());
    const edges = pathDigger.dig(areas, random);
    const dots = chooseDots(areas, random);
    return new Puzzle(qr, areas, edges, dots, prefilledModules);
  }

  hasWall(coord: Coord, direction: Direction): boolean {
    return this.edges.get(coord, direction).hasWall;
  }

  isPrefilledCell(coord: Coord): boolean {
    return this.areas.isPrefilled(coord);
  }
}
