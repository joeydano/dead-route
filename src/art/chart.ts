import { harborRooms, signalRooms, stations, type Snapshot, type Station } from '../simulation.ts'
import { INK, Pixels, randomSequence, type Point } from './pixels.ts'

// Positions in percent also anchor the accessible HTML travel controls.
export const positions: Record<Station, Point> = {
  1: [11, 77], 2: [25, 64], 3: [12, 48], 4: [19, 29], 5: [32, 17],
  6: [87, 77], 7: [74, 63], 8: [88, 46], 9: [81, 25], 10: [65, 33],
}
const w = 270, h = 184
const point = (id: Station): Point => [Math.round(positions[id][0] * w / 100), Math.round(positions[id][1] * h / 100)]
const electric = '#6affe2'
const center: Point = [135, 94]
// Cable bends lead from each pin to Dispatch, clear of the ferry and
// the other pins. The two district feeders also appear on the base chart.
const bends: Record<Station, readonly Point[]> = {
  1: [[62, 142], [110, 94]],
  2: [[92, 94]],
  3: [[64, 88], [70, 94]],
  4: [[91, 53], [110, 72], [110, 94]],
  5: [[87, 49], [110, 72], [110, 94]],
  6: [[235, 132], [197, 94]],
  7: [[200, 105], [189, 94]],
  8: [[206, 85], [197, 94]],
  9: [[204, 61], [171, 94]],
  10: [[166, 61], [153, 74], [153, 94]],
}

function cable(id: Station) {
  return [point(id), ...bends[id], center]
}

export function tracePath(from: Station, to: Station) {
  const path = [...cable(from), ...cable(to).reverse().slice(1)]
  return 'M' + path.map(([x, y]) => x + ' ' + y).join(' L')
}

// A relief chart of the station on both shores of the inlet. Each successive
// contour is inset to leave the shallows, sea wall and land visible.
function shores(p: Pixels) {
  const random = randomSequence(601)
  p.shade(0, 0, w, h, '#153856', '#09233e')
  for (let i = 0; i < 970; i++) {
    const x = random(w), y = random(h)
    p.rect(x, y, random(6) + 1, 1, i % 4 === 0 ? '#8acadb34' : '#0619323d')
  }
  for (const west of [true, false]) {
    p.ctx.save()
    if (!west) {
      p.ctx.translate(w, 0)
      p.ctx.scale(-1, 1)
    }
    const rain = randomSequence(west ? 316 : 913)
    let edge = 0
    for (let y = 0; y < h; y++) {
      edge = Math.max(-3, Math.min(3, edge + rain(3) - 1))
      const x = Math.round(61 + Math.sin((y + (west ? 0 : -28)) / 15) * 16 + Math.sin(y / 5) * 5 + edge)
      for (const [dx, fill] of [[14, '#1d4a64'], [11, '#153d54'], [9, '#235569'], [6, '#265e6d'],
        [3, '#46828b'], [1, '#93b6aa'], [0, '#37636b'], [-5, '#25434d'], [-21, '#1e3746']] as const) {
        p.rect(0, y, x + dx, 1, fill)
      }
      if (rain(3)) p.rect(x + 2 + rain(6), y, 1 + rain(4), 1, '#b6f3e247')
    }
    for (let y = 12; y < 172; y += 11) {
      for (let x = -2; x < 41; x += 11) {
        if (rain(4) === 0) continue
        const u = x + rain(3), v = y + rain(3), height = 4 + rain(6)
        p.rect(u + 1, v + 2, 9, height, '#071d32')
        p.panel(u, v, 9, height, '#305562', '#5a7e7c')
        if (height >= 6) p.rect(u + 2, v + 4, 2, 1, rain(2) ? '#ecbd7d' : '#759eac')
      }
    }
    for (const y of [81, 88, 95, 102, 109]) {
      const length = 33 + rain(13)
      p.rect(40, y, length, 4, '#0f2938')
      p.rect(40, y, length, 2, '#45727a')
      p.rect(40, y, length - 2, 1, '#7fa7a5')
      p.rect(39 + length, y, 1, 1, '#ffd88a')
    }
    p.ctx.restore()
  }
  for (let i = 0; i < w; i += 18) {
    p.rect(i, 0, 1, h, '#abe0da0f')
    p.rect(0, i, w, 1, '#abe0da0f')
  }
}

