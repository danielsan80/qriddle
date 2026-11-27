// @vitest-environment node
import { describe, it, expect } from 'vitest';
import { fileURLToPath } from 'node:url';
import { createCanvas, loadImage, type Canvas } from '@napi-rs/canvas';
import { config } from '../config';
import { Image } from '../domain/image';
import { type Puzzle } from '../domain/puzzle';
import { aPuzzle } from '../domain/puzzle/puzzle.mother';
import { getQRMatrix } from '../util';
import { CanvasPainter } from './canvasPainter';
import { puzzleDrawer } from './drawers';
import { readQrTexts } from './qrReader.testing';
import { A4_PX_H, A4_PX_W, JPEG_QUALITY, paintInnerPage } from './renderPdf';
import { type Drawing, type Rect } from './shape';

const INNER_BACKGROUND = fileURLToPath(
  new URL('../../assets/inner/inner.svg', import.meta.url),
);

describe('the inner page', () => {
  it('reads as the text of its QR once the puzzle is solved on paper', async () => {
    const qrText = 'https://example.com/the-treasure';
    const puzzle = aPuzzle({ qr: new Image(getQRMatrix(qrText).matrix) });
    const solvedMap = paint(solvedOnPaper(puzzleDrawer.draw(puzzle), puzzle));

    const page = createCanvas(A4_PX_W, A4_PX_H);
    paintInnerPage(
      page.getContext('2d') as unknown as CanvasRenderingContext2D,
      (await loadImage(INNER_BACKGROUND)) as unknown as CanvasImageSource,
      solvedMap as unknown as HTMLCanvasElement,
    );

    expect(await readQrTexts(await asPrintedJpeg(page))).toEqual([qrText]);
  });
});

// The marker blackens the black areas whole, inner walls and dots included.
function solvedOnPaper(drawing: Drawing, puzzle: Puzzle): Drawing {
  return { ...drawing, shapes: [...drawing.shapes, ...blackCells(puzzle)] };
}

function blackCells(puzzle: Puzzle): Rect[] {
  const { cellSize } = config.puzzle;
  const rects: Rect[] = [];
  puzzle.image.forEach((pixel) => {
    if (pixel.color !== 'black') return;
    rects.push({
      kind: 'rect',
      color: '#000000',
      topLeft: { x: pixel.coord.col * cellSize, y: pixel.coord.row * cellSize },
      width: cellSize,
      height: cellSize,
    });
  });
  return rects;
}

function paint(drawing: Drawing): Canvas {
  const canvas = createCanvas(drawing.width, drawing.height);
  new CanvasPainter(canvas as unknown as HTMLCanvasElement).paint(drawing);
  return canvas;
}

async function asPrintedJpeg(page: Canvas): Promise<Canvas> {
  const jpeg = await loadImage(await page.encode('jpeg', JPEG_QUALITY * 100));
  const printed = createCanvas(page.width, page.height);
  printed.getContext('2d').drawImage(jpeg, 0, 0);
  return printed;
}
