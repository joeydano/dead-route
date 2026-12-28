import { HEIGHT, WIDTH, layouts } from '../layout.ts'
import { grate, stripes } from './deck.ts'
import { dropWire, pipe } from './industry.ts'
import { INK, Pixels, randomSequence } from './pixels.ts'

type Room = keyof typeof colors
const colors = {
  2: ['#203d52', '#29485d', '#60e6fa', '#31657c'],
  3: ['#253e40', '#283a3d', '#8be5ac', '#5e8279'],
  4: ['#332d49', '#3b354e', '#db99ff', '#765e8c'],
  5: ['#533841', '#49333c', '#ffc567', '#a66d54'],
  6: ['#223e42', '#253c3f', '#71ffd3', '#467478'],
  7: ['#49383a', '#3f343a', '#ffbb64', '#946b54'],
  8: ['#252e4c', '#2a3458', '#a7afff', '#5a6da1'],
  9: ['#253649', '#203344', '#6de4ff', '#5f809f'],
  10: ['#46384b', '#503c4b', '#ffae88', '#a36b66'],
} as const

export function floor(p: Pixels, room: Room) {
  const layout = layouts[room]
  const [primary, alternate, light] = colors[room]
  const rand = randomSequence(490 + room)
  p.rect(0, 0, WIDTH, HEIGHT, INK)
  const boards = room === 5 || room === 7
  const w = boards ? 74 : room === 3 ? 19 : room === 9 ? 26 : 31
  const h = boards ? 10 : room === 4 || room === 9 ? 26 : 18
  // Fasteners and weathering are baked once from a station-specific seed.
  for (let y = layout.top - 4; y < 237; y += h) {
    for (let x = boards ? -rand(w) : 0; x < WIDTH; x += w) {
      p.rect(x, y, w, h, '#101725')
      p.rect(x + 1, y + 1, w - 1, h - 1, rand(3) === 0 ? alternate : primary)
      p.rect(x + 1, y + 1, w - 2, 1, '#aacfd825')
      p.rect(x + 1, y + 2, 1, h - 3, '#afdef018')
      p.rect(x + 2, y + h - 2, w - 2, 2, '#04081738')
      for (let i = 0; i < 14; i++) {
        p.rect(x + 1 + rand(w - 5), y + 2 + rand(h - 3), 1 + rand(boards ? 12 : 3),
          1, rand(2) ? '#0a0b2128' : '#beebff10')
      }
      for (const u of [x + 3, x + w - 3]) {
        p.rect(u, y + 3, 1, 1, '#050c19a0')
        p.rect(u, y + 4, 1, 1, '#839cbe80')
      }
      if (room === 3 && (x / w) % 5 === 2) {
        for (let j = 4; j < 15; j += 3) p.rect(x + 5, y + j, 10, 1, '#060e19a0')
      }
    }
  }
  // Worn paint guides the eye and keeps the traversable deck readable.
  const gate = layout.fixtures.door.bounds[1]
  p.ctx.save()
  if (layout.west) {
    p.ctx.translate(WIDTH, 0)
    p.ctx.scale(-1, 1)
  }
  for (const y of [gate + 4, gate + 52]) {
    p.rect(357, y, 86, 2, '#ffc75c78')
    for (let x = 333; x < 357; x += 8) p.rect(x, y, 4, 2, '#ffc75c6e')
  }
  for (let i = 0; i < 3; i++) {
    for (let j = -6; j <= 6; j++) p.rect(376 + i * 13 - Math.abs(j), gate + 28 + j, 5, 1, '#ffbf687d')
  }
  for (let i = 0; i < 65; i++) p.rect(334 + rand(80), gate + 4 + rand(49), 1 + rand(4), 1, '#13152caa')
  p.ctx.restore()
  const [cx, cy] = layout.fixtures.console.bounds
  for (const sx of [-1, 1]) {
    for (const sy of [-1, 1]) {
      const x = cx + 27 + 38 * sx, y = cy + 10 + 22 * sy
      p.rect(x, y, -12 * sx, 2, '#fac06796')
      p.rect(x, y, 2, -10 * sy, '#fac06796')
    }
  }
  p.glow(cx + 27, cy + 19, 68, 27, '#040613d9')
  p.rect(cx, cy + 14, 55, 13, '#0308179a')
  p.glow(cx + 26, cy + 9, 66, 46, '#fa7a2435')
  p.glow(layout.start.x, layout.start.y - 9, 69, 43, light + '28')
  p.shade(0, layout.top - 4, WIDTH, 49, '#060817db', '#04091800')
  p.shade(0, 194, WIDTH, 45, '#03081b00', '#050813eb')
  p.glow(0, 153, 92, 187, '#010b18ef')
  p.glow(496, 166, 94, 178, '#050715ed')
}

