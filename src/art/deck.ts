import { HEIGHT, WIDTH } from '../layout.ts'
import { INK, Pixels, randomSequence, type Point } from './pixels.ts'

export const CABLE: readonly Point[] = [
  [89, 84], [89, 97], [95, 103], [163, 103], [171, 111], [171, 132],
  [179, 140], [194, 140], [204, 130], [225, 130],
]

export function grate(p: Pixels, x: number, y: number, w: number, h: number) {
  p.panel(x, y, w, h, '#213141', '#394f61')
  for (let i = 3; i < w - 3; i += 3) {
    p.rect(x + i, y + 3, 2, h - 6, '#081422')
    p.rect(x + i, y + h - 3, 2, 1, '#465467')
  }
  p.rect(x + 2, y + (h >> 1), w - 4, 1, '#233242')
}

export function stripes(p: Pixels, x: number, y: number, width: number, color = '#d79338') {
  p.rect(x, y, width, 4, '#0d1822')
  for (let i = 0; i <= width - 8; i += 8) {
    for (let j = 0; j < 4; j++) p.rect(x + i + 3 - j, y + j, 4, 1, color)
  }
}

function cable(p: Pixels) {
  // A heavy signal cable, a slender return lead and two steel hold-downs.
  p.ctx.save()
  p.ctx.translate(-2, 0)
  p.line(CABLE, '#040b14a0', 6)
  p.ctx.translate(0, -2)
  p.line(CABLE, '#0d121e', 5)
  p.ctx.translate(1, 1)
  p.line(CABLE, '#98412c', 3)
  p.line(CABLE, '#ed7435', 2)
  p.line(CABLE, '#ffa443')
  p.ctx.translate(0, 6)
  p.line(CABLE, '#060f1c', 2)
  p.line(CABLE, '#485464')
  p.ctx.restore()
  for (const [x, y] of [[116, 99], [155, 99], [185, 136]] as const) {
    p.panel(x, y, 5, 13, '#415568', '#6b8694')
    p.rect(x + 1, y + 2, 3, 1, INK)
    p.rect(x + 1, y + 9, 3, 1, INK)
  }
}

// Bake the spill from the two window lamps into the deck, including the
// broken reflections on the metal. No per-frame lights or filters.
function windowLight(p: Pixels, x: number) {
  const light = p.ctx.createLinearGradient(0, 69, 0, 164)
  light.addColorStop(0, '#66e6ff21')
  light.addColorStop(1, '#4baafa00')
  for (let d = 0; d < 95; d++) {
    const left = x - 10 - Math.floor(d / 2)
    p.rect(left, 69 + d, 20 + Math.floor(d / 3), 1, light)
    p.rect(left - 4, 69 + d, 2, 1, light)
  }
  p.glow(x - 17, 115, 45, 49, '#19c7ff19')
  const rnd = randomSequence(x)
  for (let i = 0; i < 25; i++) {
    const d = rnd(54)
    const y = 92 + d
    if ((y - 64) % 22 > 1) p.rect(x - 21 - d / 3 + rnd(22), y, 2 + rnd(9), 1, '#98d9ff12')
  }
}

export function deck(p: Pixels) {
  const rnd = randomSequence(31)
  p.rect(0, 0, WIDTH, HEIGHT, '#0b1420')
  // Insets, wear and recessed fasteners vary, but repeat exactly on replay.
  for (let y = 64; y < 240; y += 22) {
    for (let x = 8; x <= WIDTH; x += 24) {
      p.rect(x, y, 24, 22, '#122031')
      p.rect(x + 1, y + 1, 23, 21, ['#26394c', '#2b3b4e', '#25364a', '#28394c'][rnd(4)]!)
      p.rect(x + 2, y + 1, 21, 1, '#4f647965')
      p.rect(x + 1, y + 2, 1, 18, '#425b705e')
      p.rect(x + 3, y + 20, 19, 1, '#101b2928')
      if (rnd(4) !== 0) {
        for (const [dx, dy] of [[3, 3], [21, 18]] as const) {
          p.rect(x + dx, y + dy, 1, 1, '#101c2eb0')
          p.rect(x + dx, y + dy + 1, 1, 1, '#4e647a77')
        }
      }
      if (rnd(11) === 0) {
        p.rect(x + 3, y + 4, 6, 1, '#182639')
        p.rect(x + 3, y + 5, 6, 1, '#446078')
      }
      for (let i = 0; i < 10; i++) {
        p.rect(x + 2 + rnd(19), y + 1 + rnd(20), rnd(3) + 1, 1, rnd(2) ? '#09101f22' : '#93cced0d')
      }
    }
  }

  // Worn paint around the terminal's footprint and the exit lane.
  for (const side of [-1, 1]) {
    const x = side < 0 ? 210 : 288
    for (const vertical of [-1, 1]) {
      const y = vertical < 0 ? 116 : 161
      p.rect(x, y, -12 * side, 2, '#c88f46a0')
      p.rect(x, y, 2, -8 * vertical, '#c88f46a0')
    }
  }
  for (const y of [124, 174]) {
    p.rect(352, y, 92, 2, '#d89a416e')
    for (let i = 0; i < 4; i++) p.rect(322 + i * 8, y, 4, 2, '#c793545e')
  }
  for (const x of [379, 391, 403]) {
    for (let y = -7; y <= 7; y++) p.rect(x - Math.abs(y), 149 + y, 5, 1, '#ffc26898')
  }
  for (let i = 0; i < 80; i++) p.rect(320 + rnd(106), 123 + rnd(55), 1 + rnd(4), 1, '#1521348a')
  for (const x of [80, 104, 320, 344]) grate(p, x, 195, 24, 13)
  grate(p, 154, 73, 16, 19)
  grate(p, 278, 73, 16, 19)

  p.shade(0, 69, WIDTH, 53, '#060b17eb', '#040e1c00')
  p.shade(0, 196, WIDTH, 45, '#05091b00', '#040a16f5')
  p.glow(0, 154, 95, 200, '#000012f0')
  p.glow(455, 149, 92, 200, '#020b17fa')
  p.glow(186, 110, 103, 154, '#268eed1f')
  p.glow(322, 105, 82, 124, '#1689ba23')
  p.glow(270, 177, 191, 85, '#28236325')
  p.glow(91, 184, 57, 36, '#608bb941')
  windowLight(p, 204)
  windowLight(p, 262)

  // Points of contact stay darker than the surrounding spill.
  p.glow(245, 148, 69, 25, '#000510de')
  p.rect(222, 142, 54, 14, '#060f1fc0')
  p.glow(247, 136, 65, 44, '#fc86213d')
  p.glow(91, 86, 102, 37, '#060c19fc')
  p.glow(344, 80, 85, 33, '#030913f0')
  p.glow(91, 87, 45, 35, '#09d4ea26')
  p.glow(431, 151, 82, 33, '#030714cc')
  cable(p)
}
