import { expect, test } from "bun:test";

import { CLI_VERSION, formatHelpText, runCli } from "./index";

test("formats help output", () => {
  expect(formatHelpText()).toContain("TeaCSS CLI");
  expect(formatHelpText()).toContain("teacss help");
});

test("prints the version command", () => {
  const logs: string[] = [];
  const errors: string[] = [];

  expect(
    runCli(["version"], {
      log: (value) => logs.push(value),
      error: (value) => errors.push(value),
    }),
  ).toBe(0);
  expect(logs).toEqual([CLI_VERSION]);
  expect(errors).toEqual([]);
});

test("fails on an unknown command", () => {
  const logs: string[] = [];
  const errors: string[] = [];

  expect(
    runCli(["unknown"], {
      log: (value) => logs.push(value),
      error: (value) => errors.push(value),
    }),
  ).toBe(1);
  expect(errors).toEqual(["Unknown command: unknown"]);
  expect(logs).toEqual([formatHelpText()]);
});
