import { stations, type Station } from '../simulation.ts'
import { INK, Pixels, randomSequence, type Point } from './pixels.ts'

const route: Point[] = [[30, 134], [76, 107], [57, 71], [106, 63], [115, 21]]

// Small nautical chart drawn only when the player opens the route menu.
export function coast(active: Station, cleared: Station[]) {
  const p = new Pixels(150, 155)
  const random = randomSequence(601)
  p.shade(0, 0, 150, 155, '#163956', '#0c243e')
  for (let y = 0; y < 155; y++) {
    const x = Math.round(39 + 19 * Math.sin(y / 13) + Math.sin(y / 4) * 3 + y / 6 + random(4))
    p.rect(0, y, x + 10, 1, '#1d4961')
    p.rect(0, y, x + 5, 1, '#24576b')
    p.rect(0, y, x, 1, '#5a8f92')
    p.rect(0, y, x - 2, 1, '#285355')
    p.rect(0, y, x - 6, 1, '#1c4045')
    if (y % 2) p.rect(x + 16 + random(100 - x), y, 2 + random(5), 1, '#47798a77')
  }
  for (let i = 0; i < 70; i++) {
    const x = random(65), y = random(155)
    if (x + 10 > 28 + 19 * Math.sin(y / 13) + y / 6) continue
    p.panel(x, y, 4 + random(8), 4 + random(6), '#234a52', '#406969')
  }
  for (const y of [41, 48, 55, 62, 69, 76]) {
    p.rect(34, y, 68 - y % 5 * 7, 4, '#355e65')
    p.rect(36, y, 66 - y % 5 * 7, 1, '#719292')
  }
  p.line([[26, 127], [55, 103], [55, 73], [71, 57], [104, 57]], '#64969a', 3)
  p.line([[117, 21], [117, 50], [101, 66]], '#679699', 3)
  for (const [x, y] of route) {
    p.oval(x, y, 11, 8, '#5c9293')
    p.oval(x, y, 9, 7, '#1e454e')
  }
  for (let i = 0; i < 156; i += 15) {
    p.rect(i, 0, 1, 155, '#abe0da13')
    p.rect(0, i, 150, 1, '#abe0da13')
  }
  p.line(route, '#071a27', 2)
  p.line(route, '#98d0cd')
  for (const id of stations) {
    const [x, y] = route[id - 1]!
    const color = id === active ? '#ffb455' : cleared.includes(id) ? '#6cffe0' : '#bacfd5'
    if (id === active) {
      p.glow(x, y, 30, 30, '#ff9a3d77')
      p.line([[x - 13, y], [x, y - 13], [x + 13, y], [x, y + 13], [x - 13, y]], color)
    }
    p.oval(x, y, 8, 8, INK)
    p.oval(x, y, 7, 7, color)
    p.oval(x, y, 6, 6, '#0a1c29')
    p.label(x - 3, y - 2, '0' + id, color)
  }
  p.label(10, 8, 'N', '#b2d6ca')
  p.line([[8, 20], [11, 15], [14, 20], [11, 18], [8, 20]], '#b2d6ca')
  p.rect(11, 19, 1, 8, '#b2d6ca')
  p.label(94, 137, 'MERIDIAN', '#90b1bc')
  p.line([[107, 125], [109, 119], [113, 125], [110, 124], [107, 125]], '#ccece4')
  p.line([[97, 110], [105, 112], [107, 115]], '#83acbb')
  return p.canvas
}
