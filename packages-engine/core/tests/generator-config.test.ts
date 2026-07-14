import { expect, it } from "bun:test";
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
