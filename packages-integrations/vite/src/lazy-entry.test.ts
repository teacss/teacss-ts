import { expect, test } from "bun:test";
import { createTeacssPlugins } from "./impl";
import { pluginTeacss } from "./index";

// The entry mirrors the implementation's plugin shapes by hand; this guards the
// mirror against drift when a hook is added, removed, or changes shape.
test("the lazy entry exposes exactly the implementation's plugin shapes", () => {
  const proxies = pluginTeacss(undefined, {});
  const real = createTeacssPlugins(undefined, {});
  expect(proxies).toHaveLength(real.length);
  for (const [index, proxy] of proxies.entries()) {
    const actual = real[index] as unknown as Record<string, unknown>;
    expect(Object.keys(proxy).sort()).toEqual(Object.keys(actual).sort());
    for (const [key, value] of Object.entries(proxy)) {
      const impl = actual[key];
      if (typeof impl === "function") expect(typeof value).toBe("function");
      else if (impl && typeof impl === "object" && "handler" in (impl as object)) {
        expect(Object.keys(value as object).sort()).toEqual(Object.keys(impl).sort());
        for (const sub of Object.keys(impl)) {
          if (sub === "handler") expect(typeof (value as Record<string, unknown>).handler).toBe("function");
          else expect((value as Record<string, unknown>)[sub]).toEqual((impl as Record<string, unknown>)[sub]);
        }
      } else if (key !== "api") expect(value).toEqual(impl);
    }
  }
});

test("getContext works before any hook has run", async () => {
  const api = pluginTeacss(undefined, {}).find((p) => p.name === "teacss:api")?.api as { getContext: () => { getConfig: () => Promise<unknown> } };
  const config = await api.getContext().getConfig();
  expect(config).toBeDefined();
});
