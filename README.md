# Dead Route

A storm has cut the station in two. The relief ferry *Meridian* is waiting offshore, and the clinic across the inlet needs crate 17. Your first problem is a locked door. The router answers, but the door controller stays silent.

**Dead Route is a browser RPG about keeping a station running.** Explore ten pixel-art rooms, read the equipment labels and try repairs in a simulated console. Blood runs the simulation in WebAssembly. Phaser handles movement, collisions and rendering.

[Play locally](#play-locally) · [Controls](#controls) · [Stations](#stations) · [Build and verify](#build-and-verify) · [GitHub Pages](#github-pages)

![The technician on Mast Ridge, with a radio to the left and a dish above a moonlit inlet.](docs/mast-08.png)

## Play locally

Use a desktop browser and keyboard. In a prepared checkout, run `npm run dev` and open [Dead Route on port 5173](http://127.0.0.1:5173/dead-route/). If the port is busy, use the address Vite prints. Stop the server with Ctrl+C.

### First checkout

Use Node.js 24 (see [`.nvmrc`](.nvmrc)), npm, Bash, Clang 16+ and `wasm-ld`. The [setup script](scripts/setup-tools.sh) uses curl to download Blood 0.0.25 and its matching standard library. It verifies the archive checksum before extracting the tools into `.tools/`. Run these commands from the repository root.

```sh
npm ci
bash scripts/setup-tools.sh
npm run dev
```

- On **Fedora 45 x86-64**, use `bash scripts/setup-tools.sh --fedora-llvm` in place of the second command if you need Clang and LLD locally. This needs matching system `llvm-libs`, `dnf download`, `rpmkeys`, `rpm2cpio` and `cpio`.
- Skip the setup script if Blood 0.0.25 with its standard library, Clang and `wasm-ld` are already on `PATH`. Keep the Blood cache outside the repository.
- The script has checksums for Linux x86-64, Linux ARM64 and Apple silicon. We tested on Fedora 45 x86-64 with Node 24.21.0, npm 11.19.0, Clang and LLD 23.1.8.

### Start a shift

1. Walk north to the router rack and press **E**. Compare its label with the controller address on the east door.
2. Stand by the central desk and press **E**. Type `help`, then try `ip addr` and `ip route`. Use **Field guide** for an explanation or **Hint** for a nudge.
3. Use the clues to correct the route. When the controller comes online, close the console and walk through the gate. Crossing it records the repair.

For the security route, press **M** then **6** to go directly to Signal House. You can tackle the rooms in any order. Travel or replay starts a fresh attempt in the chosen room and keeps completed crossings and calls. **Reloading starts a new shift.**

Console commands run locally in the simulation. They never open a shell or contact a host. All accounts, keys and certificates are fictional. Never enter real credentials. The guide works offline once loaded. Its optional reading links open external documentation in a new tab.

## Controls

| Action | Keys and controls |
| --- | --- |
| Walk | WASD or arrow keys |
| Inspect equipment or open a console | **E** near a marked object |
| Run a command | **Enter** to submit, **↑** and **↓** for history |
| Close a panel or dismiss a clue | **Esc** closes one layer at a time. The guide returns to your draft, then the console returns to the room. |
| Get help | **H** for a hint, **G** for the guide. In the console use the buttons so you can type normally. Select a guide example to fill an empty prompt. |
| Travel | **M** for the map, then **1–9** or **0** for room 10. Use **←** and **→** to change views. |
| Trace a service | In Dispatch, hover or focus a row to see its two rooms. Select it to reach a missing room or take a call. |
| Use equipment | **E** at the board or reader, then **1** or **2**. At the lens bench, mail tube or mast radio, press **E** to use it directly. |
| After crossing | **Enter** follows the suggested route, **M** opens the map, **G** opens the guide and **R** replays. The debrief stays open until you choose where to go. |
| Take a radio call | **C** on an eligible debrief or select an online service at Dispatch. Answer with **1**, **2** or **3**. |

The game honors reduced motion. In fullscreen your browser may use the first **Esc** to exit fullscreen. Use **Close** to keep playing in fullscreen, or press **Esc** again if the console is still open.

## Restore both shores

Finish **Harbor** to bring *Meridian* alongside. Finish **Signal House** to establish a secure line and clear the courier. Each pair of crossings powers a service at **Dispatch**. Restore all five services to send the clinic tram across the inlet.

![Harbor restored with five rooms waiting at Signal House across the inlet.](docs/station-map.png)

Try pairing 02 and 09. They restore tide reports and unlock an [optional radio call](docs/radio-call.png) about a working connection to the wrong service. You can retry, review or skip any call.

The [station plan](docs/STATION_PLAN.md) compares two larger maps, twenty proposed rooms and five shared incidents. To explore the interactive atlas, open [`docs/station-atlas.html`](docs/station-atlas.html) from a local checkout. It works offline and is separate from the game.

## Stations

| Harbor | Room | What you investigate |
| --- | --- | --- |
| 01 | [The Silent Relay](docs/relay-01.png) | Why a router answers while the remote door controller stays silent |
| 02 | [False Bearing](docs/tide-02.png) | How a working DNS lookup can reach the wrong service |
| 03 | [Cold Start](docs/pump-03.png) | What it takes to get a monitor running now and after the next reboot |
| 04 | [Paper Trail](docs/sorter-04.png) | Which permissions the cargo sorter actually needs |
| 05 | [First Light](docs/beacon-05.png) | How to test a beacon release without disturbing the live light |

| Signal House | Room | What you investigate |
| --- | --- | --- |
| 06 | [Sealed Pouch](docs/mail-06.png) | Which public key lets the clinic open a confidential message |
| 07 | [Signed Orders](docs/press-07.png) | How to verify this copy and check who issued it and when |
| 08 | [The Far End](docs/mast-08.png) | How SSH checks the host and the user separately |
| 09 | [Chain of Light](docs/clock-09.png) | Why a TLS client checks the DNS name, time, usage and trust path |
| 10 | [Shift Change](docs/tram-10.png) | How authentication factors, a session and a limited permit fit together |

## Build and verify

Both `npm run dev` and `npm run build` compile Blood first. After changing a `.blood` file during development, run `npm run build:wasm` in a second terminal and reload. Vite refreshes TypeScript and CSS automatically.

```sh
npm run build
npm run preview
```

Open the [production preview](http://127.0.0.1:4173/dead-route/). The static site is in `dist/`. Serve it over HTTP at `/dead-route/` so the browser can fetch `game.wasm`. Opening the game HTML directly from disk will fail.

The [lockfile](package-lock.json) pins Phaser 4.3.0, TypeScript 7.1.2, Vite 8.4.6, Playwright 1.66.1 and the local fonts. For browser tests and measurements, run `npm run setup:browsers` after `npm ci`. This installs Chromium and Firefox inside `node_modules`.

| Command from the repository root | What it checks |
| --- | --- |
| `npm run blood -- check` and `npm run blood -- lint` | Blood workspace and diagnostics |
| `npm test` | Native tests, native/WebAssembly byte comparison, memory stability, guides and hints, service pairs, clue and exit paths, and strict TypeScript checks |
| `npm run blood -- test --engine vm` | Same tests on the Blood VM |
| `npm run blood -- test --engine native --release` | Native release build |
| `npm run test:generated` | Five guarded tests with 4,096 seeds each |
| `npm run test:bridge` | Isolated Chromium probe for numbers, UTF-8, buffer bounds, growth and missing files |
| `npm run test:e2e` | Builds and plays the actual artifact in Chromium and Firefox on loopback port 4177 |
| `npm run test:extended` | Runs the full suite in Firefox, Chromium without WebGL and Chromium at 125% display scaling |
| `npm run perf -- --headed` | Measures three cold loads and 30 seconds of relay play. Keep the production window focused |
| `npm run perf -- --headed --harbor` | Measures the first five rooms through the arrival of the ferry |
| `npm run perf -- --headed --station` | Measures all ten rooms, one radio call and the tram crossing, reporting each room separately |

## GitHub Pages

**Proposed first release** · Publish manually from `main` so routine pushes stay separate from releases. The default project address would be `https://joeydano.github.io/dead-route/`. The [Vite base](vite.config.ts) already matches the [project path](https://vite.dev/guide/static-deploy.html#github-pages). The repository currently has no deployment workflow.

1. Choose **GitHub Actions** under **Settings → Pages → Build and deployment**. Treat the resulting site as public. See [GitHub’s publishing options](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site).
2. Add a [manual workflow](https://docs.github.com/en/actions/how-tos/manage-workflow-runs/manually-run-a-workflow) with only `workflow_dispatch` on the default branch. Use Node from `.nvmrc`, Clang and LLD. Run `npm ci`, `bash scripts/setup-tools.sh` and [install the browsers](https://playwright.dev/docs/ci) with `PLAYWRIGHT_BROWSERS_PATH=0 npx playwright install --with-deps chromium firefox`.
3. Run `npm run blood -- check`, `npm run blood -- lint`, `npm test` and `npm run test:e2e`. The last command builds and exercises the production site.
4. Upload only the tested `dist/` as the [Pages artifact](https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages). Give only the deployment job `pages: write` and `id-token: write`. Restrict the `github-pages` environment to `main`. Keep the compiler, source tree, planning atlas and test traces out of the artifact.
5. After publication, check the relay in a fresh tab, open the console, run `help`, close it with **Esc** and use **M → 6**. Confirm that the WebAssembly module, artwork and fonts load under `/dead-route/`.

## Project notes

- [Architecture and data flow](docs/ARCHITECTURE.md) covers keyboard focus, the simulation and the optional local Floorplan.
- [Blood implementation notes](docs/BLOOD_NOTES.md) record compiler conventions, the export contract and memory layout.
- [Acceptance results and performance](docs/VERIFICATION.md) include tested browsers, known limits and the remaining first-time playtest.
- Dead Route uses the [MIT license](LICENSE). The build includes [notices](public/NOTICE.txt) and Vite’s generated `licenses.md`.

<details>
<summary>Spoilers · First repair and all ten walkthroughs</summary>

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

See the [mission guide](docs/MISSIONS.md) for the evidence, repair conditions, two paths through each room and the five calls. [The finished map](docs/dispatch.png) shows all ten crossings and the clinic tram.

</details>
