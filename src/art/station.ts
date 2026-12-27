import { HEIGHT, WIDTH } from '../layout.ts'
import { deck, grate, stripes } from './deck.ts'
import { INK, Pixels, randomSequence } from './pixels.ts'

function pipe(p: Pixels, x: number, y: number, w: number, copper = false) {
  p.rect(x, y, w, 6, '#040919')
  p.rect(x, y + 1, w, 3, copper ? '#793b2b' : '#30445b')
  p.rect(x, y + 1, w, 1, copper ? '#cb653a' : '#506984')
  for (let i = x + 13; i < x + w - 5; i += 42) {
    p.panel(i, y - 1, 5, 8, '#263141')
    p.rect(i + 1, y, 1, 5, '#657586')
  }
}

function dropWire(p: Pixels, x: number, y: number, width: number, sag: number, color = '#040a15') {
  for (let i = 0; i <= width; i++) {
    const t = i / width
    const depth = Math.round(4 * sag * t * (1 - t))
    p.rect(x + i, y + depth, 1, 2, color)
  }
}

function lamp(p: Pixels, x: number, y: number, w: number) {
  p.panel(x, y, w, 8, '#273947', '#5b7186')
  p.rect(x + 3, y + 3, w - 6, 3, '#70e0ff')
  p.rect(x + 4, y + 3, w - 8, 2, '#e4fbff')
  p.glow(x + w / 2, y + 4, w, 9, '#40cbf873')
  p.glow(x + w / 2, y + 11, w, 23, '#12c4e348')
}

// Through the narrow observation window, only a few buildings have power.
function skyline(p: Pixels) {
  const rand = randomSequence(71)
  p.panel(172, 12, 122, 53, '#182535', '#435975')
  p.shade(177, 17, 112, 41, '#0b2045', '#598fa6')
  for (let i = 0; i < 34; i++) p.rect(178 + rand(109), 19 + rand(18), 1, 1, '#a4ddffc0')
  for (let i = 0; i < 15; i++) p.rect(178 + rand(91), 26 + rand(15), 5 + rand(13), 1, '#4b8caa3d')
  for (let j = 0; j < 2; j++) {
    let x = 177
    while (x < 289) {
      const w = Math.min(289 - x, 5 + rand(10))
      const h = 5 + rand(17) + (1 - j) * 5
      const c = j === 0 ? '#1c3d5e' : '#11263e'
      p.rect(x, 58 - h, w, h, c)
      if (w > 4) p.rect(x + 2, 56 - h, w - 4, 2, c)
      for (let y = 60 - h; y < 57; y += 3) {
        for (let k = 1; k < w - 1; k += 3) {
          if (rand(7) === 0) p.rect(x + k, y, 1, 1, rand(5) ? '#428297' : '#ffc262')
        }
      }
      x += w
    }
  }
  for (const x of [194, 261]) {
    p.line([[x - 5, 52], [x, 24], [x + 5, 52]], '#09192e', 2)
    p.rect(x, 20, 1, 28, '#0a1c34')
    p.rect(x - 4, 31, 10, 1, '#081a30')
    p.rect(x - 6, 36, 14, 1, '#081a30')
    p.rect(x, 20, 2, 1, '#ff785e')
    p.glow(x + 1, 20, 5, 4, '#ff423782')
  }
  dropWire(p, 176, 31, 18, 2, '#0b1c32')
  dropWire(p, 194, 31, 67, 7, '#0b1c32')
  dropWire(p, 261, 31, 28, 3, '#0b1c32')
  for (const x of [177, 215, 253]) {
    p.rect(x, 17, 2, 41, '#84d1ff40')
    for (let i = 0; i < 16; i++) p.rect(x + 21 - i, 18 + i * 2, 5, 2, '#80e0ed12')
    p.rect(x + 34, 17, 4, 42, INK)
    p.rect(x + 34, 17, 1, 42, '#406786')
  }
  p.rect(177, 54, 112, 4, '#0a1727')
  p.panel(168, 58, 130, 7, '#25384f', '#517b94')
  p.glow(230, 40, 88, 44, '#45e2ff13')
}

// Windblown rain is confined to the three panes. Each streak leaves the
// window before wrapping to the top of the next cycle.
export const RAIN = { x: 177, y: 18, width: 112, height: 36, frames: 16 }
export function rainSheet() {
  const { width, height, frames } = RAIN
  const p = new Pixels(width, height * frames)
  const rnd = randomSequence(17)
  for (let i = 0; i < 33; i++) {
    const start = rnd(width + 12)
    const phase = rnd(frames)
    for (let f = 0; f < frames; f++) {
      for (let j = 0; j < 4; j++) {
        const y = ((f + phase) % frames) * 3 - j
        const x = start - Math.floor(y / 3)
        if (y < 0 || y >= height || x % 38 >= 34) continue
        p.rect(x, f * height + y, 1, 1, j === 0 ? '#b0eeff59' : '#8ae0ff23')
      }
    }
  }
  return p.canvas
}

