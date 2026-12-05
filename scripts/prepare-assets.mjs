/**
 * OneSash asset pipeline — still-image fallback.
 *
 * Takes the supplied robot still and the official logo and produces the
 * layered assets used by the hero when no recorded frame sequence exists:
 *
 *   public/assets/robot/robot-body.webp   shoulders + neck (stationary)
 *   public/assets/robot/robot-head.webp   head, antenna, earpieces (eyes removed)
 *   public/assets/robot/eye-left.webp     additive eye sprite (draw with 'lighter')
 *   public/assets/robot/eye-right.webp
 *   public/assets/robot/layers.json       geometry the runtime needs
 *   public/assets/robot/robot-reference.webp  untouched reference still
 *
 * Nothing is redrawn or recoloured: every output pixel comes from the source.
 * Run: npm run assets
 */
import sharp from 'sharp';
import { mkdir, writeFile, copyFile } from 'node:fs/promises';

const SRC_ROBOT = 'source-assets/robot-reference.webp';
const SRC_LOGO = 'source-assets/onesash-logo-original.png';
const OUT_ROBOT = 'public/assets/robot';
const OUT_BRAND = 'public/assets/branding';
const DEBUG = process.argv.includes('--debug');

await mkdir(OUT_ROBOT, { recursive: true });
await mkdir(OUT_BRAND, { recursive: true });

/* ------------------------------------------------------------------ robot */
const { data: src, info } = await sharp(SRC_ROBOT).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
const W = info.width;
const H = info.height;
const idx = (x, y) => (y * W + x) * 4;
const lum = (x, y) => {
  const i = idx(x, y);
  return 0.3 * src[i] + 0.59 * src[i + 1] + 0.11 * src[i + 2];
};

// 1. Background matte: flood fill dark pixels from the top/left/right edges.
//    Dark robot parts that touch the background (neck recess, right earpiece
//    shadow) are protected so the fill cannot leak into them.
const BG_T = 80;
const protectedPx = (x, y) =>
  (x > 425 && x < 775 && y > 468) || ((x - 872) / 30) ** 2 + ((y - 312) / 105) ** 2 < 1;
const bg = new Uint8Array(W * H);
{
  const stack = [];
  for (let x = 0; x < W; x++) stack.push(x, 0);
  for (let y = 0; y < H; y++) stack.push(0, y, W - 1, y);
  while (stack.length) {
    const y = stack.pop();
    const x = stack.pop();
    if (x < 0 || y < 0 || x >= W || y >= H) continue;
    const k = y * W + x;
    if (bg[k] || protectedPx(x, y)) continue;
    const i = k * 4;
    if (Math.max(src[i], src[i + 1], src[i + 2]) >= BG_T) continue;
    bg[k] = 1;
    stack.push(x + 1, y, x - 1, y, x, y + 1, x, y - 1);
  }
}
// Feather the matte (~1.4px) so edges stay anti-aliased.
const matte = await sharp(Buffer.from(bg.map((v) => (v ? 0 : 255))), { raw: { width: W, height: H, channels: 1 } })
  .blur(1.4)
  .toColourspace('b-w')
  .raw()
  .toBuffer();
if (matte.length !== W * H) throw new Error('matte channel mismatch ' + matte.length);

// 2. Head / body split. The head's lower rim sits just above the neck rings.
const HEAD_X0 = 265;
const HEAD_X1 = 940;
const headBottom = (x) => {
  const d = (x - 600) / 175;
  return Math.abs(d) < 1 ? 469 + 14 * (1 - d * d) : 469;
};
const FEATHER = 2.5;
const headWeight = (x, y) => {
  if (x < HEAD_X0 || x > HEAD_X1) return 0;
  const t = (headBottom(x) - y) / FEATHER + 0.5;
  return Math.min(1, Math.max(0, t));
};

// 3. Eyes. The visor is neutral grey glass; the eyes add amber light on top
//    of it (pixel grid + halo). Model each visor pixel as
//      pixel = neutralGlass + g · AMBER
//    so the eye light can be separated cleanly. g comes from the warm excess
//    (R − B), which is ~0 for the bare glass.
const EYES = {
  left: { cx: 507, cy: 317 },
  right: { cx: 686, cy: 317 },
};
const AMBER = [1.0, 0.56, 0.12];
const VISOR = { x: 384, y: 198, w: 432, h: 202, r: 62 };
const MID_X = Math.round((EYES.left.cx + EYES.right.cx) / 2);

