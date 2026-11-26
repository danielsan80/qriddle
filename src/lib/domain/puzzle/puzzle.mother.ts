import { type Image } from '../image';
import { createRandom } from '../../util';
import { config } from '../../config';
import { PathDigger } from './pathDigger';
import { Puzzle } from './puzzle';

type MotherPuzzleParams = {
  qr: Image;
  seed?: string;
  prefillPercentage?: number;
  biasStraight?: number;
};

export function aPuzzle({
  qr,
  seed = 'seed',
  prefillPercentage = 0,
  biasStraight = config.puzzleGeneration.biasStraight,
}: MotherPuzzleParams): Puzzle {
  return Puzzle.create(
    qr,
    createRandom(seed),
    prefillPercentage,
    new PathDigger({ biasStraight }),
  );
}
