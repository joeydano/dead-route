// Local production benchmark. No instrumentation is served with the game
// other than a User Timing mark on the first controllable frame.
import assert from 'node:assert/strict'
import { statSync } from 'node:fs'
import os from 'node:os'
import { setTimeout as delay } from 'node:timers/promises'
import { chromium } from 'playwright'
import { preview } from 'vite'
import { harborRun } from './harbor-run.mjs'

const viewport = { width: 1280, height: 720 }
const headed = process.argv.includes('--headed')
const fullStation = process.argv.includes('--station')
const roomsToVisit = fullStation ? 10 : process.argv.includes('--harbor') ? 5 : 1
const percentile = (values, p) => values.toSorted((a, b) => a - b)[Math.ceil(values.length * p) - 1]
const round = n => Math.round(n * 100) / 100

async function coldLoad(browser) {
  const page = await browser.newPage({ viewport })
  page.setDefaultTimeout(7000)
  const cdp = await page.context().newCDPSession(page)
  await cdp.send('Network.enable')
  await cdp.send('Network.setCacheDisabled', { cacheDisabled: true })
  const errors = []
  const requests = []
  page.on('pageerror', error => errors.push(error.message))
  page.on('requestfailed', request => errors.push(request.url()))
  page.on('response', response => {
    requests.push(response.url())
    if (!response.ok()) errors.push(response.url())
  })
  await page.goto(server.resolvedUrls.local[0])
  await page.bringToFront()
  await page.waitForFunction(() => performance.getEntriesByName('relay-ready').length)
  await page.evaluate(() => document.fonts.ready)
  await page.waitForLoadState('networkidle')
  const load = await page.evaluate(() => {
    const entries = [...performance.getEntriesByType('navigation'), ...performance.getEntriesByType('resource')]
    return {
      readyMs: performance.getEntriesByName('relay-ready')[0].startTime,
      transferred: entries.reduce((n, entry) => n + entry.transferSize, 0),
      wasmTransferred: entries.find(entry => entry.name.endsWith('/game.wasm')).transferSize,
      resources: entries.map(e => [new URL(e.name).pathname, e.transferSize, e.encodedBodySize]),
    }
  })
  load.readyMs = round(load.readyMs)
  assert.deepEqual(errors, [])
  assert(requests.every(url => url.startsWith(server.resolvedUrls.local[0])))
  assert(load.resources.every(([, transferred]) => transferred > 0))
  return { page, load, errors }
}

// Real wall time, repeated sweeps along the open aisle below the console.
// Use the console, repair, walk west and then east through the door, replay.
async function play(page, signal) {
  const hold = async (key, ms) => {
    await page.keyboard.down(key)
    try { await delay(ms, null, { signal }) }
    finally { await page.keyboard.up(key) }
  }
  let repairs = 0, wins = 0
  try {
    while (!signal.aborted) {
      await hold('d', 1860)
      await hold('w', 660)
      await page.getByText('Use console', { exact: true }).waitFor()
      await page.keyboard.press('e')
      const field = page.getByRole('textbox', { name: 'Command' })
      for (const command of ['ip route', 'ping 192.168.20.15', 'ip route replace default via 192.168.10.1']) {
        await field.pressSequentially(command, { delay: 8 })
        await field.press('Enter')
      }
      await page.locator('#terminal .signal', { hasText: /^ONLINE$/ }).waitFor()
      if (signal.aborted) break
      repairs++
      await page.keyboard.press('Escape')
      await hold('a', 2420)
      await page.keyboard.down('d')
      try { await page.locator('#ending').waitFor() }
      finally { await page.keyboard.up('d') }
      if (signal.aborted) break
      wins++
      await page.keyboard.press('r')
    }
  } catch (error) {
    if (error.name !== 'AbortError') throw error
  }
  return { repairs, wins }
}

async function sample(page) {
  const stop = new AbortController()
  const frames = page.evaluate(count => new Promise(resolve => {
    const station = document.querySelector('#stop-number')
    const ending = document.querySelector('#ending')
    const chart = document.querySelector('#chart')
    const rooms = {}
    let first, previous, arrival
    let visible = true
    const observe = now => {
      visible &&= document.visibilityState === 'visible' && document.hasFocus()
      first ??= now
      // Keep entry frames and any stalls. Attribute an interval to the
      // station visible at the end of it, including first-visit drawing.
      const id = station.textContent
      if (previous !== undefined) (rooms[id] ??= []).push(now - previous)
      previous = now
      if (count === 10 && id === '10' && chart.open) arrival ??= now
      const done = count === 10 ? arrival !== undefined && now - arrival >= 3100
        : count === 5 ? id === '05' && ending.open : now - first >= 30_000
      if (!done) requestAnimationFrame(observe)
      else resolve({ rooms, visible, durationMs: now - first })
    }
    requestAnimationFrame(observe)
  }), roomsToVisit).finally(() => stop.abort())
  const [{ rooms, visible, durationMs }, actions] = await Promise.all([
    frames, roomsToVisit > 1 ? harborRun(page, fullStation) : play(page, stop.signal),
  ])
  assert(visible, 'Window lost focus or visibility. Repeat the run in the foreground.')
  assert(actions.repairs > 0 && actions.wins > 0)
  if (roomsToVisit > 1) {
    assert.equal(Object.keys(rooms).length, roomsToVisit)
    console.table(Object.entries(rooms).map(([station, times]) => ({ station, ...summary(times) })))
  }
  return { durationMs: round(durationMs), ...actions, ...summary(Object.values(rooms).flat()) }
}

function summary(intervals) {
  const over = intervals.filter(t => t > 33)
  return {
    intervals: intervals.length,
    p50: round(percentile(intervals, 0.50)), p95: round(percentile(intervals, 0.95)),
    max: round(Math.max(...intervals)), over33: over.length, over33Percent: round(100 * over.length / intervals.length),
  }
}

const server = await preview({ preview: { port: 4181, strictPort: true } })
let browser
try {
  browser = await chromium.launch({ headless: !headed })
  const loads = []
  let run
  for (let n = 0; n < 3; n++) {
    run = await coldLoad(browser)
    loads.push(run.load)
    if (n < 2) await run.page.close()
  }
  const { page, errors } = run
  const platform = await page.evaluate(async () => {
    const canvas = document.querySelector('canvas')
    const gl = canvas.getContext('webgl') || canvas.getContext('webgl2')
    const info = gl?.getExtension('WEBGL_debug_renderer_info')
    const times = []
    for (let n = 0; n < 61; n++) times.push(await new Promise(requestAnimationFrame))
    return {
      renderer: info ? gl.getParameter(info.UNMASKED_RENDERER_WEBGL) : 'Canvas or unavailable',
      measuredHz: Math.round(60000 / (times[60] - times[0])),
      display: [screen.width, screen.height], pixelRatio: devicePixelRatio,
    }
  })
  console.log({ os: os.platform() + ' ' + os.release(), cpu: os.cpus()[0].model, memoryGiB: round(os.totalmem() / 2 ** 30),
    chromium: browser.version(), headed, viewport, ...platform })
  console.table(loads.map(({ resources, ...row }) => row))
  console.table(loads[2].resources.map(([path, transfer, body]) => ({ path, transfer, body })))
  console.log({ medianReadyMs: percentile(loads.map(l => l.readyMs), .5), wasmBytes: statSync('dist/game.wasm').size })
  console.log(await sample(page))
  assert.deepEqual(errors, [])
} finally {
  await browser?.close()
  await server.close()
}
