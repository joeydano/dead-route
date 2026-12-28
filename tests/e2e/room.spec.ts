import { expect, test, type Page } from '@playwright/test'
import { PNG } from 'pngjs'

import { approachConsole, boot, capture, closeTerminal, firstFrame, initial, position, submit, walk } from './player.ts'

const repair = 'ip route replace default via 192.168.10.1'

async function openTerminal(page: Page) {
  await page.keyboard.press('e')
  await expect(page.locator('#terminal')).toBeInViewport({ ratio: 1 })
  await expect(page.locator('#terminal')).toContainText('192.168.20.15')
  await expect(page.locator('#command')).toBeFocused()
}

async function blockedExit(page: Page) {
  await walk(page, 'ArrowRight', 3040)
  await expect(page.locator('#prompt')).toHaveText('E Inspect door')
  const reached = await position(page)
  expect(reached.x).toBeGreaterThan(410)
  await walk(page, 'ArrowRight', 864)
  const held = await position(page)
  expect(held.x).toBe(reached.x)
  // Permit one logical pixel of movement between walk and idle frames.
  expect(Math.abs(held.y - reached.y)).toBeLessThanOrEqual(1)
  await expect(page.locator('#ending')).toBeHidden()
}

async function finish(page: Page) {
  await expect(page.locator('footer .signal')).toHaveText('ONLINE')
  await expect(page.locator('#ending')).toBeHidden()
  await walk(page, 'd', 3408)
  await expect(page.getByRole('heading', { name: 'Relay restored' })).toBeVisible()
  await expect(page.locator('#ending')).toContainText('192.168.10.0/24')
  await expect(page.locator('#router')).toContainText('192.168.10.1 192.168.20.1')
  await expect(page.locator('#next')).toBeFocused()
  // The simulation has finished. Never strand the player outside the debrief.
  for (let i = 0; i < 3; i++) await page.keyboard.press('Escape')
  await expect(page.locator('#next')).toBeFocused()
  await page.locator('#replay').press('Enter')
  await page.clock.runFor(64)
  await expect(page.locator('#ending')).toBeHidden()
  await expect(page.locator('#objective')).toHaveText(initial)
  await expect(page.locator('footer .signal')).toHaveText('OFFLINE')
}

test('R1–R7 • inspect the fault, repair, cross and replay', async ({ page }) => {
  const problems: string[] = []
  const requests: string[] = []
  page.on('pageerror', error => problems.push(error.message))
  page.on('console', msg => { if (msg.type() === 'error') problems.push(msg.text()) })
  page.on('response', response => { if (!response.ok()) problems.push(response.url()) })
  page.on('requestfailed', request => problems.push(request.url()))
  page.on('request', request => requests.push(request.url()))
  await boot(page)
  const spawn = await position(page)
  await walk(page, 'w', 1808)
  await expect(page.locator('#prompt')).toHaveText('E Inspect router')
  expect((await position(page)).y).toBeGreaterThan(86)
  await page.keyboard.press('e')
  await expect(page.getByRole('status').filter({ hasText: 'LAN router' })).toHaveText('LAN router · 192.168.10.1/24')
  await page.keyboard.press('Escape')
  await walk(page, 'ArrowDown', 1104)
  await approachConsole(page)
  await blockedExit(page)
  await page.keyboard.press('e')
  await expect(page.locator('#message')).toHaveText('Authorization offline · controller 192.168.20.15')
  await page.keyboard.press('Escape')
  await walk(page, 'a', 2144)
  const before = await position(page)
  await openTerminal(page)
  await page.keyboard.down('a')
  await page.clock.runFor(600)
  await page.keyboard.up('a')
  await page.keyboard.type('wsd')
  await expect(page.locator('#command')).toHaveValue('awsd')
  await page.keyboard.press('Enter')
  await closeTerminal(page)
  await page.clock.runFor(96)
  expect(await position(page)).toEqual(before)
  await openTerminal(page)
  const log = page.getByRole('log')
  const priorRequests = requests.length
  await submit(page, 'help')
  await expect(log).toContainText('ip route replace default via <IPv4>')
  await expect(log).toContainText('the controller service separately.')
  await submit(page, 'ip addr')
  await expect(log).toContainText('192.168.10.20/24')
  await submit(page, 'ping 192.168.10.1')
  await expect(log).toContainText('Reply from 192.168.10.1')
  await submit(page, 'ping 192.168.20.15')
  await expect(log).toContainText('Next hop 192.168.10.254 does not answer')
  await submit(page, 'ip route replace default via 192.168.10.99')
  await expect(page.locator('#terminal .signal')).toHaveText('OFFLINE')
  await submit(page, 'ip route replace default via 192.168.20.1')
  await submit(page, 'ip route')
  await expect(log).toContainText('default via 192.168.10.99')
  await submit(page, '  ip  route replace  default via 192.168.10.1 ')
  await expect(page.locator('#terminal .signal')).toHaveText('ONLINE')
  await submit(page, 'ping 192.168.20.15')
  await expect(log).toContainText('Reply from 192.168.20.15')
  expect(requests.length).toBe(priorRequests)
  await closeTerminal(page)
  await finish(page)
  expect(await position(page)).toEqual(spawn)
  await approachConsole(page)
  await openTerminal(page)
  await expect(log).not.toContainText('ping')
  await page.keyboard.press('ArrowUp')
  await expect(page.locator('#command')).toHaveValue('')
  await submit(page, 'ip route')
  await expect(log).toContainText('default via 192.168.10.254')
  expect(problems).toEqual([])
  expect(requests.filter(url => !url.startsWith('http://127.0.0.1:4177/dead-route/'))).toEqual([])
})

