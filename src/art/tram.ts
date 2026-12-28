import { HEIGHT, WIDTH } from '../layout.ts'
import { grate, stripes } from './deck.ts'
import { strip, type SetPiece } from './film.ts'
import { crate, lamp } from './industry.ts'
import { INK, Pixels, randomSequence } from './pixels.ts'
import { amber, cable, clear, held, nameplate, pilot, readout } from './signal.ts'
import { casing, floor, rail } from './walkway.ts'

function cliffs(p: Pixels) {
  const rand = randomSequence(1017)
  p.shade(0, 0, WIDTH, 64, '#614983', '#ff9968')
  p.shade(0, 64, WIDTH, 50, '#ff9968', '#fff5bb')
  p.glow(133, 60, 170, 102, '#ffb464ec')
  p.glow(133, 58, 59, 62, '#fff9a8cc')
  p.oval(133, 58, 27, 27, '#fff6c4')
  for (let i = 0; i < 29; i++) {
    const x = rand(WIDTH), y = rand(70), w = 15 + rand(74)
    p.rect(x - 16, y, w, 1 + rand(3), '#ffbc906d')
    p.rect(x - 3, y - 2, Math.floor(w * .4), 3, '#ad60795a')
    p.rect(x - 22, y + 2, w, 1, '#ffe5aa8e')
  }
  for (const [i, shade] of ['#b96977', '#814870', '#55395e', '#30284d'].entries()) {
    let crag = 0
    for (let x = 0; x < WIDTH; x++) {
      const distance = Math.min(1, Math.abs(x - 154) / 180)
      crag = Math.max(-4, Math.min(4, crag + rand(3) - 1))
      const slope = Math.sin(x / 23 + i * 2) * 10 + Math.sin(x / 12 + i) * 7 + crag
      const y = Math.round(79 + i * 12 - distance * 45 + slope)
      p.rect(x, y, 1, Math.max(1, 111 - y), shade)
      p.rect(x, y, 1, rand(3), '#fca179a0')
    }
  }
  for (let x = -5; x < WIDTH; x += 11) {
    const h = rand(23) + 5
    p.rect(x, 109 - h, 12, h, '#302744')
    p.rect(x + 2, 106 - h, 6, 4, '#302744')
    for (let y = 112 - h; y < 105; y += 4) {
      p.rect(x + 2, y, 2, 2, rand(3) ? '#ffb664ad' : '#d198ab')
      p.rect(x + 6, y, 3, 2, rand(3) ? '#ff976395' : '#ffdf88')
    }
  }
  p.glow(135, 77, 95, 56, '#ffc05869')
  p.glow(460, 29, 91, 96, '#ac486121')
}

function platform(p: Pixels) {
  // A two-level track leads back across the valley to the harbor.
  for (const x of [45, 192, 403, 446]) {
    p.panel(x - 6, 0, 16, 111, '#38273e', '#b37269')
    p.rect(x - 2, 2, 6, 96, '#1a1930')
    p.line([[x, 37], [x + 33, 4]], '#211630', 4)
    p.line([[x, 36], [x + 33, 3]], '#936056')
    p.panel(x - 9, 87, 22, 25, '#4a3043', '#c27964')
  }
  for (const y of [0, 12]) {
    p.panel(0, y, WIDTH, 10, '#432d41', '#efa765')
    for (let x = 14; x < WIDTH; x += 39) p.rect(x, y + 4, 2, 1, '#eab18f')
  }
  p.panel(0, 99, WIDTH, 13, '#3d3149', '#cd906c')
  p.rect(0, 101, WIDTH, 3, '#906152')
  for (const x of [16, 162, 376, 448]) lamp(p, x, 97, 25)
  // Cabin, suspension bogies and ribbed, enamelled nose.
  for (const x of [227, 337]) {
    p.panel(x + 6, 16, 7, 38, '#49283b', '#9b6b5b')
    p.panel(x - 3, 14, 26, 14, '#3c3047', '#d28a6c')
    for (const u of [x + 3, x + 15]) {
      p.oval(u, 16, 6, 6, INK)
      p.oval(u, 16, 4, 4, '#aa6753')
      p.oval(u, 16, 2, 2, '#49243b')
    }
  }
  p.panel(215, 40, 151, 79, '#963f40', '#ed7549')
  p.panel(218, 43, 145, 68, '#cf5941', '#ffc479')
  p.rect(220, 47, 140, 36, '#ffcf86')
  p.rect(220, 83, 140, 3, '#79333e')
  for (const x of [224, 243, 262, 306, 325, 344]) {
    p.panel(x, 50, 17, 29, '#151d32', '#723c41')
    p.shade(x + 2, 52, 13, 21, '#344363', '#779ab0')
    p.rect(x + 2, 71, 13, 5, '#34324d')
    p.line([[x + 4, 63], [x + 12, 54]], '#d7eaff44', 2)
    p.rect(x + 2, 59, 13, 2, '#3c3853')
  }
  for (const x of [227, 319]) {
    p.rect(x, 93, 8, 9, '#ffe4ae')
    p.rect(x + 3, 94, 2, 7, '#b7443c')
    p.rect(x + 1, 96, 6, 2, '#b7443c')
    p.label(x + 12, 95, 'CLINIC', '#ffeaba')
  }
  p.panel(278, 47, 28, 64, '#761f2b', '#cf8053')
  p.panel(211, 34, 159, 12, '#523448', '#e9a168')
  p.rect(215, 37, 151, 2, '#a96358')
  stripes(p, 216, 112, 150, '#cf8959')
  p.glow(223, 59, 41, 55, '#ffcc5a5c')
}

