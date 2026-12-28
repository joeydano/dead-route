import { Scratch, type bindBlood } from './wasm.ts'

export const COMMAND_BYTES = 256
const HEADER = 34
const FRAME_SIZE = 1024
// One extra byte permits Blood to reject oversized submissions without
// executing a truncated prefix. Keep the response aligned to 16 bytes.
const FRAME_OFFSET = 272
const results = ['line', 'rejected', 'clear', 'unreachable', 'won'] as const

const units = ['stopped', 'failed', 'running'] as const
const trials = ['untested', 'failed', 'passed'] as const
const recipients = ['empty', 'clinic', 'stores'] as const
const identities = ['none', 'west', 'dawn'] as const
const issuers = ['none', 'bay', 'lab'] as const
const proofs = ['none', 'fob', 'phrase'] as const
const equipment = { auxiliary: 3, sensor: 4, test: 5, load: 6, radio: 7, fob: 8, phrase: 9 } as const

export const harborRooms = [1, 2, 3, 4, 5] as const
export const signalRooms = [6, 7, 8, 9, 10] as const
export const stations = [...harborRooms, ...signalRooms] as const
export type Station = typeof stations[number]
export type Equipment = keyof typeof equipment

export type Snapshot = Readonly<{
  room: Station
  cleared: number
  grid: number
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
  sealedFor: typeof recipients[number]
  loaded: boolean
  reel: number
  verified: boolean
  slip: boolean
  trusted: boolean
  identity: typeof identities[number]
  connected: boolean
  leaf: number
  intermediate: typeof issuers[number]
  proof: typeof proofs[number]
  permit: boolean
  certLamps: number
  answered: number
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
  answer(id: string) { return this.step(10, id) }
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
    const sealedFor = recipients[frame[20]!]
    const identity = identities[frame[26]!]
    const intermediate = issuers[frame[29]!]
    const proof = proofs[frame[30]!]
    if (!kind || !room || !unit || !trial || !sealedFor || !identity || !intermediate || !proof) {
      throw Error('Unknown simulation response')
    }
    this.current = {
      gatewayHost: frame[0]!,
      unlocked: frame[1] === 1,
      completed: frame[2] === 1,
      kind,
      room,
      grid: frame[5]!,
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
      cleared: new DataView(frame.buffer, frame.byteOffset, HEADER).getUint32(16, true),
      sealedFor,
      loaded: frame[21] === 1,
      reel: frame[22]!,
      verified: frame[23] === 1,
      slip: frame[24] === 1,
      trusted: frame[25] === 1,
      identity,
      connected: frame[27] === 1,
      leaf: frame[28]!,
      intermediate,
      proof,
      permit: frame[31] === 1,
      certLamps: frame[32]!,
      answered: frame[33]!,
      text: this.decoder.decode(frame.subarray(HEADER)),
    }
    return this.current
  }
}
