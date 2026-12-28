import { Pixels } from './pixels.ts'

export function pipe(p: Pixels, x: number, y: number, w: number, copper = false) {
  p.rect(x, y, w, 6, '#040919')
  p.rect(x, y + 1, w, 3, copper ? '#793b2b' : '#30445b')
  p.rect(x, y + 1, w, 1, copper ? '#cb653a' : '#506984')
  for (let i = x + 13; i < x + w - 5; i += 42) {
    p.panel(i, y - 1, 5, 8, '#263141')
    p.rect(i + 1, y, 1, 5, '#657586')
  }
}

export function dropWire(p: Pixels, x: number, y: number, width: number, sag: number, color = '#040a15') {
  for (let i = 0; i <= width; i++) {
    const t = i / width
    const depth = Math.round(4 * sag * t * (1 - t))
    p.rect(x + i, y + depth, 1, 2, color)
  }
}

export function lamp(p: Pixels, x: number, y: number, w: number) {
  p.panel(x, y, w, 8, '#273947', '#5b7186')
  p.rect(x + 3, y + 3, w - 6, 3, '#70e0ff')
  p.rect(x + 4, y + 3, w - 8, 2, '#e4fbff')
  p.glow(x + w / 2, y + 4, w, 9, '#40cbf873')
  p.glow(x + w / 2, y + 11, w, 23, '#12c4e348')
}

export function fan(p: Pixels, x: number, y: number) {
  p.panel(x, y, 36, 36, '#27364a')
  p.pixels(x + 3, y + 3, [
    '....#######....', '..###########..', '.####..oo.####.', '.####..oo..###.',
    '##o##..o...#oo#', '##o###.o..#ooo#', '#..ooo###ooo..#', '#....##o##....#',
    '#..ooo###ooo..#', '#ooo#..o.###o##', '#oo#...o..##o##', '.###..oo..####.',
    '.####.oo..####.', '..###########..', '....#######....',
  ], { '#': '#0a1423', o: '#111d30' }, 2)
  for (let j = 0; j < 7; j++) p.rect(x + 3, y + 5 + j * 4, 30, 1, '#08101db0')
}

export function crate(p: Pixels, x: number, y: number, w: number, h: number) {
  p.rect(x - 2, y + h - 4, w + 5, 7, '#02081692')
  p.panel(x, y, w, h, '#293447', '#516073')
  p.panel(x + 2, y + 3, w - 4, 10, '#39495a', '#56667a')
  p.panel(x + 3, y + 14, w - 6, h - 16, '#152130', '#344458')
  for (const i of [x + 4, x + w - 8]) {
    p.rect(i, y + 1, 4, h - 4, '#182637')
    p.rect(i, y + 2, 1, h - 5, '#475770')
    p.rect(i + 1, y + 13, 2, 3, '#947349')
  }
  p.rect(x + 10, y + 17, w - 20, 3, '#a0804c')
}
