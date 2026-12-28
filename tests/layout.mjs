import assert from 'node:assert/strict'
import { HEIGHT, WIDTH, crossed, layouts, nearby, targets } from '../src/layout.ts'
import { stations } from '../src/simulation.ts'

// Check the design on an integer grid using the technician’s 14 × 8 foot
// box. Browser tests cover the actual motion and collision response.
function explore(id, locked) {
  const layout = layouts[id]
  const walls = locked ? [...layout.walls, layout.fixtures.door.bounds] : layout.walls
  const blocked = new Uint8Array(WIDTH * HEIGHT)
  // Expand each obstacle by the half-width and half-height of the boots.
  // Touching the boundary without overlapping it is allowed.
  for (const [x, y, width, height] of walls) {
    const left = Math.max(0, x - 7 + 1)
    const right = Math.min(WIDTH, x + width + 7)
    for (let row = Math.max(0, y - 4 + 1); row < Math.min(HEIGHT, y + height + 4); row++) {
      blocked.fill(1, row * WIDTH + left, row * WIDTH + right)
    }
  }
  const start = layout.start.y * WIDTH + layout.start.x
  assert.equal(blocked[start], 0, 'Spawn obstructed in ' + id)
  const queue = [start]
  blocked[start] = 1
  const clues = new Set()
  let exit = false
  for (let i = 0; i < queue.length; i++) {
    const cell = queue[i]
    const x = cell % WIDTH, y = Math.floor(cell / WIDTH)
    if (x === 0 || x === WIDTH - 1 || y === 0 || y === HEIGHT - 1) assert.fail('Open boundary in ' + id)
    const clue = nearby(layout, x, y)
    if (clue) clues.add(clue)
    if (crossed(layout, x)) exit = true
    for (const next of [cell - WIDTH, cell + WIDTH, cell - 1, cell + 1]) {
      if (blocked[next]) continue
      blocked[next] = 1
      queue.push(next)
    }
  }
  assert.equal(exit, !locked, 'Wrong exit accessibility in ' + id)
  if (locked) assert.deepEqual(clues, new Set(targets), 'Unreachable clue in ' + id)
}

for (const id of stations) {
  explore(id, true)
  explore(id, false)
}
console.log('All ' + stations.length + ' floor plans have reachable clues, solid boundaries and working exit paths.')
