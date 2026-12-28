import { dialog, get } from './dom.ts'
import { guides, referenceLinks } from './guides.ts'
import { missions, numberOf } from './missions.ts'
import { Radio } from './radio.ts'
import type { Equipment, Snapshot, Station } from './simulation.ts'
import { crossingReport, nextStop, StationMap } from './station-map.ts'

type Controls = {
  stop(): void
  visit(id: Station): void
  hardware(item: Equipment): void
  answer(id: string): Snapshot
  focusGame(): void
}

// Native dialogs keep the map and reference pages above the room or debrief.
// None of these views submit a terminal command.
export class Panels {
  private readonly book = dialog('book')
  private readonly ending = dialog('ending')
  private readonly chart = dialog('chart')
  private readonly board = dialog('patch')
  private readonly reader = dialog('reader')
  private readonly controls: Controls
  private readonly routes: StationMap
  private readonly radio: Radio
  private state!: Snapshot

  constructor(controls: Controls, signal: AbortSignal) {
    this.controls = controls
    const click = (id: string, action: () => void) => get(id).addEventListener('click', action, { signal })
    for (const id of ['guide', 'console-guide', 'review']) click(id, () => this.guide())
    for (const id of ['map', 'end-map']) click(id, () => this.map())
    click('next', () => {
      const next = nextStop(this.state)
      if (next) this.select(next)
      else this.map()
    })
    click('replay', () => this.select(this.state.room))
    click('follow-link', () => this.select(crossingReport(this.state).partner))
    click('call-crew', () => this.call())
    click('auxiliary', () => this.patch(false))
    click('sensor', () => this.patch(true))
    click('fob', () => this.prove(false))
    click('phrase', () => this.prove(true))
    click('close-reader', () => this.reader.close())
    click('close-guide', () => this.book.close())
    click('close-map', () => this.chart.close())
    click('close-board', () => this.board.close())
    // Older browsers can dismiss even a closedby="none" dialog. A completed
    // room stays paused until the player chooses a destination or replay.
    if (!('closedBy' in HTMLDialogElement.prototype)) {
      this.ending.addEventListener('close', () => {
        if (this.state.completed && !this.ending.open) this.ending.showModal()
      }, { signal })
    }
    this.radio = new Radio(controls.answer, signal)
    this.routes = new StationMap(id => this.select(id), channel => this.radio.tune(channel), signal)
  }

  update(state: Snapshot) {
    this.state = state
    if (state.kind === 'won') this.finish()
    if (this.radio.open) {
      if (this.chart.open) this.routes.updateCalls(state)
      if (this.ending.open) this.callLabel()
    }
  }

  private callLabel() {
    const { channel, partner } = crossingReport(this.state)
    get('follow-link').hidden = !!channel
    get('follow-link').textContent = 'Go to ' + numberOf(partner) + ' →'
    get('call-crew').hidden = !channel
    get('call-label').textContent = channel && (this.state.answered & channel) ? '✓ Review call' : 'Answer call'
  }

  private call() {
    const { channel } = crossingReport(this.state)
    if (channel) this.radio.tune(channel)
  }

  private open(panel: HTMLDialogElement) {
    // Set the native return target before opening, keeping the exact debrief
    // control when a player opens the guide or map from a finished room.
    if (!this.ending.open) this.controls.focusGame()
    panel.showModal()
  }

  private select(id: Station) {
    this.chart.close()
    this.ending.close()
    this.controls.visit(id)
    this.controls.focusGame()
  }

  private patch(sensor: boolean) {
    this.board.close()
    this.controls.hardware(sensor ? 'sensor' : 'auxiliary')
  }

  private prove(phrase: boolean) {
    this.reader.close()
    this.controls.hardware(phrase ? 'phrase' : 'fob')
  }

  chooseProof() {
    this.open(this.reader)
  }

