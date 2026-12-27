import Phaser from 'phaser'
import { CABLE } from './art/deck.ts'
import { consoleTexture, doorTexture, shutterTexture } from './art/fixtures.ts'
import { INK, Pixels } from './art/pixels.ts'
import { RAIN, rainSheet, stationTexture } from './art/station.ts'
import { FACING, FRAME_H, FRAME_W, technicianSheet, type Facing } from './art/technician.ts'
import { DESK, START, TARGETS, type Target } from './layout.ts'

const motion = matchMedia('(prefers-reduced-motion: reduce)')
const drops = Array.from({ length: RAIN.frames }, (_, i) => 'rain' + i)

function marker() {
  const p = new Pixels(15, 17)
  p.pixels(0, 0, [
    '......###......', '.....#aaa#.....', '....#awwwa#....', '...#aww#wwa#...',
    '..#aww###wwa#..', '.#aww##a##wwa#.', '#aww##aaa##wwa#', '.#aww##a##wwa#.',
    '..#aww###wwa#..', '...#aww#wwa#...', '....#awwwa#....', '.....#aaa#.....',
    '......###......', '...............', '.....#aaa#.....', '......#a#......', '.......#.......',
  ], { '#': INK, a: '#ffb747', w: '#fff4ad' })
  return p.canvas
}

function textures(scene: Phaser.Scene) {
  const textures = scene.textures
  textures.addCanvas('station', stationTexture())
  const rain = textures.addCanvas('rain', rainSheet())!
  for (const [i, name] of drops.entries()) {
    rain.add(name, 0, 0, i * RAIN.height, RAIN.width, RAIN.height)
  }
  textures.addCanvas('console', consoleTexture(false))
  textures.addCanvas('console-on', consoleTexture(true))
  textures.addCanvas('gate', doorTexture(false))
  textures.addCanvas('gate-on', doorTexture(true))
  textures.addCanvas('shutter', shutterTexture())
  textures.addCanvas('marker', marker())
  const shadow = new Pixels(32, 12)
  shadow.glow(16, 6, 16, 6, '#010715f5')
  shadow.rect(8, 5, 16, 3, '#02091892')
  textures.addCanvas('shadow', shadow.canvas)
  const led = new Pixels(18, 18)
  led.glow(9, 9, 9, 9, '#0cfed6ac')
  led.rect(7, 8, 4, 2, '#b6ffea')
  textures.addCanvas('led', led.canvas)

  const sheet = textures.addCanvas('tech', technicianSheet())!
  for (const [row, dir] of FACING.entries()) {
    for (let col = 0; col < 3; col++) {
      sheet.add(dir + col, 0, col * FRAME_W, row * FRAME_H, FRAME_W, FRAME_H)
    }
    scene.anims.create({
      key: dir, frameRate: 10, repeat: -1,
      frames: [1, 0, 2, 0].map(i => ({ key: 'tech', frame: dir + i })),
    })
  }
}

// A lookup along the copper line avoids path allocations while it pulses.
const trail = CABLE.slice(1).flatMap(([x, y], i) => {
  const [a, b] = CABLE[i]!
  const length = Math.max(Math.abs(x - a), Math.abs(y - b))
  return Array.from({ length }, (_, j) => [a + (x - a) * j / length, b + (y - b) * j / length] as const)
}).reverse()

export class Scenery {
  private readonly rain: Phaser.GameObjects.Image
  private readonly player: Phaser.GameObjects.Sprite
  private readonly shadow: Phaser.GameObjects.Image
  private readonly door: Phaser.GameObjects.Image
  private readonly desk: Phaser.GameObjects.Image
  private readonly shutter: Phaser.GameObjects.Image
  private readonly led: Phaser.GameObjects.Image
  private readonly pulse: Phaser.GameObjects.Image[]
  private readonly markers: { key: Target, icon: Phaser.GameObjects.Image }[]
  private direction: Facing = 'front'
  private openedAt?: number

