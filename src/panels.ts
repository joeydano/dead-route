import { coast } from './art/chart.ts'
import { guides, referenceLinks } from './guides.ts'
import { missions, numberOf } from './missions.ts'
import { stations, type Snapshot, type Station } from './simulation.ts'

export const get = <T extends HTMLElement = HTMLElement>(id: string) => document.getElementById(id) as T
const dialog = (id: string) => get<HTMLDialogElement>(id)

type Controls = {
  stop(): void
  visit(id: Station): void
  patch(sensor: boolean): void
  resume(): void
}

// Native dialogs keep the map and reference pages above the room or debrief.
// None of these views submit a terminal command.
export class Panels {
  private readonly book = dialog('book')
  private readonly ending = dialog('ending')
  private readonly chart = dialog('chart')
  private readonly board = dialog('patch')
  private readonly controls: Controls
  private readonly choices: HTMLButtonElement[]
  private state!: Snapshot

  constructor(controls: Controls, signal: AbortSignal) {
    this.controls = controls
    const click = (id: string, action: () => void) => get(id).addEventListener('click', action, { signal })
    for (const id of ['guide', 'console-guide', 'review']) click(id, () => this.guide())
    for (const id of ['map', 'end-map']) click(id, () => this.map())
    click('next', () => {
      const next = stations.find(id => id > this.state.room)
      if (next && !this.finished()) this.select(next)
      else this.map()
    })
    click('replay', () => this.select(this.state.room))
    click('auxiliary', () => this.patch(false))
    click('sensor', () => this.patch(true))
    click('close-guide', () => this.close(this.book))
    click('close-map', () => this.close(this.chart))
    click('close-board', () => this.close(this.board))
    for (const panel of [this.book, this.chart, this.board, this.ending]) {
      panel.addEventListener('cancel', event => {
        event.preventDefault()
        if (panel !== this.ending) this.close(panel)
      }, { signal })
    }
    this.choices = stations.map(id => {
      const button = document.createElement('button')
      button.id = 'station-' + id
      button.setAttribute('aria-keyshortcuts', String(id))
      button.addEventListener('click', () => this.select(id), { signal })
      const key = document.createElement('kbd')
      key.textContent = numberOf(id)
      const name = document.createElement('span')
      name.textContent = missions[id].title
      const skill = document.createElement('small')
      skill.textContent = missions[id].skill
      name.append(skill)
      const mark = document.createElement('b')
      button.append(key, name, mark)
      return button
    })
    get('stops').replaceChildren(...this.choices)
  }

  update(state: Snapshot) {
    this.state = state
    if (state.kind === 'won') this.finish()
  }

  private close(panel: HTMLDialogElement) {
    panel.close()
    if (!this.ending.open) this.controls.resume()
  }

  private select(id: Station) {
    this.chart.close()
    this.ending.close()
    this.controls.visit(id)
    this.controls.resume()
  }

  private patch(sensor: boolean) {
    this.close(this.board)
    this.controls.patch(sensor)
  }

  chooseInput() {
    get('patch-help').textContent = missions[3].rack[2]
    get('auxiliary').setAttribute('aria-pressed', String(!this.state.sensor))
    get('sensor').setAttribute('aria-pressed', String(this.state.sensor))
    this.board.showModal()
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
        this.close(this.book)
      }, { once: true })
      row.append(sample, usage)
      return row
    }))
    referenceLinks(get('references'), id)
    this.book.showModal()
    this.book.scrollTop = 0
  }

  private complete(id: Station) {
    return (this.state.cleared & (1 << (id - 1))) !== 0
  }

  private finished() { return stations.every(id => this.complete(id)) }

  private map() {
    this.controls.stop()
    const id = this.state.room
    const cleared = stations.filter(n => this.complete(n))
    get('coast').replaceChildren(coast(id, cleared))
    get('progress').textContent = cleared.length + ' / ' + stations.length + ' stations clear'
    get('dispatch').textContent = this.finished()
      ? 'Meridian is alongside. The relief crew is unloading at first light.'
      : 'After the storm, the relief ferry Meridian waits outside the breakwater. Bring the harbor back online.'
    this.choices.forEach((button, i) => {
      const n = stations[i]!
      button.setAttribute('aria-current', String(n === id))
      button.lastElementChild!.textContent = this.complete(n) ? '✓ Clear' : n === id ? 'Here' : ''
      button.setAttribute('aria-label', `${n} · ${missions[n].title} · ${missions[n].skill}` +
        (this.complete(n) ? ' · cleared' : '') + (n === id ? ' · restart room' : ''))
      if (n === id) button.lastElementChild!.textContent = this.complete(n) ? '✓ Replay' : 'Restart'
    })
    this.chart.showModal()
    this.chart.scrollTop = 0
  }

  private finish() {
    this.controls.stop()
    const id = this.state.room
    const mission = missions[id]
    const complete = this.finished()
    get('cleared-room').textContent = numberOf(id) + '  //  ' + mission.title + (complete ? '  ·  5 / 5 clear' : '')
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
    get('radio').textContent = complete
      ? 'All five stations clear. Meridian is alongside. Relief supplies are coming ashore. Thank you, night shift.'
      : mission.radio
    referenceLinks(get('further'), id, true)
    const next = stations.find(n => n > id)
    get('next').textContent = next && !complete ? numberOf(next) + ' · ' + missions[next].title + ' →' : 'View route →'
    get('end-map').hidden = !next || complete
    this.ending.showModal()
    this.ending.scrollTop = 0
  }

  // Let Escape use the browser's cancel event for the topmost modal only.
  handle(e: KeyboardEvent, key: string) {
    const choose = !e.repeat
    if (this.book.open) {
      if (choose && key === 'g') this.close(this.book)
    } else if (this.chart.open) {
      const id = stations.find(n => String(n) === key)
      if (id && choose) this.select(id)
      if (choose && key === 'm') this.close(this.chart)
    } else if (this.board.open) {
      if (choose && (key === '1' || key === '2')) this.patch(key === '2')
    } else if (this.ending.open) {
      if (choose && key === 'r') this.select(this.state.room)
      if (choose && key === 'm') this.map()
      if (choose && key === 'g') this.guide()
    } else if (!dialog('terminal').open && (key === 'm' || key === 'g')) {
      if (choose) key === 'g' ? this.guide() : this.map()
    } else return false
    return true
  }
}
