/**
 * Encode a canvas as an uncompressed 24-bit BMP.
 * Canvas has no native BMP encoder, so the file is assembled here.
 */
export function canvasToBmpBlob(canvas: HTMLCanvasElement): Blob {
  const { width, height } = canvas;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas is not supported');

  const { data } = ctx.getImageData(0, 0, width, height);
  const rowSize = Math.ceil((width * 3) / 4) * 4;
  const pixelBytes = rowSize * height;
  const buffer = new ArrayBuffer(54 + pixelBytes);
  const view = new DataView(buffer);
  const bytes = new Uint8Array(buffer);

  // BITMAPFILEHEADER
  bytes[0] = 0x42; // 'B'
  bytes[1] = 0x4d; // 'M'
  view.setUint32(2, buffer.byteLength, true);
  view.setUint32(10, 54, true); // pixel data offset

  // BITMAPINFOHEADER
  view.setUint32(14, 40, true);
  view.setInt32(18, width, true);
  view.setInt32(22, height, true); // positive height = bottom-up rows
  view.setUint16(26, 1, true); // planes
  view.setUint16(28, 24, true); // bits per pixel
  view.setUint32(34, pixelBytes, true);
  view.setUint32(38, 2835, true); // 72 DPI
  view.setUint32(42, 2835, true);

  let offset = 54;
  for (let y = height - 1; y >= 0; y -= 1) {
    const rowStart = offset;
    for (let x = 0; x < width; x += 1) {
      const index = (y * width + x) * 4;
      bytes[offset] = data[index + 2] ?? 0; // B
      bytes[offset + 1] = data[index + 1] ?? 0; // G
      bytes[offset + 2] = data[index] ?? 0; // R
      offset += 3;
    }
    offset = rowStart + rowSize;
  }

  return new Blob([buffer], { type: 'image/bmp' });
}
