import './style.css'
import './panels.css'
import Phaser from 'phaser'
import { HEIGHT, WIDTH } from './layout.ts'
import { RelayRoom } from './room.ts'
import { Simulation } from './simulation.ts'
import { loadBlood } from './wasm.ts'

async function start() {
  const runtime = await loadBlood(import.meta.env.BASE_URL + 'game.wasm')
  const simulation = new Simulation(runtime)
  const game = new Phaser.Game({
    type: Phaser.AUTO,
    scale: {
      parent: 'canvas', mode: Phaser.Scale.FIT, width: WIDTH, height: HEIGHT,
      expandParent: false, autoCenter: Phaser.Scale.CENTER_BOTH,
    },
    banner: false,
    pixelArt: true,
    backgroundColor: '#060b15',
    audio: { noAudio: true },
    input: { keyboard: false, mouse: false, touch: false },
    physics: { default: 'arcade', arcade: { gravity: { x: 0, y: 0 } } },
    scene: [new RelayRoom(simulation)],
  })
  if (import.meta.hot) import.meta.hot.dispose(() => game.destroy(true))
}

start().catch((e: unknown) => {
  const status = document.getElementById('startup')!
  status.setAttribute('role', 'alert')
  status.textContent = 'Unable to start the relay. ' + (e instanceof Error ? e.message : 'Check game.wasm and reload.')
})
