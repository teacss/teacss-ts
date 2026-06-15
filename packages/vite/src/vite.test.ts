import { join } from "node:path";
import process from "node:process";
import { presetStandard } from "@teacss/preset-standard";
import { expect, it } from "bun:test";
import teacss from "./index";

it("exposes the plugin pair with a global-mode api", () => {
  const plugins = teacss({ presets: [presetStandard()] });
  expect(plugins.map((p) => p.name)).toEqual(["teacss", "teacss:api"]);

  const api = (plugins[1] as any).api;
  expect(api.getMode()).toBe("global");
  expect(api.getContext()).toBeTruthy();
});

it("scans source and serves generated CSS from the virtual entry", async () => {
  const plugins = teacss({ presets: [presetStandard()] });
  const main = plugins[0] as any;

  await main.configResolved({ command: "serve", root: process.cwd() });

  const resolved = await main.resolveId("virtual:teacss.css");
  expect(resolved).toBe("/__tea.css");

  await main.transform('<div class="p:4 bg:red-06"></div>', join(process.cwd(), "demo.html"));

  const css = await main.load(resolved);
  expect(css).toContain("padding");
  expect(css).toContain("background-color");
});
