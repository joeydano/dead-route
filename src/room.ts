import Phaser from 'phaser'
import { Interface } from './interface.ts'
import { EXIT_X, GATE, nearby, START, WALLS } from './layout.ts'
import { Scenery } from './scenery.ts'
import type { Simulation, Snapshot } from './simulation.ts'

const SPEED = 85

export class RelayRoom extends Phaser.Scene {
  private readonly sim: Simulation
  private ui!: Interface
  private art!: Scenery
  private boots!: Phaser.Physics.Arcade.Body
  private lock!: Phaser.Physics.Arcade.Collider

  constructor(sim: Simulation) {
    super('relay-01')
    this.sim = sim
  }

  create() {
    this.art = new Scenery(this)
    // Only the feet collide, so the technician can stand in front of a cabinet.
    const physics = this.physics.add
    this.boots = physics.body(0, 0, 14, 8)
    this.boots.reset(START.x - 7, START.y - 4)
    for (const wall of WALLS) physics.collider(this.boots, physics.staticBody(...wall))
    this.lock = physics.collider(this.boots, physics.staticBody(...GATE))
    this.ui = new Interface({
      stop: () => this.boots.stop(),
      command: text => this.apply(this.sim.submit(text)),
      replay: () => {
        this.boots.reset(START.x - 7, START.y - 4)
        this.art.reset()
        this.apply(this.sim.reset())
      },
    })
    this.apply(this.sim.snapshot)
    this.art.reset()
    this.events.once(Phaser.Scenes.Events.DESTROY, () => {
      this.ui.dispose()
      this.sim.dispose()
    })
    this.game.events.once(Phaser.Core.Events.POST_RENDER, () => {
      this.ui.ready()
      performance.mark('relay-ready')
    })
  }

  private apply(state: Snapshot) {
    this.lock.active = !state.unlocked
    this.art.setDoor(state.unlocked, this.time.now)
    this.ui.render(state)
    return state
  }

  override update(time: number) {
    if (this.sim.snapshot.completed) return
    const { x, y } = this.boots.center
    const { dx, dy } = this.ui
    const speed = dx && dy ? SPEED * Math.SQRT1_2 : SPEED
    this.boots.setVelocity(dx * speed, dy * speed)
    this.art.move(x, y, dx, dy)
    let target = nearby(x, y)
    if (target === 'door' && !this.lock.active) target = undefined
    this.ui.setTarget(target, y)
    this.art.animate(time, target)
    if (x >= EXIT_X && !this.lock.active) this.apply(this.sim.cross())
  }
}
