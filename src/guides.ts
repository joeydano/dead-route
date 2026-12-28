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
  6: {
    question: 'Who can open an encrypted pouch?',
    concept: 'The recipient shares a public encryption key and keeps a matching private key secret. Pick the public key from a trusted directory. The recipient needs the private key to open the message. A separate signing key can establish who sent it.',
    checks: [
      ['keys list', 'Compare owners and allowed uses.'],
      ['pouch status', 'Check the recipient before loading.'],
    ],
    model: 'These are key labels. No roster or real keys are stored here. In a hybrid system, public-key cryptography can protect a short session key that in turn protects the message.',
    references: [
      ['OpenPGP · Confidentiality', 'https://www.rfc-editor.org/rfc/rfc9580.html#section-2.1'],
      ['RFC 9180 · Hybrid encryption', 'https://www.rfc-editor.org/rfc/rfc9180.html#section-1'],
    ],
  },
  7: {
    question: 'What does a valid signature prove?',
    concept: 'A signer uses a private key. A verifier uses the corresponding trusted public key to check the signature against the message. The message stays readable. A valid signature on a different issue or by a different office can still fail the release policy.',
    checks: [
      ['order list', 'Compare the reels with the release ticket.'],
      ['order status', 'Read the result for this exact copy.'],
    ],
    model: 'The press supplies simulated signature results. A mismatch could come from changed bytes, a damaged signature or the wrong key. A printed label alone gives no proof.',
    references: [
      ['NIST · Digital signatures', 'https://csrc.nist.gov/glossary/term/digital_signature'],
      ['OpenPGP · Signing', 'https://www.rfc-editor.org/rfc/rfc9580.html#section-2.2'],
    ],
  },
  8: {
    question: 'Which end of the SSH link is this key for?',
    concept: 'Secure Shell (SSH) authenticates the server with its host key. A fingerprint identifies a key. Check it against a separate trusted source. For user authentication here, a local agent signs a proof and the server checks the public key registered for the account.',
    checks: [
      ['link status', 'Compare the host offer and the radio slip.'],
      ['link keys', 'Match a local identity to the account.'],
    ],
    model: 'The link commands are fictional. Each radio tag stands for a full fingerprint. In practice compare the entire fingerprint through a trusted channel. Stop if the records disagree.',
    references: [
      ['OpenSSH · Host fingerprints', 'https://man.openbsd.org/ssh#VERIFYING_HOST_KEYS'],
      ['RFC 4252 · User keys', 'https://www.rfc-editor.org/rfc/rfc4252.html#section-7'],
    ],
  },
  9: {
    question: 'Can the client trust this HTTPS service?',
    concept: 'TLS protects the connection. A server presents its certificate (the leaf) and usually an intermediate certificate. The client validates the path to a root it already trusts. It also checks the requested name against the Subject Alternative Name (SAN), the date and the allowed use.',
    checks: [
      ['cert check', 'Read the client’s name, time, usage and path checks.'],
      ['cert list', 'Compare the available leaves and issuers.'],
    ],
    model: 'This stand uses exact DNS names and whole days in June. It supplies the signature and issuer checks. A real TLS client applies additional policy and checks proof that the server holds the private key.',
    references: [
      ['RFC 9525 · Service names', 'https://www.rfc-editor.org/rfc/rfc9525.html#section-6'],
      ['RFC 5280 · Certificate paths', 'https://www.rfc-editor.org/rfc/rfc5280.html#section-6'],
    ],
  },
  10: {
    question: 'Does signing in grant a cargo permit?',
    concept: 'Authentication establishes identity. Multi-factor authentication (MFA) combines different kinds of proof, such as something you have and something you know. Authorization then decides which actions that identity may perform. A scope limits what a permit covers.',
    checks: [
      ['shift status', 'Check the session and active permit.'],
      ['shift scopes', 'Match the permit to the courier’s job.'],
    ],
    model: 'Each proof is a simulated receipt for Nia. Never enter credentials. Here a fresh reading ends the old session. The authorization desk checks the courier’s assignment separately.',
    references: [
      ['NIST · Authentication factors', 'https://pages.nist.gov/800-63-4/sp800-63b.html'],
      ['OWASP · Authorization', 'https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Cheat_Sheet.html'],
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
