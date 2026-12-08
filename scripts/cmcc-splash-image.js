// Identify the nationwide iOS splash artwork size without rewriting shared homepage images.
function imageBytes(value) {
  if (value instanceof Uint8Array) return value;
  if (value instanceof ArrayBuffer) return new Uint8Array(value);
  if (ArrayBuffer.isView(value)) {
    return new Uint8Array(value.buffer, value.byteOffset, value.byteLength);
  }
  return null;
}

function jpegDimensions(bytes) {
  const startOfFrame = new Set([0xc0, 0xc1, 0xc2, 0xc3, 0xc5, 0xc6, 0xc7,
    0xc9, 0xca, 0xcb, 0xcd, 0xce, 0xcf]);
  let offset = 2;
  while (offset + 3 < bytes.length) {
    if (bytes[offset++] !== 0xff) return null;
    while (offset < bytes.length && bytes[offset] === 0xff) offset++;
    const marker = bytes[offset++];
    if (marker === 0xd9 || marker === 0xda || offset + 1 >= bytes.length) return null;
    const length = (bytes[offset] << 8) | bytes[offset + 1];
    if (length < 2 || offset + length > bytes.length) return null;
    if (startOfFrame.has(marker)) {
      if (length < 8) return null;
      return {
        height: (bytes[offset + 3] << 8) | bytes[offset + 4],
        width: (bytes[offset + 5] << 8) | bytes[offset + 6],
      };
    }
    offset += length;
  }
  return null;
}

function webpDimensions(bytes) {
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  if (view.getUint32(0) !== 0x52494646 || view.getUint32(8) !== 0x57454250) return null;
  const size = view.getUint32(4, true) + 8;
  if (size < 20 || size > bytes.length) return null;

  const kind = view.getUint32(12);
  const chunkSize = view.getUint32(16, true);
  if (20 + chunkSize > size) return null;
  if (kind === 0x56503858 && chunkSize >= 10) { // VP8X
    const read24 = offset => bytes[offset] | (bytes[offset + 1] << 8) | (bytes[offset + 2] << 16);
    return { width: 1 + read24(24), height: 1 + read24(27) };
  }
  if (kind === 0x5650384c && chunkSize >= 5 && bytes[20] === 0x2f) { // VP8L
    const packed = view.getUint32(21, true);
    return { width: 1 + (packed & 0x3fff), height: 1 + ((packed >>> 14) & 0x3fff) };
  }
  if (kind === 0x56503820 && chunkSize >= 10 &&
      bytes[23] === 0x9d && bytes[24] === 1 && bytes[25] === 0x2a) { // VP8
    return { width: view.getUint16(26, true) & 0x3fff, height: view.getUint16(28, true) & 0x3fff };
  }
  return null;
}

function isSplash(response) {
  const bytes = imageBytes(response.body) || imageBytes(response.bodyBytes);
  if (!bytes || bytes.length < 30) return false;
  const dimensions = bytes[0] === 0xff && bytes[1] === 0xd8
    ? jpegDimensions(bytes)
    : webpDimensions(bytes);
  return dimensions?.width === 1242 && dimensions.height === 2208;
}

if (isSplash($response)) {
  console.log("[CMCC splash image] blocked 1242x2208");
  $done({
    status: 404,
    headers: { "Cache-Control": "no-store", "Content-Length": "0" },
    body: new Uint8Array(0),
  });
} else {
  $done({});
}