function waypoints(p: Pixels, state: Snapshot, view: string) {
  const has = (id: Station) => Boolean(state.cleared & (1 << (id - 1)))
  for (const id of stations) {
    const [x, y] = point(id)
    p.oval(x, y, 16, 11, '#204558')
    p.oval(x, y - 2, 15, 11, '#62959a')
    p.oval(x, y - 2, 14, 10, '#2c5360')
    p.panel(x - 13, y - 3, 26, 11, '#284558', '#6c9897')
    for (const u of [-10, 9]) {
      p.rect(x + u, y, 2, 2, has(id) ? electric : '#788f98')
      p.rect(x + u, y + 4, 2, 1, has(id) ? electric : '#627583')
    }
  }
  for (const left of [true, false]) {
    const group = left ? harborRooms : signalRooms
    const on = state.grid & (left ? 1 : 2)
    const bright = view === (left ? 'harbor' : 'signal')
    const tint = bright ? left ? '#a0eaff' : '#ddbdff' : '#7593a7'
    const path = cable(left ? 5 : 10)
    p.line(path, INK, 4)
    p.line(path, on ? electric : '#5e889a', 2)
    const road = group.map(point)
    p.line(road, INK, 5)
    p.line(road, '#415763', 3)
    for (let i = 1; i < group.length; i++) {
      const a = group[i - 1]!, b = group[i]!
      const from = point(a), to = point(b)
      p.line([from, to], has(a) && has(b) ? electric : tint, 2)
      p.rect(Math.round((from[0] + to[0]) / 2), Math.round((from[1] + to[1]) / 2), 2, 2, '#081829')
    }
    for (const id of group) {
      const [x, y] = point(id)
      const active = state.room === id
      const color = active ? '#ffb85c' : has(id) ? electric : tint
      if (has(id) || active || bright) p.glow(x, y, 25, 22, color + (active || has(id) ? '79' : '25'))
      if (active) p.line([[x - 14, y], [x, y - 14], [x + 14, y], [x, y + 14], [x - 14, y]], color)
    }
  }
}

function terminal(p: Pixels, grid: number) {
  const online = Boolean(grid & 4)
  for (const y of [28, 144]) {
    const above = y < 90
    const x = above ? 133 : 136
    for (let i = 0; i < 53; i += 6) p.rect(x, above ? y + i : y - i, 1, 3, '#87a4b8')
    p.oval(x, y, 11, 7, '#28465b')
    p.oval(x, y, 9, 5, '#547589')
    p.oval(x, y, 8, 5, '#1d374d')
    if (above) {
      for (const u of [x - 7, x + 5]) {
        p.rect(u, y - 9, 1, 11, '#93b4bf')
        p.line([[u - 5, y - 12], [u, y - 9], [u + 5, y - 12]], '#a5c1cc')
        p.rect(u, y - 9, 1, 6, '#a5c1cc')
      }
      p.label(x - 17, 6, 'WIND FARM', '#9db8c8')
    } else {
      p.panel(x - 11, y - 7, 22, 12, '#183143', '#7f9eac')
      p.label(x - 15, y + 9, 'DRY DOCK', '#9db8c8')
      p.rect(x - 8, y - 5, 16, 5, '#527184')
      p.rect(x - 7, y - 4, 18, 2, '#213d54')
    }
  }
  p.oval(135, 90, 26, 19, '#163c52')
  p.oval(135, 91, 24, 15, '#071d37')
  p.oval(135, 87, 24, 15, '#609094')
  p.oval(135, 87, 23, 14, '#203f4d')
  p.panel(120, 72, 31, 19, '#385768', '#7ab5c5')
  p.panel(127, 64, 17, 12, '#365065', '#8fb5c6')
  p.rect(135, 49, 1, 20, '#86afc8')
  p.rect(134, 49, 3, 2, online ? electric : '#ff8465')
  for (let i = 0; i < 5; i++) {
    const on = grid & (8 << i)
    const x = 122 + i * 6
    p.rect(x, 76, 4, 6, INK)
    p.rect(x + 1, 77, 2, 4, on ? electric : '#a56c51')
    if (on) p.glow(x + 1, 79, 9, 10, '#67ffce9e')
  }
  p.glow(135, 83, 42, 46, online ? '#26ffb576' : '#79cbff31')
  const docked = Boolean(grid & 1)
  const x = docked ? 87 : 96, y = docked ? 82 : 141
  p.oval(x, y, 7, 13, '#89dde02f')
  p.oval(x, y, 4, 9, '#c0dbe1')
  p.rect(x - 3, y - 4, 7, 11, '#607d88')
  p.rect(x - 2, y - 1, 5, 4, '#fff6c6')
  p.rect(x - 2, y + 4, 5, 2, '#d88e50')
  p.label(docked ? x - 21 : x - 16, docked ? y - 19 : y + 12, 'MERIDIAN', '#b7e1e4')
}

export function coast(state: Snapshot, view: string) {
  const p = new Pixels(w, h)
  shores(p)
  waypoints(p, state, view)
  terminal(p, state.grid)
  for (const [x, width, text, tint] of [
    [9, 36, 'HARBOR', '#a2e6ff'], [198, 59, 'SIGNAL HOUSE', '#d9b7ff'],
  ] as const) {
    p.panel(x, 6, width, 13, '#091f32', tint)
    p.label(x + 6, 10, text, tint)
  }
  p.shade(0, h - 25, w, 25, '#09172900', '#081829fd')
  return p.canvas
}
