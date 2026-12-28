import { HEIGHT, WIDTH } from '../layout.ts'
import { grate, stripes } from './deck.ts'
import { strip, type SetPiece } from './film.ts'
import { crate, dropWire, pipe } from './industry.ts'
import { INK, Pixels, randomSequence } from './pixels.ts'
import { casing, floor, rail } from './walkway.ts'

const cases = [
  ['#604153', '#a56658'], ['#494163', '#786888'], ['#33445d', '#60708c'],
  ['#50595d', '#839381'], ['#704e3c', '#ac7a54'],
] as const

function packageBox(p: Pixels, x: number, y: number, w: number, h: number, index: number) {
  const [base, edge] = cases[index % cases.length]!
  p.panel(x, y, w, h, base, edge)
  p.rect(x + 2, y + 3, w - 4, 3, '#ffffff10')
  p.rect(x + 1, y + 6, w - 2, 1, '#0b122560')
  p.rect(x + 4, y + 1, 3, h - 3, '#d4af789c')
  if (w > 20) p.rect(x + w - 7, y + 1, 3, h - 3, '#e2c08f82')
  p.rect(x + 8, y + 7, 6, 4, '#d1c4a9')
  p.rect(x + 9, y + 8, 3, 1, '#6b5460')
}

function stacks(p: Pixels) {
  const rand = randomSequence(447)
  p.shade(0, 0, WIDTH, 80, '#080d1b', '#161f34')
  for (const x of [1, 92, 183, 274, 365, 456]) {
    p.panel(x, 0, 91, 82, '#242034', '#4c455f')
    for (let y = 30; y < 79; y += 24) {
      p.rect(x + 4, y - 19, 83, 20, '#0b1020')
      for (let i = 0; i < 3; i++) {
        const h = 13 + rand(7)
        if (rand(9)) packageBox(p, x + 6 + i * 27, y - h, 26, h, rand(5))
      }
      p.panel(x, y, 91, 5, '#484662', '#86758b')
      p.rect(x + 4, y + 2, 81, 1, '#76514e')
    }
    p.panel(x - 3, 0, 10, 83, '#2d2a41', '#564a67')
    for (let y = 14; y < 75; y += 8) p.rect(x + 1, y, 2, 3, '#0d1429')
  }
  p.rect(0, 0, WIDTH, 83, '#1c113c77')
  p.shade(0, 59, WIDTH, 33, '#100c2c00', '#070918cf')
  p.panel(0, 0, WIDTH, 12, '#1c243b', '#3a415b')
  pipe(p, 0, 3, WIDTH)
  for (const x of [6, 155, 307, 403]) {
    p.panel(x, 9, 55, 9, '#282439', '#6a536b')
    p.rect(x + 5, 14, 45, 2, '#fce6ff')
    p.glow(x + 27, 16, 54, 17, '#d283ff8a')
    p.glow(x + 27, 60, 71, 98, '#ba48ec30')
  }
  for (const x of [32, 170, 295, 379]) dropWire(p, x, 0, 77, 15)
  p.panel(426, 30, 39, 34, '#292640', '#534169')
  p.label(438, 38, '04', '#f2cca6', 2)
  p.label(430, 53, 'SHIPPING', '#d5b2eb')
}

function ticket(p: Pixels) {
  p.glow(98, 99, 80, 31, '#06081bec')
  p.panel(53, 46, 90, 56, '#423453', '#ac8180')
  p.panel(57, 48, 82, 48, '#19162d', '#695075')
  p.panel(59, 41, 77, 14, '#352535', '#d89667')
  p.label(68, 45, 'SORTER    DUTY', '#ffdea4')
  // A work order pinned to the sorter, with a clipped corner.
  p.rect(65, 58, 31, 34, '#080e21')
  p.rect(64, 56, 30, 34, '#d1b78d')
  p.rect(65, 57, 27, 31, '#f6dcac')
  p.rect(84, 56, 10, 8, '#18192e')
  for (let i = 0; i < 8; i++) p.rect(84, 56 + i, i + 1, 1, '#af926e')
  p.rect(69, 61, 12, 2, '#80616a')
  for (let i = 0; i < 5; i++) p.rect(69, 67 + i * 3, i % 2 ? 14 : 19, 1, '#866673')
  p.rect(69, 83, 9, 2, '#b15d43')
  p.rect(76, 54, 5, 5, '#bd5349')
  p.rect(77, 55, 2, 1, '#ffc866')
  p.glow(79, 74, 49, 42, '#ffc98040')
  p.label(104, 59, 'ROLES', '#d7c1ed')
  for (const [i, role] of ['ED', 'RD', 'ST'].entries()) {
    p.label(104, 68 + i * 8, role, '#b699ca')
    p.rect(116, 67 + i * 8, 16, 7, INK)
  }
}

