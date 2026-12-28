// Small, integer-aligned drawing operations for the station's generated textures.
export type Point = readonly [number, number]
export type Paint = string | CanvasGradient
export const INK = '#060e1b'

export class Pixels {
  readonly canvas = document.createElement('canvas')
  readonly ctx: CanvasRenderingContext2D
  constructor(w: number, h: number) {
    this.canvas.width = w
    this.canvas.height = h
    this.ctx = this.canvas.getContext('2d')!
    this.ctx.imageSmoothingEnabled = false
  }

  rect(x: number, y: number, w: number, h: number, color: Paint) {
    this.ctx.fillStyle = color
    this.ctx.fillRect(Math.round(x), Math.round(y), w, h)
  }

  // Housing with a lit top edge, dark bottom lip and a one-pixel outline.
  panel(x: number, y: number, w: number, h: number, color = '#263c51', edge = '#496076') {
    this.rect(x, y, w, h, INK)
    this.rect(x + 1, y + 1, w - 2, h - 3, color)
    this.rect(x + 1, y + 1, w - 2, 1, edge)
    this.rect(x + 1, y + 2, 1, h - 4, '#ffffff10')
    this.rect(x + w - 3, y + 2, 2, h - 4, '#040d2260')
    this.rect(x + 1, y + h - 3, w - 2, 1, '#00061760')
  }

  line(points: readonly Point[], color: string, size = 1) {
    this.ctx.fillStyle = color
    let [x, y] = points[0]!
    for (const [u, v] of points.slice(1)) {
      const n = Math.max(Math.abs(u - x), Math.abs(v - y))
      for (let j = 0; j <= n; j++) {
        const t = j / (n || 1)
        this.ctx.fillRect(Math.round(x + (u - x) * t), Math.round(y + (v - y) * t), size, size)
      }
      x = u
      y = v
    }
  }

  oval(x: number, y: number, rx: number, ry: number, color: Paint) {
    this.ctx.fillStyle = color
    for (let dy = -ry; dy <= ry; dy++) {
      const dx = Math.round(rx * Math.sqrt(1 - (dy / ry) ** 2))
      this.ctx.fillRect(Math.round(x - dx), Math.round(y + dy), dx * 2 + 1, 1)
    }
  }

  glow(x: number, y: number, w: number, h: number, color: string) {
    this.ctx.save()
    this.ctx.translate(x, y)
    this.ctx.scale(w, h)
    const light = this.ctx.createRadialGradient(0, 0, 0, 0, 0, 1)
    light.addColorStop(0, color)
    light.addColorStop(1, 'transparent')
    this.ctx.fillStyle = light
    this.ctx.fillRect(-1, -1, 2, 2)
    this.ctx.restore()
  }

  shade(x: number, y: number, w: number, h: number, from: string, to: string) {
    const gradient = this.ctx.createLinearGradient(x, y, x, y + h)
    gradient.addColorStop(0, from)
    gradient.addColorStop(1, to)
    this.rect(x, y, w, h, gradient)
  }

  pixels(x: number, y: number, rows: string[], palette: Record<string, string>, zoom = 1) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const color = palette[row[i]!]
        if (color) this.rect(x + i * zoom, y + j * zoom, zoom, zoom, color)
      }
    })
  }

  label(x: number, y: number, text: string, color: string, size = 1) {
    for (const c of text) {
      const glyph = letters[c]
      if (glyph) this.pixels(x, y, glyph.split('/'), { '#': color }, size)
      x += 4 * size
    }
  }
}

// The handful of 3×5 stencils painted on machinery.
const letters: Record<string, string> = {
  A: '.#./#.#/###/#.#/#.#', D: '##./#.#/#.#/#.#/##.', E: '###/#../##./#../###',
  G: '.##/#../#.#/#.#/.##', I: '###/.#./.#./.#./###', L: '#../#../#../#../###',
  N: '##./#.#/#.#/#.#/#.#', O: '###/#.#/#.#/#.#/###', R: '##./#.#/##./#.#/#.#',
  T: '###/.#./.#./.#./.#.', X: '#.#/#.#/.#./#.#/#.#', Y: '#.#/#.#/.#./.#./.#.',
  '0': '.#./#.#/#.#/#.#/.#.', '1': '.#./##./.#./.#./###', '-': '.../.../###/.../...',
  B: '##./#.#/##./#.#/##.', C: '.##/#../#../#../.##', F: '###/#../##./#../#..',
  H: '#.#/#.#/###/#.#/#.#', J: '..#/..#/..#/#.#/.#.', K: '#.#/#.#/##./#.#/#.#',
  M: '#.#/###/###/#.#/#.#', P: '##./#.#/##./#../#..', Q: '.#./#.#/#.#/###/..#',
  S: '.##/#../.#./..#/##.', U: '#.#/#.#/#.#/#.#/###', V: '#.#/#.#/#.#/#.#/.#.',
  W: '#.#/#.#/###/###/#.#', Z: '###/..#/.#./#../###',
  '2': '##./..#/.#./#../###', '3': '##./..#/.#./..#/##.', '4': '#.#/#.#/###/..#/..#',
  '5': '###/#../##./..#/##.', '6': '.##/#../###/#.#/###', '7': '###/..#/.#./.#./.#.',
  '8': '###/#.#/###/#.#/###', '9': '###/#.#/###/..#/##.', '<': '..#/.#./#../.#./..#',
  '>': '#../.#./..#/.#./#..', '_': '.../.../.../.../###',
}

export function randomSequence(seed: number) {
  return (n: number) => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
    return Math.floor(seed / 4294967296 * n)
  }
}
