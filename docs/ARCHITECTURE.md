# The Silent Relay · architecture

This room has one source of truth for the network and the mission. Blood makes each decision. The browser handles the walk, the drawings and the text the player sees. The complete game runs in one tab.

## From a keypress to the shutter

```mermaid
flowchart LR
    keys["Keyboard and HTML controls"] --> room["Phaser room"]
    room -->|reset, submit, cross| link["WebAssembly adapter"]
    link -->|relay_step| action["Blood actions"]
    action --> commands["Command parser"]
    commands --> network["Station and paths"]
    network -->|reachability and service| commands
    commands -->|updated state| action
    action -->|one reply| link
    link -->|snapshot| room
    room --> barrier["Collision barrier"]
    room --> art["Shutter, lights and cable"]
    room --> ui["Terminal, objective and ending"]
```

1. [Startup](../src/main.ts) loads `game.wasm` under the configured base path. [The loader](../src/wasm.ts) rejects unexpected imports, runs the module's constructors once and provides memory through Blood's allocator. A missing or invalid module leaves a visible error.
2. [The interface](../src/interface.ts) keeps movement separate from terminal input. Enter delivers one submission. Escape restores room focus. Changing focus clears held keys. Hints, visible scrollback and history belong to the current attempt.
3. [The adapter](../src/simulation.ts) passes a bounded UTF-8 command or a discrete game action to [Blood](../sim/bridge.blood). Blood checks size before decoding. It commits the gateway, door and completion flags only when the full response fits. [The ABI notes](BLOOD_NOTES.md) specify offsets and lifetimes.
4. [The console](../sim/terminal.blood) validates the command and any gateway, then asks [the station model](../sim/network.blood) about the path. Reads leave the configuration intact. An accepted edit recalculates authorization immediately. The model uses no time, randomness, files, network or host commands.
5. [The room](../src/room.ts) applies the same reply to its blocking collider, shutter artwork and status labels. Unlocking alone never finishes the room. Crossing the separate threshold sends an action. Blood permits a single completion and ignores later commands until reset.

## The packet's round trip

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
- [Original pixel art](../src/art/) is drawn into cached textures at startup. [Scenery](../src/scenery.ts) reuses the sprites, signal lights, rain frames and cable path. Reduced motion keeps static shapes, text and the final door positions. Walking never calls Blood.
- [HTML](../index.html) and [CSS](../src/style.css) keep the terminal selectable and the replay control keyboard accessible. Output uses plain text. History and visible entries each have a 100-entry cap. Overlong input never executes a shortened prefix.
- [Vite](../vite.config.ts) bundles Phaser's Arcade edition as a separate cacheable file. Fonts, icons and WebAssembly are local. Only the test runner uses standard input and output. The browser probe, test programs and Floorplan are outside the production artifact.

## Maintaining the map

The local Floorplan is optional. In this checkout open `floorplan/index.html` directly for an offline tour, or run `node floorplan/serve.mjs` and use its printed loopback address. Choose **Start here** for a tour or **Flows** to trace a repair, a crossing or a parity run. The map and its inputs stay out of Git.

To update the local map, ask Codex to **update the floorplan using the Blood adapter**, or run `node floorplan/blood.mjs` from the project root. This uses a temporary copy of the installed scanner, excludes the agent tools and reads symbols and direct callers from Blood. The original skill is unchanged. The scanner adapter checks the expected integration points and stops if they change. Review new or flagged descriptions and the explicit WebAssembly connection in `floorplan/architecture.json`. Rebuild with `node .agents/skills/floorplan/scripts/build.mjs . --unattended --agent codex`.

On a checkout without those local files, this document and the following compiler queries stand on their own.

```sh
npm run blood -- map --outline --all --in sim --in tests
npm run blood -- show --callers --kind calls game.step game.command game.path
```

For a new lesson, agree on the fault, what the player can observe, what counts as a repair and what they should be able to explain. Add those examples to Blood tests before extending the room. The last-octet gateway representation and /24 membership test are specific to this fixture. Revisit both before adding variable prefixes or additional client networks.
