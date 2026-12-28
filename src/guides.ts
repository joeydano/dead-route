import type { Station } from './simulation.ts'

type Link = [title: string, url: string]
type Guide = {
  question: string
  concept: string
  checks: [command: string, purpose: string][]
  model: string
  references: [Link, ...Link[]]
}

// Offline notes and read-only examples. External pages open only on request.
export const guides: Record<Station, Guide> = {
  1: {
    question: 'Which traffic needs a gateway?',
    concept: 'A /24 keeps the first three address numbers fixed. A destination on that network is local. For a different network, the console sends traffic to the next hop in its default route. That gateway must be a router it can reach locally.',
    checks: [
      ['ip addr', 'Find your address and prefix.'],
      ['ip route', 'Look for the default via line.'],
      ['ping 192.168.20.15', 'Does the remote controller reply?'],
    ],
    model: 'Here one ping sends a single probe. The door checks the controller service separately. The console and the door share a route.',
    references: [['Linux · ip route', 'https://man7.org/linux/man-pages/man8/ip-route.8.html']],
  },
  2: {
    question: 'Why does the wrong machine reply?',
    concept: 'The Domain Name System (DNS) lets programs look up a name. An A record gives an IPv4 address. If a receiver moves, a stale record can lead to a working machine that serves the wrong data.',
    checks: [
      ['dig +short tide.harbor.test', 'Look up the address in DNS.'],
      ['ping tide.harbor.test', 'Does that address reply?'],
      ['feed status', 'Identify the source of the data.'],
    ],
    model: 'The zone and feed commands are training tools. This station has no cache. Real clients can keep using an older answer until its time to live expires.',
    references: [
      ['BIND · dig', 'https://bind9.readthedocs.io/en/stable/manpages.html#dig-dns-lookup-utility'],
      ['RFC 1035 · A records', 'https://www.rfc-editor.org/rfc/rfc1035.html#section-3.4.1'],
    ],
  },
  3: {
    question: 'Will it work after a reboot?',
    concept: 'On a system using systemd, a service unit describes a background process. Active tells you if it is running now. Enabled means this unit is set to start at boot. A start can still fail if equipment is missing.',
    checks: [
      ['systemctl status pump-watch', 'Compare loaded and active.'],
      ['journalctl -u pump-watch', 'Read the last service event.'],
    ],
    model: 'This monitor needs a sensor signal. Once you restore the input, start the service. Enable arranges future starts. Adding --now requests a start as well.',
    references: [
      ['systemd · systemctl', 'https://www.freedesktop.org/software/systemd/man/latest/systemctl.html'],
      ['systemd · journalctl', 'https://www.freedesktop.org/software/systemd/man/latest/journalctl.html'],
    ],
  },
  4: {
    question: 'What can the sorter actually do?',
    concept: 'A role bundles permissions. An identity can have several roles. Least privilege means granting only the access needed for the job. Compare each allowed action with the job ticket.',
    checks: [
      ['access list sorter', 'List the sorter’s roles.'],
      ['access roles', 'Read what each role grants.'],
      ['access check sorter', 'See the combined permissions.'],
    ],
    model: 'Here every grant adds to what the identity can do. Revoking one role removes only the rights it alone supplied. Other systems can also have explicit deny rules.',
    references: [
      ['NIST · Least privilege', 'https://csrc.nist.gov/glossary/term/least_privilege'],
      ['OWASP · Authorization', 'https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Cheat_Sheet.html'],
    ],
  },
  5: {
    question: 'Which build is safe to put live?',
    concept: 'Origin tells you where a build came from. Automated checks cover known requirements. Neither guarantees compatibility with the installed lens. Staging loads a separate copy so a failed test leaves the live beacon alone.',
    checks: [
      ['release list', 'Find the builds and lens version.'],
      ['release inspect r13', 'Compare origin, checks and optics.'],
    ],
    model: 'Here the desk supplies verification results. Each new staging needs a fresh test. A real rollout can add a canary, sending a small share of live traffic to a new build before wider use.',
    references: [
      ['SLSA · Verifying artifacts', 'https://slsa.dev/spec/v1.2/verifying-artifacts'],
      ['Google SRE · Canary releases', 'https://sre.google/workbook/canarying-releases/'],
    ],
  },
}

export function referenceLinks(parent: HTMLElement, id: Station, firstOnly = false) {
  const sources = guides[id].references
  parent.replaceChildren(...sources.slice(0, firstOnly ? 1 : sources.length).map(([label, href]) => {
    const link = document.createElement('a')
    link.href = href
    link.textContent = label + ' ↗'
    link.setAttribute('aria-label', label + ' (opens a new tab)')
    link.target = '_blank'
    link.rel = 'noopener noreferrer'
    link.referrerPolicy = 'no-referrer'
    return link
  }))
}
