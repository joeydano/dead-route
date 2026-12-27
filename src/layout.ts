// All positions are logical pixels. The technician's anchor is between the boots.
export const WIDTH = 496
export const HEIGHT = 264
export const START = { x: 91, y: 186 }
export type Rect = readonly [left: number, top: number, width: number, height: number]

export const RACK: Rect = [38, 66, 106, 22]
export const DESK: Rect = [222, 128, 54, 25]
export const GATE: Rect = [433, 121, 12, 56]
export const EXIT_X = 461
export const WALLS: readonly Rect[] = [
  // Back wall, foreground rail, west wall and the east passage.
  [0, 0, WIDTH, 71], [0, 231, WIDTH, 33], [0, 0, 24, HEIGHT],
  [422, 0, 74, 121], [422, 177, 74, 87], [486, 0, 10, HEIGHT],
  RACK, DESK, [304, 60, 87, 24], [23, 133, 30, 31],
  [24, 211, 31, 22], [364, 206, 58, 28],
]
export const TARGETS = {
  rack: { bounds: RACK, label: 'Inspect router', x: 91, y: 36 },
  console: { bounds: DESK, label: 'Use console', x: 249, y: 90 },
  door: { bounds: GATE, label: 'Inspect door', x: 450, y: 70 },
}
export type Target = keyof typeof TARGETS
const targets = Object.keys(TARGETS) as Target[]

export function nearby(x: number, y: number): Target | undefined {
  for (const key of targets) {
    const [left, top, width, height] = TARGETS[key].bounds
    const dx = Math.max(left - x, 0, x - left - width)
    const dy = Math.max(top - y, 0, y - top - height)
    if (dx * dx + dy * dy <= 24 * 24) return key
  }
}
