import { HEIGHT, WIDTH } from '../layout.ts'
import { grate, stripes } from './deck.ts'
import { strip, type SetPiece } from './film.ts'
import { crate, pipe } from './industry.ts'
import { INK, Pixels, randomSequence, type Point } from './pixels.ts'
import { cable, clear, held, nameplate, readout } from './signal.ts'
import { casing, floor, rail } from './walkway.ts'

function polar(x: number, y: number, a: number, r: number): Point {
  return [x + Math.round(Math.sin(a) * r), y - Math.round(Math.cos(a) * r)]
}

function dial(p: Pixels, x: number, y: number) {
  p.glow(x, y, 79, 93, '#6ccdff56')
  p.panel(x - 51, y + 18, 103, 36, '#464554', '#c39461')
  for (const u of [x - 46, x + 27]) {
    p.panel(u, y - 31, 18, 80, '#274257', '#b38856')
    p.rect(u + 5, y - 28, 8, 66, '#091728')
    p.rect(u + 7, y - 26, 3, 62, '#d89850')
    p.rect(u + 8, y - 25, 1, 59, '#ffdf8c')
    p.panel(u - 2, y + 33, 22, 11, '#965736', '#ffdb83')
  }
  for (const [r, c] of [[40, INK], [39, '#ffc974'], [38, '#945838'], [36, '#5b392a'],
    [35, '#ffe399'], [34, '#173445'], [31, '#28475b'], [29, '#112c3c'], [27, '#589fad'],
    [26, '#9dd6c8'], [24, '#ffeaaf'], [19, '#efd596'], [18, '#fce3ae']] as const) p.oval(x, y, r, r, c)
  for (let i = 0; i < 60; i++) {
    const a = i * Math.PI / 30
    p.line([polar(x, y, a, 26), polar(x, y, a, i % 5 === 0 ? 20 : 25)], '#373141', i % 5 ? 1 : 2)
    if (i % 5 === 0) p.oval(...polar(x, y, a, 32), 1, 1, '#ffffc7')
  }
  p.glow(x, y, 44, 42, '#ffef857c')
  p.line([[x - 14, y - 8], [x + 4, y + 2]], '#62372a', 3)
  p.line([[x + 13, y - 15], [x - 3, y + 3]], '#283345', 2)
  p.oval(x, y, 3, 3, INK)
  p.oval(x, y, 1, 1, '#fff3d5')
  p.panel(x - 23, y + 35, 47, 15, '#142532', '#e2aa5b')
  p.label(x - 15, y + 40, '15  JUNE', '#fff5bc')
}

function gears() {
  // The rim repeats every tooth. Keep the 16 distinct spoke positions,
  // but draw the concentric brass rings just once for both gears.
  const rim = new Pixels(63, 63)
  for (const [r, c] of [[26, INK], [25, '#e8a866'], [24, '#955435'], [22, '#ae7644'],
    [20, '#482f32'], [19, '#100f22']] as const) rim.oval(31, 31, r, r, c)
  const gear = strip(233, 25, 63, 63, 16, (p, i) => {
    for (let j = 0; j < 16; j++) {
      const a = (j + i / 8) * Math.PI / 8
      p.line([polar(28, 28, a, 21), polar(28, 28, a, 27)], INK, 7)
      p.line([polar(29, 29, a, 21), polar(29, 29, a, 27)], '#a66a41', 5)
      p.line([polar(30, 29, a, 22), polar(30, 29, a, 27)], '#edb967', 2)
    }
    p.ctx.drawImage(rim.canvas, 0, 0)
    for (let j = 0; j < 8; j++) {
      const a = (j + i / 16) * Math.PI / 4
      const spoke: Point[] = [[29, 29], polar(29, 29, a, 21)]
      p.line(spoke, '#936141', 5)
      p.line(spoke, '#f4b565')
    }
    p.oval(31, 31, 9, 9, INK)
    p.oval(31, 31, 7, 7, '#9e623e')
    p.oval(31, 31, 4, 4, '#583735')
    p.rect(29, 29, 4, 4, '#d89852')
  }, t => Math.floor(t / 200) % 16)
  // The eight spokes are symmetric at twice the tooth pitch.
  return [gear, { ...gear, x: 21, frame: (t: number) => 15 - Math.floor(t / 200) % 16 }]
}

