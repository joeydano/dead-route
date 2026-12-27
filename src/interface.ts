import { DESK, HEIGHT, TARGETS, WIDTH, type Target } from './layout.ts'
import { COMMAND_BYTES, type Snapshot } from './simulation.ts'

const hints = [
  'Compare the address on the rack with the controller address. Which one shares your /24?',
  'Try pinging each device. Check which next hop ip route uses for remote traffic.',
  'Use ip route replace default via 192.168.10.1, then check the controller again.',
]
const limit = 100
const get = <T extends HTMLElement = HTMLElement>(id: string) => document.getElementById(id) as T
const movement = new Set(['w', 'a', 's', 'd', 'arrowleft', 'arrowright', 'arrowup', 'arrowdown'])

type Actions = {
  stop: () => void
  command: (text: string) => Snapshot
  replay: () => void
}

export class Interface {
  private readonly events = new AbortController()
  private readonly terminal = get<HTMLDialogElement>('terminal')
  private readonly ending = get<HTMLDialogElement>('ending')
  private readonly input = get<HTMLInputElement>('command')
  private readonly log = get('transcript')
  private readonly room = get('room')
  private readonly prompt = get('prompt')
  private readonly notice = get('notice')
  private readonly keys = new Set<string>()
  private readonly history: string[] = []
  private cursor = 0
  private draft = ''
  private hintIndex = 0
  private showingClue = false
  private target?: Target
  private behindConsole = false
  private actions: Actions

  constructor(actions: Actions) {
    this.actions = actions
    const options = { signal: this.events.signal }
    window.addEventListener('keydown', e => this.keydown(e), options)
    window.addEventListener('keyup', e => this.keys.delete(e.key.toLowerCase()), options)
    window.addEventListener('blur', () => this.stop(), options)
    document.addEventListener('visibilitychange', () => this.stop(), options)
    this.room.addEventListener('pointerdown', () => this.room.focus({ preventScroll: true }), options)
    get('hint').addEventListener('click', () => this.hint(), options)
    get('console-hint').addEventListener('click', () => this.hint(), options)
    get('dismiss').addEventListener('click', () => this.dismiss(), options)
    get('disconnect').addEventListener('click', () => this.closeTerminal(), options)
    get('command-form').addEventListener('submit', event => {
      event.preventDefault()
      this.submit()
    }, options)
    this.terminal.addEventListener('cancel', event => {
      event.preventDefault()
      this.closeTerminal()
    }, options)
    this.ending.addEventListener('cancel', event => event.preventDefault(), options)
    get('replay').addEventListener('click', () => {
      this.ending.close()
      this.reset()
      this.actions.replay()
      this.room.focus({ preventScroll: true })
    }, options)
    const fullscreen = get<HTMLButtonElement>('fullscreen')
    fullscreen.hidden = !document.fullscreenEnabled
    fullscreen.addEventListener('click', async () => {
      try {
        if (document.fullscreenElement) await document.exitFullscreen()
        else await document.documentElement.requestFullscreen()
      } catch {
        this.showNotice('Display', 'Fullscreen is unavailable here.')
      }
    }, options)
    document.addEventListener('fullscreenchange', () => {
      fullscreen.setAttribute('aria-label', document.fullscreenElement ? 'Exit fullscreen' : 'Enter fullscreen')
    }, options)
    this.reset()
  }

  ready() {
    get<HTMLButtonElement>('hint').disabled = false
    get('startup').hidden = true
  }

  dispose() { this.events.abort() }

  private reset() {
    this.stop()
    this.hintIndex = this.cursor = this.history.length = 0
    this.showingClue = false
    this.draft = this.input.value = ''
    this.notice.hidden = get('terminal-hint').hidden = true
    this.setTarget(undefined)
    this.log.replaceChildren()
    this.append('The door shares this console’s network settings.\nTraffic to other networks uses the default gateway.', 'intro')
    this.append('Type help for available commands.', 'intro')
  }

  private stop() {
    this.keys.clear()
    this.actions.stop()
  }

  get dx() {
    return Number(this.keys.has('d') || this.keys.has('arrowright')) -
      Number(this.keys.has('a') || this.keys.has('arrowleft'))
  }
  get dy() {
    return Number(this.keys.has('s') || this.keys.has('arrowdown')) -
      Number(this.keys.has('w') || this.keys.has('arrowup'))
  }

