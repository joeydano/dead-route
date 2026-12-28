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
const zone = 'zone set tide.harbor.test A 192.168.30.'
const grant = 'access grant sorter '
const revoke = 'access revoke sorter '
const campaign = [
  11, repair, cross, cross,
  12, cross, 'help', 'feed status', 'dig +short tide.harbor.test', 'ping tide.harbor.test',
  'ping 192.168.30.42', zone + '97', 'ping tide.harbor.test', zone + '42', 'dig tide.harbor.test',
  zone + '41', cross, zone + '255', zone + '42 && clear', zone + '42', cross, cross,
  13, cross, 'help', 'journalctl -u pump-watch', 'systemctl enable --now pump-watch', 4,
  'systemctl restart pump-watch.service', 'systemctl disable pump-watch', cross,
  'systemctl enable pump-watch', 3, cross, 'systemctl status pump-watch', 4, 'systemctl start pump-watch',
  'systemctl disable --now pump-watch', 'systemctl start --now pump-watch', 'systemctl enable --now pump-watch', cross,
  14, cross, 'help', 'access roles', 'access list sorter', grant + 'reader', 'access check sorter', cross,
  revoke + 'editor', grant + 'stock', cross, revoke + 'stock', revoke + 'reader', 'access list sorter',
  grant + 'reader', grant + 'admin', cross,
  15, 5, 'help', 'release list', 'release inspect r12', 'release stage r13', 5, 'release promote r13',
  'release inspect r14', 'release stage r14', 'release promote r14', 5, 'release promote r13',
  'release stage r14', 'release promote r14', 5, 'release stage r15', 'release stage r16',
  'release promote r14', 'release list', 'release rollback', cross, 'release stage r14', 5,
  'release promote r14', cross, cross, 'release rollback',
]
const signalHouse = [
  16, cross, 'help', 'keys list', 'pouch status', 6, 'pouch seal reed', 6, 'pouch seal bell',
  'pouch seal iris', cross, 6, 'pouch status', 'pouch reset', cross, 'pouch seal iris'.padEnd(257),
  'pouch seal iris'.padEnd(256), 6, cross, cross,
  17, 'help', 'order status', 'order list', 'order verify bell', 'order load b', 'order verify bell', cross,
  'order load c', 'order verify kiln', cross, 'order load d', 'order verify kiln', 'order verify bell',
  'order load a', cross, 'order load d', 'order verify bell', cross,
  18, 'help', 'link status', 'link keys', 'link host tern-72', 'link use west', 7, 'link status',
  'link host tern-27', 'link host tern-72', 'link open', cross, 'link use dawn', 'link open',
  'link status', 'link close', cross, 'link open', 'link use west', cross, 'link use dawn', 'link open', cross,
  19, 'help', 'cert list', 'cert check', 'cert chain bay', 'cert leaf c14', 'cert leaf c18',
  'cert leaf c16', 'cert leaf c17', 'cert chain lab', cross, 'cert leaf c15', 'cert chain bay',
  'cert check', 'cert chain none', cross, 'cert chain bay', cross,
  20, 'help', 'shift status', 'shift scopes', 'shift request pickup', 8, 'shift status', cross,
  9, 'shift status', 'shift request fleet', 'shift request pickup', 'shift end', cross, 9,
  'shift request pickup', 8, cross, 9, 'shift request pickup', cross, cross, 'shift end',
]
const radio = (answer) => ({ answer })
const calls = [
  'mast.route', 'mast.user', 'mast.compare', 'tide.root', 'tide.age', 'tide.name',
  'storm.once', 'storm.sign', 'storm.both', 'cargo.login', 'cargo.read', 'cargo.permit',
  'beacon.old', 'beacon.stamp', 'beacon.exact', 'mast.compare extra', '', 'x'.repeat(257),
].map(radio)
// Run both orders so intermediate rewards are independent of the itinerary.
inputs.push(...campaign, ...calls, ...signalHouse, ...calls, reset, ...signalHouse,
  radio('cargo.permit'), ...campaign, ...calls)