function arcade(p: Pixels) {
  const rand = randomSequence(910)
  p.shade(0, 0, WIDTH, 91, '#0d1124', '#205569')
  for (let x = -4; x < WIDTH; x += 78) {
    p.oval(x + 40, 44, 36, 36, '#a17955')
    p.oval(x + 40, 44, 34, 34, INK)
    p.oval(x + 40, 44, 31, 31, '#22637d')
    p.shade(x + 9, 41, 63, 47, '#22637d', '#0b1c34')
    for (let i = 0; i < 45; i++) {
      const u = rand(53), v = rand(38)
      p.rect(x + 12 + u, 32 + v, 1, 1, '#85ecf984')
    }
    for (let j = 1; j < 6; j++) {
      const a = Math.PI * (j / 6 - .5)
      p.line([[x + 39, 44], polar(x + 39, 44, a, 31)], '#0a1d31', 2)
    }
    p.glow(x + 40, 44, 42, 52, '#58e5ff72')
    for (const u of [10, 25, 40, 55, 70]) p.rect(x + u - 1, 42, 3, 42, '#091428')
    p.rect(x + 6, 43, 67, 2, '#091428')
    p.panel(x - 1, 4, 10, 86, '#2e4e61', '#6093a1')
    p.panel(x - 3, 39, 15, 8, '#8a5837', '#ffca73')
  }
  pipe(p, 0, 0, WIDTH, true)
  p.panel(0, 82, WIDTH, 10, '#24394d', '#649baf')
}

export function clockGallery(): SetPiece {
  const p = new Pixels(WIDTH, HEIGHT)
  floor(p, 9)
  arcade(p)
  casing(p, 9)
  p.panel(99, 40, 128, 64, '#2c4353', '#87babc')
  p.panel(102, 44, 122, 49, '#142437', '#68534a')
  for (let i = 0; i < 4; i++) {
    const x = 105 + 30 * i
    p.panel(x, 47, 26, 42, '#20334b', '#588790')
    const label = ['NAME', 'DATE', 'USE', 'CHAIN'][i]!
    p.label(x + 13 - 2 * label.length, 78, label, '#b9dbe2')
  }
  nameplate(p, 123, 17, '09  CLOCK GALLERY', '#afebff')
  p.glow(169, 96, 66, 12, '#2bb9e84a')
  cable(p, [[177, 102], [177, 140]], '#69cee5')
  dial(p, 358, 57)
  p.glow(351, 121, 72, 27, '#ffc07622')
  for (const x of [91, 132, 263]) grate(p, x, 208, 33, 15)
  for (const y of [156, 191]) crate(p, 420, y, 54, 42)
  crate(p, 177, 194, 72, 39)
  stripes(p, 184, 212, 56)
  rail(p, 9)
  const lamps = [0, 1, 2, 3].map(i => strip(105 + 30 * i, 48, 26, 29, 2, (q, ready) => {
    const color = ready ? clear : held
    q.oval(13, 14, 10, 10, INK)
    q.oval(13, 14, 8, 8, color)
    q.oval(13, 14, 7, 7, '#102233')
    q.line(ready ? [[8, 13], [11, 16], [16, 10]] : [[9, 13], [15, 13]], color, 2)
    q.glow(13, 14, 16, 15, color + '5c')
  }, (_, s) => (s.certLamps >> i) & 1))
  return { ground: p.canvas, strips: [...gears(), ...lamps,
    readout(140, 90, [['CHECK', held], ['VALID', clear]], (_, s) => Number(s.unlocked)),
  ] }
}
