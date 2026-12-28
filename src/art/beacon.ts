import { HEIGHT, WIDTH } from '../layout.ts'
import { grate, stripes } from './deck.ts'
import { strip, type SetPiece } from './film.ts'
import { crate, dropWire, pipe } from './industry.ts'
import { INK, Pixels, randomSequence, type Point } from './pixels.ts'
import { shore, waves } from './shore.ts'
import { casing, floor, rail } from './walkway.ts'

function tower(p: Pixels) {
  const rand = randomSequence(112)
  p.glow(302, 125, 156, 91, '#ffb45690')
  for (let i = 0; i < 124; i++) {
    const x = 224 + rand(144), y = 110 + rand(94)
    p.rect(x, y, 3 + rand(14), 1, '#ffbb6b20')
  }
  // Long shadows from the iron stanchions.
  for (const x of [31, 95, 209, 384, 450]) {
    for (let j = 0; j < 120; j++) {
      const offset = j * (x - 309) / 254
      p.rect(x + offset - 8, 110 + j, 20, 1, '#170d2444')
    }
  }
  shore(p, true)
  for (const x of [31, 95, 209, 384, 450]) {
    p.panel(x - 6, -2, 13, 104, '#382e44', '#ae785b')
    p.rect(x - 3, 6, 4, 94, '#171c30')
    p.rect(x + (x < 309 ? 5 : -5), 11, 1, 83, '#fbba72')
    p.panel(x - 10, 80, 21, 26, '#564054', '#b37658')
    p.panel(x - 11, 8, 23, 13, '#453747', '#a47358')
    for (const sign of [-1, 1]) {
      const arch = [[x, 38], [x + 8 * sign, 21], [x + 25 * sign, 10]] as const
      p.line(arch, '#211b33', 4)
      p.line(arch, '#9e614e')
    }
  }
  p.panel(0, 94, WIDTH, 17, '#594155', '#e1a06a')
  pipe(p, 0, 103, WIDTH, true)
  p.rect(0, 96, WIDTH, 2, '#efb072')
  for (const x of [39, 94, 199, 295, 387, 457]) {
    p.panel(x - 8, 92, 18, 21, '#493d46', '#d29470')
    p.rect(x - 4, 97, 10, 2, '#ffc776')
  }
  p.panel(0, -11, WIDTH, 25, '#312536', '#8e5250')
  p.rect(0, 10, WIDTH, 2, '#cf9266')
  pipe(p, 0, 1, WIDTH, true)
  for (const x of [9, 71, 194, 305, 427]) p.panel(x, -4, 12, 21, '#352a3e', '#79575e')
  dropWire(p, 209, 11, 182, 17, '#2c2235')
  for (let j = 0; j <= 9; j++) {
    const t = (j + 1) / 11, x = 209 + Math.round(t * 182), y = 12 + Math.round(68 * t * (1 - t))
    const color = ['#9c3843', '#e6b35c', '#4a5679'][j % 3]!
    for (let i = 0; i < 7; i++) p.rect(x - 5 + Math.floor(i / 2), y + i, 9 - i, 1, color)
    p.rect(x - 3, y + 1, 5, 1, '#f9dcb05f')
  }
  p.panel(405, 20, 76, 17, '#472e3e', '#955d4d')
  p.label(414, 26, '05   BEACON', '#ffcc87')
  p.shade(0, 0, WIDTH, 18, '#120e2198', '#13091900')
}

function compass(p: Pixels) {
  const x = 249, y = 165
  for (let i = 0; i < 160; i++) {
    const a = Math.PI * i / 80
    p.rect(x + Math.cos(a) * 45, y + Math.sin(a) * 32, 2, 1, '#faaf6089')
    if (i % 4 === 0) {
      p.line([[x + Math.round(Math.cos(a) * 41), y + Math.round(Math.sin(a) * 29)],
        [x + Math.round(Math.cos(a) * 44), y + Math.round(Math.sin(a) * 31)]], '#f7c78465')
    }
  }
  for (const sign of [-1, 1]) {
    for (let j = 0; j < 26; j++) {
      const span = 1 + Math.round((26 - j) / 3)
      p.rect(x, y + j * sign, span * sign, 1, '#ffcf8370')
      p.rect(x, y + j * sign, -span * sign, 1, '#44233782')
      p.rect(x + j * sign, y, 1, span * sign, '#421d3182')
      p.rect(x + j * sign, y, 1, -span * sign, '#ffcb7c8c')
    }
  }
  p.oval(x, y, 5, 4, '#5f3641')
  p.oval(x, y, 3, 2, '#ebaa6288')
  p.label(x - 1, y - 40, 'N', '#ffde95bb')
}