function rackRow(p: Pixels) {
  const rnd = randomSequence(563)
  for (let n = 0; n < 3; n++) {
    const x = 38 + n * 36
    const active = n === 1
    const light = active ? '#68fdf0' : '#3489a8'
    p.panel(x - 1, 17, 36, 72, active ? '#345065' : '#202d42', '#456580')
    p.rect(x + 2, 23, 30, 60, '#0a1324')
    p.rect(x + 2, 20, 30, 2, '#070e1c')
    p.rect(x + 4, 20, 15, 1, '#1d4156')
    for (let i = 0; i < 7; i++) {
      const y = 25 + i * 8
      p.panel(x + 3, y, 28, 8, '#122337', '#29415a')
      p.rect(x + 5, y + 2, 11, 3, '#081524')
      p.rect(x + 5, y + 2, 8, 1, '#203c54')
      for (let j = 0; j < 4; j++) {
        p.rect(x + 18 + j * 3, y + 2, 2, 2, rnd(4) ? '#08111d' : light)
      }
      if (i === 1 || i === 4) {
        p.rect(x + 5, y + 2, 9, 2, light)
        p.rect(x + 6, y + 3, 2, 1, '#102633')
        p.glow(x + 10, y + 3, 18, 7, active ? '#33eed753' : '#02dfff21')
      }
    }
    p.rect(x + 1, 26, 1, 54, '#506b84')
    p.rect(x + 32, 24, 1, 58, '#02091a')
    p.rect(x + 1, 84, 32, 1, '#33435d')
    if (active) {
      for (const side of [0, 1]) {
        p.rect(x + side * 33, 56, 1, 25, '#42a5ad')
        p.rect(x + side * 29, 80, 5, 1, '#79e9cc')
      }
      p.panel(x + 3, 43, 28, 17, '#155060', '#89e0e1')
      p.rect(x + 5, 46, 24, 9, '#051e2a')
      p.label(x + 7, 48, 'LAN', '#8dffe9')
      p.rect(x + 21, 48, 5, 2, '#3ccfad')
      p.glow(x + 17, 51, 28, 26, '#1bffbe2f')
      p.panel(x + 10, 79, 15, 9)
      p.rect(x + 12, 82, 11, 4, '#112033')
      p.rect(x + 14, 83, 7, 4, '#cc6836')
    } else {
      p.shade(x, 22, 35, 65, '#050a171a', '#060c1d66')
    }
  }
}

function lockers(p: Pixels) {
  const rnd = randomSequence(207)
  for (const x of [304, 333, 362]) {
    p.panel(x, 24, 29, 60, '#1d344c', '#48647b')
    p.panel(x + 2, 28, 25, 50, '#243e55', '#355872')
    p.rect(x + 5, 32, 19, 9, '#0c1c2d')
    for (let i = 0; i < 3; i++) p.rect(x + 6, 33 + i * 3, 17, 1, '#33465c')
    p.rect(x + 20, 50, 4, 12, '#0d2133')
    p.rect(x + 21, 51, 2, 8, '#6f8393')
    p.rect(x + 6, 44, 8, 3, '#7b8c90')
    p.rect(x + 7, 45, 5, 1, '#263246')
    for (let i = 0; i < 10; i++) p.rect(x + 5 + rnd(16), 52 + rnd(14), 1, 1, '#40566d')
    p.shade(x + 1, 45, 27, 35, '#0c162400', '#020c1e8f')
    for (let i = 0; i < 2; i++) p.rect(x + 6, 70 + i * 3, 17, 1, '#0b1327')
    p.rect(x + 4, 79, 21, 1, '#0a1320')
  }
  // A faded work order taped to the service locker.
  p.rect(311, 50, 10, 13, '#0e1b2c')
  p.rect(310, 49, 10, 13, '#708388')
  p.rect(312, 48, 6, 3, '#bb9151')
  for (let j = 0; j < 4; j++) p.rect(312, 53 + j * 2, j === 3 ? 3 : 6, 1, '#495e6b')
  p.label(366, 55, '01', '#7595a3', 2)
  p.glow(345, 26, 47, 44, '#27c5ff3a')
}

function fan(p: Pixels, x: number, y: number) {
  p.panel(x, y, 36, 36, '#27364a')
  p.pixels(x + 3, y + 3, [
    '....#######....', '..###########..', '.####..oo.####.', '.####..oo..###.',
    '##o##..o...#oo#', '##o###.o..#ooo#', '#..ooo###ooo..#', '#....##o##....#',
    '#..ooo###ooo..#', '#ooo#..o.###o##', '#oo#...o..##o##', '.###..oo..####.',
    '.####.oo..####.', '..###########..', '....#######....',
  ], { '#': '#0a1423', o: '#111d30' }, 2)
  for (let j = 0; j < 7; j++) p.rect(x + 3, y + 5 + j * 4, 30, 1, '#08101db0')
}