  chooseInput() {
    get('patch-help').textContent = missions[3].rack[2]
    get('auxiliary').setAttribute('aria-pressed', String(!this.state.sensor))
    get('sensor').setAttribute('aria-pressed', String(this.state.sensor))
    this.open(this.board)
  }

  private guide() {
    this.controls.stop()
    const id = this.state.room
    const page = guides[id]
    get('guide-subject').textContent = numberOf(id) + '  //  ' + missions[id].skill
    get('question').textContent = page.question
    get('concept').textContent = page.concept
    get('model').textContent = page.model
    const input = get<HTMLInputElement>('command')
    const insert = dialog('terminal').open && !input.value
    get('examples-title').textContent = insert ? 'Select to fill the prompt · Enter to run' : 'Try at the console'
    get('examples').replaceChildren(...page.checks.map(([command, usage]) => {
      const row = document.createElement('li')
      const sample = document.createElement(insert ? 'button' : 'code')
      sample.textContent = command
      if (insert) sample.addEventListener('click', () => {
        input.value = command
        this.book.close()
      }, { once: true })
      row.append(sample, usage)
      return row
    }))
    referenceLinks(get('references'), id)
    this.open(this.book)
    this.book.scrollTop = 0
  }

  private map() {
    this.controls.stop()
    this.routes.open(this.state)
    this.open(this.chart)
    this.chart.scrollTop = 0
  }

  private finish() {
    this.controls.stop()
    const id = this.state.room
    const mission = missions[id]
    const { status, report, progress } = crossingReport(this.state)
    get('cleared-room').textContent = numberOf(id) + '  //  ' + mission.title + '  ·  ' + progress
    get('connection-status').textContent = status
    this.callLabel()
    get('end-title').textContent = mission.result
    const route = get('route')
    route.setAttribute('aria-label', id === 1 ? 'Request and reply' : 'Repair summary')
    route.classList.toggle('one-way', id !== 1)
    route.replaceChildren(...mission.diagram.map(([device, value, second], i) => {
      const item = document.createElement('li')
      if (i === 1) item.id = 'router'
      const node = document.createElement('span')
      if (i === 2) node.className = 'remote'
      node.textContent = value
      if (second) {
        const end = document.createElement('span')
        end.className = 'remote'
        end.textContent = second
        node.append(' ', end)
      }
      item.append(device + ' ', node)
      return item
    }))
    get('lesson').textContent = mission.lesson
    get('radio').textContent = report
    referenceLinks(get('further'), id, true)
    const next = nextStop(this.state)
    get('next').textContent = next ? numberOf(next) + ' · ' + missions[next].title + ' →' : 'View Dispatch →'
    get('end-map').hidden = !next
    this.ending.showModal()
    this.ending.scrollTop = 0
  }

  // Let Escape use the browser's cancel event for the topmost modal only.
  handle(e: KeyboardEvent, key: string) {
    const choose = !e.repeat
    if (this.radio.open) {
      if (choose) this.radio.handle(key)
    } else if (this.book.open) {
      if (choose && key === 'g') this.book.close()
    } else if (this.chart.open) {
      if (key === 'arrowleft' || key === 'arrowright') e.preventDefault()
      if (choose) this.routes.handle(key, id => this.select(id))
      if (choose && key === 'm') this.chart.close()
    } else if (this.reader.open) {
      if (choose && (key === '1' || key === '2')) this.prove(key === '2')
    } else if (this.board.open) {
      if (choose && (key === '1' || key === '2')) this.patch(key === '2')
    } else if (this.ending.open) {
      if (choose && key === 'c') this.call()
      if (choose && key === 'r') this.select(this.state.room)
      if (choose && key === 'm') this.map()
      if (choose && key === 'g') this.guide()
    } else if (!dialog('terminal').open && (key === 'm' || key === 'g')) {
      if (choose) key === 'g' ? this.guide() : this.map()
    } else return false
    return true
  }
}