  private keydown(e: KeyboardEvent) {
    if (e.isComposing || e.ctrlKey || e.metaKey || e.altKey || this.ending.open) return
    const key = e.key.toLowerCase()
    if (this.terminal.open) {
      if (e.target === this.input && (key === 'arrowup' || key === 'arrowdown')) {
        e.preventDefault()
        if (this.cursor === this.history.length) this.draft = this.input.value
        const next = this.cursor + (key === 'arrowup' ? -1 : 1)
        this.cursor = Math.max(0, Math.min(next, this.history.length))
        this.input.value = this.history[this.cursor] ?? this.draft
        this.input.setSelectionRange(this.input.value.length, this.input.value.length)
      }
      return
    }
    if (movement.has(key)) {
      e.preventDefault()
      if (!e.repeat) this.keys.add(key)
    } else if (!e.repeat && (key === 'h' || key === 'e' || key === 'escape')) {
      if (key !== 'escape') e.preventDefault()
      if (key === 'h') this.hint()
      if (key === 'e' && this.target) this.inspect(this.target)
      if (key === 'escape') this.dismiss()
    }
  }

  setTarget(target?: Target, yPosition = 0) {
    if (!this.notice.hidden) this.notice.classList.toggle('overhead', yPosition > 181)
    const behindConsole = target === 'console' && yPosition < DESK[1] + 8
    if (this.target === target && this.behindConsole === behindConsole) return
    if (this.showingClue) this.notice.hidden = true
    this.target = target
    this.behindConsole = behindConsole
    this.prompt.hidden = !target
    if (!target) return
    const { x, y, label } = TARGETS[target]
    this.prompt.querySelector('span')!.textContent = label
    this.prompt.style.left = Math.min(88, x / WIDTH * 100) + '%'
    this.prompt.style.top = ((behindConsole ? 54 : y) / HEIGHT * 100) + '%'
  }

  private inspect(target: Target) {
    this.stop()
    if (target === 'console') {
      this.notice.hidden = true
      this.terminal.showModal()
      this.input.focus()
      this.log.scrollTop = this.log.scrollHeight
    } else if (target === 'rack') {
      this.showNotice('Router rack', 'LAN router · 192.168.10.1/24',
        'On a /24, addresses with the same first three numbers are on the same network.')
    } else {
      this.showNotice('Security door', 'Authorization offline · controller 192.168.20.15',
        'Check the route to this address at the maintenance console.')
    }
  }

  private hint() {
    const index = this.hintIndex
    this.hintIndex = (index + 1) % hints.length
    const label = `Hint ${index + 1} / ${hints.length}`
    if (this.terminal.open) {
      const region = get('terminal-hint')
      region.hidden = false
      region.textContent = `${label} · ${hints[index]}`
      this.input.focus()
    } else this.showNotice(label, hints[index]!)
  }

  private showNotice(label: string, message: string, detail = '') {
    this.showingClue = !!detail
    this.notice.hidden = false
    get('notice-label').textContent = label
    get('message').textContent = message
    get('detail').textContent = detail
  }

  private dismiss() {
    this.notice.hidden = true
    this.room.focus({ preventScroll: true })
  }

  private closeTerminal() {
    this.stop()
    this.terminal.close()
    get('terminal-hint').hidden = true
    this.room.focus({ preventScroll: true })
  }

  private append(message: string, kind: string) {
    const line = document.createElement('div')
    line.className = kind
    line.textContent = message
    this.log.append(line)
    if (this.log.childElementCount > limit) this.log.firstElementChild!.remove()
    this.log.scrollTop = this.log.scrollHeight
  }

  private submit() {
    const text = this.input.value
    const result = this.actions.command(text)
    // Only retain text that fits the input budget, including in recalled history.
    const fits = text.length <= COMMAND_BYTES && new TextEncoder().encode(text).length <= COMMAND_BYTES
    if (fits && text.trim()) {
      this.history.push(text)
      if (this.history.length > limit) this.history.shift()
    }
    if (result.kind === 'clear') this.log.replaceChildren()
    else {
      if (fits) this.append('$ ' + text, 'entered')
      this.append(result.text, result.kind)
    }
    this.cursor = this.history.length
    this.input.value = this.draft = ''
    this.input.focus()
  }

  render(state: Snapshot) {
    const station = get('station')
    if (station.classList.contains('online') !== state.unlocked) {
      station.classList.toggle('online', state.unlocked)
      document.querySelectorAll('.signal').forEach(el => {
        el.textContent = state.unlocked ? 'ONLINE' : 'OFFLINE'
      })
      get('objective').textContent = state.unlocked
        ? 'Walk through the open security door'
        : 'Restore contact with the door controller'
    }
    if (state.kind === 'won') {
      this.stop()
      this.notice.hidden = true
      this.ending.showModal()
    }
  }
}
