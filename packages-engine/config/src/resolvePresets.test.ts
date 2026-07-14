import { describe, expect, test } from "bun:test";
import { spawnSync } from "node:child_process";
import { mkdtempSync, rmSync, utimesSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import { resolvePresets } from "./resolvePresets";

const here = import.meta.dir;

describe("resolvePresets", () => {
  test("object default export → used as-is", async () => {
    const [p] = await resolvePresets(["./__fixtures__/preset-object.ts"], here);
    expect(p.name).toBe("fixture-object");
  });

  test("factory default export → called with no args", async () => {
    const [p] = await resolvePresets(["./__fixtures__/preset-factory.ts"], here);
    expect(p.name).toBe("fixture-factory");
  });

  test("multiple specifiers, in source order", async () => {
    const ps = await resolvePresets(["./__fixtures__/preset-object.ts", "./__fixtures__/preset-factory.ts"], here);
    expect(ps.map((p) => p.name)).toEqual(["fixture-object", "fixture-factory"]);
  });

  test("empty specifiers → empty (implicit default is the caller's job)", async () => {
    expect(await resolvePresets([], here)).toEqual([]);
  });

  test("missing default export → throws a clear error", async () => {
    expect(resolvePresets(["./__fixtures__/no-such-preset.ts"], here)).rejects.toThrow();
  });

  test("reloads a preset entry when its timestamp is preserved", () => {
    const directory = mkdtempSync(join(tmpdir(), "teacss-preset-reload-"));
    const presetFile = join(directory, "preset.mjs");
    const fixedTime = 1_700_000_000;

    try {
      writeFileSync(presetFile, 'export default () => ({ name: "first" });\n');
      utimesSync(presetFile, fixedTime, fixedTime);
      const moduleUrl = pathToFileURL(join(here, "resolvePresets.ts")).href;
      const script = `
        import { utimesSync, writeFileSync } from "node:fs";
        import { resolvePresets } from ${JSON.stringify(moduleUrl)};
        const presetFile = ${JSON.stringify(presetFile)};
        const directory = ${JSON.stringify(directory)};
        const [first] = await resolvePresets([presetFile], directory);
        writeFileSync(presetFile, 'export default () => ({ name: "second" });\\n');
        utimesSync(presetFile, ${fixedTime}, ${fixedTime});
        const [second] = await resolvePresets([presetFile], directory);
        if (first.name !== "first" || second.name !== "second") process.exit(1);
      `;
      const result = spawnSync("node", ["--experimental-strip-types", "--input-type=module", "--eval", script], { encoding: "utf8" });

      expect(result.status).toBe(0);
    } finally {
      rmSync(directory, { recursive: true, force: true });
    }
  });
});
