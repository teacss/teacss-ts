import { describe, expect, it } from "bun:test";
import { applyTransformers, createContext, defaultFilesystemGlobs, defaultPipelineInclude } from "../src/index";

describe("defaults", () => {
  it("pipeline include matches common source files", () => {
    expect(defaultPipelineInclude.some((re) => re.test("App.tsx"))).toBe(true);
    expect(defaultFilesystemGlobs.join(",")).toContain("tsx");
  });

  it("preserves the caller's envMode default after context reload", async () => {
    const ctx = createContext(undefined, { envMode: "build" });
    await ctx.ready;

    expect(ctx.generator.config.envMode).toBe("build");
  });
});

describe("applyTransformers", () => {
  // Minimal stand-in for TeacssPluginContext — only the fields applyTransformers reads.
  const ctxWith = (transformers: any[]): any => ({ generator: { config: { transformers } }, filter: () => true });

  it("returns undefined when there are no transformers", async () => {
    expect(await applyTransformers(ctxWith([]), "a{}", "a.ts")).toBeUndefined();
  });

  it("applies a matching default-enforce transformer", async () => {
    const ctx = ctxWith([{ transform: (s: any) => s.append("/*x*/") }]);
    const res = await applyTransformers(ctx, "a{}", "a.ts");
    expect(res?.code).toBe("a{}/*x*/");
  });

  it("skips transformers whose enforce phase does not match", async () => {
    const ctx = ctxWith([{ enforce: "pre", transform: (s: any) => s.append("X") }]);
    expect(await applyTransformers(ctx, "a", "a.ts", "default")).toBeUndefined();
  });
});
