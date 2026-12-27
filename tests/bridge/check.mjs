import assert from 'node:assert/strict'
import { chromium } from 'playwright'
import { createServer } from 'vite'

// This probe imports only the local adapter. Never replace a running game
// server's optimized Phaser bundle when the probe starts or shuts down.
const server = await createServer({
  cacheDir: '.tools/vite-bridge',
  optimizeDeps: { noDiscovery: true, include: [] },
  server: { port: 0, hmr: false, watch: null },
})
await server.listen()
let browser
try {
  browser = await chromium.launch()
  const page = await browser.newPage()
  await page.goto(new URL('tests/bridge/', server.resolvedUrls.local[0]).href)
  const result = await page.evaluate(async () => {
    const { loadBlood, Scratch } = await import('/dead-route/src/wasm.ts')
    const api = await loadBlood('probe.wasm')
    const scratch = new Scratch(api, 272 + 272)
    const echo = (message, capacity = 272) => {
      const bytes = new TextEncoder().encode(message)
      scratch.view().set(bytes)
      const n = api.bridge_echo(scratch.address, bytes.length, scratch.address + 272, capacity)
      if (n > capacity) throw Error('Reply exceeds output capacity')
      return new TextDecoder('utf-8', { fatal: true }).decode(scratch.view().subarray(272, 272 + n))
    }
    try {
      const first = echo('ping · λ / 线路')
      api.memory.grow(1)
      return {
        exports: Object.keys(api), a: api.bridge_root(5), b: api.bridge_root(49),
        first, boundary: echo('é'.repeat(128)), tooLong: echo('é'.repeat(128) + 'x'),
        tooSmall: echo('ping', 2),
        missing: await loadBlood('missing.wasm').catch(error => error.message),
      }
    } finally {
      scratch.free()
    }
  })
  console.log('No imports. Exports:', result.exports.join(', '))
  assert.deepEqual([result.a, result.b], [47, 27])
  assert.equal(result.first, 'Received · ping · λ / 线路')
  assert.equal(result.boundary, 'Received · ' + 'é'.repeat(128))
  assert.equal(result.tooLong, '')
  assert.equal(result.tooSmall, '')
  assert.match(result.missing, /Unable to load missing.wasm \(HTTP 404\)/)
  console.log('Chromium', browser.version(), 'passed integer, UTF-8, growth, bounds and missing file checks')
} finally {
  await browser?.close()
  await server.close()
}
