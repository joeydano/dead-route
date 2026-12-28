import { WIDTH } from '../layout.ts'
import { strip } from './film.ts'
import { Pixels, randomSequence } from './pixels.ts'

// The same breakwater is seen from the tide office and the light tower.
function hills(p: Pixels, dawn: boolean, far: boolean) {
  const rand = randomSequence(far ? 827 : 316)
  const shade = dawn ? far ? '#be687c' : '#704968' : far ? '#327693' : '#194a68'
  const edge = dawn ? far ? '#feaa7b' : '#ae6277' : far ? '#6fbbcf' : '#377c98'
  let rough = 0
  for (let x = 0; x < WIDTH; x++) {
    const distance = Math.min(1, Math.abs(x - (dawn ? 308 : 188)) / 130)
    rough = Math.max(-3, Math.min(3, rough + rand(3) - 1))
    const peak = far
      ? 20 + Math.sin(x / 19) * 6 + Math.sin(x / 8) * 2 + 8 * Math.sin(x / 35)
      : 11 + Math.cos(x / 15) * 5 + Math.cos(x / 4) * 2
    const y = Math.min(76, Math.round(75 - peak * (0.3 + distance * 0.75) + rough))
    p.rect(x, y, 1, 78 - y, shade)
    if ((x + y) % 5) p.rect(x, y, 1, rand(2) + 1, edge)
  }
}

function crane(p: Pixels, x: number, h: number, reach: number, ink: string) {
  const y = 76 - h
  p.line([[x - 9, 75], [x, y + 2], [x + 7, 75]], ink, 2)
  p.line([[x - 2, y], [x + 1, y - 11], [x + reach, y + 2]], ink)
  p.line([[x + reach, y + 2], [x - 13, y + 2], [x + 1, y - 11]], ink)
  p.rect(x - 14, y + 2, reach + 16, 2, ink)
  p.rect(x - 13, y + 4, 8, 5, ink)
  p.rect(x - 3, y + 2, 9, 9, ink)
  p.rect(x + 1, y + 4, 3, 2, '#ffb468')
  p.rect(x + reach - 6, y + 3, 1, 10, ink)
  p.rect(x + reach - 7, y + 13, 3, 2, ink)
  p.rect(x + 1, y - 12, 2, 1, '#ff6247')
}

export function shore(p: Pixels, dawn: boolean) {
  const rand = randomSequence(dawn ? 72 : 806)
  const x0 = dawn ? 308 : 188, y0 = dawn ? 59 : 36
  const sun = dawn ? '#ffefae' : '#dffffa'
  const air = dawn ? '#ffa455' : '#78e4ff'
  const dark = dawn ? '#342c51' : '#0b2541'
  p.shade(0, 0, WIDTH, 55, dawn ? '#474478' : '#081933', dawn ? '#ff9765' : '#22749b')
  p.shade(0, 54, WIDTH, 22, dawn ? '#ff9765' : '#22749b', dawn ? '#ffdf88' : '#8adde3')
  p.glow(x0, y0, 159, 93, air + '83')
  for (let i = 0; i < 142; i++) {
    const x = rand(WIDTH), y = rand(dawn ? 27 : 54)
    if (Math.abs(x - x0) > 28) p.rect(x, y, 1, 1, i % 8 ? '#f9f9fa75' : '#f7fff3')
  }
  p.glow(x0, y0, 47, 47, sun + 'ba')
  const radius = dawn ? 26 : 17
  p.oval(x0, y0, radius, radius, sun)
  if (!dawn) {
    for (let i = 0; i < 28; i++) {
      const u = rand(22) - 11, v = rand(22) - 11
      p.oval(x0 + u, y0 + v, rand(3) + 1, 1 + rand(2), '#7bd6dd48')
    }
    p.oval(x0 - 5, y0 - 3, 12, 12, '#faffef90')
  }
  // Long, broken bands of cloud leave the horizon bright.
  for (let i = 0; i < 42; i++) {
    const x = rand(WIDTH + 70) - 54, y = rand(64), w = 15 + rand(72)
    const color = dawn ? '#4d366846' : '#0a335b57'
    p.rect(x, y, w, 1 + rand(2), color)
    if (i % 3 === 0) {
      p.rect(x + 6, y - 1, w - 9, 2, color)
      p.rect(x + 12, y - 3, Math.floor(w / 3), 2, color)
    }
    p.rect(x - 3, y + 2, Math.floor(w * 0.7), 1, sun + '4f')
  }
  hills(p, dawn, true)
  hills(p, dawn, false)
  // The city stays dark except for pier lamps and a few high windows.
  let x = 0
  while (x < WIDTH) {
    const w = 4 + rand(10)
    const h = Math.abs(x - x0) < 61 ? rand(4) : 3 + rand(12)
    p.rect(x, 77 - h, w, h + 2, dark)
    if (h > 6) {
      p.rect(x + 1, 74 - h, 3, 4, dark)
      for (let j = 1; j < w - 1; j += 3) {
        for (let y = 79 - h; y < 75; y += 3) {
          if (!rand(4)) p.rect(x + j, y, 2, 1, rand(3) ? air + '77' : '#ffe386')
        }
      }
    }
    x += w
  }
  for (const cx of dawn ? [46, 87, 394, 428] : [33, 68, 365, 432]) {
    crane(p, cx, 16 + rand(16), 18 + rand(22), dark)
  }
  p.rect(0, 76, WIDTH, 2, dark)
  p.shade(0, 78, WIDTH, 28, dawn ? '#b26e79' : '#24668a', dawn ? '#443855' : '#071b36')
  for (let i = 0; i < 452; i++) {
    const x = rand(WIDTH), y = 78 + rand(29)
    p.rect(x, y, 2 + rand(8), 1, i % 3 ? dark + '85' : air + '6a')
  }
  for (let i = 0; i < 37; i++) {
    const x = rand(WIDTH)
    p.rect(x, 74, 2, 1, '#ffeead')
    p.glow(x, 75, 8, 5, '#ffa54563')
    for (let y = 78; y < 92; y += 2 + rand(4)) p.rect(x - rand(3), y, 2 + rand(4), 1, '#fcb37080')
  }
  p.glow(x0, 75, 97, 57, air + '81')
  for (let i = 0; i < 64; i++) {
    const x = x0 - 30 + rand(26) + rand(22)
    p.rect(x, 78 + rand(22), 2 + rand(16), 1, i % 2 ? sun + 'aa' : air + '87')
  }
}

export function waves(dawn: boolean) {
  return strip(dawn ? 222 : 126, 78, 131, 17, 12, (p, frame) => {
    const rand = randomSequence(913)
    for (let i = 0; i < 37; i++) {
      const phase = frame + rand(12)
      const x = 3 + rand(114) + Math.round(3 * Math.sin(phase * Math.PI / 6))
      const y = rand(16)
      p.rect(x, y, phase % 7 + 2, 1, dawn ? '#ffdf907e' : '#befffc89')
    }
  }, t => Math.floor(t / 180) % 12)
}
