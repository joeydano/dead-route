# Both shores · verification

Tested 28 December 2026 UTC on the local production game under `/dead-route/`. The browser and simulation checks cover runtime revision `e972f92`. See [the README](../README.md) for repeatable commands and [the mission guide](MISSIONS.md) for the intended repairs.

## Original relay acceptance

Both columns use Chromium 161.0.8219.4. The smaller viewport has reduced motion enabled. Each run uses keyboard events, the rendered technician and shutter, and visible HTML feedback. Playwright advances frame time deterministically. No test-only game controls are exposed.

| ID | Observed behavior | 1280 × 720 | 1024 × 768 |
| --- | --- | --- | --- |
| R1 | Direct spawn, objective, controls, both movement schemes, normalized diagonals, solid boundaries and focus loss | Pass | Pass |
| R2 | Rack and door clues show their exact addresses. The console identifies the controller. The player can approach from either side of the desk. | Pass | Pass |
| R3 | E focuses the console. Typing leaves the player still. Enter submits. Escape closes one layer at a time. Drafts, history and focus survive. | Pass | Pass |
| R4 | Six command forms, whitespace, valid unused gateway, failed edits, input budget, literal markup, clear and bounded scrollback | Pass | Pass |
| R5 | The controller becomes reachable without a ping. An unused gateway relocks the shutter and blocks passage. The graphics match the lock. | Pass | Pass |
| R6 | Crossing shows the debrief. Repeated Escape leaves its controls available. Keyboard replay and reload reset the attempt. | Pass | Pass |
| R7 | Three hints in order across the room and terminal, visible status and controls, reduced-motion equivalents | Pass | Pass |

## Campaign acceptance

| Scenario | Observed behavior in the production build |
| --- | --- |
| Complete run | Cross all ten rooms with the keyboard. See Meridian dock after the fifth and the tram appear at Dispatch after the tenth. Replay the tram, revisit the lighthouse and reload into an empty chart. |
| Tide office | A reply from .41 coexists with an archive response. Fixing the A record restores live readings. Putting it back removes them. |
| Pump gallery | Starting alone leaves the interlock closed. Enabling as well opens it. Reconnecting the auxiliary signal closes the west exit and blocks the player. |
| Sorting vault | Reach the ticket around the conveyor. Adding reader alone keeps the audit on hold. Removing editor clears it. |
| Lighthouse | The desk rejects an unverified origin and failed prior checks. The bench fails V1. Substituting a different release after testing fails. Promotion lights the beacon. Rollback closes the exit. |
| Mail hall | The signing key cannot seal a roster. The wrong recipient keeps the tube locked. Loading a clinic copy works. A new seal unloads the tube. |
| Records press | A damaged order fails verification. An earlier issue can pass verification and still fail release. The intact Relief order clears the gate. |
| Mast Ridge | The host needs independent evidence. An incorrect tag fails. With the host confirmed, an unrelated user identity still cannot open the link. |
| Clock gallery | Staging a leaf and intermediate in either order works. The four visible lamps follow the client’s independent checks. Losing the path blocks travel through the west shutter. |
| Clinic tram | Canceling the reader does nothing. Two possessions fail. Badge and passphrase identify Nia. Only her pickup permit opens the gate. Reading again cancels the permit. |
| Free travel | Start in Signal House and clear all five rooms first. The clinic comes online without credit for the harbor or Dispatch. A separate run follows a direct link from 09 to 02. |
| Station map | Unlocking a gate alone leaves the chart unchanged. Two crossings on different shores power the relevant service. Replay resets the fixture and keeps both crossings. |
| Radio | Check all 15 choices after the ending and an earlier call from the mast debrief. Retry, review, close and return to the same map or room without losing progress. |
| Guide and hints | Read examples, preserve an existing draft, fill an empty prompt without submitting, see three ordered hints and inspect the external link attributes. Opening the guide causes no request. |
| Rendering | Each station has a distinct image. With reduced motion enabled, idle frames stay identical. Switching away and returning restores the first station’s image and initial hint. |

**49 of 49 standard checks and 69 of 69 extended checks passed.** The standard suite runs 23 Chromium cases per viewport and three Firefox smoke cases. Firefox 162.0.1 at 1280 × 720 plays the full journey, the repair and replay loop, and the nested console and guide case. The extended suite runs all 23 cases in Firefox, Chromium with WebGL disabled and Chromium at 125% display scaling. The tests use keyboard events, visible output, browser events and rendered pixels.

The [Escape regression](../tests/e2e/room.spec.ts) checks that the guide, console and map leave the browser’s close requests uncanceled. Closing the guide restores the draft. Closing the console restores movement. Escape in an idle room leaves focus alone. In the fullscreen test Chromium closed the console, while Firefox left fullscreen first and kept the draft available for the next keypress.

The full journey checks page errors and requests outside the preview. The relay case also checks failed assets and requests triggered by commands. A missing module, an HTML fallback and an interrupted download each leave a readable error. The interrupted download test also verifies recovery on reload.

