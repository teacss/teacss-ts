# CLAUDE.md — TeaCSS

The agent operating rules for this repository live in **[`AGENTS.md`](AGENTS.md)** — read it first. It is the single source of rules shared across AI tools; this file stays a thin pointer plus Claude-Code-specific notes only. When adding or changing agent rules, edit `AGENTS.md`, not this file.

Start there for: the **Gotchas** (colon syntax, `bun:test`), priorities, working rules, architecture, the documentation map, the submit workflow, and verification.

Detailed operational material (doc-editing conventions, verification workflow) lives in [`docs/operations/maintaining.md`](docs/operations/maintaining.md).

## Claude-Code-specific notes

- When the user invokes a `/skill`, use only skills that are actually available; don't guess names.
