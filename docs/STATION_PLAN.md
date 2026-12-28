# Station atlas · restoring the inlet

**Play today** in the [ten rooms](../README.md) on either side of Dispatch. **Explore the proposal** by opening [station-atlas.html](station-atlas.html) from a checkout in any modern browser. The atlas works offline. Select a district to see its rooms. At Dispatch, choose a proposed incident to trace the districts it would connect. Or choose **See in-game services** and follow a current pair to a related proposal. Changing the layout keeps the same selection.

Meridian brings relief supplies to the west shore. The clinic and its courier are stranded on the east shore. Every repair has a local result the player can see, a crossing that stays lit on the map, and a contribution to a service somewhere else. The first full-station payoff is Nia’s tram carrying crate 17 across the inlet.

## What the game implements

| Part of the station | Rooms | When it comes online |
| --- | --- | --- |
| Harbor | 01–05 | All five crossings bring Meridian alongside. |
| Signal House | 06–10 | Five crossings establish a secure line and clear Nia for pickup. |
| Dispatch | Both shores | Five pairs complete the switchboard. The clinic tram runs. |

Each pair has one room on each shore. The two rooms can be solved in either order. Their crossings restore a shared service lamp in [Blood](../sim/grid.blood). The first debrief offers a trip to the partner room. Press **M**, then choose **Dispatch** to inspect the routes. Selecting a pending row takes the player to a missing room. An online row opens an [optional radio call](MISSIONS.md#optional-calls-at-dispatch) about the two lessons. These short decisions have feedback and an independent record of answered calls.

| Dispatch service | Rooms | What they contribute |
| --- | --- | --- |
| Mast control | 01 + 08 | A working route carries a session that checks the server and the operator. |
| Tide reports | 02 + 09 | The clinic needs live tide data and an authenticated scheduling page. |
| Storm alerts | 03 + 06 | Pump telemetry informs a decision to send a private roster. |
| Cargo office | 04 + 10 | The machine can read the manifest. The courier needs a separate, limited permit. |
| Beacon supply | 05 + 07 | Tested equipment guides the ferry. A verified order releases its cargo. |

These are story milestones. The individual fixtures stay isolated. For instance, the clinic certificate in 09 belongs to the clinic. Its identity never transfers to the tide service. The combined faults below are future missions.

## Two candidates for a larger map

### A · Dispatch Ring · recommended

![Six districts around a central switchboard with the existing Harbor and Signal House connected.](atlas-ring.png)

Keep the existing east–west line. Extend the two dotted spurs north to Wind Farm and south to Dry Dock. Add Switchyard on the northwest shore and Foundry on the southeast shore. The perimeter becomes a loop with short trips back to Dispatch. One district can be added at a time.

The ring supports a player who follows one subject in depth and another who follows a service across several subjects. Keep a suggested next stop, show at most one nearby joint incident after a crossing and let **M** expose the full chart. The main risk is choice overload. At six districts, show the selected district’s five numbered rooms and use local number shortcuts. Preserve permanent room IDs in Blood.

### B · Twin Lines

![Two parallel routes with side transfers between the operations and delivery tracks.](atlas-lines.png)

Organize the same districts into three stops per line. The upper line goes Harbor → Switchyard → Wind Farm. The lower line goes Signal House → Foundry → Dry Dock. The first pair shares Dispatch, a second transfer links network policy with trusted releases, and the last transfer connects telemetry to recovery.

This route works well for a class moving through a sequence. It makes revisiting earlier subjects less obvious and puts both starting districts at one end of the diagram. Keep the practice map available even when the story recommends the next stop.

## Twenty proposed rooms

Numbers beyond 10 are planning IDs. The wind and dock symbols in the game are survey markers. The [interactive atlas](station-atlas.html) covers all six districts and the five joint incidents.

| District | First fault | Practice sequence | Physical payoff |
| --- | --- | --- | --- |
| **Wind Farm** · 11–15 | The control room shows zero output for two different reasons. | Compare clocks → distinguish stale samples from true zero → examine tail latency → read a saturated queue → route a sustained alert. | Turn the turbine indicators independently. A watch bell names the crew on duty. |
| **Dry Dock** · 16–20 | A live copy of the ledger has the same missing entries as the original. | Identify a recovery copy → meet a recovery point objective → restore and reconcile in isolation → handle duplicate events → meet a recovery time objective before cutover. | The sluice drains and the freight lift resumes only when the ledger balances. |
| **Switchyard** · 21–25 | A ticket kiosk has the wrong lease and cannot report to the depot. | Choose a DHCP pool → trace VLAN membership → compare matching routes → permit one approved flow → plan a DNS change around cached answers. | Route a maintenance wagon past the correct set of signals. |
| **Foundry** · 26–30 | A spare controller arrives with incomplete build records. | Match an inventory to a build → separate review and release jobs → verify provenance → rotate a service identity → compare a canary with the control. | A small test lantern lights first. A healthy rollout lights a whole row. |

Design references for Wind Farm include [Google SRE on monitoring](https://sre.google/sre-book/monitoring-distributed-systems/). Dry Dock separates [the recovery point](https://csrc.nist.gov/glossary/term/recovery_point_objective) from [recovery time](https://csrc.nist.gov/glossary/term/recovery_time_objective). Foundry can draw on [SLSA artifact verification](https://slsa.dev/spec/v1.2/verifying-artifacts), [OWASP’s secret lifecycle](https://cheatsheetseries.owasp.org/cheatsheets/Secrets_Management_Cheat_Sheet.html) and [canary evaluation](https://sre.google/workbook/canarying-releases/). Keep exercises offline, with named records, simulated evidence and no real credentials.

## First joint mission to prototype · High Water

Start with **02 + 09**. The player already understands two different ways a service can look healthy while a client gets the wrong result. One shared request can make the distinction visible.

**Situation.** After a change of receivers, the clinic still requests `tide.harbor.test`. The board shows its last saved reading. The old receiver at .41 has a valid certificate for the archive. The new receiver at .42 has fresh data but its bundle lacks an intermediate. The expected name and trust anchor are fixed on the booking desk.

| Observation | Inference | Feedback |
| --- | --- | --- |
| The old address replies. The certificate covers the archive. | A working responder can be the wrong service. | The route lamp is green while the name lamp stays red. |
| DNS now leads to .42. The certificate covers the expected name. | The receiver is correct. An incomplete chain still stops the client. | The bridge from the service certificate to the client’s trusted root is dark. |
| The correct intermediate is installed. | The client can validate this service. It can now check the age of the reading. | A real-time height appears on the clinic booking board. |

**Success.** The same client request must reach the live receiver, validate the intended DNS identity, date, use and path, and return a fresh sample. Changing either configuration before crossing must recompute the whole result. Staging the correct bundle before repairing DNS should work equally well. A cached archive answer, a certificate for another service, or a stale reading must keep the crossing closed. The debrief asks why an answering host with a valid certificate could still be wrong.

**Implementation boundary.** Introduce one new Blood fixture with an explicit client, reference identity, receiver inventory and fixed sample times. Generalize the current fixed-name TLS checks and share the DNS resolver. Evaluate one request end to end. Keep the two original lessons unchanged. Record a joint crossing separately so a failed drill cannot erase an earlier repair.

## Further incidents

| Proposed incident | Prerequisites | Player decision | Completion evidence |
| --- | --- | --- | --- |
| Silent Mast | 01, 08, 24 | Compare the path, the approved service policy and the independent host record. | The keeper reaches the verified mast. Other services retain their existing restrictions. |
| Flat Calm | 03, 12, 15 | Choose between an idle machine and a broken sensor using age and service health. | After a simulated restart the fresh zero stays quiet and a stale sensor pages its owner. |
| One Crate | 04, 10, 18, 19 | Reconcile a restored ledger with a retried pickup by an authorized courier. | The receipt appears once, stock changes once and the sorter remains read-only. |
| Fogbound | 05, 07, 28, 30 | Compare a signed update’s provenance and bench result with a failing canary. | The trial stops, the known working release remains available and a verified replacement passes. |

## Sequencing and guardrails

1. Test the two existing districts with a newcomer. Ask what evidence convinced them to trust the mast and whether signing in alone released the crate.
2. Build High Water before expanding the room count. Use it to test a joined diagnosis, the map’s discovery cues and the interaction between free practice and story milestones.
3. Grow one spoke at a time. Start with Wind Farm so later rooms can reuse a fixed clock, deterministic event samples and visible service health.
4. Decide on an opt-in local save before a 30-room campaign. Until then a reload starts a new shift. Keep the stable crossing record separate from a replay’s temporary state. The current 32-bit room mask covers the six districts. Joint missions and seasonal variants need a separate versioned record before adding more IDs.

All joint incidents are optional design proposals. The current two-district ending is complete on its own.
