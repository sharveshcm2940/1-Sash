import { useImperativeHandle, useRef, type Ref, type RefObject } from 'react'
import type { RobotAssets } from '../utils/frameLoader'
import type { PointerSample } from '../hooks/useCursorTracking'
import { useRobotAnimation, type EyeGeometry, type RobotControl } from '../hooks/useRobotAnimation'

export type RobotCanvasHandle = { getEyeGeometry: () => EyeGeometry | null }

type Props = {
  ref?: Ref<RobotCanvasHandle>
  assets: RobotAssets | null
  pointer: RefObject<PointerSample>
  reducedMotion: RefObject<boolean>
  control: RefObject<RobotControl>
  onAmbient?: (x: number, y: number) => void
  className?: string
}

/**
 * The robot. A single canvas whose box always has the source image's aspect
 * ratio, so image px map to CSS px with one scale factor.
 */
export function RobotCanvas({ ref, assets, pointer, reducedMotion, control, onAmbient, className }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const { getEyeGeometry } = useRobotAnimation({ canvasRef, assets, pointer, reducedMotion, control, onAmbient })
  useImperativeHandle(ref, () => ({ getEyeGeometry }), [getEyeGeometry])

  const w = assets?.mode === 'sequence' ? assets.manifest.width : 1200
  const h = assets?.mode === 'sequence' ? assets.manifest.height : 675

  return (
    <canvas
      ref={canvasRef}
      className={className}
      style={{
        aspectRatio: `${w} / ${h}`,
        // shoulders dissolve into the page instead of ending on a hard edge
        maskImage: 'linear-gradient(to bottom, #000 62%, transparent 97%)',
        WebkitMaskImage: 'linear-gradient(to bottom, #000 62%, transparent 97%)',
      }}
      role="img"
      aria-label="OneSash retro robot. It follows your cursor with its eyes and head."
    />
  )
}
