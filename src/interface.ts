import { HEIGHT, layouts, WIDTH, type Target } from './layout.ts'
import { missions, numberOf } from './missions.ts'
import { get } from './dom.ts'
import { Panels } from './panels.ts'
import { COMMAND_BYTES, type Equipment, type Snapshot, type Station } from './simulation.ts'
import { districtStatus } from './station-map.ts'

const limit = 100
const movement = new Set(['w', 'a', 's', 'd', 'arrowleft', 'arrowright', 'arrowup', 'arrowdown'])

type Actions = {
  stop: () => void
  command: (text: string) => Snapshot
  visit: (id: Station) => void
  equipment: (item: Equipment) => Snapshot
  answer: (id: string) => Snapshot
}

export class Interface {
  private readonly events = new AbortController()
  private readonly terminal = get<HTMLDialogElement>('terminal')
  private readonly panels: Panels
  private station: Station = 1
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
    this.panels = new Panels({
      stop: () => this.stop(),
      resume: () => (this.terminal.open ? this.input : this.room).focus({ preventScroll: true }),
      visit: id => this.actions.visit(id),
      hardware: item => this.operate(item),
      answer: actions.answer,
    }, options.signal)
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
  }

  ready() {
    for (const id of ['hint', 'guide', 'map']) get<HTMLButtonElement>(id).disabled = false
    get('startup').hidden = true
  }

  dispose() { this.events.abort() }

  enter(state: Snapshot) {
    this.station = state.room
    const mission = missions[state.room]
    document.title = 'Dead Route · ' + mission.title
    this.room.setAttribute('aria-label', mission.title)
    get('stop-number').textContent = numberOf(state.room)
    get('stop-name').textContent = mission.title
    get('indicator').textContent = get('subject').textContent = mission.status[0]
    get('device').textContent = mission.status[1]
    get('host').textContent = mission.terminal
    get('console-mode').textContent = state.room > 5 ? 'Simulation · no real credentials' : 'Simulated admin access'
    this.stop()
    this.hintIndex = this.cursor = this.history.length = 0
    this.showingClue = false
    this.draft = this.input.value = ''
    this.notice.hidden = get('terminal-hint').hidden = true
    this.setTarget(undefined)
    this.log.replaceChildren()
    this.append(mission.intro, 'intro')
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
    if (e.isComposing || e.ctrlKey || e.metaKey || e.altKey) return
    const key = e.key.toLowerCase()
    if (!get('startup').hidden || this.panels.handle(e, key)) return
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
    const fixtures = layouts[this.station].fixtures
    const behindConsole = target === 'console' && yPosition < fixtures.console.bounds[1] + 8
    if (this.target === target && this.behindConsole === behindConsole) return
    if (this.showingClue) this.notice.hidden = true
    this.target = target
    this.behindConsole = behindConsole
    this.prompt.hidden = !target
    if (!target) return
    const { x, y, label } = fixtures[target]
    this.prompt.querySelector('span')!.textContent = label
    this.prompt.style.left = Math.max(12, Math.min(88, x / WIDTH * 100)) + '%'
    this.prompt.style.top = (Math.max(16, behindConsole ? y - 36 : y) / HEIGHT * 100) + '%'
  }

  private inspect(target: Target) {
    this.stop()
    if (target === 'console') {
      this.notice.hidden = true
      this.terminal.showModal()
      this.input.focus()
      this.log.scrollTop = this.log.scrollHeight
    } else if (target === 'rack' && this.station === 3) {
      this.notice.hidden = true
      this.panels.chooseInput()
    } else if (target === 'rack' && this.station === 10) {
      this.notice.hidden = true
      this.panels.chooseProof()
    } else if (target === 'rack' && this.station === 5) {
      this.operate('test')
    } else if (target === 'rack' && this.station === 6) {
      this.operate('load')
    } else if (target === 'rack' && this.station === 8) {
      this.operate('radio')
    } else {
      this.clue(...missions[this.station][target])
    }
  }

  private operate(item: Equipment) {
    const result = this.actions.equipment(item)
    const [label, , detail] = missions[this.station].rack
    this.clue(label, result.text, item === 'test' || item === 'radio' ? detail : '')
  }

  private clue(label: string, message: string, detail: string) {
    this.showNotice(label, message, detail)
    this.showingClue = true
  }

  private hint() {
    const hints = missions[this.station].hints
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
    this.showingClue = false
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
    const mission = missions[state.room]
    get('station').classList.toggle('online', state.unlocked)
    const district = districtStatus(state)
    if (get('district-label').textContent !== district) get('district-label').textContent = district
    const status = mission.status[state.unlocked ? 3 : 2]
    document.querySelectorAll('.signal').forEach(el => {
      if (el.textContent !== status) el.textContent = status
    })
    const exit = state.room === 1 ? 'Walk through the open security door'
      : 'Walk through the ' + (layouts[state.room].west ? 'west' : 'east') + ' gate'
    const objective = state.unlocked ? exit : mission.objective
    if (get('objective').textContent !== objective) get('objective').textContent = objective
    if (state.kind === 'won') this.notice.hidden = true
    this.panels.update(state)
  }
}
