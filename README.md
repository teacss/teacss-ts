# TeaCSS

**An LLM-friendly atomic CSS toolkit.**

Readable utilities for humans. Predictable syntax for AI agents.

TeaCSS is an atomic CSS toolkit designed around a simple idea: utility classes should read like CSS declarations. Its primary audience is large language models, so every language and design tradeoff is judged first by whether a model can reliably predict the output. Instead of compressing meaning into short aliases, TeaCSS uses an explicit `property:value` syntax that remains easy for developers to read and easy for AI agents to generate, validate, and reason about. Predictability takes precedence over brevity.

## Philosophy

TeaCSS keeps three principles in view:

* **Predictability over brevity.** A model should be able to infer the emitted CSS from the source token.
* **Clarity over cleverness.** Classes should be readable first, compact only when that does not hide intent.
* **One model over exceptions.** State, responsive behavior, relations, and arbitrary selectors all use the same `@` condition axis.

## Usage

Install or update the optional TeaCSS skill:

```sh
skills add teacss/skills --skill teacss
skills update teacss
```

Restart Codex after installing the skill.

Install the all-in-one package:

```sh
bun add teacss
```

Use the Vite integration:

```ts
import { pluginTeacss } from "teacss/vite";

export default {
  plugins: [pluginTeacss()],
};
```

Create a TeaCSS entry at `index.css` or `src/index.css`:

```css
@preset "teacss/preset-standard";
@source "./src/**/*.{ts,tsx}";
@teacss;
```

Import the generated stylesheet once from your app entry:

```ts
import "virtual:teacss.css";
```

Then write TeaCSS utilities in your markup:

```html
<button class="p:4 bg-color:red-500 text-color:white bg-color:red-600@hover">
  Submit
</button>
```

Grouped utilities can share the same condition:

```html
<button class="{p:4;text-color:white;bg-color:red-500}@hover">
  Submit
</button>
```

Use the all-in-one runtime merger for component class names. It understands the
standard vocabulary and canonical `icon:<collection>-<icon-name>` utilities:

```ts
import { cn } from "teacss";

cn("p:4 d:flex", "p:8"); // "d:flex p:8"
cn("d:block", "all:unset"); // "all:unset"
```

The standard merger conservatively removes earlier fixed standard utilities
whose exact static-rule declaration footprint is proven to be replaced by an
`all:*` with a literal CSS-wide keyword. Dynamic rules remain in place because
public theme/config can change their output. It also preserves CSS exceptions,
unknown tokens, custom-property/composer state, and descendant rules that `all`
cannot fully supersede. Configuration that redefines standard token semantics
through overlapping rules or shortcuts, preprocessors, postprocessors,
variants, additional presets, or `configResolved` hooks is outside this proof
and needs matching merger metadata.

Generic class merging is a separate package for custom conflict metadata:

```sh
bun add @teacss/merge
```

```ts
import { createMerger } from "@teacss/merge";
```

## AI-Assisted Project Structure

AI collaboration in TeaCSS is treated as a repository system rather than a one-off chat. The workspace provides clear entry points, executable rules, layered documentation, package-local tests, specs, and durable memory.

### Repository Map

```txt
.
├── AGENTS.md
├── README.md
├── docs/
│   ├── knowledge/
│   │   └── index.md
│   ├── memory/
│   │   └── index.md
│   ├── proposals/
│   │   └── index.md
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
│   └── autocomplete/         # @teacss/autocomplete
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

Tests stay package-local or next to the narrow behavior they verify.

### Responsibilities

| Location | Purpose |
| --- | --- |
| `README.md` | Workspace entry point, setup, package map, and collaboration structure. |
| `AGENTS.md` | Actionable AI operating rules: orientation, submission workflow, documentation boundaries, and verification. |
| `docs/knowledge/` | Background, reusable project knowledge, domain context, design rationale, and retrospectives. |
| `docs/memory/` | Short durable rules and decisions future agents should remember. |
| `docs/proposals/` | Direction, tradeoffs, and current design/status records. |
| `docs/specs/` | Executable SDD contracts for future behavior: requirements, behavior, verification, and acceptance criteria. |
| `docs/guides/` | Detailed operational material kept out of `AGENTS.md`. |
| `skills/` | Publishable agent-facing instructions and compact TeaCSS usage references. |
| `packages-engine/` | Parsing, configuration, generation runtime, class merging, and autocomplete mechanisms. |
| `packages-presets/` | Standard and icon vocabularies plus shared rule-authoring helpers. |
| `packages-integrations/` | All-in-one exports, build-tool adapters, CLI, directives, inspector, and editor tooling. |
| `examples/` | Executable integration examples used by repository verification. |
| `stories/` | Storybook teaching pages and generated standard-vocabulary references. |
| `scripts/` | Generation, audit, build, packaging, and verification automation. |

### Collaboration Rules

- Orient in order: `README.md`, then `AGENTS.md`, then the relevant `docs/**` and `skills/**` files.
- Put stable collaboration rules in the repository, not only in chat history.
- Keep this README focused on workspace orientation and first use; put detailed operational procedures in `docs/guides/`.
- Put learning material in `docs/knowledge/`; distill stable preferences into `docs/memory/`.
- Discuss naming, compatibility, public API boundaries, runtime targets, and testing strategy before implementation when the user asks to decide first.
- Use documentation and tests to lock down real public behavior.
- Document only real behavior, approved proposals, or clearly marked pending work; do not invent utilities, aliases, package exports, CLI flags, or config fields the project does not support.
- Organize tests by public method, component, command, business capability, or narrow concept once behavior is stable.

## Status

TeaCSS is currently pre-1.0 and under active development.

Syntax, configuration, package boundaries, and public APIs may change before the first stable release.

## License

MIT. See [LICENSE](./LICENSE).
