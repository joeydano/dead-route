import { coast, positions } from './art/chart.ts'
import { get } from './dom.ts'
import { missions, numberOf } from './missions.ts'
import { harborRooms, signalRooms, stations, type Snapshot, type Station } from './simulation.ts'

const districts = {
  harbor: {
    name: 'Harbor', rooms: harborRooms, lamp: 1,
    fault: 'Meridian is waiting off the breakwater. Restore the harbor so the relief ferry can dock.',
    online: 'Meridian is alongside. The crew is unloading relief supplies for the clinic.',
  },
  signal: {
    name: 'Signal House', rooms: signalRooms, lamp: 2,
    fault: 'The clinic is cut off. Secure its messages and clear the courier to collect crate 17.',
    online: 'The clinic has a secure line. Nia has clearance to carry crate 17 aboard the tram.',
  },
}
const hub = 4
const views = ['harbor', 'signal', 'dispatch'] as const
type View = typeof views[number]

// Labels and travel links for the five switchboard lamps returned by Blood.
// The activation rules live in sim/grid.blood.
const services = [
  { name: 'Mast control', lamp: 8, pair: [1, 8], topic: 'Routing + SSH',
    note: 'The relay carries traffic to the mast. SSH verifies the mast and the keeper at opposite ends of the link.' },
  { name: 'Tide reports', lamp: 16, pair: [2, 9], topic: 'DNS + TLS',
    note: 'The clinic plans pickups using the live tide feed and a booking page with a verified identity.' },
  { name: 'Storm alerts', lamp: 32, pair: [3, 6], topic: 'Monitoring + encryption',
    note: 'Pump readings tell the crew when to move people. The mail tube carries a private roster to the clinic.' },
  { name: 'Cargo office', lamp: 64, pair: [4, 10], topic: 'Roles + sign-in',
    note: 'The sorter can read the manifest. Nia signs in separately to collect her assigned crate.' },
  { name: 'Beacon supply', lamp: 128, pair: [5, 7], topic: 'Releases + signatures',
    note: 'The light needs a tested release. The crew needs a verified order to move supplies ashore.' },
] as const
const districtOf = (id: Station) => id <= 5 ? 'harbor' : 'signal'
const restored = (state: Snapshot, id: Station) => Boolean(state.cleared & (1 << (id - 1)))
const lit = (state: Snapshot, lamp: number) => Boolean(state.grid & lamp)
const count = (state: Snapshot, rooms: readonly Station[]) => rooms.filter(id => restored(state, id)).length
const shortcut = (id: Station) => String(id % 10)

export function districtStatus(state: Snapshot) {
  const district = districts[districtOf(state.room)]
  return district.name + ' · ' + (lit(state, district.lamp) ? 'online' : count(state, district.rooms) + '/5')
}

// Prefer the next unfinished room on the current route. Free practice through
// the chart stays available even when the whole station is online.
export function nextStop(state: Snapshot) {
  const rooms: readonly Station[] = districts[districtOf(state.room)].rooms
  const pending = (id: Station) => !restored(state, id)
  return rooms.find(n => n > state.room && pending(n)) ?? rooms.find(pending) ?? stations.find(pending)
}

export function crossingReport(state: Snapshot) {
  const id = state.room
  const district = districts[districtOf(id)]
  const service = services.find(({ pair: [a, b] }) => id === a || id === b)!
  const partner = service.pair[0] === id ? service.pair[1] : service.pair[0]
  const status = lit(state, service.lamp)
    ? service.name + ' online · ' + service.topic
    : service.name + ' also needs ' + numberOf(partner) + ' · ' + missions[partner].title
  const report = lit(state, hub)
    ? 'Dispatch online. Meridian is alongside. The tram has crossed the inlet and the clinic has crate 17. Good work, night shift.'
    : lit(state, district.lamp) ? district.online : missions[id].radio
  return { status, report, progress: district.name + ' · ' + count(state, district.rooms) + ' / 5 clear' }
}

function button(id: string, onClick: () => void, signal: AbortSignal) {
  const item = document.createElement('button')
  item.id = id
  item.addEventListener('click', onClick, { signal })
  return item
}

export class StationMap {
  private view: View = 'harbor'
  private state!: Snapshot
  private readonly choices: HTMLButtonElement[]
  private readonly pins: HTMLButtonElement[]
  private readonly feeds: HTMLButtonElement[]

