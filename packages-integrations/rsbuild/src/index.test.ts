import { describe, expect, it } from "bun:test";
import { presetStandard } from "@teacss/preset-standard";
import { generate, generateEntryCss, optimize, resolveMinify } from "./index";

describe("@teacss/rsbuild generate", () => {
  it("extracts + generates the utilities used in inline content (no PostCSS)", async () => {
    const { css, utilities, files } = await generate({
      config: { presets: [presetStandard()] },
      contents: [`<div class="p:4 bg-color:red-500 flex"></div>`],
    });
    expect(utilities).toBeGreaterThan(0);
    expect(css).toContain(".p\\:4");
    expect(css).toContain(".bg-color\\:red-500");
    expect(css).toContain("--spacing"); // preflight theme var emitted alongside
    expect(files).toEqual([]); // inline content scans no files
  });

  it("only emits utilities that appear in content", async () => {
    const { css } = await generate({
      config: { presets: [presetStandard()] },
      contents: [`<div class="flex"></div>`],
    });
    expect(css).toContain(".flex");
    expect(css).not.toContain(".grid{");
  });
});

describe("@teacss/rsbuild generateEntryCss (entry-driven)", () => {
  const here = import.meta.dir;
  const PRESET = "../../../packages-presets/preset-standard/src/index.ts";

  it("parses the entry, registers @custom, generates, and splices back", async () => {
    const entry = `@preset "${PRESET}";\n@source "./x/**";\n@custom { --color-brand-500: #7c3aed; }\n@teacss;`;
    const readSources = async () => ({ files: ["/abs/a.tsx"], sources: [`<div class="bg-color:brand-500 p:4"></div>`] });
    const { css, files, matched } = await generateEntryCss(entry, { base: here, readSources });

    expect(matched).toBeGreaterThan(0);
    expect(css).toContain("var(--color-brand-500)"); // @custom-registered color resolves
    expect(css).toContain(".p\\:4");
    expect(css).not.toContain("@preset"); // directives stripped
    expect(css).not.toContain("@source");
    expect(css).not.toContain("@custom");
    expect(css).not.toContain("@teacss");
    expect(files).toEqual(["/abs/a.tsx"]); // scanned files surfaced for watch
  });

  it("surfaces unregistered @custom vars for a build-time warning", async () => {
    const entry = `@preset "${PRESET}";\n@custom { --color-brand-500: #7c3aed; --totally-random: 1; }\n@teacss;`;
    const { unknown } = await generateEntryCss(entry, { base: here, contents: [] });
    expect(unknown).toEqual(["--totally-random"]); // valid one registers, unknown one reported
  });
});

describe("@teacss/rsbuild optimize", () => {
  it("minifies", async () => {
    const { css } = await optimize(".a {\n  color: red;\n}\n", { targets: { safari: 11 << 16 } });
    expect(css).not.toContain("\n");
    expect(css).toContain("color:red");
  });

  it("adds vendor prefixes from a browserslist (the autoprefixing PostCSS never did)", async () => {
    const { css } = await optimize(".a{user-select:none}", { browserslist: ["safari 11", "chrome 50"] });
    expect(css).toContain("-webkit-user-select");
  });

  it("skips a malformed rule instead of throwing (errorRecovery)", async () => {
    const { css, skipped } = await optimize(".ok{color:red}.bad{width:var(--a b)}", {});
    expect(css).toContain(".ok");
    expect(skipped).toBeGreaterThan(0);
  });
});

describe("@teacss/rsbuild resolveMinify", () => {
  it("defaults to minify in prod only", () => {
    expect(resolveMinify(undefined, true)).toBe(true);
    expect(resolveMinify(undefined, false)).toBe(false);
  });
  it("respects an explicit boolean", () => {
    expect(resolveMinify(false, true)).toBe(false);
    expect(resolveMinify(true, false)).toBe(false); // boolean true still gated on prod
  });
  it("respects the object form's css field", () => {
    expect(resolveMinify({ css: false }, true)).toBe(false);
    expect(resolveMinify({ css: "always" }, false)).toBe(true);
  });
});
