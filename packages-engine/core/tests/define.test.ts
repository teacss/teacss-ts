import { describe, expect, it } from "bun:test";
import { createGenerator, definePreset } from "@teacss/core";

describe("definePreset", () => {
  it("functional", async () => {
    const presetFn1 = definePreset(() => {
      return {
        name: "custom-preset-functional-1",
        rules: [
          [
            "text-fn1:test",
            {
              color: "red",
            },
          ],
        ],
      };
    });

    const presetFn2 = definePreset(() => {
      return {
        name: "custom-preset-functional-2",
        rules: [
          [
            "text-fn2:test",
            {
              color: "green",
            },
          ],
        ],
      };
    });

    const presetStatic = definePreset({
      name: "custom-preset-static",
      rules: [
        [
          "text-static:test",
          {
            color: "blue",
          },
        ],
      ],
    });

    const presetOptional = definePreset((option: { color?: string } = {}) => {
      const color = option.color ?? "red";
      return {
        name: "custom-preset",
        rules: [
          [
            "text-option:test",
            {
              color,
            },
          ],
        ],
      };
    });

    const uno = await createGenerator({
      presets: [
        presetFn1(),
        presetFn2, // presetFn2 is a factory that will be evaluated by uno
        presetStatic,
        presetOptional({
          color: "dark",
        }),
      ],
    });

    const { css } = await uno.generate("text-fn1:test text-fn2:test text-static:test text-option:test");
    expect(css).toMatchInlineSnapshot(`
        "/* layer: utilities */
        .text-fn1\\:test{color:red;}
        .text-fn2\\:test{color:green;}
        .text-static\\:test{color:blue;}
        .text-option\\:test{color:dark;}"
      `);
  });
});
