import { HEIGHT, WIDTH } from '../layout.ts'
import { grate, stripes } from './deck.ts'
import { strip, type SetPiece } from './film.ts'
import { crate, dropWire, pipe } from './industry.ts'
import { INK, Pixels, randomSequence } from './pixels.ts'
import { amber, cable, clear, held, nameplate, readout } from './signal.ts'
import { casing, floor, rail } from './walkway.ts'

function stacks(p: Pixels) {
  const rand = randomSequence(711)
  p.shade(0, 0, WIDTH, 91, '#130f1b', '#4c3437')
  for (let x = -8; x < WIDTH; x += 71) {
    p.panel(x, 7, 70, 78, '#573536', '#95503a')
    for (const y of [9, 32, 55]) {
      p.rect(x + 3, y, 64, 22, '#1d1721')
      p.rect(x + 3, y + 22, 64, 1, '#d27b44')
      for (let u = x + 4; u < x + 60;) {
        const w = 4 + rand(5), h = 11 + rand(10)
        p.rect(u, y + 21 - h, w, h, ['#8e543c', '#355251', '#633338', '#725144', '#c47740'][rand(5)]!)
        p.rect(u, y + 21 - h, w, 1, '#fbb05b64')
        p.rect(u + 1, y + 24 - h, w - 2, 4, '#e8cd888b')
        p.rect(u + 1, y + 18, w - 1, 1, '#110d1c9f')
        u += w + 1
      }
    }
    p.rect(x + 1, 5, 2, 72, '#bf6944')
    p.panel(x, 78, 74, 8, '#643f38', '#d08c50')
    p.glow(x, 51, 37, 65, '#100f1b9b')
  }
  p.shade(0, 0, WIDTH, 87, '#0a0a1bcf', '#06061743')
  pipe(p, 0, 4, WIDTH, true)
  for (const x of [69, 186, 390]) dropWire(p, x, 2, 107, 15)
  for (const x of [49, 216, 428]) {
    p.rect(x, 0, 2, 19, INK)
    p.panel(x - 5, 16, 12, 9, '#734438', '#ffbc6b')
    for (let i = 0; i < 9; i++) {
      p.rect(x - 6 - i, 22 + i, 14 + 2 * i, 1, i < 7 ? '#794130' : '#ffb852')
      p.rect(x - 3 - i, 22 + i, 2, 1, '#ffbb6955')
    }
    p.oval(x + 1, 31, 7, 3, '#ffef9a')
    p.glow(x, 33, 26, 22, '#ffac3fc6')
    p.glow(x, 56, 54, 77, '#ff8e2b82')
    for (let j = 0; j < 96; j++) p.rect(x - 10 - (j >> 1), j + 32, 22 + j, 1, '#ffaf4f0f')
  }
}

// A pinned paper strip beside the loaded tape. Its torn edge and the
// illuminated issue number make this clue distinct from the printer itself.
function ticket(p: Pixels) {
  p.glow(142, 95, 67, 26, '#02081adb')
  p.panel(101, 37, 86, 69, '#573329', '#e59d52')
  p.panel(104, 41, 80, 51, '#754433', '#b57048')
  p.rect(109, 46, 41, 41, '#3b2225')
  p.rect(110, 44, 36, 40, '#e7bb78')
  p.rect(112, 44, 33, 37, '#ffe1a1')
  for (let x = 110; x < 144; x += 4) p.rect(x, 83, 2, 2, '#44272a')
  p.label(116, 51, 'RELIEF', '#69402b')
  p.rect(116, 59, 23, 1, '#9b6541')
  p.label(120, 63, '17', '#8c4130', 2)
  p.oval(127, 46, 2, 2, '#aa402f')
  for (const y of [49, 66]) {
    p.rect(155, y, 23, 14, '#c69365')
    p.rect(156, y + 1, 22, 10, '#dca568')
    for (let j = 0; j < 3; j++) p.rect(158, y + 3 + j * 2, 8 + j * 3, 1, '#94614a')
    p.oval(166, y + 1, 1, 1, INK)
  }
  p.glow(127, 66, 46, 43, '#ffbe454b')
  grate(p, 105, 92, 78, 10)
}

