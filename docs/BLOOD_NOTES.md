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
