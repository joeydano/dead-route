import assert from 'node:assert/strict'
import { setTimeout as delay } from 'node:timers/promises'

// Keyboard and visible prompts on a real-time clock. The station variant
// takes the identical harbor path, then crosses the other shore.
export async function harborRun(page, fullStation = false) {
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
  const cross = async (direction, title, pause = false) => {
    await page.keyboard.down(direction)
    try { await page.locator('#ending').waitFor() }
    finally { await page.keyboard.up(direction) }
    assert.equal(await page.locator('#end-title').textContent(), title)
    if (!pause) await press('Enter')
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
  await cross('a', 'Beacon online', true)
  assert.match(await page.locator('#cleared-room').textContent(), /5 \/ 5 clear/)
  if (!fullStation) return { repairs: 5, wins: 5 }
  await press('Enter')

  await hold('d', 960)
  await hold('w', 640)
  await terminal(['keys list', 'pouch seal iris'], 'EMPTY')
  await hold('d', 2170)
  await hold('w', 830)
  await interact('Load mail tube')
  await hold('s', 510)
  await cross('d', 'Roster dispatched')

  await hold('a', 3010)
  await hold('w', 1190)
  await interact('Read release ticket')
  await hold('s', 640)
  await hold('d', 1750)
  await terminal(['order list', 'order load d', 'order verify bell'], 'VERIFIED')
  await cross('a', 'Order verified')

  await hold('w', 1000)
  await interact('Collect radio slip')
  await hold('s', 270)
  await hold('d', 1840)
  await terminal(['link status', 'link host tern-72', 'link keys', 'link use dawn', 'link open'], 'OPEN')
  await cross('d', 'Mast connected')

  await hold('w', 1230)
  await interact('Read station clock')
  await hold('s', 580)
  await hold('a', 2120)
  await terminal(['cert check', 'cert list', 'cert leaf c15', 'cert chain bay'], 'VALID')
  await cross('a', 'Clinic link restored')

  await hold('w', 720)
  await hold('a', 800)
  await interact('Meet Nia')
  await press('2')
  await hold('s', 600)
  await hold('d', 2340)
  await terminal(['shift scopes', 'shift request pickup'], 'PERMITTED')
  await cross('d', 'Courier cleared', true)
  assert.match(await page.locator('#radio').textContent(), /Dispatch online/)
  await press('c')
  await press('2')
  await page.locator('#response.confirmed').waitFor()
  await press('Escape')
  await press('Enter')
  await page.locator('#chart #delivery').waitFor()
  return { repairs: 10, wins: 10, calls: 1 }
}
