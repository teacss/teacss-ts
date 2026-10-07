import { describe, expect, it } from "bun:test";
import { createGenerator, type StringifiedUtil } from "@teacss/core";

type Theme = { color: { brand: string }; scale: number[] };

async function setup() {
  const theme: Theme = { color: { brand: "red" }, scale: [1, 2] };
  let preflightPayload: readonly StringifiedUtil<Theme>[] = [];
  const generator = await createGenerator<Theme>({
    theme,
    details: true,
    rules: [[/^tone:(\d+)$/, ([, n], { theme }) => ({ color: theme.color.brand, order: n })]],
    preflights: [
      {
        getCSS: ({ generated }) => {
          preflightPayload = generated ?? [];
          return "";
        },
      },
    ],
  });
  return { generator, theme, payload: () => preflightPayload };
}

describe("details context copies", () => {
  it("clone the theme once per payload instead of once per utility", async () => {
    const { generator, theme, payload } = await setup();
    await generator.generate("tone:1 tone:2 tone:3");
    const themes = payload().map((item) => item[5]!.theme);

    expect(themes).toHaveLength(3);
    expect(new Set(themes).size).toEqual(1);
    expect(themes[0]).not.toBe(theme);
    expect(Object.hasOwn(Object.getOwnPropertyDescriptor(payload()[0][5]!, "theme")!, "value")).toEqual(true);
  });

  it("keep copied themes isolated from the generator and from other payloads", async () => {
    const { generator, theme, payload } = await setup();
    const { matched } = await generator.generate("tone:1 tone:2", { extendedInfo: true });
    const [first] = payload();
    const detailed = matched.get("tone:1")!.data[0];

    // Mutating the generator's theme after generation does not reach copies.
    theme.color.brand = "blue";
    theme.scale.push(3);
    expect(first[5]!.theme).toEqual({ color: { brand: "red" }, scale: [1, 2] });

    // Mutating a copy does not reach the generator or a different payload.
    first[5]!.theme.color.brand = "green";
    expect(theme.color.brand).toEqual("blue");
    expect(detailed[5]!.theme).not.toBe(first[5]!.theme);
    expect(detailed[5]!.theme.color.brand).toEqual("red");
  });
});
