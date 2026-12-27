import { Scratch, type bindBlood } from './wasm.ts'

export const COMMAND_BYTES = 256
const HEADER = 16
const FRAME_SIZE = 1024
// One extra byte permits Blood to reject oversized submissions without
// executing a truncated prefix. Keep the response aligned to 16 bytes.
const FRAME_OFFSET = 272
const results = ['line', 'rejected', 'clear', 'unreachable', 'won'] as const

const units = ['stopped', 'failed', 'running'] as const
const trials = ['untested', 'failed', 'passed'] as const
const equipment = { auxiliary: 3, sensor: 4, test: 5 } as const

export const stations = [1, 2, 3, 4, 5] as const
export type Station = typeof stations[number]
export type Equipment = keyof typeof equipment

export type Snapshot = Readonly<{
  room: Station
  cleared: number
  gatewayHost: number
  tideHost: number
  sensor: boolean
  unit: typeof units[number]
  enabled: boolean
  editor: boolean
  reader: boolean
  stock: boolean
  live: number
  staged: number
  trial: typeof trials[number]
  unlocked: boolean
  completed: boolean
  kind: typeof results[number]
  text: string
}>

export class Simulation {
  private readonly scratch: Scratch
  private readonly execute: (action: number, input: number, length: number, frame: number, capacity: number) => number
  private readonly encoder = new TextEncoder()
  private readonly decoder = new TextDecoder('utf-8', { fatal: true })
  private current: Snapshot

  constructor(api: ReturnType<typeof bindBlood>) {
    if (typeof api.relay_step !== 'function') throw Error('Missing relay_step in game.wasm')
    this.execute = api.relay_step as typeof this.execute
    this.scratch = new Scratch(api, FRAME_OFFSET + FRAME_SIZE)
    // Supply initialized bytes on the first call, even on a reused allocation.
    this.scratch.view().fill(0)
    this.current = this.step(0)
  }

  get snapshot() { return this.current }
  reset() { return this.step(0) }
  submit(command: string) { return this.step(1, command) }
  cross() { return this.step(2) }
  use(item: Equipment) { return this.step(equipment[item]) }
  visit(room: Station) { return this.step(10 + room) }
  dispose() { this.scratch.free() }

  private step(action: number, input = ''): Snapshot {
    const block = this.scratch
    const { read, written } = this.encoder.encodeInto(input, block.view().subarray(0, COMMAND_BYTES + 1))
    const bytes = read < input.length ? COMMAND_BYTES + 1 : written
    const size = this.execute(action, block.address, bytes, block.address + FRAME_OFFSET, FRAME_SIZE) >>> 0
    if (size < HEADER || size > FRAME_SIZE) throw Error('Invalid simulation response size')
    const frame = block.view().subarray(FRAME_OFFSET, FRAME_OFFSET + size)
    const kind = results[frame[3]!]
    const room = stations.find(id => id === frame[4])
    const unit = units[frame[8]!]
    const trial = trials[frame[15]!]
    if (!kind || !room || !unit || !trial) throw Error('Unknown simulation response')
    this.current = {
      gatewayHost: frame[0]!,
      unlocked: frame[1] === 1,
      completed: frame[2] === 1,
      kind,
      room,
      cleared: frame[5]!,
      tideHost: frame[6]!,
      sensor: frame[7] === 1,
      unit,
      enabled: frame[9] === 1,
      editor: frame[10] === 1,
      reader: frame[11] === 1,
      stock: frame[12] === 1,
      live: frame[13]!,
      staged: frame[14]!,
      trial,
      text: this.decoder.decode(frame.subarray(HEADER)),
    }
    return this.current
  }
}
