import { expect, test } from '@playwright/test'
import { pathToFileURL } from 'node:url'
import { missions, numberOf } from '../../src/missions.ts'
import { stations } from '../../src/simulation.ts'

// The atlas must still work when opened from disk. Compare its playable
// district names and room pairs with the shipped game before going offline.
test('offline atlas keeps both layouts, current services and future incidents distinct', async ({ page }) => {
  await page.goto('./')
  await page.locator('#map').click()
  await page.locator('#dispatch-view').click()
  const labels = await page.locator('#services button').evaluateAll(rows =>
    rows.map(row => row.getAttribute('aria-label')!))
  expect(labels).toHaveLength(5)

  const file = pathToFileURL('docs/station-atlas.html').href
  const errors: string[] = []
  page.on('request', req => { if (req.url() !== file) errors.push(req.url()) })
  page.on('pageerror', error => errors.push(error.message))
  await page.context().setOffline(true)
  await page.goto(file)
  const cards = page.locator('#cards')
  const inspect = page.locator('#inspect')
  const sites = ['harbor', 'signal', 'wind', 'dock', 'yard', 'forge']
  for (const [index, site] of sites.entries()) {
    await page.locator('#site-' + site).click()
    await expect(cards.locator('li')).toHaveCount(5)
    await expect(page.locator('#state')).toContainText(index < 2 ? 'Playable' : 'Proposed')
    const ids = await cards.locator('.number').allTextContents()
    expect(ids).toEqual(Array.from({ length: 5 }, (_, i) => String(index * 5 + i + 1).padStart(2, '0')))
    if (index < 2) {
      const rooms = stations.slice(5 * index, 5 * index + 5)
      await expect(cards.locator('b')).toHaveText(rooms.map(n => missions[n].title))
      await expect(cards.locator('.number')).toHaveText(rooms.map(numberOf))
    }
    await inspect.click()
    await expect(page.locator('#site-' + site)).toHaveClass(/related/)
    await expect(page.locator('#state')).toContainText('proposed')
    await expect(cards).toContainText('Success condition')
    await inspect.click()
  }

  await inspect.click()
  await expect(page.locator('#state')).toContainText('In game')
  const names = await cards.locator('b').allTextContents()
  const pairs = await cards.locator('.number').allTextContents()
  for (const [i, label] of labels.entries()) {
    expect(label).toContain(names[i] + ' · ' + pairs[i])
    await cards.locator('button').nth(i).click()
    await expect(page.locator('#state')).toContainText('proposed')
    await expect(page.locator('.site.related').first()).toBeVisible()
    expect(await page.locator('.site.related').count()).toBeGreaterThanOrEqual(2)
    await inspect.click()
  }

  await inspect.click()
  await cards.getByRole('button', { name: /High Water/ }).click()
  for (const design of ['lines', 'ring']) {
    await page.locator('#' + design).click()
    await expect(page.locator('#place')).toHaveText('High Water')
    await expect(page.locator('.site.related .tag')).toHaveText(['Harbor', 'Signal House'])
    await expect(page.locator('#network .active')).toHaveCount(2)
    for (const width of [1440, 1024, 390, 320]) {
      await page.setViewportSize({ width, height: 800 })
      const fits = await page.evaluate(() => {
        const rects = Array.from(document.querySelectorAll('.site'), el => el.getBoundingClientRect())
        return document.documentElement.scrollWidth <= innerWidth && !rects.some((a, i) =>
          rects.slice(i + 1).some(b => a.x < b.right && b.x < a.right && a.y < b.bottom && b.y < a.bottom))
      })
      expect(fits, design + ' at ' + width).toBe(true)
    }
  }
  await page.locator('#site-wind').click()
  await expect(page.locator('#place')).toBeInViewport({ ratio: 1 })
  await page.locator('#return-map').click()
  await expect(page.locator('#site-wind')).toBeFocused()
  await expect(page.locator('.map')).toBeInViewport({ ratio: 1 })
  expect(errors).toEqual([])
})
