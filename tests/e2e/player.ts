import { expect, type Page } from '@playwright/test'
import { PNG } from 'pngjs'

export const initial = 'Restore contact with the door controller'

// Advance actual keyboard input by simulated frame time. No game hooks or wall-clock sleeps.
export async function walk(page: Page, key: string, ms: number) {
  await page.keyboard.down(key)
  await page.clock.runFor(ms)
  await page.keyboard.up(key)
  await page.clock.runFor(48)
}

export async function firstFrame(page: Page) {
  // The network and WebAssembly compiler run outside the virtual clock.
  // Step through startup until Phaser has actually drawn the room.
  await expect.poll(async () => {
    await page.clock.runFor(64)
    return page.locator('#hint').isEnabled()
  }, { intervals: [10, 20, 40, 80] }).toBe(true)
  await page.clock.runFor(64)
  await expect(page.locator('#startup')).toBeHidden()
}

export async function boot(page: Page) {
  const epoch = new Date('2026-01-01T00:00:00Z')
  await page.clock.install({ time: epoch })
  await page.clock.pauseAt(new Date(epoch.getTime() + 2000))
  await page.goto('./')
  await firstFrame(page)
  await expect(page.locator('#objective')).toHaveText(initial)
  await expect(page.locator('footer .signal')).toHaveText('OFFLINE')
  await expect(page.locator('#controls')).toBeInViewport({ ratio: 1 })
  await expect(page.locator('#hint')).toBeInViewport({ ratio: 1 })
  await expect(page.locator('#canvas canvas')).toBeInViewport({ ratio: 1 })
}

export async function capture(page: Page) {
  const rect = (await page.locator('#canvas canvas').boundingBox())!
  return PNG.sync.read(await page.screenshot({ clip: rect }))
}

// Locate the orange hard hat from the rendered pixels, independent of internal coordinates.
function hat({ data, width, height }: PNG) {
  let left = width, right = 0, top = height
  for (let i = 0; i < data.length; i += 4) {
    if (data[i] !== 255 || data[i + 1] !== 138 || data[i + 2] !== 40) continue
    const x = (i / 4) % width
    left = Math.min(left, x)
    right = Math.max(right, x)
    top = Math.min(top, Math.floor(i / (4 * width)))
  }
  expect(left, 'Technician should be visible').toBeLessThan(right)
  return { x: Math.round((right + left) * 248 / width), y: Math.round(top * 264 / height) + 28 }
}

// With the game clock frozen, wait for two identical helmet positions.
// Firefox can briefly present the last moving frame after keyup.
export async function position(page: Page) {
  let previous = hat(await capture(page))
  await expect.poll(async () => {
    const point = hat(await capture(page))
    const stable = previous.x === point.x && previous.y === point.y
    previous = point
    return stable
  }, { intervals: [10, 30, 60] }).toBe(true)
  return previous
}

export async function submit(page: Page, text: string) {
  const field = page.getByRole('textbox', { name: 'Command' })
  await expect(field).toBeFocused()
  await field.fill(text)
  await page.keyboard.press('Enter')
  await expect(field).toHaveValue('')
}

export async function approachConsole(page: Page) {
  await walk(page, 'd', 1872)
  await walk(page, 'w', 704)
  await expect(page.locator('#prompt')).toHaveText('E Use console')
}

export async function closeTerminal(page: Page) {
  await page.keyboard.press('Escape')
  await expect(page.locator('#terminal')).toBeHidden()
  await expect(page.locator('#room')).toBeFocused()
}

export async function select(page: Page, room: number) {
  await page.keyboard.press('m')
  await expect(page.locator('#chart')).toBeVisible()
  await page.keyboard.press(String(room % 10))
  await page.clock.runFor(64)
  await expect(page.locator('#chart')).toBeHidden()
  await expect(page.locator('#stop-number')).toHaveText(String(room).padStart(2, '0'))
  await expect(page.locator('#room')).toBeFocused()
}

export async function interact(page: Page, text: string) {
  await expect(page.locator('#prompt')).toHaveText('E ' + text)
  await page.keyboard.press('e')
}

export async function consoleAt(page: Page, subject: string) {
  await interact(page, 'Use console')
  await expect(page.locator('#terminal')).toBeInViewport({ ratio: 1 })
  await expect(page.locator('#device')).toHaveText(subject)
  await expect(page.locator('#command')).toBeFocused()
}

export async function next(page: Page, title: string, station: number) {
  await expect(page.locator('#end-title')).toHaveText(title)
  await expect(page.locator('#ending')).toBeInViewport({ ratio: 1 })
  await expect(page.locator('#further a')).toHaveAttribute('target', '_blank')
  await expect(page.locator('#next')).toBeFocused()
  await page.keyboard.press('Enter')
  await page.clock.runFor(64)
  await expect(page.locator('#stop-number')).toHaveText(String(station).padStart(2, '0'))
  await expect(page.locator('#room')).toBeFocused()
  await expect(page.locator('#ending')).toBeHidden()
  await expect(page.locator('#station')).not.toHaveClass(/online/)
}
