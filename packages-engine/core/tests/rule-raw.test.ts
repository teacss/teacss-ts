import { describe, expect, it } from "bun:test";
import { createGenerator, e } from "@teacss/core";

describe("rule-raw", () => {
  it("basic", async () => {
    const uno = await createGenerator({
      presets: [],
      rules: [
        ["before:test", { content: "before" }],
        [
          /^m-(.+):test$/,
          ([, d], { rawSelector }) => {
            if (d.includes("hi")) {
              return `
/* return a string to take full control of the generated CSS */
/* this also means you have to take care of all the things yourself */
/* for example, escaping, applying variants, etc. */
.${e(rawSelector)} {
  border-bottom: 1px solid green;
}
.${e(rawSelector)}::after {
  content: ${JSON.stringify(d)};
  color: skyblue;
}
.hi ${e(rawSelector)}::before {
  content: 'hi';
}
`.trim();
            }
          },
        ],
        // the other two rules are making sure the sorting is correct
        [/^m-(\d+):test$/, ([, d]) => ({ margin: `${d}px` })],
      ],
    });
    const { css } = await uno.generate("m-1:test m-hi-anthony:test m-hi-hi:test before:test", { preflights: false });
    expect(css).toMatchSnapshot("");
  });
});
