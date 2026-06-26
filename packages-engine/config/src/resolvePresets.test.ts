import { describe, expect, test } from "bun:test";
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
});
