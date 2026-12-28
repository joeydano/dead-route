import { stripes, grate } from './deck.ts'
import { INK, Pixels } from './pixels.ts'

export function consoleTexture(online: boolean) {
  const p = new Pixels(90, 90)
  const light = online ? '#7cffe1' : '#ffc45d'
  const glow = online ? '#12edbe40' : '#ff8a164d'
  p.glow(45, 62, 43, 20, glow)
  p.rect(19, 59, 52, 7, '#080d17')
  p.panel(21, 37, 48, 29, '#1d3041', '#33485d')
  for (const x of [22, 61]) {
    p.panel(x, 43, 7, 22, '#435264', '#68788a')
    p.rect(x + 2, 51, 3, 3, '#ba7433')
    p.rect(x + 2, 56, 3, 2, '#bb7738')
  }
  grate(p, 30, 52, 30, 10)
  // Work surface and keyboard.
  p.panel(17, 35, 56, 17, '#445568', '#718492')
  p.rect(18, 48, 54, 2, '#ae6732')
  p.rect(21, 48, 48, 1, '#ffb856')
  p.panel(27, 38, 34, 10, '#2c303c', '#171d2a')
  for (let j = 0; j < 3; j++) {
    for (let i = 0; i < 10; i++) p.rect(29 + j % 2 + i * 3, 40 + j * 2, 2, 1, '#c9ad80')
  }
  p.rect(38, 44, 11, 1, '#c9ad80')
  p.rect(64, 41, 5, 4, '#182237')
  p.rect(65, 41, 3, 2, light)
  p.panel(20, 15, 49, 25, '#2f3946', '#65747c')
  for (const x of [22, 64]) p.rect(x, 22, 3, 11, '#111f31')
  // Monitor surround and amber phosphor.
  p.panel(25, 11, 39, 28, '#626268', '#d19b61')
  p.rect(27, 14, 35, 21, '#121521')
  p.rect(29, 15, 31, 19, '#100e18')
  p.shade(29, 16, 31, 16, online ? '#163831' : '#60341d', '#171118')
  if (online) {
    p.label(33, 22, 'ONLINE', light)
  } else {
    p.label(34, 19, '>_', light, 2)
    p.rect(48, 27, 6, 2, light)
  }
  for (let i = 16; i < 34; i += 2) p.rect(29, i, 31, 1, '#070c191f')
  p.rect(56, 36, 4, 1, light)
  p.glow(44, 24, 29, 21, glow)
  p.glow(44, 21, 42, 30, glow)
  p.glow(43, 40, 27, 11, glow)
  return p.canvas
}

export function doorTexture(online: boolean, west = false) {
  const p = new Pixels(120, 132)
  if (west) {
    p.ctx.translate(120, 0)
    p.ctx.scale(-1, 1)
  }
  const lamp = online ? '#65ffcb' : '#ff5944'
  const spill = online ? '#22fbd656' : '#ff32244a'
  // The passage is visible behind the retracting shutter.
  p.rect(54, 38, 56, 64, '#050c17')
  p.shade(54, 39, 56, 44, '#060c17', '#104143')
  p.shade(54, 82, 56, 20, '#175559', '#0d202b')
  for (let i = 0; i < 4; i++) p.rect(54, 82 + i * 6, 56, 1, '#081926')
  p.rect(61, 81, 47, 1, '#4ad3a7')
  if (online) {
    for (let i = 0; i < 3; i++) {
      p.line([[64 + i * 12, 61], [69 + i * 12, 66], [64 + i * 12, 71]], '#7affda', 2)
    }
  }
  // Frame with paired guide rails, warning beacon and the controller readout.
  for (const x of [44, 100]) {
    p.panel(x, 31, 12, 75, '#213449', '#5e7185')
    p.panel(x + 2, 42, 8, 16, '#344559')
    p.rect(x + 4, 45, 4, 10, lamp)
    p.rect(x + 5, 46, 2, 8, '#fff6c999')
    p.panel(x + 2, 65, 8, 23, '#394654')
    p.rect(x + 4, 67, 4, 18, '#142032')
    p.panel(x - 1, 90, 14, 18, '#2f4057')
    p.rect(x + 2, 93, 8, 2, '#96643b')
    p.glow(x + 6, 49, 19, 20, spill)
  }
  p.panel(40, 13, 76, 30, '#23384b', '#52768a')
  p.panel(43, 16, 70, 21, '#142638', '#374b66')
  p.ctx.save()
  if (west) {
    p.ctx.translate(156, 0)
    p.ctx.scale(-1, 1)
  }
  p.label(55, 21, west ? '< EXIT' : 'EXIT >', '#d3d6cb', 2)
  p.ctx.restore()
  p.rect(46, 38, 64, 2, lamp)
  p.glow(78, 42, 48, 11, spill)
  p.panel(61, 6, 33, 9, '#172235', '#495567')
  p.rect(65, 8, 25, 4, lamp)
  p.rect(68, 8, 19, 1, '#ffe7bc')
  p.glow(77, 10, 31, 11, spill)
  stripes(p, 54, 101, 48)
  p.glow(65, 96, 54, 24, spill)
  p.glow(42, 76, 43, 36, spill)
  return p.canvas
}

export function shutterTexture() {
  const p = new Pixels(44, 58)
  p.rect(0, 0, 44, 58, '#050c14')
  for (let i = 0; i < 7; i++) {
    const y = i * 8
    p.rect(1, y, 42, 7, '#283549')
    p.rect(1, y + 1, 42, 1, '#4d5c6e')
    p.rect(1, y + 5, 42, 2, '#142033')
    p.rect(2, y + 1, 2, 4, '#10192c')
    p.rect(40, y + 1, 2, 4, '#10192c')
  }
  p.shade(0, 0, 44, 16, '#020712e8', '#17030c00')
  p.panel(10, 13, 24, 25, '#382332', '#914b49')
  p.rect(12, 16, 20, 18, '#1e1121')
  p.pixels(15, 17, [
    '..###..', '.#...#.', '.#...#.', '#######',
    '###.###', '###.###', '#######',
  ], { '#': '#ff614c' }, 2)
  p.glow(22, 24, 25, 20, '#ff331c4d')
  p.rect(0, 54, 44, 4, '#141d2c')
  p.rect(1, 54, 42, 1, '#737681')
  return p.canvas
}