test('R5–R7 • smoke • repair without ping, relock, reopen and replay', async ({ page }) => {
  await boot(page)
  await page.keyboard.press('h')
  await expect(page.locator('#message')).toHaveText('Compare the address on the rack with the controller address. Which one shares your /24?')
  await page.locator('#hint').click()
  await expect(page.locator('#message')).toContainText('Check which next hop ip route uses')
  await page.keyboard.press('Escape')
  await approachConsole(page)
  await openTerminal(page)
  await page.locator('#console-hint').click()
  await expect(page.locator('#terminal-hint')).toContainText(repair)
  await expect(page.locator('#terminal .signal')).toHaveText('OFFLINE')
  await submit(page, repair)
  await expect(page.locator('#terminal .signal')).toHaveText('ONLINE')
  await submit(page, 'ip route replace default via 192.168.10.254')
  await expect(page.locator('#terminal .signal')).toHaveText('OFFLINE')
  await closeTerminal(page)
  await blockedExit(page)
  await walk(page, 'a', 2112)
  await openTerminal(page)
  await submit(page, repair)
  await closeTerminal(page)
  await finish(page)
  await page.keyboard.press('h')
  await expect(page.locator('#notice-label')).toHaveText('Hint 1 / 3')
  await page.keyboard.press('Escape')
  await approachConsole(page)
  await openTerminal(page)
  await submit(page, repair)
  await page.reload()
  await firstFrame(page)
  await expect(page.locator('footer .signal')).toHaveText('OFFLINE')
  await expect(page.locator('#terminal')).toBeHidden()
  await expect(page.locator('#prompt')).toBeHidden()
})

test('R3 • smoke • native Escape closes one dialog at a time and leaves an idle room alone', async ({ page }) => {
  await boot(page)
  // Observe the browser events after the game's listeners have run. A manual
  // close inside a canceled request would look identical in a screenshot.
  const requests = await page.evaluateHandle(() => {
    const seen: { panel: string, prevented: boolean }[] = []
    for (const panel of document.querySelectorAll('dialog')) {
      panel.addEventListener('cancel', e => seen.push({ panel: panel.id, prevented: e.defaultPrevented }))
    }
    return seen
  })
  await approachConsole(page)
  await openTerminal(page)
  await submit(page, 'ip addr')
  await page.locator('#console-hint').click()
  await expect(page.locator('#terminal-hint')).toBeVisible()
  const command = page.locator('#command')
  await command.fill('ip rou')
  await page.locator('#console-guide').click()
  await expect(page.locator('#book')).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(page.locator('#book')).toBeHidden()
  await expect(command).toBeFocused()
  await expect(command).toHaveValue('ip rou')
  await closeTerminal(page)
  await openTerminal(page)
  await expect(page.locator('#terminal-hint')).toBeHidden()
  await expect(command).toHaveValue('ip rou')
  await page.keyboard.press('ArrowUp')
  await expect(command).toHaveValue('ip addr')
  await page.keyboard.press('ArrowDown')
  await expect(command).toHaveValue('ip rou')
  await page.getByRole('button', { name: 'Close terminal' }).click()
  await expect(page.locator('#room')).toBeFocused()
  await page.keyboard.press('m')
  await page.keyboard.press('Escape')
  await expect(page.locator('#chart')).toBeHidden()
  await expect(page.locator('#room')).toBeFocused()
  expect(await requests.jsonValue()).toEqual([
    { panel: 'book', prevented: false },
    { panel: 'terminal', prevented: false },
    { panel: 'chart', prevented: false },
  ])
  await page.locator('#map').focus()
  await page.keyboard.press('Escape')
  await expect(page.locator('#map')).toBeFocused()
  await walk(page, 's', 864)
  await expect(page.locator('#prompt')).toBeHidden()
})