function reader(p: Pixels) {
  p.glow(113, 127, 62, 22, '#03071acd')
  p.panel(69, 84, 49, 50, '#57394b', '#c78b72')
  p.panel(72, 87, 43, 41, '#142032', '#63364b')
  p.label(84, 93, 'PASS', '#f9dab0')
  p.rect(78, 101, 31, 10, '#714542')
  p.rect(80, 103, 26, 5, '#130e23')
  p.rect(82, 104, 21, 2, '#ffd17e')
  p.panel(117, 115, 43, 19, '#513849', '#bc7b5b')
  p.label(132, 121, 'NIA', '#ffdbba')
  p.pixels(127, 87, [
    '.....#######....', '...##bbbbbbb#...', '..#bbllbbbbbb#..', '..#bbllllllllb#.',
    '..#bbbbbbbbbbb#.', '..#aa##########.', '.#aaa#sssssaa#..', '.#aas#sss#ssa#..',
    '.#aas#sss#ssa#..', '.#aa#ssssssss#..', '..##.#tssssst#..', '....#wwttttbw#..',
    '...#bwwwwwwwwb#.', '..#bbbwwwwwwbb#.', '..#cbbbwwbbbbc#.', '..#cbbbllbbggc#.',
    '..#cbcbbbbbywc#.', '..#cbcbbbbbggc#.', '..#cbcbbbbbbbc#.', '..#yy#gggggggy#.',
    '..###gggggggg##.', '....#gggggggg#..', '....#gggg#ggg#..', '....#gggg#ggg#..',
    '....#bggg#bgg#..', '....#gggg#ggg#..', '...#gggg##ggg#..', '...######.####..',
  ], {
    '#': '#130e21', a: '#5a2a2d', t: '#98462f', s: '#ee9f68', b: '#1b7177', l: '#65d9cb',
    c: '#135467', y: '#c67b43', w: '#ffca5e', g: '#30263a',
  })
}

export function tramStop(): SetPiece {
  const p = new Pixels(WIDTH, HEIGHT)
  floor(p, 10)
  p.ctx.save()
  p.ctx.beginPath()
  p.ctx.rect(0, 0, WIDTH, 109)
  p.ctx.clip()
  cliffs(p)
  p.ctx.restore()
  platform(p)
  casing(p, 10)
  nameplate(p, 59, 22, '10  CLINIC TRAM', '#ffdeae')
  cable(p, [[318, 155], [292, 129], [292, 116]], '#e28a51')
  reader(p)
  for (const x of [24, 59, 241]) crate(p, x, x === 241 ? 205 : 189, x === 241 ? 55 : 37, x === 241 ? 28 : 44)
  p.label(69, 209, '17', '#ffd29c', 2)
  for (const x of [106, 318, 366]) grate(p, x, 209, 42, 15)
  rail(p, 10)
  const cabin = strip(280, 49, 24, 60, 2, (q, i) => {
    q.shade(0, 0, 24, 60, '#dc8161', '#fffbd9')
    for (const x of i ? [-9, 21] : [0, 12]) {
      q.panel(x, 0, 13, 60, '#b34939', '#ffa75a')
      q.panel(x + 2, 3, 9, 29, '#334057', '#eb9457')
      q.rect(x + 4, 6, 5, 20, '#7895aa')
    }
    if (i) q.glow(12, 40, 19, 33, '#fff1a4db')
  }, (_, s) => Number(s.permit))
  const birds = strip(58, 41, 126, 21, 24, (q, i) => {
    for (const [x, y] of [[37, 8], [48, 13], [54, 6]] as const) {
      const pos = (x + i * 6) % 144 - 7, dy = i % 4 < 2 ? 1 : -1
      q.line([[pos - 3, y + dy], [pos, y], [pos + 3, y + dy]], '#753e4c')
    }
  }, t => Math.floor(t / 164) % 24)
  return { ground: p.canvas, strips: [
    birds, cabin, pilot(292, 39, (_, s) => Number(s.permit)),
    readout(76, 111, [['WAIT', held], ['RETRY', amber], ['NIA', clear]], (_, s) =>
      s.proof === 'phrase' ? 2 : Number(s.proof === 'fob')),
  ] }
}