function lantern(p: Pixels) {
  p.glow(163, 130, 81, 34, '#0a0819ed')
  p.oval(163, 116, 45, 17, INK)
  p.oval(163, 113, 43, 17, '#704036')
  p.oval(163, 111, 43, 17, '#c48040')
  p.oval(163, 110, 41, 16, '#53313b')
  p.panel(126, 79, 75, 35, '#63393b', '#dc9a52')
  for (let x = 131; x < 198; x += 6) {
    p.rect(x, 88, 4, 20, '#281e31')
    p.rect(x, 99, 1, 10, '#b37b50')
  }
  p.oval(163, 94, 38, 10, INK)
  p.oval(163, 92, 37, 10, '#d8954e')
  p.oval(163, 90, 35, 9, '#684041')
  p.rect(132, 42, 63, 51, '#10152a')
  // Concentric rings of glass, held by a brass cradle.
  for (let r = 28; r > 0; r--) {
    const color = ['#876452', '#384857', '#2f3c50', '#474e59', '#ae8d6b'][r % 5]!
    p.oval(163, 66, r, Math.max(1, Math.round(r * 0.9)), color)
  }
  p.oval(163, 66, 8, 7, '#141930')
  p.oval(163, 66, 5, 5, '#635066')
  for (let y = 42; y < 93; y += 6) p.rect(133, y, 61, 1, '#ffc56a4a')
  for (const x of [128, 192]) {
    p.panel(x, 37, 7, 61, '#bc723b', '#e1a75b')
    p.rect(x + 1, 42, 2, 48, '#ffcd72')
    for (const y of [46, 82]) p.panel(x - 1, y, 9, 6, '#7d5135', '#d99454')
  }
  p.oval(163, 40, 38, 8, '#261c32')
  p.oval(163, 38, 37, 8, '#794139')
  p.oval(163, 37, 36, 6, '#e39746')
  p.oval(163, 35, 30, 6, '#6d4238')
  p.rect(139, 36, 48, 2, '#d88547')
  p.panel(134, 105, 59, 18, '#2c2833', '#9c704e')
  p.label(140, 111, 'V2', '#ffcf94')
  p.glow(121, 85, 42, 68, '#ffc47320')
}

function beam() {
  const lens = new Pixels(118, 81)
  lens.glow(56, 40, 57, 42, '#ff9033d9')
  lens.glow(56, 40, 39, 33, '#fff55cba')
  for (let r = 23; r > 7; r -= 5) {
    lens.oval(56, 40, r, r - 1, '#fff7a169')
    lens.oval(56, 40, r - 2, r - 3, '#fc9f212b')
  }
  lens.oval(56, 40, 9, 9, '#fffdea')
  lens.rect(21, 39, 97, 1, '#fff9c3c2')
  return strip(107, 26, 365, 81, 16, (q, i) => {
    if (!i) return
    const a = (i - 1) * 2 * Math.PI / 15
    const spread = 0.085 + 0.018 * Math.cos(a)
    const cast = q.ctx.createLinearGradient(55, 40, 360, 40)
    cast.addColorStop(0, '#fffdd6ea')
    cast.addColorStop(0.48, '#ffe19999')
    cast.addColorStop(1, '#ffefa300')
    // Draw each band with one paint, keeping all edges on pixel boundaries.
    const slope = Math.sin(a) * 0.06
    for (const band of [0, -1, 1]) {
      q.ctx.fillStyle = band === 0 ? cast : band < 0 ? '#ffefbb49' : '#ffebbe3e'
      for (let x = 56; x < 358; x++) {
        const y = Math.round(40 + (x - 56) * slope)
        const r = Math.round(5 + (x - 56) * spread)
        q.ctx.fillRect(x, band <= 0 ? y - r : y + r, 1, band ? 1 : 2 * r)
      }
    }
    q.ctx.drawImage(lens.canvas, 0, 0)
  }, (t, state) => state.unlocked ? 1 + Math.floor(t / 200) % 15 : 0)
}

