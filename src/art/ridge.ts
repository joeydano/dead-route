import { HEIGHT, WIDTH } from '../layout.ts'
import { grate, stripes } from './deck.ts'
import { strip, type SetPiece } from './film.ts'
import { crate, dropWire, pipe } from './industry.ts'
import { INK, Pixels, randomSequence } from './pixels.ts'
import { amber, cable, clear, held, nameplate, pilot, readout } from './signal.ts'
import { casing, floor, rail } from './walkway.ts'

function night(p: Pixels) {
  const rand = randomSequence(817)
  p.shade(0, 0, WIDTH, 78, '#090e34', '#5269b4')
  p.shade(0, 78, WIDTH, 31, '#5269b4', '#ef9091')
  // Reuse one column of light per curtain. Only the height and opacity
  // change across the sky. This avoids creating 1,984 separate gradients.
  p.ctx.save()
  for (let i = 0; i < 2; i++) {
    const tint = i ? '#4efadd' : '#9175f8'
    const column = new Pixels(1, 43)
    column.shade(0, 0, 1, 35, tint + '00', tint)
    column.shade(0, 35, 1, 8, tint, tint + '00')
    for (let x = 0; x < WIDTH; x++) {
      const y = 34 + 14 * i + Math.round(Math.sin(x / 39 + i) * 12 + Math.sin(x / 19) * 6)
      p.ctx.globalAlpha = Math.round(50 + 24 * Math.sin(x / 24 + i) + rand(27)) / 255
      p.ctx.drawImage(column.canvas, x, y - 34)
      p.rect(x, y, 1, 1 + rand(2), tint)
    }
  }
  p.ctx.restore()
  for (let n = 0; n < 290; n++) {
    const x = rand(WIDTH), y = rand(74)
    p.rect(x, y, 1, 1, n % 4 ? '#e4e7ff88' : '#f4f9ff')
    if (n % 25 === 0) {
      p.glow(x, y, 6, 6, '#b7a5ff9d')
      p.rect(x - 2, y, 5, 1, '#d1eeffb0')
      p.rect(x, y - 2, 1, 5, '#d1eeffb0')
    }
  }
  p.glow(209, 42, 45, 45, '#caf9ff8f')
  // Paint just the lit crescent, leaving the sky visible through the rest.
  for (let y = -12; y <= 12; y++) {
    for (let x = -12; x <= 12; x++) {
      if (x * x + y * y <= 144 && (x - 6) ** 2 + (y + 5) ** 2 > 144) {
        p.rect(209 + x, 42 + y, 1, 1, '#dcfffd')
      }
    }
  }
  for (let i = 0; i < 18; i++) {
    const x = rand(WIDTH), y = 48 + rand(36)
    p.rect(x, y, 18 + rand(63), rand(2) + 1, '#d4adf344')
  }
  for (const layer of [0, 1, 2]) {
    const shade = ['#474a8c', '#222958', '#121c3c'][layer]!
    let hill = 0
    for (let x = 0; x < WIDTH; x++) {
      hill = Math.min(5, Math.max(-5, hill + rand(3) - 1))
      const y = Math.round(68 + layer * 13 + Math.sin(x / 26 + layer * 3) * 9 + Math.cos(x / 11) * 4 + hill)
      p.rect(x, y, 1, 112 - y, shade)
      p.rect(x, y, 1, 1 + rand(2), layer === 0 ? '#b4aded' : '#746fb3')
      if (layer > 0 && rand(7) === 1) {
        p.rect(x, y + 3, 2, 1, rand(3) ? '#efb895' : '#91caff')
      }
    }
  }
  p.glow(177, 77, 79, 28, '#cf84f139')
  for (const x of [39, 128, 414, 453]) {
    const h = x === 414 ? 79 : 42 + rand(20)
    p.line([[x - 7, 100], [x, 103 - h], [x + 7, 100]], '#111629', 2)
    for (let i = 0; i < h - 14; i += 10) {
      const w = 1 + Math.floor(i * 7 / h)
      p.line([[x - w, 103 - h + i], [x + w, 113 - h + i]], '#111629')
      p.line([[x + w, 103 - h + i], [x - w, 113 - h + i]], '#111629')
    }
    p.rect(x, 92 - h, 1, 16, '#111629')
    p.rect(x - 1, 92 - h, 3, 2, '#ff8366')
    p.glow(x, 92 - h, 8, 9, '#ff4e7ac2')
  }
  dropWire(p, 39, 63, 90, 22, '#141633')
  dropWire(p, 129, 63, 166, 25, '#151836')
  p.panel(0, 91, WIDTH, 17, '#303555', '#8279a6')
  pipe(p, 0, 98, WIDTH)
  for (let x = 9; x < WIDTH; x += 43) {
    p.panel(x, 87, 13, 22, '#262d47', '#7471a8')
    p.rect(x + 3, 90, 6, 2, '#a398ff')
    p.glow(x + 5, 90, 12, 9, '#7bdfff5e')
  }
}

