# The harbor run · verification

Tested 27 December 2026 on the local production game under `/dead-route/`. The runtime revision is `5fca3d1`. See [the README](../README.md) for repeatable commands.

## Original relay acceptance

Both columns use Chromium 161.0.8219.4. The smaller viewport has reduced motion enabled. Each run uses keyboard events, the rendered technician and shutter, and visible HTML feedback. Playwright advances frame time deterministically. No test-only game controls are exposed.

| ID | Observed behavior | 1280 × 720 | 1024 × 768 |
| --- | --- | --- | --- |
| R1 | Direct spawn, objective, controls, both movement schemes, normalized diagonals, solid boundaries and focus loss | Pass | Pass |
| R2 | Rack and door clues show their exact addresses. The console identifies the controller. The player can approach from either side of the desk. | Pass | Pass |
| R3 | E focuses the terminal. Typing leaves the player still. Enter, Escape, history and focus restoration work. | Pass | Pass |
| R4 | Six command forms, whitespace, valid unused gateway, failed edits, input budget, literal markup, clear and bounded scrollback | Pass | Pass |
| R5 | The controller becomes reachable without a ping. An unused gateway relocks the shutter and blocks passage. The graphics match the lock. | Pass | Pass |
| R6 | The open threshold triggers the debrief. Keyboard replay and reload restore the fault, position, controls, history and hints. | Pass | Pass |
| R7 | Three hints in order across the room and terminal, visible status and controls, reduced-motion equivalents | Pass | Pass |

## Campaign acceptance

| Scenario | Observed behavior in the production build |
| --- | --- |
| Complete run | Start in the relay, clear all five stations by keyboard, see the arrival radio call, replay the beacon, reload and see an empty chart. |
| Tide office | A reply from .41 coexists with an archive response. Fixing the A record restores live readings. Putting it back removes them. |
| Pump gallery | Starting alone leaves the interlock closed. Enabling as well opens it. Reconnecting the auxiliary signal closes the west exit and blocks the player. |
| Sorting vault | Reach the ticket around the conveyor. Adding reader alone keeps the audit on hold. Removing editor clears it. |
| Lighthouse | The desk rejects an unverified origin and failed prior checks. The bench fails V1. Substituting a different release after testing fails. Promotion lights the beacon. Rollback closes the exit. |
| Guide and hints | Read examples, preserve an existing draft, fill an empty prompt without submitting, see three ordered hints and inspect the external link attributes. Opening the guide causes no request. |
| Rendering | Each station has a distinct image. With reduced motion enabled, idle frames stay identical. Switching away and returning restores the first station’s image and initial hint. |

**28 of 28 standard checks and 39 of 39 extended checks passed.** The standard suite uses thirteen Chromium cases per viewport and two Firefox smoke cases. Firefox 162.0.1 at 1280 × 720 plays the full journey and the separate repair, relock, replay and reload loop. The extended run uses all thirteen cases in Firefox, Chromium with WebGL disabled and Chromium at 125% display scaling. The game exposes no test controls. The tests use keyboard events, visible output and rendered pixels.

The full journey checks page errors and requests outside the preview. The relay case also checks failed assets and requests triggered by commands. Two negative tests intentionally simulate a missing module and a successful HTTP response containing HTML. Both leave a readable error in place of the room.

During development Firefox once presented the previous walking frame after a key release. Two screenshots taken without advancing the game clock showed helmet positions two logical pixels apart. The position helper now waits for consecutive equal samples before comparing them. The original equality check passed ten consecutive focused Firefox runs.

## Simulation and browser link

- Blood 0.0.25 check passed with zero lint findings. All 18 tests passed on the VM, native and native release engines.
- The guarded native run passed 4,096 cases each for address round trips, arbitrary command bytes, mixed relay actions and campaign interleavings. These runtime checks exercise contracts without establishing a formal proof.
- The native program and browser adapter returned identical bytes on 1,044 actions, including every gateway host octet, repeated five-station journeys and twelve completions. Another 10,000 commands after warm-up left WebAssembly memory at the same size.
- The isolated Chromium probe passed the two integer cases, multibyte text, forced growth, 256 and 257 byte inputs, short output and missing asset. The game module has zero host imports.
- Strict TypeScript checks passed. The project-local Blood checksum, Fedora package signatures and a clean install from the npm lockfile were verified.

