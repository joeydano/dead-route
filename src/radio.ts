import { dialog, get } from './dom.ts'
import type { Snapshot } from './simulation.ts'

type Option = readonly [id: string, label: string]
type Call = {
  from: string
  subject: string
  question: string
  choices: [Option, Option, Option]
}

// IDs are stable if we later reorder the responses. The scenario is fixed
// for each channel. Blood checks availability and returns the crew's reply.
export const calls = {
  8: {
    from: 'Keeper · Mast control',
    subject: 'A voice on the line',
    question: 'The route is back. My SSH client shows a host fingerprint. I have the radio slip here. What have we established so far?',
    choices: [
      ['mast.route', 'The gateway has verified the mast’s identity.'],
      ['mast.compare', 'A host is reachable. Compare the fingerprint with the slip.'],
      ['mast.user', 'The mast has authorized the keeper’s account.'],
    ],
  },
  16: {
    from: 'Clinic · Tide reports',
    subject: 'The wrong shore',
    question: 'We requested tide.harbor.test. DNS sent us to the archive. Its chain reaches Port Root, but its only DNS name is archive.harbor.test. Why did the client stop?',
    choices: [
      ['tide.root', 'The chain lacks a trust anchor.'],
      ['tide.age', 'The tide reading is too old.'],
      ['tide.name', 'The certificate identifies a different service.'],
    ],
  },
  32: {
    from: 'Engineer · Storm alerts',
    subject: 'Before the restart',
    question: 'The pump monitor is running with its sensor connected, but it’s disabled at boot. We also need to send a private roster to the clinic. What covers both jobs?',
    choices: [
      ['storm.both', 'Enable the monitor at boot. Seal for the clinic’s public key.'],
      ['storm.once', 'Check today’s readings. Seal for the clinic’s public key.'],
      ['storm.sign', 'Enable the monitor at boot. Sign the plain roster.'],
    ],
  },
  64: {
    from: 'Quartermaster · Cargo office',
    subject: 'Who can collect?',
    question: 'The sorter can read the manifest. Nia has presented her badge and passphrase. Which evidence permits her to take crate 17?',
    choices: [
      ['cargo.read', 'The sorter’s permission to read the manifest.'],
      ['cargo.permit', 'Nia’s verified session and a pickup permit for this crate.'],
      ['cargo.login', 'Her two sign-in factors alone.'],
    ],
  },
  128: {
    from: 'Lookout · Beacon supply',
    subject: 'A second light',
    question: 'The publisher’s signature on this V1 build checks out. The replacement lamp uses V2 optics. What should we require before promotion?',
    choices: [
      ['beacon.stamp', 'A second signature on the V1 build.'],
      ['beacon.old', 'A bench result from last month’s release.'],
      ['beacon.exact', 'A trusted V2 build that passes its own lens test.'],
    ],
  },
} satisfies Record<number, Call>

export type Channel = keyof typeof calls

export class Radio {
  private readonly panel = dialog('transmission')
  private readonly options = [get('reply-1'), get('reply-2'), get('reply-3')]
  private readonly send: (id: string) => Snapshot
  private current!: Call
  private resolved = false

  constructor(send: (id: string) => Snapshot, signal: AbortSignal) {
    this.send = send
    this.options.forEach((button, i) => button.addEventListener('click', () => this.reply(i), { signal }))
    get('hang-up').addEventListener('click', () => this.panel.close(), { signal })
  }

  get open() { return this.panel.open }

  tune(channel: Channel) {
    this.current = calls[channel]
    this.resolved = false
    get('caller').textContent = this.current.from
    get('call-title').textContent = this.current.subject
    get('question-air').textContent = this.current.question
    get('response').textContent = 'Choose a reply. You can try again or close the call at any time.'
    get('response').className = ''
    this.options.forEach((button, i) => {
      button.lastElementChild!.textContent = this.current.choices[i]![1]
      button.removeAttribute('aria-disabled')
      button.className = ''
    })
    this.panel.showModal()
    this.panel.scrollTop = 0
  }

  private reply(index: number) {
    if (this.resolved) return
    const state = this.send(this.current.choices[index]![0])
    this.resolved = state.kind === 'line'
    const result = this.resolved ? 'confirmed' : 'retry'
    this.options[index]!.className = result
    get('response').className = result
    get('response').textContent = (this.resolved ? 'Copy that. ' : 'Try again. ') + state.text
    if (this.resolved) {
      this.options.forEach(button => button.setAttribute('aria-disabled', 'true'))
      get('hang-up').focus({ preventScroll: true })
    }
    get('response').scrollIntoView({ block: 'nearest' })
  }

  handle(key: string) {
    if (key === '1' || key === '2' || key === '3') this.reply(Number(key) - 1)
  }
}
