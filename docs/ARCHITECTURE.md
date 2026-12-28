# Dead Route · architecture

Blood owns the simulated equipment, console commands, authorization, completion and session record for ten rooms. It also owns the shared services and radio replies. The browser handles movement, artwork and presentation. The complete game runs in one tab. The separate [planning atlas](STATION_PLAN.md) has no simulation state.

## From a keypress to the shutter

```mermaid
flowchart LR
    keys["Keyboard and HTML controls"] --> room["Phaser harbor scene"]
    room -->|visit, submit, use equipment, cross, answer| link["WebAssembly adapter"]
    link -->|relay_step| action["Blood actions"]
    action --> commands["Command parser"]
    action --> hardware["Physical controls"]
    action --> radio["Dispatch radio"]
    commands --> fixture["Current station model"]
    hardware --> fixture
    fixture -->|updated facts and gate state| action
    action --> grid["Crossings → service lamps"]
    grid --> radio
    action -->|one reply| link
    link -->|snapshot| room
    room --> barrier["Collision barrier"]
    room --> art["Shutter and equipment artwork"]
    room --> ui["Console, guide, chart and debrief"]
```

1. [Startup](../src/main.ts) loads `game.wasm` under the configured base path. Its filename stays the same across builds, so [the loader](../src/wasm.ts) asks the server to revalidate cached copies. It rejects unexpected imports, runs the module's constructors once and provides memory through Blood's allocator. A missing or invalid module leaves a visible error.
2. [The interface](../src/interface.ts) keeps movement separate from terminal input. Enter delivers one submission. Opening a dialog, leaving the tab or losing window focus clears held movement keys. Hints, visible scrollback and history belong to the current attempt.
3. [The adapter](../src/simulation.ts) passes a bounded UTF-8 command or a discrete game action to [Blood](../sim/bridge.blood). Blood checks size before decoding. It commits the equipment state, door, completion flag and cleared stops only when the full response fits. [The ABI notes](BLOOD_NOTES.md) specify offsets and lifetimes.
4. [The console](../sim/terminal.blood) handles shared input rules. Only the active station receives the tokenized command. Physical controls take a separate action path. Reads leave the configuration intact. After an interaction, Blood checks the active fixture’s success condition. The model uses no time, randomness, files, network or host commands.
5. [The room](../src/room.ts) applies the same reply to its blocking collider, shutter artwork and status labels. Unlocking alone never finishes the room. Crossing the separate threshold sends an action. Blood permits a single completion and ignores later terminal and equipment commands until replay or station selection. The Dispatch radio can still answer a call in a debrief.

## Keyboard focus

The console and [secondary panels](../src/panels.ts) are native HTML dialogs. Set focus on the intended return target before calling `showModal()`. Escape closes the top dialog through the browser's normal close request. The Close button calls `close()`. Both paths return from the guide to the command line with the draft intact, then from the console to the room. An idle room leaves Escape alone. In fullscreen the browser may take the first Escape.

After a crossing Blood marks the visit complete and movement stops. The debrief uses `closedby="none"` so a player can choose a destination or replay even after repeated Escape presses. Older browsers that ignore this attribute reopen a dismissed debrief while the visit is still complete.

## Station boundaries

| Station | Blood module | What changes on the screen |
| --- | --- | --- |
| Relay | [Network](../sim/network.blood) and [terminal](../sim/terminal.blood) | The last octet identifies the local gateway. The cable pulses when the remote service is reachable. |
| Tide | [Name and responders](../sim/tide.blood) | The active A record chooses the archive, the live receiver or silence. A live response lights the receiver. |
| Pumps | [Input and unit](../sim/pumps.blood) | The patch cable, RUN lamp and BOOT lamp follow separate fields. |
| Sorter | [Roles and effective rights](../sim/access.blood) | Three indicators show assigned roles. The conveyor runs only with clearance. |
| Beacon | [Release desk](../sim/beacon.blood) | The bench and lamp have separate indicators. A failed trial leaves the live build intact. |
| Mail hall | [Recipient and carrier](../sim/pouch.blood) | The sealed copy and the loaded tube have separate pilot lamps. A new copy clears the tube. |
| Records press | [Reel and signature result](../sim/order.blood) | The reel letter changes. The press distinguishes unchecked, verified but held, and released. |
| Mast ridge | [Host and user](../sim/link.blood) | Independent pilots show host confirmation and user session progress. |
| Clock gallery | [Certificate stand](../sim/certificate.blood) | Name, date, purpose and path each have a lamp with a check or dash. |
| Clinic tram | [Courier session](../sim/shift.blood) | The badge reader and the tram doors distinguish signing in from obtaining a permit. |

For example, connecting input B through the [patch board](../src/panels.ts) sends action 4. Blood changes the sensor field, leaving the failed service and disabled boot setting alone. The cable moves. Submitting `systemctl enable --now pump-watch` now changes both unit fields and the authorization flag. Both pilot lamps light, the terminal reports the result, the objective points west and the shutter collider deactivates. Reconnecting A before leaving fails the unit, keeps the enabled setting and reactivates the collider.

## Progress and combined concepts

