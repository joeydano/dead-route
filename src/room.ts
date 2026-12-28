import Phaser from 'phaser'
import { Interface } from './interface.ts'
import { crossed, layouts, nearby, type Rect } from './layout.ts'
import { Scenery } from './scenery.ts'
import type { Simulation, Snapshot } from './simulation.ts'

const SPEED = 85

export class RelayRoom extends Phaser.Scene {
  private readonly sim: Simulation
  private ui!: Interface
  private art!: Scenery
  private boots!: Phaser.Physics.Arcade.Body
  private lock!: Phaser.Physics.Arcade.Collider
  private walls: { body: Phaser.Physics.Arcade.StaticBody, collider: Phaser.Physics.Arcade.Collider }[] = []

  constructor(sim: Simulation) {
    super('harbor')
    this.sim = sim
  }

  create() {
    this.art = new Scenery(this)
    // Only the feet collide, so the technician can stand in front of a cabinet.
    this.boots = this.physics.add.body(0, 0, 14, 8)
    this.ui = new Interface({
      stop: () => this.boots.stop(),
      command: text => this.apply(this.sim.submit(text)),
      equipment: item => this.apply(this.sim.use(item)),
      answer: id => this.apply(this.sim.answer(id)),
      visit: room => this.enter(this.sim.visit(room)),
    })
    this.enter(this.sim.snapshot)
    this.events.once(Phaser.Scenes.Events.DESTROY, () => {
      this.ui.dispose()
      this.sim.dispose()
    })
    this.game.events.once(Phaser.Core.Events.POST_RENDER, () => {
      this.ui.ready()
      performance.mark('relay-ready')
    })
  }

  private barrier(rect: Rect) {
    const body = this.physics.add.staticBody(...rect)
    const collider = this.physics.add.collider(this.boots, body)
    this.walls.push({ body, collider })
    return collider
  }

  private enter(state: Snapshot) {
    const layout = layouts[state.room]
    for (const { body, collider } of this.walls) {
      collider.destroy()
      body.destroy()
    }
    this.walls.length = 0
    for (const wall of layout.walls) this.barrier(wall)
    this.lock = this.barrier(layout.fixtures.door.bounds)
    this.boots.reset(layout.start.x - 7, layout.start.y - 4)
    this.art.enter(state.room)
    this.ui.enter(state)
    this.apply(state)
  }

  private apply(state: Snapshot) {
    this.lock.active = !state.unlocked
    this.art.setDoor(state.unlocked, this.time.now)
    this.ui.render(state)
    return state
  }

  override update(time: number) {
    const state = this.sim.snapshot
    if (state.completed) return
    const layout = layouts[state.room]
    const { x, y } = this.boots.center
    const { dx, dy } = this.ui
    const speed = dx && dy ? SPEED * Math.SQRT1_2 : SPEED
    this.boots.setVelocity(dx * speed, dy * speed)
    this.art.move(x, y, dx, dy)
    let target = nearby(layout, x, y)
    if (target === 'door' && !this.lock.active) target = undefined
    this.ui.setTarget(target, y)
    this.art.animate(time, state, target)
    if (!this.lock.active && crossed(layout, x)) this.apply(this.sim.cross())
  }
}
