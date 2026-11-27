import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { type Canvas } from '@napi-rs/canvas';
import { prepareZXingModule, readBarcodes } from 'zxing-wasm/reader';

// By default zxing-wasm downloads its .wasm from a CDN; reading it from node_modules keeps the tests offline.
const wasmPath = createRequire(import.meta.url).resolve(
  'zxing-wasm/reader/zxing_reader.wasm',
);
prepareZXingModule({
  overrides: { wasmBinary: readFileSync(wasmPath).buffer as ArrayBuffer },
});

export async function readQrTexts(canvas: Canvas): Promise<string[]> {
  const imageData = canvas
    .getContext('2d')
    .getImageData(0, 0, canvas.width, canvas.height);

  const results = await readBarcodes(imageData as unknown as ImageData, {
    formats: ['QRCode'],
  });
  return results.map((result) => result.text);
}
