# Dead Route · The harbor and Signal House

A storm has cut off the night shift. The relief ferry *Meridian* needs a working route into the basin by daybreak. Across the inlet, the clinic is waiting for its supplies. Restore the five harbor stations and five Signal House rooms in any order. [Dispatch](STATION_PLAN.md) connects the two shores.

## What counts as a repair

Blood evaluates the current equipment and service state. Evidence is available in any order. Looking at a panel, reading a guide or typing a particular diagnostic never awards progress. A repair unlocks the exit. Reversing it before crossing closes that exit. Crossing records one completion for that visit. Replaying or changing stations restores that room's initial fault, position, hints, console history and draft. The chart retains completed stops in memory until the page reloads. It also permits direct practice at any station.

| Stop | Evidence available before leaving | Inference | Exit condition before crossing |
| --- | --- | --- | --- |
| 01 · The Silent Relay | Router plate .1, door controller on 192.168.20.15, `ip addr` and `ip route` show 192.168.10.20/24 via silent .254 | The connected route reaches .1. The default route strands traffic for a different /24. | The controller service is reachable via the forwarding router with a working return path. |
| 02 · False Bearing | Buoy plate names the new receiver at .42. A lookup gives .41. Both reply but the feed identifies .41 as an archive. | An A record names an IPv4 address. Receiving a ping reply says nothing about which application answered. | The tide name resolves to the receiver serving live observations. |
| 03 · Cold Start | Patch board labels A as auxiliary and B as the sensor. The last journal event reports missing readings. Unit status shows runtime and boot settings separately. | Repair the input first. Starting a service and arranging for it to start at boot are independent operations. | Sensor B connected, pump-watch running and enabled. |
| 04 · Paper Trail | Job ticket specifies read-only access to the manifest. Role descriptions and an effective access check reveal a write grant. | Permissions from assigned roles accumulate here. Adding a narrower role leaves broad permissions in place. | The sorter can read the manifest, cannot write it and has no stock permission. |
| 05 · First Light | Lens plate specifies V2. Inspection lists origin, prior checks and target optics. The isolated bench reports the candidate's result. | A trusted build can still be incompatible. Test the exact staged release before switching live traffic. | The live release meets origin, check and optical requirements after a successful bench test. |
| 06 · Sealed Pouch | Tube says Clinic. The directory lists the owners and purposes of three public keys. A misaddressed copy stays on the desk. | The owner of the matching private key can open the pouch. A signature verification key has a different job. | A copy sealed for Clinic is physically loaded. A new seal unloads the tube. |
| 07 · Signed Orders | Release ticket specifies Relief issue 17. The reel labels are unverified. The console distinguishes a damaged copy, a valid earlier issue and a valid Stores copy. | Verify this exact message against an independently trusted key and apply the release policy. | The loaded reel has a valid Relief signature and issue 17. Loading a reel clears its earlier check. |
| 08 · The Far End | Trusted radio slip and SSH offer identify the host. The account record and local agent list identify the user key. | A reachable host and the right user key do not authenticate the server. Compare its fingerprint independently. | Matching host reference collected and confirmed, keeper identity selected and its simulated session open. Closing the link or changing identity relocks. |
| 09 · Chain of Light | Station clock shows June 15. Door names clinic.harbor.test. The client reports DNS name, date, use and issuer path independently. | All checks must pass for the same service. The client’s trusted root is fixed. | Current server leaf with matching DNS SAN and a valid path through its intermediate to Port Root. |
| 10 · Shift Change | Reader presents two possible proofs alongside a badge. Job ticket distinguishes a courier pickup from managing the fleet. | Two possession proofs count as one kind of factor. Signing in alone confers no permit. | Nia’s badge and passphrase proof establish a session and the desk grants a pickup permit. A new reading or ending the session removes the permit. |

## Two routes through each station

Walk through the open gate after each repair. The console accepts repeated whitespace. Text shown in backticks is submitted to the game only.