function ferry() {
  return strip(216, 50, 162, 45, 16, (p, i) => {
    const y = 35 + Math.round(1.3 * Math.sin(i * Math.PI / 8))
    const x = 80 + Math.round(3 * Math.cos(i * Math.PI / 8))
    for (let j = 0; j < 11; j++) {
      p.rect(x + 49 + j * 3, y - 3 + (j + i) % 3, 6, 1, '#ffe9aa91')
    }
    for (let j = 0; j < 8; j++) {
      p.rect(x - 5 + j, y - 9 + j, 62 - j * 2, 1, j < 5 ? '#292437' : '#85383c')
    }
    p.rect(x, y - 10, 54, 2, '#db8057')
    p.rect(x + 5, y - 14, 43, 5, '#543446')
    p.rect(x + 17, y - 20, 19, 8, '#3a3044')
    p.rect(x + 15, y - 22, 22, 3, '#231f36')
    p.rect(x + 38, y - 22, 6, 9, '#68353e')
    p.rect(x + 38, y - 22, 6, 3, '#302236')
    p.rect(x + 23, y - 31, 2, 10, '#28263d')
    p.rect(x + 20, y - 27, 9, 1, '#28263d')
    p.rect(x + 24, y - 30, 8, 3, '#a74140')
    for (let j = 0; j < 4; j++) p.rect(x + 18 + j * 4, y - 18, 3, 2, '#ffcf75')
    for (let j = 0; j < 8; j++) p.rect(x + 9 + j * 5, y - 12, 2, 1, '#ffe68d')
    p.glow(x + 17, y - 17, 11, 7, '#ffa53669')
    p.rect(x - 4, y - 8, 2, 1, '#ffe4a4')
    for (let j = 0; j < 14; j++) p.rect(x + (i + j * 3) % 42, y + j % 6, 7, 1, '#3625406f')
  }, t => Math.floor(t / 180) % 16)
}

function gulls() {
  return strip(223, 32, 65, 26, 12, (p, i) => {
    for (const [x, y] of [[5, 14], [22, 7], [36, 12], [49, 6]] as Point[]) {
      const t = i * Math.PI / 6 + x
      const spread = Math.round(2 * Math.cos(t))
      const u = x + Math.round(4 * Math.sin(i * Math.PI / 6)), v = y + Math.round(Math.sin(t))
      p.line([[u - 3, v - spread], [u, v], [u + 3, v - spread]], '#3e2545')
    }
  }, t => Math.floor(t / 165) % 12)
}

export function lightTower(): SetPiece {
  const p = new Pixels(WIDTH, HEIGHT)
  floor(p, 5)
  compass(p)
  tower(p)
  casing(p, 5)
  for (const x of [95, 123]) crate(p, x, 199, 31, 32)
  stripes(p, 127, 205, 24)
  crate(p, 420, 96, 32, 40)
  crate(p, 442, 102, 32, 36)
  grate(p, 445, 107, 26, 10)
  p.panel(413, 195, 37, 23, '#483442', '#886755')
  for (let x = 418; x < 447; x += 4) p.rect(x, 198, 2, 16, '#120d21')
  lantern(p)
  rail(p, 5)
  const bench = strip(152, 108, 39, 12, 4, (q, i) => {
    const color = ['#e6ad6f', '#ff6d59', '#6effbc', '#ffda75'][i]!
    q.label(4, 3, ['EMPTY', 'FAIL', 'PASS', 'STAGED'][i]!, color)
    q.rect(31, 3, 5, 5, color)
    q.glow(32, 5, 7, 6, color + '61')
  }, (_, state) => state.trial === 'passed' ? 2 : state.trial === 'failed' ? 1 : state.staged ? 3 : 0)
  return { ground: p.canvas, strips: [waves(true), ferry(), gulls(), beam(), bench] }
}
