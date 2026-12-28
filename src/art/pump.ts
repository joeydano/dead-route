import { HEIGHT, WIDTH } from '../layout.ts'
import { grate, stripes } from './deck.ts'
import { strip, type SetPiece } from './film.ts'
import { crate, dropWire, fan, pipe } from './industry.ts'
import { INK, Pixels, randomSequence } from './pixels.ts'
import { casing, floor, rail } from './walkway.ts'

function conduit(p: Pixels, x: number, y: number, length: number, upright = false) {
  p.ctx.save()
  p.ctx.translate(x, y)
  if (upright) p.ctx.transform(0, 1, 1, 0, 0, 0)
  p.rect(0, 0, length, 16, '#09121b')
  for (const [row, h, color] of [
    [1, 12, '#6b3b2a'], [2, 10, '#a55d35'], [3, 2, '#d89653'],
    [4, 1, '#ffc177'], [9, 3, '#7a402a'], [12, 2, '#462431'],
  ] as const) p.rect(0, row, length, h, color)
  for (let i = 9; i < length - 7; i += 46) {
    p.panel(i, -2, 7, 20, '#38454a', '#b7a273')
    p.rect(i + 1, 3, 5, 2, '#968766')
    p.rect(i + 3, 12, 2, 2, '#0d1621')
  }
  p.ctx.restore()
}

function gallery(p: Pixels) {
  p.shade(0, 0, WIDTH, 79, '#09121e', '#1c3d3d')
  for (let x = 0; x < WIDTH; x += 42) {
    p.panel(x, 0, 43, 78, '#1a3139', '#304549')
    grate(p, x + 6, 10, 30, 57)
    pipe(p, x + 3, 52, 36)
  }
  for (const y of [10, 32, 57]) conduit(p, 0, y, WIDTH)
  for (const x of [42, 112, 172, 219, 267, 324, 446]) conduit(p, x, -8, 88, true)
  for (const x of [66, 128, 194, 293, 410, 459]) {
    p.panel(x, 1, 13, 80, '#23343b', '#476256')
    p.rect(x + 3, 4, 5, 69, '#0a202a')
    p.panel(x - 2, 67, 17, 13, '#344a45', '#677867')
  }
  for (const x of [9, 82, 147, 307, 444]) {
    p.panel(x, 20, 33, 49, '#36494b', '#a0925c')
    p.panel(x + 2, 23, 29, 44, '#102329', '#335657')
    for (let y = 25; y <= 59; y += 5) p.rect(x + 5, y, 22, 2, '#3d594b')
    p.rect(x + 11, 18, 12, 2, '#bc7342')
  }
  p.panel(0, 72, WIDTH, 8, '#344644', '#6f8776')
  stripes(p, 196, 75, 112, '#bc8245')
  for (const x of [130, 239, 307, 442]) {
    p.panel(x - 17, 8, 35, 10, '#354748', '#617568')
    p.rect(x - 13, 13, 27, 3, '#b0eeaa')
    p.rect(x - 10, 14, 21, 1, '#feffdc')
    p.glow(x, 16, 48, 38, '#83ffa560')
    p.glow(x, 50, 43, 90, '#71ed8f2a')
  }
  for (const x of [29, 108, 241, 378]) dropWire(p, x, 4, 79, 13)
  pipe(p, 0, 0, WIDTH)
  p.panel(185, 17, 30, 19, '#204139', '#758576')
  p.label(192, 21, '03', '#f4d582', 2)
  p.shade(0, 0, WIDTH, 16, '#020517a7', '#07121c00')
}

function impellers() {
  // All three rotors share a sheet. The middle one turns in reverse.
  const rotor = strip(67, 20, 57, 57, 12, (p, i) => {
    for (const [r, color] of [
      [28, '#0c1422'], [27, '#82714e'], [26, '#c68546'], [24, '#734127'],
      [23, '#3c3634'], [22, INK], [20, '#14292f'], [16, '#132023'],
    ] as const) p.oval(28, 28, r, r, color)
    for (let n = 0; n < 12; n++) {
      const a = n * Math.PI / 6
      const u = 27 + Math.cos(a) * 25, v = 27 + Math.sin(a) * 25
      p.rect(u, v, 2, 2, '#362430')
      p.rect(u, v, 2, 1, '#f8c076')
    }
    for (let n = 0; n < 6; n++) {
      const a = n * Math.PI / 3 + i * Math.PI / 36
      const u = Math.round(26 + 17 * Math.cos(a)), v = Math.round(26 + 17 * Math.sin(a))
      p.line([[26, 26], [u, v]], '#774128', 5)
      p.line([[26, 26], [u, v]], '#c97c40', 3)
      p.line([[27, 26], [u + 1, v]], '#ffd789')
    }
    p.oval(28, 28, 8, 8, INK)
    p.oval(28, 28, 7, 7, '#848065')
    p.oval(28, 28, 5, 5, '#3d4846')
    p.rect(26, 25, 4, 4, '#b4bb87')
    p.glow(28, 7, 26, 15, '#b3fca42d')
  }, t => Math.floor(t / 110) % 12)
  return [rotor, { ...rotor, x: 133, frame: (t: number) => (12 - Math.floor(t / 110) % 12) % 12 },
    { ...rotor, x: 223 }]
}