[Route selection](../src/station-map.ts) requests a fresh station from Blood, even on replay. The session bit for a visit is earned only on crossing. [Scene entry](../src/room.ts) replaces the barriers, moves the same player body and assigns the new desk and shutter positions. One set of listeners handles the whole run. The per-visit log, draft, history, hint index and position are disposable. Reloading the page creates a new simulation. See [mission notes](MISSIONS.md) for fixtures and solutions.

The [switchboard](../sim/grid.blood) derives two district lights, Dispatch and five paired service lights from the crossing record. Only the resulting lamp bits are used to indicate service availability. The [chart](../src/art/chart.ts) draws the coastline and travel links on demand. HTML pins use the same coordinates, remain keyboard accessible and share the same visit action as the stop list. Choosing another view, reading a guide or highlighting a circuit never sends a simulation action.

For example, crossing 01 reveals a direct travel button to 08. Crossing 08 adds the mast bit to the crossing record and lights Mast control. The [radio](../src/radio.ts) offers a fixed question and three named responses. Choosing an answer sends action 10 with an opaque response ID. [Blood](../sim/dispatch.blood) checks the corresponding service, produces a specific explanation and marks an accepted response in a separate record. It preserves the active room and earned crossings. A review never takes progress away.

The TLS display works the same way. For example, a new visit starts with the name and purpose lamps lit. Staging Bay fixes the path. Staging c15 fixes the date. Replacing it with c14 leaves the chain intact but the name lamp goes dark, the text explains the mismatch and the west exit blocks movement. The client checks and radio decisions are offline training models. The game does no real cryptography and takes no real credentials.

## The first packet's round trip

The console and door share one client. Both links are fixed /24 networks. Only the modeled endpoints can answer. All commands in the game use simulated administrative access.

```text
Client                         Router                           Controller
192.168.10.20/24   <-->   192.168.10.1 | 192.168.20.1   <-->   192.168.20.15/24
                             LAN side     far side             returns via .20.1
```

The connected network takes priority over the default route. A local destination never depends on the configured default. Remote delivery needs a responding gateway, forwarding, a modeled destination and a return path. The router can answer for either of its own interfaces. Door authorization also depends on service health. Tests vary that condition independently of the path.

| Situation | Effective gateway before → after | Local router reply | Controller reply | Door |
| --- | --- | --- | --- | --- |
| Reset | any → 192.168.10.254 | Yes | No | Locked |
| Valid but unused host | .254 → .99 | Yes | No | Locked |
| Correct router | .99 → .1 | Yes | Yes | Open |
| Off-link edit rejected | .1 → .1 | Yes | Yes | Open |
| Return route removed in a test | .1 → .1 | Yes | No | Locked |
| Controller service disabled in a test | .1 → .1 | Yes | Yes | Locked |
| Restore the original gateway | .1 → .254 | Yes | No | Locked |

The two test-only variations isolate the reason for a failure. The playable mission has a healthy controller service and a working return route throughout.

## Rendering and cost

- [Layout](../src/layout.ts) uses a 496 × 264 logical room, integer scaling at the two target sizes and a 14 × 8 foot collision box. The desk, cabinets, walls and shutter use static bodies. Diagonal speed is normalized.
- [Original pixel art](../src/art/) is drawn into cached textures on the first visit to each station. [Scenery](../src/scenery.ts) reuses the player, signal lights and console. Small [animation strips](../src/art/film.ts) select prepainted frames for changing equipment and water. Each frame looks at the last immutable snapshot. Reduced motion keeps static shapes, text and the final door positions. Walking never calls Blood.
- [HTML](../index.html) and [CSS](../src/style.css) keep the terminal selectable and the replay control keyboard accessible. The [field guide](../src/guides.ts) is bundled. Its optional links open only on a player click or keyboard activation. Output uses plain text. History and visible entries each have a 100-entry cap. Overlong input never executes a shortened prefix.
- [Vite](../vite.config.ts) bundles Phaser's Arcade edition as a separate cacheable file. Fonts, icons and WebAssembly are local. Only the test runner uses standard input and output. The browser probe, test programs and Floorplan are outside the production artifact.

## Maintaining the map

The local Floorplan is optional. In this checkout open `floorplan/index.html` directly for an offline tour, or run `node floorplan/serve.mjs` and use its printed loopback address. Choose **Start here** for a tour or **Flows** to trace a repair, the clinic certificate checks, a shared service, a crossing or a parity run. The map and its inputs stay out of Git.

To update the local map, ask Codex to **update the floorplan using the Blood adapter**, or run `node floorplan/blood.mjs` from the project root. This uses a temporary copy of the installed scanner, excludes the agent tools and reads symbols and direct callers from Blood. The original skill is unchanged. The scanner adapter checks the expected integration points and stops if they change. Review new or flagged descriptions and the explicit WebAssembly connection in `floorplan/architecture.json`. Rebuild with `node .agents/skills/floorplan/scripts/build.mjs . --unattended --agent codex`.

On a checkout without those local files, this document and the following compiler queries stand on their own.

```sh
npm run blood -- map --outline --all --in sim --in tests
npm run blood -- show --callers --kind calls game.step game.command game.path
```

For a new lesson, agree on the fault, what the player can observe, what counts as a repair and what they should be able to explain. Add those examples to Blood tests before extending the room. The last-octet gateway representation and /24 membership test are specific to this fixture. Revisit both before adding variable prefixes or additional client networks.