1. **Relay** · Inspect the rack and door. Compare `ip addr` with `ip route`. Try `ping 192.168.10.1` and `ping 192.168.20.15`. Run `ip route replace default via 192.168.10.1` and retry the controller. Or replace the gateway directly. The LAN router forwards through 192.168.20.1 and the controller returns through that interface.
2. **Tide** · Compare `dig +short tide.harbor.test`, `ping tide.harbor.test` and `feed status` with the buoy plate. Run `zone set tide.harbor.test A 192.168.30.42` and look up the name again. Or use the plate and update the record directly.
3. **Pumps** · Read `journalctl -u pump-watch`. Patch B at the board. Run `systemctl start pump-watch`, inspect `systemctl status pump-watch` and run `systemctl enable pump-watch`. Or patch B first and use `systemctl enable --now pump-watch`.
4. **Sorter** · Compare `access roles`, `access list sorter` and `access check sorter`. Run `access grant sorter reader` and check again. Run `access revoke sorter editor`. Or revoke editor first and then grant reader. The second order temporarily removes read access.
5. **Light** · Use `release list`, `release inspect r13` and `release stage r13`. Test it at the lens bench. Inspect and stage r14 instead. Retest, then `release promote r14`. Or go straight to `release stage r14`, use the bench and promote r14. Rolling back restores the incompatible live build.
6. **Mail** · Check `keys list`. Try `pouch seal reed` on the test desk and inspect `pouch status`. The tube holds it back. Prepare a fresh copy with `pouch seal iris` and use E at the tube. Or seal for iris and load it directly. `pouch reset` discards the copy.
7. **Press** · Read the release ticket. Try `order verify bell` on reel A. Use `order list` and compare B with D. Load B and verify to see a valid signature on an earlier issue. Use `order load d` and `order verify bell`. Or load D and verify directly. The other valid signer can be checked with `order load c` and `order verify kiln`.
8. **Mast** · Press E at the radio. Compare the two tags in `link status`, confirm with `link host tern-72`, read `link keys`, choose `link use dawn` and request `link open`. Or choose dawn first, collect the slip, confirm the host and open. Selecting an identity is a local choice. The host must be verified before the simulated session can start.
9. **Clock** · Read the clock and `cert check`. Compare `cert list` with the requested DNS name, server purpose, date and issuer. Run `cert leaf c15` then `cert chain bay`. Or stage Bay first and then select c15. Both approaches change one configuration field at a time. The four wall lamps show the client’s checks.
10. **Tram** · Read `shift scopes`. Meet Nia with E. Try 1 and check `shift status` for the duplicate factor. Return for 2 and run `shift request pickup`. Or meet Nia first, choose 2, then request pickup directly. No password is entered. `shift end` closes the session.

## Optional calls at Dispatch

Crossing both rooms in a pair makes an optional radio call available from the debrief with **C** or from **M → Dispatch**. Pick 1, 2 or 3. The crew explains each choice. A correct answer marks the channel for this shift. Closing a call, retrying or reviewing one never affects a room or delays the ending. The map tracks calls separately from crossings.

| Service | Decision the caller needs |
| --- | --- |
| Mast control · 01 + 08 | A response establishes reachability. Check the trusted fingerprint before identifying the host. |
| Tide reports · 02 + 09 | A trusted chain for the archive cannot satisfy a request for the tide name. |
| Storm alerts · 03 + 06 | Arrange startup after a reboot and encrypt the roster for the clinic. A plain signed message remains readable. |
| Cargo office · 04 + 10 | Confirm both Nia’s session and her own permit. The sorter has a separate role. |
| Beacon supply · 05 + 07 | Verify the artifact and test the exact V2 candidate. An earlier test does not cover a replacement. |

## What the fixtures simplify

All required concepts, labels, command forms and hints are in the game. No prior shell experience or external reading is required. The field guide offers optional references. The console is a fixed grammar with simulated operator privileges and no process, device or network access.

- The relay shares one network configuration with its door. Its controller service is healthy. Ping represents one request and reply.
- The tide station has a single local zone, no recursive lookups, propagation delay or caches. The `zone` and `feed` tools belong to the game. Real DNS changes can remain invisible to some clients while cached entries expire.
- The pump unit is installable and its boot target is active on startup. The journal shows only the latest unit event. A missing sensor causes this specific service to fail. Other units may behave differently.
- The access tool models additive grants for one service identity. It has no deny rules, nesting, inheritance or delay.
- The release desk models supplied trust and check results. It runs no real build, verification or deployment. A bench compatibility test is a preflight check. A production canary would also serve limited live traffic and compare observed health before rollout.
- The mail and press use pre-trusted public key labels and fixed results. They contain no cryptographic code, private keys, roster or signatures. [OpenPGP’s overview](https://www.rfc-editor.org/rfc/rfc9580.html#section-2) covers how confidentiality and signatures can be combined. [NIST’s definition](https://csrc.nist.gov/glossary/term/digital_signature) explains what verification establishes.
- The radio represents a separate trusted source. Each short label stands for a complete fingerprint. The SSH client, local signing agent and server are fictional. See [OpenSSH’s host checks](https://man.openbsd.org/ssh#VERIFYING_HOST_KEYS) and [SSH user authentication](https://www.rfc-editor.org/rfc/rfc4252.html#section-7).
- The HTTPS stand checks exact DNS names in Subject Alternative Name, inclusive whole days, an explicit purpose and a supplied path result. It assumes correct server key possession and valid intermediate constraints for the configured path. It does not process real certificates, revocation data or a TLS handshake. See [service identity](https://www.rfc-editor.org/rfc/rfc9525.html#section-6) and [certificate validation](https://www.rfc-editor.org/rfc/rfc5280.html#section-6).
- Nia’s reader reports two simulated proofs for one identity. Her permit lasts only for this session. The room illustrates [different authentication factors](https://pages.nist.gov/800-63-4/sp800-63b.html) and [authorization](https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Cheat_Sheet.html). It makes no assurance-level claim.
