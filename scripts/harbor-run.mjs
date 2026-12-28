import assert from 'node:assert/strict'
import { setTimeout as delay } from 'node:timers/promises'

// A second real-time route for the production benchmark. Use the same keyboard,
// on-screen prompts and focused controls as the player, without a virtual clock.
export async function harborRun(page) {
  const press = key => page.keyboard.press(key)
  const hold = async (key, ms) => {
    await page.keyboard.down(key)
    try { await delay(ms) }
    finally { await page.keyboard.up(key) }
  }
  const interact = async label => {
    await page.getByText(label, { exact: true }).waitFor()
    await press('e')
  }
  const terminal = async (commands, signal) => {
    await interact('Use console')
    const field = page.getByRole('textbox', { name: 'Command' })
    for (const text of commands) {
      await field.pressSequentially(text, { delay: 5 })
      await field.press('Enter')
    }
    assert.equal(await page.locator('#terminal .signal').textContent(), signal)
    await press('Escape')
  }
  const cross = async (direction, title) => {
    await page.keyboard.down(direction)
    try { await page.locator('#ending').waitFor() }
    finally { await page.keyboard.up(direction) }
    assert.equal(await page.locator('#end-title').textContent(), title)
    if (title !== 'Beacon online') await press('Enter')
  }
  await hold('d', 1860)
  await hold('w', 660)
  await terminal(['ip route', 'ping 192.168.20.15', 'ip route replace default via 192.168.10.1'], 'ONLINE')
  await cross('d', 'Relay restored')

  await hold('a', 1060)
  await terminal(['dig +short tide.harbor.test', 'feed status', 'zone set tide.harbor.test A 192.168.30.42'], 'LIVE')
  await hold('d', 1000)
  await hold('w', 330)
  await cross('d', 'Tide feed restored')

  await hold('w', 920)
  await interact('Patch sensor')
  await press('2')
  await hold('s', 510)
  await hold('a', 2100)
  await terminal(['systemctl status pump-watch', 'systemctl enable --now pump-watch'], 'READY')
  await cross('a', 'Pumps reporting')

  await hold('d', 1520)
  await hold('w', 820)
  await hold('d', 1080)
  await terminal(['access check sorter', 'access grant sorter reader', 'access revoke sorter editor'], 'CLEAR')
  await hold('s', 460)
  await cross('d', 'Cargo cleared')

  await hold('d', 1180)
  await terminal(['release inspect r14', 'release stage r14'], 'DARK')
  await hold('a', 2110)
  await hold('w', 1000)
  await interact('Test lens')
  await hold('d', 2100)
  await hold('s', 630)
  await terminal(['release promote r14'], 'ON AIR')
  await cross('a', 'Beacon online')
  assert.match(await page.locator('#cleared-room').textContent(), /5 \/ 5 clear/)
  return { repairs: 5, wins: 5 }
}
