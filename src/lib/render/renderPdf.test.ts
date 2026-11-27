// @vitest-environment node
import { describe, it, expect } from 'vitest';
import { Image } from '../domain/image';
import { aPuzzle } from '../domain/puzzle/puzzle.mother';
import { getQRMatrix } from '../util';
import { InnerPageDriver } from './innerPage.driver';
import { MarkerHand, solvedOnPaper } from './solvedOnPaper.testing';

describe('the inner page', () => {
  it('reads as the text of its QR once the puzzle is solved on paper', async () => {
    const qrText = 'https://example.com/the-treasure';
    const puzzle = aPuzzle({ qr: new Image(getQRMatrix(qrText).matrix) });

    const page = await InnerPageDriver.print(
      solvedOnPaper(puzzle, MarkerHand.create({ seed: 'steady', wobbleMm: 0 })),
    );

    expect(await page.qrTexts()).toEqual([qrText]);
  });
});