function roleLeds() {
  return (['editor', 'reader', 'stock'] as const).map((key, i) =>
    strip(115, 65 + 8 * i, 18, 11, 2, (p, frame) => {
      const color = i === 1 ? '#74ffce' : '#ff9764'
      p.rect(3, 4, 12, 3, frame ? color : '#383550')
      if (frame) p.glow(9, 6, 9, 6, color + '77')
    }, (_, state) => Number(state[key])))
}

function gantry(p: Pixels) {
  p.panel(196, 0, 99, 92, '#373047', '#937284')
  p.rect(204, 10, 83, 75, '#131127')
  for (let y = 12; y < 81; y += 8) {
    p.rect(206, y, 79, 7, '#28243d')
    p.rect(206, y, 79, 1, '#393553')
  }
  for (const x of [197, 286]) {
    p.panel(x, 4, 9, 85, '#413959', '#6f6985')
    p.rect(x + 3, 15, 3, 63, '#1c1c30')
    p.rect(x + 3, 42, 3, 18, '#b68ee6')
    p.glow(x + 4, 50, 14, 37, '#b75af569')
  }
  p.panel(192, 3, 106, 11, '#62505b', '#b38572')
  stripes(p, 197, 6, 96)
  stripes(p, 199, 86, 88)
  packageBox(p, 230, 62, 31, 22, 4)
  return strip(210, 14, 70, 51, 12, (q, frame) => {
    const y = 21 + Math.round(5 * Math.sin(frame * Math.PI / 6))
    q.panel(12, -3, 46, 14, '#524661', '#a590aa')
    q.rect(20, 4, 31, 2, '#0c1121')
    q.rect(21 + frame * 2, 4, 6, 2, '#e591ff')
    for (const x of [27, 41]) {
      q.rect(x, 10, 3, y - 8, '#9484a0')
      q.rect(x + 2, 10, 1, y - 8, '#32253d')
    }
    q.panel(18, y, 34, 10, '#9e664c', '#f3bd78')
    q.rect(22, y + 3, 26, 2, '#261824')
    for (const side of [-1, 1]) {
      const arm = [[33 + side * 12, y + 4], [33 + side * 23, y + 13], [33 + side * 18, y + 20]] as const
      q.line(arm, '#0c0d21', 6)
      q.line(arm, '#d08f55', 4)
      q.line(arm, '#ffcf89')
    }
    q.rect(32, y + 9, 7, 2, '#ffb4eb')
    q.glow(36, y + 13, 30, 15, '#ff81f44d')
  }, t => Math.floor(t / 210) % 12)
}

function conveyor(p: Pixels) {
  p.glow(108, 171, 139, 26, '#100923ee')
  p.panel(22, 138, 167, 37, '#474458', '#867794')
  for (let x = 23; x < 185; x += 12) grate(p, x, 162, 13, 11)
  stripes(p, 25, 160, 160)
  p.panel(19, 123, 13, 53, '#32283e', '#685171')
  p.panel(178, 132, 14, 43, '#32283e', '#685171')
  return strip(30, 131, 153, 29, 19, (q, i) => {
    q.rect(0, 10, 153, 19, '#0b1020')
    for (let x = -i % 4; x < 153; x += 4) {
      q.rect(x, 11, 3, 16, '#45516a')
      q.rect(x, 12, 1, 14, '#726780')
    }
    const offset = i === 0 ? 0 : i * 2
    for (let x = 8 - offset; x < 153; x += 38) packageBox(q, x, 3, 25, 19, 4)
    q.rect(140, 2, 3, 25, i === 0 ? '#ff624c' : '#5efeb1')
    q.glow(141, 15, 12, 15, i === 0 ? '#ff444495' : '#4afeb385')
  }, (t, state) => state.unlocked ? Math.floor(t / 95) % 18 + 1 : 0)
}

export function sortingVault(): SetPiece {
  const p = new Pixels(WIDTH, HEIGHT)
  floor(p, 4)
  stacks(p)
  casing(p, 4)
  p.glow(106, 142, 126, 53, '#cd5eff22')
  p.glow(351, 106, 106, 79, '#ab67ed38')
  p.glow(260, 189, 168, 44, '#c9698948')
  for (const y of [126, 183]) {
    p.rect(26, y, 179, 2, '#ffbb6c62')
    for (let x = 215; x <= 315; x += 11) p.rect(x, y, 6, 2, '#d78a6d4e')
  }
  p.label(229, 154, 'CARGO', '#e1c0b74a', 2)
  ticket(p)
  for (const x of [220, 250, 356, 389]) crate(p, x, x > 280 ? 191 : 207, 33, x > 280 ? 41 : 29)
  packageBox(p, 365, 180, 28, 21, 1)
  rail(p, 4)
  return { ground: p.canvas, strips: [gantry(p), ...roleLeds(), conveyor(p)] }
}
