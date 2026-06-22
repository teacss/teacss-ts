# AI Assisted Project Structure

This note stores reusable project-structure lessons. It is not tied to any specific TeaCSS package API.

## Core Idea

Do not treat AI collaboration as a one-off chat. Treat it as a repository system with clear entry points, executable rules, layered documentation, tests, specs, and durable memory.

## Recommended Structure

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
├── packages-engine/      (core, runtime, config, autocomplete)
├── packages-presets/     (preset-standard, preset-icons, rule-helpers)
├── packages-integrations/ (cli, postcss, vite, astro, directives, language-server, language-service, vscode)
└── tests or package-local test files
```

## Responsibilities

| Location | Purpose |
| --- | --- |
| `README.md` | Short workspace entry point, start-here links, package map, and commands. |
| `AGENTS.md` | Actionable AI operating rules: orientation, submit workflow, docs map, skills rules, verification. |
| `docs/knowledge/` | Background, reusable project knowledge, domain context, design rationale, and retrospectives. |
| `docs/memory/` | Short durable rules and decisions future agents should remember. |
| `docs/proposals/` | Version-level direction, tradeoffs, priorities, and decisions before implementation. |
| `docs/specs/` | Executable SDD contracts with requirements, behavior, verification, and acceptance criteria. |
| `docs/guides/` | Operational material (doc-editing conventions, verification workflow) kept out of `AGENTS.md`. |
| `skills/` | Publishable agent-facing instructions (`llms.md`, `teacss/SKILL.md`) and compact usage references. |

## Collaboration Rules

- Orient in order: `README.md`, then `AGENTS.md`, then the relevant `docs/**` and `skills/**` files.
- Put stable collaboration rules in the repository, not only in chat history.
- Keep `README.md` short. Link to deeper docs instead of duplicating them.
- Put learning material in `docs/knowledge/`; distill stable preferences into `docs/memory/`.
- Discuss naming, compatibility, public API boundaries, runtime targets, and testing strategy before implementation when the user asks to decide first.
- Use docs and tests to lock down real public behavior.
- Document only real behavior, approved proposals, or clearly marked pending work; do not invent utilities, aliases, package exports, CLI flags, or config fields the project does not support.
- Organize tests by public method, component, command, business capability, or narrow concept once behavior is stable.
