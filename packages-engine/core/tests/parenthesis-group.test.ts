import { expect, it } from "bun:test";
import { presetStandard } from "@teacss/preset-standard";
import { createGenerator } from "../src";

it("a parenthesis after a prefix is not a group in a shortcut body", async () => {
  const warnings: string[] = [];
  const restore = console.warn;
  console.warn = (...args: unknown[]) => void warnings.push(args.join(" "));
  try {
    const generator = await createGenerator({
      presets: [presetStandard({ preflight: false })],
      shortcuts: [
        ["g1", "d:(flex)"],
        ["g2", "m-(x:2 y:3)"],
      ],
    });
    for (const name of ["g1", "g2"]) expect((await generator.generate(name, { preflights: false })).css).toEqual("");
  } finally {
    console.warn = restore;
  }
  expect(warnings.some((warning) => warning.includes('"d:(flex)"'))).toBe(true);
  expect(warnings.some((warning) => warning.includes('"m-(x:2"')) && warnings.some((warning) => warning.includes('"y:3)"'))).toBe(true);
});
