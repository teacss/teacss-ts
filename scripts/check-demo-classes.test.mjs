import { describe, expect, it } from "bun:test";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

describe("check-demo-classes script", () => {
  it("uses Bun's built-in Glob without adding a glob dependency", () => {
    const source = readFileSync("scripts/check-demo-classes.mjs", "utf8");

    expect(source).toContain("new Bun.Glob");
    expect(source).not.toContain('from "tinyglobby"');
    expect(source).not.toContain("from 'tinyglobby'");
    expect(source).not.toContain("function globToRegExp");
    expect(source).not.toContain("function globRoot");
    expect(source).not.toContain("function walkFiles");
  });

  it("includes hidden files and directories matched by source globs", () => {
    const cwd = mkdtempSync(join(tmpdir(), "teacss-demo-glob-"));
    try {
      mkdirSync(join(cwd, ".hidden-directory"));
      writeFileSync(join(cwd, ".hidden-file.tsx"), "");
      writeFileSync(join(cwd, ".hidden-directory", "nested.tsx"), "");
      writeFileSync(join(cwd, "visible.tsx"), "");

      const glob = new Bun.Glob("**/*.tsx");
      const defaultFiles = [...glob.scanSync({ cwd, onlyFiles: true })].sort();
      const dotFiles = [...glob.scanSync({ cwd, dot: true, onlyFiles: true })].sort();
      const source = readFileSync("scripts/check-demo-classes.mjs", "utf8");

      expect(defaultFiles).toEqual(["visible.tsx"]);
      expect(dotFiles).toEqual([".hidden-directory/nested.tsx", ".hidden-file.tsx", "visible.tsx"]);
      expect(source).toContain("scanSync({ cwd, dot: true, onlyFiles: true })");
    } finally {
      rmSync(cwd, { force: true, recursive: true });
    }
  });

  it("keeps generator calls on no-preflight paths for fast demo checks", () => {
    const source = readFileSync("scripts/check-demo-classes.mjs", "utf8");

    expect(/generator\.generate\(source,\s*\{\s*preflights:\s*false\s*\}\)/s.test(source)).toEqual(true);
    expect(/generator\.generate\(\[\.\.\.tokens\],\s*\{\s*minify:\s*true,\s*preflights:\s*false\s*\}\)/s.test(source)).toEqual(true);
    expect(/generator\.generate\(\[\.\.\.tokens\],\s*\{\s*extendedInfo:\s*true,\s*preflights:\s*false\s*\}\)/s.test(source)).toEqual(true);
    expect(/generator\.generate\(token,\s*\{\s*preflights:\s*false\s*\}\)/s.test(source)).toEqual(true);
  });

  it("reuses generated vocabulary CSS before invoking generator checks", () => {
    const source = readFileSync("scripts/check-demo-classes.mjs", "utf8");

    expect(source).toContain("../stories/_vocab/tables.generated.ts");
    expect(source).toContain("generatedCssByToken");
    expect(source).toContain("tokensMissingGeneratedCss");
  });

  it("skips full token reference rendering through an explicit provider", () => {
    const source = readFileSync("scripts/check-demo-classes.mjs", "utf8");

    expect(source).toContain("DemoAuditModeProvider");
    expect(source).toContain('mode: "suppress-token-reference"');
    expect(source).not.toContain("__TEACSS_CHECK_DEMO_CLASSES_SUPPRESS_TOKEN_REFERENCE__");
  });

  it("keeps the foundational reset and generated conic stop registrations in the downstream CSS guard", () => {
    const source = readFileSync("scripts/check-demo-classes.mjs", "utf8");

    expect(source.includes(":where\\(\\*\\):before,\\s*:where\\(\\*\\):after")).toEqual(true);
    expect(source.includes("::backdrop")).toEqual(true);
    expect(source.includes("box-sizing:\\s*border-box")).toEqual(true);
    expect(source.includes("margin:\\s*0")).toEqual(true);
    expect(source.includes("padding:\\s*0")).toEqual(true);
    expect(source.includes("border:\\s*0(?:px)?\\s+solid")).toEqual(true);
    expect(source.includes(":where\\(html,\\s*:host\\)")).toEqual(true);
    expect(source.includes("-webkit-text-size-adjust:\\s*100%")).toEqual(true);
    expect(source.includes("font-family:\\s*var\\(--font-family-sans")).toEqual(true);
    expect(source.includes("font-feature-settings:\\s*normal")).toEqual(true);
    expect(source.includes("font-variation-settings:\\s*normal")).toEqual(true);
    expect(source.includes("-webkit-tap-highlight-color:\\s*transparent")).toEqual(true);
    expect(source.includes("@property --T-g-1-at-angle")).toEqual(true);
    expect(source.includes("@property --T-g-5-at-angle")).toEqual(true);
    expect(source.includes("@property --T-g-9-at-angle")).toEqual(true);
  });
});
