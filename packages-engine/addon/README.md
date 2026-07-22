# @teacss/addon

Experimental source-scanning primitives for TeaCSS, implemented with Rust and
napi-rs and distributed as native Node.js addons.

The package mirrors TeaCSS's vocabulary-neutral default extraction behavior:
colon utilities, suffix conditions, grouped declarations, arbitrary values,
and arbitrary selectors remain intact. It does not decide whether a candidate
matches a configured preset.

```js
const { Scanner, extractCandidates } = require("@teacss/addon");

extractCandidates('{p:4;m:2}@hover');
// ['p:4@hover', 'm:2@hover']

const scanner = new Scanner();
scanner.updateSources([{ id: "app.tsx", content: 'class="p:4 m:2"' }]);
scanner.getAllCandidates();
```

`Scanner` tracks candidates by source and returns only global additions and
removals from each update, so changing one source does not require rebuilding
the entire candidate index.

Inputs to the addon must be well-formed UTF-16. Malformed JavaScript strings throw
instead of being normalized, which prevents distinct source IDs from silently
colliding at the N-API boundary.

## Package structure

- `src/lib.rs` owns the napi-rs types, validation, and JavaScript exports.
- `src/extractor.rs` and `src/source_index.rs` contain the N-API-independent
  extraction and indexing engine.
- `tests/` contains the binding and engine contract tests while keeping the
  Rust implementation private.
- `npm/` contains the manifests and documentation for nine optional platform
  packages, each containing one native addon binary.
- `scripts/move-artifacts.mjs` copies each release output to the platform
  package that declares it.

The release build generates `index.js` and `index.d.ts` for the root package.
Each platform package receives one `.node` binary. These are build outputs
rather than source files.

## Release status

`@teacss/addon` is published as a thin loader with optional packages for:

- macOS arm64 and x64;
- Windows arm64 (`win32-arm64-msvc`) and x64 (`win32-x64-msvc`) with the
  MSVC ABI;
- FreeBSD x64;
- Linux arm64 and x64 with glibc 2.17 or newer;
- Linux arm64 and x64 with musl.

The release workflow aggregates and verifies all nine platform packages. Its
target-environment jobs provide the native runtime gate before the platform
packages and loader are published. The package remains experimental and Core
does not select it automatically.

On Apple Silicon macOS, repository maintainers can build the complete addon
release set locally from the workspace root:

```bash
bun run build:addon-release
```

The command rejects stale or incomplete output, verifies every declared format
and the Linux glibc floor, stages nine `.node` binaries under `npm/`, and
verifies all nine tarballs. It can run the macOS arm64 native smoke locally;
cross-built native binaries still rely on the target-environment CI runtime
gate. See the repository maintenance guide for the pinned cross-compilation
prerequisites.