// signed distance-ish weight for "inside the visor glass", feathered 6px
function visorWeight(x, y) {
  const { x: vx, y: vy, w, h, r } = VISOR;
  const qx = Math.max(Math.abs(x - (vx + w / 2)) - (w / 2 - r), 0);
  const qy = Math.max(Math.abs(y - (vy + h / 2)) - (h / 2 - r), 0);
  const inside = r - Math.hypot(qx, qy); // >0 inside
  return Math.min(1, Math.max(0, inside / 6));
}

const head = Buffer.from(src);
for (let y = VISOR.y; y < VISOR.y + VISOR.h; y++) {
  for (let x = VISOR.x; x < VISOR.x + VISOR.w; x++) {
    const vw = visorWeight(x, y);
    if (!vw) continue;
    const i = idx(x, y);
    const g = Math.max(0, (src[i] - src[i + 2]) / (AMBER[0] - AMBER[2])) * vw;
    for (let c = 0; c < 3; c++) head[i + c] = Math.max(0, Math.round(src[i + c] - g * AMBER[c]));
  }
}

// The bright grid cores clip, so their glass can't be recovered: replace the
// core with de-glowed glass copied from beside it, offset to keep the visor's
// pixel grid aligned.
const headLum = (x, y) => {
  const i = idx(x, y);
  return 0.3 * head[i] + 0.59 * head[i + 1] + 0.11 * head[i + 2];
};
const CORE = { w: 66, h: 70 };
function patchCore(eye, dxRange) {
  const x0 = eye.cx - CORE.w / 2;
  const y0 = eye.cy - CORE.h / 2;
  let best = dxRange[0];
  let bestErr = Infinity;
  for (let dx = dxRange[0]; dx <= dxRange[1]; dx++) {
    let err = 0;
    for (let y = y0 - 8; y < y0 - 2; y++) for (let x = x0; x < x0 + CORE.w; x++) err += Math.abs(headLum(x, y) - headLum(x + dx, y));
    for (let y = y0 + CORE.h + 2; y < y0 + CORE.h + 8; y++) for (let x = x0; x < x0 + CORE.w; x++) err += Math.abs(headLum(x, y) - headLum(x + dx, y));
    if (err < bestErr) {
      bestErr = err;
      best = dx;
    }
  }
  const snapshot = Buffer.from(head);
  const edge = 8;
  for (let y = y0; y < y0 + CORE.h; y++) {
    for (let x = x0; x < x0 + CORE.w; x++) {
      const ex = Math.min(x - x0, x0 + CORE.w - 1 - x) / edge;
      const ey = Math.min(y - y0, y0 + CORE.h - 1 - y) / edge;
      const a = Math.min(1, Math.max(0, Math.min(ex, ey)));
      const t = idx(x, y);
      const s = idx(x + best, y);
      for (let c = 0; c < 3; c++) head[t + c] = Math.round(snapshot[s + c] * a + snapshot[t + c] * (1 - a));
    }
  }
  return best;
}
const dxL = patchCore(EYES.left, [62, 112]);
const dxR = patchCore(EYES.right, [-112, -62]);

// Additive eye sprites = original − clean glass: exactly the light each eye
// emits, halo included. Split at the midpoint between the eyes.
const eyeBoxes = {
  left: { x: VISOR.x, y: VISOR.y, w: MID_X - VISOR.x, h: VISOR.h },
  right: { x: MID_X, y: VISOR.y, w: VISOR.x + VISOR.w - MID_X, h: VISOR.h },
};
// A radial falloff keeps only the eye's own light in the sprite; anything
// outside it (faint warm reflections on the visor rim) goes back into the
// head layer, so head + sprites still reproduces the original exactly.
async function eyeSprite(box, eye, file) {
  const buf = Buffer.alloc(box.w * box.h * 3);
  for (let y = 0; y < box.h; y++) {
    for (let x = 0; x < box.w; x++) {
      const i = idx(box.x + x, box.y + y);
      const o = (y * box.w + x) * 3;
      const d = Math.hypot(box.x + x - eye.cx, (box.y + y - eye.cy) * 1.1);
      const w = Math.min(1, Math.max(0, (92 - d) / 40));
      for (let c = 0; c < 3; c++) {
        const diff = Math.max(0, src[i + c] - head[i + c]);
        const keep = Math.round(diff * w);
        buf[o + c] = keep;
        head[i + c] += diff - keep;
      }
    }
  }
  await sharp(buf, { raw: { width: box.w, height: box.h, channels: 3 } })
    .webp({ quality: 95 })
    .toFile(`${OUT_ROBOT}/${file}`);
}
await eyeSprite(eyeBoxes.left, EYES.left, 'eye-left.webp');
await eyeSprite(eyeBoxes.right, EYES.right, 'eye-right.webp');
const leftBox = { dx: dxL };
const rightBox = { dx: dxR };

