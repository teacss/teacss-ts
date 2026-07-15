import { expect, it, spyOn } from "bun:test";
import { createGenerator, type UserConfig } from "@teacss/core";

it("keeps the latest configuration when setConfig calls finish out of order", async () => {
  let markStarted = () => {};
  let release = () => {};
  const started = new Promise<void>((resolve) => {
    markStarted = resolve;
  });
  const pending = new Promise<void>((resolve) => {
    release = resolve;
  });
  const generator = await createGenerator();

  const slowUpdate = generator.setConfig({
    presets: [
      async () => {
        markStarted();
        await pending;
        return { name: "slow", rules: [["slow", { color: "red" }]] };
      },
    ],
  });
  await started;
  await generator.setConfig({ rules: [["fast", { color: "green" }]] });
  release();
  await slowUpdate;

  const result = await generator.generate(new Set(["fast", "slow"]), { preflights: false });
  expect(Array.from(result.matched)).toEqual(["fast"]);
});

it("preserves the active configuration when setConfig fails", async () => {
  const initial: UserConfig = { rules: [["initial", { color: "blue" }]] };
  const generator = await createGenerator(initial);

  await expect(
    generator.setConfig({
      presets: [async () => Promise.reject(new Error("broken preset"))],
    }),
  ).rejects.toThrow("broken preset");

  const result = await generator.generate(new Set(["initial"]), { preflights: false });
  expect(generator.userConfig).toEqual(initial);
  expect(Array.from(result.matched)).toEqual(["initial"]);
});

it("prepares configuration and candidate extraction without mutating the live generator", async () => {
  const initial: UserConfig = {
    extractors: [{ name: "initial", extract: () => ["initial"] }],
    rules: [["initial", { color: "blue" }]],
  };
  const generator = await createGenerator(initial);
  const previousConfig = generator.config;
  let configEvents = 0;
  generator.events.on("config", () => {
    configEvents++;
  });

  const prepared = await generator.prepareConfig({
    extractors: [{ name: "next", extract: () => ["next"] }],
    rules: [["next", { color: "green" }]],
  });
  const extracted = await prepared.generator.applyExtractors("source");

  expect(Object.is(generator.config, previousConfig)).toEqual(true);
  expect(Object.is(prepared.generator, generator)).toEqual(false);
  expect(Object.is(prepared.generator.config, prepared.config)).toEqual(true);
  expect(extracted.has("next")).toEqual(true);
  expect(extracted.has("initial")).toEqual(false);
  expect(configEvents).toEqual(0);

  expect(generator.commitConfig(prepared)).toEqual(true);
  expect(Object.is(generator.config, previousConfig)).toEqual(false);
  expect(configEvents).toEqual(1);
  expect(Array.from((await generator.generate(["initial", "next"], { preflights: false })).matched)).toEqual(["next"]);
});

it("rejects a prepared configuration superseded by a newer update", async () => {
  const generator = await createGenerator({ rules: [["initial", { color: "blue" }]] });
  const stale = await generator.prepareConfig({ rules: [["stale", { color: "red" }]] });

  await generator.setConfig({ rules: [["current", { color: "green" }]] });

  expect(generator.commitConfig(stale)).toEqual(false);
  expect(Array.from((await generator.generate(["stale", "current"], { preflights: false })).matched)).toEqual(["current"]);
});

it("rejects a prepared candidate that was reconfigured before commit", async () => {
  const generator = await createGenerator({ rules: [["initial", { color: "blue" }]] });
  const prepared = await generator.prepareConfig({ rules: [["prepared", { color: "green" }]] });

  expect(Object.isFrozen(prepared)).toEqual(true);
  await prepared.generator.setConfig({ rules: [["misused", { color: "red" }]] });

  expect(generator.commitConfig(prepared)).toEqual(false);
  expect(Array.from((await generator.generate(["initial", "prepared", "misused"], { preflights: false })).matched)).toEqual(["initial"]);
});

it("commits configuration while isolating observer failures", async () => {
  const generator = await createGenerator({ rules: [["initial", { color: "blue" }]] });
  const prepared = await generator.prepareConfig({ rules: [["next", { color: "green" }]] });
  const report = spyOn(console, "error").mockImplementation(() => {});
  let laterObserverCalls = 0;
  generator.events.on("config", () => {
    throw new Error("observer failed");
  });
  generator.events.on("config", () => {
    laterObserverCalls++;
  });

  try {
    expect(generator.commitConfig(prepared)).toEqual(true);
    expect(Array.from((await generator.generate(["initial", "next"], { preflights: false })).matched)).toEqual(["next"]);
    expect(laterObserverCalls).toEqual(1);
    expect(report.mock.calls.length).toEqual(1);
    expect(report.mock.calls[0]?.[1] instanceof AggregateError).toEqual(true);
  } finally {
    report.mockRestore();
  }
});
