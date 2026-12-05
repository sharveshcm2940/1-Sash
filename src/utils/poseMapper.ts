/**
 * Cursor → frame lookup for the recorded head-turn sequence.
 *
 * Every frame has a tracked eye midpoint. Those points are normalised to
 * [-1, 1] around the resting frame (separately per side, so asymmetric
 * recordings still reach the edges). A GRID × GRID table then stores, for
 * each cursor cell, the frames whose head direction best matches it.
 * At runtime we pick, among a cell's candidates, the one closest to the
 * current playhead so playback never leaps to an unrelated part of the clip.
 */

export const GRID = 40

export type PoseGrid = {
  size: number
  /** candidate frame indices per cell, row-major (y * size + x) */
  cells: Int32Array[]
}

type P = { x: number; y: number }

export function normalisePoints(points: (P | null)[], rest: P): (P | null)[] {
  let minX = 0, maxX = 0, minY = 0, maxY = 0
  for (const p of points) {
    if (!p) continue
    const dx = p.x - rest.x
    const dy = p.y - rest.y
    minX = Math.min(minX, dx)
    maxX = Math.max(maxX, dx)
    minY = Math.min(minY, dy)
    maxY = Math.max(maxY, dy)
  }
  const sx = (d: number) => (d < 0 ? (minX ? d / -minX : 0) : maxX ? d / maxX : 0)
  const sy = (d: number) => (d < 0 ? (minY ? d / -minY : 0) : maxY ? d / maxY : 0)
  return points.map((p) => (p ? { x: sx(p.x - rest.x), y: sy(p.y - rest.y) } : null))
}

/**
 * @param points normalised head directions per frame (null = not loaded / untracked)
 */
export function buildPoseGrid(points: (P | null)[], size = GRID): PoseGrid {
  const cells: Int32Array[] = new Array(size * size)
  const valid = points.map((p, i) => (p ? i : -1)).filter((i) => i >= 0)
  for (let gy = 0; gy < size; gy++) {
    for (let gx = 0; gx < size; gx++) {
      const u = ((gx + 0.5) / size) * 2 - 1
      const v = ((gy + 0.5) / size) * 2 - 1
      let best = Infinity
      const dists = valid.map((i) => {
        const p = points[i]!
        const d = Math.hypot(p.x - u, p.y - v)
        if (d < best) best = d
        return d
      })
      // everything within a small tolerance of the best match is a candidate
      const tol = Math.max(0.035, best * 0.15)
      const cand: number[] = []
      dists.forEach((d, k) => {
        if (d <= best + tol) cand.push(valid[k])
      })
      cells[gy * size + gx] = Int32Array.from(cand)
    }
  }
  return { size, cells }
}

export function cellIndex(grid: PoseGrid, nx: number, ny: number): number {
  const s = grid.size
  const gx = Math.min(s - 1, Math.max(0, Math.floor(((nx + 1) / 2) * s)))
  const gy = Math.min(s - 1, Math.max(0, Math.floor(((ny + 1) / 2) * s)))
  return gy * s + gx
}

/** Candidate in the cell nearest to the playhead (avoids unrelated jumps). */
export function pickFrame(grid: PoseGrid, cell: number, playhead: number): number {
  const cand = grid.cells[cell]
  if (!cand || cand.length === 0) return Math.round(playhead)
  let best = cand[0]
  let bestD = Infinity
  for (let k = 0; k < cand.length; k++) {
    const d = Math.abs(cand[k] - playhead)
    if (d < bestD) {
      bestD = d
      best = cand[k]
    }
  }
  return best
}
