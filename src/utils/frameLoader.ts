/**
 * Loads the robot assets and reports real byte-level progress.
 *
 * Two asset modes are supported:
 *
 *  - "sequence": a recorded head-turn sequence produced by
 *    scripts/robot-pipeline (transparent WebP frames + manifest.json with
 *    per-frame eye coordinates). Used automatically when
 *    /assets/robot/frames/manifest.json exists.
 *  - "layered": the still-image fallback produced by scripts/prepare-assets.mjs
 *    (stationary body, movable head, additive eye sprites).
 *
 * Nothing here fakes progress: the boot counter is driven by bytes received.
 */

export type Pt = { x: number; y: number }
export type Box = { x: number; y: number; w: number; h: number }

export type LayeredManifest = {
  version: number
  mode: 'layered'
  width: number
  height: number
  headPivot: Pt
  eyes: {
    left: Pt & { sprite: string; box: Box }
    right: Pt & { sprite: string; box: Box }
  }
  visor: Box & { r: number }
  antennaTip: Pt
  /** set to true by scripts/robot-pipeline once frames/manifest.json exists */
  sequence?: boolean
}

export type SequenceFrame = {
  src: string
  /** midpoint between the two eyes, image px (the head-direction coordinate) */
  eye: [number, number] | null
  eyes?: { left: [number, number]; right: [number, number] } | null
}

export type SequenceManifest = {
  version: number
  mode: 'sequence'
  fps: number
  width: number
  height: number
  restFrame: number
  frames: SequenceFrame[]
}

export type Drawable = ImageBitmap | HTMLImageElement

export type LayeredAssets = {
  mode: 'layered'
  manifest: LayeredManifest
  body: Drawable
  head: Drawable
  eyeLeft: Drawable
  eyeRight: Drawable
  /** eye centres at rest, image px — used by the boot hand-off */
  restEyes: { left: Pt; right: Pt }
  eyeSprites: { left: { src: string; box: Box }; right: { src: string; box: Box } }
}

export type SequenceAssets = {
  mode: 'sequence'
  manifest: SequenceManifest
  /** sparse until streaming finishes */
  frames: (Drawable | null)[]
  restEyes: { left: Pt; right: Pt }
  /** eye sprites from the still-image pipeline, if present, for the boot screen */
  eyeSprites: LayeredAssets['eyeSprites'] | null
  /** subscribe to background frame arrivals */
  onFrame: (cb: (index: number) => void) => () => void
}

export type RobotAssets = LayeredAssets | SequenceAssets

const BASE = '/assets/robot/'
const SEQ_MANIFEST = `${BASE}frames/manifest.json`
const LAYERS_MANIFEST = `${BASE}layers.json`

type ProgressFn = (fraction: number) => void

/** Fetch several URLs as blobs, reporting combined byte progress. */
async function fetchAllWithProgress(urls: string[], onProgress: ProgressFn, signal?: AbortSignal): Promise<Blob[]> {
  const loaded = new Array<number>(urls.length).fill(0)
  const totals = new Array<number | null>(urls.length).fill(null)
  const report = () => {
    const known = totals.filter((t) => t !== null) as number[]
    const totalKnown = known.reduce((a, b) => a + b, 0)
    if (!totalKnown) return onProgress(0)
    const loadedKnown = loaded.reduce((a, b, i) => (totals[i] !== null ? a + b : a), 0)
    // weight by how many responses have announced their size
    onProgress((loadedKnown / totalKnown) * (known.length / urls.length))
  }
  return Promise.all(
    urls.map(async (url, i) => {
      const res = await fetch(url, { signal })
      if (!res.ok) throw new Error(`${res.status} loading ${url}`)
      const len = Number(res.headers.get('content-length')) || 0
      if (!res.body || !len) {
        const blob = await res.blob()
        totals[i] = blob.size
        loaded[i] = blob.size
        report()
        return blob
      }
      totals[i] = len
      const reader = res.body.getReader()
      const chunks: Uint8Array[] = []
      for (;;) {
        const { done, value } = await reader.read()
        if (done) break
        chunks.push(value)
        loaded[i] += value.byteLength
        report()
      }
      loaded[i] = totals[i] = Math.max(len, loaded[i])
      report()
      return new Blob(chunks as BlobPart[], { type: res.headers.get('content-type') ?? 'image/webp' })
    }),
  )
}

async function decode(blob: Blob): Promise<Drawable> {
  if ('createImageBitmap' in window) {
    try {
      return await createImageBitmap(blob)
    } catch {
      /* fall through to <img> */
    }
  }
  const url = URL.createObjectURL(blob)
  const img = new Image()
  img.src = url
  await img.decode()
  return img
}

