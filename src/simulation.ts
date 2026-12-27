import { Scratch, type bindBlood } from './wasm.ts'

export const COMMAND_BYTES = 256
const HEADER = 4
const FRAME_SIZE = 1024
// One extra byte permits Blood to reject oversized submissions without
// executing a truncated prefix. Keep the response aligned to 16 bytes.
const FRAME_OFFSET = 272
const results = ['line', 'rejected', 'clear', 'unreachable', 'won'] as const

export type Snapshot = Readonly<{
  gatewayHost: number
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
  dispose() { this.scratch.free() }

  private step(action: number, input = ''): Snapshot {
    const block = this.scratch
    const { read, written } = this.encoder.encodeInto(input, block.view().subarray(0, COMMAND_BYTES + 1))
    const bytes = read < input.length ? COMMAND_BYTES + 1 : written
    const size = this.execute(action, block.address, bytes, block.address + FRAME_OFFSET, FRAME_SIZE) >>> 0
    if (size < HEADER || size > FRAME_SIZE) throw Error('Invalid simulation response size')
    const frame = block.view().subarray(FRAME_OFFSET, FRAME_OFFSET + size)
    const kind = results[frame[3]!]
    if (!kind) throw Error('Unknown simulation response')
    this.current = {
      gatewayHost: frame[0]!,
      unlocked: frame[1] === 1,
      completed: frame[2] === 1,
      kind,
      text: this.decoder.decode(frame.subarray(HEADER)),
    }
    return this.current
  }
}