  constructor(scene: Phaser.Scene) {
    textures(scene)
    const image = (x: number, y: number, texture: string) => scene.add.image(x, y, texture).setOrigin(0)
    image(0, 0, 'station')
    this.rain = image(RAIN.x, RAIN.y, 'rain').setFrame(drops[0]!)
    this.door = image(376, 76, 'gate')
    this.shutter = image(432, 119, 'shutter')
    this.led = scene.add.image(97, 50, 'led')
    this.pulse = [1, 0.7, 0.4].map(alpha => scene.add.image(0, 0, 'led').setAlpha(alpha).setVisible(false))
    this.desk = image(204, 87, 'console').setDepth(DESK[1] + DESK[3])
    this.shadow = scene.add.image(START.x, START.y, 'shadow')
    this.player = scene.add.sprite(START.x, START.y, 'tech', 'front0').setOrigin(0.5, 30 / FRAME_H)
    this.markers = (Object.keys(TARGETS) as Target[]).map(key => {
      const { x, y } = TARGETS[key]
      return { key, icon: scene.add.image(x, y, 'marker').setDepth(300) }
    })
  }

  setDoor(open: boolean, time: number) {
    if (open === (this.openedAt !== undefined)) return
    this.openedAt = open ? time : undefined
    this.door.setTexture(open ? 'gate-on' : 'gate')
    this.desk.setTexture(open ? 'console-on' : 'console')
    if (!open) this.shutter.setVisible(true).setCrop().setY(119)
  }

  reset() {
    this.direction = 'front'
    this.player.setFlipX(false)
    this.move(START.x, START.y, 0, 0)
  }

  move(x: number, y: number, dx: number, dy: number) {
    const moved = x !== this.player.x || y !== this.player.y
    this.shadow.setPosition(x, y)
    this.player.setPosition(x, y)
    if (this.player.depth !== y) this.player.setDepth(y)
    if (dx || dy) {
      this.direction = dx ? 'side' : dy < 0 ? 'back' : 'front'
      this.player.setFlipX(dx < 0)
    }
    if (moved && (dx || dy) && !motion.matches) this.player.play(this.direction, true)
    else if (this.player.anims.isPlaying || this.player.frame.name !== this.direction + '0') {
      this.player.stop().setFrame(this.direction + '0')
    }
    // Keep the technician visible when walking behind the monitor.
    this.desk.setAlpha(y < DESK[1] && y > 97 && x > 213 && x < 285 ? 0.3 : 1)
  }

  animate(now: number, near?: Target) {
    const still = motion.matches
    const frame = drops[still ? 0 : Math.floor(now / 80) % RAIN.frames]!
    if (this.rain.frame.name !== frame) this.rain.setFrame(frame)
    const elapsed = this.openedAt === undefined ? -1 : now - this.openedAt
    this.led.setAlpha(still || now % 1800 < 1180 ? 1 : 0.15)
    for (const { key, icon } of this.markers) {
      const covered = key === 'console' && Math.abs(this.player.x - icon.x) < 20 && this.player.y < 125
      icon.setVisible(key !== near && !covered && (key !== 'door' || elapsed < 0))
      icon.y = TARGETS[key].y + (still ? 0 : Math.round(1.5 * Math.sin(now / 360)))
    }
    if (elapsed >= 0 && this.shutter.visible) {
      const lift = still ? 58 : Math.min(58, Math.round(elapsed / 9))
      if (lift === 58) this.shutter.setVisible(false)
      else this.shutter.setCrop(0, lift, 44, 58 - lift).setY(119 - lift)
    }
    for (let i = 0; i < this.pulse.length; i++) {
      const point = elapsed < 0 || still ? undefined : trail[Math.floor((elapsed % 2500) / 6) - i * 5]
      const spark = this.pulse[i]!
      spark.setVisible(!!point)
      if (point) spark.setPosition(point[0], point[1])
    }
  }
}