function trench(p: Pixels, x: number, y: number, w: number, h: number) {
  p.panel(x, y, w, h, '#121f28', '#63817a')
  p.shade(x + 4, y + 4, w - 8, h - 8, '#143853', '#1c7e7a')
  for (let j = x + 9; j < x + w - 16; j += 29) {
    p.rect(j, y + 4, 9, h - 10, '#092a3e99')
    p.rect(j, y + 4, 1, h - 10, '#99f7bf69')
  }
  p.glow(x + w / 2, y + h, w / 2, h, '#37ffbf54')
  stripes(p, x + 4, y + h - 5, w - 8, '#d0a053')
  return strip(x + 4, y + 4, w - 8, h - 10, 12, (q, i) => {
    const rand = randomSequence(x)
    const width = w - 8
    for (let j = 0; j < w / 2; j++) {
      const pos = (rand(width) + i * 3) % width
      const row = rand(h - 12)
      q.rect(pos, row, rand(9) + 1, 1, j % 3 ? '#88fff897' : '#0b33499a')
      if (j % 5 === 0) q.rect(pos + 2, row + 1, 2, 1, '#a1fadc61')
    }
  }, t => Math.floor(t / 140) % 12)
}

function patchBoard(p: Pixels) {
  p.glow(390, 101, 84, 31, '#000719ed')
  p.panel(346, 35, 88, 69, '#344648', '#94ae8c')
  p.panel(348, 41, 84, 59, '#17242d', '#4a6668')
  p.panel(355, 32, 70, 12, '#272c30', '#866942')
  p.label(365, 35, 'SENSOR INPUT', '#fadc9e')
  for (const x of [354, 423]) {
    for (let y = 49; y <= 94; y += 5) p.rect(x, y, 4, 2, '#425e61')
  }
  p.panel(360, 46, 61, 39, '#293d44', '#4e6d69')
  p.rect(363, 65, 55, 12, '#0c1922')
  p.label(374, 50, 'A', '#ffd9b6')
  p.label(402, 50, 'B', '#d0fbe5')
  p.panel(354, 85, 72, 13, '#091623', '#476461')
  p.label(359, 89, 'RUN', '#b3cdcd')
  p.label(392, 89, 'BOOT', '#b3cdcd')
  p.glow(390, 53, 75, 39, '#9ce9c424')
  return strip(364, 56, 53, 28, 2, (q, i) => {
    for (const x of [11, 39]) {
      q.oval(x, 6, 6, 6, '#091321')
      q.oval(x, 6, 5, 5, '#929784')
      q.oval(x, 6, 4, 4, '#08121d')
    }
    const x = i ? 39 : 11
    const cord = [[x - 2, 5], [x - 2, 16], [23, 23], [23, 19]] as const
    q.line(cord, '#080a16', 5)
    q.line(cord, '#9c5024', 4)
    q.line(cord, '#ffbb56', 2)
    q.rect(x - 4, 4, 9, 5, '#87603d')
    q.rect(x - 3, 5, 7, 2, '#ffe297')
    q.rect(21, 16, 9, 5, '#798987')
    q.glow(x, 5, 10, 9, i ? '#57ffd466' : '#f5984463')
  }, (_, state) => Number(state.sensor))
}

function pilot(x: number, boot: boolean) {
  return strip(x, 84, 14, 15, 2, (p, i) => {
    const color = i ? '#7dffbd' : '#ff795f'
    p.rect(4, 5, 6, 5, color)
    p.rect(5, 6, 4, 1, '#fffde5ba')
    p.glow(7, 7, 7, 7, color + 'ab')
  }, (_, state) => Number(boot ? state.enabled : state.unit === 'running'))
}

export function pumpGallery(): SetPiece {
  const p = new Pixels(WIDTH, HEIGHT)
  floor(p, 3)
  gallery(p)
  casing(p, 3)
  fan(p, 18, 28)
  p.glow(246, 109, 94, 44, '#55efc74a')
  p.glow(378, 190, 131, 45, '#50cfca45')
  p.glow(88, 112, 77, 36, '#d59e4629')
  p.glow(398, 128, 115, 82, '#65fab41a')
  for (const x of [103, 139, 313, 349]) grate(p, x, 117, 34, 13)
  const upper = trench(p, 196, 78, 111, 32)
  const lower = trench(p, 298, 191, 174, 40)
  const board = patchBoard(p)
  crate(p, 71, 194, 35, 36)
  crate(p, 104, 187, 31, 43)
  stripes(p, 107, 192, 24)
  for (let x = 267; x < 288; x += 7) {
    p.rect(x, 201, 4, 24, '#d5af6f4a')
    p.rect(x, 210, 4, 3, '#171e2c7a')
  }
  rail(p, 3)
  return { ground: p.canvas, strips: [
    upper, lower, board, pilot(372, false), pilot(406, true),
    ...impellers(),
  ] }
}
