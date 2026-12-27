import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vite'

// This official Phaser distribution includes Arcade and leaves out Matter.
// Keep the engine in a stable chunk when only the room changes.
const arcade = new URL('phaser-arcade-physics.js', import.meta.resolve('phaser'))

export default defineConfig({
  base: '/dead-route/',
  // Missing binary assets must return 404 instead of the game page.
  appType: 'mpa',
  optimizeDeps: { entries: ['index.html'] },
  resolve: { alias: [{ find: /^phaser$/, replacement: fileURLToPath(arcade) }] },
  build: {
    license: { fileName: 'licenses.md' },
    rolldownOptions: {
      output: {
        codeSplitting: { groups: [{ name: 'phaser', test: /node_modules\/phaser\// }] },
      },
    },
  },
  server: {
    host: '127.0.0.1',
    watch: { ignored: ['**/floorplan/**', '**/.tools/**', '**/.agents/**'] },
  },
  preview: { host: '127.0.0.1' },
})