The [atlas check](../tests/e2e/atlas.spec.ts) reads the real switchboard, turns the browser offline and opens the design document directly from disk. It compares the playable rooms and service pairs, checks the six district rosters and traces High Water across both layouts. At 320, 390, 1024 and 1440 pixels wide the district controls do not overlap and the page has no horizontal overflow. The game itself still targets a desktop keyboard.

During development Firefox once presented the previous walking frame after a key release. Two screenshots taken without advancing the game clock showed helmet positions two logical pixels apart. The position helper now waits for consecutive equal samples before comparing them. The original equality check passed ten consecutive focused Firefox runs.

## Static hosting rehearsal

Built a separate copy from tracked files with a clean npm install, cached packages, the checksum-verified Blood archive and the same Clang and LLD. All 11 output files matched the working build byte for byte. The directory totaled 1,732,579 bytes before compression and included the project and dependency notices.

Served only those files in a `dead-route/` directory using a plain HTTP server on loopback. All nine smoke runs passed across the two Chromium viewports and Firefox, including three trips through all ten rooms. The overview, map and console were usable under the repository prefix.

In a separate local test, both browsers first cached an obsolete response for `game.wasm` with an hour of freshness remaining. An ordinary fetch reused it. The game requested validation, received the new module with HTTP 200 and started successfully. The next visit received HTTP 304 and reused the current bytes.

