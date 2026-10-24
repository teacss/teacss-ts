// Run by engine-hook.test.ts in its own `bun test` process: the facade stub must throw on its
// first import, which only happens in a process that has not loaded @teacss/engine yet.
import { expect, it, mock, spyOn } from "bun:test";
import { consola } from "consola";

it("reports a missing engine at info level once the engine defaults auto to Rust", async () => {
  delete process.env.TEACSS_ENGINE;
  delete process.env.TEACSS_ENGINE_DEBUG;
  mock.module("@teacss/engine/package.json", () => ({ default: { engineCompat: { defaultMode: "auto" } }, engineCompat: { defaultMode: "auto" } }));
  mock.module("@teacss/engine/facade", () => {
    throw new Error("Cannot find module '@teacss/engine-darwin-arm64'");
  });
  const info = spyOn(consola, "info").mockImplementation(Object.assign(() => undefined, { raw: () => undefined }));
  const { createGenerator } = await import("@teacss/core");
  const generator = await createGenerator({ rules: [["a:test", { color: "red" }]] }, { engine: "auto" });
  expect((await generator.generate(["a:test"], { preflights: false })).css).toContain("color:red");
  expect(info.mock.calls).toEqual([["[teacss] engine: falling back to the TypeScript engine (engine-unavailable at @teacss/engine)"]]);
});