function press(p: Pixels) {
  p.panel(237, 14, 149, 89, '#3d3740', '#b78050')
  p.panel(240, 19, 143, 61, '#191b29', '#232732')
  p.panel(246, 22, 131, 52, '#4c3736', '#ba7946')
  for (const x of [241, 375]) {
    p.rect(x, 24, 6, 63, '#96613b')
    p.rect(x + 1, 26, 2, 57, '#d69c69')
    p.panel(x - 1, 74, 9, 24, '#5e4244', '#bc7749')
  }
  p.rect(270, 23, 84, 4, '#e8b575')
  p.rect(276, 29, 65, 36, '#e4ba72')
  p.rect(276, 29, 65, 33, '#201e27')
  p.panel(278, 54, 66, 14, '#a2784f', '#ffd683')
  p.rect(283, 59, 54, 5, '#261e29')
  p.panel(244, 71, 133, 30, '#513f3f', '#996e53')
  p.panel(250, 75, 123, 22, '#1d1b28')
  grate(p, 250, 79, 21, 13)
  p.label(355, 79, 'SIG', amber)
  p.glow(310, 74, 95, 45, '#ffa44124')
  stripes(p, 256, 98, 104)
}

function spool(x: number) {
  return strip(x, 20, 49, 49, 8, (p, f) => {
    for (const [r, tint] of [[24, INK], [23, '#e7c48d'], [22, '#966d50'],
      [21, '#2b242b'], [19, '#765545'], [16, '#c28c54']] as const) p.oval(24, 24, r, r, tint)
    for (let i = 0; i < 6; i++) {
      const a = Math.PI * (i / 3 + f / 24)
      const u = 24 + Math.cos(a) * 11, v = 24 + Math.sin(a) * 11
      p.oval(u, v + 1, 4, 4, '#eab868')
      p.oval(u, v, 4, 4, '#2c202a')
      p.oval(u, v, 3, 2, '#151729')
    }
    p.oval(24, 24, 6, 6, INK)
    p.oval(24, 24, 4, 4, '#966656')
    p.oval(24, 24, 2, 2, '#f8bf78')
    p.glow(14, 5, 26, 28, '#ffd58444')
  }, (t, s) => Math.floor(t / (s.unlocked ? 80 : 270)) % 8)
}

export function recordsPress(): SetPiece {
  const p = new Pixels(WIDTH, HEIGHT)
  floor(p, 7)
  stacks(p)
  casing(p, 7)
  nameplate(p, 74, 8, '07  RECORDS', '#ffe0ab')
  cable(p, [[315, 104], [315, 151]], '#b9744d')
  ticket(p)
  press(p)
  for (const x of [410, 441]) {
    crate(p, x, 64, 33, 34)
    crate(p, x - 1, 91, 36, 34)
    p.rect(x + 6, 106, 20, 10, '#ba8f5d')
    p.label(x + 8, 108, 'TAPE', '#3e2d32')
  }
  for (const x of [212, 247]) crate(p, x, 193, 36, 41)
  for (const x of [79, 126, 310, 356]) grate(p, x, 216, 40, 10)
  rail(p, 7)
  const reel = spool(246)
  const spindle = strip(297, 29, 27, 24, 4, (q, i) => {
    q.rect(1, 1, 25, 22, '#f9db91')
    q.label(10, 7, 'ABCD'[i]!, '#602e2f', 2)
    q.glow(13, 11, 14, 14, '#ffbe6655')
  }, (_, s) => s.reel - 1)
  return { ground: p.canvas, strips: [
    reel, { ...reel, x: 327 }, spindle,
    readout(272, 79, [['UNCHECKED', amber], ['HELD', held], ['RELEASED', clear]],
      (_, s) => s.unlocked ? 2 : Number(s.verified)),
  ] }
}