test('R3 • fullscreen may use Escape before the console receives it', async ({ page }) => {
  await boot(page)
  await approachConsole(page)
  const toggle = page.locator('#fullscreen')
  await toggle.click()
  await expect(toggle).toHaveAttribute('aria-label', 'Exit fullscreen')
  await openTerminal(page)
  await page.locator('#command').fill('ip rou')
  await page.keyboard.press('Escape')
  // The browser can leave fullscreen first or pass the key to the dialog.
  await expect.poll(() => page.evaluate(() =>
    Boolean(document.fullscreenElement && document.querySelector('#terminal[open]')),
  )).toBe(false)
  if (await page.locator('#terminal').isVisible()) {
    await expect(toggle).toHaveAttribute('aria-label', 'Enter fullscreen')
    await expect(page.locator('#command')).toHaveValue('ip rou')
    await closeTerminal(page)
  }
  await expect(page.locator('#room')).toBeFocused()
})

test('R3–R4 • markup, input bounds, history, clear and scrollback', async ({ page }) => {
  await boot(page)
  await approachConsole(page)
  await openTerminal(page)
  const log = page.getByRole('log')
  await submit(page, 'help')
  await expect(log.getByText(/The door shares/)).toBeInViewport({ ratio: 1 })
  await expect(log.getByText(/Ping checks for a reply/)).toBeInViewport({ ratio: 1 })
  const payload = '<img src="x" onerror="alert(1)">'
  await submit(page, payload)
  await expect(log).toContainText(payload)
  await expect(log.locator('img')).toHaveCount(0)
  await submit(page, repair.padEnd(257))
  await expect(log).toContainText('exceeds 256 UTF-8 bytes')
  await expect(page.locator('#terminal .signal')).toHaveText('OFFLINE')
  await submit(page, 'é'.repeat(129))
  await expect(log.locator('.rejected').last()).toContainText('exceeds 256')
  await submit(page, repair.padEnd(256))
  await expect(page.locator('#terminal .signal')).toHaveText('ONLINE')
  await submit(page, 'clear')
  await expect(log).toBeEmpty()
  await expect(page.locator('#terminal .signal')).toHaveText('ONLINE')
  await page.keyboard.press('ArrowUp')
  await expect(page.locator('#command')).toHaveValue('clear')
  await page.keyboard.press('ArrowUp')
  await expect(page.locator('#command')).toHaveValue(repair.padEnd(256))
  await page.keyboard.press('ArrowDown')
  await page.keyboard.press('ArrowDown')
  await expect(page.locator('#command')).toHaveValue('')
  for (let i = 1; i <= 51; i++) await submit(page, 'ping 192.168.10.' + i)
  await expect(log.locator('div')).toHaveCount(100)
  await expect(log.locator('div').first()).toHaveText('$ ping 192.168.10.2')
  await closeTerminal(page)
  await openTerminal(page)
  await expect(log.locator('div').first()).toHaveText('$ ping 192.168.10.2')
})

test('R1 • normalized diagonals, walls and clearing held keys on blur', async ({ page }) => {
  await boot(page)
  const start = await position(page)
  await page.keyboard.down('w')
  await page.keyboard.down('d')
  await page.clock.runFor(608)
  await page.keyboard.up('w')
  await page.keyboard.up('d')
  await page.clock.runFor(64)
  const diagonal = await position(page)
  const distance = Math.hypot(diagonal.x - start.x, diagonal.y - start.y)
  expect(distance).toBeGreaterThan(47)
  expect(distance).toBeLessThan(56)
  await walk(page, 's', 1616)
  const boundary = await position(page)
  expect(boundary.y).toBeLessThan(232)
  await walk(page, 's', 640)
  expect(await position(page)).toEqual(boundary)
  await page.keyboard.down('w')
  await page.clock.runFor(320)
  await page.evaluate(() => window.dispatchEvent(new Event('blur')))
  await page.clock.runFor(64)
  const stopped = await position(page)
  await page.clock.runFor(512)
  expect(await position(page)).toEqual(stopped)
  await page.keyboard.up('w')
})

