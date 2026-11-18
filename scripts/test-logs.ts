import { expect, spyOn } from "bun:test";
import { consola } from "consola";

const ignoreLog = Object.assign((..._arguments: unknown[]) => undefined, { raw: (..._arguments: unknown[]) => undefined });
const CONFIG_ERROR = "[@teacss/config] Error resolving config from the CSS entry:";
const NO_PRESETS = /^\[@teacss\/config\] .+: the entry selects no preset, so no class matches;/;
/** core's engine hook reports a TypeScript fallback once per reason; it is not a fixture problem. */
const ENGINE_FALLBACK = /^\[teacss\] engine: falling back to the TypeScript engine \(/;

let active: { restore(): void } | undefined;

/** The reported cause: the config loader logs `(prefix, cause)`, watch integrations log `(cause)`. */
function causeOf(call: unknown[]): unknown {
  return call[0] === CONFIG_ERROR ? call[1] : call[0];
}

function matches(cause: unknown, expected: unknown): boolean {
  return Object.is(cause, expected) || (typeof expected === "string" && cause instanceof Error && cause.message === expected);
}

/**
 * Captures consola for a test that injects failures on purpose. `check` asserts what was reported and
 * restores consola. A test that fails before `check` leaves its capture until the next `captureLogs`.
 */
export function captureLogs() {
  active?.restore();
  const error = spyOn(consola, "error").mockImplementation(ignoreLog);
  const warn = spyOn(consola, "warn").mockImplementation(ignoreLog);
  const capture = {
    restore() {
      error.mockRestore();
      warn.mockRestore();
      if (active === capture) active = undefined;
    },
    /**
     * With causes, every error report carries one of them and at least one was reported; without causes,
     * nothing was reported. Warnings may only say that a fixture entry declares no `@presets`. Engine
     * fallback notices are ignored.
     */
    check(...causes: unknown[]) {
      const reported = error.mock.calls.map(causeOf);
      const warnings = warn.mock.calls.map((call) => String(call[0])).filter((warning) => !ENGINE_FALLBACK.test(warning));
      capture.restore();
      if (causes.length === 0) expect(reported).toEqual([]);
      else {
        expect(reported.length).toBeGreaterThan(0);
        for (const cause of reported) expect(causes.some((expected) => matches(cause, expected))).toBe(true);
      }
      for (const warning of warnings) expect(warning).toMatch(NO_PRESETS);
    },
  };
  active = capture;
  return capture;
}
