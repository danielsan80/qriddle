// @vitest-environment node
import { describe, it, expect } from 'vitest';
import { Image } from '../domain/image';
import { aPuzzle } from '../domain/puzzle/puzzle.mother';
import { getQRMatrix } from '../util';
import { InnerPageDriver } from './innerPage.driver';
import { MarkerHand, solvedOnPaper } from './solvedOnPaper.testing';

describe('the inner page', () => {
  it.each(['hand-1', 'hand-2', 'hand-3', 'hand-4'])(
    'reads as the text of its QR once solved on paper by an unsteady %s',
    async (seed) => {
      const qrText = 'https://example.com/the-treasure';
      const puzzle = aPuzzle({ qr: new Image(getQRMatrix(qrText).matrix) });
      const hand = MarkerHand.create({ seed, wobbleMm: 0.5 });

      const page = await InnerPageDriver.print(solvedOnPaper(puzzle, hand));

      expect(await page.qrTexts()).toEqual([qrText]);
    },
  );
});