test('R1–R3 • reach the console from the rack without obscuring the technician', async ({ page }) => {
  await boot(page)
  await walk(page, 'w', 1600)
  await walk(page, 'd', 1856)
  await walk(page, 's', 208)
  const prompt = page.locator('#prompt')
  await expect(prompt).toHaveText('E Use console')
  const label = (await prompt.boundingBox())!
  const room = (await page.locator('canvas').boundingBox())!
  // Even on the northern edge of the interaction zone, leave the full sprite clear.
  expect(label.y + label.height).toBeLessThan(room.y + room.height * 74 / 264)
  await openTerminal(page)
  await closeTerminal(page)
  await walk(page, 's', 864)
  await expect(prompt).toHaveText('E Use console')
  await walk(page, 'd', 1104)
  await expect(prompt).toBeHidden()
})

test('R5 • the shutter follows the lock and respects reduced motion', async ({ page }) => {
  await boot(page)
  await approachConsole(page)
  const reduced = await page.evaluate(() => matchMedia('(prefers-reduced-motion: reduce)').matches)
  // Look inside the shutter, away from the warning lights on its frame.
  function door({ data, width, height }: PNG) {
    let lock = 0, arrows = 0
    for (let y = 134; y < 157; y++) {
      for (let x = 438; x < 471; x++) {
        const i = 4 * (Math.round(y * height / 264) * width + Math.round(x * width / 496))
        if (data[i]! > 200 && data[i + 1]! < 120) lock++
        if (data[i + 1]! > 205 && data[i + 2]! > 150) arrows++
      }
    }
    return { lock: lock > 40, arrows: arrows > 40 }
  }
  const closed = { lock: true, arrows: false }
  const open = { lock: false, arrows: true }
  // Firefox can present the previous canvas while the compositor catches
  // up. Poll only the visible image, leaving the simulation clock paused.
  async function seeDoor(expected: ReturnType<typeof door>) {
    let frame!: PNG
    await expect.poll(async () => {
      frame = await capture(page)
      return door(frame)
    }).toEqual(expected)
    return frame
  }
  const start = await seeDoor(closed)
  await page.clock.runFor(704)
  await expect.poll(async () => start.data.equals((await capture(page)).data)).toBe(reduced)
  await openTerminal(page)
  await submit(page, repair)
  await closeTerminal(page)
  await page.clock.runFor(64)
  const early = await seeDoor(reduced ? open : closed)
  await page.clock.runFor(640)
  const settled = await seeDoor(open)
  expect(early.data.equals(settled.data)).toBe(reduced)
  await openTerminal(page)
  await submit(page, 'ip route replace default via 192.168.10.99')
  await closeTerminal(page)
  await page.clock.runFor(64)
  await seeDoor(closed)
})

test('an interrupted simulation download can be retried by reloading the game', async ({ page }) => {
  await page.route('**/dead-route/game.wasm', route => route.abort(), { times: 1 })
  await page.goto('./')
  await expect(page.getByRole('alert')).toContainText('Check your connection and reload.')
  await expect(page.locator('canvas')).toHaveCount(0)
  await page.reload()
  await expect(page.locator('#map')).toBeEnabled()
  await expect(page.locator('#startup')).toBeHidden()
})

test('missing WASM gives a readable startup error', async ({ page }) => {
  await page.route('**/dead-route/game.wasm', route => route.fulfill({ status: 404 }))
  await page.goto('./')
  await expect(page.getByRole('alert')).toContainText('Unable to start the relay')
  await expect(page.getByRole('alert')).toContainText('game.wasm (HTTP 404)')
  await expect(page.locator('canvas')).toHaveCount(0)
})

test('an HTML fallback in place of WASM identifies the broken asset', async ({ page }) => {
  await page.route('**/dead-route/game.wasm', route => route.fulfill({
    status: 200, contentType: 'text/html', body: '<!doctype html><title>Game</title>',
  }))
  await page.goto('./')
  await expect(page.getByRole('alert')).toContainText('game.wasm is not a valid WebAssembly module')
  await expect(page.locator('canvas')).toHaveCount(0)
})
