import type { Snapshot } from '../simulation.ts'
import { Pixels } from './pixels.ts'

export type Frame = (time: number, state: Snapshot) => number
export type Strip = {
  x: number, y: number, width: number, height: number, count: number,
  sheet: HTMLCanvasElement, frame: Frame,
}
export type SetPiece = { ground: HTMLCanvasElement, strips: Strip[] }

// Prepaint small independent strips on first visit. Only the selected frame
// changes during play. Frame time is zero under reduced motion.
export function strip(
  x: number, y: number, width: number, height: number, count: number,
  draw: (p: Pixels, index: number) => void, frame: Frame,
): Strip {
  const p = new Pixels(width, height * count)
  for (let i = 0; i < count; i++) {
    p.ctx.save()
    p.ctx.translate(0, height * i)
    p.ctx.beginPath()
    p.ctx.rect(0, 0, width, height)
    p.ctx.clip()
    draw(p, i)
    p.ctx.restore()
  }
  return { x, y, width, height, count, sheet: p.canvas, frame }
}
