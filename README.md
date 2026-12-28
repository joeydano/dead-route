# Dead Route · The harbor run

A storm has cut off the port. The relief ferry *Meridian* is waiting offshore and the night shift has until dawn to get the harbor working. Walk through five pixel-art stations, examine the equipment and repair the fault in each one. There is no countdown.

Blood runs the console and equipment simulation locally in WebAssembly. No command contacts a real host, changes a permission or deploys software. The field guide works without outside services. Optional reading links open external documentation in a new tab.

![A technician in an orange hard hat on the moonlit tide deck. A rotating scope monitors the harbor.](docs/tide-02.png)

## Stations

| Stop | Room | What you investigate |
| --- | --- | --- |
| 01 | [The Silent Relay](docs/relay-01.png) | Why a router answers while the remote door controller stays silent |
| 02 | [False Bearing](docs/tide-02.png) | How a working DNS lookup can reach the wrong service |
| 03 | [Cold Start](docs/pump-03.png) | What it takes to get a monitor running now and after the next reboot |
| 04 | [Paper Trail](docs/sorter-04.png) | Which permissions the cargo sorter actually needs |
| 05 | [First Light](docs/beacon-05.png) | How to test a beacon release without disturbing the live light |

## Play locally

In this prepared checkout, run `npm run dev` and open [the relay station](http://127.0.0.1:5173/dead-route/). If the port is busy, use the URL Vite prints. Stop the server with Ctrl+C.

| Action | Controls |
| --- | --- |
| Walk | WASD or arrow keys |
| Inspect equipment or open the console | E near a marked object |
| See a hint | H in the room or the Hint button in either view |
| Use the terminal | Type `help`, press Enter to submit, use ↑ and ↓ for history |
| Read a field guide | G in the room or debrief, or Field guide in the terminal. Select a diagnostic to fill an empty prompt |
| Choose a station | M opens the route chart. Press 1 through 5, or select a stop |
| Connect a pump input | Press E at the board, then 1 for A or 2 for B |
| Test a staged release | Press E at the lens bench |
| Close the top panel or dismiss a clue | Escape |
| After crossing | Enter continues to the next stop or chart. R replays the same room |

Use a desktop keyboard. The game honors reduced motion. You start in the relay and can practice any station in any order. Switching or replaying resets that room. The chart remembers your crossings in this tab until reload. Finish all five for the ferry’s final radio call.

## Fresh checkout

Use Node 24.21.0 (`.nvmrc`, tested with npm 11.19.0). The build needs Blood 0.0.25 with its matching standard library, Clang and wasm-ld. Tested on Fedora 45 x86-64 with Clang and LLD 23.1.8.

For Fedora 45 x86-64 with compatible system `llvm-libs`, `dnf download`, `rpmkeys`, `rpm2cpio` and `cpio` available, run

```sh
npm ci
bash scripts/setup-tools.sh --fedora-llvm
npm run dev
```

The setup script extracts tools into `.tools/` without installing system packages. If Clang and wasm-ld are already on PATH, use `bash scripts/setup-tools.sh` without the Fedora option. Skip the script when all three tools are already on PATH at the required versions.

The lockfile pins Phaser 4.3.0, TypeScript 7.1.2, Vite 8.4.6, Playwright 1.66.1 and the local fonts. For browser tests and measurements, run `npm run setup:browsers` after `npm ci`. This puts Chromium and Firefox inside `node_modules`.

The setup script has release checksums for Linux x86-64, Linux ARM64 and Apple silicon. Only the Fedora path has been exercised here. Keep the Blood cache in a writable directory outside the repository. The game needs only a static web server and a modern browser once built.

## Build and verify

Both `dev` and `build` compile current Blood sources first. After editing a `.blood` file with the development server running, run `npm run build:wasm` in a second terminal and reload the page. TypeScript and CSS use Vite's normal refresh loop.

```sh
npm run build
npm run preview
```

Open [the production preview](http://127.0.0.1:4173/dead-route/). Serve the contents of `dist/` under `/dead-route/` over HTTP. Opening the HTML directly from disk cannot load the game module.

| Command from the repository root | What it checks |
| --- | --- |
| `npm run blood -- check` and `npm run blood -- lint` | Blood workspace and diagnostics |
| `npm test` | Native tests, native/WebAssembly byte comparison, memory stability and strict TypeScript checks |
| `npm run blood -- test --engine vm` | Same tests on the Blood VM |
| `npm run blood -- test --engine native --release` | Native release build |
| `npm run test:generated` | Four guarded tests with 4,096 seeds each |
| `npm run test:bridge` | Isolated Chromium probe for numbers, UTF-8, buffer bounds, growth and missing files |
| `npm run test:e2e` | Builds and plays the actual artifact in Chromium and Firefox on loopback port 4177 |
| `npm run test:extended` | Runs the full suite in Firefox, Chromium without WebGL and Chromium at 125% display scaling |
| `npm run perf -- --headed` | Measures three cold loads and 30 seconds of relay play. Keep the production window focused |
| `npm run perf -- --headed --harbor` | Measures the complete route including first visits and reports each room separately |

- [Architecture and data flow](docs/ARCHITECTURE.md) includes how to refresh the local Blood-aware Floorplan.
- [Blood implementation notes](docs/BLOOD_NOTES.md) include the pinned skill, verified conventions, compiler commands and memory layout.
- [Acceptance results and performance](docs/VERIFICATION.md) include the remaining first-time playtest and known limitations.

<details>
<summary>Spoilers · First repair and all five walkthroughs</summary>

Walk north to the rack and press E. The door on the east wall supplies a second address. Visit the central console and press E. Enter these lines **only in the game's simulated console**.

```text
ip addr
ip route
ping 192.168.10.1
ping 192.168.20.15
ip route replace default via 192.168.10.1
ip route
ping 192.168.20.15
```

The console and door use the same host. Its connected /24 reaches the local router directly. The old default gateway at 192.168.10.254 never answers. Switching to the router sends traffic to the other network, and the controller can reply through 192.168.20.1. The door checks its service automatically, so the pings are optional.

Close with Escape and walk east through the opening. If you approach above or below the shutter, line up with the arrows. Press Enter to continue to the tide office or R to try the relay again.

See the [mission guide](docs/MISSIONS.md) for the evidence, repair conditions and two paths through each of the five stations.

</details>
