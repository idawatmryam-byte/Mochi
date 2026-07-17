// Minimal PNG encoder (no deps) to produce placeholder app icons for the PWA manifest.
// Draws Mochi's rounded body + ears as flat shapes — good enough for v1 home-screen icons.
import { deflateSync } from 'node:zlib'
import { writeFileSync, mkdirSync } from 'node:fs'

function crc32(buf) {
  let c
  const table = crc32.table ?? (crc32.table = (() => {
    const t = new Uint32Array(256)
    for (let n = 0; n < 256; n++) {
      c = n
      for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1
      t[n] = c
    }
    return t
  })())
  let crc = 0xffffffff
  for (let i = 0; i < buf.length; i++) crc = table[(crc ^ buf[i]) & 0xff] ^ (crc >>> 8)
  return (crc ^ 0xffffffff) >>> 0
}

function chunk(type, data) {
  const typeBuf = Buffer.from(type, 'ascii')
  const lenBuf = Buffer.alloc(4)
  lenBuf.writeUInt32BE(data.length, 0)
  const crcBuf = Buffer.alloc(4)
  crcBuf.writeUInt32BE(crc32(Buffer.concat([typeBuf, data])), 0)
  return Buffer.concat([lenBuf, typeBuf, data, crcBuf])
}

function encodePNG(width, height, pixels) {
  const signature = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10])
  const ihdr = Buffer.alloc(13)
  ihdr.writeUInt32BE(width, 0)
  ihdr.writeUInt32BE(height, 4)
  ihdr[8] = 8 // bit depth
  ihdr[9] = 6 // color type RGBA
  ihdr[10] = 0
  ihdr[11] = 0
  ihdr[12] = 0

  const stride = width * 4
  const raw = Buffer.alloc((stride + 1) * height)
  for (let y = 0; y < height; y++) {
    raw[y * (stride + 1)] = 0 // no filter
    pixels.copy(raw, y * (stride + 1) + 1, y * stride, y * stride + stride)
  }
  const idat = deflateSync(raw)

  return Buffer.concat([
    signature,
    chunk('IHDR', ihdr),
    chunk('IDAT', idat),
    chunk('IEND', Buffer.alloc(0)),
  ])
}

function hexToRgba(hex, alpha = 255) {
  const n = parseInt(hex.replace('#', ''), 16)
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255, alpha]
}

function drawIcon(size) {
  const pixels = Buffer.alloc(size * size * 4)
  const bg = hexToRgba('#f2b6a0')
  const body = hexToRgba('#f7d9c4')
  const line = hexToRgba('#4a3f3b')
  const cheek = hexToRgba('#e08e72')

  const cx = size / 2
  const cy = size * 0.54
  const rx = size * 0.36
  const ry = size * 0.32

  const earR = size * 0.13
  const earLx = size * 0.28
  const earRx = size * 0.72
  const earY = size * 0.22

  function setPixel(x, y, [r, g, b, a]) {
    const i = (y * size + x) * 4
    pixels[i] = r
    pixels[i + 1] = g
    pixels[i + 2] = b
    pixels[i + 3] = a
  }

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      let color = bg

      const dEarL = Math.hypot(x - earLx, y - earY)
      const dEarR = Math.hypot(x - earRx, y - earY)
      if (dEarL < earR || dEarR < earR) color = body

      const dBody = ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2
      if (dBody < 1) color = body

      // cheeks
      const cheekR = size * 0.045
      if (Math.hypot(x - (cx - rx * 0.42), y - (cy + ry * 0.18)) < cheekR) color = cheek
      if (Math.hypot(x - (cx + rx * 0.42), y - (cy + ry * 0.18)) < cheekR) color = cheek

      setPixel(x, y, color)
    }
  }

  // simple eyes (two small dark dots) drawn last so they sit above cheeks
  const eyeR = Math.max(1, size * 0.02)
  const eyeY = cy - ry * 0.12
  ;[cx - rx * 0.38, cx + rx * 0.38].forEach((ex) => {
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        if (Math.hypot(x - ex, y - eyeY) < eyeR) setPixel(x, y, line)
      }
    }
  })

  return encodePNG(size, size, pixels)
}

mkdirSync(new URL('../public/icons', import.meta.url), { recursive: true })

for (const size of [192, 512]) {
  const png = drawIcon(size)
  writeFileSync(new URL(`../public/icons/icon-${size}.png`, import.meta.url), png)
}

console.log('Generated icon-192.png and icon-512.png')
