# Blood in Dead Route

## Reproduced with 0.0.25

- The Linux x86-64 binary reports store vintage `#e480e909`. Use its matching `std-store` alongside it. The skill and [benchmark](https://github.com/anomalyco/blood/tree/427981f4d5a53da52eaa1f70b75170bd23c2de46/bench/wasm) are pinned to release commit `427981f4d5a53da52eaa1f70b75170bd23c2de46`. The skill calls its syntax snapshot 0.0.23 and uses that version in a manual install example. Keep the package toolchain at 0.0.25.
- Run `blood guide ffi`, `blood guide bytes`, and `blood guide testing` against the installed compiler. In a package, use `blood map --sig 'std.text.*'` to confirm names. Run `blood test` for feedback and check, lint and build separately to cover exports.
- The compiler refuses an explicit cache directory inside the checkout. Keep `BLOOD_DB` outside or leave it unset. An external writable `XDG_CACHE_HOME` works in a constrained environment.
- A namespace, the package entry and the symbol passed to build must agree. Leave names unsuffixed in the namespace and use `@export` for C symbols. List them in the manifest’s FFI allowlist. Keep the freestanding module at `caps: []`.

## Repeatable browser probe

Run `npm run test:bridge`. It builds a separate test package and serves that fixture through Vite under `/dead-route/`. The equivalent build in `tests/bridge/` is

```sh
blood build bridge.root -o probe.wasm --emit cdylib --target wasm32-unknown-unknown
```

Clang and wasm-ld 23.1.8 produced a module with zero imports. The root calls the second export in a reachable branch to retain it. The exports were `memory`, `__wasm_call_ctors`, `blood_alloc`, `blood_free`, `__blood_last_trap_ptr`, `bridge_root` and `bridge_echo`. Chromium 161 returned 47 for input 5 and 27 for 49. It echoed multibyte input after decoding and adding a prefix, accepted exactly 256 bytes after forced memory growth, rejected 257 bytes and an undersized output, and reported HTTP 404 for a missing module.

Call constructors once. Allocate host scratch through `blood_alloc(bytes, 16)`, read the wasm32 pointer as unsigned and pair it with `blood_free(pointer, bytes)`. Each slice parameter consumes a pointer and byte count. Provide disjoint regions for shared and mutable slices. The probe owns one 544-byte block split in half until its final call. Blood only borrows the slices. Recreate JS views after every potential memory growth and decode only a checked returned length. The probe stays out of the release.

## Station interface

`workspace.blood` pins the toolchain for three members. A native test host depending on the simulation must be a member of their common workspace. The compiler rejected a direct sibling path without it. The host alone has a Stdio capability. The game needs none. The release build from `sim/` is

```sh
blood build game.root -o ../public/game.wasm --emit cdylib --target wasm32-unknown-unknown
```

The single game export is `relay_step(action, inputPointer, inputBytes, framePointer, capacity) -> usedBytes`. [Blood](../sim/bridge.blood) and the [browser adapter](../src/simulation.ts) share a 34-byte header. A zero return signals insufficient capacity. The game commits state only when the entire response fits.

| Action | Meaning |
| --- | --- |
| 0 | Start a new shift in the relay. Clear the crossing and radio records. |
| 1 | Submit up to 256 bytes of terminal input. |
| 2 | Attempt to cross the current exit. Emit a completion only once per visit. |
| 3, 4 | Connect auxiliary input A or pump sensor B. |
| 5, 6, 7 | Test the staged beacon release, load the mail tube or collect the trusted radio slip. |
| 8, 9 | Present Nia’s badge with a fob or passphrase proof. |
| 10 | Send an authored radio choice ID, including from a debrief. Same UTF-8 bounds as the console. Only an accepted reply on a powered service can update the answer record. |
| 11 through 20 | Visit or replay room `action − 10`. Keep completed crossings and accepted answers. |

Equipment actions require their corresponding room. After crossing, the terminal and equipment no longer change that visit. Device actions are distinct from typed commands.

| Offset in frame | Blood-owned value |
| --- | --- |
| 0 | Current gateway’s last octet on the fixed /24 |
| 1 | Door authorization, 0 or 1 |
| 2 | Mission complete, 0 or 1 |
| 3 | Normal line (0), rejected input (1), clear display (2), unreachable (3), first completion (4) |
| 4 | Station number, 1 through 10 |
| 5 | Derived switchboard. Harbor 1, Signal House 2, Dispatch 4. The five paired services use 8, 16, 32, 64 and 128 in [map order](STATION_PLAN.md). |
| 6 | Tide A record’s last octet |
| 7 | Pump sensor connected on input B |
| 8 | Unit stopped (0), failed (1) or running (2) |
| 9 | Unit enabled at boot |
| 10 through 12 | Editor, reader and stock membership flags |
| 13 and 14 | Live and staged build numbers, zero for an empty bench |
| 15 | Bench pending (0), failed (1) or passed (2) |
| 16 through 19 | Completed crossings as a little-endian `u32`. Bit 0 is room 1. |
| 20 and 21 | Seal for nobody (0), Clinic (1) or Stores (2), then tube loaded |
| 22 and 23 | Reel A through D (1–4), then signature verified for that copy. Release policy is checked separately. |
| 24 and 25 | Trusted host slip collected, then host confirmed |
| 26 and 27 | Agent identity none (0), west (1) or dawn (2), then SSH session open |
| 28 and 29 | Index 1–6 for c12, c14, c15, c16, c17 or c18, then intermediate missing (0), Bay (1) or Lab (2) |
| 30 and 31 | No proof (0), badge plus fob (1) or badge plus phrase (2), then pickup permit |
| 32 | Derived certificate checks. DNS name 1, date 2, use 4, path 8. |
| 33 | Radio answers with the same five service bits as offset 5 |
| 34 through usedBytes − 1 | UTF-8 output, no terminator |

The adapter allocates 1,296 bytes once per instance. The first 257 bytes are input, followed by alignment padding. The 1,024-byte frame starts at offset 272. For text actions, length 257 always means reject, even when the next character spans the limit. Blood checks length before decoding. Only the header persists logically. After each synchronous call the adapter copies observable values into JS and reacquires memory views as needed. Changing rooms resets all fixtures on the same allocation. Scene teardown releases the allocation.

## Test host note

On this Linux host Node 24.21.0’s `execFileSync` with `input: Buffer.alloc(3)` timed out waiting for the native runner to finish reading stdin. A regular file worked. The parity test uses asynchronous `execFile` with explicit `stdin.end(wire)` and a timeout. No compiler defect established.

## Compiler-checked conventions used here

- `priv` free functions are visible by bare name to sibling files in the same package and namespace. The only symbol the test host needs is the public `game.step` function. The WASM root forwards to the same function.
- Arrays use `[0; 4]` with a declared element type and can be borrowed as mutable slices. Write an exclusive argument as `mut frame`. Byte lengths use `.len()`. String interpolation of a field needs braces.
- `std.text.from_utf8_slice` can fail with `std.Malformed`. Match it explicitly at the boundary. `std.text.split_whitespace` handles repeated whitespace. Check operand counts before indexing.
- `requires` and `ensures { result => ... }` are runtime contracts. The parser budget, completion event and frame size contracts compile for native and wasm32. These tests exercise them, without claiming a formal proof.
- Seeded tests taking `(seed: u64)` can construct `std.tape.fresh(seed)` on the native engine. The separate `mut t: std.Tape` test parameter is VM-only. Select the generated cases with `-k generated` for seed sweeps. An unfiltered `--seeds` run skips unseeded tests, so run the regular suite too.

- The 0.0.25 compiler accepts default values built from other structs, unit enums in `match` arms, a `Vec<str>` borrowed as `[str]` through `.view_of()`, and an exclusive borrow of a field such as `mut state.roles`. These forms pass the native, VM and wasm32 campaign traces.
- For the short-buffer test, 0.0.25 accepted `let small: [u8; 34] = [0; 34]`. A named length such as `[u8; HEADER]` failed in this position. Use literal lengths and give numeric lists an element type when indexing, as in [the switchboard tests](../sim/grid_tests.blood). No compiler defect established.
- Widen the room mask bytes with `.to_u32()` before shifting them. On output shift right, mask with 255 and then use `.to_u8()`. JS reads the mask with `DataView.getUint32(16, true)`. The host never infers the switchboard or certificate checks from the mask.
- The guarded native suite includes seeded action interleavings. [Parity](../tests/parity.mjs) compares the native frame with every field decoded and re-encoded through the browser adapter, including inactive fixtures. [Content checks](../tests/content.mjs) apply the actual guide examples and final hints against the WASM module. Rebuild the header, adapter and tests together when changing a field.
