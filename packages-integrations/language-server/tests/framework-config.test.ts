import { expect, it } from "bun:test";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { createConfigLoader } from "unconfig";
import { sourcePluginFactory } from "unconfig/presets";

// Framework-config discovery: when a project has no standalone teacss.config but
// embeds TeaCSS config in its vite.config (`teacss({ … })`), the server extracts
// those options. This exercises the exact sourcePluginFactory wiring used by
// `ContextManager` (core/context.ts), isolated from this repo's own root
// teacss.config (unconfig searches upward, so a full createContext run inside the
// repo would find that instead — hence the focused mechanism test here).
it("extracts TeaCSS config embedded in a vite.config", async () => {
  const dir = join(dirname(fileURLToPath(import.meta.url)), "fixtures", "vite-project");

  const loader = createConfigLoader<{ theme?: { colors?: Record<string, string> } }>({
    sources: [sourcePluginFactory({ files: ["vite.config", "svelte.config", "iles.config"], targetModule: "@teacss/vite", parameters: [{ command: "serve", mode: "development" }] })],
    cwd: dir,
  });

  const { config, sources } = await loader.load();

  expect(sources.some((s) => s.endsWith("vite.config.mjs"))).toBe(true);
  expect(config?.theme?.colors?.brand).toBe("#abcdef");
});
