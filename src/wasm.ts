type Runtime = WebAssembly.Exports & {
  memory: WebAssembly.Memory
  blood_alloc(size: number, alignment: number): number
  blood_free(address: number, size: number): void
  __wasm_call_ctors?: () => void
}

export function bindBlood(module: WebAssembly.Module) {
  if (WebAssembly.Module.imports(module).length) throw Error('Unexpected host dependencies')
  const api = new WebAssembly.Instance(module).exports as Runtime
  if (!(api.memory instanceof WebAssembly.Memory) ||
      typeof api.blood_alloc !== 'function' || typeof api.blood_free !== 'function') {
    throw Error('Incompatible Blood runtime')
  }
  api.__wasm_call_ctors?.()
  return api
}

export async function loadBlood(url: string) {
  const response = await fetch(url)
  if (!response.ok) throw Error(`Unable to load ${url} (HTTP ${response.status})`)
  return bindBlood(await WebAssembly.compile(await response.arrayBuffer()))
}

// The host owns this allocation. A call into Blood can grow memory, detaching
// all previous JS views. Never retain a view across a call.
export class Scratch {
  readonly address: number
  readonly size: number
  private readonly api: Runtime

  constructor(api: Runtime, size: number) {
    this.api = api
    this.size = size
    this.address = api.blood_alloc(size, 16) >>> 0
    if (!this.address || this.address + size > api.memory.buffer.byteLength) {
      throw Error('Unable to allocate simulation memory')
    }
  }

  view() {
    return new Uint8Array(this.api.memory.buffer, this.address, this.size)
  }

  free() {
    this.api.blood_free(this.address, this.size)
  }
}
