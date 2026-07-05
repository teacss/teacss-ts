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
});
