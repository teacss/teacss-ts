import { expect, it } from "bun:test";
import { consola } from "consola";
import { captureLogs } from "./test-logs";

const CONFIG_ERROR = "[@teacss/config] Error resolving config from the CSS entry:";

it("accepts the injected causes and no-@presets warnings, then restores consola", () => {
  const original = consola.error;
  const logs = captureLogs();
  consola.error(CONFIG_ERROR, new Error("failed C"));
  consola.error(null);
  consola.warn('[@teacss/config] /tmp/index.css: the entry selects no preset, so no class matches; add @presets "standard"; (built-in presets: standard, icons, official)');
  logs.check("failed C", null);
  expect(consola.error).toBe(original);
});

it.each([
  ["an unexpected cause", () => consola.error(CONFIG_ERROR, new Error("other")), ["failed C"]],
  ["a report when none is expected", () => consola.error(new Error("failed C")), []],
  ["no report when one is expected", () => {}, ["failed C"]],
  ["an unrelated warning", () => consola.warn("something else"), []],
] as const)("rejects %s", (_name, emit, causes) => {
  const logs = captureLogs();
  emit();
  expect(() => logs.check(...causes)).toThrow();
});

it("restores an earlier capture that never reached check", () => {
  const original = consola.error;
  captureLogs();
  const logs = captureLogs();
  logs.check();
  expect(consola.error).toBe(original);
});

it("ignores engine fallback notices but still rejects other engine warnings", () => {
  const logs = captureLogs();
  consola.warn("[teacss] engine: falling back to the TypeScript engine (preset.rules at presets[0].rules)");
  expect(() => logs.check()).not.toThrow();

  const strict = captureLogs();
  consola.warn("[teacss] engine: something else");
  expect(() => strict.check()).toThrow();
});