These checks cover local files and browser behavior. The [Pages proposal](../README.md#github-pages) still needs a hosted runner and a live-site check once publication is approved.

## Simulation and browser link

- Blood 0.0.25 check passed with zero lint findings. All 29 tests passed on the VM, native and native release engines. The tests include all 1,024 combinations of crossings and all 18 leaf and issuer combinations in both configuration orders.
- The guarded native run passed 4,096 cases each for address round trips, arbitrary command bytes, mixed relay actions, harbor visits and Signal House actions. These 20,480 cases exercise contracts without establishing a formal proof.
- The native program and browser adapter returned identical bytes on 1,395 actions, including every gateway host octet, both district orders, radio replies and 22 completion events. Another 10,000 commands after warm-up left WebAssembly memory at the same size.
- [Lesson checks](../tests/content.mjs) confirmed that every diagnostic offered in the field guide leaves state untouched before and after repair. The final hints solve all ten rooms. Each pair powers only the expected call, in either order. Following the suggested route from any of the ten starting rooms visits every room once.
- The [floor plan check](../tests/layout.mjs) searches a one-pixel grid from every spawn. With the 14 × 8 collision box, every clue is reachable while locked. The boundary stays solid and each threshold is reachable only with the shutter open. Keyboard play separately exercises Phaser’s collision response.
- The isolated Chromium probe passed the two integer cases, multibyte text, forced growth, 256 and 257 byte inputs, short output and missing asset. The game module has zero host imports.
- Strict TypeScript and the installed dependency tree passed. The project-local Blood checksum, Fedora package signatures and a clean install from the npm lockfile were verified during setup.

## Foreground performance

These measurements are the ten-room baseline at `9f6bd2d`, before the Escape and static hosting changes. They describe local play on the machine below. A hosted site will have different network costs.

Run `npm run perf -- --headed` for the original relay loop. Add `--harbor` to visit rooms 01–05 or `--station` to visit all ten. Keep Chromium focused. Each command builds the game, starts a loopback preview and disables the cache in three fresh contexts. Startup runs from navigation start to the first Phaser post-render event with movement installed. Transfer sums browser Resource Timing entries, including the browser’s header allowance, under the preview server’s compression.

| Environment | Value |
| --- | --- |
| System | Fedora 45 x86-64, Linux 7.3.9-300.fc45, 13.4 GiB visible RAM |
| Processor and graphics | AMD Ryzen AI 7 350, Radeon 860M via ANGLE and radeonsi |
| Browser and viewport | Chromium 161.0.8219.4, headed, 1280 × 720, pixel ratio 1, measured 60 Hz |
| Power | AC connected, platform profile `custom` |
| Transfer each load | **510,651 B** total, including **34,537 B** for WebAssembly |
| WebAssembly size | 90,313 B on disk, 34,237 B encoded body |

| Run | Three cold loads in ms | Median | Duration | Repairs | Crossings |
| --- | --- | --- | --- | --- | --- |
| Relay loop | 162.3, 121.9, 121.5 | 121.9 ms | 30,006.4 ms | 3 | 2 |
| Harbor run | 157.6, 120.5, 125.1 | 125.1 ms | 35,884.1 ms | 5 | 5 |
| Full station | 176.6, 122.4, 120.0 | 122.4 ms | 74,757.3 ms | 10 | 10 |

The [relay loop](../scripts/measure.mjs) includes walking to the console, listing the route, probing the controller, replacing the gateway, moving west, crossing east and replay. The [harbor run](../scripts/harbor-run.mjs) includes diagnostics, a sensor connection, a lens test and physical exits. The full run adds the first visit to each security room, the mail tube, radio slip, reader, a Dispatch call and 3.1 seconds of the completed map to include the tram crossing. Scripted durations measure the rendering workload. They exclude the time a learner would need to read, think or explore.

| Sample | Intervals | p50 | p95 | Maximum | Strictly over 33 ms |
| --- | --- | --- | --- | --- | --- |
| Relay loop | 1,797 | 16.7 ms | 16.8 ms | 17.6 ms | 0 (0%) |
| Harbor run | 2,147 | 16.7 ms | 16.8 ms | 34.3 ms | 2 (0.09%) |
| Full station | 4,476 | 16.7 ms | 16.8 ms | 34.3 ms | 1 (0.02%) |

In room order the full run contributed 345, 373, 372, 398, 671, 425, 609, 377, 362 and 544 intervals. No interval was discarded. Each interval belongs to the room visible at its end. The two longer intervals on the Harbor run fell in 04 and 05. The full run had one in 05. Eight more first-visit checks through the map reproduced one long interval at 04 and none at 05. Repeated visits reused the art. We have no confirmed cause for those isolated stalls.

Two earlier full runs each had a long interval in 08. A separate local timing build measured the first visit from the key press through the room handler, including drawing and texture upload. The ridge sky created 1,984 gradients for its two curtains of light. Reusing one column per curtain reduced the median of ten first visits from 9.75 to 8.35 ms. Sharing a brass rim across gear frames in 09 reduced its median from 7.55 to 7.10 ms. Reduced-motion comparisons with `1082114` matched exactly in 06, 07, 09 and 10. In 08 the largest color-channel difference was 3 out of 255. These short timings are diagnostic samples and include normal run-to-run variation.

For context, the previous five-room release at `5fca3d1` transferred 481,340 B and had a 124.9 ms median startup on the same Harbor route. The ten-room build adds 29,311 B to that transfer. The separate planning atlas and documentation screenshots are outside the game bundle.

These are animation timestamps on one local machine. They do not measure physical display latency, remote downloads, low-power systems or the relative speed of different languages. Vite warns about the Phaser chunk at approximately 1.44 MB minified. It transferred 377,482 B in these runs and is cached separately.

## First-time player check · open

A first-time human playtest remains outstanding. The automated tests know the solution. They cannot establish whether a newcomer discovers it in five to ten minutes.

1. Give a new player the game without the walkthrough. Say “Restore contact with the door controller and leave the station.” Allow all in-game controls and hints.
2. Record elapsed time, the first clue they inspected, which hints they opened and any point at which they stalled. Use notes only. The game has no telemetry.
3. After they finish, ask “Why could the station reach the router before it could reach the controller?” Record their explanation in their words.
4. Check whether they distinguish direct local delivery from forwarding through a gateway and can identify the silent old gateway. Note if the return trip or the difference between a probe and the controller service was unclear.

### Signal House playtest

Start a new shift. Use **M**, then **6**. Give the player the goal “Get the clinic ready to collect crate 17.” Keep the table below with the observer. Let the player choose an order. Ask one follow-up after a crossing and record which clue, command or wall indicator led to their conclusion.

| After | Ask the player | Listen for |
| --- | --- | --- |
| 06 | What would happen to a copy sealed for Stores? | Stores could open that copy. The clinic needs a copy addressed to its own public encryption key. |
| 07 | Why might a signed order still be held? | They distinguish a signature mismatch from a valid but old or unauthorized order. |
| 08 | What did the radio slip establish? What did the keeper still need? | The separate host record identifies the mast’s key. The keeper still needs proof for the account. |
| 09 | Suppose the path lamp is on and the name lamp is off. What would you check? | Compare the requested clinic name with the names on the service certificate. |
| 10 | Would a second device count? When can Nia collect the crate? | They distinguish different factor types from separate permission for a specific job. |
| Dispatch | Find the service that connects water levels to a verified web page. What would you check if the archive answered? | They find 02 and 09, then distinguish the destination selected by DNS from the name verified by the client. |

For each answer, note **explained independently**, **explained with the guide**, or **still unclear**. Record the highest hint used separately. A player can copy a repair and still have a useful question about it. No explanation results are available yet.

## Boundaries and next work

- The session lasts until reload. There is no real shell, live networking, account, persistent save, audio or mobile control scheme. The optional web links require connectivity.
- See [mission notes](MISSIONS.md) for the simplified network, service, release, certificate, signature and identity models. All key labels, verification outcomes and proofs are fictional. No real keys are handled.
- The ten rooms and five radio calls are playable. The four additional districts and five shared incidents are design proposals. The next suggested joint repair is [High Water](STATION_PLAN.md#first-joint-mission-to-prototype--high-water).
- No runtime dependencies are missing in this checkout. Playwright uses Ubuntu 24.04 fallback binaries on Fedora. Both browsers ran successfully. Safari, other operating systems and physical mobile devices remain untested.
- Have a new player explain the difference between reachability and service identity, why a running unit can still need enabling, and which rights should remain after the audit. Use those answers to revise the clues. Compare the same route on a lower-power laptop before increasing visual complexity.
