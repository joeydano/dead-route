import { expect, test, type Page } from '@playwright/test'
import { approachConsole, boot, capture, closeTerminal, consoleAt, interact, position, select, submit, walk } from './player.ts'
import { crossSignalHouse } from './signal.ts'

test('the clinic route can go online first, without claiming ferry or Dispatch progress', async ({ page }) => {
  test.setTimeout(95_000)
  await boot(page)
  await page.keyboard.press('m')
  await expect(page.locator('#chart')).toBeInViewport({ ratio: 1 })
  await expect(page.locator('#pins button')).toHaveCount(10)
  await expect(page.locator('#stops button:visible')).toHaveCount(5)
  await page.keyboard.press('ArrowRight')
  await expect(page.locator('#signal-view')).toHaveAttribute('aria-pressed', 'true')
  await page.keyboard.press('Tab')
  await page.keyboard.press('Tab')
  await expect(page.locator('#station-6')).toBeFocused()
  await page.keyboard.press('Enter')
  await page.clock.runFor(64)
  await crossSignalHouse(page)
  await expect(page.locator('#radio')).toContainText('secure line')
  await expect(page.locator('#next')).toContainText('01 · The Silent Relay')
  await page.keyboard.press('m')
  await expect(page.locator('#station-count')).toHaveText('5 / 10 restored')
  await expect(page.locator('#progress')).toHaveText('5 / 5 stations clear')
  await page.locator('#hub').click()
  await expect(page.locator('#progress')).toHaveText('0 / 5 shared services online')
  await expect(page.locator('#services .lit')).toHaveCount(0)
  await page.keyboard.press('Escape')
  await page.keyboard.press('Enter')
  await page.clock.runFor(64)
  await expect(page.locator('#district-label')).toContainText('Harbor · 0/5')
})

test('Dispatch lights a pair only after both crossings and keeps it through a practice replay', async ({ page }) => {
  await boot(page)
  await approachConsole(page)
  await consoleAt(page, '192.168.20.15')
  await submit(page, 'ip route replace default via 192.168.10.1')
  await closeTerminal(page)
  await page.keyboard.press('m')
  await expect(page.locator('#station-count')).toHaveText('0 / 10 restored')
  await page.keyboard.press('Escape')
  await walk(page, 'd', 3408)
  await expect(page.locator('#connection')).toContainText('08 · The Far End')
  await page.keyboard.press('m')
  await page.keyboard.press('ArrowLeft')
  await expect(page.locator('#dispatch-view')).toBeFocused()
  const row = page.locator('#services button').filter({ hasText: 'Mast control' })
  await expect(row).toContainText('Go 08')
  await page.keyboard.press('Tab')
  await expect(row).toBeFocused()
  await expect(page.locator('#pins .paired')).toHaveText(['01', '08'])
  await expect(page.locator('#dispatch')).toContainText('opposite ends')
  await expect(page.locator('#trace')).toHaveAttribute('d', /^M/)
  await expect(page.locator('#delivery')).toBeHidden()
  await row.click()
  await page.clock.runFor(64)
  await expect(page.locator('#stop-number')).toHaveText('08')
  await walk(page, 'w', 1008)
  await interact(page, 'Collect radio slip')
  await walk(page, 's', 288)
  await walk(page, 'd', 1840)
  await consoleAt(page, 'mast.harbor.test')
  for (const text of ['link use dawn', 'link host tern-72', 'link open']) await submit(page, text)
  await closeTerminal(page)
  await walk(page, 'd', 2752)
  await expect(page.locator('#connection')).toContainText('Mast control online')
  await page.keyboard.press('m')
  await page.locator('#hub').click()
  await expect(page.locator('#progress')).toHaveText('1 / 5 shared services online')
  await expect(row).toBeDisabled()
  await expect(page.locator('#services button:disabled')).toHaveCount(1)
  await page.locator('#pin-8').click()
  await page.clock.runFor(64)
  await expect(page.locator('footer .signal')).toHaveText('CLOSED')
  await walk(page, 'd', 1840)
  await walk(page, 'w', 512)
  await consoleAt(page, 'mast.harbor.test')
  await submit(page, 'link host tern-72')
  await expect(page.getByRole('log')).toContainText('independent host record')
  await closeTerminal(page)
  await page.keyboard.press('m')
  await expect(page.locator('#station-count')).toHaveText('2 / 10 restored')
  await expect(page.locator('#pin-8')).toHaveClass(/lit/)
  await page.locator('#dispatch-view').click()
  await expect(row).toBeDisabled()
})