  constructor(select: (id: Station) => void, signal: AbortSignal) {
    for (const view of views) {
      get(view + '-view').addEventListener('click', () => this.show(view), { signal })
    }
    get('hub').addEventListener('click', () => this.show('dispatch'), { signal })
    this.pins = stations.map(id => {
      const pin = button('pin-' + id, () => select(id), signal)
      const [x, y] = positions[id]
      pin.style.left = x + '%'
      pin.style.top = y + '%'
      pin.textContent = numberOf(id)
      pin.title = missions[id].title
      return pin
    })
    get('pins').replaceChildren(...this.pins)
    this.choices = stations.map(id => {
      const choice = button('station-' + id, () => select(id), signal)
      choice.setAttribute('aria-keyshortcuts', shortcut(id))
      const key = document.createElement('kbd')
      key.textContent = numberOf(id)
      const name = document.createElement('span')
      name.textContent = missions[id].title
      const skill = document.createElement('small')
      skill.textContent = missions[id].skill
      name.append(skill)
      choice.append(key, name, document.createElement('b'))
      return choice
    })
    get('stops').replaceChildren(...this.choices)
    this.feeds = services.map(({ lamp, pair, name, topic, note }, i) => {
      const row = button('service-' + lamp, () => {
        const id = pair.find(n => !restored(this.state, n))
        if (id) select(id)
      }, signal)
      const ids = document.createElement('kbd')
      ids.textContent = pair.map(numberOf).join(' + ')
      const description = document.createElement('span')
      description.textContent = name
      const concept = document.createElement('small')
      concept.textContent = topic
      description.append(concept)
      row.append(ids, description, document.createElement('b'))
      row.setAttribute('aria-description', note)
      for (const type of ['pointerenter', 'focus']) row.addEventListener(type, () => this.trace(i), { signal })
      for (const type of ['pointerleave', 'blur']) row.addEventListener(type, () => this.trace(), { signal })
      return row
    })
    get('services').replaceChildren(...this.feeds)
  }

  open(state: Snapshot) {
    this.state = state
    get('station-count').textContent = count(state, stations) + ' / 10 restored'
    get('hub').classList.toggle('lit', lit(state, hub))
    get('delivery').toggleAttribute('hidden', !lit(state, hub))
    this.choices.forEach((choice, i) => {
      const pin = this.pins[i]!
      const n = stations[i]!
      const here = n === state.room
      const done = restored(state, n)
      const label = numberOf(n) + ' · ' + missions[n].title + ' · ' + missions[n].skill +
        (done ? ' · cleared' : '') + (here ? ' · restart room' : '')
      for (const item of [choice, pin]) {
        item.setAttribute('aria-current', String(here))
        item.classList.toggle('lit', done)
        item.setAttribute('aria-label', label)
      }
      choice.lastElementChild!.textContent = here ? done ? '✓ Replay' : 'Restart' : done ? '✓ Clear' : ''
    })
    this.feeds.forEach((row, i) => {
      const service = services[i]!
      const pending = service.pair.find(n => !restored(state, n))
      const powered = lit(state, service.lamp)
      row.classList.toggle('lit', powered)
      row.disabled = powered
      row.lastElementChild!.textContent = powered ? '✓ Online' : pending ? 'Go ' + numberOf(pending) + ' →' : ''
    })
    this.show(lit(state, hub) && state.completed ? 'dispatch' : districtOf(state.room))
  }

  private show(view: View) {
    this.view = view
    const { state } = this
    const combined = view === 'dispatch'
    for (const id of views) get(id + '-view').setAttribute('aria-pressed', String(view === id))
    get('services').hidden = !combined
    get('stops').hidden = combined
    this.choices.forEach((choice, i) => {
      choice.hidden = districtOf(stations[i]!) !== view
    })
    const progress = get('progress')
    const dispatch = get('dispatch')
    if (view === 'dispatch') {
      const online = services.filter(service => lit(state, service.lamp)).length
      progress.textContent = online + ' / 5 shared services online'
    } else {
      const district = districts[view]
      progress.textContent = count(state, district.rooms) + ' / 5 stations clear'
      dispatch.textContent = lit(state, district.lamp) ? district.online : district.fault
    }
    this.trace()
    get('terrain').replaceChildren(coast(state, view))
  }

  private trace(index?: number) {
    const path = document.getElementById('trace')!
    path.removeAttribute('d')
    this.pins.forEach(pin => pin.classList.remove('paired'))
    if (this.view !== 'dispatch') return
    const service = index === undefined ? undefined : services[index]
    if (!service) {
      get('dispatch').textContent = lit(this.state, hub)
        ? 'Dispatch online. Nia’s tram carried the clinic supplies across the inlet.'
        : 'Each service needs a room on both shores. Restore all five to send the clinic tram across the inlet.'
      return
    }
    get('dispatch').textContent = service.note
    const [from, to] = service.pair.map(id => {
      get('pin-' + id).classList.add('paired')
      const [x, y] = positions[id]
      return [Math.round(x * 2.7), Math.round(y * 1.84)].join(' ')
    })
    path.setAttribute('d', `M${from} Q110 94 135 94 T${to}`)
    path.setAttribute('stroke', lit(this.state, service.lamp) ? '#74f5ce' : '#ffc679')
  }

  handle(key: string, select: (id: Station) => void) {
    const id = stations.find(n => shortcut(n) === key)
    if (id) select(id)
    if (key === 'arrowleft' || key === 'arrowright') {
      const index = views.indexOf(this.view) + (key === 'arrowleft' ? -1 : 1)
      this.show(views[(index + views.length) % views.length]!)
      get(this.view + '-view').focus()
    }
  }
}
