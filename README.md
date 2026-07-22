# TeaCSS

**An LLM-friendly atomic CSS toolkit.**

Readable utilities for humans. Predictable syntax for AI agents.

TeaCSS is an atomic CSS toolkit designed around a simple idea: utility classes should read like CSS declarations. Its primary audience is large language models, so every language and design tradeoff is judged first by whether a model can reliably predict the output. Instead of compressing meaning into short aliases, TeaCSS uses an explicit `property:value` syntax that remains easy for developers to read and easy for AI agents to generate, validate, and reason about. Predictability takes precedence over brevity.

## Philosophy

TeaCSS keeps three principles in view:

* **Predictability over brevity.** A model should be able to infer the emitted CSS from the source token.
* **Clarity over cleverness.** Classes should be readable first, compact only when that does not hide intent.
* **One model over exceptions.** State, responsive behavior, relations, and arbitrary selectors all use the same trailing `@` condition axis. Write `p:4@hover`, never `hover:p:4`.

## Repository Map

```txt
.
├── AGENTS.md
├── README.md
├── docs/
│   ├── knowledge/
│   │   └── index.md
│   ├── memory/
│   │   └── index.md
│   ├── proposals/             # single v0 current-state record
│   │   ├── index.md
│   │   └── v00-teacss.md
│   ├── specs/
│   │   └── index.md
│   └── guides/
│       └── index.md
├── skills/
│   ├── llms.md
│   └── teacss/
│       └── SKILL.md
├── packages-engine/
│   ├── core/                 # @teacss/core
│   ├── config/               # @teacss/config
│   ├── runtime/              # @teacss/runtime
│   ├── merge/                # @teacss/merge
│   ├── autocomplete/         # @teacss/autocomplete
│   └── addon/                # Rust extraction, NAPI loader, and platform npm packages
├── packages-presets/
│   ├── preset-standard/      # @teacss/preset-standard
│   ├── preset-icons/         # @teacss/preset-icons
│   └── rule-helpers/         # @teacss/rule-helpers
├── packages-integrations/
│   ├── teacss/               # teacss
│   ├── bun/                  # @teacss/bun
│   ├── cli/                  # @teacss/cli
│   ├── postcss/              # @teacss/postcss
│   ├── vite/                 # @teacss/vite
│   ├── astro/                # @teacss/astro
│   ├── rsbuild/              # @teacss/rsbuild
│   ├── directives/           # @teacss/directives
│   ├── inspector/            # @teacss/inspector
│   ├── language-service/     # @teacss/language-service
│   ├── language-server/      # @teacss/language-server
│   └── vscode/               # @teacss/vscode
├── examples/
│   ├── astro-basic/
│   ├── astro-tailwind/
│   ├── react-rsbuild/
│   ├── react-tailwind/
│   └── react-vite/
├── stories/
└── scripts/
```

Advanced integration authors can reuse adapter-neutral directive behavior from
`@teacss/directives/core` and Node source aggregation from
`@teacss/runtime/source-generation`. Applications should normally use the
matching `teacss/*` integration instead.

## Runtime Class Merging

The all-in-one package exports a merger composed from the standard and icon
vocabularies. Every merge API is synchronous, browser-safe TypeScript/JavaScript
in every environment; it never loads, probes, or depends on the native addon or
a platform binary:

```ts
import { cn } from "teacss";

cn("p:4 d:flex", "p:8"); // "d:flex p:8"
cn("reset:li", "reset:ul"); // "reset:ul"
cn("d:block", "reset:li"); // "d:block reset:li"
```

Merging is shape-driven: parsed token footprints, conditions, and importance
decide the winner. It does not validate utility values or fall back to an
earlier token when the winner emits no CSS:

```ts
cn("p:4", "p:invalid"); // "p:invalid"
```

`reset:*` applies an explicit profile to the current element. Supported profiles
cover headings (`reset:h1` through `reset:h6`), links and controls
(`reset:a|button|select|input-text|textarea`), and lists
(`reset:li|ol|ul|menu`). Use `reset:input-text` only for text-like inputs;
`reset:input` is intentionally unsupported. The merger treats the profiles as
one opaque family: they replace one another without conflicting with ordinary
property utilities. Document-root and shadow-host defaults come from the
standard preset's automatic preflight instead of a reset utility.

Use `@teacss/preset-standard/merge` or `@teacss/preset-icons/merge` for a
preset-local `cn`, and `@teacss/merge` to compose custom plugin metadata.

## Working in This Repository

- Read `AGENTS.md` before making changes; it defines repository rules and the submission workflow.
- `packages-engine/` owns mechanisms, including the experimental native addon
  acceleration boundary; `packages-presets/` owns vocabulary, and `packages-integrations/`
  owns public tooling surfaces.
- Use `docs/proposals/v00-teacss.md` for the consolidated current state, `docs/specs/` for executable behavior contracts, and `docs/guides/` for operational instructions.
- Keep tests package-local or next to the narrow behavior they verify.
- Keep current behavior in v00 and public docs; keep approved future behavior in an active spec until it is implemented.
- On Apple Silicon macOS, `bun run build:addon-release` builds and stages all
  nine native addon npm platform packages. It checks every artifact and
  tarball, then runs the host-native smoke; target-environment runtime jobs
  remain the publication gate for cross-built binaries.
- Follow `docs/guides/maintaining.md` for local addon build prerequisites, the
  npm release command, and authentication setup.

## Status

TeaCSS is currently pre-1.0 and under active development.

Syntax, configuration, package boundaries, and public APIs may change before the first stable release.

## License

MIT. See [LICENSE](./LICENSE).