function dish(p: Pixels) {
  p.glow(328, 113, 76, 26, '#060819df')
  p.panel(284, 97, 93, 26, '#2e3252', '#726e97')
  p.panel(292, 91, 77, 14, '#52557d', '#a9add7')
  stripes(p, 296, 98, 72, '#b17b69')
  for (const x of [296, 344]) grate(p, x, 106, 22, 12)
  p.line([[304, 92], [325, 56], [353, 91]], INK, 8)
  p.line([[305, 92], [326, 56], [354, 91]], '#62638c', 4)
  p.panel(318, 58, 22, 36, '#343e6a', '#919bcd')
  p.oval(329, 73, 12, 12, INK)
  p.oval(329, 73, 10, 10, '#636a94')
  p.oval(329, 73, 7, 7, '#343659')
  p.oval(329, 73, 3, 3, '#bfc7d8')
  // Project the far rim, ribbed bowl and receiver struts onto the pixel grid.
  for (let i = -45; i <= 45; i++) {
    const u = i / 45, depth = Math.sqrt(1 - u * u)
    const x = 311 + i, y = 50 - Math.round(i * .53)
    const lip = Math.round(12 * depth), belly = Math.round(24 * depth)
    p.rect(x, y - lip - 2, 1, lip + belly + 5, INK)
    p.rect(x, y + lip, 1, belly - lip + 1, '#676f9e')
    p.rect(x, y + lip, 1, Math.ceil((belly - lip) / 2), '#929dc3')
    p.rect(x, y - lip - 1, 1, lip * 2 + 3, '#d7e5fa')
    p.rect(x, y - lip + 1, 1, lip * 2, '#6e83b6')
    p.rect(x, y - lip + 1, 1, lip, '#49578b')
    p.rect(x, y + lip + 1, 1, 2, '#e6e2ff')
  }
  for (let n = -4; n <= 4; n++) {
    const x = 311 + 10 * n, y = 50 - 5 * n + Math.round(Math.sqrt(1 - (n / 4.5) ** 2) * 12)
    p.line([[x, y + 1], [324 + n * 4, 71 - n * 2]], '#24294e', 2)
    p.line([[x, y + 1], [324 + n * 4, 70 - n * 2]], '#a2acd4')
  }
  for (const [x, y] of [[270, 70], [316, 59], [351, 30]] as const) {
    p.line([[x, y], [286, 14]], '#1a1d3e', 3)
    p.line([[x, y], [286, 14]], '#c1d6ff')
  }
  p.panel(280, 9, 14, 12, '#555e85', '#e5e2ff')
  p.rect(282, 11, 8, 3, '#58ead8')
  p.glow(287, 12, 19, 16, '#74ffdd71')
}

function radio(p: Pixels) {
  p.glow(103, 111, 79, 29, '#010617dd')
  p.panel(57, 57, 94, 68, '#323856', '#a7a5cc')
  p.panel(60, 59, 88, 62, '#151d36', '#565580')
  p.rect(52, 56, 104, 4, INK)
  p.rect(54, 56, 100, 2, '#9198bf')
  p.panel(64, 64, 80, 31, '#344663', '#495885')
  for (const x of [69, 134]) {
    for (let j = 0; j < 6; j++) p.rect(x, 68 + 4 * j, 7, 2, '#0a1728')
    p.oval(x + 3, 105, 6, 6, '#020824')
    p.oval(x + 3, 105, 4, 4, '#638094')
    p.line([[x + 3, 104], [x + 6, 102]], '#ccd5ea')
  }
  p.label(84, 96, 'HOST  USER', '#d4daed')
  p.rect(58, 23, 2, 35, '#11162b')
  for (const y of [25, 31, 37]) p.rect(49, y, 20, 1, '#0e192e')
  p.glow(104, 74, 44, 20, '#33e6de3a')
}

export function mastRidge(): SetPiece {
  const p = new Pixels(WIDTH, HEIGHT)
  floor(p, 8)
  p.ctx.save()
  p.ctx.beginPath()
  p.ctx.rect(0, 0, WIDTH, 109)
  p.ctx.clip()
  night(p)
  p.ctx.restore()
  casing(p, 8)
  cable(p, [[121, 119], [138, 136], [203, 136], [230, 163], [252, 163]], '#756fba')
  cable(p, [[268, 166], [312, 122], [329, 122]], '#7096b5')
  dish(p)
  radio(p)
  crate(p, 24, 192, 37, 42)
  for (const x of [341, 382]) {
    crate(p, x, 188, 42, 45)
    grate(p, x + 5, 192, 31, 9)
    p.rect(x + 12, 207, 17, 6, '#b77554')
  }
  for (const x of [162, 209, 256]) grate(p, x, 204, 41, 15)
  nameplate(p, 16, 8, '08  MAST RIDGE', '#c7ceff')
  rail(p, 8)
  const trace = strip(76, 66, 57, 26, 14, (q, i) => {
    q.panel(0, 0, 57, 26, '#092030')
    for (let x = 2; x < 55; x++) {
      const peak = Math.sin((x - 2 * i) * Math.PI / 14) * Math.sin(x / 5)
      const h = Math.round(Math.abs(peak) * 8)
      q.rect(x, 12 - h, 1, 2 * h + 1, '#259089')
      q.rect(x, 12 - h, 1, 1, '#94ffe2')
    }
    q.glow(29, 12, 26, 12, '#60ffea47')
  }, t => Math.floor(t / 97) % 14)
  const stars = strip(141, 7, 123, 46, 8, (q, i) => {
    for (const [x, y] of [[28, 19], [55, 10], [104, 36], [98, 14]] as const) {
      const r = Math.round(1 + Math.sin(i * Math.PI / 4 + x))
      q.rect(x - r, y, r * 2 + 1, 1, '#bcecff')
      q.rect(x, y - r, 1, r * 2 + 1, '#bcecff')
      q.glow(x, y, 3 + 2 * r, 3 + 2 * r, '#b4adffa8')
    }
  }, t => Math.floor(t / 220) % 8)
  return { ground: p.canvas, strips: [
    trace, stars,
    pilot(91, 109, (_, s) => s.trusted ? 1 : s.slip ? 2 : 0),
    pilot(114, 109, (_, s) => s.connected ? 1 : s.identity === 'none' ? 0 : 2),
    readout(318, 105, [['OFF', held], ['ID', amber], ['ON', clear]], (_, s) => s.connected ? 2 : Number(s.trusted)),
  ] }
}
