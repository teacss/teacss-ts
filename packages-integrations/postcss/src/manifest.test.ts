import { describe, expect, it } from "bun:test";
import { readFileSync } from "node:fs";
import { join } from "node:path";

const manifest = JSON.parse(readFileSync(join(import.meta.dir, "..", "package.json"), "utf8")) as {
  dependencies?: Record<string, string>;
  devDependencies?: Record<string, string>;
  peerDependencies?: Record<string, string>;
};

describe("@teacss/postcss package contract", () => {
  it("uses the application PostCSS runtime and keeps a development copy for tests", () => {
    expect(manifest.dependencies?.postcss).toEqual(undefined);
    expect(manifest.peerDependencies?.postcss).toEqual("^8.4.21");
    expect(manifest.devDependencies?.postcss).toEqual("catalog:");
  });
});