// 4. Compose layers.
const headOut = Buffer.alloc(W * H * 4);
const bodyOut = Buffer.alloc(W * H * 4);
for (let y = 0; y < H; y++) {
  for (let x = 0; x < W; x++) {
    const i = idx(x, y);
    const a = matte[y * W + x] / 255;
    const hw = headWeight(x, y);
    for (let c = 0; c < 3; c++) {
      headOut[i + c] = head[i + c];
      bodyOut[i + c] = src[i + c];
    }
    headOut[i + 3] = Math.round(255 * a * hw);
    bodyOut[i + 3] = Math.round(255 * a * (1 - hw));
  }
}
// Extend the top neck ring upward (hidden behind the head at rest) so a
// lifted or turned head never reveals a gap above the neck.
const NECK_X0 = 455;
const NECK_X1 = 745;
for (let x = NECK_X0; x <= NECK_X1; x++) {
  const yb = Math.floor(headBottom(x));
  const srcY = yb + 4;
  for (let y = 400; y <= yb + 2; y++) {
    const t = idx(x, y);
    const s = idx(x, srcY);
    for (let c = 0; c < 3; c++) bodyOut[t + c] = src[s + c];
    bodyOut[t + 3] = 255;
  }
}

await sharp(headOut, { raw: { width: W, height: H, channels: 4 } }).webp({ quality: 92, alphaQuality: 100 }).toFile(`${OUT_ROBOT}/robot-head.webp`);
await sharp(bodyOut, { raw: { width: W, height: H, channels: 4 } }).webp({ quality: 90, alphaQuality: 100 }).toFile(`${OUT_ROBOT}/robot-body.webp`);
await copyFile(SRC_ROBOT, `${OUT_ROBOT}/robot-reference.webp`);

const layers = {
  version: 1,
  mode: 'layered',
  width: W,
  height: H,
  // pivot the head turns around (base of the head, on the neck)
  headPivot: { x: 600, y: 470 },
  eyes: {
    left: { x: EYES.left.cx, y: EYES.left.cy, sprite: 'eye-left.webp', box: eyeBoxes.left },
    right: { x: EYES.right.cx, y: EYES.right.cy, sprite: 'eye-right.webp', box: eyeBoxes.right },
  },
  // visor glass, used to clip the moving eyes (rounded rect, image px)
  visor: VISOR,
  antennaTip: { x: 823, y: 35 },
};
await writeFile(`${OUT_ROBOT}/layers.json`, JSON.stringify(layers, null, 2));

if (DEBUG) {
  // head shifted up-left over magenta to inspect the seams
  const magenta = await sharp({ create: { width: W, height: H, channels: 4, background: '#ff00ff' } }).png().toBuffer();
  await sharp(magenta)
    .composite([
      { input: `${OUT_ROBOT}/robot-body.webp` },
      { input: `${OUT_ROBOT}/robot-head.webp`, left: -14, top: -10 },
    ])
    .png()
    .toFile('scripts/_debug-layers.png');
}

/* logo: built from the wolf logo by scripts/build-brand-assets.mjs */

console.log('robot eye inpaint offsets', leftBox.dx, rightBox.dx);
console.log('assets written');

// Editorial close-up of the visor for the About section (straight crop).
await sharp(SRC_ROBOT).extract({ left: 300, top: 150, width: 600, height: 300 }).webp({ quality: 90 }).toFile(`${OUT_ROBOT}/robot-visor.webp`);
