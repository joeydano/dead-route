import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { guides } from '../src/guides.ts'
import { missions } from '../src/missions.ts'
import { calls } from '../src/radio.ts'
import { Simulation, stations } from '../src/simulation.ts'
import { crossingReport, nextStop } from '../src/station-map.ts'
import { bindBlood } from '../src/wasm.ts'

const sim = new Simulation(bindBlood(new WebAssembly.Module(readFileSync('public/game.wasm'))))

// The last hint in each room must give a working route. Equipment uses
// discrete actions so a player cannot teleport to a fixture via the prompt.
const repairs = {
  1: ['ip route replace default via 192.168.10.1'],
  2: ['zone set tide.harbor.test A 192.168.30.42'],
  3: [{ use: 'sensor' }, 'systemctl enable --now pump-watch'],
  4: ['access grant sorter reader', 'access revoke sorter editor'],
  5: ['release stage r14', { use: 'test' }, 'release promote r14'],
  6: ['pouch seal iris', { use: 'load' }],
  7: ['order load d', 'order verify bell'],
  8: [{ use: 'radio' }, 'link host tern-72', 'link use dawn', 'link open'],
  9: ['cert leaf c15', 'cert chain bay'],
  10: [{ use: 'phrase' }, 'shift request pickup'],
}

function inspect(id) {
  const { kind, text, ...before } = sim.snapshot
  const help = sim.submit('help').text
  for (const [cmd] of guides[id].checks) {
    const { kind, text, ...after } = sim.submit(cmd)
    assert.ok(kind === 'line' || kind === 'unreachable', id + ' · ' + cmd + ' · ' + text)
    assert.deepEqual(after, before, 'Guide changed state with ' + cmd)
    assert.ok(help.includes(cmd.split(' ')[0] + ' '), 'Missing from help · ' + cmd)
  }
}

function cross(id) {
  const start = sim.visit(id)
  assert.equal(start.unlocked, false)
  inspect(id)
  for (const input of repairs[id]) {
    if (typeof input === 'string') {
      assert.ok(missions[id].hints.at(-1).includes(input), 'Missing from final hint · ' + input)
      assert.equal(sim.submit(input).kind, 'line', input)
    } else assert.equal(sim.use(input.use).kind, 'line', input.use)
  }
  inspect(id)
  assert.equal(sim.snapshot.unlocked, true)
  assert.equal(sim.snapshot.cleared, start.cleared)
  assert.equal(sim.cross().kind, 'won')
  return crossingReport(sim.snapshot)
}

const channels = new Set()
for (const id of stations) {
  sim.reset()
  const first = cross(id)
  assert.equal(first.channel, undefined)
  assert.equal(sim.snapshot.grid, 0)
  const second = cross(first.partner)
  assert.equal(second.partner, id)
  const lamp = second.channel
  assert.ok(lamp && calls[lamp], 'Missing service for ' + id)
  assert.equal(sim.snapshot.grid, lamp)
  channels.add(lamp)
  const before = sim.snapshot
  let accepted = 0
  for (const [channel, call] of Object.entries(calls)) {
    for (const [reply] of call.choices) {
      const result = sim.answer(reply)
      if (Number(channel) !== lamp) {
        assert.equal(result.text, 'Service offline.', reply)
      } else {
        assert.ok(result.text.length > 25, reply)
        if (result.kind === 'line') accepted++
      }
      assert.deepEqual(result, { ...before, kind: result.kind, text: result.text, answered: accepted ? lamp : 0 })
    }
  }
  assert.equal(accepted, 1)
}
assert.equal(channels.size, Object.keys(calls).length)

// Enter should always find a fresh room, even after an arbitrary first stop.
for (const start of stations) {
  sim.reset()
  const seen = new Set()
  for (let id = start; id; id = nextStop(sim.snapshot)) {
    assert.ok(!seen.has(id))
    seen.add(id)
    cross(id)
  }
  assert.equal(seen.size, stations.length)
  assert.equal(sim.snapshot.grid, 255)
}
sim.dispose()
console.log('All guide diagnostics are read-only. Final hints, both orders of each call and all ten starting stops passed.')
