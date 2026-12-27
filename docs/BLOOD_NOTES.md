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

## Harbor interface

`workspace.blood` pins the toolchain for three members. A native test host depending on the simulation must be a member of their common workspace. The compiler rejected a direct sibling path without it. The host alone has a Stdio capability. The game needs none. The release build from `sim/` is

```sh
blood build game.root -o ../public/game.wasm --emit cdylib --target wasm32-unknown-unknown
```

The single game export is `relay_step(action, inputPointer, inputBytes, framePointer, capacity) -> usedBytes`. Reset the session (0), submit (1), cross (2), connect A or B (3 or 4), test the staged build (5) and visit station 1 through 5 (11 through 15) all return the same frame format. A zero return signals insufficient capacity. The game commits the state only when the entire response fits.

| Offset in frame | Blood-owned value |
| --- | --- |
| 0 | Current gateway’s last octet on the fixed /24 |
| 1 | Door authorization, 0 or 1 |
| 2 | Mission complete, 0 or 1 |
| 3 | Normal line (0), rejected input (1), clear display (2), unreachable (3), first completion (4) |
| 4 | Station number, 1 through 5 |
| 5 | Completed stops, bit 0 for station 1 through bit 4 for station 5 |
| 6 | Tide A record’s last octet |
| 7 | Pump sensor connected on input B |
| 8 | Unit stopped (0), failed (1) or running (2) |
| 9 | Unit enabled at boot |
| 10 through 12 | Editor, reader and stock membership flags |
| 13 and 14 | Live and staged build numbers, zero for an empty bench |
| 15 | Bench pending (0), failed (1) or passed (2) |
| 16 through usedBytes − 1 | UTF-8 output, no terminator |

The adapter allocates 1,296 bytes once per instance. The first 257 bytes are input, followed by alignment padding. The 1,024-byte frame starts at offset 272. Length 257 always means reject, even when the next character spans the limit. Blood checks length before decoding. Only the header persists logically. After each synchronous call the adapter copies observable values into JS and reacquires memory views as needed. Selecting a room, including replay, resets all fixtures on the same allocation and preserves the completed stops. A full session reset clears that record. Scene teardown releases the allocation.

## Test host note

On this Linux host Node 24.21.0’s `execFileSync` with `input: Buffer.alloc(3)` timed out waiting for the native runner to finish reading stdin. A regular file worked. The parity test uses asynchronous `execFile` with explicit `stdin.end(wire)` and a timeout. No compiler defect established.

## Compiler-checked conventions used here

- `priv` free functions are visible by bare name to sibling files in the same package and namespace. The only symbol the test host needs is the public `game.step` function. The WASM root forwards to the same function.
- Arrays use `[0; 4]` with a declared element type and can be borrowed as mutable slices. Write an exclusive argument as `mut frame`. Byte lengths use `.len()`. String interpolation of a field needs braces.
- `std.text.from_utf8_slice` can fail with `std.Malformed`. Match it explicitly at the boundary. `std.text.split_whitespace` handles repeated whitespace. Check operand counts before indexing.
- `requires` and `ensures { result => ... }` are runtime contracts. The parser budget, completion event and frame size contracts compile for native and wasm32. These tests exercise them, without claiming a formal proof.
- Seeded tests taking `(seed: u64)` can construct `std.tape.fresh(seed)` on the native engine. The separate `mut t: std.Tape` test parameter is VM-only. Select the generated cases with `-k generated` for seed sweeps. An unfiltered `--seeds` run skips unseeded tests, so run the regular suite too.

- The 0.0.25 compiler accepts default values built from other structs, unit enums in `match` arms, a `Vec<str>` borrowed as `[str]` through `.view_of()`, and an exclusive borrow of a field such as `mut state.roles`. These forms pass the native, VM and wasm32 campaign traces.
- The guarded native suite includes seeded action interleavings. The browser adapter and native runner serialize every field, including inactive fixtures, so parity tests catch stale bytes on a new visit. The 16-byte header and game adapter must be rebuilt together.
