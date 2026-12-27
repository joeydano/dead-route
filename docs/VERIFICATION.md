# The Silent Relay · verification

Tested 27 December 2026 on the local production game under `/dead-route/`. The runtime revision is `cc7186e`. See [the README](../README.md) for repeatable commands.

## Room acceptance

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

**Firefox smoke passed** on Firefox 162.0.1 at 1280 × 720. The smoke case repairs without ping, relocks the door, walks against it, restores the route, exits, replays and reloads.

The release suite runs eight Chromium cases per viewport and one Firefox smoke case. The full journey reported no browser errors, failed assets, external requests or requests triggered by a command. Two separate negative tests intentionally simulate a missing module and a successful HTTP response containing HTML. Both leave a readable error in place of the room.

**17/17 release cases and 24/24 extended cases passed.** The extended run used all eight cases in Firefox, Chromium with WebGL disabled and Chromium at 125% display scaling. Real-time keyboard runs also reached the debrief in both browsers and the Canvas fallback. The visual checks wait for the browser to present the current canvas while keeping game time fixed. The Firefox shutter case passed eight consecutive runs after this adjustment.

## Simulation and browser link

- Blood 0.0.25 check passed with zero lint findings. All 12 tests passed on the VM, native and native release engines.
- The guarded native run passed 4,096 cases each for address round trips, arbitrary command bytes and mixed actions. These runtime checks exercise contracts without establishing a formal proof.
- The native program and browser adapter returned identical bytes on 820 actions, including every possible gateway host octet and two completions. Another 10,000 commands after warm-up left WebAssembly memory at the same size.
- The isolated Chromium probe passed the two integer cases, multibyte text, forced growth, 256 and 257 byte inputs, short output and missing asset. The game module has zero host imports.
- Strict TypeScript checks passed. The project-local Blood checksum, Fedora package signatures and a clean install from the npm lockfile were verified.

## Foreground performance

Run `npm run perf -- --headed` with the Chromium window focused. The script builds the static game, starts a loopback preview and disables the browser cache in three fresh contexts. Startup runs from navigation start to the first Phaser post-render event with movement installed. Transfer values sum browser Resource Timing entries, including the browser's header allowance. They describe this preview server's compression.

| Environment | Value |
| --- | --- |
| System | Fedora 45 x86-64, Linux 7.3.9-300.fc45, 13.4 GiB visible RAM |
| Processor and graphics | AMD Ryzen AI 7 350, Radeon 860M via ANGLE and radeonsi |
| Browser and viewport | Chromium 161.0.8219.4, headed, 1280 × 720, pixel ratio 1, measured 60 Hz |
| Power | AC connected, platform profile `custom` |
| Cold loads | 184.2 ms, 125.7 ms, 125.8 ms |
| Median first controllable frame | **125.8 ms** |
| Transfer each load | **453,745 B** total, including **14,698 B** for WebAssembly |
| WebAssembly size | 33,961 B on disk, 14,398 B encoded body |

The 30,006.4 ms foreground sample included walking to the console, listing the route, probing the controller, replacing the gateway, moving west and crossing east. It covered three repairs and two completions. No interval was dropped.

| Intervals | p50 | p95 | Maximum | Strictly over 33 ms |
| --- | --- | --- | --- | --- |
| 1,797 | 16.7 ms | 16.8 ms | 17.6 ms | 0 (0%) |

These are animation frame timestamps on one local machine. They do not measure physical display latency, remote downloads, low-power systems or the relative speed of different programming languages. Vite warns about the Phaser chunk at approximately 1.44 MB minified. It transferred 377,482 B in this run and is cached separately from the room.

## First-time player check · open

A first-time human playtest remains outstanding. The automated tests know the solution. They cannot establish whether a newcomer discovers it in five to ten minutes.

1. Give a new player the game without the walkthrough. Say “Restore contact with the door controller and leave the station.” Allow all in-game controls and hints.
2. Record elapsed time, the first clue they inspected, which hints they opened and any point at which they stalled. Use notes only. The game has no telemetry.
3. After they finish, ask “Why could the station reach the router before it could reach the controller?” Record their explanation in their words.
4. Check whether they distinguish direct local delivery from forwarding through a gateway and can identify the silent old gateway. Note if the return trip or the difference between a probe and the controller service was unclear.

## Boundaries and next work

- One room, one fault, one ending. There is no real shell, live networking, account, persistent save, campaign, audio or mobile control scheme.
- The simulation specializes in one shared client, two fixed /24 networks, one forwarding router and a healthy controller. It models outcomes and has no packet timers, DNS, packet loss or background polling loop.
- No runtime dependencies are missing in this checkout. Playwright uses its Ubuntu 24.04 fallback binaries on Fedora. Both browsers ran successfully. Other operating systems, Safari and physical mobile devices remain untested.
- Use the first player's notes to refine clues before adding another fault. Agree on the next lesson's evidence and repair conditions, then add deterministic test cases in Blood. Compare the baseline on a lower-power laptop before expanding the visual workload.