export function casing(p: Pixels, room: Room) {
  const layout = layouts[room]
  const [, base, light, rim] = colors[room]
  const baseY = layout.top - 15
  p.ctx.save()
  if (layout.west) {
    p.ctx.translate(WIDTH, 0)
    p.ctx.scale(-1, 1)
  }
  p.panel(422, baseY, 74, 235 - baseY, base, rim)
  p.panel(425, baseY + 2, 69, 230 - baseY, '#0c1422', '#3a475e')
  for (let y = baseY + 6; y < 230; y += 7) pipe(p, 424, y, 70, y % 3 === 0)
  for (const x of [0, 422, 469]) {
    const width = x === 422 ? 12 : 26
    p.panel(x, baseY - 4, width, 242 - baseY, base, rim)
    p.panel(x + 3, baseY - 2, width - 6, 238 - baseY, '#101628', '#3f455d')
    for (let y = baseY + 4; y < 230; y += 35) {
      p.panel(x + 1, y, width - 2, 7, base, rim)
      p.rect(x + 3, y + 3, 2, 1, '#0c1423')
    }
  }
  p.panel(9, 146, 13, 42, '#0e1624', rim)
  p.rect(13, 151, 4, 30, light)
  p.rect(14, 153, 2, 25, '#ffffffa8')
  p.glow(17, 166, 26, 35, light + '48')
  p.glow(429, 154, 67, 97, '#04051592')
  p.ctx.restore()
}

export function rail(p: Pixels, room: Room) {
  const [, base, light, rim] = colors[room]
  const x = room === 3 ? 253 : layouts[room].start.x
  p.rect(0, 232, WIDTH, 32, '#080e1c')
  p.panel(0, 230, WIDTH, 18, base, rim)
  for (let y = 239; y < 263; y += 7) pipe(p, 0, y, WIDTH, y === 246)
  for (const pos of [4, 44, 128, 228, 312, 408, 471]) {
    if (Math.abs(pos + 9 - x) < 45) continue
    p.panel(pos, 225, 19, 41, base, rim)
    grate(p, pos + 2, 238, 15, 22)
    p.rect(pos + 5, 229, 8, 2, light)
    p.glow(pos + 9, 230, 26, 10, light + '3d')
  }
  p.panel(x - 35, 230, 70, 37, '#131b29', rim)
  for (let j = 0; j < 5; j++) p.panel(x - 32, 231 + j * 7, 64, 7, base, rim)
  stripes(p, x - 32, 230, 64, '#ba8243')
  for (const dx of [-40, 34]) {
    p.panel(x + dx, 224, 9, 42, base, rim)
    p.rect(x + dx + 2, 228, 5, 2, light)
    p.glow(x + dx + 5, 228, 18, 8, light + '45')
  }
  for (const u of [54, 238, 322]) {
    if (x + 43 > u && x - 43 < u + 75) continue
    dropWire(p, u, 233, 75, 16)
    dropWire(p, u + 2, 233, 72, 21)
  }
  p.shade(0, 238, WIDTH, 26, '#01031500', '#030817c9')
}