// Compare the green and red channels on each luminous ring. No internal
// state reads, and the textual check below is independent of the artwork.
async function lamps(page: Page, pattern: string) {
  await page.clock.runFor(80)
  await expect.poll(async () => {
    const { width, height, data } = await capture(page)
    let result = ''
    for (const center of [118, 148, 178, 208]) {
      let balance = 0
      for (let y = 54; y < 70; y++) {
        for (let x = center - 8; x < center + 8; x++) {
          const i = 4 * (Math.round(y * height / 264) * width + Math.round(x * width / 496))
          balance += data[i + 1]! - data[i]!
        }
      }
      result += balance > 0 ? '+' : '-'
    }
    return result
  }).toBe(pattern)
}

test('certificate lamps identify the failing check and a lost path blocks the west gate', async ({ page }) => {
  await boot(page)
  await select(page, 9)
  await lamps(page, '+-+-')
  await walk(page, 'w', 1232)
  await walk(page, 's', 600)
  await walk(page, 'a', 2128)
  for (const [edit, pattern, reason] of [
    ['cert chain bay', '+-++', 'expired'],
    ['cert leaf c18', '+-++', 'not yet valid'],
    ['cert leaf c14', '-+++', 'wrong name'],
    ['cert leaf c16', '++-+', 'client only'],
    ['cert leaf c15', '++++', 'Clinic link ready'],
    ['cert chain none', '+++-', 'missing intermediate'],
  ] as const) {
    await consoleAt(page, 'clinic.harbor.test')
    await submit(page, edit)
    await expect(page.locator('#transcript > div').last()).toContainText(reason)
    await closeTerminal(page)
    await lamps(page, pattern)
  }
  await walk(page, 'a', 2210)
  await interact(page, 'Inspect door')
  await expect(page.locator('#message')).toContainText('clinic.harbor.test')
  const blocked = await position(page)
  await walk(page, 'a', 512)
  expect(await position(page)).toEqual(blocked)
  await expect(page.locator('#ending')).toBeHidden()
})

test('wrong recipient, correct recipient, and a fresh seal that unloads the tube', async ({ page }) => {
  await boot(page)
  await select(page, 6)
  await walk(page, 'd', 960)
  await walk(page, 'w', 640)
  for (const [key, expected] of [['reed', 'Stores could open'], ['iris', 'Clinic pouch loaded']] as const) {
    await consoleAt(page, 'Clinic roster')
    await submit(page, 'pouch seal ' + key)
    await closeTerminal(page)
    await walk(page, 'd', 2176)
    await walk(page, 'w', 832)
    await interact(page, 'Load mail tube')
    await expect(page.locator('#message')).toContainText(expected)
    await walk(page, 's', 624)
    await walk(page, 'a', 2176)
    await expect(page.locator('footer .signal')).toHaveText(key === 'iris' ? 'LOADED' : 'EMPTY')
  }
  await consoleAt(page, 'Clinic roster')
  await submit(page, 'pouch seal reed')
  await expect(page.locator('#terminal .signal')).toHaveText('EMPTY')
  await closeTerminal(page)
  await walk(page, 'd', 4016)
  await interact(page, 'Inspect door')
  await expect(page.locator('#ending')).toBeHidden()
})

test('the badge reader cancels cleanly and changing proof invalidates a permit', async ({ page }) => {
  await boot(page)
  await select(page, 10)
  await walk(page, 'w', 720)
  await walk(page, 'a', 800)
  await interact(page, 'Meet Nia')
  await page.keyboard.press('Escape')
  await expect(page.locator('#room')).toBeFocused()
  await interact(page, 'Meet Nia')
  await page.locator('#phrase').click()
  await walk(page, 's', 624)
  await walk(page, 'd', 2336)
  await consoleAt(page, 'Nia · crate 17')
  await submit(page, 'shift request pickup')
  await closeTerminal(page)
  await expect(page.locator('footer .signal')).toHaveText('PERMITTED')
  await walk(page, 'a', 2336)
  await walk(page, 'w', 624)
  await interact(page, 'Meet Nia')
  await page.locator('#fob').click()
  await expect(page.locator('footer .signal')).toHaveText('NO PERMIT')
  await page.keyboard.press('m')
  await expect(page.locator('#station-count')).toHaveText('0 / 10 restored')
  await page.keyboard.press('0')
  await page.clock.runFor(64)
  await expect(page.locator('#notice')).toBeHidden()
})
