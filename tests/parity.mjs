import assert from 'node:assert/strict'
import { execFile } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { bindBlood } from '../src/wasm.ts'
import { Simulation } from '../src/simulation.ts'

const reset = 0, submit = 1, cross = 2
const via = 'ip route replace default via 192.168.10.'
const repair = via + '1'
const remote = 'ping 192.168.20.15'
const inputs = [
  reset, cross, 'help', 'ip addr', 'ip route', 'ping 192.168.10.1', remote, 'ping 192.168.10.99',
  via + '99', remote, 'ip route', ' ip  route  replace default\tvia 192.168.10.1 ', remote, 'clear',
  'ip route', 'ping 192.168.20.1', 'ping 192.168.20.56', 'ping 192.168.10.20',
  ...['0', '255', '20', '-1', '256', '1.0', '99;', '99 extra', '99 && clear', ''].map(s => via + s),
  'ip route replace default via 192.168.20.1', '<b>test</b>', 'ip', 'ip route extra', '', '  ',
  'é'.repeat(128), 'é'.repeat(129), ' '.repeat(255) + '💡', 'ping abc', 'ping 0.0.0.0',
  via + '254', cross, repair.padEnd(257), remote, repair.padEnd(256), cross, cross,
  via + '99', reset, repair, cross, reset,
]
// Exercise every on-link host and the connected /24 on both engines.
for (let host = 0; host < 256; host++) {
  inputs.push(via + host, 'ping 192.168.10.1', remote)
}
inputs.push(reset)

const wire = Buffer.concat(inputs.map(item => {
  const bytes = typeof item === 'string' ? Buffer.from(item) : Buffer.alloc(0)
  const header = Buffer.alloc(3)
  header[0] = typeof item === 'string' ? submit : item
  header.writeUInt16LE(bytes.length, 1)
  return Buffer.concat([header, bytes])
}))
// Close stdin explicitly. Node 24 execFileSync with input did not deliver EOF here.
const native = await new Promise((resolve, reject) => {
  const runner = execFile('.tools/runner', { encoding: 'buffer', timeout: 10_000 },
    (error, output) => error ? reject(error) : resolve(output))
  runner.stdin.on('error', reject)
  runner.stdin.end(wire)
})
const module = new WebAssembly.Module(readFileSync('public/game.wasm'))
assert.deepEqual(WebAssembly.Module.imports(module), [])
const runtime = bindBlood(module)
const sim = new Simulation(runtime)
const kinds = ['line', 'rejected', 'clear', 'unreachable', 'won']
let offset = 0
let wins = 0
for (const [index, item] of inputs.entries()) {
  const prior = sim.snapshot
  const size = native.readUInt16LE(offset)
  const frame = native.subarray(offset + 2, offset + 2 + size)
  offset += 2 + size
  const actual = item === reset ? sim.reset() : item === cross ? sim.cross() : sim.submit(item)
  const encoded = Buffer.concat([
    Buffer.from([actual.gatewayHost, Number(actual.unlocked), Number(actual.completed), kinds.indexOf(actual.kind)]),
    Buffer.from(actual.text),
  ])
  if (!frame.equals(encoded)) {
    console.error({ index, item, prior, native: [frame.subarray(0, 4), frame.toString('utf8', 4)], wasm: actual })
    throw Error('Frame mismatch')
  }
  if (actual.kind === 'won') wins++
  if (actual.kind === 'rejected') {
    for (const key of ['gatewayHost', 'unlocked', 'completed']) assert.equal(actual[key], prior[key])
  }
}
assert.equal(offset, native.length)
assert.equal(wins, 2)
const pages = runtime.memory.buffer.byteLength
for (let i = 0; i < 10_000; i++) {
  sim.submit(i % 2 ? 'help' : 'ip route')
}
assert.equal(runtime.memory.buffer.byteLength, pages, 'Unexpected memory growth after warm-up')
sim.dispose()
console.log(`${inputs.length} matching frames, ${wins} completions. No growth in 10,000 further commands.`)
