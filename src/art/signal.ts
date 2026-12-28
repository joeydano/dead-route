import { strip, type Frame } from './film.ts'
import { INK, Pixels, type Point } from './pixels.ts'

export const clear = '#72ffcf'
export const held = '#ff8569'
export const amber = '#ffc675'

export function nameplate(p: Pixels, x: number, y: number, name: string, tint: string) {
  const width = 4 * name.length + 15
  p.panel(x, y, width, 17, '#12212d', tint + '9c')
  p.rect(x + 1, y + 2, width - 4, 3, '#a1bdd919')
  for (const end of [x + 3, x + width - 5]) p.rect(end, y + 7, 1, 2, tint + 'ac')
  p.label(x + 8, y + 6, name, tint)
}

export function cable(p: Pixels, points: readonly Point[], tint: string) {
  p.ctx.save()
  p.ctx.translate(-2, 0)
  p.line(points, '#010b159e', 6)
  p.ctx.translate(0, -2)
  p.line(points, INK, 5)
  p.ctx.translate(1, 1)
  p.line(points, '#142131', 3)
  p.line(points, tint + '9e', 2)
  p.line(points, tint)
  p.ctx.restore()
}

// A textual indicator stays readable when animations are disabled.
export function readout(x: number, y: number, states: [string, string][], frame: Frame) {
  const w = Math.max(...states.map(([text]) => text.length)) * 4 + 10
  return strip(x, y, w, 14, states.length, (p, i) => {
    const [text, tint] = states[i]!
    p.panel(0, 0, w, 14, '#081420', '#5d6c75')
    p.label(w / 2 - text.length * 2, 4, text, tint)
    p.glow(w / 2, 6, w * .6, 10, tint + '3a')
  }, frame)
}

export function pilot(x: number, y: number, frame: Frame) {
  return strip(x - 10, y - 7, 20, 14, 3, (p, i) => {
    const color = [held, clear, amber][i]!
    p.rect(6, 4, 8, 6, INK)
    p.rect(7, 5, 6, 3, color)
    p.rect(8, 5, 4, 1, '#fffad9')
    p.glow(10, 7, 10, 7, color + '91')
  }, frame)
}
