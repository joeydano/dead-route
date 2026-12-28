import Phaser from 'phaser'
import { CABLE } from './art/deck.ts'
import { consoleTexture, doorTexture, shutterTexture } from './art/fixtures.ts'
import { INK, Pixels } from './art/pixels.ts'
import { RAIN, rainSheet } from './art/station.ts'
import { FACING, FRAME_H, FRAME_W, technicianSheet, type Facing } from './art/technician.ts'
import { layouts, targets, type Target } from './layout.ts'
import { harbor } from './art/harbor.ts'
import type { Frame } from './art/film.ts'
import type { Snapshot, Station } from './simulation.ts'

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

// These canvases are immutable. A normal texture keeps the source for the
// Canvas renderer and context recovery without copying the whole sheet into
// an editable CanvasTexture pixel buffer.
function upload(scene: Phaser.Scene, key: string, canvas: HTMLCanvasElement) {
  const texture = scene.textures.create(key, canvas)
  if (!texture) throw Error('Duplicate texture ' + key)
  texture.add('__BASE', 0, 0, 0, canvas.width, canvas.height)
  return texture
}

function textures(scene: Phaser.Scene) {
  const rain = upload(scene, 'rain', rainSheet())
  for (const [i, name] of drops.entries()) {
    rain.add(name, 0, 0, i * RAIN.height, RAIN.width, RAIN.height)
  }
  upload(scene, 'console', consoleTexture(false))
  upload(scene, 'console-on', consoleTexture(true))
  upload(scene, 'gate', doorTexture(false))
  upload(scene, 'gate-on', doorTexture(true))
  upload(scene, 'west', doorTexture(false, true))
  upload(scene, 'west-on', doorTexture(true, true))
  upload(scene, 'shutter', shutterTexture())
  upload(scene, 'marker', marker())
  const shadow = new Pixels(32, 12)
  shadow.glow(16, 6, 16, 6, '#010715f5')
  shadow.rect(8, 5, 16, 3, '#02091892')
  upload(scene, 'shadow', shadow.canvas)
  const led = new Pixels(18, 18)
  led.glow(9, 9, 9, 9, '#0cfed6ac')
  led.rect(7, 8, 4, 2, '#b6ffea')
  upload(scene, 'led', led.canvas)

  const sheet = upload(scene, 'tech', technicianSheet())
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

type Detail = { sprite: Phaser.GameObjects.Image, frame: Frame, index: number }

export class Scenery {
  private readonly scene: Phaser.Scene
  private readonly ground: Phaser.GameObjects.Image
  private readonly views = new Map<Station, Detail[]>()
  private details: Detail[] = []
  private layout = layouts[1]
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
    this.scene = scene
    textures(scene)
    const image = (x: number, y: number, texture: string) => scene.add.image(x, y, texture).setOrigin(0)
    this.ground = image(0, 0, '__DEFAULT').setDepth(-2)
    this.rain = image(RAIN.x, RAIN.y, 'rain').setFrame(drops[0]!)
    this.door = image(376, 76, 'gate')
    this.shutter = image(432, 119, 'shutter')
    this.led = scene.add.image(97, 50, 'led')
    this.pulse = [1, 0.7, 0.4].map(alpha => scene.add.image(0, 0, 'led').setAlpha(alpha).setVisible(false))
    this.desk = image(0, 0, 'console')
    this.shadow = scene.add.image(0, 0, 'shadow')
    this.player = scene.add.sprite(0, 0, 'tech', 'front0').setOrigin(0.5, 30 / FRAME_H)
    this.markers = targets.map(key => ({ key, icon: scene.add.image(0, 0, 'marker').setDepth(300) }))
  }

  private build(id: Station) {
    const { ground, strips } = harbor(id)
    upload(this.scene, 'room' + id, ground)
    const sheets = new Map<HTMLCanvasElement, string>()
    const details = strips.map(({ x, y, width, height, count, sheet, frame }, index) => {
      let key = sheets.get(sheet)
      if (!key) {
        key = `room${id}-${index}`
        sheets.set(sheet, key)
        const texture = upload(this.scene, key, sheet)
        for (let j = 0; j < count; j++) texture.add(j, 0, 0, j * height, width, height)
      }
      const sprite = this.scene.add.image(x, y, key, 0).setOrigin(0).setDepth(-1)
      return { sprite, frame, index: 0 }
    })
    this.views.set(id, details)
    return details
  }

  enter(id: Station) {
    const layout = this.layout = layouts[id]
    for (const detail of this.details) detail.sprite.setVisible(false)
    this.details = this.views.get(id) ?? this.build(id)
    for (const detail of this.details) detail.sprite.setVisible(true)
    this.ground.setTexture('room' + id)
    this.rain.setVisible(id === 1)
    this.led.setVisible(id === 1)
    const gateY = layout.fixtures.door.bounds[1]
    this.openedAt = undefined
    this.door.setTexture(layout.west ? 'west' : 'gate').setPosition(layout.west ? 0 : 376, gateY - 45)
    this.shutter.setCrop().setVisible(true).setPosition(layout.west ? 20 : 432, gateY - 2)
    const [x, y, , h] = layout.fixtures.console.bounds
    this.desk.setTexture('console').setPosition(x - 18, y - 41).setDepth(y + h)
    for (const { key, icon } of this.markers) {
      const fixture = layout.fixtures[key]
      icon.setPosition(fixture.x, fixture.y)
    }
    this.direction = 'front'
    this.player.setFlipX(false)
    this.move(layout.start.x, layout.start.y, 0, 0)
  }

  setDoor(open: boolean, time: number) {
    if (open === (this.openedAt !== undefined)) return
    this.openedAt = open ? time : undefined
    this.door.setTexture((this.layout.west ? 'west' : 'gate') + (open ? '-on' : ''))
    this.desk.setTexture(open ? 'console-on' : 'console')
    if (!open) this.shutter.setVisible(true).setCrop().setY(this.layout.fixtures.door.bounds[1] - 2)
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
    const [left, top, width] = this.layout.fixtures.console.bounds
    this.desk.setAlpha(y < top && y > top - 31 && x > left - 9 && x < left + width + 9 ? 0.3 : 1)
  }

  animate(now: number, state: Snapshot, near?: Target) {
    const still = motion.matches
    for (const layer of this.details) {
      const index = layer.frame(still ? 0 : now, state)
      if (layer.index !== index) {
        layer.index = index
        layer.sprite.setFrame(index)
      }
    }
    const frame = drops[still ? 0 : Math.floor(now / 80) % RAIN.frames]!
    if (this.rain.visible && this.rain.frame.name !== frame) this.rain.setFrame(frame)
    const elapsed = this.openedAt === undefined ? -1 : now - this.openedAt
    this.led.setAlpha(still || now % 1800 < 1180 ? 1 : 0.15)
    for (const { key, icon } of this.markers) {
      const covered = key === 'console' && Math.abs(this.player.x - icon.x) < 20 && this.player.y < this.layout.fixtures.console.bounds[1] - 3
      icon.setVisible(key !== near && !covered && (key !== 'door' || elapsed < 0))
      icon.y = this.layout.fixtures[key].y + (still ? 0 : Math.round(1.5 * Math.sin(now / 360)))
    }
    if (elapsed >= 0 && this.shutter.visible) {
      const lift = still ? 58 : Math.min(58, Math.round(elapsed / 9))
      if (lift === 58) this.shutter.setVisible(false)
      else this.shutter.setCrop(0, lift, 44, 58 - lift).setY(this.layout.fixtures.door.bounds[1] - 2 - lift)
    }
    for (let i = 0; i < this.pulse.length; i++) {
      const point = state.room !== 1 || elapsed < 0 || still ? undefined : trail[Math.floor((elapsed % 2500) / 6) - i * 5]
      const spark = this.pulse[i]!
      spark.setVisible(!!point)
      if (point) spark.setPosition(point[0], point[1])
    }
  }
}
