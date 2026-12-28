import { HEIGHT, WIDTH } from '../layout.ts'
import { grate, stripes } from './deck.ts'
import { strip, type SetPiece } from './film.ts'
import { crate, dropWire, lamp, pipe } from './industry.ts'
import { INK, Pixels, randomSequence } from './pixels.ts'
import { shore, waves } from './shore.ts'
import { casing, floor, rail } from './walkway.ts'

function windows(p: Pixels) {
  // Broken moonlight on the wet floor, cast through the three broad panes.
  const random = randomSequence(998)
  for (const x of [46, 136, 271, 365]) {
    const w = x === 136 ? 112 : 66
    for (let i = 0; i < 102; i++) {
      const offset = Math.floor(i / 2)
      const alpha = (28 - Math.floor(i / 4)).toString(16).padStart(2, '0')
      p.rect(x + offset, 104 + i, w, 1, '#6ad7ff' + alpha)
      if (i % 3) p.rect(x + offset + random(w - 12), 104 + i, 6 + random(17), 1, '#9ce8f119')
    }
  }
  p.glow(208, 115, 134, 87, '#54d5fa47')
  shore(p, false)
  p.rect(0, 0, WIDTH, 93, '#1352801f')
  for (const x of [62, 70, 157, 169, 313, 319, 342, 402]) {
    p.line([[x, 0], [x - 46, 93]], '#9eeaff15', x === 157 ? 8 : 2)
  }
  for (const x of [8, 113, 258, 383, 468]) {
    p.panel(x, 0, 11, 98, '#263e59', '#6391ac')
    p.rect(x + 1, 17, 1, 75, '#8bbad0')
    p.rect(x + 6, 14, 2, 81, '#101f38')
    p.panel(x - 2, 78, 15, 19, '#2c4353', '#6995ac')
    p.line([[x - 19, 9], [x + 1, 28], [x + 9, 28], [x + 28, 9]], INK, 3)
    p.line([[x - 19, 8], [x + 1, 27], [x + 9, 27], [x + 28, 8]], '#314a60')
  }
  p.panel(0, 92, WIDTH, 14, '#1a2d44', '#54788b')
  p.rect(0, 94, WIDTH, 2, '#41627a')
  pipe(p, 0, 98, WIDTH)
  for (const x of [61, 164, 350, 413]) lamp(p, x, 99, 36)
  for (const x of [15, 128, 265, 384]) {
    p.panel(x, -8, 128, 19, '#1e374f', '#587791')
    p.rect(x + 3, 7, 115, 2, '#131f33')
  }
  pipe(p, 0, 0, WIDTH)
  for (const x of [0, 30, 258, 371]) {
    dropWire(p, x, 5, 115, 16)
    dropWire(p, x + 5, 6, 107, 13, '#123450')
  }
  p.shade(0, 0, WIDTH, 21, '#01061693', '#030b1a00')
}

function receiver(p: Pixels) {
  const cable = [[282, 117], [264, 117], [246, 135], [181, 135], [152, 164], [132, 164]] as const
  p.line(cable, '#06141f96', 5)
  p.line(cable, '#0a1a2b', 4)
  p.line(cable, '#327983', 3)
  p.line(cable, '#6bc0bb')
  for (const x of [196, 226]) p.panel(x, 132, 4, 10, '#617181', '#80a2ab')
  p.glow(319, 119, 87, 29, '#020819fa')
  p.panel(277, 83, 84, 42, '#22344a', '#617b8b')
  p.panel(280, 78, 78, 24, '#3a5869', '#9cb9c0')
  p.panel(281, 102, 76, 20, '#162c3c')
  grate(p, 284, 104, 27, 16)
  for (const x of [280, 349]) {
    p.panel(x, 79, 10, 22, '#293a4d')
    for (let y = 82; y <= 96; y += 4) p.rect(x + 3, y, 4, 2, y === 82 ? '#d8af71' : '#080f26')
  }
  for (const [r, color] of [[29, INK], [28, '#64838e'], [26, '#182d43'], [24, '#2b5460'], [23, INK]] as const) {
    p.oval(319, 84, r, r, color)
  }
  p.glow(319, 86, 54, 45, '#1cc5c845')
  p.panel(312, 109, 21, 12, '#475560', '#adc0b1')
  p.label(315, 112, 'B-42', '#ffe69c')
  for (const x of [282, 350]) p.rect(x, 123, 7, 3, '#081324')
  p.glow(318, 130, 51, 21, '#2bffc235')
}

function scope() {
  return strip(298, 63, 43, 43, 20, (p, i) => {
    p.oval(21, 21, 21, 21, '#082732')
    for (const r of [8, 15, 20]) {
      p.oval(21, 21, r, r, '#246367')
      p.oval(21, 21, r - 1, r - 1, '#0c333b')
    }
    p.rect(1, 21, 41, 1, '#26626c')
    p.rect(21, 1, 1, 41, '#26626c')
    for (let j = 0; j <= 10; j++) {
      const angle = i * Math.PI / 10 - (10 - j) / 13
      const end = [Math.round(21 + 19 * Math.cos(angle)), Math.round(21 + 19 * Math.sin(angle))] as const
      p.line([[21, 21], end], j === 10 ? '#82ffe0' : '#24edac3a')
    }
    for (const [x, y] of [[32, 20], [22, 13], [10, 29]] as const) {
      p.rect(x, y, 2, 2, '#a5ffdd')
      p.glow(x + 1, y, 6, 6, '#66ffc7a0')
    }
    p.rect(20, 20, 3, 3, '#ecffb8')
  }, t => Math.floor(t / 120) % 20)
}

function showers() {
  return strip(125, 12, 131, 78, 10, (p, frame) => {
    const random = randomSequence(42)
    for (let i = 0; i < 41; i++) {
      const x = (random(131) + 131 - frame * 2) % 131
      const y = (random(78) + frame * 8) % 78
      p.line([[x, y], [x - 1, y + 3]], i % 3 ? '#aff4ff54' : '#dafff291')
    }
  }, t => Math.floor(t / 90) % 10)
}

export function tideOffice(): SetPiece {
  const p = new Pixels(WIDTH, HEIGHT)
  floor(p, 2)
  windows(p)
  casing(p, 2)
  for (const x of [53, 224, 273]) grate(p, x, 208, 42, 13)
  crate(p, 22, 92, 36, 43)
  grate(p, 26, 96, 28, 9)
  crate(p, 365, 199, 33, 34)
  crate(p, 395, 190, 29, 43)
  stripes(p, 397, 195, 24)
  p.panel(25, 15, 72, 17, '#173146', '#658197')
  p.label(29, 21, '02   TIDE OFFICE', '#99ccd8')
  receiver(p)
  rail(p, 2)
  const feed = strip(332, 103, 27, 20, 2, (q, i) => {
    const color = i ? '#6fffdc' : '#ff8665'
    q.panel(2, 3, 23, 14, '#08161c')
    q.label(6, 7, i ? 'LIVE' : 'HOLD', color)
    q.glow(14, 10, 13, 10, color + '45')
  }, (_, state) => Number(state.unlocked))
  return { ground: p.canvas, strips: [waves(false), showers(), scope(), feed] }
}
