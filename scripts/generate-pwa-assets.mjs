import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';

const outputDir = path.resolve('public/icons');
fs.mkdirSync(outputDir, { recursive: true });

function crc32(buffer) {
  let crc = 0xffffffff;

  for (let i = 0; i < buffer.length; i += 1) {
    crc ^= buffer[i];
    for (let j = 0; j < 8; j += 1) {
      crc = (crc >>> 1) ^ (0xedb88320 & -(crc & 1));
    }
  }

  return (crc ^ 0xffffffff) >>> 0;
}

function chunk(type, data) {
  const typeBuffer = Buffer.from(type, 'ascii');
  const length = Buffer.alloc(4);
  length.writeUInt32BE(data.length, 0);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(Buffer.concat([typeBuffer, data])), 0);
  return Buffer.concat([length, typeBuffer, data, crc]);
}

function buildPng(size) {
  const bytes = Buffer.alloc(size * size * 4);

  function paintPixel(x, y, rgba) {
    if (x < 0 || y < 0 || x >= size || y >= size) return;
    const index = (y * size + x) * 4;
    bytes[index] = rgba[0];
    bytes[index + 1] = rgba[1];
    bytes[index + 2] = rgba[2];
    bytes[index + 3] = rgba[3];
  }

  function fillRoundedRect(left, top, width, height, radius, rgba) {
    const right = left + width;
    const bottom = top + height;

    for (let y = top; y < bottom; y += 1) {
      for (let x = left; x < right; x += 1) {
        const clampedX = Math.max(left + radius, Math.min(x, right - radius - 1));
        const clampedY = Math.max(top + radius, Math.min(y, bottom - radius - 1));
        const dx = x - clampedX;
        const dy = y - clampedY;
        if (dx * dx + dy * dy <= radius * radius) {
          paintPixel(x, y, rgba);
        }
      }
    }
  }

  function fillCircle(centerX, centerY, radius, rgba) {
    for (let y = centerY - radius; y <= centerY + radius; y += 1) {
      for (let x = centerX - radius; x <= centerX + radius; x += 1) {
        const dx = x - centerX;
        const dy = y - centerY;
        if (dx * dx + dy * dy <= radius * radius) {
          paintPixel(x, y, rgba);
        }
      }
    }
  }

  const base = [20, 33, 61, 255];
  const warm = [247, 242, 232, 255];

  for (let y = 0; y < size; y += 1) {
    for (let x = 0; x < size; x += 1) {
      const gx = x / size;
      const gy = y / size;
      const mix = 0.35 + gx * 0.25 + gy * 0.4;
      const r = Math.round(base[0] * (1 - mix) + warm[0] * mix);
      const g = Math.round(base[1] * (1 - mix) + warm[1] * mix);
      const b = Math.round(base[2] * (1 - mix) + warm[2] * mix);
      paintPixel(x, y, [r, g, b, 255]);
    }
  }

  fillCircle(
    Math.round(size * 0.22),
    Math.round(size * 0.22),
    Math.round(size * 0.12),
    [29, 78, 216, 110],
  );
  fillCircle(
    Math.round(size * 0.78),
    Math.round(size * 0.28),
    Math.round(size * 0.1),
    [200, 29, 37, 90],
  );
  fillRoundedRect(
    Math.round(size * 0.18),
    Math.round(size * 0.2),
    Math.round(size * 0.64),
    Math.round(size * 0.64),
    Math.round(size * 0.15),
    [250, 248, 243, 245],
  );
  fillRoundedRect(
    Math.round(size * 0.28),
    Math.round(size * 0.28),
    Math.round(size * 0.44),
    Math.round(size * 0.12),
    Math.round(size * 0.05),
    [20, 33, 61, 255],
  );
  fillRoundedRect(
    Math.round(size * 0.3),
    Math.round(size * 0.46),
    Math.round(size * 0.4),
    Math.round(size * 0.24),
    Math.round(size * 0.05),
    [20, 33, 61, 255],
  );
  fillRoundedRect(
    Math.round(size * 0.36),
    Math.round(size * 0.32),
    Math.round(size * 0.12),
    Math.round(size * 0.26),
    Math.round(size * 0.03),
    [247, 242, 232, 255],
  );
  fillRoundedRect(
    Math.round(size * 0.48),
    Math.round(size * 0.4),
    Math.round(size * 0.12),
    Math.round(size * 0.18),
    Math.round(size * 0.03),
    [247, 242, 232, 255],
  );
  fillRoundedRect(
    Math.round(size * 0.6),
    Math.round(size * 0.5),
    Math.round(size * 0.08),
    Math.round(size * 0.12),
    Math.round(size * 0.03),
    [247, 242, 232, 255],
  );
  fillRoundedRect(
    Math.round(size * 0.22),
    Math.round(size * 0.74),
    Math.round(size * 0.22),
    Math.round(size * 0.05),
    Math.round(size * 0.02),
    [29, 78, 216, 255],
  );
  fillRoundedRect(
    Math.round(size * 0.56),
    Math.round(size * 0.74),
    Math.round(size * 0.22),
    Math.round(size * 0.05),
    Math.round(size * 0.02),
    [200, 29, 37, 255],
  );

  const rawRows = [];
  for (let y = 0; y < size; y += 1) {
    rawRows.push(Buffer.from([0]));
    rawRows.push(bytes.subarray(y * size * 4, (y + 1) * size * 4));
  }

  const raw = Buffer.concat(rawRows);
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(size, 0);
  ihdr.writeUInt32BE(size, 4);
  ihdr[8] = 8;
  ihdr[9] = 6;
  ihdr[10] = 0;
  ihdr[11] = 0;
  ihdr[12] = 0;

  return Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    chunk('IHDR', ihdr),
    chunk('IDAT', zlib.deflateSync(raw)),
    chunk('IEND', Buffer.alloc(0)),
  ]);
}

[
  ['icon-192.png', 192],
  ['icon-512.png', 512],
  ['apple-touch-icon.png', 180],
].forEach(([fileName, size]) => {
  fs.writeFileSync(path.join(outputDir, fileName), buildPng(size));
});

console.log(`Generated PWA assets in ${outputDir}`);
