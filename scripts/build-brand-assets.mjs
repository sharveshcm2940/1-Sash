/**
 * Share and icon assets, composed only from the supplied robot image and the
 * official logo (nothing redrawn or generated). Run: npm run assets
 *
 *   public/assets/og/onesash-og.jpg              1200×630 Open Graph / X card
 *   public/assets/branding/onesash-logo.png      full logo on black (structured data)
 *   public/assets/branding/onesash-mark-512.png  emblem on black, square
 *   public/assets/branding/favicon-192.png, apple-touch-icon.png, public/favicon.ico
 *   public/assets/branding/*.avif                AVIF copies of the logos
 */
import sharp from 'sharp'
import { mkdir, writeFile } from 'node:fs/promises'

const INK = '#050505'
const B = 'public/assets/branding'
const R = 'public/assets/robot'
await mkdir('public/assets/og', { recursive: true })

const WOLF = 'source-assets/onesash-wolf-logo.webp' // supplied logo: black artwork on white

// --- Wolf logo as white artwork on transparent (the site is dark).
// alpha = darkness of the original, colour pure white; cropped to the artwork.
{
  const { data, info } = await sharp(WOLF).removeAlpha().greyscale().raw().toBuffer({ resolveWithObject: true })
  const W = info.width, H = info.height
  const rgba = Buffer.alloc(W * H * 4)
  let minX = W, minY = H, maxX = 0, maxY = 0
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++) {
      const d = 255 - data[y * W + x]
      const a = d < 18 ? 0 : Math.min(255, Math.round((d - 18) * 1.35))
      const o = (y * W + x) * 4
      rgba[o] = rgba[o + 1] = rgba[o + 2] = 255
      rgba[o + 3] = a
      if (a > 60) {
        if (x < minX) minX = x
        if (x > maxX) maxX = x
        if (y < minY) minY = y
        if (y > maxY) maxY = y
      }
    }
  const pad = 4
  const crop = { left: minX - pad, top: minY - pad, width: maxX - minX + pad * 2, height: maxY - minY + pad * 2 }
  const white = sharp(rgba, { raw: { width: W, height: H, channels: 4 } }).extract(crop)
  const full = await white.png().toBuffer()
  await sharp(full).webp({ quality: 95, alphaQuality: 100 }).toFile(`${B}/onesash-logo.webp`)
  await sharp(full).avif({ quality: 70 }).toFile(`${B}/onesash-logo.avif`)
  const nav = await sharp(full).resize({ height: 160 }).png().toBuffer()
  await sharp(nav).webp({ quality: 95, alphaQuality: 100 }).toFile(`${B}/onesash-logo-nav.webp`)
  await sharp(nav).avif({ quality: 70 }).toFile(`${B}/onesash-logo-nav.avif`)
  console.log('wolf logo', crop.width + '×' + crop.height)
}
const logo = `${B}/onesash-logo.webp`

// --- Open Graph image: logo left, robot right, on the brand black.
{
  const W = 1200, H = 630
  const k = H / 675
  const rw = Math.round(1200 * k)
  const left = 400
  const layer = (file) => sharp(file).resize(rw, H).toBuffer()
  const [body, head] = await Promise.all([layer(`${R}/robot-body.webp`), layer(`${R}/robot-head.webp`)])
  const m = JSON.parse(await (await import('node:fs/promises')).readFile(`${R}/layers.json`, 'utf8'))
  const eye = async (e, file) => ({
    input: await sharp(`${R}/${file}`).resize(Math.round(e.box.w * k), Math.round(e.box.h * k)).toBuffer(),
    left: left + Math.round(e.box.x * k),
    top: Math.round(e.box.y * k),
    blend: 'add',
  })
  const logoBuf = await sharp(logo).resize({ height: 380 }).toBuffer()
  const lm = await sharp(logoBuf).metadata()
  // robot layers are wider than the card: crop overflow after compositing on a wider canvas
  const wide = await sharp({ create: { width: left + rw, height: H, channels: 3, background: INK } })
    .composite([
      { input: body, left, top: 0 },
      { input: head, left, top: 0 },
      await eye(m.eyes.left, m.eyes.left.sprite),
      await eye(m.eyes.right, m.eyes.right.sprite),
      { input: logoBuf, left: 70, top: Math.round((H - lm.height) / 2) },
    ])
    .png()
    .toBuffer()
  await sharp(wide).extract({ left: 0, top: 0, width: W, height: H }).jpeg({ quality: 86, mozjpeg: true }).toFile('public/assets/og/onesash-og.jpg')
}

// --- Logo on black (PNG) for Organization structured data and press use.
await sharp(logo).flatten({ background: INK }).extend({ top: 40, bottom: 40, left: 40, right: 40, background: INK }).png().toFile(`${B}/onesash-logo.png`)

// --- Square emblem: the wolf logo, white on black.
const emblem = await sharp(logo).flatten({ background: INK }).toBuffer()
const square = (size, pad) =>
  sharp(emblem).resize(size - pad * 2, size - pad * 2, { fit: 'contain', background: INK }).extend({ top: pad, bottom: pad, left: pad, right: pad, background: INK })
await square(512, 56).png().toFile(`${B}/onesash-mark-512.png`)
await square(192, 20).png().toFile(`${B}/favicon-192.png`)
await square(180, 18).png().toFile(`${B}/apple-touch-icon.png`)

// favicon.ico containing a single 32×32 PNG (valid ICO with PNG payload)
{
  const png = await square(32, 2).png().toBuffer()
  const header = Buffer.alloc(22)
  header.writeUInt16LE(0, 0) // reserved
  header.writeUInt16LE(1, 2) // type: icon
  header.writeUInt16LE(1, 4) // count
  header.writeUInt8(32, 6) // width
  header.writeUInt8(32, 7) // height
  header.writeUInt8(0, 8) // palette
  header.writeUInt8(0, 9) // reserved
  header.writeUInt16LE(1, 10) // planes
  header.writeUInt16LE(32, 12) // bpp
  header.writeUInt32LE(png.length, 14) // size
  header.writeUInt32LE(22, 18) // offset
  await writeFile('public/favicon.ico', Buffer.concat([header, png]))
}

// --- AVIF copies of the logos (served via <picture>, WebP stays the fallback)
await sharp(logo).avif({ quality: 70 }).toFile(`${B}/onesash-logo.avif`)
await sharp(`${B}/onesash-logo-nav.webp`).avif({ quality: 70 }).toFile(`${B}/onesash-logo-nav.avif`)

console.log('brand assets written')