function crate(p: Pixels, x: number, y: number, w: number, h: number) {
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

function bulkheads(p: Pixels) {
  for (let i = 0; i < 13; i++) p.panel(i * 40 - 10, 0, 40, 69, '#172539', '#394a60')
  pipe(p, 0, 44, WIDTH)
  pipe(p, 0, 52, WIDTH, true)
  pipe(p, 0, 59, WIDTH)
  p.panel(0, 65, WIDTH, 7, '#243851', '#42516a')
  for (const x of [28, 146, 296, 393, 470]) {
    p.panel(x, 0, 10, 73, '#26384e', '#4e6074')
    p.rect(x + 3, 14, 4, 42, '#101d2d')
    p.rect(x + 4, 20, 1, 36, '#314966')
    p.panel(x - 2, 56, 14, 13, '#1a2c3c')
  }
  fan(p, 407, 15)
  fan(p, 444, 15)
  skyline(p)
  lockers(p)
  rackRow(p)
  lamp(p, 322, 17, 48)
  lamp(p, 190, 61, 28)
  lamp(p, 248, 61, 28)
  p.glow(231, 79, 75, 46, '#3db4ec2b')
  for (const x of [0, 477]) {
    for (let y = 56; y < 226; y += 36) {
      p.panel(x, y, 22, 35, '#152437', '#233850')
      p.rect(x + 3, y + 4, 2, 26, '#35485c')
      p.rect(x + 9, y + 2, 7, 30, '#081324')
    }
    p.rect(x + 6, 10, 6, 230, '#040c19')
    p.rect(x + 7, 10, 3, 230, '#193047')
    for (let y = 16; y < 232; y += 31) p.panel(x + 4, y, 10, 5)
  }
  // Ceiling rail and slack cable bundles in front of the wall.
  pipe(p, 0, 0, WIDTH)
  pipe(p, 0, 6, WIDTH)
  pipe(p, 0, 12, 172, true)
  dropWire(p, 1, 7, 55, 17)
  dropWire(p, 2, 6, 55, 23)
  dropWire(p, 110, 5, 91, 16)
  dropWire(p, 123, 7, 66, 19)
  dropWire(p, 129, 7, 54, 13, '#33283a')
  dropWire(p, 252, 3, 63, 14)
  dropWire(p, 357, 1, 69, 15)
  dropWire(p, 361, 2, 67, 12, '#301f2a')
  dropWire(p, 365, 2, 64, 18)
  p.shade(0, 0, WIDTH, 19, '#020511a0', '#03061900')
  for (const x of [4, 66, 147, 290, 391, 470]) p.panel(x, -4, 13, 18, '#162438', '#41566c')
}

function foreground(p: Pixels) {
  // A cutaway front wall, with a break for the point of arrival.
  p.rect(0, 234, WIDTH, 30, '#060d18')
  for (const [x, w] of [[0, 61], [120, 376]] as const) {
    p.panel(x, 230, w, 21, '#1e3145', '#455c72')
    p.panel(x, 236, w, 14, '#121e30', '#334861')
    pipe(p, x, 244, w)
    pipe(p, x, 251, w, true)
    pipe(p, x, 257, w)
  }
  for (const x of [8, 40, 120, 205, 285, 389, 464]) {
    p.panel(x, 226, 18, 40, '#162739', '#42627a')
    grate(p, x + 2, 237, 14, 20)
    p.rect(x + 3, 230, 12, 3, '#0b1b2a')
  }
  p.panel(59, 232, 62, 33, '#122339')
  for (let i = 0; i < 5; i++) p.panel(61, 233 + i * 7, 58, 8, '#223346', '#40556c')
  stripes(p, 62, 230, 56, '#a57439')
  for (const x of [53, 118, 306, 342]) {
    p.rect(x, 229, 6, 2, '#5a9aa8')
    p.glow(x + 3, 230, 20, 10, '#3ecfff32')
  }
  p.shade(0, 240, WIDTH, 24, '#04071300', '#030811e0')
  dropWire(p, 126, 233, 85, 21)
  dropWire(p, 135, 234, 79, 25)
  dropWire(p, 278, 238, 115, 29)
  dropWire(p, 291, 238, 103, 22)
}

export function stationTexture() {
  const p = new Pixels(WIDTH, HEIGHT)
  deck(p)
  bulkheads(p)
  crate(p, 19, 127, 34, 36)
  grate(p, 23, 130, 26, 10)
  crate(p, 20, 199, 34, 31)
  crate(p, 364, 198, 31, 32)
  crate(p, 395, 189, 34, 41)
  stripes(p, 399, 197, 24)
  for (const y of [72, 181]) {
    p.panel(422, y, 54, 50, '#152337', '#304760')
    for (let i = 0; i < 4; i++) pipe(p, 424, y + 11 + i * 7, 52, i === 2)
    p.panel(426, y + 3, 12, 48)
    p.panel(462, y, 13, 50)
  }
  p.panel(17, 90, 10, 30)
  p.rect(22, 95, 3, 19, '#6cdfed')
  p.glow(22, 105, 21, 28, '#28a8c463')
  foreground(p)
  p.glow(0, 0, 100, 140, '#000717ad')
  p.glow(WIDTH, HEIGHT, 115, 90, '#000717b0')
  p.glow(WIDTH, 0, 105, 124, '#00051487')
  return p.canvas
}
