import { describe, expect, it } from "bun:test";
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { isTeaCssStorybookIndex, probeDocsServer } from "./start-docs.mjs";

describe("docs:start script", () => {
  it("delegates startup without a destructive port-kill dependency", () => {
    const manifest = JSON.parse(readFileSync("package.json", "utf8"));
    const command = manifest.scripts["docs:start"];

    expect(command).toEqual("node scripts/start-docs.mjs");
    expect(manifest.devDependencies["@devjskit/kill-port"]).toEqual(undefined);
  });

  it("recognizes this repository's Storybook index", () => {
    expect(
      isTeaCssStorybookIndex({
        v: 5,
        entries: {
          "standard-bases--reset": {
            title: "standard/bases",
            importPath: "./stories/bases/bases.stories.tsx",
          },
        },
      }),
    ).toEqual(true);
    expect(isTeaCssStorybookIndex({ v: 5, entries: {} })).toEqual(false);
  });

  it("reuses TeaCSS Storybook and rejects unrelated port occupants", async () => {
    const reusable = await probeDocsServer({
      isPortOpen: async () => true,
      fetchIndex: async () => ({
        v: 5,
        entries: {
          "standard-bases--reset": {
            title: "standard/bases",
            importPath: "./stories/bases/bases.stories.tsx",
          },
        },
      }),
    });
    const occupied = await probeDocsServer({
      isPortOpen: async () => true,
      fetchIndex: async () => ({ v: 5, entries: {} }),
    });
    const available = await probeDocsServer({
      isPortOpen: async () => false,
      fetchIndex: async () => {
        throw new Error("must not fetch an unused port");
      },
    });

    expect(reusable).toEqual("reusable");
    expect(occupied).toEqual("occupied");
    expect(available).toEqual("available");
  });

  it("refreshes the Storybook CSS entry after workspace packages finish rebuilding", () => {
    const source = readFileSync("scripts/build.mjs", "utf8");
    const buildLoop = source.indexOf("for (const [i, level] of levels.entries())");
    const entryRefresh = source.indexOf('utimesSync("index.css"');

    expect(buildLoop >= 0).toEqual(true);
    expect(entryRefresh > buildLoop).toEqual(true);
  });

  it("declares tinyglobby for the root Storybook Rsbuild toolchain", () => {
    const manifest = JSON.parse(readFileSync("package.json", "utf8"));

    expect(manifest.devDependencies.tinyglobby).toBe("catalog:");
  });

  it("keeps story navigation independent from the development HMR socket", () => {
    const lazyCompilation = execFileSync(process.execPath, ["-e", 'import config from "./.storybook/main.ts"; console.log(typeof config.framework === "object" ? config.framework.options?.builder?.lazyCompilation : undefined);'], {
      cwd: process.cwd(),
      encoding: "utf8",
    });

    expect(lazyCompilation).toEqual("false\n");
  });
});
