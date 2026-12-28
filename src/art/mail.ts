import { HEIGHT, WIDTH } from '../layout.ts'
import { grate, stripes } from './deck.ts'
import { strip, type SetPiece } from './film.ts'
import { crate, dropWire, pipe } from './industry.ts'
import { INK, Pixels, randomSequence } from './pixels.ts'
import { amber, cable, clear, nameplate, pilot, readout } from './signal.ts'
import { casing, floor, rail } from './walkway.ts'

function brass(p: Pixels, x: number, y: number, w: number, h: number) {
  p.panel(x, y, w, h, '#8c5033', '#ffcd7f')
  p.rect(x + 3, y + 2, 3, h - 5, '#da914b')
  p.rect(x + 6, y + 2, w - 15, h - 5, '#b16a3d')
  p.rect(x + w - 9, y + 2, 3, h - 5, '#5a3640')
  for (let j = x + 3; j < x + w - 3; j += 9) p.rect(j, y + 3, 2, 1, '#442733')
}

function cylinder(p: Pixels, x: number, width: number) {
  p.panel(x, -3, width, 81, '#1b5859', '#80c9ac')
  p.rect(x + 3, 0, width - 6, 74, '#0c383f')
  p.rect(x + 3, 0, 2, 74, '#88fff579')
  p.rect(x + 6, 0, 1, 74, '#b2ffef50')
  p.rect(x + width - 5, 0, 2, 74, '#70e7b87a')
  for (const y of [11, 54, 68]) brass(p, x - 2, y, width + 4, 8)
  p.glow(x + width / 2, 42, width, 54, '#24ffb12c')
}

function sortingWall(p: Pixels) {
  const rand = randomSequence(607)
  p.shade(0, 0, WIDTH, 84, '#08131b', '#193b44')
  for (let x = 0; x < WIDTH; x += 32) {
    for (let y = 9; y < 68; y += 15) {
      p.panel(x, y, 31, 16, rand(3) ? '#254149' : '#2c5053', '#476264')
      p.rect(x + 9, y + 3, 13, 4, '#071528')
      p.rect(x + 10, y + 4, 10, 2, rand(4) ? '#be9d67' : '#d9d8ab')
      p.rect(x + 12, y + 8, 7, 3, '#081624')
      p.rect(x + 13, y + 8, 4, 1, '#b6804a')
    }
  }
  pipe(p, 0, 5, WIDTH, true)
  p.panel(0, 70, WIDTH, 15, '#27434d', '#517872')
  brass(p, 0, 72, WIDTH, 8)
  for (const x of [14, 87, 114, 202, 229, 256, 393, 433, 460]) cylinder(p, x, 18)
  for (const x of [32, 158, 286, 375]) {
    p.panel(x, -4, 13, 88, '#24393e', '#506d69')
    p.rect(x + 4, 4, 5, 69, '#0d242b')
    p.rect(x + 4, 26, 4, 31, '#6ef7bf')
    p.rect(x + 5, 28, 2, 24, '#e3ffdf')
    p.glow(x + 7, 41, 29, 50, '#63ffcb52')
    p.glow(x + 7, 61, 58, 108, '#32ffb523')
    p.panel(x - 2, 66, 17, 19, '#415151', '#719083')
  }
  for (const x of [84, 183, 389]) dropWire(p, x, 2, 103, 10)
  p.panel(0, -6, WIDTH, 14, '#263e48')
  p.shade(0, 0, WIDTH, 18, '#000919ae', '#03162600')
}

function loader(p: Pixels) {
  p.glow(347, 96, 81, 39, '#010a16eb')
  p.panel(308, 62, 78, 51, '#364947', '#81c29c')
  p.panel(312, 79, 70, 28, '#122b33')
  brass(p, 311, 70, 72, 9)
  for (const x of [314, 368]) {
    grate(p, x, 83, 11, 21)
    p.panel(x - 1, 52, 14, 20, '#314e4d')
    p.rect(x + 3, 56, 5, 10, '#2b1e2a')
    p.rect(x + 4, 57, 3, 5, amber)
  }
  cylinder(p, 327, 40)
  p.panel(326, 23, 42, 53, '#85563a', '#ffc464')
  p.panel(329, 25, 36, 48, '#071922', '#5b3030')
  p.shade(331, 27, 32, 44, '#174449', '#092126')
  p.rect(332, 28, 2, 41, '#8bfddd8d')
  p.rect(360, 28, 1, 41, '#a2ffed65')
  brass(p, 322, 69, 50, 10)
  brass(p, 322, 17, 50, 10)
  stripes(p, 327, 104, 40, '#c39255')
  p.glow(347, 58, 42, 63, '#49dfc32f')
  p.label(335, 81, 'CLINIC', '#e2ebb2')
}

function carrier(p: Pixels, x: number, y: number, tint: string) {
  p.panel(x, y, 12, 25, '#616461', '#b8ccc5')
  p.rect(x + 2, y + 1, 8, 22, '#c7d7bf')
  p.rect(x + 2, y + 5, 8, 13, tint)
  p.rect(x + 3, y + 6, 2, 11, '#f3fff69a')
  p.rect(x + 7, y + 6, 3, 11, '#0c21284d')
  for (const d of [3, 18]) p.rect(x - 1, y + d, 14, 3, '#2f3638')
  p.glow(x + 6, y + 11, 11, 19, tint + '5e')
}

export function mailHall(): SetPiece {
  const p = new Pixels(WIDTH, HEIGHT)
  floor(p, 6)
  sortingWall(p)
  casing(p, 6)
  nameplate(p, 26, 14, '06  PNEUMATIC POST', '#8cfaca')
  for (const x of [102, 165, 298]) grate(p, x, 209, 40, 13)
  cable(p, [[181, 160], [242, 160], [282, 120], [328, 120], [342, 106]], '#63d2a9')
  for (const x of [201, 228]) p.panel(x, 156, 6, 11, '#465862', '#94b3b1')
  for (let x = 215; x < 285; x += 38) {
    crate(p, x, 192, 40, 41)
    brass(p, x + 4, 195, 31, 8)
    p.label(x + 11, 216, 'POST', '#c7c8a9')
  }
  crate(p, 24, 67, 57, 44)
  grate(p, 29, 71, 46, 11)
  p.label(35, 91, 'RETURNS', '#b6cdc8')
  crate(p, 371, 200, 51, 34)
  loader(p)
  rail(p, 6)
  const transit = strip(230, 19, 16, 35, 15, (q, i) => {
    carrier(q, 2, 39 - i * 5, '#ffc862')
    q.rect(1, 0, 3, 35, '#bcfff639')
  }, t => Math.floor(t / 88) % 15)
  const capsule = strip(333, 28, 28, 41, 2, (q, i) => {
    if (i) {
      carrier(q, 8, 8, clear)
      q.glow(14, 19, 16, 25, clear + '6d')
    } else {
      q.rect(7, 15, 14, 10, '#4e8379')
      q.line([[7, 15], [13, 20], [20, 15]], '#163134', 2)
    }
    q.line([[3, 13], [14, 2], [18, 2], [4, 16]], '#ddffff32', 2)
  }, (_, state) => Number(state.loaded))
  return { ground: p.canvas, strips: [
    transit, { ...transit, x: 115, frame: t => 14 - Math.floor(t / 135) % 15 }, capsule,
    readout(329, 88, [['EMPTY', amber], ['LOADED', clear]], (_, s) => Number(s.loaded)),
    pilot(320, 65, (_, s) => s.sealedFor === 'empty' ? 0 : 2),
    pilot(375, 65, (_, s) => Number(s.loaded)),
  ] }
}
