// Use checkout-local tools if present. Leave an existing system installation alone.
import { spawnSync } from 'node:child_process'
import { existsSync, mkdirSync } from 'node:fs'
import { delimiter, resolve } from 'node:path'

const tools = resolve('.tools')
mkdirSync(tools, { recursive: true })
const env = { ...process.env }
const prepend = (name, dir) => {
  if (existsSync(dir)) env[name] = [dir, env[name]].filter(Boolean).join(delimiter)
}
prepend('PATH', resolve(tools, 'blood'))
prepend('PATH', resolve(tools, 'llvm/usr/bin'))
prepend('LD_LIBRARY_PATH', resolve(tools, 'llvm/usr/lib64'))

const [command, ...params] = process.argv.slice(2)
const bridge = command === 'probe'
const wasm = bridge || command === 'wasm'
const cwd = bridge ? 'tests/bridge' : 'sim'
const out = bridge ? 'probe.wasm' : '../public/game.wasm'
if (command === 'wasm') mkdirSync('public', { recursive: true })
const args = wasm
  ? ['build', bridge ? 'bridge.root' : 'game.root', '-o', out,
    '--emit', 'cdylib', '--target', 'wasm32-unknown-unknown']
  : [command, ...params]
const result = spawnSync('blood', args, { cwd, env, stdio: 'inherit' })
if (result.error) console.error(result.error.message, 'See the Blood setup in README.md.')
process.exitCode = result.status ?? 1