## Foreground performance

Run `npm run perf -- --headed` for the original relay loop and `npm run perf -- --headed --harbor` for all five rooms. Keep Chromium focused. Both build the game, start a loopback preview and disable the cache in three fresh contexts. Startup runs from navigation start to the first Phaser post-render event with movement installed. Transfer sums browser Resource Timing entries, including the browser’s header allowance, under the preview server’s compression.

| Environment | Value |
| --- | --- |
| System | Fedora 45 x86-64, Linux 7.3.9-300.fc45, 13.4 GiB visible RAM |
| Processor and graphics | AMD Ryzen AI 7 350, Radeon 860M via ANGLE and radeonsi |
| Browser and viewport | Chromium 161.0.8219.4, headed, 1280 × 720, pixel ratio 1, measured 60 Hz |
| Power | AC connected, platform profile `custom` |
| Transfer each load | **481,340 B** total, including **23,768 B** for WebAssembly |
| WebAssembly size | 57,732 B on disk, 23,468 B encoded body |

| Run | Three cold loads in ms | Median | Duration | Repairs | Crossings |
| --- | --- | --- | --- | --- | --- |
| Relay loop | 147.2, 122.1, 124.1 | 124.1 ms | 30,006.5 ms | 3 | 2 |
| Harbor run | 165.5, 123.6, 124.9 | 124.9 ms | 35,884.1 ms | 5 | 5 |

The [relay loop](../scripts/measure.mjs) includes walking to the console, listing the route, probing the controller, replacing the gateway, moving west, crossing east and replay. The [harbor run](../scripts/harbor-run.mjs) includes the first visit to each room, diagnostics, repairs, a sensor connection, a lens test and physical exits. Scripted durations measure the rendering workload. They exclude any time a learner would need to read, think or explore.

| Sample | Intervals | p50 | p95 | Maximum | Strictly over 33 ms |
| --- | --- | --- | --- | --- | --- |
| Relay loop | 1,797 | 16.7 ms | 16.8 ms | 17.6 ms | 0 (0%) |
| Complete harbor run | 2,149 | 16.7 ms | 16.8 ms | 17.5 ms | 0 (0%) |

The five stops contributed 345, 371, 372, 397 and 664 intervals in order. No interval was discarded. Each interval belongs to the room visible at its end. One earlier run before optimizing texture loading recorded a 33.4 ms interval at the lighthouse. The renderer now uploads immutable textures without an extra editable pixel copy and shares one sheet among the pump rotors. Comparing the five starting views with the earlier build under reduced motion gave identical pixels. The beam’s prepainted glow changed blended colors by at most 3 on a 0–255 scale.

These are animation timestamps on one local machine. They do not measure physical display latency, remote downloads, low-power systems or the relative speed of different languages. Vite warns about the Phaser chunk at approximately 1.44 MB minified. It transferred 377,482 B in these runs and is cached separately.

## First-time player check · open

A first-time human playtest remains outstanding. The automated tests know the solution. They cannot establish whether a newcomer discovers it in five to ten minutes.

1. Give a new player the game without the walkthrough. Say “Restore contact with the door controller and leave the station.” Allow all in-game controls and hints.
2. Record elapsed time, the first clue they inspected, which hints they opened and any point at which they stalled. Use notes only. The game has no telemetry.
3. After they finish, ask “Why could the station reach the router before it could reach the controller?” Record their explanation in their words.
4. Check whether they distinguish direct local delivery from forwarding through a gateway and can identify the silent old gateway. Note if the return trip or the difference between a probe and the controller service was unclear.

## Boundaries and next work

- The session lasts until reload. There is no real shell, live networking, account, persistent save, audio or mobile control scheme. The optional web links require connectivity.
- See [mission notes](MISSIONS.md) for the simplified DNS, unit, authorization and release models. Every repair is specific to its fixture.
- No runtime dependencies are missing in this checkout. Playwright uses Ubuntu 24.04 fallback binaries on Fedora. Both browsers ran successfully. Safari, other operating systems and physical mobile devices remain untested.
- Have a new player explain the difference between reachability and service identity, why a running unit can still need enabling, and which rights should remain after the audit. Use those answers to revise the clues. Compare the same route on a lower-power laptop before increasing visual complexity.