for (let id = 11; id <= 20; id++) {
  inputs.push(id, 'clear', ' '.repeat(257), '💡'.repeat(65), 'help extra', '<i>x</i>', '', 3, 4, 5, 6, 7, 8, 9)
}
inputs.push(reset)

const wire = Buffer.concat(inputs.map(item => {
  const bytes = typeof item === 'number' ? Buffer.alloc(0) : Buffer.from(typeof item === 'string' ? item : item.answer)
  const header = Buffer.alloc(3)
  header[0] = typeof item === 'number' ? item : typeof item === 'object' ? 10 : submit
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
  const actual = typeof item === 'string' ? sim.submit(item)
    : typeof item === 'object' ? sim.answer(item.answer)
    : item === reset ? sim.reset() : item === cross ? sim.cross()
    : item >= 11 ? sim.visit(item - 10) : sim.use(['auxiliary', 'sensor', 'test', 'load', 'radio', 'fob', 'phrase'][item - 3])
  const cleared = Buffer.alloc(4)
  cleared.writeUInt32LE(actual.cleared)
  const encoded = Buffer.concat([
    Buffer.from([actual.gatewayHost, Number(actual.unlocked), Number(actual.completed), kinds.indexOf(actual.kind)]),
    Buffer.from([actual.room, actual.grid, actual.tideHost, Number(actual.sensor),
      ['stopped', 'failed', 'running'].indexOf(actual.unit), Number(actual.enabled),
      Number(actual.editor), Number(actual.reader), Number(actual.stock), actual.live, actual.staged,
      ['untested', 'failed', 'passed'].indexOf(actual.trial)]),
    cleared,
    Buffer.from([['empty', 'clinic', 'stores'].indexOf(actual.sealedFor), Number(actual.loaded),
      actual.reel, Number(actual.verified), Number(actual.slip), Number(actual.trusted),
      ['none', 'west', 'dawn'].indexOf(actual.identity), Number(actual.connected),
      actual.leaf, ['none', 'bay', 'lab'].indexOf(actual.intermediate),
      ['none', 'fob', 'phrase'].indexOf(actual.proof), Number(actual.permit), actual.certLamps, actual.answered]),
    Buffer.from(actual.text),
  ])
  if (!frame.equals(encoded)) {
    console.error({ index, item, prior, native: [frame.subarray(0, 34), frame.toString('utf8', 34)], wasm: actual })
    throw Error('Frame mismatch')
  }
  if (actual.kind === 'won') {
    wins++
    if (actual.room === 5) assert.equal(actual.cleared & 31, 31)
    if (actual.room === 10) assert.equal(actual.cleared & 992, 992)
    if (wins === 12 || wins === 22) {
      assert.equal(actual.cleared, 1023)
      assert.equal(actual.grid, 255)
    }
  }
  if (actual.kind === 'rejected') {
    for (const key of Object.keys(actual)) {
      if (key !== 'kind' && key !== 'text') assert.equal(actual[key], prior[key], key)
    }
  }
  if (typeof item === 'object' && item.answer === 'beacon.exact') {
    assert.equal(actual.answered, actual.grid === 255 ? 248 : 0)
  }
  if (item === reset) assert.equal(actual.answered, 0)
}
assert.equal(offset, native.length)
assert.equal(wins, 22)
const pages = runtime.memory.buffer.byteLength
for (let i = 0; i < 10_000; i++) {
  if (i % 100 === 0) sim.visit((i / 100) % 10 + 1)
  sim.submit(i % 2 ? 'help' : ['ip route', 'feed status', 'systemctl status pump-watch',
    'access check sorter', 'release list', 'pouch status', 'order list', 'link status', 'cert list',
    'shift status'][sim.snapshot.room - 1])
}
assert.equal(runtime.memory.buffer.byteLength, pages, 'Unexpected memory growth after warm-up')
sim.dispose()
console.log(`${inputs.length} matching frames, ${wins} completions. No growth in 10,000 further commands.`)
