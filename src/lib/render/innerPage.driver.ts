import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { createCanvas, loadImage, type Canvas } from '@napi-rs/canvas';
import { prepareZXingModule, readBarcodes } from 'zxing-wasm/reader';
import { CanvasPainter } from './canvasPainter';
import { A4_PX_H, A4_PX_W, JPEG_QUALITY, paintInnerPage } from './renderPdf';
import { type Drawing } from './shape';

const INNER_BACKGROUND = fileURLToPath(
  new URL('../../assets/inner/inner.svg', import.meta.url),
);

// By default zxing-wasm downloads its .wasm from a CDN; reading it from node_modules keeps the tests offline.
const wasmPath = createRequire(import.meta.url).resolve(
  'zxing-wasm/reader/zxing_reader.wasm',
);
prepareZXingModule({
  overrides: { wasmBinary: readFileSync(wasmPath).buffer as ArrayBuffer },
});

export class InnerPageDriver {
  private readonly page: Canvas;

  private constructor(page: Canvas) {
    this.page = page;
  }

  static async print(map: Drawing): Promise<InnerPageDriver> {
    const page = createCanvas(A4_PX_W, A4_PX_H);
    paintInnerPage(
      page.getContext('2d') as unknown as CanvasRenderingContext2D,
      (await loadImage(INNER_BACKGROUND)) as unknown as CanvasImageSource,
      painted(map) as unknown as HTMLCanvasElement,
    );
    return new InnerPageDriver(await throughJpeg(page));
  }

  async qrTexts(): Promise<string[]> {
    const { width, height } = this.page;
    const imageData = this.page
      .getContext('2d')
      .getImageData(0, 0, width, height);
    const results = await readBarcodes(imageData as unknown as ImageData, {
      formats: ['QRCode'],
    });
    return results.map((result) => result.text);
  }
}

function painted(drawing: Drawing): Canvas {
  const canvas = createCanvas(drawing.width, drawing.height);
  new CanvasPainter(canvas as unknown as HTMLCanvasElement).paint(drawing);
  return canvas;
}

async function throughJpeg(page: Canvas): Promise<Canvas> {
  const jpeg = await loadImage(await page.encode('jpeg', JPEG_QUALITY * 100));
  const decoded = createCanvas(page.width, page.height);
  decoded.getContext('2d').drawImage(jpeg, 0, 0);
  return decoded;
}
