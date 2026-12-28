import type { Station } from './simulation.ts'

// Positions are logical pixels. The technician's anchor is between the boots.
export const WIDTH = 496
export const HEIGHT = 264
export type Rect = readonly [left: number, top: number, width: number, height: number]
export type Target = 'rack' | 'console' | 'door'
export const targets: readonly Target[] = ['rack', 'console', 'door']
type Fixture = { bounds: Rect, label: string, x: number, y: number }
export type Layout = {
  start: { x: number, y: number }
  top: number
  west: boolean
  walls: readonly Rect[]
  fixtures: Record<Target, Fixture>
}

function layout(
  start: [number, number], top: number, desk: [number, number], rack: Rect, label: string,
  markerY: number, side: 'east' | 'west', gateY: number, obstacles: Rect[],
): Layout {
  const west = side === 'west'
  const passage = west ? 0 : 422
  const console: Rect = [...desk, 54, 25]
  return {
    start: { x: start[0], y: start[1] }, top, west,
    walls: [
      [0, 0, WIDTH, top], [0, 231, WIDTH, 33], [west ? 472 : 0, 0, 24, HEIGHT],
      [passage, 0, 74, gateY], [passage, gateY + 56, 74, HEIGHT - gateY - 56],
      [west ? 0 : 486, 0, 10, HEIGHT], rack, console, ...obstacles,
    ],
    fixtures: {
      rack: { bounds: rack, label, x: rack[0] + rack[2] / 2, y: markerY },
      console: { bounds: console, label: 'Use console', x: desk[0] + 27, y: desk[1] - 38 },
      door: { bounds: [west ? 51 : 433, gateY, 12, 56], label: 'Inspect door', x: west ? 46 : 450, y: gateY - 51 },
    },
  }
}

export const layouts: Record<Station, Layout> = {
  1: layout([91, 186], 71, [222, 128], [38, 66, 106, 22], 'Inspect router', 36, 'east', 121,
    [[304, 60, 87, 24], [23, 133, 30, 31], [24, 211, 31, 22], [364, 206, 58, 28]]),
  2: layout([216, 196], 106, [98, 154], [278, 90, 82, 34], 'Read buoy plate', 44, 'east', 139,
    [[24, 95, 32, 39], [366, 212, 56, 19]]),
  3: layout([390, 160], 78, [183, 163], [348, 71, 84, 32], 'Patch sensor', 19, 'west', 121,
    [[196, 78, 111, 32], [298, 191, 174, 40], [74, 197, 60, 34]]),
  4: layout([88, 206], 80, [288, 127], [54, 70, 88, 31], 'Read job ticket', 28, 'east', 135,
    [[24, 143, 164, 30], [198, 67, 95, 25], [357, 201, 65, 30], [222, 213, 60, 18]]),
  5: layout([245, 199], 111, [317, 165], [122, 97, 82, 33], 'Test lens', 19, 'west', 135,
    [[416, 102, 56, 36], [90, 210, 63, 21]]),
  6: layout([78, 195], 84, [132, 142], [308, 77, 78, 36], 'Load mail tube', 19, 'east', 132,
    [[24, 65, 58, 45], [215, 200, 76, 31], [371, 207, 51, 24]]),
  7: layout([399, 193], 84, [290, 142], [101, 72, 86, 34], 'Read release ticket', 26, 'west', 145,
    [[237, 70, 149, 32], [409, 72, 63, 51], [212, 202, 68, 29]]),
  8: layout([104, 193], 106, [233, 159], [57, 92, 94, 32], 'Collect radio slip', 38, 'east', 132,
    [[284, 96, 93, 26], [24, 206, 36, 25], [340, 201, 82, 30]]),
  9: layout([359, 198], 90, [150, 130], [307, 80, 103, 31], 'Read station clock', 17, 'west', 124,
    [[99, 74, 128, 29], [420, 164, 52, 67], [177, 206, 71, 25]]),
  10: layout([187, 196], 109, [300, 151], [69, 102, 91, 32], 'Meet Nia', 65, 'east', 147,
    [[215, 91, 151, 27], [24, 199, 74, 32], [242, 211, 52, 20]]),
}

export function nearby(layout: Layout, x: number, y: number): Target | undefined {
  for (const key of targets) {
    const [left, top, width, height] = layout.fixtures[key].bounds
    const dx = Math.max(left - x, 0, x - left - width)
    const dy = Math.max(top - y, 0, y - top - height)
    if (dx * dx + dy * dy <= 24 * 24) return key
  }
}

export function crossed(layout: Layout, x: number) {
  return layout.west ? x <= 35 : x >= 461
}
