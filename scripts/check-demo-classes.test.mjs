import { describe, expect, it } from "bun:test";
import { readFileSync } from "node:fs";

describe("check-demo-classes script", () => {
  it("does not import tinyglobby before workspace verification can run", () => {
    const source = readFileSync("scripts/check-demo-classes.mjs", "utf8");

    expect(source).not.toContain('from "tinyglobby"');
    expect(source).not.toContain("from 'tinyglobby'");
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

    expect(source).toContain("../stories/_vocab/tables.generated.json");
    expect(source).toContain("generatedCssByToken");
    expect(source).toContain("tokensMissingGeneratedCss");
  });

  it("skips full token reference rendering in the server-side demo check", () => {
    const source = readFileSync("scripts/check-demo-classes.mjs", "utf8");

    expect(source).toContain("__TEACSS_CHECK_DEMO_CLASSES_SUPPRESS_TOKEN_REFERENCE__");
  });

  it("keeps conic stop registrations in the downstream CSS guard", () => {
    const source = readFileSync("scripts/check-demo-classes.mjs", "utf8");

    expect(source.includes("@property --T-mask-conic-from-position")).toEqual(true);
    expect(source.includes("@property --T-mask-conic-via-position")).toEqual(true);
    expect(source.includes("@property --T-mask-conic-to-position")).toEqual(true);
  });
});