async function tryJson<T>(url: string, signal?: AbortSignal): Promise<T | null> {
  try {
    const res = await fetch(url, { signal })
    if (!res.ok) return null
    const type = res.headers.get('content-type') ?? ''
    if (!type.includes('json')) return null // dev servers answer unknown paths with index.html
    return (await res.json()) as T
  } catch (e) {
    if ((e as Error).name === 'AbortError') throw e
    return null
  }
}

async function loadLayered(manifest: LayeredManifest, onProgress: ProgressFn, signal?: AbortSignal): Promise<LayeredAssets> {
  const urls = [
    `${BASE}robot-body.webp`,
    `${BASE}robot-head.webp`,
    BASE + manifest.eyes.left.sprite,
    BASE + manifest.eyes.right.sprite,
  ]
  const blobs = await fetchAllWithProgress(urls, onProgress, signal)
  const [body, head, eyeLeft, eyeRight] = await Promise.all(blobs.map(decode))
  return {
    mode: 'layered',
    manifest,
    body,
    head,
    eyeLeft,
    eyeRight,
    restEyes: { left: manifest.eyes.left, right: manifest.eyes.right },
    eyeSprites: {
      left: { src: BASE + manifest.eyes.left.sprite, box: manifest.eyes.left.box },
      right: { src: BASE + manifest.eyes.right.sprite, box: manifest.eyes.right.box },
    },
  }
}

async function loadSequence(
  manifest: SequenceManifest,
  layers: LayeredManifest | null,
  onProgress: ProgressFn,
  signal?: AbortSignal,
): Promise<SequenceAssets> {
  const frames: (Drawable | null)[] = new Array(manifest.frames.length).fill(null)
  const rest = Math.min(Math.max(0, manifest.restFrame | 0), frames.length - 1)
  const frameUrl = (i: number) => `${BASE}frames/${manifest.frames[i].src}`

  // The boot screen waits only for the resting frame.
  const [restBlob] = await fetchAllWithProgress([frameUrl(rest)], onProgress, signal)
  frames[rest] = await decode(restBlob)

  const listeners = new Set<(i: number) => void>()
  // Stream the remaining frames outward from the rest frame, a few at a time.
  const order = frames
    .map((_, i) => i)
    .filter((i) => i !== rest)
    .sort((a, b) => Math.abs(a - rest) - Math.abs(b - rest))
  const CONCURRENCY = 6
  let cursor = 0
  const worker = async () => {
    while (cursor < order.length && !signal?.aborted) {
      const i = order[cursor++]
      try {
        const res = await fetch(frameUrl(i), { signal })
        if (!res.ok) continue
        frames[i] = await decode(await res.blob())
        listeners.forEach((cb) => cb(i))
      } catch {
        /* a missing frame is skipped; the renderer uses the nearest loaded one */
      }
    }
  }
  for (let k = 0; k < CONCURRENCY; k++) void worker()

  const restEntry = manifest.frames[rest]
  const mid = restEntry.eye ?? [manifest.width / 2, manifest.height / 2]
  const restEyes = restEntry.eyes
    ? { left: { x: restEntry.eyes.left[0], y: restEntry.eyes.left[1] }, right: { x: restEntry.eyes.right[0], y: restEntry.eyes.right[1] } }
    : { left: { x: mid[0] - manifest.width * 0.075, y: mid[1] }, right: { x: mid[0] + manifest.width * 0.075, y: mid[1] } }

  return {
    mode: 'sequence',
    manifest,
    frames,
    restEyes,
    eyeSprites: layers
      ? {
          left: { src: BASE + layers.eyes.left.sprite, box: layers.eyes.left.box },
          right: { src: BASE + layers.eyes.right.sprite, box: layers.eyes.right.box },
        }
      : null,
    onFrame: (cb) => {
      listeners.add(cb)
      return () => listeners.delete(cb)
    },
  }
}

export async function loadRobotAssets(onProgress: ProgressFn, signal?: AbortSignal): Promise<RobotAssets> {
  const layers = await tryJson<LayeredManifest>(LAYERS_MANIFEST, signal)
  // Only probe for a frame sequence when the pipeline has flagged one
  // (avoids a 404 on every visit when there is none).
  const seq = !layers || layers.sequence ? await tryJson<SequenceManifest>(SEQ_MANIFEST, signal) : null
  if (seq && seq.mode === 'sequence' && Array.isArray(seq.frames) && seq.frames.length > 0) {
    return loadSequence(seq, layers, onProgress, signal)
  }
  if (!layers) throw new Error('Robot assets missing: run `npm run assets`.')
  return loadLayered(layers, onProgress, signal)
}
